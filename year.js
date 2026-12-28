const bands=['基礎 A1–A2','中階 B1–B2','進階 C1–C2']
const placement=[
['My sister ___ in Taiwan.','lives','live','living','第三人稱單數，現在簡單式動詞加 s。'],
['They ___ at home yesterday.','were','are','was','yesterday 表示過去，they 搭配 were。'],
['Please put the book ___ the table.','on','during','between','在桌面上用 on。'],
['I have two ___.','children','child','childs','child 的複數是不規則變化。'],
['This box is ___ than that one.','heavier','heaviest','more heavy','than 提示比較級，heavy 變成 heavier。'],
['How ___ water do you need?','much','many','few','water 作不可數名詞時用 much。'],
['We have worked here ___ 2021.','since','for','during','起始時間用 since。'],
['If the sample arrives tomorrow, we ___ it immediately.','will test','would have tested','have tested','未來可能發生的條件，主句可用 will。'],
['The parts ___ before shipment last Monday.','were inspected','inspect','are inspecting','過去時間、複數主詞與被動語態。'],
['Could you tell me where the office ___?','is','is it','does','間接問句使用直述句語序。'],
['The team postponed ___ the prototype.','shipping','to ship','ship','postpone 後接動名詞。'],
['Despite ___ tired, she completed the review.','being','she was','be','despite 後可接名詞或動名詞。'],
['Had we checked the log, we ___ the error earlier.','would have found','will find','would find','過去反事實條件句，主句用 would have 加過去分詞。'],
['Not until Monday ___ the results.','did we receive','we received','we did receive','否定片語置首時，主句用倒裝。'],
['The supplier denied ___ informed of the change beforehand.','having been','to be','have been','deny 接動名詞，完成式被動表示更早收到通知。'],
['The figures are preliminary and should be treated with ___.','caution','certainty','indifference','初步數據應謹慎解讀。'],
['The new finding calls the original assumption into ___.','question','request','appeal','call into question 表示質疑。'],
['The board recommended that the proposal ___ revised.','be','is being','has been','建議語氣的 that 子句可使用原形 be。']]
function ordinal(d=new Date()){return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000}
function initYear(){
 const y=state.year??={start:ordinal(),band:Math.max(0,'ABC'.indexOf(level.value[0]||'A')),logs:{},plans:{},tests:{},auto:true}
 Object.assign(labels,{speech:'口說吻合',tech:'工程英文',mock:'模考',retention:'記憶保留',grammar:'文法',story:'情境閱讀',weekly:'週考',course:'每日單字',oral:'口說任務'})
 save();return y
}
let year,selectedDay=0
function today(){return Math.max(1,Math.min(365,ordinal()-year.start+1))}
function dayNum(){return selectedDay||today()}
function scene(day){
 const week=Math.floor((day-1)/7),group=themes[(day-1)%7]
 const [title,opening]=group[3][week%8].split('|')
 const [end,ask,...answers]=group[4][(week+Math.floor(week/8))%7].split('|')
 const u=(day-1)%7,v=(week+Math.floor(week/8))%7
 const headings=[0,1+(v%3),4+(v%4)].map(j=>summaries[u][(week+j)%8])
 return {title:title+' · '+challenges[u].split(' ')[v],headings,group:group[0],passage:opening+' '+end,ask,answers,role:group[1]+' '+group[2]}
}
function tally(kind,ok){
 const d=year.logs[dayKey()]??={},a=d[kind]??=[0,0];a[1]++;if(ok)a[0]++
}
function recent(a=0,b=6){
 const result={}
 for(let i=a;i<=b;i++)for(const [k,v] of Object.entries(year.logs[dayKey(-i)]||{})){
 const r=result[k]??=[0,0];r[0]+=v[0];r[1]+=v[1]
 }
 return result
}
function weakest(obj=recent()){return Object.keys(obj).filter(k=>obj[k][1]&&k!=='weekly').sort((a,b)=>obj[a][0]/obj[a][1]-obj[b][0]/obj[b][1])[0]}
function recommended(){
 const vals=Object.values(recent(1,7)),n=vals.reduce((t,x)=>t+x[1],0),ok=vals.reduce((t,x)=>t+x[0],0)
 let base=year.band
 if(year.auto&&n>=12)base+=ok/n>=.85?1:ok/n<.55?-1:0
 return Math.max(0,Math.min(2,base))
}
function planDay(d){
 if(!year.plans[d]){year.plans[d]={b:recommended(),done:{}};save()}
 return year.plans[d]
}
function pack(d){return syllabus[planDay(d).b][d-1]}
function complete(d,k){planDay(d).done[k]=true;save()}
function stage(title,body){
 view('course','home')
 studio.innerHTML='<article><section><div class=row><button onclick="home()">← 課表</button><b>'+title+'</b></div>'+body+'</section></article>'
}
function answersEl(options,cb,host='#options'){
 const root=$(host),order=options.map((_,i)=>i)
 for(let i=order.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
 root.innerHTML=''
 for(const j of order){
 const b=document.createElement('button');b.textContent=options[j];root.append(b)
 b.onclick=()=>{for(const x of root.children)x.disabled=true;root.children[order.indexOf(0)].className='good';if(j)b.className='bad';cb(j===0,j)}
 }
}
function assess(){
 const attempt=year.attempt??=[]
 function next(){
 const j=attempt.length
 if(j===placement.length){
 const n=attempt.filter(x=>x===0).length
 year.band=n<8?0:n<15?1:2;year.result=n;year.auto=true
 
 for(const entry of Object.values(year.plans))if(!Object.keys(entry.done).length)entry.b=year.band
 Ultimate.level(year.band);delete year.attempt;save()
 stage('程度測驗結果',`<h2>${n} / 18 · ${bands[year.band]}</h2><p>已設定課程起點。已開始的課保留原教材，下一堂新課採用新程度。這是文法與語彙估計，並非正式 CEFR 檢定。</p><button class=on onclick="home()">開始課程</button><h3>錯題講解</h3>${placement.map((x,i)=>attempt[i]?'<div class=box>'+x[0]+'<br>你選了 '+x[attempt[i]+1]+'，正解為 <b>'+x[1]+'</b><br>'+x[4]+'</div>':'').join('')||'全部答對。'}`);return
 }
 const item=placement[j]
 stage('程度測驗 · '+(j+1)+' / 18','<progress style="width:100%" max=18 value='+j+'></progress><p class=en>'+item[0]+'</p><div id=options class=tasks></div><small>約 5 分鐘，可中途離開並接續作答。</small>')
 answersEl(item.slice(1,4),(_,answer)=>{attempt.push(answer);save();next()})
 }
 next()
}
function goDay(d){selectedDay=d===today()?0:d;home()}
function home(){
 view('home')
 const d=dayNum(),p=planDay(d),x=scene(d),[ids,,,g]=pack(d),w=weakest(),done=p.done,week=Math.ceil(d/7)
 const units=[['course','今日四字',ids.map(i=>data[i][0]).join(' · '),'vocabLesson('+d+')'],
 ['grammar',concepts[g][0],'在完整例句中練習詞形','grammarDay('+d+')'],
 ['story','情境閱讀',x.title+' · 理解題','storyDay('+d+')'],
 ['dict','聽力與聽寫',drillType(p.b)?'聽完整例句':'先聽單字，練習拼字','practiceDay('+d+')'],
 ['oral','口說與家教','跟讀、錄音與情境應答','oralDay('+d+')']]
 if(d%7===0||d===365)units.push(['weekly','本週小考','從這週學過的單字出題','exam('+week+')'])
 const priority={spell:'dict',dict:'dict',quiz:'course',read:'story'}[w]||w
 const next=units.find(z=>!done[z[0]]&&z[0]===priority)||units.find(z=>!done[z[0]])
 const count=units.filter(z=>done[z[0]]).length
 const dueN=choices().filter(due).length
 studio.innerHTML=`<article class=lead><svg viewBox="0 0 250 190" aria-hidden=true><circle cx="165" cy="60" r="38" fill="#ffcc72"/><path fill="#82bd9d" d="M0 190L111 62L177 130L250 57V190"/><path fill="#43927f" d="M12 190L145 106L210 142L250 112V190"/><path fill="#236e61" d="M35 190Q119 148 250 170V190"/></svg><small>DAY ${String(d).padStart(3,'0')} / 365</small><h2>${x.title}</h2><p>${x.group} · ${bands[p.b]}<br>已完成 ${count} / ${units.length} 項</p><button id=resume onclick="${next?next[3]:'weeklyReport()'}">${next?'開始'+next[1]:'查看週報'} →</button></article>
 ${d===today()?Ultimate.plan():''}<div class=row><button id=assess onclick="assess()">${year.attempt?'繼續測驗':year.result==null?'測英文程度':'程度 '+year.result+'/18 · 重測'}</button><button class=push onclick="weeklyReport()">每週報告</button></div>
 <div class=chooser><button ${d===1?'disabled':''} onclick="goDay(${d-1})">‹</button><select aria-label="選擇課程日" id=daypick>${Array.from({length:365},(_,j)=>'<option value="'+(j+1)+'">第 '+(j+1)+' 天 · '+scene(j+1).title+(j+1===today()?'（今天）':'')+'</option>').join('')}</select><button ${d===365?'disabled':''} onclick="goDay(${d+1})">›</button><button onclick="goDay(today())">今天</button></div>
 <details><summary>個人化設定 · ${year.auto?'自動調整':bands[year.band]}</summary><p>從首次使用 V3.0 起每天一課。可以補課或預習。前七天累積 12 題後，正確率達 85% 升一級，低於 55% 降一級。以測驗或自選程度為基準，上下最多一級。</p><select id=band aria-label="課程程度"><option value="-1">自動調整</option>${bands.map((b,i)=>'<option value="'+i+'">'+b+'</option>').join('')}</select><small>已開始的課不會換字。單字庫的篩選獨立設定。</small></details>
 <h3>第 ${week} 週 · 每日課表</h3>${w?'<p><small>近七天建議加強 '+labels[w]+'，已優先安排相關練習。</small></p>':''}
 <div class=tasks>${units.map(([k,t,sub,act],i)=>task('0'+(i+1),t,sub,act,done[k]?'完成':'')).join('')}</div>
 <h3>自由練習</h3><div class=tasks>${task('↺','FSRS 複習',dueN+' 個單字到期 · 依單字庫篩選','words(4)')}${task('Aa','聽音拼字','單字原音與錯題','drill(0)')}${task('AB','例句聽寫','完整句子','drill(1)')}${task('▶','跟讀錄音','回放與比對','drill(2)')}${task('EN','工程師英文','八種場景與聽力示範','tutor('+((week-1)%8)+')')}</div>`
 $('#daypick').value=d;$('#daypick').onchange=e=>goDay(+e.target.value)
 $('#band').value=year.auto?-1:year.band
 $('#band').onchange=e=>{const b=+e.target.value;year.auto=b<0;if(b>=0)year.band=b;for(const a of Object.values(year.plans))if(!Object.keys(a.done).length)a.b=recommended();save();home()}
}
function vocabLesson(d){
 const ids=pack(d)[0]
 stage('第 '+d+' 天 · 今日四字',ids.map(i=>`<div class=box><span class=chip>${data[i][1]}</span><h2>${data[i][0]}</h2>${data[i][4]}<p>${data[i][6]}</p><small>${data[i][7]}</small><br><button onclick="listen('us',this,${i})">▶ 單字</button> <button onclick="listen('ex',this,${i})">▶ 例句</button> <button onclick="tutor(-1,${i})">造句</button><output></output></div>`).join('')+'<button class=on id=learned>學完四字，練文法 →</button>')
 $('#learned').onclick=()=>{if(d===today())Ultimate.mark(1);complete(d,'course');state.studied={day:dayKey(),words:[...new Set([...(state.studied?.day===dayKey()?state.studied.words:[]),...ids.map(i=>data[i][0])])]};credit('course');grammarDay(d)}
}
function grammarDay(d){
 const [[i],pos,word,g]=pack(d),x=data[i],line=x[11],hint=word[0]+'＿'.repeat(word.length-1)
 stage(concepts[g][0],`<p class=en>${line.slice(0,pos)}<mark>${hint}</mark>${line.slice(pos+word.length)}</p><p>${x[12]}</p><small>依原句補出單字，共 ${word.length} 個字母。其他合理答案未必符合原文。</small><p><input aria-label="文法填空" id=gap autocomplete=off spellcheck=false></p><button id=checkGap class=on>核對原句</button><details><summary>文法提示</summary>${concepts[g][1]}<br>再給一點提示：${word.slice(0,Math.ceil(word.length/2))}…</details><div id=response role=status></div>`)
 $('#checkGap').onclick=e=>{
 const v=$('#gap').value.trim();if(!v)return $('#gap').focus()
 const ok=v.toLowerCase()===word.toLowerCase();e.target.disabled=$('#gap').disabled=true
 Ultimate.mistake('文法',line.slice(0,pos)+' ___ '+line.slice(pos+word.length),word,ok,concepts[g][1]);complete(d,'grammar');tally('grammar',ok);credit('grammar')
 $('#response').innerHTML='<div class=answer><b>'+(ok?'正確':'原文用字')+' · '+word+'</b><p>'+line+'</p>'+concepts[g][1]+'</div><button onclick="storyDay('+d+')">下一步 · 閱讀 →</button>'
 }
}
function storyDay(d){
 const x=scene(d)
 stage('閱讀 · '+x.title,`<p class=en>${x.passage}</p><h3>What is the main topic?</h3><div class=tasks id=headings></div><div id=second hidden><h3>${x.ask}</h3><div class=tasks id=options></div><div id=response role=status></div></div>`)
 answersEl(x.headings,ok=>{tally('story',ok);credit('story');$('#second').hidden=false;$('#second').scrollIntoView({block:'nearest'})},'#headings')
 answersEl(x.answers,ok=>{if(d===today())Ultimate.mark(2);complete(d,'story');tally('story',ok);credit('story');$('#response').innerHTML='<p class=answer>'+(ok?'正確！':'答案是 ')+x.answers[0]+'</p><button onclick="practiceDay('+d+')">下一步 · 聽力 →</button>'})
}
function drillType(b){const w=weakest();return w==='dict'?1:w==='spell'?0:b===0?0:1}
function practiceDay(d){
 const p=planDay(d),ids=pack(d)[0],type=drillType(p.b)
 const sorted=ids.slice().sort((i,j)=>data[i][6].length-data[j][6].length)
 drill(type,sorted[p.b===2?3:p.b],d)
}
function oralDay(d){
 const x=scene(d),p=planDay(d),i=pack(d)[0][2]
 stage('口說 · '+x.title,`<p>${x.passage}</p><div class=box>${x.role}<br><small>${['用一句英文說明重點。','用兩到三句話說明原因和下一步。','比較兩個做法，說明取捨並回應質疑。'][p.b]}</small></div>
 <h3>先跟讀，再錄下回答</h3><div>${data[i][6]}<br><button onclick="listen('ex',this,${i})">▶ 聽例句</button><output></output></div><div id=rec></div><p><textarea id=reply rows=3 aria-label="口說草稿" placeholder="也可以輸入英文回答"></textarea></p><button id=finish class=on>完成練習</button> <button id=bring>帶到家教 →</button><output id=oralMsg></output>`)
 let finished=false
 const finish=()=>{if(!finished){finished=true;complete(d,'oral');credit('oral')}$('#oralMsg').textContent='已完成，可回課表或帶到家教。'}
 recording(finish)
 $('#finish').onclick=()=>{if(!finished&&!$('#reply').value.trim())return $('#oralMsg').textContent='請先錄音或輸入回答。';finish()}
 $('#bring').onclick=()=>{const reply=$('#reply').value.trim();if(reply)finish();lessonCoach(d,reply)}
}
function lessonCoach(d,reply=''){
 tutor(-1,pack(d)[0][0],d)
 $('#draft').value=reply
 $('#draft').oninput()
}
function exam(w){
 const start=(w-1)*7+1,end=Math.min(365,w*7),ids=[]
 for(let d=start;d<=end;d++)ids.push(...pack(d)[0].slice(0,2))
 let correct=0,j=0,miss=[]
 function prompt(){
 if(j===ids.length){
 year.tests[w]={correct,n:j,miss,time:Date.now(),date:dayKey()};complete(end,'weekly');save()
 stage('第 '+w+' 週小考',`<h2>${correct} / ${j}</h2>${miss.map(i=>'<p>'+data[i][0]+' · '+data[i][4]+'</p>').join('')||'<p>全部答對！</p>'}<button onclick="weeklyReport(${w})">看週報</button>`)
 return}
 const i=ids[j],opts=new Set([data[i][4]])
 for(let k=1;opts.size<4;k++)opts.add(data[(i+k*13)%data.length][4])
 stage('週考 · '+(j+1)+' / '+ids.length,'<h2>'+data[i][0]+'</h2><div class=tasks id=options></div><div id=response></div>')
 answersEl([...opts],ok=>{
 if(ok)correct++;else{miss.push(i);if(!state.wrong.includes(i))state.wrong.push(i)}
 tally('weekly',ok);credit('weekly');j++
 $('#response').innerHTML='<p>'+data[i][6]+'</p><button class=on id=advance>'+(j===ids.length?'查看結果':'下一題 →')+'</button>'
 $('#advance').onclick=prompt
 })
 }
 prompt()
}
function weeklyReport(w=Math.ceil(today()/7)){
 view('report','stats')
 const days=Math.min(7,365-(w-1)*7),first=year.start+7*(w-1)-ordinal(),last=first+days-1
 const range=Array.from({length:days},(_,i)=>first+i)
 const scores=recent(-last,-first),weak=weakest(scores),names=Object.keys(scores)
 const sums=range.map(totalDay),total=sums.reduce((a,b)=>a+b,0),peak=Math.max(1,...sums)
 const prev=w>1?Array.from({length:7},(_,i)=>totalDay(first-7+i)).reduce((a,b)=>a+b,0):0
 const test=year.tests[w]
 const skills={}
 for(const i of range)for(const [k,v] of Object.entries(historyDays[dayKey(i)]||{}))skills[k]=(skills[k]||0)+v
 const recommendation=({grammar:'重讀文法例句，遮住動詞再寫一次。',dict:'短句先聽兩遍，寫完再逐字核對。',spell:'先聽單字再拼寫，注意字尾。',read:'重讀短文，找出支持答案的句子。',story:'先讀問題，再找出情境中的關鍵限制。',quiz:'先回想詞義再翻卡，重練錯題。'})[weak]||'完成今天的聽寫與閱讀，累積可分析的作答紀錄。'
 const text=['字嶼 · 第 '+w+' 週學習報告',dayKey(first)+' 至 '+dayKey(last),'學習 '+sums.filter(Boolean).length+' 天，完成 '+total+' 次練習',...Object.entries(skills).map(([k,v])=>labels[k]+' '+v+' 次'),...names.map(k=>labels[k]+' 答對 '+scores[k].join('/')),test?'週考 '+test.correct+'/'+test.n:'尚未完成週考','建議 '+recommendation].join('\n')
 studio.innerHTML=`<article><section><span class=chip>第 ${w} 週 · ${dayKey(first)} 至 ${dayKey(last)}</span>
 <h2>學習 ${sums.filter(Boolean).length} 天 · ${total} 次練習</h2>
 <p>${w>1?'前一週共 '+prev+' 次':'從首次開啟 V3.0 起，每七天一期，最後一天為年度回顧。'}</p>
 <div class=bars>${range.map((r,j)=>'<div>'+sums[j]+'<i style="height:'+Math.max(3,sums[j]*72/peak)+'px"></i>'+dayKey(r).split('-').slice(1).join('/')+'</div>').join('')}</div>
 <h3>答題表現</h3>${names.map(k=>'<div class=meter><span>'+labels[k]+'</span><progress max='+scores[k][1]+' value='+scores[k][0]+'></progress><b>'+scores[k].join('/')+' · '+Math.round(100*scores[k][0]/scores[k][1])+'%</b></div>').join('')||'這週還沒有計分作答。'}
 <p><small>${Object.entries(skills).map(([k,v])=>labels[k]+' × '+v).join('　')}</small></p>
 <div class=box><b>${weak?'建議加強 '+labels[weak]:'下一步'}</b><br>${recommendation}</div>
 <h3>週考 · ${test?test.correct+'/'+test.n:'尚未完成'}</h3>
 ${test?test.miss.map(i=>data[i][0]).join(' · '):''}
 <div class=row><button class=on onclick="exam(${w})">${test?'重新測驗':'開始週考'}</button><button id=downloadReport>下載週報</button></div>
 <div class=row><button ${w<=1?'disabled':''} onclick="weeklyReport(${w-1})">上一週</button><button onclick="weeklyReport()">本週</button><button ${w>=Math.ceil(today()/7)?'disabled':''} onclick="weeklyReport(${w+1})">下一週</button></div>
 <small>練習依實際作答日統計，週考顯示該教材週最近一次成績。可透過上方裝置同步合併其他裝置紀錄。</small></section></article>`
 $('#downloadReport').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',text],{type:'text/plain;charset=utf-8'}));a.download='Island-week-'+w+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
}
