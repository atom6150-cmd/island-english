const Ultimate=(()=>{
const hardware=[
['PCB Layout','走線阻抗','trace impedance','Can we confirm the trace impedance with the board house?','能跟板廠確認走線阻抗嗎？','board house 指 PCB 製造商。'],
['OrCAD','元件編號','reference designators','Please check the reference designators before exporting the netlist.','匯出網表前請核對元件編號。','before 後接動名詞 exporting。'],
['Hardware Debug','重現問題','reproduce the issue','Can you reproduce the issue on a known-good board?','你能在已知正常的板子上重現問題嗎？','known-good 作形容詞修飾 board。'],
['Power Design','輸出漣波','output ripple','We measured the output ripple at full load.','我們量測了滿載時的輸出漣波。','at full load 表示在滿載條件下。'],
['EMI / EMC','輻射發射','radiated emissions','The lab will repeat the radiated emissions test tomorrow.','實驗室明天會重做輻射發射測試。','repeat 表示重新執行。'],
['Datasheet','建議操作條件','recommended operating conditions','Where can I find the recommended operating conditions?','哪裡能找到建議操作條件？','與 absolute maximum ratings（絕對最大額定值）區分。'],
['DFM','組裝間距','assembly clearance','Does this connector have enough assembly clearance?','這個連接器有足夠的組裝間距嗎？','enough 放在名詞之前。'],
['Technical Email','交期','lead time','Could you confirm the lead time for the revised samples?','能否確認修改後的樣品交期？','Could you confirm 比直接要求更委婉。'],
['Design Review','設計取捨','design trade-offs','Let me walk you through the design trade-offs.','讓我向各位說明設計上的取捨。','walk someone through 表示逐步解說。']]
const scenes=[
['生活交流','a new neighbor','What do you usually do on weekends?','I usually go hiking with my family.','What would you recommend for a beginner?'],
['專案進度','a project manager','What did you finish last week?','I finished the layout and sent it for review.','What might delay the next milestone?'],
['供應商溝通','a component supplier','How many samples do you need?','We need ten samples by Friday.','Would a partial shipment work for you?'],
['客戶問題','a concerned customer','Why is the screen flickering?','We are still investigating the cause.','When can we expect an update?'],
['設計審查','a design reviewer','Why did you change the connector?','The new one takes up less space.','How will you verify the fit?'],
['英文簡報','a colleague at a demo','What is the main benefit of your prototype?','It uses less power in standby mode.','What evidence supports that claim?'],
['出國旅遊','a hotel receptionist','How can I help you today?','Could I leave my bags here until check-in?','When will you be back?']]
const db=()=>year.ultimate??={}
const month=()=>dayKey().split('-').slice(0,2).join('-')
const log=(k,v)=>{const a=db()[k]??={};a[dayKey()]=v}
const tasks=['記憶複習','今日四字','文法與閱讀','聽力訓練','口說跟讀','工程師英文','情境對話','弱點加強']
function mark(i){(db().done??={})[dayKey()+'_'+i]=true;save()}
function mistake(k,q,a,ok,h=''){
 const id=k+'|'+q+'|'+a
 let hash=0;for(const c of id)hash=(Math.imul(hash,31)+c.charCodeAt(0))>>>0
 const bag=db().errors??={},old=bag[hash]
 if(!ok||old)bag[hash]={k,q,a,h,t:Date.now(),n:(old?.n||0)+Number(!ok),pass:ok?(old?.pass||0)+1:0}
}
function errors(){return Object.values(db().errors||{}).filter(x=>x.pass<2).sort((a,b)=>b.n-a.n||a.t-b.t)}
let proposed
function plan(){
 const n=db().minutes||30,m=errors(),w=weakest(),s=scenes[new Date().getDay()]
 const focus=m.length?7:({dict:3,spell:3,grammar:2,story:2,quiz:1,speech:4,tech:5}[w]??0)
 const fresh=[...new Set([focus,...(choices().some(due)?[0]:[]),...([1,2,3,4,5,6].map((_,i)=>1+(i+ordinal())%6)),0,7])]
 const saved=db().schedule?.[dayKey()]
 proposed=typeof saved==='string'&&/^[0-7]{8}$/.test(saved)?Array.from(saved,Number):fresh
 const order=proposed.slice(0,n/5)
 const done=i=>db().done?.[dayKey()+'_'+i]
 const desc=['FSRS 到期卡或單字練習',pack(today())[0].map(i=>data[i][0]).join(' · '),scene(today()).title,'例句聽寫','比對原句與錄音',hardware[ordinal()%9][0],s[0],m.length?m.length+' 題待複習':'詞義加強']
 return `<article class="ult"><section><small>ULTIMATE　/　今日家教</small><h2>${n} 分鐘學習計畫</h2><div class=row>${[10,20,30,40].map(j=>'<button class="'+(n===j?'on':'')+'" onclick="Ultimate.time('+j+')">'+j+' 分</button>').join('')}</div>
 <p>每項約 5 分鐘 · 完成 ${order.filter(done).length} / ${order.length} 項<br><small>優先安排${tasks[order[0]]}，其餘練習每天輪替。</small></p>
 <button class=on onclick="Ultimate.start(${order.find(i=>!done(i))??order[0]})">${order.every(done)?'再練一次':'開始今日學習'} →</button>
 <details><summary>展開今日安排</summary><div class=tasks>${order.map((i,j)=>task(j+1,tasks[i],desc[i],'Ultimate.start('+i+')',done(i)?'完成':'')).join('')}</div></details>
 <div class="ugrid">${[4,6,5,7,8,9].map((i,j)=>'<button onclick="Ultimate.'+(i===7?'retry()':'start('+i+')')+'">'+['口說教練','每日對話','電子工程','錯題庫 · '+m.length,'成長儀表板','每月模考'][j]+'</button>').join('')}</div></section></article>`
}
function start(i){
 const d=today()
 if(proposed&&i<8&&!db().schedule?.[dayKey()]){
  (db().schedule??={})[dayKey()]=proposed.join('');save()
 }
 ;[()=>choices().some(due)?words(4):words(1),()=>vocabLesson(d),()=>grammarDay(d),()=>drill(1,pack(d)[0][1],d),()=>speak(data[pack(d)[0][2]][6]),()=>tech(ordinal()%9),dialog,()=>{if(!errors().length&&!state.wrong.length)return bonus();retry(0,true)},dashboard,()=>exam4()][i]()
}
function audio(t){return '<button class="playU">▶ 聽示範</button><output></output>'}
function bind(t){$('.playU').onclick=e=>{studio.querySelector('audio')?.pause();say(0,'en-US',e.currentTarget,false,t)}}
function compare(t,v){
 const a=normalize(t).split(' '),b=normalize(v).split(' ').slice(0,150)
 const dp=Array.from({length:a.length+1},(_,i)=>Array.from({length:b.length+1},(_,j)=>i+j))
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)dp[i][j]=Math.min(dp[i-1][j]+1,dp[i][j-1]+1,dp[i-1][j-1]+Number(a[i-1]!==b[j-1]))
 let i=a.length,j=b.length,r=[]
 const pct=Math.round(100*(1-dp[i][j]/Math.max(i,j)))
 while(i||j){
 if(i&&j&&a[i-1]===b[j-1]){r.unshift(a[--i]);j--}
 else if(i&&j&&dp[i][j]===dp[i-1][j-1]+1)r.unshift('<mark>'+b[--j]+' → '+a[--i]+'</mark>')
 else if(i&&dp[i][j]===dp[i-1][j]+1)r.unshift('<mark>漏 '+a[--i]+'</mark>')
 else r.unshift('<mark>多 '+b[--j]+'</mark>')
 }
 return [pct,r.join(' ')]
}
function speak(t){
 stage('口說教練 · Shadowing','<h2>'+esc(t)+'</h2>'+audio(t)+' <button id=slowU>慢速</button><div id=rec></div><hr><p>錄音與辨識分開進行。辨識服務可能傳送語音給瀏覽器供應商。只同步吻合度與待練原句。</p><button id=asr>開始語音辨識</button><p id=heard role=status></p><textarea id=manual aria-label="手動比對" placeholder="或輸入聽到的內容"></textarea><button id=matchU>手動比對</button><div id=diffU></div><p><button id=nextU>換一句 →</button></p>')
 bind(t);$('#slowU').onclick=e=>say(0,'en-US',e.currentTarget,false,t,true)
 recording(()=>{mark(4);credit('shadow')})
 const R=window.SpeechRecognition||window.webkitSpeechRecognition,btn=$('#asr'),msg=$('#heard'),clean=release
 let rec
 release=()=>{if(rec){rec.onresult=null;rec.abort()}clean()}
 function check(v,voice){
 if(!normalize(v))return
 const [p,line]=compare(t,v)
 $('#diffU').innerHTML='<h3>'+p+'% 文字吻合度</h3><p class=en>'+line+'</p><small>標示辨識差異，並非音素評分。</small>'
 if(voice){mistake('口說','聽示範後寫出原句',t,p===100);tally('speech',p>=85);mark(4);credit('shadow')}
 }
 $('#matchU').onclick=()=>check($('#manual').value,false)
 $('#nextU').onclick=()=>speak(data[(data.findIndex(x=>x[6]===t)+1)%data.length][6])
 if(!R){btn.disabled=true;msg.textContent='此環境不支援語音辨識，可錄音回放或手動比對。';return}
 btn.onclick=()=>{
 stopAudio();studio.querySelector('audio')?.pause()
 try{rec=new R();rec.lang='en-US';btn.disabled=true;msg.textContent='請朗讀上方句子…'
 rec.onresult=e=>{const v=e.results[0][0].transcript;msg.textContent=v;check(v,true)}
 rec.onerror=()=>msg.textContent='未能辨識，請確認網路與麥克風權限，或手動比對。'
 rec.onend=()=>btn.disabled=false;rec.start()}catch{btn.disabled=false;msg.textContent='無法啟動辨識，請改用錄音。'}
 }
}
function dialog(){
 const [title,role,q,sample,q2]=scenes[new Date().getDay()],x=scene(today())
 const extra=['How much time will you need?','What would you do differently next time?','Who else should be involved?','What is the biggest risk?','Could you give me a specific example?','How much would that cost?','What would you suggest as a first step?','What would be a good alternative?']
 const turns=[q,q2,(Math.floor(ordinal()/7)%3?extra[Math.floor(ordinal()/7)%extra.length]:['What else should I know?','What would you do if the plan changed?','How would you explain the trade-offs?'][recommended()])]
 const prompts=[],level=bands[recommended()]
 function step(j){
 stage(title,'<small>'+level+' · 第 '+(j+1)+' / 3 回合</small><h2>'+turns[j]+'</h2>'+audio(turns[j])+'<p><textarea rows=3 aria-label="英文回覆" placeholder="用英文回覆"></textarea></p><details><summary>回答提示</summary>'+[sample,'I think … because …','If that happens, I will …'][j]+'</details><button id=sendU class=on>'+(j===2?'完成對話':'下一回合')+'</button> <button id=aiU>交給 ChatGPT 家教</button><p id=aiMsg></p><textarea id=promptU hidden readonly aria-label="家教提示詞"></textarea><a id=openU hidden href="https://chatgpt.com/" target=_blank rel=noopener>開啟 ChatGPT ↗</a>')
 bind(turns[j])
 const field=studio.querySelector('textarea')
 $('#aiU').onclick=async()=>{
 const box=$('#promptU'),msg=$('#aiMsg')
 box.value='Act as '+role+'. My English level is '+level+'. Role-play in English one turn at a time. Correct my replies in Traditional Chinese, offer a natural alternative, then ask one follow-up. Include this daily challenge if relevant: '+x.title+'\n'+[...prompts,turns[j]+'\nMe: '+field.value].join('\n')
 box.hidden=$('#openU').hidden=false;box.select()
 try{await navigator.clipboard.writeText(box.value);msg.textContent='已複製，請貼到 ChatGPT 開始互動。'}catch{msg.textContent='請手動複製下方文字，貼到 ChatGPT。'}
 }
 $('#sendU').onclick=()=>{
 if(!/[a-z]/i.test(field.value))return field.focus()
 prompts.push(turns[j]+'\nMe: '+field.value.trim())
 if(j<2)return step(j+1)
 mark(6);credit('coach');$('#sendU').disabled=true;field.readOnly=true;prompts.pop()
 $('#aiMsg').textContent='完成三回合！可交給 ChatGPT 逐句訂正。'
 }
 }
 step(0)
}
function tech(i){
 const [topic,zh,term,line,tr,note]=hardware[i]
 stage('電子工程 · '+(i+1)+' / 9','<p><select aria-label="工程主題" id=hw>'+hardware.map(([k],j)=>'<option value="'+j+'">'+k+'</option>').join('')+'</select></p><h2>'+term+'</h2>'+zh+'<p class=en>'+line+'</p>'+tr+'<p>'+audio(line)+' <button id=echoU>跟讀</button></p><p>'+note+'</p><h3>哪個詞組符合「'+zh+'」？</h3><div id=options class=tasks></div><p id=replyU></p>')
 bind(line);$('#hw').value=i;$('#hw').onchange=e=>tech(+e.target.value);$('#echoU').onclick=()=>speak(line)
 answersEl([term,hardware[(i+3)%9][2],hardware[(i+5)%9][2]],ok=>{
 mistake('工程英文',zh,term,ok,note);tally('tech',ok);mark(5);credit('eng')
 $('#replyU').innerHTML=(ok?'正確！':'正解為 '+term)+' <button onclick="Ultimate.tech('+((i+1)%9)+')">下一課 →</button>'
 })
}
function bonus(){
 const i=pack(today())[0][3],a=data[i]
 stage('弱點加強 · 詞義複習','<h2>'+esc(a[4])+'</h2><div id=options class=tasks></div><p id=bonusU></p>')
 answersEl([a[0],data[(i+9)%data.length][0],data[(i+17)%data.length][0]],ok=>{
 mistake('單字',a[4],a[0],ok);mark(7);tally('quiz',ok);credit('review')
 $('#bonusU').textContent=(ok?'正確！':'答案是 '+a[0]+' · ')+a[6]
 })
}
function retry(j=0,fromPlan=false){
 for(const i of state.wrong){
 const [a,,,,q]=data[i]||[]
 if(a&&!Object.values(db().errors||{}).some(x=>x.k==='單字'&&x.a===a))mistake('單字',q,a,false)
 }
 const items=errors(),item=items[j%items.length]
 if(!item&&fromPlan)return bonus()
 if(!item){return stage('個人錯題庫','<h2>目前沒有待練題目</h2><p>單字、文法、聽寫、口說、工程與模考錯題會在這裡出現。</p><button onclick="words(1)">單字測驗</button>')}
 const {q,a,k,h,n,pass}=item
 stage('個人錯題庫 · '+items.length+' 題','<p>連續答對兩次即可移出待練清單。</p><select id=errU aria-label="選擇錯題">'+items.map((z,i)=>'<option value="'+i+'">'+esc(z.k+' · '+z.q.slice(0,28))+'</option>').join('')+'</select><h3>'+esc(q)+'</h3><small>錯 '+n+' 次 · 連對 '+pass+' 次</small><p>'+audio(a)+'</p><textarea aria-label="訂正答案"></textarea><button id=verifyU>核對</button><div id=replyU></div>')
 $('#errU').value=items.indexOf(item);$('#errU').onchange=e=>retry(+e.target.value);bind(a)
 $('#verifyU').onclick=e=>{
 const val=normalize(studio.querySelector('textarea').value);if(!val)return
 const ok=val===normalize(a)
 mistake(k,q,a,ok,h);mark(7);credit('review');e.target.disabled=true
 $('#replyU').innerHTML='<p>'+(ok?'正確！':'再試一次 · ')+esc(a)+'</p>'+esc(h||'')+'<p><button id=againU>繼續複習</button></p>'
 $('#againU').onclick=()=>retry()
 }
}
function exam4(){
 let i=0,n=0;const seed=new Date().getMonth()+12*new Date().getFullYear()
 const qs=Array.from({length:12},(_,j)=>{
 const r=seed*19+j*37,d=data[r%data.length],h=hardware[r%9]
 if(j%4===0){const [q,a,b,c,note]=placement[(seed+j*2)%18];return [q,[a,b,c],note]}
 if(j%4===1)return [h[1],[h[2],hardware[(r+1)%9][2],hardware[(r+4)%9][2]],h[3]]
 return [j%4===2?d[4]:'聽音選字',[d[0],data[(r+3)%data.length][0],data[(r+9)%data.length][0]],d[6]]
 })
 function next(){
 if(i===12){
 const m=db().exams??={};m[month()]=Math.max(m[month()]||0,n);save()
 return stage('模考結果','<h2>'+n+' / 12</h2>本月最佳 '+m[month()]+' / 12<p>錯題已加入個人錯題庫。</p><button onclick="Ultimate.retry()">訂正</button>')
 }
 const [q,opts,h]=qs[i]
 stage('每月模考 · '+(i+1)+' / 12','<h2>'+esc(q)+'</h2>'+(i%4===3?audio(opts[0]):'')+'<div class=tasks id=options></div><p id=replyU></p>')
 if(i%4===3)bind(opts[0])
 answersEl(opts,ok=>{
 if(ok)n++
 mistake('模考',q,opts[0],ok,h);tally('mock',ok);credit('quiz')
 $('#replyU').innerHTML=esc(h)+' <button id=nextTest>繼續 →</button>';$('#nextTest').onclick=()=>{i++;next()}
 })
 }
 next()
}
function dashboard(){
 const series=Array.from({length:6},(_,j)=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()+j-5);return d.getFullYear()+'-'+(d.getMonth()+1)})
 function rate(m,keys){
 let a=0,b=0
 for(const [date,row] of Object.entries(year.logs))if(date.startsWith(m+'-'))for(const [k,v] of Object.entries(row))if(!keys||keys.includes(k)){a+=v[0];b+=v[1]}
 return b?Math.round(a/b*100):null
 }
 const values=[['dict'],['speech'],['story','read'],['spell','grammar']].map(keys=>rate(month(),keys))
 const point=(v,i)=>[140+[0,1,0,-1][i]*v*.78,104+[-1,0,1,0][i]*v*.78].join(',')
 const poly=v=>'<polygon points="'+v.map(point).join(' ')+'"/>'
 const fmt=x=>x==null?'—':x+'%'
 const scores=series.map(m=>rate(m))
 const cs=Object.values(cards),master=cs.filter(c=>c.scheduled_days>=21&&c.due>Date.now()).length
 stage('成長儀表板','<h2>已掌握 '+master+' 字</h2><small>FSRS 間隔達 21 天且尚未到期，共排程 '+cs.length+' 字。</small><p>本月複習保留率 '+fmt(rate(month(),['retention']))+' · 自評記得的比例</p><h3>近半年答題正確率</h3><svg class=chart viewBox="0 0 300 130">'+scores.map((v,i)=>'<text x="'+(25+i*50)+'" y="124">'+series[i].split('-')[1]+'月</text>'+(v==null?'':(i&&scores[i-1]!=null?'<line x1="'+(i*50-25)+'" y1="'+(100-scores[i-1]*.8)+'" x2="'+(25+i*50)+'" y2="'+(100-v*.8)+'"/>':'')+'<circle cx="'+(25+i*50)+'" cy="'+(100-v*.8)+'" r="4"/><text x="'+(25+i*50)+'" y="'+(91-v*.8)+'">'+v+'%</text>')).join('')+'</svg><h3>本月聽說讀寫</h3><svg class=chart viewBox="0 0 280 210">'+[25,50,75,100].map(x=>poly(Array(4).fill(x))).join('')+poly(values)+'<text x="140" y="17">聽 '+fmt(values[0])+'</text><text x="248" y="108">說 '+fmt(values[1])+'</text><text x="140" y="202">讀 '+fmt(values[2])+'</text><text x="32" y="108">寫 '+fmt(values[3])+'</text></svg><small>聽寫、語音文字吻合達 85%、閱讀、拼字與文法的答對率。— 表示尚無紀錄，圖上置於中心。</small><h3>程度歷程 · CEFR 估計</h3>'+ (Object.entries(db().levels||{}).sort(([a],[b])=>Date.parse(a)-Date.parse(b)).map(([d,b])=>esc(d)+'　'+bands[b]).join('<br>')||bands[year.band])+'<p><button onclick="assess()">重測程度</button></p><h3>每月模考最佳成績</h3>'+series.map(m=>m+'　'+(db().exams?.[m]??'—')+' / 12').join('<br>')+'<p><button onclick="Ultimate.start(9)">開始模考</button></p>')
}
return {plan,start,retry,time(n){db().minutes=n;save();home()},mark,mistake,tech,compare,level:b=>log('levels',b)}
})()
