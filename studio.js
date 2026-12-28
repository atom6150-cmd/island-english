const studio=$('#studio'),historyDays=state.days??={},labels={review:'記憶複習',quiz:'單字測驗',dict:'例句聽寫',spell:'拼字',shadow:'跟讀錄音',eng:'工程英文',coach:'家教練習',read:'閱讀'}
let page='',release=()=>{},cursor=0
function dayKey(offset=0){let d=new Date();d.setDate(d.getDate()+offset);return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')}
function track(kind){
 if(['review','quiz','spell','dict','shadow'].includes(kind)){
 const w=page==='words'?data[list[idx]]?.[0]:page==='practice'?studio.dataset.word:null
 if(w){if(state.studied?.day!==dayKey())state.studied={day:dayKey(),words:[]}
 state.studied.words=[...state.studied.words.filter(x=>x!==w),w].slice(-100)}
 }
 let d=historyDays[dayKey()]??={};d[kind]=(d[kind]||0)+1}
function credit(k){countPractice(k);save()}
function totalDay(i){return Object.values(historyDays[dayKey(i)]||{}).reduce((a,b)=>a+b,0)}
function esc(v){let n=document.createElement('span');n.textContent=v;return n.innerHTML}
function view(name,selected=name){
 stopAudio();release();release=()=>{};page=name
 studio.innerHTML='';studio.hidden=name==='words';$('#vocab').hidden=!studio.hidden
 $('#menu').innerHTML=['今日課程','單字學習','AI 家教','學習中心'].map((s,j)=>'<button class="'+(['home','words','ai','stats'][j]===selected?'on':'')+'" onclick="'+['home()','words()','tutor()','stats()'][j]+'">'+s+'</button>').join('')
 window.scrollTo(0,0)
}
function words(m=0){view('words');q.value='';switchTo(m)}
function choices(){return data.map((x,i)=>i).filter(i=>!level.value||data[i][1]===level.value)}
function pick(){
 const a=choices(),weak=a.filter(i=>state.wrong.includes(i))
 const seq=state.practiceIndex||0
 state.practiceIndex=seq+1;save()
 if(weak.length&&seq%3===2)return weak[Math.floor(seq/3)%weak.length]
 return a[(Number(dayKey().replaceAll('-',''))*13+seq*17)%a.length]
}
function task(n,title,sub,action,count){
 return '<button onclick="'+action+'"><span>'+n+'</span><div><b>'+title+'</b><small>'+sub+'</small></div><em>'+(count?'✓ '+count:'→')+'</em></button>'
}
function home(){
 view('home')
 const a=choices(),n=a.filter(due).length,d=historyDays[dayKey()]||{},topic=Math.floor(Date.UTC(new Date().getFullYear(),new Date().getMonth(),new Date().getDate())/86400000)%8
 const steps=[
 ['記憶複習',n?'有 '+n+' 個單字到期':'從新字開始，依記憶程度評分','words(4)',d.review],
 ['聽音拼字','聽單字，練習正確拼法','drill(0)',d.spell],
 ['例句聽寫','聽完整句子，逐字核對','drill(1)',d.dict],
 ['跟讀錄音','聽原音，錄下自己並回放','drill(2)',d.shadow],
 ['工程師英文',lessons[topic][0]+' · 情境應答','tutor('+topic+')',d.eng],
 ['短文閱讀','讀懂工程團隊的訊息','reading('+topic+')',d.read],
 ['家教時間','日常口說、文法與造句批改','tutor(8)',d.coach]
 ]
 const next=steps.find(x=>!x[3])||steps[0]
 studio.innerHTML=`<article class=lead><svg viewBox="0 0 250 190" aria-hidden=true><circle cx="161" cy="68" r="41" fill="#ffcc72"/><path fill="#82bd9d" d="M0 190L111 62L177 130L250 57V190"/><path fill="#43927f" d="M12 190L145 106L210 142L250 112V190"/><path fill="#236e61" d="M35 190Q119 148 250 170V190"/></svg><small>DAILY ENGLISH · ${level.value||'全級別'}</small><h2>${(state.day===new Date().toDateString()?state.done:0)>=(state.goal||10)?'今天的目標達成了':'今天從'+next[0]+'開始'}</h2><p>每日 30 分鐘，練聽也練說。</p><button onclick="${next[2]}">繼續練習 →</button></article>
 <div class=row><b>今日課表</b><select style="width:auto" class=push id=lv aria-label="課程單字程度">${level.innerHTML}</select></div><div class=tasks>${steps.map((x,i)=>task('0'+(i+1),...x)).join('')}</div>`
 $('#lv').value=level.value;$('#lv').onchange=e=>{level.value=state.level=e.target.value;save();home()}
}
function stats(){
 view('stats')
 let days=Array.from({length:7},(_,i)=>totalDay(i-6)),max=Math.max(1,...days),streak=0
 for(let i=totalDay(0)?0:-1;totalDay(i);i--)streak++
 const results=state.results||{},weak=Object.entries(results).filter(([k,v])=>v[1]).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1])
 studio.innerHTML=`<article><section><h2>學習中心</h2><p>連續 ${streak} 天　近七天 ${days.reduce((a,b)=>a+b)} 次練習</p>
 <div class=bars>${days.map((x,i)=>'<div>'+x+'<i style="height:'+Math.max(3,80*x/max)+'px"></i>'+dayKey(i-6).split('-').pop()+'日</div>').join('')}</div>
 <h3>累計表現</h3>FSRS 已排程 ${Object.keys(cards).length} 字 · 到期 ${data.filter((_,i)=>due(i)).length} 字<br>單字測驗　${state.ok} / ${state.total}
 ${weak.map(([k,v])=>'<br>'+labels[k]+'　'+v[0]+' / '+v[1]+'（'+Math.round(v[0]*100/v[1])+'%）').join('')}
 <p><small>每日紀錄從 V2.0 開始，僅保存在此瀏覽器。</small></p>
 <div class=tasks>${weak.length?task('↗','加強'+labels[weak[0][0]],'目前正確率最低的項目',({spell:'drill(0)',dict:'drill(1)',read:'reading(0)'})[weak[0][0]]):''}${task('☆','錯題重練',state.wrong.length+' 個單字','words(3)')}</div>
 <h3>今日練習</h3>${Object.entries(historyDays[dayKey()]||{}).map(([k,v])=>labels[k]+' × '+v).join('　')||'今天還沒開始'}<p>累計 ${Math.floor(Object.values(historyDays).filter(x=>Object.keys(x).length).length/7)} 枚七日學習徽章</p></section></article>`
}
function score(k,right){const r=((state.results??={})[k]??=[0,0]);r[1]++;if(right)r[0]++;credit(k)}
function normalize(v){return v.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim()}
function drill(type,i=pick()){
 view('practice','home')
 const k=['spell','dict','shadow'][type],x=data[i],target=x[type?6:0],accent=type?'ex':'us'
 studio.dataset.word=x[0];studio.innerHTML=`<article><section><span class=chip>${x[1]} · ${labels[k]}</span><h2>${['聽單字，拼出英文','聽錄音，寫下整句','跟著原音唸一次'][type]}</h2>
 ${type===2?'<p class=en>'+target+'</p><small>'+x[7]+'</small>':''}
 <div class=row><button class=on id=sample>▶ 聽原音</button><button id=slow>▶ 慢速朗讀</button><output></output></div>
 ${type===2?'<div id=rec></div>':'<textarea aria-label="英文答案" autocorrect=off autocapitalize=off spellcheck=false rows=3 placeholder="輸入英文，不計大小寫與標點"></textarea><details><summary>中文提示</summary>'+x[type?7:4]+'</details><div class=row><button class=on id=grade>核對答案</button></div><div id=feedback aria-live=polite></div>'}
 <div class=row><button onclick="home()">回課表</button><button class=push onclick="drill(${type})">下一題 →</button></div></section></article>`
 $('#sample').onclick=e=>{studio.querySelector('audio')?.pause();listen(accent,e.currentTarget,i)}
 $('#slow').onclick=e=>{studio.querySelector('audio')?.pause();say(0,'en-US',e.currentTarget,false,target,true)}
 if(type===2){recording(()=>credit(k));return}
 $('#grade').onclick=e=>{
 const input=studio.querySelector('textarea'),ans=normalize(input.value)
 if(!ans)return input.focus()
 const right=ans===normalize(target)
 e.target.disabled=input.disabled=true
 if(!right&&!state.wrong.includes(i))state.wrong.push(i)
 score(k,right)
 let tokens=ans.split(' ')
 $('#feedback').innerHTML='<div class=answer><b>'+(right?'答對了！':'已加入錯題，請核對標示處')+'</b><p class=en>'+target.split(/\s+/).map((w,j)=>right||normalize(w)===tokens[j]?w:'<mark>'+w+'</mark>').join(' ')+'</p>'+x[type?7:4]+'</div><button onclick="drill(2,'+i+')">用這句跟讀</button>'
 }
}
function recording(onDone){
 const box=$('#rec')
 box.innerHTML='<button id=mic>● 開始錄音</button><p><small>最長 60 秒。錄音只在本頁回放，離開即清除。</small></p><audio controls hidden></audio><output></output>'
 const btn=$('#mic'),audio=box.querySelector('audio'),info=box.querySelector('output')
 let stream,rec,url,timeout,disposed=false,credited=false
 function close(){clearTimeout(timeout);stream?.getTracks().forEach(t=>t.stop())}
 release=()=>{disposed=true;close();audio.pause();if(url)URL.revokeObjectURL(url)}
 audio.onplay=stopAudio
 btn.onclick=async()=>{
 if(rec?.state==='recording'){rec.stop();close();return}
 stopAudio();audio.pause();btn.disabled=true
 try{
 stream=await navigator.mediaDevices.getUserMedia({audio:true})
 if(disposed)return close()
 rec=new MediaRecorder(stream);let parts=[]
 rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)}
 rec.onstop=()=>{
 close();if(disposed)return
 btn.textContent='● 重新錄音'
 if(!parts.length){info.textContent='沒有錄到聲音，請重試。';return}
 if(url)URL.revokeObjectURL(url)
 audio.src=url=URL.createObjectURL(new Blob(parts,{type:rec.mimeType||parts[0].type}));audio.hidden=false
 info.textContent='播放自己的錄音，再和原音比對重音及停頓。'
 if(!credited){credited=true;onDone()}
 }
 rec.start();btn.textContent='■ 停止錄音';info.textContent='錄音中…';timeout=setTimeout(()=>btn.click(),60000)
 }catch{close();info.textContent='請允許麥克風權限，並使用支援錄音的 Safari 或 Chrome。'}
 finally{btn.disabled=false}
 }
}
const lessons=[
['硬體設計','Why did you choose this regulator?','為什麼選這顆穩壓器？','We chose it because it meets our current requirements and fits the available space.','meet the requirements · 符合需求','The first regulator was too large. A smaller part passed the load test. The team selected it for the prototype.','Why was the first part rejected?','It was too large.','It failed the load test.','It arrived late.'],
['PCB 佈局','What layout change would you suggest before the next build?','下次打樣前，你會建議怎麼改佈局？','I suggest moving the connector away from the mounting hole to improve clearance.','suggest + V-ing · 建議做某事','The mounting screw touches the connector housing. Maya moved the connector in the layout and requested a mechanical review before release.','What is still needed before release?','A mechanical review.','A new schematic.','A voltage measurement.'],
['電路圖審查','Could you walk me through the changes in revision B?','能說明 B 版的變更嗎？','We corrected the pin labels and added a note about the optional resistor.','walk someone through · 逐步說明','Revision B fixes two pin labels. The resistor remains optional. Leo will check the updated labels against the data sheet tomorrow.','What will Leo verify?','The pin labels.','The board thickness.','The shipping date.'],
['除錯與量測','When does the voltage drop occur, and what will you check next?','何時出現壓降？下一步要確認什麼？','The voltage drops under heavy load. We will capture the waveform and compare it with a known-good board.','under heavy load · 在重載下','The output is stable at idle. During a load step, the voltage dips briefly. The team has not yet confirmed the cause.','What does the team know for sure?','The voltage dips during a load step.','The connector is faulty.','The cause is confirmed.'],
['客戶技術會議','Can you confirm whether this issue affects all units?','能確認所有機台都受影響嗎？','So far, only two of the twenty units have failed. We need more data before drawing a conclusion.','so far · 截至目前','We checked twenty units on Monday. Two failed during startup. A second batch will be tested on Friday before we update the customer.','When will the team test the second batch?','On Friday.','On Monday.','After the customer update.'],
['英文技術信件','Write a short email requesting the latest test report and a reply by Friday.','寫一封短信，請對方在週五前回覆並提供最新版測試報告。','Hi Alex, could you please send us the latest test report by Friday? We need it for our design review. Thank you.','Could you please…? · 禮貌請求','Hi Sam, please send the revised test report by Thursday. We need one day to review it before our Friday meeting. Thanks, Jo.','What is the deadline for the report?','Thursday.','Friday.','Wednesday.'],
['專案進度報告','What is blocking the build, and how will it affect the schedule?','什麼因素阻礙打樣？會如何影響時程？','We are waiting for the connectors. The build may slip by two days unless they arrive tomorrow.','slip by two days · 延後兩天','Assembly is complete, but the test fixture has not arrived. Testing may start two days late. The team will confirm the date tomorrow.','What is blocking testing?','The missing fixture.','Incomplete assembly.','A software update.'],
['失效分析','How will you distinguish the symptom from the root cause?','你會如何區分症狀和根本原因？','The reset is a symptom. We need to reproduce it and isolate the trigger before we can confirm the root cause.','reproduce the issue · 重現問題','Three boards reset after ten minutes. The team reproduced the symptom twice but has not isolated the trigger. The report labels the cause as unknown.','Which statement fits the report?','The symptom is reproducible.','The trigger is known.','All boards passed.'],
['日常英文','What would you recommend doing in your city on a rainy day?','下雨天，你推薦在自己的城市做什麼？','I recommend visiting the art museum because it has a wonderful café.','recommend + V-ing · 推薦做某事'],
['面試練習','Tell me about a time you solved a difficult problem with a teammate.','分享一次和同事共同解決困難的經驗。','A teammate and I compared our test logs and found a timing mismatch. We fixed it before release.','過去式描述經歷，依序說明問題、行動與結果']
]
function coachAudio(b,n,part,i){
 if(active===b){stopAudio();return}
 studio.querySelector('audio')?.pause()
 if(n<0&&part===3)return listen('ex',b,i)
 const token=startAudio(b),a=player=new Audio(),slow=state.tone===2
 let word=false
 function fallback(){
 if(token!==serial)return
 say(0,'en-US',b,true,n<0?'Make a sentence with '+data[i][0]:lessons[n][part],slow)
 }
 function play(src){
 a.src=src;a.playbackRate=slow?.78:1
 clearTimeout(timer);timer=setTimeout(fallback,10000)
 try{a.play()?.catch(fallback)}catch{fallback()}
 }
 a.crossOrigin='anonymous'
 a.onplaying=()=>{if(token===serial){clearTimeout(timer);report(b,(slow?'慢速':'語音')+'播放中 · 再點停止')}}
 a.onerror=fallback
 a.onended=()=>{
 if(token!==serial)return
 if(n<0&&!word){word=true;play(base+'audio/us/'+encodeURIComponent(data[i][9])+'.mp3')}
 else stopAudio()
 }
 play('./voice/'+(n<0?'word':n+'-'+part)+'.mp3')
}
function reading(n){
 view('read','home')
 const l=lessons[n],order=[0,1,2],a=Math.floor(Math.random()*3)
 ;[order[a],order[0]]=[order[0],order[a]]
 studio.innerHTML=`<article><section><span class=chip>技術閱讀 · ${l[0]}</span><p class=en>${l[5]}</p><div><button id=readout>▶ 聽短文</button><output></output></div><h3>${l[6]}</h3><div class=tasks>${order.map(j=>'<button>'+l[j+7]+'</button>').join('')}</div><p role=status id=why></p><div class=row><button onclick="tutor(${n})">練習對話</button><button onclick="reading(${(n+1)%8})">下一篇 →</button></div></section></article>`
 $('#readout').onclick=e=>coachAudio(e.currentTarget,n,5)
 const opts=studio.querySelectorAll('.tasks button')
 opts.forEach((b,j)=>b.onclick=()=>{opts.forEach(el=>el.disabled=true);opts[a].className='good';if(a!==j)b.className='bad';score('read',a===j);$('#why').textContent=(a===j?'答對了！':'再讀一次，正確答案是 ')+l[7]})
}
const styles=['英中雙語','全英文','初學慢速','商務英文']
const coachGuide="你是「字嶼」英文家教，協助繁體中文使用者把英語用在日常生活和硬體工程工作。依使用者選定的程度、主題與模式上課，未指定時以 B1 英中雙語進行。全英文模式不用中文。初學模式用短句，一次一個概念。商務模式注意語氣與技術用語。\n每輪只問一題，等待學員作答。若已有回答，先保留原意給自然英文改寫，指出一個值得練習的地方，再用英文追問。正確的句子不要硬改，區分文法錯誤和風格選擇。不要替學員編造測量數值、根因或交付承諾。\n單字課提供詞義、常用搭配、生活與工程例句，邀請學員造句。聽說練習扮演同事或客戶，必要時示範一句並請學員跟讀。只有文字時不評斷實際發音。閱讀課先給短文與一題理解題，等回答後才公布答案。測驗每次一字，不提前透露答案。\n工程課可模擬 PCB 佈局、電路審查、除錯、失效分析、會議、技術信件及進度報告。著重英文溝通。使用虛構資料，不要求公司機密。課程結束時整理三個可複習的詞組、一個易錯點與下一次練習。不可宣稱自動讀取或更新字嶼紀錄。\n"
function tutor(n=state.topic??8,i=state.pos||0){
 view('ai')
 if(n>=0)state.topic=n
 save()
 let l=n<0?['單字造句','Make a sentence with “'+data[i][0]+'”.',data[i][4],data[i][6],data[i][7]]:lessons[n]
 const kind=n>=0&&n<8?'eng':'coach'
 let last='',recognizer
 studio.innerHTML=`<article><section><span class=chip>${kind==='eng'?'工程師英文':'ChatGPT 家教'}</span>
 <div class=row><select id=scenario aria-label="家教情境">${lessons.map((x,j)=>'<option value="'+j+'">'+x[0]+'</option>').join('')}<option value="-1">單字造句 · ${data[i][0]}</option></select>
 <select id=tone aria-label="教學方式">${styles.map(x=>'<option>'+x+'</option>').join('')}</select></div>
 <div class=box><div class=en>${l[1]}</div><small id=translation>${l[2]}</small><br><button id=promptAudio>▶ 聽題目</button><output></output></div>
 <textarea rows=4 id=draft maxlength=1600 aria-label="英文回答" placeholder="用英文回答，或輸入想請教的文法問題…"></textarea>
 <div class=row><button id=dictate>語音輸入</button><button id=compare>對照範例</button></div>
 <small>語音辨識可能使用瀏覽器的線上服務。請勿輸入客戶或公司機密。</small>
 <div id=modelAnswer hidden class=answer></div>
 <div class=box id=bridge>
 <h3>帶到 ChatGPT 練習</h3>
 <select id=exercise aria-label="練習方式"><option>批改與追問</option><option>角色對話與口說</option><option>文法解說</option><option>閱讀出題</option><option>單字教學</option><option>今日單字測驗</option></select>
 <details id=preview><summary>預覽本次指令</summary><textarea id=lessonText aria-label="本次指令" rows=7 readonly></textarea></details>
 <p><small>複製後到 ChatGPT 貼上並送出。只複製預覽內容，對話不會同步回字嶼。</small></p>
 <button id=send class=on>複製並開啟 ChatGPT ↗</button>
 <button id=mine hidden>複製並開啟家教專案 ↗</button>
 <button id=copyOnly>只複製指令</button>
 <output id=notice role=status></output>
 <a id=direct hidden target=_blank rel="noopener noreferrer">繼續前往 ChatGPT ↗</a>
 </div>
 <details id=setup><summary>設定專屬家教</summary>
 <p>在 ChatGPT 建立「字嶼英文家教」專案，將以下文字貼入專案設定的「指示」。已有專案可直接貼上連結。</p>
 <textarea id=guide aria-label="家教設定" readonly rows=5></textarea>
 <button id=copyGuide>複製家教設定</button> <a href="https://chatgpt.com/" target=_blank rel="noopener noreferrer">開啟 ChatGPT ↗</a>
 <p><label>家教專案 連結<input type=url id=gpturl placeholder="https://chatgpt.com/g/g-p-…/project" autocomplete=off></label></p>
 <button id=bind>儲存連結</button> <button id=unbind>解除連結</button>
 <output id=binding></output><small>連結只儲存在這個瀏覽器。手機需要另外貼上一次。</small></details>
 <details><summary>情境跟讀與錄音</summary><div id=rec></div></details>
 <div class=row>${kind==='eng'?'<button onclick="reading('+n+')">同主題閱讀</button>':''}<button class=push onclick="tutor(${(n+1)%lessons.length})">下一個情境 →</button></div></section></article>`
 const draft=$('#draft'),notice=$('#notice')
 $('#scenario').value=n;$('#scenario').onchange=e=>tutor(+e.target.value,i)
 $('#tone').selectedIndex=state.tone||0
 $('#tone').onchange=e=>{state.tone=e.target.selectedIndex;save();$('#translation').hidden=state.tone===1}
 $('#translation').hidden=state.tone===1
 $('#promptAudio').onclick=e=>coachAudio(e.currentTarget,n,1,i)
 const mark=()=>{const v=draft.value.trim();if(v&&last!==v){credit(kind);last=v}}
 $('#compare').onclick=()=>{
 const box=$('#modelAnswer');if(box.contains(active))stopAudio();box.hidden=false;mark()
 box.innerHTML='<b>參考回答 · 非 AI 批改</b><p class=en>'+l[3]+'</p>'+l[4]+'<br><button>▶ 聽示範</button><output></output>'
 box.querySelector('button').onclick=e=>coachAudio(e.currentTarget,n,3,i)
 }
 recording(()=>credit('shadow'))
 const clean=release;release=()=>{recognizer?.abort();clean()}
 $('#dictate').onclick=()=>{
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!Speech){notice.textContent='請改用鍵盤的語音輸入。';draft.focus();return}
 if(recognizer){recognizer.stop();return}
 stopAudio();recognizer=new Speech();recognizer.lang='en-US'
 recognizer.onresult=e=>{draft.value=(draft.value+' '+e.results[0][0].transcript).trim().slice(0,1600);refresh();notice.textContent='可先修改辨識文字，再送出。'}
 recognizer.onerror=()=>notice.textContent='沒有辨識到語音，請改用鍵盤輸入。'
 recognizer.onend=()=>{recognizer=null;if(notice.textContent==='請說英文…')notice.textContent=''}
 try{recognizer.start();notice.textContent='請說英文…'}catch{recognizer=null;notice.textContent='請使用鍵盤語音輸入。'}
 }
 const guide=$('#guide'),lesson=$('#lessonText'),exercise=$('#exercise'),mine=$('#mine'),direct=$('#direct'),binding=$('#binding')
 guide.value=coachGuide
 exercise.selectedIndex=n<0?4:0
 function refresh(){
 const words=state.studied?.day===dayKey()?state.studied.words.slice(-12):[]
 const item=data[i][0]
 const tasks=['先批改我的回答再追問。如果我還沒回答，請先問我題目。','扮演情境中的客戶或同事，跟我輪流練習英文口說。','解釋題目中的關鍵文法，舉兩個例句後出一題練習。','依主題寫一段英文短文並問我一題，等我回答再講解。','教我 '+item+' 的詞義與搭配，給一個工程例句，請我造句。','用以下單字輪流考我，每次一題，不先給答案。'+(words.length?words.join(', '):item+'（今天還沒有練習紀錄，先用目前單字）')]
 lesson.value=['你是我的字嶼英文家教。每輪只問一題，等我作答。保留原意，提供自然英文改寫並解釋一項重點。', '程度 '+(level.value||'B1')+'，教學模式 '+styles[state.tone||0]+'。'+['使用繁體中文解說。','Respond only in English.','用簡短句子並放慢語速。','使用專業、禮貌的職場英文。'][state.tone||0],exercise.selectedIndex<4?l[0]+'｜'+l[1]:'',tasks[exercise.selectedIndex],draft.value.trim()?'我的回答或提問：'+draft.value.trim():''].filter(Boolean).join('\n')
 }
 draft.oninput=exercise.onchange=refresh
 $('#tone').addEventListener('change',refresh)
 refresh()
 function validated(v){
 try{const u=new URL(v.trim())
 if(u.origin==='https://chatgpt.com'&&!u.username&&!u.password&&/^\/g\/g-p-[a-f0-9]{32}(?:-[^/]+)?\/project\/?$/i.test(u.pathname))return u.origin+u.pathname
 if(u.origin==='https://chatgpt.com'&&!u.username&&!u.password&&/^\/g\/g-[a-zA-Z0-9]{5,}(?:-[^/]+)?\/?$/.test(u.pathname))return u.origin+u.pathname
 }catch{}
 return ''
 }
 function sync(){
 const url=validated(state.gpt||'')
 $('#gpturl').value=url;mine.hidden=!url;$('#unbind').hidden=!url
 $('#setup summary').textContent=url?'管理專屬家教':'設定專屬家教'
 direct.hidden=true
 }
 sync()
 const incoming=location.hash.slice(7)
 if(location.hash.startsWith('#coach=')&&/^[a-f0-9]{32}$/i.test(incoming)){
 const url='https://chatgpt.com/g/g-p-'+incoming+'/project'
 if(state.gpt!==url){
 $('#setup').open=true;$('#gpturl').value=url
 binding.textContent='確認下方為你的家教專案後，按「儲存連結」。'
 $('#setup').prepend(binding);$('#setup').prepend($('#setup summary'))
 $('#gpturl').scrollIntoView({block:'center'})
 }else $('#bridge').scrollIntoView()
 }
 $('#bind').onclick=()=>{
 const url=validated($('#gpturl').value)
 if(!url){binding.textContent='請貼上 ChatGPT 專案網址，以 /project 結尾。';return}
 state.gpt=url;save();sync();history.replaceState(null,'',location.pathname+location.search);binding.textContent='已連結。上方可直接開啟家教專案。';mine.scrollIntoView({block:'center'})
 }
 $('#unbind').onclick=()=>{delete state.gpt;save();sync();binding.textContent='已移除此裝置上的連結。'}
 async function copy(field,output,url){
 if(field===lesson)refresh()
 direct.hidden=true
 const text=field.value
 if(url){direct.href=url;direct.hidden=false}
 let pending
 try{pending=navigator.clipboard.writeText(text)}catch{}
 if(url&&pending&&navigator.onLine)window.open(url,'_blank','noopener,noreferrer')
 try{
 if(!pending)throw Error()
 await pending
 output.textContent=url?'已複製。請在 ChatGPT 貼上送出。若未跳轉，請點下方連結。':'已複製。'
 }catch{
 field.closest('details').open=true;field.focus();field.select();output.textContent='請長按選取的文字，手動複製。'
 }
 }
 $('#copyGuide').onclick=()=>copy(guide,binding)
 $('#copyOnly').onclick=()=>copy(lesson,notice)
 $('#send').onclick=()=>copy(lesson,notice,'https://chatgpt.com/')
 mine.onclick=()=>{const u=validated(state.gpt);if(u)copy(lesson,notice,u)}
}

filter()
function openCoach(){if(/^#coach=[0-9a-f]{32}$/i.test(location.hash))tutor();else home()}
openCoach()
window.addEventListener('hashchange',openCoach)
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopAudio();if($('#mic')?.textContent.includes('停止'))$('#mic').click()}else{daily();if(page==='home')home()}})
