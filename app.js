'use strict'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{}
/* saved on this device – the first three keys are the ones of version 2, so nobody loses progress */
let stats=obj(read('g5-progress',{})),historyLog=read('orbit-log',[]),bonus=+read('orbit-bonus',0)||0
const freshState=()=>({sound:true,arabic:true,ship:0,streak:0,daily:'',badges:[],best:{},certs:{},names:['',''],kid:'',flip:true})
let S=Object.assign(freshState(),obj(read('orbit-state',{})))
if(!Array.isArray(historyLog))historyLog=[]
if(!Array.isArray(S.badges))S.badges=[]
S.best=obj(S.best);S.certs=obj(S.certs)
if(!Array.isArray(S.names))S.names=['','']
let filter='all',mode='',list=[],results=[],turn=0,locked=false,streak=0,tries=0,timer,installEvent
const units=['Whole number multiplication','Decimal multiplication','Whole number division','Decimal division']
const unitsAr=['ضرب الأعداد الصحيحة','ضرب الأعداد العشرية','قسمة الأعداد الصحيحة','قسمة الأعداد العشرية']
const lessonsAr=['الضرب في ١٠ و١٠٠ و١٠٠٠','تقدير ناتج الضرب','الضرب في رقم واحد','رقمان × رقمان','ثلاثة أرقام × رقمين','الضرب مع الأصفار','ضرب العشري في ١٠ و١٠٠','تقدير ضرب العشري','عشري × عدد صحيح','مكان الفاصلة','القسمة الذهنية','تقدير ناتج القسمة','القسمة على رقمين','قسمة الأعداد الكبيرة','قسمة على ١٠ و١٠٠ و١٠٠٠','تقدير قسمة العشري','عشري ÷ رقمين','القسمة على عشري']
const planets=['🌍','🌕','🪐','🌎','🌑','🌏']
const ships=[['🚀',0],['🛸',30],['🛰️',75],['🐉',140],['🦅',220],['🦄',320],['👑',450]]
const ranks=[[0,'Cadet','متدرّب'],[30,'Pilot','طيّار'],[75,'Captain','كابتن'],[140,'Commander','قائد'],[220,'Astronaut','رائد فضاء'],[320,'Star Master','سيد النجوم'],[450,'Galaxy Legend','أسطورة المجرة']]
const rank=()=>ranks.filter(r=>stars()>=r[0]).at(-1)
const badges=[
 ['first','🎖️','First mission','أول مهمة',()=>historyLog.length>0],
 ['combo5','🔥','5 in a row','٥ متتالية',()=>(S.best.combo||0)>=5],
 ['combo10','⚡','10 in a row','١٠ متتالية',()=>(S.best.combo||0)>=10],
 ['daily3','📅','3 days in a row','٣ أيام متتالية',()=>S.streak>=3],
 ['daily7','🗓️','7 days in a row','٧ أيام متتالية',()=>S.streak>=7],
 ['planet','🪐','First 3-star planet','أول كوكب كامل',()=>lessons.some(l=>planetStars(l)===3)],
 ...units.map((u,i)=>['topic'+(i+3),['✖️','🎯','➗','🧪'][i],'Topic '+(i+3)+' complete','إتقان الوحدة',()=>lessons.filter(l=>l.startsWith(i+3)).every(l=>planetStars(l)===3)]),
 ['meteor','☄️','Meteor hero · 12 hits','بطل الشهب',()=>(S.best.meteor||0)>=12],
 ['exam','🎓','Exam 80%+','اختبار بدرجة ٨٠٪',()=>(S.best.exam||0)>=80],
 ['memory','🧠','Strong memory · 10 kept','ذاكرة قوية: ١٠ أسئلة',()=>(S.best.kept||0)>=10],
 ['duel','⚔️','First duel','أول تحدٍّ',()=>(S.best.duels||0)>=1]
]
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const rand=(a,b)=>a+Math.floor(Math.random()*(b-a+1))
const btn=(t,f,c='')=>`<button class="${c}" onclick="${f}">${t}</button>`
const arab=(t,tag='p')=>S.arabic?`<${tag} dir="rtl" class="ar">${t}</${tag}>`:''
const correct=q=>stats[q.id]?.last
const mistakes=qs=>qs.filter(q=>stats[q.id]?.last===false)
const pool=()=>BANK.filter(q=>filter==='all'||q.lesson.startsWith(filter))
const stars=()=>bonus+Object.values(stats).reduce((n,s)=>n+(s.correct||0),0)
const meter=(n,m)=>`<div class="bar"><i style="width:${m?n/m*100:0}%"></i></div>`
const planetStars=l=>{const a=BANK.filter(q=>q.lesson===l),n=a.filter(correct).length/a.length;return n===1?3:n>=.7?2:n>=.35?1:0}
const today=(shift=0)=>new Date(Date.now()+10800000+shift*86400000).toISOString().slice(0,10)      // Riyadh date

/* ---------- sound and celebration ---------- */
let ac
function tone(f,dur=.12,type='sine'){
 if(!S.sound)return
 try{
 ac??=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()
 f.forEach((x,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*dur
 o.type=type;o.frequency.value=x;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.16,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+dur)
 o.connect(g).connect(ac.destination);o.start(t);o.stop(t+dur+.02)})
 }catch{}
}
const sfx={ok:()=>tone([660,880]),no:()=>tone([240,190],.15,'triangle'),win:()=>tone([523,659,784,1047],.14),tap:()=>tone([440],.05),jump:()=>tone([520,700],.06)}
function confetti(){
 $$('.confetti').forEach(x=>x.remove())
 const box=document.createElement('div');box.className='confetti'
 box.innerHTML=Array.from({length:30},(_,i)=>`<span style="left:${Math.random()*100}%;animation-delay:${Math.random()*.8}s;font-size:${18+Math.random()*20}px">${['⭐','🌟','🪐','✨','🎉'][i%5]}</span>`).join('')
 document.body.appendChild(box);setTimeout(()=>box.remove(),3600)
}
function toast(html){
 const t=document.createElement('div');t.className='toast';t.innerHTML=html;$('#toasts').appendChild(t);setTimeout(()=>t.remove(),4200)
}
function save(){write('g5-progress',stats);write('orbit-log',historyLog);write('orbit-bonus',bonus);write('orbit-state',S)}
/* call after anything that can earn stars: updates the counter, announces new badges and ships */
let lastStars=0
function award(){
 for(const [id,icon,en,a,test] of badges)if(!S.badges.includes(id)&&test()){S.badges.push(id);toast(`<b>${icon} New badge!</b> ${en}<br><span dir="rtl">وسام جديد: ${a}</span>`);sfx.win()}
 const now=stars();for(const [icon,n] of ships)if(n>lastStars&&n<=now)toast(`<b>${icon} New ship unlocked!</b><br><span dir="rtl">مركبة جديدة في صفحة الجوائز</span>`)
 checkCerts();lastStars=now;save();const el=$('#stars');if(el)el.textContent='★ '+now
}
const addStars=n=>{bonus+=n;award()}

/* ---------- screens and the Back button ---------- */
const SCREENS={duelMenu,certificate,worksheet,home,map,lesson,arcade,rewards,examMenu,boss,report,sources}
let place={name:'home'}
function page(name,arg,html){
 if(place.name!==name||place.arg!==arg){place={name,arg};try{history.pushState(place,'')}catch{}}
 render(html)
}
function render(html,nav=true){
 clearInterval(timer);stopMeteors();$$('.confetti').forEach(x=>x.remove());window.speechSynthesis?.cancel()
 $('#stars').textContent='★ '+stars()
 document.body.classList.toggle('playing',!nav)
 $$('nav button').forEach(b=>b.classList.toggle('on',b.dataset.s===({lesson:'map',boss:'arcade',duelMenu:'arcade',certificate:'rewards',worksheet:'rewards',sources:'home',report:'rewards'}[place.name]||place.name)))
 app.innerHTML=html;scrollTo(0,0)
}
window.addEventListener('popstate',e=>{
 const p=e.state||{name:'home'}
 place=SCREENS[p.name]?p:{name:'home'};SCREENS[place.name](place.arg)
})
const leave=()=>{if(mode==='Exam'||mode==='Mini exam')toast('Exam saved. Continue any time.<br><span dir="rtl">تم حفظ الاختبار، يمكنك المتابعة لاحقًا.</span>');home()}
const bar=(t,f='leave()')=>`<div class="top">${btn('✕',f,'x')}<strong>${t}</strong></div>`
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;if($('#install'))$('#install').hidden=false})

/* ---------- home ---------- */
function home(){
 filter='all'
 const n=BANK.filter(correct).length,due=dueList().length,miss=mistakes(BANK).filter(q=>!isDue(q)).length,exam=read('orbit-exam',null),[lo,en,a]=rank(),nextRank=ranks.find(r=>r[0]>stars())
 const next=lessons.find(l=>planetStars(l)<3)||lessons[0],i=lessons.indexOf(next),doneToday=S.daily===today()
 page('home',undefined,`<section class="hero"><div><small>${en.toUpperCase()}</small>
 <h1>${n?'Welcome back!':'Ready for launch?'}</h1>${arab(n?'أكمل مغامرتك واجمع النجوم':'اختر كوكبًا وابدأ مغامرتك')}
 ${nextRank?`<div class="rankbar">${meter(stars()-lo,nextRank[0]-lo)}<small>${nextRank[0]-stars()} ★ to ${nextRank[1]}</small></div>`:''}</div>
 <div class="planet"><i></i><b>× ÷</b></div><span class="myship">${ships[S.ship][0]}</span></section>
 ${exam?btn('📝 Continue my exam <small>متابعة الاختبار</small>','resumeExam()','wide warn'):''}
 ${btn(`<em>${planets[i%6]}</em><span><b>Next: ${next}</b><small dir="rtl">${lessonsAr[i]}</small></span>`,`lesson('${next.slice(0,3)}')`,'wide next')}
 ${btn(`<em>☀️</em><span><b>Daily challenge ${doneToday?'✓':'· +5 ★'}</b><small dir="rtl">${doneToday?'أحسنت! عد غدًا لتحدٍّ جديد':'٥ أسئلة كل يوم'}${S.streak?' · 🔥 '+S.streak:''}</small></span>`,"start('Daily challenge')",'wide next')}
 ${due?btn(`<em>🧠</em><span><b>Review time · ${due} question${due>1?'s':''}</b><small dir="rtl">حان وقت مراجعة أسئلة سابقة حتى لا تُنسى</small></span>`,"start('Review')",'wide next review'):''}
 ${miss?btn(`<em>💡</em><span><b>Fix my ${miss} mistake${miss>1?'s':''}</b><small dir="rtl">راجع أخطاءك واسترجع النجوم</small></span>`,"start('Mistakes')",'wide next'):''}
 <section class="card"><b>${n} / 154 school questions</b>${meter(n,154)}<div class="row">${btn('✏️ Mixed practice',"start('Practice')")}${btn('🧪 New questions',"start('Extra practice')")}</div></section>
 <section class="card settings"><div class="row">${btn((S.sound?'🔔':'🔕')+' Sounds',"toggle('sound')",S.sound?'on':'')}${btn('ع Arabic help',"toggle('arabic')",S.arabic?'on':'')}</div>
 <div class="row">${btn('👨‍👩‍👦 Parents · ولي الأمر','report()')}${btn('📄 School PDFs','sources()')}</div></section>
 <footer><button id="install" onclick="installEvent.prompt();this.hidden=true" ${installEvent?'':'hidden'}>📲 Install app</button> <span id="offline">${offlineText}</span> · Progress stays on this device</footer>`)
}
function toggle(k){S[k]=!S[k];save();sfx.tap();home()}
function sources(){page('sources',undefined,'<h2>School PDFs · ملفات المدرسة</h2><section class="card"><a href="sources/revision.pdf">📄 Revision sheet · الأسئلة</a><a href="sources/model-answer.pdf">🔑 Answer key · الإجابات (لولي الأمر)</a></section>')}

/* ---------- planet map and lesson page ---------- */
function map(){
 page('map',undefined,`<h2>Planet map</h2>${arab('كل درس كوكب. اجمع ٣ نجوم في كل كوكب!')}`+units.map((u,k)=>`<section class="card zone z${k}"><h3>Topic ${k+3} · ${u}</h3>${arab(unitsAr[k])}<div class="map">${lessons.filter(l=>l.startsWith(k+3)).map(l=>{
 const i=lessons.indexOf(l),s=planetStars(l)
 return `<button onclick="lesson('${l.slice(0,3)}')" class="world ${s===3?'done':''}"><em>${planets[i%6]}</em><b>${l}</b><small dir="rtl">${lessonsAr[i]}</small><span class="st" aria-label="${s} of 3 stars">${'★'.repeat(s)}<i>${'★'.repeat(3-s)}</i></span></button>`}).join('')}</div></section>`).join(''))
}
let shown=1,demo
function lesson(c){
 filter=c;shown=1
 const l=lessons.find(x=>x.startsWith(c));demo=BANK.find(q=>q.lesson===l&&!['3.1-1','3.6-1','6.5-1'].includes(q.id))
 if(c==='3.6')demo=BANK.find(q=>q.id==='3.6-3')
 drawLesson(l)
}
function drawLesson(l){
 const i=lessons.indexOf(l),qs=BANK.filter(q=>q.lesson===l),s=solve(demo),all=shown>s.steps.length,c=l.slice(0,3)
 page('lesson',c,`<h2>${planets[i%6]} ${l}</h2>${arab(lessonsAr[i])}
 <section class="card"><h3>💡 The idea · الفكرة</h3><p>${rules[i]}</p>${arab(ar[i])}<div class="row">${btn('🔊 English','speak(rules['+i+'])')}${S.arabic?btn('🔊 عربي',"speak(ar["+i+"],'ar-SA')"):''}</div></section>
 <section class="card"><h3>👀 Watch · شاهد الحل</h3><h2 class="q">${clean(demo.q)}</h2>${stepList(s,shown)}
 ${all?`${picture(s)}<p class="answer">✅ ${demo.options[demo.answer]}</p>`:btn(shown===s.steps.length?'Show the answer':'Next step ↓','moreSteps()','primary wide')}</section>
 ${btn(`🎯 My turn! ${qs.filter(correct).length} / ${qs.length} <small>دوري الآن</small>`,"start('Practice')",'wide '+(all?'primary':''))}
 ${btn('🧪 More like this <small>أسئلة جديدة مشابهة</small>',"start('Extra practice')",'wide')}`)
}
function moreSteps(){shown++;sfx.tap();const y=scrollY;drawLesson(demo.lesson);scrollTo(0,y);$$('article').at(-1)?.scrollIntoView({block:'nearest'})}
const clean=t=>t.replace(/\s*:?\s*\.{4,}/,m=>m.includes('=')?m:'').replace(/\.{4,}/,'<span class="blank">?</span>')
const picture=s=>s.visual?`<div class="visual">${s.visual}${s.visual.includes('id="jump"')?btn('⏵ Watch the point jump <small>شاهد الفاصلة تقفز</small>','playJump()','small'):''}</div>`:''
function stepList(s,n=9){
 return (s.story?`<article class="story"><strong>📖 ${s.story.en}</strong>${arab(s.story.arabic,'div')}<b>${s.story.math}</b></article>`:'')
 +s.steps.slice(0,n).map((x,i)=>`<article><strong><span>${i+1}</span>${x.en}</strong>${arab(x.arabic,'div')}<b>${x.math}</b></article>`).join('')
}
const steps=q=>stepList(solve(q))
function jumpTo(p){J.pos=p;const w=$('#jump');if(!w)return;w.querySelector('i').style.left=p*38+'px';w.querySelector('.now').textContent=fmt(jumpValue())
 const f=document.createElement('div');f.innerHTML=jumpTiles();w.querySelectorAll('span').forEach((x,i)=>x.className=f.querySelectorAll('span')[i].className)}
function playJump(){
 clearInterval(timer);jumpTo(J.start);const d=Math.sign(J.end-J.start)
 timer=setInterval(()=>{if(!$('#jump')||J.pos===J.end)return clearInterval(timer);jumpTo(J.pos+d);sfx.jump()},700)
}
function speak(t,lang='en-US'){
 if(!window.speechSynthesis)return toast('Voice is not available on this device')
 speechSynthesis.cancel()
 const u=new SpeechSynthesisUtterance(t.replace(/<[^>]+>/g,' ').replaceAll('×',lang==='ar-SA'?' في ':' times ').replaceAll('÷',lang==='ar-SA'?' على ':' divided by ').replaceAll('≈',' is about ').replaceAll('→',' then ').replace(/[✓“”]/g,'').replace(/\.{3,}/g,' blank ').replaceAll('²',' squared ').replaceAll('³',' cubed '))
 u.lang=lang;u.rate=.85;speechSynthesis.speak(u)
}

/* ---------- new questions ---------- */
const things=[['pen','🖊️'],['juice box','🧃'],['sticker pack','✨'],['notebook','📓'],['cookie','🍪'],['toy car','🚗']]
function extra(l,shop=false){
 const nz=(a,b)=>{let x;do x=rand(a,b);while(x%10===0);return x}             // no trailing zero, so decimals stay decimals
 let n=rand(2,9),m=rand(2,9),d=nz(11,35),k=10**rand(1,3)
 let pair=shop?[rand(6,50)/4,rand(2,8)]:{
 '3.1':[d,k],'3.2':[nz(22,89),nz(22,89)],'3.3':[rand(125,875),n],'3.4':[d,nz(12,89)],'3.5':[nz(101,880),d],'3.6':[d*10,n*10],
 '4.1':[nz(11,350)/100,k],'4.2':[d/10,n],'4.4':[nz(11,250)/100,n],'4.8':[n,d/10],
 '5.1':rand(0,1)?[n*m*100,m*10]:[n*m*10,m],'5.2':[n*m*10+1,m*10+1],'5.5':[d*n,d],'5.6':[d*(100+m),d],
 '6.1':[d/10,k],'6.2':[round(m*n+.2),m],'6.4':[round(n*d/10),d],'6.5':[round(m*n/10),m/10]
 }[l]
 let [a,b]=pair,estimate=['3.2','4.2','5.2','6.2'].includes(l),item=things[rand(0,5)]
 let q={pair,lesson:lessons.find(t=>t.startsWith(l)),story:shop,q:shop?`${item[1]} One ${item[0]} costs ${fmt(a)} riyals. How much do ${b} cost?`:`${estimate?'Estimate ':''}${fmt(a)} ${l[0]>=5?'÷':'×'} ${fmt(b)}${l==='3.2'?' (nearest ten)':l==='4.2'?' (nearest whole number)':''} = ?`}
 let v=solve(q).value,whole=Number.isInteger(v)&&!'46'.includes(l[0])
 // wrong answers copy real mistakes: a zero more or less, a small slip, double, swapped digits
 let digits=String(v),swap=digits.length>1&&!digits.includes('.')?+(digits[1]+digits[0]+digits.slice(2)):v+2
 let near=v>=100?v+(rand(0,1)?10:100):round(v+(Number.isInteger(v)?1:.1))
 let wrong=[...new Set([round(v*10),round(v/10),near,swap,v*2,v+20].map(round))].filter(x=>x>0&&x!==v&&(!whole||Number.isInteger(x)))
 q.options=shuffle([v,...wrong.slice(0,3)]).map(fmt);q.answer=q.options.indexOf(fmt(v))
 return q
}

/* ---------- question rounds ---------- */
const isExam=()=>mode==='Exam'||mode==='Mini exam'
const current=()=>list[turn]
const score=()=>results.filter(r=>r?.ok).length
const secondChance=()=>['Practice','Extra practice','Mistakes','Review','Retry','Daily challenge'].includes(mode)
let deadline,left,startCombo=0
/* not answered yet first, then the wrong ones, then the rest: ten at a time */
const nextTen=qs=>{const f=t=>shuffle(qs.filter(t));return [...f(q=>!stats[q.id]),...f(q=>stats[q.id]?.last===false),...f(correct)].slice(0,10)}
function begin(){if(place.name!=='round'){place={name:'round'};try{history.pushState(place,'')}catch{}}show()}
function start(m,unit){
 mode=m;turn=streak=0;results=[]
 let qs=pool()
 list=nextTen(qs)
 if(m==='Exam')list=qs
 if(m==='Mistakes'){const m=mistakes(qs),later=m.filter(q=>!isDue(q));list=shuffle(later.length?later:m).slice(0,10)}
 if(m==='Review')list=shuffle(dueList()).slice(0,10)
 if(m==='Quick 10')list=shuffle(qs).slice(0,10)
 if(m==='Mini exam'){const by=shuffle(lessons.filter(l=>qs.some(q=>q.lesson===l)));list=[];while(list.length<Math.min(10,qs.length))for(const l of by){const q=shuffle(qs.filter(q=>q.lesson===l&&!list.includes(q)))[0];if(q&&list.length<10)list.push(q)}list.sort((a,b)=>BANK.indexOf(a)-BANK.indexOf(b))}
 if(m==='Daily challenge'){let seed=+today().replaceAll('-','');list=BANK.map(q=>[q,seed=(seed*16807)%2147483647]).sort((a,b)=>a[1]-b[1]).slice(0,5).map(x=>x[0])}
 if(m==='Extra practice')list=Array.from({length:8},()=>extra(code(qs[rand(0,qs.length-1)])))
 if(m==='Boss Battle'){list=shuffle(lessons.filter(l=>l.startsWith(unit)).flatMap(l=>shuffle(BANK.filter(q=>q.lesson===l)).slice(0,2)));left=3}
 if(m==='Math Rocket')list=Array.from({length:8},()=>extra(['5.1','3.6','3.1'][rand(0,2)]))
 if(m==='Math Racing'){deadline=Date.now()+60000;list=Array.from({length:60},()=>extra(['3.1','4.1','6.1','5.1'][rand(0,3)]))}
 if(m==='Shopping Challenge')list=Array.from({length:5},()=>extra('4.4',true))
 if(m==='Number Detective')list=Array.from({length:6},()=>{const q=extra(['4.8','4.4','3.3'][rand(0,2)]);q.q='🕵️ Someone wrote '+q.q.replace('?',q.options[(q.answer+1)%4])+'. That is wrong! Find the correct answer.';return q})
 if(m==='Math Puzzle')list=shuffle(qs).slice(0,4)
 if(!list.length){home();return toast('No mistakes to fix 🌟<br><span dir="rtl">لا توجد أخطاء للمراجعة</span>')}
 if(isExam())saveExam()
 begin()
}
function retry(){list=results.filter(r=>r&&!r.ok).map(r=>r.q);results=[];turn=streak=0;mode='Retry';begin()}
let order=[],picked=[]
function board(){
 if(mode==='Math Rocket')return `<div class="track"><span style="left:${Math.min(86,score()*17)}%">${ships[S.ship][0]}</span><u>🌕</u></div><p class="mini">⛽ Fuel ${score()} / 5</p>`
 if(mode==='Math Racing')return `<div class="track road"><span style="left:${Math.min(86,score()*6)}%">🏎️</span><u>🏁</u></div><p class="mini">⏱️ <b id="time"></b> · ${score()} correct · Best ${S.best.race||0}</p>`
 if(mode==='Boss Battle')return `<div class="boss"><span class="${results.at(-1)?.ok?'hit':''}">👾</span><div>${meter(Math.max(0,list.length*.7-score()),list.length*.7)}<p class="mini">${'❤️'.repeat(left)}${'🖤'.repeat(3-left)}</p></div></div>`
 return ''
}
function show(){
 locked=false;tries=0
 const q=current(),i=idx(q),puzzle=mode==='Math Puzzle',exam=isExam()
 picked=[];order=shuffle([0,1,2]);if(order.join('')==='012')order.reverse()
 const view=exam?[0,1,2,3]:shuffle([0,1,2,3])                                       // the exam keeps the order of the sheet
 render(`${bar(`${mode} · ${turn+1}${mode==='Math Racing'?'':' / '+list.length}`)}${mode==='Math Racing'?'':meter(turn,list.length)}${board()}
 <section class="card question"><small>${q.id?'School • '+q.id:'New • '+code(q)}${exam||streak<2?'':` &nbsp; <b class="combo">🔥 ${streak}</b>`}</small>
 <h2 class="q">${clean(q.q)}</h2>
 ${mode==='Math Racing'?'':`<div class="row tools">${btn('🔊 Listen','speak(current().q)','small')}${exam||puzzle?'':btn('💡 Hint','hint()','small')}</div><div id="hint"></div>`}
 ${puzzle?`<p>Tap the steps in order</p>${arab('اضغط خطوات الحل بالترتيب')}`:''}
 <div class="choices ${puzzle||q.options.some(o=>o.length>14)?'one':''}">${puzzle?order.map(j=>btn(solve(q).steps[j].math,'pick(this,'+j+')')).join(''):view.map((j,n)=>`<button data-j="${j}" onclick="answer(${j})" class="${exam&&results[turn]?.j===j?'sel':''}"><b>${'ABCD'[n]}</b> ${q.options[j]}</button>`).join('')}</div>
 <div id="feedback" aria-live="polite"></div></section>
 ${exam?`<div class="dock">${btn('← Back','move(-1)',turn?'':'off')}${btn(turn===list.length-1?'Finish 🏁':'Next →','move(1)','primary')}</div>
 <details class="card"><summary>All questions · كل الأسئلة (${results.filter(Boolean).length} / ${list.length})</summary><div class="dots">${list.map((_,n)=>btn(n+1,`turn=${n};show()`,(results[n]?'on ':'')+(n===turn?'here':''))).join('')}</div></details>`:''}`,false)
 if(mode==='Math Racing'){
 const tick=()=>{let s=Math.ceil((deadline-Date.now())/1000);if(s<=0)return finish();$('#time').textContent=s+' s'}
 timer=setInterval(tick,250);tick()
 }
}
let hints=0
function hint(){
 const q=current(),s=solve(q),box=$('#hint');sfx.tap()
 if(!box.innerHTML){hints=1;box.innerHTML=`<div class="hintbox"><p>${rules[idx(q)]}</p>${arab(ar[idx(q)])}${btn('Show the first step · الخطوة الأولى','hint()','small')}</div>`}
 else if(hints===1){hints=2;box.innerHTML=`<div class="hintbox">${stepList(s,1)}</div>`}
}
function pick(el,j){
 if(j!==picked.length){tries++;sfx.no();el.classList.add('shake');setTimeout(()=>el.classList.remove('shake'),450);return}
 el.disabled=true;el.classList.add('good');picked.push(j);el.insertAdjacentHTML('afterbegin',`<b>${picked.length}</b> `);sfx.tap()
 if(picked.length===3)answer(tries?-1:current().answer)
}
/* school questions keep their own result; everything else only earns stars */
function record(q,ok){
 if(!q.id||mode==='Math Puzzle'){if(ok)bonus++;return}
 let s=stats[q.id]??={correct:0,wrong:0};s[ok?'correct':'wrong']++;s.last=ok;schedule(s,ok)
}
function answer(j){
 if(locked)return
 let q=current(),ok=q.answer===j,puzzle=mode==='Math Puzzle'
 if(isExam()){results[turn]={q,j,ok};$$('.choices button').forEach(b=>b.classList.toggle('sel',+b.dataset.j===j));sfx.tap();return saveExam()}
 const el=$$('.choices button').find(b=>+b.dataset.j===j)
 if(!tries||puzzle){                                                                // only the first try counts
  results.push({q,j,ok});record(q,ok);streak=ok?streak+1:0
  if(streak>(S.best.combo||0))S.best.combo=streak
  if(ok&&streak%5===0){bonus+=2;toast(`<b>🔥 ${streak} in a row!</b> +2 ★`)}
  if(!ok&&mode==='Boss Battle')left--
  award()
 }
 if(!ok&&!puzzle&&!tries&&secondChance()){                                          // say what went wrong and let the child try again
  tries=1;sfx.no();el.className='bad shake';el.disabled=true
  const [en,a]=why(q,j)
  $('#feedback').innerHTML=`<div class="tip"><b>🤔 Almost! Try once more.</b><p>${en}</p>${arab(a)}</div>`
  $('#feedback').scrollIntoView({block:'nearest'});return
 }
 locked=true
 $$('.choices button').forEach(b=>{b.disabled=true;if(!puzzle)b.className=+b.dataset.j===q.answer?'good':+b.dataset.j===j?'bad':b.className})
 ok?sfx.ok():sfx.no()
 if(mode==='Math Racing')return void setTimeout(()=>{if(mode==='Math Racing'&&locked&&place.name==='round')next()},ok?350:1100)
 const over=mode==='Boss Battle'&&!left,s=solve(q),fixed=ok&&tries&&!puzzle,[en,a]=ok||puzzle?[]:why(q,j)
 const cheer=['Great job!','Excellent!','Brilliant!','You got it!','Super star!'][rand(0,4)]
 $('#feedback').innerHTML=`<h3>${puzzle?(ok?'🌟 Perfect order!':'👍 All in order now!'):fixed?'💪 You fixed it!':ok?'🌟 '+cheer:'Let’s solve it together 🤝'}</h3>
 ${en?`<div class="tip"><p>${en}</p>${arab(a)}</div>`:''}
 ${ok&&!tries?`<details><summary>See the steps · شاهد الخطوات</summary>${stepList(s)}${picture(s)}</details>`:stepList(s)+picture(s)}
 ${btn('🔊 Read the steps',"speak(solve(current()).steps.map(s=>s.en+' '+s.math).join('. '))",'small')}
 <div class="dock">${btn(over||turn===list.length-1?'Finish 🏁':'Next →',over?'finish()':'next()','primary')}</div>`
 $('#feedback').scrollIntoView({block:'nearest'})
}
function next(){if(!locked)return;locked=false;if(++turn===list.length)finish();else show()}

/* ---------- exam: move freely, saved after every tap ---------- */
function saveExam(){write('orbit-exam',{mode,filter,turn,ids:list.map(q=>q.id),j:list.map((_,i)=>results[i]?.j??null)})}
function resumeExam(){
 const e=read('orbit-exam',null);if(!e||!Array.isArray(e.ids))return home()
 list=e.ids.map(id=>BANK.find(q=>q.id===id)).filter(Boolean);if(!list.length)return home()
 mode=e.mode;filter=e.filter||'all';turn=Math.min(e.turn||0,list.length-1)
 results=list.map((q,i)=>e.j?.[i]==null?undefined:{q,j:e.j[i],ok:q.answer===e.j[i]});begin()
}
function move(d){
 if(turn+d<0)return
 if(turn+d<list.length){turn+=d;saveExam();return show()}
 const empty=list.map((_,i)=>i).filter(i=>!results[i])
 if(empty.length&&!$('#sure')){$('#feedback').innerHTML=`<div class="tip" id="sure"><b>${empty.length} not answered yet.</b>${arab('لم تجب عن كل الأسئلة بعد.')}<div class="row">${btn('Go to question '+(empty[0]+1),`turn=${empty[0]};show()`)}${btn('Finish anyway','finish()')}</div></div>`;return $('#feedback').scrollIntoView({block:'nearest'})}
 finish()
}
function examMenu(){
 page('examMenu',undefined,`<h2>Mock exam · اختبار تجريبي</h2>${arab('أجب بهدوء. يمكنك الرجوع وتغيير الإجابة، ويُحفظ الاختبار تلقائيًا. تظهر الحلول بعد الإنهاء.')}
 ${read('orbit-exam',null)?btn('📝 Continue my exam · متابعة','resumeExam()','wide warn'):''}
 <section class="card"><label>Topic · الوحدة<select onchange="filter=this.value;examMenu()"><option value="all">All topics</option>${units.map((u,i)=>`<option value="${i+3}">Topic ${i+3} · ${u}</option>`).join('')}</select></label>
 ${btn('⚡ Mini exam · 10 questions',"start('Mini exam')",'primary wide')}${btn(`📚 Full exam · ${pool().length} questions`,"start('Exam')",'wide')}</section>`)
 if(!['all','3','4','5','6'].includes(filter)){filter='all';return examMenu()}
 $('select').value=filter
}

/* ---------- result ---------- */
function finish(){
 clearInterval(timer);locked=false
 const exam=isExam(),race=mode==='Math Racing',n=score(),total=race?results.length:list.length
 if(exam){for(let i=0;i<list.length;i++){results[i]??={q:list[i],j:-1,ok:false,skipped:true};if(!results[i].skipped)record(list[i],results[i].ok)}localStorage.removeItem('orbit-exam');S.best.exam=Math.max(S.best.exam||0,Math.round(n/total*100))}
 if(race)S.best.race=Math.max(S.best.race||0,n)
 let extraLine=''
 if(mode==='Daily challenge'&&S.daily!==today()){S.streak=S.daily===today(-1)?S.streak+1:1;S.daily=today();bonus+=5;extraLine=`<p class="pill">🔥 ${S.streak} day${S.streak>1?'s':''} in a row · +5 ★</p>`}
 const won=mode==='Math Rocket'?n>=5:race?n>=8:mode==='Boss Battle'?left>0&&n>=list.length*.7:n/total>=.8
 done(n,total,won,extraLine+(mode==='Boss Battle'&&won?'<div class="launch">💥</div>':'')+(filter!=='all'&&filter.length===3&&mode==='Practice'?`<p class="st big">${'★'.repeat(planetStars(list[0].lesson))}<i>${'★'.repeat(3-planetStars(list[0].lesson))}</i></p>`:''),
 `${results.some(r=>!r.ok)&&!race?btn('🔁 Try the missed ones','retry()','primary'):''}${mode==='Practice'||mode==='Extra practice'||(mode==='Review'&&dueList().length)?btn('➡️ Next round',`start('${mode}')`,'primary'):''}`,
 race?'':`<h3>Look back · راجع إجاباتك</h3>`+results.map(r=>`<details class="card"><summary>${r.ok?'✅':r.skipped?'⬜':'💡'} ${clean(r.q.q)}</summary>${r.ok?'':r.j>=0&&mode!=='Math Puzzle'?`<div class="tip"><p>Your answer: ${r.q.options[r.j]}</p><p>${why(r.q,r.j)[0]}</p>${arab(why(r.q,r.j)[1])}</div>`:''}<p>Answer: <strong>${r.q.options[r.q.answer]}</strong></p>${steps(r.q)}</details>`).join(''))
}
function done(n,total,won,line='',buttons='',review=''){
 historyLog.unshift(`${new Date().toLocaleDateString()} · ${mode} · ${n}/${total}`);historyLog=historyLog.slice(0,10)
 place={name:'result'};try{history.replaceState(place,'')}catch{}
 award()
 render(`<section class="card center result"><div class="launch">${won?ships[S.ship][0]:'⭐'}</div><h1>${n} / ${total}</h1><h3>${won?'Mission accomplished! 🏆':'Good try! Every mistake teaches you.'}</h3>${arab(won?'أحسنت! مهمة ناجحة':'محاولة جيدة! كل خطأ يعلّمك شيئًا')}${line}
 <div class="row">${buttons}${btn('🎮 Games','arcade()')}${btn('🏠 Home','home()')}</div></section>${review}`)
 if(won){sfx.win();confetti()}
}

/* ---------- games ---------- */
const games=[['☄️','Meteor Storm','أصب الشهاب قبل أن يهبط','meteors()',()=>S.best.meteor?'Best '+S.best.meteor:''],['🎯','Decimal Hunter','حرّك الفاصلة إلى مكانها','hunter()',()=>S.best.hunter?`Best ${S.best.hunter}/6`:''],['🧱','Box Builder','ابنِ مربّع الضرب','builder()',()=>S.best.builder?`Best ${S.best.builder}/12`:''],
 ['⚔️','Duel','لاعبان على هاتف واحد','duelMenu()'],['🚀','Math Rocket','املأ الوقود وانطلق'],['🏎️','Math Racing','سابق الزمن في دقيقة',,()=>S.best.race?'Best '+S.best.race:''],['👾','Boss Battle','اهزم وحش الوحدة','boss()'],['🛒','Shopping Challenge','احسب فاتورة الشراء'],['🔎','Number Detective','اكتشف الخطأ وصحّحه'],['🧩','Math Puzzle','رتّب خطوات الحل'],['🧠','Memory Match','طابق العملية بالناتج','memory()',()=>S.best.memory?`Best ${S.best.memory} moves`:''],['⚡','Quick 10','١٠ أسئلة سريعة']]
function arcade(){
 filter='all'
 page('arcade',undefined,`<h2>Game zone · الألعاب</h2><div class="grid">${games.map(([i,g,a,f,best])=>btn(`<em>${i}</em>${g}<small dir="rtl">${a}</small><small>${best?best():''}</small>`,f||`start('${g}')`,'tile')).join('')}</div>`)
}
function boss(){page('boss',undefined,`<h2>👾 Boss Battle</h2>${arab('لديك ٣ قلوب. أجب صحيحًا لتهزم الوحش!')}<div class="grid">`+units.map((u,i)=>btn(`<em>${['👾','🐙','🤖','🐲'][i]}</em>${u}<small dir="rtl">${unitsAr[i]}</small>`,`start('Boss Battle',${i+3})`,'tile')).join('')+'</div>')}
function game(name){mode=name;filter='all';if(place.name!=='round'){place={name:'round'};try{history.pushState(place,'')}catch{}}}

/* Meteor Storm: tap the answer before the meteor lands */
let fall=null
function stopMeteors(){if(fall){cancelAnimationFrame(fall.raf);clearTimeout(fall.wait);fall=null}}
function meteors(){
 game('Meteor Storm')
 render(`${bar('☄️ Meteor Storm','arcade()')}<p class="mini"><span id="life"></span> · <b id="hits"></b></p><div class="sky" id="sky"><div class="meteor" id="meteor"></div><div class="ground">${ships[S.ship][0]}</div></div><div class="choices" id="shots"></div>`,false)
 fall={life:3,hits:0,y:0,last:0,raf:0,busy:false};nextMeteor()
}
function nextMeteor(){
 const g=fall;if(!g)return
 $('#life').textContent='❤️'.repeat(g.life)+'🖤'.repeat(3-g.life);$('#hits').textContent=g.hits+' / 20'
 if(!g.life||g.hits>=20){const n=g.hits;S.best.meteor=Math.max(S.best.meteor||0,n);bonus+=Math.floor(n/2);stopMeteors();return done(n,20,n>=12,`<p class="pill">+${Math.floor(n/2)} ★</p>`,btn('🔁 Play again','meteors()','primary'))}
 g.q=extra(['5.1','3.1','4.1','6.1','3.6','6.5'][rand(0,5)]);g.y=0;g.busy=false;g.last=0;g.time=Math.max(8,15-g.hits*.35)
 const m=$('#meteor');m.className='meteor';m.style.left=rand(4,44)+'%';m.innerHTML='☄️<b>'+g.q.q.replace(' = ?','')+'</b>'
 $('#shots').innerHTML=g.q.options.map((o,j)=>btn(o,`shoot(${j},this)`)).join('')
 const step=t=>{if(fall!==g||g.busy)return;const dt=g.last?Math.min(.1,(t-g.last)/1000):0;g.last=t;g.y+=dt/g.time;m.style.top=g.y*72+'%';if(g.y>=1)return shoot(-1);g.raf=requestAnimationFrame(step)}
 g.raf=requestAnimationFrame(step)
}
function shoot(j,el){
 const g=fall;if(!g||g.busy)return
 g.busy=true;cancelAnimationFrame(g.raf);const ok=j===g.q.answer,m=$('#meteor')
 $$('#shots button').forEach((b,i)=>{b.disabled=true;if(i===g.q.answer)b.className='good';else if(b===el)b.className='bad'})
 if(ok){g.hits++;sfx.ok();m.className='meteor boom';m.textContent='💥'}else{g.life--;sfx.no();$('#sky').classList.add('shake')}
 g.wait=setTimeout(()=>{if(fall!==g)return;$('#sky').classList.remove('shake');nextMeteor()},ok?650:2000)
}

/* Decimal Hunter: move the point with your own hands */
let hunt
function hunter(){game('Decimal Hunter');hunt={i:0,n:0,tried:false};nextHunt()}
function nextHunt(){
 if(hunt.i===6){S.best.hunter=Math.max(S.best.hunter||0,hunt.n);bonus+=hunt.n;return done(hunt.n,6,hunt.n>=5,`<p class="pill">+${hunt.n} ★</p>`,btn('🔁 Play again','hunter()','primary'))}
 const l=['4.1','6.1','4.8','4.4'][hunt.i%4],q=extra(l),[a,b]=q.pair,v=solve(q).value,power=l==='4.1'||l==='6.1'
 const from=power?a:round(a*10**places(a))*round(b*10**places(b)),k=power?Math.log10(b)*(l==='6.1'?-1:1):-(places(a)+places(b))
 hunt.q=q;hunt.v=v;hunt.tried=false
 // one spare digit on both sides, so the edge never gives the answer away
 jump(from,k);J.s='0'+J.s+'0';J.pos++;J.start++;J.end++
 render(`${bar(`🎯 Decimal Hunter · ${hunt.i+1} / 6`,'arcade()')}${meter(hunt.i,6)}<section class="card center"><h2 class="q">${power?'':`${fmt(round(a*10**places(a)))} × ${fmt(round(b*10**places(b)))} = ${fmt(from)}<br>`}${fmt(a)} ${l==='6.1'?'÷':'×'} ${fmt(b)} = ?</h2>
 <p>Move the point to the right place.</p>${arab('حرّك الفاصلة إلى مكانها الصحيح ثم اضغط ✓')}
 <div class="jump big" id="jump">${jumpTiles()}</div><div class="row move">${btn('◀','nudge(-1)','arrow')}${btn('✓ Check','checkHunt()','primary')}${btn('▶','nudge(1)','arrow')}</div><div id="feedback" aria-live="polite"></div></section>`,false)
}
function nudge(d){const p=J.pos+d;if(p<1||p>J.s.length||$('#feedback .dock'))return;jumpTo(p);sfx.jump()}
function checkHunt(){
 if($('#feedback .dock'))return
 const ok=J.pos===J.end,by=J.end-J.pos
 if(!ok&&!hunt.tried){hunt.tried=true;sfx.no();$('#jump').classList.add('shake');setTimeout(()=>$('#jump')?.classList.remove('shake'),450)
 $('#feedback').innerHTML=`<div class="tip"><b>🤔 Try once more.</b><p>The number should be ${by>0?'bigger: move right ▶':'smaller: move left ◀'}</p>${arab(by>0?'العدد يجب أن يكون أكبر: حرّك لليمين ▶':'العدد يجب أن يكون أصغر: حرّك لليسار ◀')}</div>`;return}
 if(ok&&!hunt.tried)hunt.n++
 ok?sfx.ok():sfx.no();jumpTo(J.end);hunt.i++
 $('#feedback').innerHTML=`<h3>${ok?'🌟 Bullseye!':'Here is its place 🤝'}</h3>${stepList(solve(hunt.q))}<div class="dock">${btn(hunt.i===6?'Finish 🏁':'Next →','nextHunt()','primary')}</div>`
}

/* Box Builder: the area model for 2-digit × 2-digit */
let box
function builder(){game('Box Builder');box={r:0,n:0};nextBox()}
function nextBox(){
 if(box.r===3){S.best.builder=Math.max(S.best.builder||0,box.n);const w=Math.ceil(box.n/2);bonus+=w;return done(box.n,12,box.n>=10,`<p class="pill">+${w} ★</p>`,btn('🔁 Play again','builder()','primary'))}
 do{box.a=rand(12,48);box.b=rand(12,48)}while(box.a%10<2||box.b%10<2)
 box.ap=split(box.a);box.bp=split(box.b);box.cells=box.bp.flatMap(y=>box.ap.map(x=>x*y));box.i=0;box.miss=false
 const extraTiles=[box.cells[0]/10,box.cells[1]*10,box.cells[3]*10,box.cells[2]+10].filter(x=>!box.cells.includes(x))
 box.tiles=shuffle([...new Set([...box.cells,...extraTiles.slice(0,2)])]);drawBox()
}
function drawBox(){
 const b=box,full=b.i===4,x=b.ap[b.i%2],y=b.bp[b.i>>1]
 render(`${bar(`🧱 Box Builder · ${b.r+1} / 3`,'arcade()')}<section class="card center"><h2 class="q">${b.a} × ${b.b}</h2>${arab('فكّكنا العددين إلى عشرات وآحاد. اختر الناتج المناسب للمربّع المضيء.')}
 <table class="area build"><tr><th>×</th>${b.ap.map(v=>`<th>${v}</th>`).join('')}</tr>${b.bp.map((v,r)=>`<tr><th>${v}</th>${[0,1].map(c=>{const k=r*2+c;return `<td class="${k===b.i?'here':''}">${k<b.i?fmt(b.cells[k]):k===b.i?'?':''}</td>`}).join('')}</tr>`).join('')}</table>
 ${full?`<h3>🌟 Add the boxes</h3><p class="answer">${b.cells.map(fmt).join(' + ')} = ${fmt(b.a*b.b)}</p><div class="dock">${btn(b.r===2?'Finish 🏁':'Next →','box.r++;nextBox()','primary')}</div>`
 :`<h3>${x} × ${y} = ?</h3><div class="choices three">${b.tiles.map(t=>btn(fmt(t),`placeTile(${t},this)`)).join('')}</div><div id="feedback" aria-live="polite"></div>`}</section>`,false)
}
function placeTile(t,el){
 if(t===box.cells[box.i]){if(!box.miss)box.n++;box.miss=false;box.i++;box.i===4?sfx.win():sfx.ok();return drawBox()}
 box.miss=true;sfx.no();el.classList.add('shake','bad');setTimeout(()=>el.classList.remove('shake','bad'),500)
 const x=box.ap[box.i%2],y=box.bp[box.i>>1],z=tail(x)+tail(y)
 $('#feedback').innerHTML=`<div class="tip"><p>${x/10**tail(x)} × ${y/10**tail(y)} = ${x*y/10**z}${z?`, then add ${z} zero${z>1?'s':''}`:''}</p></div>`
}

function memory(){
 game('Memory Match')
 let deck=[];while(deck.length<6){const q=extra(['3.1','4.1','5.1','6.1','4.4','3.6'][deck.length]),v=q.options[q.answer];if(!deck.some(d=>d[1]===v))deck.push([q.q.replace(' = ?',''),v])}
 let cards=shuffle(deck.flatMap(([a,b],i)=>[[i,a],[i,b]])),first=null,count=0,moves=0,busy=false
 render(bar('🧠 Memory Match','arcade()')+`<p>Match each sum to its answer</p>${arab('طابق كل عملية بناتجها')}<div class="grid memory">`+cards.map((_,i)=>`<button aria-label="Card ${i+1}">❔</button>`).join('')+'</div><p id="moves" class="mini"></p>',false)
 let movesEl=$('#moves')
 $$('.memory button').forEach((el,i)=>el.onclick=()=>{
 if(busy)return
 el.disabled=true;el.textContent=cards[i][1];el.classList.add('up');el.ariaLabel=cards[i][1];sfx.tap()
 if(!first){first=[el,cards[i][0]];return}
 movesEl.textContent=++moves+' moves'
 let [prev,key]=first;first=null
 if(key===cards[i][0]){
 el.classList.add('good');prev.classList.add('good');sfx.ok()
 if(++count===6){S.best.memory=Math.min(S.best.memory||99,moves);bonus+=6;setTimeout(()=>{if(movesEl.isConnected)done(6,6,true,`<p class="pill">${moves} moves · +6 ★</p>`,btn('🔁 Play again','memory()','primary'))},700)}
 }else{busy=true;setTimeout(()=>{for(const x of[prev,el]){x.disabled=false;x.textContent='❔';x.classList.remove('up');x.ariaLabel='Card'}busy=false},1100)}
 })
}

/* ---------- rewards and parents ---------- */
function rewards(){
 page('rewards',undefined,`<h2>My rewards · جوائزي</h2><section class="card center"><div class="launch">${ships[S.ship][0]}</div><h3>${rank()[1]} · ${rank()[2]}</h3><p class="answer">★ ${stars()}</p></section>
 <section class="card"><h3>Hangar · اختر مركبتك</h3><div class="hangar">${ships.map(([i,n],k)=>stars()>=n?btn(i,`S.ship=${k};save();sfx.jump();rewards()`,k===S.ship?'on':''):`<button disabled class="locked">${i}<small>${n} ★</small></button>`).join('')}</div></section>
 <section class="card"><h3>Badges · الأوسمة ${S.badges.length} / ${badges.length}</h3><div class="badges">${badges.map(([id,i,en,a])=>`<div class="${S.badges.includes(id)?'':'locked'}"><em>${i}</em><b>${en}</b><small dir="rtl">${a}</small></div>`).join('')}</div></section>
 ${certCards()}
 ${btn('👨‍👩‍👦 Parents page · صفحة ولي الأمر','report()','wide')}`)
}
function report(){
 let most=BANK.filter(q=>stats[q.id]?.wrong).sort((a,b)=>stats[b.id].wrong-stats[a.id].wrong).slice(0,6)
 let tries=Object.values(stats).reduce((n,s)=>[n[0]+(s.correct||0),n[1]+(s.wrong||0)],[0,0]),weak=lessons.map(l=>[l,mistakes(BANK.filter(q=>q.lesson===l)).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,3)
 page('report',undefined,`<div dir="rtl"><h2>صفحة ولي الأمر</h2><section class="card"><p>أتقن <b>${BANK.filter(correct).length}</b> من <b>154</b> سؤالًا${tries[0]+tries[1]?` · الدقة من أول محاولة <b>${Math.round(tries[0]/(tries[0]+tries[1])*100)}٪</b>`:''} · سلسلة الأيام <b>${S.streak}</b></p>
 ${weak.length?`<h3>يحتاج مراجعة</h3>${weak.map(([l,n])=>btn(`<bdi>${l}</bdi> <small>${n} خطأ · افتح الدرس</small>`,`lesson('${l.slice(0,3)}')`,'wide')).join('')}`:'<p>لا توجد دروس ضعيفة حتى الآن.</p>'}
 <p>🧠 المراجعة المتباعدة: <b>${dueList().length}</b> اليوم · <b>${waiting()}</b> لاحقًا · ثبت في الذاكرة <b>${S.best.kept||0}</b></p>${btn('🖨️ ورقة تدريب للطباعة','worksheet()','wide primary')}</section></div>
 <section class="card"><h3 dir="rtl">الإتقان حسب الدرس</h3>${lessons.map(l=>{let a=BANK.filter(q=>q.lesson===l),n=a.filter(correct).length;return `<p class="prow"><span>${l}</span><b>${n}/${a.length}</b></p>${meter(n,a.length)}`}).join('')}</section>
 <section class="card"><h3 dir="rtl">أكثر الأسئلة خطأً</h3>${most.map(q=>`<details><summary>${stats[q.id].wrong}× · ${q.id} · ${clean(q.q)}</summary>${steps(q)}</details>`).join('')||'—'}</section>
 <section class="card"><h3 dir="rtl">آخر الجولات</h3>${historyLog.map(x=>`<p>${String(x).replace(/</g,'&lt;')}</p>`).join('')||'—'}</section>
 <div id="reset">${btn('🗑️ Reset progress · حذف التقدم','askReset()','ghost wide')}</div>`)
}
function askReset(){$('#reset').innerHTML=`<div class="tip"><b dir="rtl">سيُحذف كل التقدم والنجوم نهائيًا.</b><div class="row">${btn('Cancel · إلغاء','report()')}${btn('Delete · حذف','reset()','bad')}</div></div>`}
function reset(){for(const k of['g5-progress','orbit-log','orbit-bonus','orbit-state','orbit-exam'])localStorage.removeItem(k);stats={};historyLog=[];bonus=0;lastStars=0;S=freshState();home()}

let offlineText='Preparing offline mode'
oldMistakes();lastStars=stars()
if(!ships[S.ship]||stars()<ships[S.ship][1])S.ship=0
try{history.replaceState(place,'')}catch{}
checkCerts();save();home()
if('serviceWorker' in navigator){
 const say=t=>{offlineText=t;if($('#offline'))$('#offline').textContent=t},had=!!navigator.serviceWorker.controller
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>say('✓ Offline ready')).catch(()=>say('Online only'))
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)toast('✨ New version ready '+btn('Update · تحديث','location.reload()','small'))})
}
