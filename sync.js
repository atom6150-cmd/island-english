/* Cloud state is explicitly allowlisted. Never serialize the whole application. */
const IslandMerge=(()=>{
 const fields=['star','wrong','pos','level','total','ok','cards','days','goal','results','studied','practiceIndex','topic','tone','year']
 const clone=x=>JSON.parse(JSON.stringify(x))
 const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
 const keys=(a,b)=>new Set([...Object.keys(a||{}),...Object.keys(b||{})])
 const union=(a=[],b=[])=>[...new Set([...a,...b])]
 function snapshot(s){
  const out={}
  for(const k of fields)if(s[k]!==undefined)out[k]=s[k]
  return clone(out)
 }
 function merge(base,local,remote){
  if(!remote)return clone(local)
  const first=!base
  const initial=local.total||Object.keys(local.days||{}).length||local.star?.length||local.wrong?.length||Object.keys(local.cards||{}).length||local.year?.result!=null
  if(first&&!initial)return clone(remote)
  if(first&&equal(local,remote))return clone(remote)
  function combine(b,l,r,path){
   if(l===undefined)return r
   if(r===undefined)return path==='year.attempt'&&equal(b,l)?undefined:l
   if(path==='star'||path==='wrong'){
    const ls=new Set(l),rs=new Set(r),old=new Set(b||[])
    return union(r,l).filter(v=>!old.has(v)||ls.has(v)&&rs.has(v))
   }
   if(path==='year.start')return Math.min(l,r)
   if(path==='studied'){
    if(l.day===r.day)return {day:l.day,words:union(r.words,l.words).slice(-100)}
    return Date.parse(l.day.replaceAll('-','/'))>Date.parse(r.day.replaceAll('-','/'))?l:r
   }
   if(/^cards\.[^.]+$/.test(path))return l.last_review>r.last_review?l:r
   if(/^year\.tests\.\d+$/.test(path))return equal(b,l)?r:equal(b,r)?l:(l.time||0)>(r.time||0)?l:r
   if(typeof l==='number'&&/^(ok|total|practiceIndex|days\..+|results\..+|year\.logs\..+)$/.test(path))
    return r+Math.max(0,l-(b||0))
   if(Array.isArray(l)&&/^(results\.|year\.logs\.)/.test(path))return l.map((x,i)=>r[i]+Math.max(0,x-(b?.[i]||0)))
   if(l&&typeof l==='object'&&!Array.isArray(l)){
    const out={}
    for(const k of keys(r,l)){
     if(['__proto__','constructor','prototype'].includes(k))continue
     const p=path?path+'.'+k:k
     if(p==='year.attempt'&&!l[k]&&b?.[k])continue
     const v=combine(b?.[k],l[k],r[k],p)
     if(v!==undefined)out[k]=v
    }
    return out
   }
   if(first&&path==='year.plans.1.b'&&!Object.keys(local.year.plans[1]?.done||{}).length)return r
   if(first&&path==='year.band')return local.year.result!=null&&remote.year.result==null?l:r
   if(first&&path==='pos'&&l===0)return r
   if(first&&path==='level'&&!l)return r
   return equal(l,b)?r:l
  }
  const out=combine(base,local,remote,'')
  if(first&&local.year.result==null&&remote.year.result!=null)out.year.auto=remote.year.auto
  return clone(out)
 }
 return {merge,snapshot,equal}
})()
;(()=>{
 const {merge,snapshot,equal}=IslandMerge
 const root='https://api.github.com/repos/atom6150-cmd/island-english-progress'
 const file=root+'/contents/progress-v1.json'
 let db,keyInfo,busy=false,dirty=false,timer,ready=false,last=0
 const label=$('#syncLabel'),message=$('#syncMsg'),secret=$('#syncSecret')
 const enc=new TextEncoder(),dec=new TextDecoder()
 const now=()=>new Date().toLocaleString('zh-TW',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})
 function show(title,detail,err=false){
  label.textContent='裝置同步 · '+title
  message.textContent=detail
  $('#syncPanel').dataset.error=err?'yes':'no'
  $('#connected').hidden=!keyInfo;$('#setupSync').hidden=!!keyInfo
 }
 function store(k,v){
  return new Promise((resolve,reject)=>{
   const tx=db.transaction('local','readwrite'),s=tx.objectStore('local')
   const req=v===undefined?s.get(k):v===null?s.delete(k):s.put(v,k)
   tx.oncomplete=()=>resolve(req.result);tx.onabort=()=>reject(Error('本機儲存空間不足或無法使用。'))
  })
 }
 function exportFile(s){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}));a.download='Island-'+dayKey()+'.json';a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 $('#backupProgress').onclick=()=>exportFile(snapshot(state))
 $('#priorBackup').onclick=async()=>exportFile(await store('backup'))
 async function authorize(token){
  const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt'])
  const iv=crypto.getRandomValues(new Uint8Array(12))
  const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(token))
  return {key,iv,ciphertext}
 }
 async function api(url,token,body){
  const response=await fetch(url,{method:body?'PUT':'GET',headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json',...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(20000)})
  if(!response.ok){
   const err=Error(({401:'權杖失效，請中斷後重新連線。',403:'請檢查 Contents 讀寫權限或稍後重試。',404:'找不到私人倉庫，請確認授權範圍。',409:'另一台裝置剛更新了進度。',422:'無法寫入進度，請稍後重試。'})[response.status]||'GitHub 暫時無法使用。')
   err.code=response.status;throw err
  }
  return response.json()
 }
 async function verify(token){
  const repo=await api(root,token)
  if(repo.private!==true||repo.full_name.toLowerCase()!=='atom6150-cmd/island-english-progress')throw Error('倉庫不是指定的私人倉庫，已停止同步。')
 }
 function b64(bytes){
  let out=''
  for(let p=0;p<bytes.length;p+=8192)out+=String.fromCharCode(...bytes.subarray(p,p+8192))
  return btoa(out)
 }
 async function pack(obj){
  const raw=enc.encode(JSON.stringify(obj))
  if(!window.CompressionStream)return b64(raw)
  const gzip=new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip'))
  return b64(enc.encode(JSON.stringify({gzip:b64(new Uint8Array(await new Response(gzip).arrayBuffer()))})))
 }
 const decode=v=>Uint8Array.from(atob(v),c=>c.charCodeAt(0))
 async function unpack(v){
  let doc=JSON.parse(dec.decode(decode(v)))
  if(doc.gzip){
   const stream=new Blob([decode(doc.gzip)]).stream().pipeThrough(new DecompressionStream('gzip'))
   doc=await new Response(stream).json()
  }
  if(doc.schema!==1||!doc.state?.year?.logs||!doc.state.days||!doc.state.cards||!Array.isArray(doc.state.star)||!Array.isArray(doc.state.wrong)||!doc.ack)throw Error('雲端資料版本不相容，已保留本機進度。')
  // Refuse malformed records before the app renders any remote values.
  const record=doc.state
  const validIndex=n=>Number.isInteger(n)&&n>=0&&n<data.length
  function check(x){
   if(typeof x==='string'&&/[<>"&]/.test(x))throw Error('資料格式異常，已暫停同步。')
   if(x&&typeof x==='object')for(const [k,v] of Object.entries(x)){
    if(['constructor','prototype','__proto__'].includes(k)||/[<>"&]/.test(k))throw Error('資料欄位異常，已暫停同步。')
    check(v)
   }
  }
  check(record)
  if(![0,1,2].includes(record.year.band)||!record.year.plans||!record.year.tests||
    !record.star.every(validIndex)||!record.wrong.every(validIndex)||!validIndex(record.pos)||
    !Number.isSafeInteger(record.total)||!Number.isSafeInteger(record.ok)||!Number.isSafeInteger(record.year.start)||
    Object.values(record.year.plans).some(p=>![0,1,2].includes(p.b)||!p.done))throw Error('學習資料格式不符，已保留本機紀錄。')
  return doc
 }
 function apply(s){
  const refs={cards,days:historyDays,year}
  for(const [k,v] of Object.entries(s)){
   if(Object.hasOwn(refs,k)){
    const ref=refs[k];for(const prop of Object.keys(ref))delete ref[prop]
    Object.assign(ref,v)
   }else state[k]=v
  }
  state.day=new Date().toDateString();state.done=totalDay(0);level.value=state.level
  daily()
  if(page==='home')home()
  else if(page==='stats')stats()
  else if(page==='words'&&mode===0&&!q.value&&!active)filter()
  else updateReview()
 }
 async function run(){
  if(!ready||busy||!keyInfo)return
  if(navigator.locks)return navigator.locks.request('island-sync',async()=>{
   keyInfo=await store('auth')
   if(!keyInfo){show('未連線','其他分頁已中斷連線。');return}
   await transfer()
  })
  return transfer()
 }
 async function transfer(){
  if(busy||!keyInfo||!ready)return
  if(!navigator.onLine){show('等待連網','已保存在本機，連網後重試。');return}
  busy=true;dirty=false
  for(const id of ['unlink','forceSync'])$('#'+id).disabled=true
  try{
   show('同步中…','正在核對私人倉庫與裝置進度。')
   const token=dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:keyInfo.iv},keyInfo.key,keyInfo.ciphertext))
   await verify(token)
   let checkpoint=await store('checkpoint')||{id:crypto.randomUUID()}
   for(let attempt=0;attempt<4;attempt++){
    let meta,cloud
    try{meta=await api(file,token);cloud=await unpack(meta.content)}
    catch(e){if(e.code!==404)throw e;if(checkpoint.base)throw Error('雲端進度檔已移除，為避免覆蓋已停止同步。')}
    const pending=await store('pending')
    if(pending&&cloud?.ack[checkpoint.id]===pending.id)checkpoint.base=state.syncApplied===pending.id?pending.merged:pending.local
    let commitId
    const local=snapshot(state)
    const merged=merge(checkpoint.base,local,cloud?.state)
    if(!equal(merged,cloud?.state)){
     const id=crypto.randomUUID()
     const payload={schema:1,state:merged,ack:{...cloud?.ack,[checkpoint.id]:id}}
     const content=await pack(payload)
     if(content.length>1350000)throw Error('資料超出同步大小限制，請下載本機備份。')
     await store('checkpoint',checkpoint)
     commitId=id;await store('pending',{id,local,merged})
     try{await api(file,token,{message:'Sync learning progress',content,...(meta?{sha:meta.sha}:{})})}
     catch(e){if([409,422].includes(e.code)&&attempt<3)continue;throw e}
    }
    const current=snapshot(state)
    const final=equal(current,local)?merged:merge(local,current,merged)
    if(!equal(current,final))apply(final)
    if(commitId)state.syncApplied=commitId
    localStorage.islandV1=JSON.stringify(state)
    await store('checkpoint',{id:checkpoint.id,base:merged})
    await store('pending',null)
    last=Date.now()
    show('已同步 '+now(),'進度已合併。練習後會自動儲存，其他裝置回到前景或定期檢查時會更新。')
    break
   }
  }catch(e){
   show('同步暫停',e instanceof TypeError||e.name==='TimeoutError'?'無法連線，進度保留在本機。請檢查網路後重試。':e.message,true)
  }finally{
   busy=false;$('#unlink').disabled=$('#forceSync').disabled=false
   if(dirty)queue()
  }
 }
 function queue(){
  if(!ready||!keyInfo)return
  dirty=true;clearTimeout(timer)
  if(!busy)label.textContent='裝置同步 · 待同步'
  timer=setTimeout(run,3500)
 }
 window.queueIslandSync=queue
 $('#forceSync').onclick=run
 $('#pair').onclick=async()=>{
  if(!ready){show('未連線','請稍候再試，並確認瀏覽器允許儲存網站資料。',true);return}
  const token=secret.value.trim();secret.value=''
  if(!/^github_pat_[A-Za-z0-9_]{20,}$/.test(token)){show('未連線','請使用 GitHub 細粒度權杖。',true);return}
  $('#pair').disabled=true
  try{
   await verify(token)
   if(!await store('backup'))await store('backup',snapshot(state))
   $('#priorBackup').hidden=false
   const info=await authorize(token)
   await store('auth',info);keyInfo=info;await run()
  }catch(e){show('未連線',e instanceof TypeError?'網路或瀏覽器儲存功能無法使用。':e.message,true)}
  finally{$('#pair').disabled=false}
 }
 $('#unlink').onclick=async()=>{
  if(busy)return
  await store('auth',null);keyInfo=null;clearTimeout(timer)
  show('未連線','已移除本機權杖。學習紀錄與雲端備份保留。')
 }
 addEventListener('storage',e=>{
  if(e.key!=='islandV1'||!e.newValue)return
  const incoming=JSON.parse(e.newValue)
  if(incoming.syncApplied)state.syncApplied=incoming.syncApplied
  if(!equal(snapshot(state),snapshot(incoming)))apply(snapshot(incoming))
 })
 const req=indexedDB.open('island-english-sync',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('local')
 req.onerror=()=>show('未連線','此瀏覽器無法保存連線設定。',true)
 req.onsuccess=async()=>{
  db=req.result;keyInfo=await store('auth');ready=true
  $('#priorBackup').hidden=!await store('backup')
  run()
 }
 addEventListener('online',run)
 setInterval(()=>{if(!document.hidden&&Date.now()-last>55000)run()},60000)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden||dirty)run()})
})()
