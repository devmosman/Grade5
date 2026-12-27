const $=s=>document.querySelector(s)
const read=(k,d)=>JSON.parse(localStorage.getItem(k)||'null')??d
let stats=read('g5-progress',{}),historyLog=read('orbit-log',[]),bonus=read('orbit-bonus',0)
let filter='all',mode='',list=[],results=[],turn=0,locked=false,streak=0,timer,installEvent
const games=['Quick 10','Daily challenge','Math Rocket','Decimal Hunter','Math Racing','Number Detective','Shopping Challenge','Math Puzzle','Boss Battle','Memory Match']
const icons=['⚡','☀️','🚀','🎯','🏎️','🔎','🛒','🧩','👑','🪐']
const units=['Whole number multiplication','Decimal multiplication','Whole number division','Decimal division']
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const btn=(t,f,c='')=>`<button class="${c}" onclick="${f}">${t}</button>`
const back=btn('‹ Home','home()')
const correct=q=>stats[q.id]?.last
const mistakes=qs=>qs.filter(q=>stats[q.id]?.last===false)
const pool=()=>BANK.filter(q=>filter==='all'||q.lesson.startsWith(filter))
const stars=()=>bonus+Object.values(stats).reduce((n,s)=>n+s.correct,0)
const meter=(n,m)=>`<progress value="${n}" max="${m}"></progress>`
function render(html){
 clearInterval(timer);window.speechSynthesis?.cancel()
 $('#stars').textContent='★ '+stars()
 app.innerHTML=html;scrollTo(0,0)
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;if($('#install'))$('#install').hidden=false})
function home(){
 const qs=pool(),n=qs.filter(correct).length
 render(`<section class="hero"><div><small>FIRST TERM &nbsp; / &nbsp; MATH</small>
 <h1>Ready for launch?</h1><p dir="rtl">اختر درسًا وابدأ مغامرتك</p>
 ${btn('Start practice →',"start('Practice')",'primary')}</div><div class="planet"><i></i><b>× ÷</b></div></section>
 <section class="card"><label>Mission &nbsp; · &nbsp; اختر الدرس<select onchange="filter=this.value;home()"><option value="all">All lessons · 154 questions</option>${units.map((u,i)=>`<option value="${i+3}">Topic ${i+3} · ${u}</option>${lessons.filter(l=>l.startsWith(i+3)).map(l=>`<option value="${l.slice(0,3)}">↳ ${l}</option>`).join('')}`).join('')}</select></label>
 ${meter(n,qs.length)}<small>${n} / ${qs.length} correct on last try · ${mistakes(qs).length} to revisit</small></section>
 <div class="grid">${[['📚','Learn','شرح الدروس','learn()'],['✏️','Practice','أسئلة المدرسة',"start('Practice')"],['🎮','Game zone','١٠ ألعاب وتحديات','arcade()'],['🧪','Extra practice','تمارين جديدة',"start('Extra practice')"],['📝','Mock exam','اختبار تجريبي','examMenu()'],['💡','My mistakes','راجع أخطاءك',"start('Mistakes')"],['📊','Progress','تقرير ولي الأمر','report()'],['📄','School PDFs','ملفات المراجعة','sources()']].map(([i,t,a,f])=>btn(`<em>${i}</em>${t}<small>${a}</small>`,f,'tile')).join('')}</div>
 <footer><button id="install" onclick="installEvent.prompt();this.hidden=true" ${installEvent?'':'hidden'}>Install app</button> <span id="offline">${offlineText}</span> · Progress stays on this device</footer>`)
 $('select').value=filter
}
function sources(){render(back+'<h2>School PDFs</h2><section class="card"><a href="sources/revision.pdf">Revision sheet · الأسئلة</a><a href="sources/model-answer.pdf">Answer key · الإجابات</a></section>')}
function speak(t,lang='en-US'){
 if(!window.speechSynthesis)return alert('Voice unavailable on this device')
 speechSynthesis.cancel()
 const u=new SpeechSynthesisUtterance(t.replaceAll('×',' times ').replaceAll('÷',' divided by ').replace(/\.{3,}/g,' blank ').replaceAll('²',' squared ').replaceAll('³',' cubed '))
 u.lang=lang;u.rate=.85;speechSynthesis.speak(u)
}
function steps(q){
 return solve(q).steps.map((s,i)=>`<article><strong>${i+1}. ${s.en}</strong><div dir="rtl">${s.arabic}</div><b>${s.math}</b></article>`).join('')
}
function learn(){
 render(back+'<h2>Learn · خطوة بخطوة</h2>'+lessons.map((l,i)=>{
 const q=BANK.find(q=>q.lesson===l)
 return pool().includes(q)?`<section class="card"><h3>${l}</h3><p>${rules[i]}</p><p dir="rtl">${ar[i]}</p>${btn('🔊 EN','speak(rules['+i+'])')} ${btn('🔊 عربي',"speak(ar["+i+"],'ar-SA')")}<details><summary>Example · ${q.q}</summary>${steps(q)}</details>${btn('Try this lesson →',"filter='"+code(q)+"';start('Practice')",'primary')}</section>`:''
 }).join(''))
}
function examMenu(){render(back+`<h2>Mock exam</h2><section class="card">${filter} · Answers appear after submission.<p dir="rtl">ستظهر الحلول بعد إنهاء الاختبار.</p>${btn('Full selection · '+pool().length,"start('Exam')")} ${btn('Mini · '+Math.min(10,pool().length),"start('Mini exam')")}</section>`)}
function arcade(){
 render(back+`<h2>Game zone</h2><p>Quick 10 & Daily use your selection. Other games use their own skills.</p><div class="grid">${games.map((g,i)=>btn(`<em>${icons[i]}</em>${g}<small>${['عشرة أسئلة كحد أقصى','تحدي اليوم','أطلق الصاروخ بخمس إجابات','حدّد مكان الفاصلة','سابق الزمن في دقيقة','صحّح الناتج','احسب فاتورة الشراء','رتّب خطوات الحل','تحدي الوحدة','طابق العملية بالناتج'][i]}</small>`,i===9?'memory()':i===8?'boss()':`start('${g}')`,'tile')).join('')}</div>`)
}
function boss(){render(back+'<h2>Boss Battle · Score 80% to win</h2>'+units.map((u,i)=>btn(u,`start('Boss Battle',${i+3})`,'tile')).join(''))}
const rand=(a,b)=>a+Math.floor(Math.random()*(b-a+1))
function extra(l,shop=false){
 let n=rand(2,9),m=rand(2,9),d=rand(11,35),k=10**rand(1,3)
 let pair={
 '3.1':[d,k],'3.2':[rand(22,89),rand(22,89)],'3.3':[rand(125,875),n],'3.4':[d,rand(12,89)],'3.5':[rand(100,880),d],'3.6':[d*10,n*10],
 '4.1':[d/100,k],'4.2':[d/10,n],'4.4':[rand(11,250)/100,n],'4.8':[n,d/10],
 '5.1':[n*m*100,m*10],'5.2':[n*m*10+1,m*10+1],'5.5':[d*n,d],'5.6':[d*(100+m),d],
 '6.1':[d/10,k],'6.2':[m*n+.2,m],'6.4':[n*d/10,d],'6.5':[m*n/10,m/10]
 }[l]
 let [a,b]=pair,estimate=['3.2','4.2','5.2','6.2'].includes(l)
 let q={pair,lesson:lessons.find(t=>t.startsWith(l)),q:shop?`One pen costs SAR ${a}. How much for ${b} pens?`:`${estimate?'Estimate ':''}${a} ${l[0]>=5?'÷':'×'} ${b}${l==='3.2'?' (nearest tens)':l==='4.2'?' (nearest whole)':''} = ?`}
 let v=solve(q).value
 q.options=shuffle([v,round(v*10),round(v/10),round(v+1)]).map(String);q.answer=q.options.indexOf(String(v))
 return q
}
const exam=()=>mode==='Exam'||mode==='Mini exam'
const current=()=>list[turn]
const score=()=>results.filter(r=>r.ok).length
let deadline
function start(m,unit){
 mode=m;turn=streak=0;results=[]
 let qs=pool()
 list=shuffle(qs)
 if(m==='Exam')list=qs
 if(m==='Mistakes')list=mistakes(qs)
 if(['Mini exam','Quick 10'].includes(m))list=list.slice(0,10)
 if(m==='Daily challenge'){
 let seed=+new Date(Date.now()+10800000).toISOString().slice(0,10).replaceAll('-','')
 list=qs.map(q=>[q,seed=(seed*16807)%2147483647]).sort((a,b)=>a[1]-b[1]).slice(0,10).map(x=>x[0])
 }
 if(m==='Extra practice')list=Array.from({length:10},()=>extra(code(qs[rand(0,qs.length-1)])))
 if(m==='Boss Battle')list=lessons.filter(l=>l.startsWith(unit)).flatMap(l=>shuffle(BANK.filter(q=>q.lesson===l)).slice(0,2))
 if(m==='Math Rocket')list=Array.from({length:8},()=>extra('5.1'))
 if(m==='Math Racing'){deadline=Date.now()+60000;list=Array.from({length:10},()=>extra('3.1'))}
 if(m==='Decimal Hunter')list=Array.from({length:6},()=>extra('4.4'))
 if(m==='Shopping Challenge')list=Array.from({length:5},()=>extra('4.4',true))
 if(m==='Number Detective')list=Array.from({length:6},()=>{
 const q=extra('4.8');q.q=q.q.replace('?',q.options[(q.answer+1)%4])+'. Find the correct product.';return q})
 if(m==='Math Puzzle')list=shuffle(qs).slice(0,4)
 if(!list.length)return render(back+'<h2>No mistakes here yet! 🌟</h2>')
 show()
}
let order=[],picked=[]
function show(){
 locked=false
 const q=current(),i=idx(q)
 picked=[];order=shuffle([0,1,2]);if(order.join('')==='012')order.reverse()
 const puzzle=mode==='Math Puzzle'
 let game=mode==='Math Rocket'?`<div class="track"><span style="left:${Math.min(90,score()*18)}%">🚀</span></div>Fuel ${score()} / 5`:mode==='Math Racing'?`<div class="track"><span style="left:${turn*9}%">🏎️</span></div><b id="time"></b>`:''
 render(`${back} <strong>${mode} · ${turn+1} / ${list.length}</strong>${meter(turn,list.length)}${game}
 <section class="card"><small>${q.id?'School • '+q.id:'Bonus • '+code(q)} &nbsp; ${exam()?'':'🔥 '+streak}</small>
 <h2>${q.q}</h2>${btn('🔊 Listen','speak(current().q)')}
 ${exam()||puzzle?'':`<details><summary>💡 Hint · تلميح</summary>${rules[i]}<p dir="rtl">${ar[i]}</p><details><summary>First step</summary>${solve(q).steps[0].math}</details></details>`}
 ${puzzle?'<p>Tap the steps in order · رتّب خطوات الحل</p>':''}
 <div class="choices">${puzzle?order.map(j=>btn(solve(q).steps[j].math,'pick(this,'+j+')')).join(''):q.options.map((o,j)=>btn(`<b>${'ABCD'[j]}</b> ${o}`,'answer('+j+')')).join('')}</div>
 <div id="feedback" aria-live="polite"></div></section>`)
 if(mode==='Math Racing'){
 const tick=()=>{let left=Math.ceil((deadline-Date.now())/1000);if(left<=0)return finish();$('#time').textContent=left+' s left'}
 timer=setInterval(tick,250);tick()
 }
}
function pick(el,j){el.disabled=true;picked.push(j);el.prepend(picked.length+' • ');if(picked.length===3)answer(picked.join('')==='012'?current().answer:-1)}
function answer(j){
 if(locked)return
 locked=true
 let q=current(),ok=q.answer===j
 results.push({q,j,ok});streak=ok?streak+1:0
 document.querySelectorAll('.choices button').forEach((b,i)=>{b.disabled=true;if(!exam()&&mode!=='Math Puzzle')b.className=i===q.answer?'good':i===j?'bad':''})
 $('#feedback').innerHTML=btn(turn===list.length-1?'Finish':'Next →','next()','primary')+(exam()?'<p>Answer recorded</p>':`<h3>${ok?'🌟 Great job!':'Let’s solve it together'}</h3>${review(results.at(-1))}${btn('🔊 Steps',"speak(solve(current()).steps.map(s=>s.en+' '+s.math).join('. '))")}${btn('Next →','next()','primary')}`)
 $('#feedback').scrollIntoView({block:'nearest'})
}
function review({q,j,ok}){
 let v=solve(q).value,y=j>=0?parseFloat(q.options[j].replaceAll(',','')):NaN
 let tip=!ok&&(y===v*10||y===v/10)?'راجع مكان الفاصلة وعدد الأصفار.':ar[idx(q)]
 return `${!ok?`<p dir="rtl">${tip}</p>`:''}<p>${j>=0&&!ok?'Your answer · '+q.options[j]+'<br>':''}Answer · <strong>${q.options[q.answer]}</strong></p>${steps(q)}`
}
function next(){if(!locked)return;locked=false;if(++turn===list.length)finish();else show()}
function save(){
 localStorage.setItem('g5-progress',JSON.stringify(stats));localStorage.setItem('orbit-log',JSON.stringify(historyLog));localStorage.setItem('orbit-bonus',bonus)
}
function finish(){
 clearInterval(timer);locked=false
 for(let {q,ok} of results){
 if(!q.id||mode==='Math Puzzle'){bonus+=+ok;continue}
 let s=stats[q.id]??={correct:0,wrong:0};s[ok?'correct':'wrong']++;s.last=ok
 }
 const n=score(),total=list.length
 historyLog.unshift(`${new Date().toLocaleDateString()} · ${mode} · ${n}/${total}`);historyLog=historyLog.slice(0,10);save()
 const won=mode==='Math Rocket'?n>=5:n/total>=.8
 render(`${back}<section class="card"><h1>${won?'🏆':'⭐'} ${n} / ${total}</h1>${won&&mode==='Math Rocket'?'<div class="launch">🚀</div>Lift off!':won?'Mission accomplished!':'Keep exploring!'}<p>${total-results.length} unanswered</p>
 ${results.some(r=>!r.ok)?btn('Retry missed','retry()','primary'):''} ${btn('Games','arcade()')}</section>
 ${results.map(r=>`<details class="card"><summary>${r.ok?'✅':'💡'} ${r.q.q}</summary>${review(r)}</details>`).join('')}`)
}
function retry(){list=results.filter(r=>!r.ok).map(r=>r.q);results=[];turn=streak=0;mode='Retry';show()}
function report(){
 let top=BANK.filter(q=>stats[q.id]?.wrong).sort((a,b)=>stats[b.id].wrong-stats[a.id].wrong).slice(0,5)
 render(back+`<h2>Flight log · تقرير ولي الأمر</h2><section class="card">${[10,50,100,154].map(n=>`${stars()>=n?'🏅':'🔒'} ${n}★`).join(' &nbsp; ')}<p>Latest completed rounds</p>${historyLog.join('<br>')||'No rounds yet'}<h3>Most missed</h3>${top.map(q=>`<p>${stats[q.id].wrong}× · ${q.id} · ${q.q}</p>`).join('')||'—'}</section><section class="card"><h3>Last answer correct · آخر إجابة صحيحة</h3>${lessons.map(l=>{let a=BANK.filter(q=>q.lesson===l),n=a.filter(correct).length;return l+' · '+n+'/'+a.length+meter(n,a.length)}).join('')}</section>`)
}
function memory(){
 let deck=shuffle([2,3,4,5,6,7].map(a=>[a,rand(2,9)])).slice(0,4)
 while(new Set(deck.map(([a,b])=>a*b)).size!==4)return memory()
 let cards=shuffle(deck.flatMap(([a,b],i)=>[[i,a+' × '+b],[i,String(a*b)]])),first=null,count=0,moves=0,busy=false
 render(back+'<h2>Memory Match</h2><p>Find four pairs · طابق كل عملية بناتجها</p><div class="grid memory">'+cards.map(()=>'<button>?</button>').join('')+'</div><p id="moves"></p>')
 let movesEl=$('#moves')
 document.querySelectorAll('.memory button').forEach((el,i)=>el.onclick=()=>{
 if(busy)return
 el.disabled=true;el.textContent=cards[i][1]
 if(!first){first=[el,cards[i][0]];return}
 movesEl.textContent=++moves+' moves'
 let [prev,key]=first;first=null
 if(key===cards[i][0]){
 el.className=prev.className='good'
 if(++count===4){bonus+=4;save();$('#stars').textContent='★ '+stars();movesEl.innerHTML+=' 🏆 +4 ★ '+btn('Again','memory()')}
 }else{busy=true;setTimeout(()=>{prev.disabled=el.disabled=false;prev.textContent=el.textContent='?';busy=false},850)}
 })
}
let offlineText='Preparing offline mode'
home()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{offlineText='✓ Offline ready';if($('#offline'))$('#offline').textContent=offlineText}).catch(()=>{offlineText='Online only';if($('#offline'))$('#offline').textContent=offlineText})
