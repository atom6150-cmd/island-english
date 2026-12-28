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
  const initial=Object.keys(local.year?.ultimate||{}).length||local.total||Object.keys(local.days||{}).length||local.star?.length||local.wrong?.length||Object.keys(local.cards||{}).length||local.year?.result!=null
  if(first&&!initial)return clone(remote)
  if(first&&equal(local,remote))return clone(remote)
  function combine(b,l,r,path){
   if(l===undefined)return r
   if(r===undefined)return path==='year.attempt'&&equal(b,l)?undefined:l
   if(path==='star'||path==='wrong'){
    const ls=new Set(l),rs=new Set(r),old=new Set(b||[])
    return union(r,l).filter(v=>!old.has(v)||ls.has(v)&&rs.has(v))
   }
   if(/^year[.]ultimate[.]errors[.]\d+$/.test(path))return l.t>r.t?l:r
   if(path.startsWith('year.ultimate.exams.'))return Math.max(l,r)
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
 const label=$('#syncLabel'),message=$('#syncMsg')
 const enc=new TextEncoder(),dec=new TextDecoder()
 const now=()=>new Date().toLocaleString('zh-TW',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})
 function show(title,detail,err=false){
  label.textContent='裝置同步 · '+title
  message.textContent=detail
  $('#syncPanel').dataset.error=err?'yes':'no'
  $('#reauth').textContent=keyInfo?.version===2?'重新登入 GitHub':'改用 GitHub 登入'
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
   const err=Error(({401:'登入已失效，請按「重新登入 GitHub」。',403:'請確認 GitHub App 已安裝到私人進度倉庫，或稍後重試。',404:'找不到私人倉庫，請確認授權範圍。',409:'另一台裝置剛更新了進度。',422:'無法寫入進度，請稍後重試。'})[response.status]||'GitHub 暫時無法使用。')
   err.code=response.status;throw err
  }
  return response.json()
 }
 async function verify(token){
  const repo=await api(root,token)
  if(repo.id!==1514779282||repo.private!==true||repo.full_name.toLowerCase()!=='atom6150-cmd/island-english-progress')throw Error('倉庫不是指定的私人倉庫，已停止同步。')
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
   const token=await access()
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
 const loginConfig={"endpoint": "https://island-english-login-282172352.atom6150-cmd.workers.dev", "id": "Iv23liw2EzeaRJqYrNwz", "callback": "https://atom6150-cmd.github.io/island-english/"}
 const authURL=new URL(location.href)
 const authCode=authURL.searchParams.get('code'),authState=authURL.searchParams.get('state')
 if(authCode||authURL.searchParams.has('error'))history.replaceState(null,'',location.pathname)
 const web64=bytes=>b64(bytes).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')
 const random=()=>web64(crypto.getRandomValues(new Uint8Array(32)))
 async function oauth(route,params){
  const r=await fetch(loginConfig.endpoint+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(params),credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(25000)})
  if(!r.ok)throw Error(r.status===403?'請使用已安裝字嶼 GitHub App 的 atom6150-cmd 帳號，並只授權私人進度倉庫。':r.status===401?'授權已過期，請重新使用 GitHub 登入。':'登入服務暫時無法使用，學習紀錄已保留。')
  const v=await r.json()
  if(!v.access)throw Error('登入未完成。')
  return v
 }
 async function remember(v){
  const next=await authorize(JSON.stringify(v))
  next.version=2
  await store('auth',next);keyInfo=next
 }
 async function access(){
  const raw=dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:keyInfo.iv},keyInfo.key,keyInfo.ciphertext))
  if(keyInfo.version!==2)return raw
  let v=JSON.parse(raw)
  if(v.expires&&Date.now()+300000>=v.expires){
   if(!v.ticket)throw Error('授權已過期，請重新登入。')
   v=await oauth('/refresh',{ticket:v.ticket})
   await remember(v)
  }
  return v.access
 }
 async function signIn(){
  if(busy||!ready)return
  try{
   const verifier=random(),state=random()
   const challenge=web64(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(verifier))))
   sessionStorage.setItem('island-login',JSON.stringify({verifier,state,time:Date.now()}))
   const args=new URLSearchParams({client_id:loginConfig.id,redirect_uri:loginConfig.callback,state,code_challenge:challenge,code_challenge_method:'S256'})
   location.assign('https://github.com/login/oauth/authorize?'+args)
  }catch{show('登入未完成','請允許瀏覽器儲存網站資料後重試。',true)}
 }
 $('#pair').onclick=signIn
 $('#reauth').onclick=signIn
 async function finishLogin(){
  $('#syncPanel').open=true
  const request=JSON.parse(sessionStorage.getItem('island-login')||'null')
  sessionStorage.removeItem('island-login')
  if(!authCode||!request||request.state!==authState||Date.now()-request.time>600000){
   show('登入未完成','授權取消、逾時或瀏覽器不同。請在原本的瀏覽器重新登入。',true);return
  }
  busy=true
  $('#unlink').disabled=true
  try{
   show('驗證中…','正在確認 GitHub 帳號與私人倉庫。')
   const v=await oauth('/login',{code:authCode,verifier:request.verifier})
   await verify(v.access)
   if(!await store('backup'))await store('backup',snapshot(state))
   $('#priorBackup').hidden=false
   await remember(v)
  }catch(e){show('登入未完成',e.message,true);return}
  finally{busy=false;$('#unlink').disabled=false}
  await run()
 }
 $('#unlink').onclick=async()=>{
  if(busy)return
  sessionStorage.removeItem('island-login')
  await store('auth',null);keyInfo=null;clearTimeout(timer)
  show('未連線','已登出此裝置。學習紀錄與雲端備份保留。')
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
  if(authCode||authURL.searchParams.has('error'))await finishLogin()
  else run()
 }
 addEventListener('online',run)
 setInterval(()=>{if(!document.hidden&&Date.now()-last>55000)run()},60000)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden||dirty)run()})
})()
