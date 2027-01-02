'use strict'
/* Science Orbit: lessons, lab, practice, exam, rewards and the parents page. Keeps its own progress; never touches the math keys. */
const KEY='orbit-science',DRAFT='orbit-science-exam'
const fresh=()=>({v:1,stats:{},bonus:0,log:[],done:{},labs:{},essays:{},best:{},cert:''})
let G=Object.assign(fresh(),obj(read(KEY,{})))
for(const k of['stats','done','labs','essays','best'])G[k]=obj(G[k]);if(!Array.isArray(G.log))G.log=[]
let stats=G.stats
const BANK=SCI.filter(q=>q.kind!=='essay'),ESSAYS=SCI.filter(q=>q.kind==='essay')               // 97 marked by the app, 3 marked with a checklist
const SEC={A:'Multiple choice',B:'Fill in the blank',C1:'Matching words',C2:'Matching pictures',D:'True or false',E:'Essay'}
const saveG=()=>{G.stats=stats;const ok=write(KEY,G);const e=$('#stars');if(e)e.textContent='★ '+stars();return ok}
const correct=q=>stats[q.id]?.last===true
const stars=()=>G.bonus+Object.values(stats).reduce((n,s)=>n+(s.correct||0),0)
const ofTopic=t=>BANK.filter(q=>q.t===t),topic=id=>TOPICS.find(t=>t.id===id)
const planetStars=t=>{const a=ofTopic(t),n=a.filter(correct).length/a.length;return n===1?3:n>=.7?2:n>=.35?1:0}
const starRow=n=>`<span class="st" aria-label="${n} of 3 stars">${'★'.repeat(n)}<i>${'★'.repeat(3-n)}</i></span>`
const labStars=id=>(G.labs[id]||[]).filter(Boolean).length
const gap=t=>t.replace(/_{4,}/,'<span class="blank">?</span>')

/* ---------- screens ---------- */
const SCREENS={home,learn,lesson,labs,labPage,examMenu,rewards,report,sheetPage,rush}
let place={name:'home'},timer
function page(name,arg,html){if(place.name!==name||place.arg!==arg){place={name,arg};try{history.pushState(place,'')}catch{}}render(html)}
function render(html,nav=true){
 clearInterval(timer);stopLab();$$('.confetti').forEach(x=>x.remove());window.speechSynthesis?.cancel()
 $('#stars').textContent='★ '+stars();document.body.classList.toggle('playing',!nav)
 const tab={lesson:'learn',labPage:'labs',rush:'labs',report:'rewards',sheetPage:'rewards'}[place.name]||place.name
 $$('nav button').forEach(b=>b.classList.toggle('on',b.dataset.s===tab))
 app.innerHTML=html;scrollTo(0,0)
}
window.addEventListener('popstate',e=>{const p=e.state||{name:'home'};place=SCREENS[p.name]?p:{name:'home'};SCREENS[place.name](place.arg)})
const bar=(t,f='home()')=>`<div class="top">${btn('✕',f,'x')}<strong>${t}</strong></div>`
const enter=()=>{if(place.name!=='round'){place={name:'round'};try{history.pushState(place,'')}catch{}}}
function gain(n,why){G.bonus+=n;saveG();toast(`<b>+${n} ★</b> ${why}`)}

/* ---------- home and map ---------- */
function home(){
 const n=BANK.filter(correct).length,next=TOPICS.find(t=>!G.done[t.id])||TOPICS.find(t=>planetStars(t.id)<3)||TOPICS[0],due=dueList().length,miss=BANK.filter(q=>stats[q.id]?.last===false&&!isDue(q)).length,d=draft(),nl=Object.keys(LABS).find(k=>labStars(k)<LABS[k].missions.length)||'dissolve'
 page('home',undefined,`${subjects('science')}<section class="hero sci"><div><small>GRADE 5 · FIRST TERM</small><h1>${n||Object.keys(G.done).length?'Welcome back, scientist!':'Ready to explore?'}</h1>${arab('تعلّم، جرّب في المختبر، ثم أجب')}</div><div class="flask" aria-hidden="true">🔬</div></section>
 ${d?btn('📝 Continue my exam <small>متابعة الاختبار</small>','resumeExam()','wide warn'):''}
 ${btn(`<em>${next.icon}</em><span><b>${G.done[next.id]?'Practice':'Lesson'}: ${next.en}</b><small dir="rtl">${next.ar}</small></span>`,`lesson('${next.id}')`,'wide next')}
 ${btn(`<em>${LABS[nl].icon}</em><span><b>Lab: ${LABS[nl].en}</b><small dir="rtl">${LABS[nl].ar}</small></span>`,`labPage('${nl}')`,'wide next')}
 ${due?btn(`<em>🧠</em><span><b>Review time · ${due} question${due>1?'s':''}</b><small dir="rtl">حان وقت مراجعة أسئلة سابقة حتى لا تُنسى</small></span>`,"start('Review')",'wide next review'):''}
 ${miss?btn(`<em>💡</em><span><b>Fix my ${miss} mistake${miss>1?'s':''}</b><small dir="rtl">راجع أخطاءك واسترجع النجوم</small></span>`,"start('Mistakes')",'wide next'):''}
 <section class="card"><b>${n} / ${BANK.length} school questions</b>${meter(n,BANK.length)}<div class="row">${btn('✏️ Mixed practice',"start('Practice')")}${btn('🧪 Extra questions',"start('Extra')")}</div>${btn(`✍️ Essay questions · أسئلة مقالية <small>${ESSAYS.filter(q=>G.essays[q.id]?.marked!=null).length} / 3</small>`,"start('Essays')",'wide')}</section>
 <section class="card settings"><div class="row">${btn((S.sound?'🔔':'🔕')+' Sounds',"toggle('sound')",S.sound?'on':'')}${btn('ع Arabic help',"toggle('arabic')",S.arabic?'on':'')}</div>${btn('👨‍👩‍👦 Parents · ولي الأمر','report()','wide')}</section>
 <footer><span id="offline">${offlineText}</span> · Progress stays on this device</footer>`)
}
function toggle(k){const now=Object.assign(freshState(),obj(read('orbit-state',{})));now[k]=S[k]=!S[k];write('orbit-state',now);sfx.tap();home()}
function learn(){
 page('learn',undefined,`<h2>Science map</h2>${arab('ابدأ بالدرس، ثم المختبر، ثم الأسئلة')}<div class="map">${TOPICS.map(t=>`<button class="world ${planetStars(t.id)===3?'done':''}" onclick="lesson('${t.id}')"><em style="background:${t.color}">${t.icon}</em><b>${t.en}</b><small dir="rtl">${t.ar}</small><small>${G.done[t.id]?'Lesson ✓ · ':''}${ofTopic(t.id).filter(correct).length}/${ofTopic(t.id).length}</small>${starRow(planetStars(t.id))}</button>`).join('')}</div>`)
}

/* ---------- interactive lessons ---------- */
let step=0,sub={}
function lesson(id,at){
 const t=topic(id),labsOf=[...new Set(LESSONS[id].filter(x=>x.type==='lab').map(x=>x.id))],n=ofTopic(id).filter(correct).length
 if(at==null)return page('lesson',id,`<h2>${t.icon} ${t.en}</h2>${arab(t.ar)}<section class="card"><p>📖 Book pages ${t.pages}</p>${starRow(planetStars(id))}
 ${btn(G.done[id]?'▶ Watch the lesson again':'▶ Start the lesson',`openStep('${id}',0)`,'wide primary')}
 ${labsOf.map(k=>btn(`${LABS[k].icon} ${LABS[k].en} <small>${labStars(k)} / ${LABS[k].missions.length} missions</small>`,`labPage('${k}')`,'wide')).join('')}
 ${btn(`🎯 My turn! ${n} / ${ofTopic(id).length} <small>دوري الآن</small>`,`start('Practice','${id}')`,'wide '+(G.done[id]?'primary':''))}${btn('🧪 Extra questions',`start('Extra','${id}')`,'wide')}</section>
 <section class="card"><h3>🔤 Words · كلمات الدرس</h3><div class="flips">${Object.keys(GL).filter(w=>ofTopic(id).some(q=>(q.q+' '+(q.o[q.a]||'')).toLowerCase().includes(w))).slice(0,8).map(w=>flipCard(w,GL[w][0],GL[w][1])).join('')}</div></section>`)
}
const flipCard=(a,b,c)=>`<button class="flip" aria-expanded="false" onclick="turnCard(this)"><span>${a}</span><span class="back">${b}${c&&S.arabic?`<small dir="rtl">${c}</small>`:''}</span></button>`
function turnCard(el){const on=el.classList.toggle('open');el.setAttribute('aria-expanded',on);sfx.tap();if(on)el.dataset.seen=1;if($('#cont')&&$$('.step .flip').every(x=>x.dataset.seen))unlock()}
function openStep(id,i){
 place.step||enter();step=i;const all=LESSONS[id],x=all[i],t=topic(id);sub={id,n:0,miss:0,x}
 const body={
  say:()=>`<div class="pic">${x.pic}</div>`,
  flip:()=>`<div class="flips">${x.cards.map(c=>flipCard(...c)).join('')}</div>`,
  sort:()=>{sub.items=shuffle(x.items);return `<div class="sorter"><div id="item"></div><div class="choices ${x.bins.length>2&&x.bins.length!==4?'three':''}">${x.bins.map((b,j)=>btn(b,`drop(${j},this)`)).join('')}</div><p class="mini" id="count"></p></div>`},
  check:()=>{const v=shuffle(x.o.map((o,j)=>j));return `<h2 class="q">${x.q}</h2><div class="choices one">${v.map(j=>btn(x.o[j],`checkIt(${j},this)`)).join('')}</div>`},
  order:()=>{let v=shuffle(x.items.map((_,j)=>j));if(v.every((a,b)=>a===b))v.reverse();return `<div class="choices one">${v.map(j=>btn(`${x.items[j][0]}${S.arabic?`<small dir="rtl">${x.items[j][1]}</small>`:''}`,`orderIt(${j},this)`)).join('')}</div>`},
  layers:()=>earthSvg(),
  lab:()=>`<div class="pic">${LABS[x.id].icon}</div>${btn(`Open the lab · ${LABS[x.id].en}`,`labPage('${x.id}','${id}',${i})`,'primary wide')}`
 }[x.type]()
 const free=['say','lab'].includes(x.type)
 render(`${bar(`${t.icon} ${t.en}`,`lesson('${id}')`)}<div class="pips">${all.map((_,j)=>`<i class="${j<i?'past':j===i?'now':''}"></i>`).join('')}</div>
 <section class="card step">${x.type==='check'?'':`<p class="talk">${x.en}</p>${arab(x.ar)}`}${body}<div id="feedback" aria-live="polite"></div></section>
 <div class="row">${btn('🔊 English',"sayStep('en')",'small')}${S.arabic&&x.type!=='check'?btn('🔊 عربي',"sayStep('ar')",'small'):''}</div>
 <div class="dock">${btn('← Back',`openStep('${id}',${i-1})`,i?'':'off')}<button id="cont" class="primary" onclick="${i===all.length-1?`endLesson('${id}')`:`openStep('${id}',${i+1})`}" ${free?'':'disabled'}>${i===all.length-1?'Finish 🏁':'Next →'}</button></div>`,false)
 if(x.type==='sort')nextItem()
}
const plain=t=>t.replace(/<br>/g,', ').replace(/<[^>]+>/g,'')
function sayStep(l){const x=sub.x;speak(plain(l==='en'?(x.type==='check'?x.q:x.en):x.ar),l==='en'?'en-US':'ar-SA')}
const unlock=()=>{const b=$('#cont');if(b)b.disabled=false}
const tell=(en,a,ok)=>{$('#feedback').innerHTML=`<div class="tip ${ok?'yes':''}"><p>${en}</p>${a?arab(a):''}</div>`}
function nextItem(){const it=sub.items[sub.n];$('#count').textContent=`${Math.min(sub.n+1,sub.items.length)} / ${sub.items.length}`;if(!it){$('#item').innerHTML='🌟';$('#count').textContent='';tell(sub.miss?'Done! You sorted them all.':'Perfect sorting!','أحسنت!',true);$$('.sorter button').forEach(b=>b.disabled=true);return unlock()}$('#item').innerHTML=`<span>${it[0]}</span>`}
function drop(j,el){const it=sub.items[sub.n];if(!it)return;if(j===it[1]){sfx.ok();sub.n++;$('#feedback').innerHTML='';nextItem()}else{sub.miss++;sfx.no();shake(el);tell('Not there. Look at the picture words again and try another group.','ليس هنا. جرّب مجموعة أخرى.')}}
const shake=el=>{el.classList.add('shake');setTimeout(()=>el.classList.remove('shake'),450)}
function checkIt(j,el){const x=sub.x;if(j===0){sfx.ok();el.classList.add('good');$$('.step .choices button').forEach(b=>b.disabled=true);tell('✅ '+x.en,x.ar,true);unlock()}else{sfx.no();el.disabled=true;el.classList.add('bad');tell('Not this one. Think again!','ليست هذه. فكّر مرة أخرى!')}}
function orderIt(j,el){if(j!==sub.n){sfx.no();return shake(el)}sub.n++;el.disabled=true;el.classList.add('good');el.insertAdjacentHTML('afterbegin',`<b>${sub.n}</b> `);sfx.tap();if(sub.n===sub.x.items.length){sfx.ok();tell('🌟 The whole story is in order!','أحسنت! القصة مرتبة.',true);unlock()}}
function earthSvg(){
 const L=[['Crust','القشرة',0,26,'#7cb15c',1],['Outer, rigid mantle','الوشاح الخارجي الصلب',26,40,'#b5814f',1],['Mantle that can flow','وشاح يتحرك ببطء',66,74,'#e2853d',0],['Outer core','اللب الخارجي',140,48,'#f4ae35',0],['Inner core','اللب الداخلي',188,40,'#ffdf6b',0]]
 return `<svg viewBox="0 0 360 232" class="earth" role="group" aria-label="Layers of Earth"><path d="M0 2h130v16H0z" fill="#4a9be0"/>${L.map(([n,a,y,h,c,ok])=>`<g role="button" tabindex="0" data-ok="${ok}" onclick="layer(this,${ok})" onkeydown="if(event.key==='Enter')layer(this,${ok})"><rect x="0" y="${y+2}" width="360" height="${h}" fill="${c}"/><text x="180" y="${y+h/2+7}" text-anchor="middle">${n}</text></g>`).join('')}<path d="M0 2h120l10 16H0z" fill="#4a9be0"/><text x="54" y="15" text-anchor="middle" fill="#fff" class="sm">ocean</text></svg><p class="mini" style="text-align:center">Not to scale · الرسم ليس بمقياس حقيقي</p>`
}
function layer(el,ok){if(el.classList.contains('hit'))return;if(ok){el.classList.add('hit');sfx.ok();const n=$$('.earth .hit').length;if(n===2){tell('🌟 Crust + outer rigid mantle = <b>lithosphere</b>. It is part of the geosphere.','القشرة + الوشاح الخارجي الصلب = <b>الغلاف الصخري</b>، وهو جزء من الغلاف الأرضي.',true);unlock()}else tell('Yes! Find one more.','نعم! بقي جزء واحد.',true)}else{sfx.no();tell('Too deep! The lithosphere is the hard outside.','عميق جدًا! الغلاف الصخري هو الجزء الصلب الخارجي.')}}
function endLesson(id){
 const first=!G.done[id];G.done[id]=today();if(first)G.bonus+=3;saveG();place={name:'result'};try{history.replaceState(place,'')}catch{}
 render(`<section class="card center"><div class="launch">🏅</div><h1>Lesson complete!</h1>${arab('أنهيت الدرس! الآن دورك في الأسئلة.')}${first?'<p class="pill">+3 ★</p>':''}${btn('🎯 Practice now',`start('Practice','${id}')`,'primary wide')}${btn('🪐 Science map','learn()','wide')}</section>`);sfx.win();confetti()
}

/* ---------- lab ---------- */
let back=null
function labs(){page('labs',undefined,`<h2>🧪 Science lab · المختبر</h2>${arab('توقّع أولًا، ثم جرّب، ثم فسّر ما رأيت.')}<div class="grid">${Object.entries(LABS).map(([k,l])=>btn(`<em>${l.icon}</em>${l.en}<small dir="rtl">${l.ar}</small><small>${labStars(k)} / ${l.missions.length} missions ${labStars(k)===l.missions.length?'🏅':''}</small>`,`labPage('${k}')`,'tile')).join('')}</div>
 <h3>Quick games · ألعاب سريعة</h3><div class="grid">${Object.entries(RUSH).map(([k,r])=>btn(`<em>${r.icon}</em>${r.en}<small dir="rtl">${r.ar}</small><small>${G.best[k]?'Best '+G.best[k]:''}</small>`,`rush('${k}')`,'tile')).join('')}</div>`)}
function labPage(id,from,i){
 const l=LABS[id];if(!l)return labs();back=from?[from,i]:null;G.labs[id]??=[]
 page('labPage',id,`${bar(`${l.icon} ${l.en}`,from?`openStep('${from}',${i})`:'labs()')}
 <section class="card predict" id="predict"><b>🤔 Predict first · توقّع أولًا</b><p>${l.ask[0]}</p><div class="chips">${l.ask[1].map((o,j)=>btn(o,`predict(${j},this)`)).join('')}</div></section>
 <section class="card labbox"><canvas id="lab" role="img" aria-label="${l.en} simulator"></canvas><p id="out" aria-live="polite"></p><div id="ctl"></div></section>
 <section class="card"><h3>🎯 Missions · المهمات</h3><ul class="missions">${l.missions.map((m,j)=>`<li class="${G.labs[id][j]?'ok':''}" id="m${j}"><b>${m[0]}</b>${arab(m[1],'div')}</li>`).join('')}</ul><div id="learn">${learned(id)}</div></section>
 <p class="mini">This is a model. Real times and numbers can be different. Always ask an adult before a real experiment.</p>${from?btn('← Back to the lesson',`openStep('${from}',${i+1})`,'primary wide'):btn(`🎯 Questions about this`,`start('Practice','${l.t}')`,'wide')}`,true)
 runLab(id)
}
const learned=id=>labStars(id)===LABS[id].missions.length?`<div class="tip yes"><b>🏅 What we learned</b><p>${LABS[id].learn[0]}</p>${arab(LABS[id].learn[1])}</div>`:''
function predict(j){const l=LABS[L.id],b=$$('#predict button');b.forEach((x,i)=>{x.disabled=true;x.classList.toggle('on',i===j)});$('#predict').insertAdjacentHTML('beforeend',`<p>Good. Now test it: were you right?</p>${arab('جيد. الآن اختبر توقعك بالتجربة.')}`);L.guess=j;sfx.tap()}
function mission(i){
 const id=L?.id;if(!id||G.labs[id][i])return
 G.labs[id][i]=1;G.bonus+=2;saveG();$('#m'+i)?.classList.add('ok');toast(`<b>🎯 Mission done! +2 ★</b><br>${LABS[id].missions[i][0]}`);sfx.win()
 const e=$('#learn');if(e&&learned(id)){const g=L.guess,a=LABS[id].ask;e.innerHTML=learned(id)+(g!=null?`<p>${g===a[2]?'✅ Your prediction was right!':'🔎 You predicted “'+a[1][g]+'”. The experiment shows: “'+a[1][a[2]]+'”. Scientists change their minds too!'}</p>`:'');confetti()}
}
/* one-minute sorting games */
const RUSH={
 spheres:{icon:'🌍',en:'Which sphere?',ar:'أي غلاف؟',bins:['⛰️ Geosphere','💧 Hydrosphere','🌬️ Atmosphere','🐘 Biosphere'],items:[['🌵 Cactus',3],['🪨 Rock',0],['🌊 Ocean',1],['💨 Air',2],['🐠 Fish',3],['🏖️ Sand',0],['🧊 Glacier',1],['🌫️ Nitrogen gas',2],['🍄 Mushroom',3],['⛰️ Mountain',0],['🏞️ River',1],['🫁 Oxygen we breathe',2],['🧒 A child',3],['🌋 Melted rock',0],['💧 Groundwater',1],['🐝 Bee',3]]},
 changes:{icon:'🔥',en:'Chemical or physical?',ar:'كيميائي أم فيزيائي؟',bins:['🧪 Chemical','✂️ Physical'],items:[['🔩 Iron rusts',0],['🧊 Ice melts',1],['🍞 Bread bakes',0],['📄 Paper is torn',1],['🔥 Wood burns',0],['🪟 Glass breaks',1],['🍳 An egg fries',0],['💧 Water freezes',1],['🧀 Milk curdles',0],['🪵 Wood is cut',1],['🪙 Copper turns green',0],['➰ A rubber band stretches',1]]},
 words:{icon:'🌧️',en:'Water cycle words',ar:'كلمات دورة الماء',bins:['⬆️ Evaporation','☁️ Condensation','🌧️ Precipitation','🏞️ Runoff'],items:[['A puddle dries in the sun',0],['Drops on a cold glass',1],['Snow falls',2],['Rain flows into a river',3],['Wet clothes get dry',0],['A cloud forms',1],['Hail falls',2],['Water runs down a hill',3],['Liquid → vapor',0],['Vapor → liquid',1],['Dew on the grass',1],['Sleet falls',2]]}
}
let rushed
function rush(id){
 const r=RUSH[id];rushed={id,n:0,miss:0,end:Date.now()+60000,bag:[]}
 page('rush',id,`${bar(`${r.icon} ${r.en}`,'labs()')}<p class="mini">⏱️ <b id="clock">60 s</b> · <b id="got">0</b> right · Best ${G.best[id]||0}</p><section class="card sorter"><div id="item"></div><div class="choices">${r.bins.map((b,j)=>btn(b,`rushDrop(${j},this)`)).join('')}</div></section>`)
 rushNext();timer=setInterval(()=>{const s=Math.ceil((rushed.end-Date.now())/1000);if(s<=0)return rushEnd();const c=$('#clock');if(c)c.textContent=s+' s'},250)
}
function rushNext(){const r=rushed;if(!r.bag.length)r.bag=shuffle(RUSH[r.id].items);r.item=r.bag.pop();$('#item').innerHTML=`<span>${r.item[0]}</span>`}
function rushDrop(j,el){const r=rushed;if(j===r.item[1]){r.n++;sfx.ok();$('#got').textContent=r.n;rushNext()}else{r.miss++;r.end-=3000;sfx.no();shake(el)}}
function rushEnd(){const r=rushed,w=Math.min(6,Math.floor(r.n/3)),best=r.n>(G.best[r.id]||0);if(best)G.best[r.id]=r.n;G.bonus+=w;note(RUSH[r.id].en,r.n,r.n+r.miss);saveG();place={name:'result'};try{history.replaceState(place,'')}catch{}
 render(`<section class="card center"><div class="launch">${RUSH[r.id].icon}</div><h1>${r.n} right</h1>${best&&r.n?'<p class="pill">New best!</p>':''}<p>+${w} ★</p><div class="row">${btn('🔁 Again',`rush('${r.id}')`,'primary')}${btn('🧪 Lab','labs()')}</div></section>`);if(r.n>=10){sfx.win();confetti()}}
const note=(m,n,t)=>{G.log.unshift(`${new Date().toLocaleDateString()} · ${m} · ${n}/${t}`);G.log=G.log.slice(0,12)}

/* ---------- questions ---------- */
let mode='',list=[],turn=0,ans=[],tries=0,locked=false,run=0,views=[],from=''
const isExam=()=>mode==='Exam'||mode==='Mini exam'
const q0=()=>list[turn]
function start(m,t,sure){
 const d=draft();if((m==='Exam'||m==='Mini exam')&&d&&d.a.some(Boolean)&&!sure)return askDraft(m)
 mode=m;turn=run=0;ans=[];views=[];from=t||''
 const pool=t?ofTopic(t):BANK,f=x=>shuffle(pool.filter(x))
 if(m==='Practice')list=[...f(q=>!stats[q.id]),...f(q=>stats[q.id]?.last===false),...f(correct)].slice(0,10)
 if(m==='Extra')list=shuffle(WB.filter(q=>!t||q.t===t)).slice(0,8)
 if(m==='Mistakes'){const a=BANK.filter(q=>stats[q.id]?.last===false),b=a.filter(q=>!isDue(q));list=shuffle(b.length?b:a).slice(0,10)}
 if(m==='Review')list=shuffle(dueList()).slice(0,10)
 if(m==='Essays')list=ESSAYS
 if(m==='Exam')list=[...SCI]
 if(m==='Mini exam')list=[...shuffle(SCI.filter(q=>q.sec==='A')).slice(0,5),...shuffle(SCI.filter(q=>q.sec==='B')).slice(0,2),...shuffle(SCI.filter(q=>q.sec==='C1')).slice(0,1),...shuffle(SCI.filter(q=>q.sec==='C2')).slice(0,2),...shuffle(SCI.filter(q=>q.sec==='D')).slice(0,4),shuffle(ESSAYS)[0]].sort((a,b)=>SCI.indexOf(a)-SCI.indexOf(b))
 if(!list.length){home();return toast('Nothing to fix 🌟')}
 if(isExam())saveDraft();enter();show()
}
/* practice: shuffled, and long word banks are cut to four. exam: exactly as on the sheet */
function view(q){
 if(!q.o)return[];if(isExam()||q.kind==='tf')return q.o.map((_,j)=>j)
 const others=shuffle(q.o.map((_,j)=>j).filter(j=>j!==q.a)).slice(0,3);return shuffle([q.a,...others])
}
const showOpt=(q,j)=>q.kind==='tf'?(j?'❌ False':'✅ True'):q.o[j]
function show(){
 locked=false;tries=0;const q=q0(),ex=isExam(),v=views[turn]??=view(q),a=ans[turn]
 render(`${bar(`${mode} · ${turn+1} / ${list.length}`,ex?'leaveExam()':from?`lesson('${from}')`:'home()')}${meter(turn,list.length)}
 <section class="card question"><small>${q.extra?'Workbook':'School • '+SEC[q.sec]+' '+ +q.id.split('.')[2]} · ${topic(q.t).icon}${run>1&&!ex?` &nbsp; <b class="combo">🔥 ${run}</b>`:''}</small>
 <h2 class="q">${gap(q.q)}</h2>${q.img?`<img class="qpic" src="${q.img}" alt="${q.alt}">`:''}
 <div class="row tools">${btn('🔊 Listen','speak(q0().q.replace(/_+/g," blank "))','small')}${ex||q.kind==='essay'?'':btn('💡 Hint','hint()','small')}</div><div id="hint"></div>
 ${q.kind==='essay'?essayBox(q):`<div class="choices ${v.length>4||v.some(j=>q.o[j].length>17)?'one':v.length===3?'one':''} ${v.length>4?'bank':''}">${v.map((j,n)=>`<button data-j="${j}" onclick="answer(${j})" class="${ex&&a?.j===j?'sel':''}">${q.kind==='tf'?'':`<b>${'ABCDEFGHIJ'[n]}</b> `}${showOpt(q,j)}</button>`).join('')}</div>`}
 ${ex&&q.kind==='tf'?`<div id="fixbox" ${a?.j===1?'':'hidden'}><label for="fix">Correct it · صحّح العبارة</label><input id="fix" maxlength="160" autocomplete="off" value="${esc(a?.fix)}" oninput="typeFix(this.value)"></div>`:''}
 <div id="feedback" aria-live="polite"></div></section>
 ${ex?`<div class="dock">${btn('← Back','move(-1)',turn?'':'off')}${btn(turn===list.length-1?'Finish 🏁':'Next →','move(1)','primary')}</div><details class="card"><summary>All questions · كل الأسئلة (${ans.filter(answered).length} / ${list.length})</summary><div class="dots">${list.map((_,n)=>btn(n+1,`turn=${n};show()`,(answered(ans[n])?'on ':'')+(n===turn?'here':''))).join('')}</div></details>`:''}`,false)
}
const answered=a=>!!a&&(a.j!=null||!!a.text?.trim())
function hint(){const k=K[q0().k];$('#hint').innerHTML=`<div class="hintbox"><p>${k[0]}</p>${arab(k[1])}</div>`;sfx.tap()}
const explain=q=>{const k=K[q.k];return `<div class="tip yes"><p>${k[2]}</p>${arab(k[3])}</div>${q.note?`<div class="tip"><p>${q.note[0]}</p>${arab(q.note[1])}</div>`:''}`}
const meaning=w=>{const g=GL[w.toLowerCase()];return g?`<p><b>${w}</b> = ${g[0]}${S.arabic?` <span dir="rtl">(${g[1]})</span>`:''}</p>`:''}
function mark(q,ok){
 if(q.extra){if(ok)G.bonus++;return}
 const s=stats[q.id]??={correct:0,wrong:0};s[ok?'correct':'wrong']++;s.last=ok;const had=S.best.kept||0;schedule(s,ok);S.best.kept=had;if(ok&&!s.box&&s.was)G.best.kept=(G.best.kept||0)+1;s.box?s.was=1:delete s.was
}
function answer(j){
 if(locked)return;const q=q0()
 if(isExam()){ans[turn]={...ans[turn],j};$$('.choices button').forEach(b=>b.classList.toggle('sel',+b.dataset.j===j));const f=$('#fixbox');if(f)f.hidden=j!==1;sfx.tap();return saveDraft()}
 const el=$$('.choices button').find(b=>+b.dataset.j===j),ok=j===q.a||j===q.soft
 if(!ok&&!tries&&q.kind!=='tf'){                                                    // first try wrong: a reason, then one more try
  tries=1;mark(q,false);run=0;ans[turn]={j,ok:false};saveG();sfx.no();el.disabled=true;el.className='bad shake'
  $('#feedback').innerHTML=`<div class="tip"><b>🤔 Almost! Try once more.</b>${meaning(q.o[j])}<p>${K[q.k][0]}</p>${arab(K[q.k][1])}</div>`;return $('#feedback').scrollIntoView({block:'nearest'})
 }
 $$('.choices button').forEach(b=>{b.disabled=true;const n=+b.dataset.j;b.className=n===q.a?'good':n===j?(ok?'good':'bad'):''})
 if(q.kind==='tf'&&ok&&q.fix){                                                      // false is only half of the answer
  const v=shuffle([0,1,2]);sfx.tap();$('#feedback').innerHTML=`<h3>Yes, it is false. Now correct it:</h3>${arab('نعم، العبارة خاطئة. الآن اختر التصحيح:')}<div class="choices one" id="fixes">${v.map(n=>btn(q.fix[n],`fixIt(${n},this)`)).join('')}</div>`;return $('#feedback').scrollIntoView({block:'nearest'})
 }
 settle(ok,j)
}
function fixIt(n,el){const q=q0();$$('#fixes button').forEach(b=>b.disabled=true);el.className=n?'bad':'good';if(n)$$('#fixes button').find(b=>b.textContent===q.fix[0]).className='good';const k=$('#fixes').outerHTML;settle(!n,1,k)}
function settle(ok,j,keep=''){
 const q=q0();locked=true
 if(!tries){mark(q,ok);ans[turn]={j,ok};run=ok?run+1:0;if(run&&run%5===0){G.bonus+=2;toast(`<b>🔥 ${run} in a row!</b> +2 ★`)}saveG()}
 ok?sfx.ok():sfx.no();$('#stars').textContent='★ '+stars()
 $('#feedback').innerHTML=`${keep}<h3>${ok?(tries?'💪 You fixed it!':'🌟 '+['Great job!','Excellent!','Brilliant!','Super scientist!'][rand(0,3)]):'Now you know! 🤝'}</h3>${q.fix&&!ok&&!keep?`<p>It is false. <b>${q.fix[0]}</b></p>`:''}${explain(q)}${btn('🔊 Read it','speak(K[q0().k][2])','small')}<div class="dock">${btn(turn===list.length-1?'Finish 🏁':'Next →','next()','primary')}</div>`
 $('#feedback').scrollIntoView({block:'nearest'})
}
function next(){if(!locked)return;locked=false;if(++turn===list.length)finish();else show()}
/* essays: write, compare with the model answer, tick the checklist – never an automatic score */
const essayBox=q=>{const text=isExam()?ans[turn]?.text:G.essays[q.id]?.text;return `<label for="essay">Write full sentences · اكتب جملًا كاملة</label><textarea id="essay" rows="6" maxlength="1200" placeholder="${q.start}" oninput="typeEssay(this.value)">${esc(text)}</textarea>${isExam()?'':btn('✅ Compare with the model answer','checkEssay()','primary wide')}`}
function typeEssay(v){const q=q0();if(isExam()){ans[turn]={text:v};saveDraft()}else{G.essays[q.id]={...G.essays[q.id],text:v};delete G.essays[q.id].marked;saveG()}}
function typeFix(v){ans[turn]={...ans[turn],fix:v};saveDraft()}
function checkEssay(){const q=q0();if(!($('#essay').value.trim().length>14))return $('#feedback').innerHTML=`<div class="tip"><p>Write your own answer first. Start like this: <b>${q.start}</b></p>${arab('اكتب إجابتك أولًا.')}</div>`
 $('#feedback').innerHTML=rubric(q)+`<div class="dock">${btn(turn===list.length-1?'Finish 🏁':'Next →','nextEssay()','primary')}</div>`;$('#feedback').scrollIntoView({block:'start'})}
const rubric=q=>{const m=G.essays[q.id]?.ticks||[];return `<div class="tip yes"><b>School’s model answer</b><p>${q.model}</p></div><div class="rubric"><b>Did you write these? Tick them · ضع علامة على ما كتبته</b>${q.points.map((p,i)=>`<label class="tick"><input type="checkbox" ${m[i]?'checked':''} onchange="tickMark('${q.id}',${i},this.checked)"><span>${p[0]}${S.arabic?`<small dir="rtl">${p[1]}</small>`:''}</span></label>`).join('')}</div>`}
function tickMark(id,i,on){const e=G.essays[id]??={};e.ticks??=[];e.ticks[i]=on;e.marked=e.ticks.filter(Boolean).length;if(e.marked>(e.paid||0)){G.bonus+=e.marked-(e.paid||0);e.paid=e.marked}saveG()}
function nextEssay(){const e=G.essays[q0().id]??={};e.marked??=0;saveG();if(++turn===list.length){note('Essays',ESSAYS.reduce((n,q)=>n+(G.essays[q.id]?.marked||0),0),9);saveG();home();toast('✍️ Essays saved. Show them to your parents!')}else show()}

/* ---------- exam ---------- */
const draft=()=>{const d=read(DRAFT,null);return d&&Array.isArray(d.ids)&&Array.isArray(d.a)?d:null}
const saveDraft=()=>write(DRAFT,{mode,turn,ids:list.map(q=>q.id),a:list.map((_,i)=>ans[i]||null)})
function leaveExam(){saveDraft();home();toast('Exam saved. Continue any time.<br><span dir="rtl">تم حفظ الاختبار.</span>')}
function resumeExam(){const d=draft();if(!d)return home();const keep=d.ids.map((id,i)=>[SCI.find(q=>q.id===id),d.a[i]]).filter(x=>x[0]);if(!keep.length)return home();mode=d.mode;list=keep.map(x=>x[0]);ans=keep.map(x=>x[1]||undefined);views=[];turn=clamp(d.turn||0,0,list.length-1);enter();show()}
function askDraft(m){const d=draft(),n=d.a.filter(answered).length;examMenu();$('#draft').innerHTML=`<div class="tip"><b>You have a saved exam: ${n} / ${d.ids.length} answered.</b>${arab('لديك اختبار محفوظ. بدء اختبار جديد يحذفه.')}<div class="row">${btn('📝 Continue it','resumeExam()','primary')}${btn('Delete it and start new',`start('${m}','',true)`)}${btn('Cancel · إلغاء','examMenu()')}</div></div>`}
function examMenu(){page('examMenu',undefined,`<h2>Science exam · اختبار العلوم</h2>${arab('نفس ترتيب ورقة المدرسة. يمكنك الرجوع وتغيير الإجابة، ويُحفظ تلقائيًا. تظهر الإجابات بعد الإنهاء.')}${draft()?btn('📝 Continue my exam · متابعة','resumeExam()','wide warn'):''}<div id="draft"></div>
 <section class="card">${btn('⚡ Mini exam · 15 questions',"start('Mini exam')",'primary wide')}${btn('📚 Full school sheet · 100 questions',"start('Exam')",'wide')}<p class="mini">A 43 · B 10 · C 18 · D 26 · E 3</p></section>`)}
function move(d){
 if(turn+d<0)return;if(turn+d<list.length){turn+=d;saveDraft();return show()}
 const empty=list.map((_,i)=>i).filter(i=>!answered(ans[i]))
 if(empty.length){if(!$('#sure'))$('#feedback').innerHTML=`<div class="tip" id="sure"><b>${empty.length} not answered yet.</b>${arab('لم تجب عن كل الأسئلة بعد.')}<div class="row">${btn('Go to question '+(empty[0]+1),`turn=${empty[0]};show()`)}${btn('Finish anyway','finish()')}</div></div>`;return $('#feedback').scrollIntoView({block:'nearest'})}
 finish()
}
function finish(){
 const ex=isExam();let n=0,total=0,half=0
 const rows=list.map((q,i)=>{const a=ans[i]
  if(q.kind==='essay'){if(a?.text?.trim())G.essays[q.id]={text:a.text,ticks:[],paid:G.essays[q.id]?.paid};return{q,a,essay:true}}
  total++;const skip=a?.j==null,ok=!skip&&(a.j===q.a||a.j===q.soft);if(ok)n++;if(ex&&!skip)mark(q,ok);if(ok&&q.fix&&ex)half++;return{q,a,ok:ex?ok:!!a?.ok,skip}})
 if(!ex)n=rows.filter(r=>r.ok).length
 if(ex){try{localStorage.removeItem(DRAFT)}catch{}G.best.exam=Math.max(G.best.exam||0,Math.round(n/total*100))}
 note(mode,n,total);const won=n/total>=.8;if(!G.cert&&TOPICS.every(t=>planetStars(t.id)===3))G.cert=today();saveG()
 place={name:'result'};try{history.replaceState(place,'')}catch{}
 const again=list.filter((q,i)=>rows[i].ok===false&&!q.extra).length
 render(`<section class="card center"><div class="launch">${won?'🏆':'⭐'}</div><h1>${n} / ${total}</h1><h3>${won?'Super scientist!':'Good try! Every mistake teaches you.'}</h3>${arab(won?'أحسنت! عالم رائع':'محاولة جيدة! كل خطأ يعلّمك شيئًا')}${rows.some(r=>r.essay)?'<p class="pill">✍️ Essays are not in this score. Mark them below.</p>':''}
 <div class="row">${again?btn('🔁 Fix my mistakes',"start('Mistakes')",'primary'):''}${!ex?btn('➡️ Next round',`start('${mode}','${from}')`):''}${btn('🧪 Lab','labs()')}${btn('🏠 Home','home()')}</div></section><h3>Look back · راجع إجاباتك</h3>
 ${rows.map(({q,a,ok,skip,essay})=>`<details class="card" ${essay?'open':''}><summary>${essay?'✍️':ok?'✅':skip?'⬜':'💡'} ${gap(q.q)}</summary>${q.img?`<img class="qpic" src="${q.img}" alt="${q.alt}">`:''}${essay?`<p class="mine">${esc(a?.text)||'—'}</p>${rubric(q)}`:`${ok||skip?'':`<p>Your answer: ${showOpt(q,a.j)}</p>`}<p>Answer: <b>${showOpt(q,q.a)}</b>${q.fix?` · ${q.fix[0]}`:''}</p>${ex&&q.fix&&a?.fix?`<p class="mine">You wrote: ${esc(a.fix)}</p>`:''}${explain(q)}`}</details>`).join('')}`)
 if(won){sfx.win();confetti()}
}

/* ---------- rewards, parents, print ---------- */
const medals=()=>[['🎓','Lessons','الدروس',Object.keys(G.done).length,7],['🧪','Lab missions','مهمات المختبر',Object.keys(LABS).reduce((n,k)=>n+labStars(k),0),Object.values(LABS).reduce((n,l)=>n+l.missions.length,0)],['🪐','3-star planets','كواكب كاملة',TOPICS.filter(t=>planetStars(t.id)===3).length,7],['🧠','Questions kept in memory','ثبتت في الذاكرة',Math.min(10,G.best.kept||0),10],['✍️','Essays','مقالات',ESSAYS.filter(q=>G.essays[q.id]?.marked!=null).length,3],['📝','Exam 80%+','اختبار ٨٠٪',(G.best.exam||0)>=80?1:0,1]]
function rewards(){page('rewards',undefined,`<h2>My science medals · جوائزي</h2><section class="card center"><div class="launch">🔬</div><p class="answer">★ ${stars()}</p></section><div class="grid">${medals().map(([i,en,a,n,m])=>`<div class="tile medal ${n>=m?'earned':''}"><em>${i}</em>${en}<small dir="rtl">${a}</small>${meter(n,m)}<small>${n} / ${m} ${n>=m?'🏅':''}</small></div>`).join('')}</div>
 ${G.cert?`<section class="card center cert"><h2>📜 Certificate of Mastery</h2>${arab('شهادة إتقان العلوم')}<label for="kid">Name · الاسم</label><input id="kid" maxlength="40" value="${esc(S.kid)}" oninput="setKid(this.value)"><p class="bigname" id="kidname">${esc(S.kid)||'__________'}</p><p>for three stars on all 7 science planets · ${G.cert}</p><button class="noprint" onclick="window.print()">🖨️ Print</button></section>`:`<section class="card"><p>📜 Get three stars on all 7 planets to win your science certificate.</p>${arab('اجمع ٣ نجوم في الكواكب السبعة لتحصل على الشهادة.')}</section>`}${btn('👨‍👩‍👦 Parents page · صفحة ولي الأمر','report()','wide')}`)}
function setKid(v){S.kid=v.trim();const now=Object.assign(freshState(),obj(read('orbit-state',{})));now.kid=S.kid;write('orbit-state',now);$('#kidname').textContent=S.kid||'__________'}
function report(){
 const tried=BANK.filter(q=>stats[q.id]).length,all=Object.values(stats).reduce((n,s)=>[n[0]+(s.correct||0),n[1]+(s.wrong||0)],[0,0]),wait=ESSAYS.filter(q=>G.essays[q.id]?.text&&G.essays[q.id].marked==null)
 const weak=TOPICS.map(t=>[t,ofTopic(t.id).filter(q=>stats[q.id]?.last===false||stats[q.id]?.box).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,3)
 page('report',undefined,`<div dir="rtl"><h2>صفحة ولي الأمر · العلوم</h2><section class="card"><p>حاول <b>${tried}</b> من <b>97</b> سؤالًا، وأتقن <b>${BANK.filter(correct).length}</b>${all[0]+all[1]?` · الدقة من أول محاولة <b>${Math.round(all[0]/(all[0]+all[1])*100)}٪</b>`:''}</p><p>🧠 مراجعة اليوم: <b>${dueList().length}</b> · لاحقًا: <b>${waiting()}</b> · مقالات تنتظر التقييم: <b>${wait.length}</b></p>
 ${weak.length?`<h3>يحتاج دعمًا</h3>${weak.map(([t,n])=>btn(`${t.icon} ${t.ar} <small>${n} للمراجعة · افتح الدرس</small>`,`lesson('${t.id}')`,'wide')).join('')}`:''}${btn('🖨️ ورقة تدريب للطباعة','sheetPage()','wide primary')}</section>
 <section class="card"><h3>حسب الدرس</h3>${TOPICS.map(t=>{const a=ofTopic(t.id),d=a.filter(q=>stats[q.id]).length,n=a.filter(correct).length;return `<p class="prow"><span>${t.icon} ${t.ar}${d?'':' <small>(لم يُختبر بعد)</small>'}</span><b dir="ltr">${n}/${a.length}</b></p>${meter(n,a.length)}`}).join('')}</section>
 <section class="card"><h3>المقالات</h3>${ESSAYS.map(q=>{const e=G.essays[q.id];return `<details dir="ltr"><summary>${q.q} ${e?.marked!=null?`<b>${e.marked}/3</b>`:e?.text?'⏳':''}</summary>${e?.text?`<p class="mine">${esc(e.text)}</p>${rubric(q)}`:'<p>—</p>'}</details>`}).join('')}</section>
 <section class="card"><h3>ملاحظات على ورقة المدرسة</h3><ul><li><b>A40 (عصير التفاح الصافي):</b> إجابة المدرسة Solution. كلمة Mixture صحيحة علميًا أيضًا لأن كل محلول مخلوط، لذلك لا يحسبها التطبيق خطأ.</li><li><b>A32 وA43 (النقود الخضراء):</b> الكتاب يسمي الطبقة الخضراء «أكسيد النحاس»، وهذه إجابة الاختبار. علميًا، الأكسيد داكن، والطبقة الخضراء مركّب نحاس يتكوّن مع الهواء والرطوبة.</li><li>أرقام المحاكيات تقريبية للتعليم وليست قياسات حقيقية.</li></ul></section>
 <section class="card"><h3>آخر الجولات</h3><div dir="ltr">${G.log.map(x=>`<p>${esc(x)}</p>`).join('')||'—'}</div></section>
 <div id="reset">${btn('🗑️ حذف تقدم العلوم','askReset()','ghost wide')}</div></div>`)
}
function askReset(){$('#reset').innerHTML=`<div class="tip"><b>سيُحذف تقدم العلوم فقط. الرياضيات لن تتأثر.</b><div class="row">${btn('إلغاء','report()')}${btn('حذف','resetAll()','bad')}</div></div>`}
function resetAll(){for(const k of[KEY,DRAFT])try{localStorage.removeItem(k)}catch{};G=fresh();stats=G.stats;home()}
let sheet={t:'all',n:20,key:true,list:[]}
function setSheet(k,v){sheet[k]=v;if(k!=='key')sheet.list=[];sheetPage()}
function sheetPage(){
 const src=[...SCI.filter(q=>['A','B','D','E'].includes(q.sec)),...WB].filter(q=>sheet.t==='all'||q.t===sheet.t);if(!sheet.list.length)sheet.list=shuffle(src).slice(0,sheet.n).sort((a,b)=>'ABDE'.indexOf(a.sec||'A')-'ABDE'.indexOf(b.sec||'A'))
 const few=src.length<sheet.n,ans1=q=>q.kind==='essay'?q.model:q.kind==='tf'?(q.a?'False. '+q.fix[0]:'True'):q.o[q.a]
 page('sheetPage',undefined,`<div class="noprint"><h2>🖨️ Worksheet · ورقة تدريب</h2><section class="card"><label>Lesson · الدرس<select onchange="setSheet('t',this.value)"><option value="all">All lessons · كل الدروس</option>${TOPICS.map(t=>`<option value="${t.id}">${t.en}</option>`).join('')}</select></label><div class="row">${[10,20,30].map(n=>btn(n+' questions',`setSheet('n',${n})`,n===sheet.n?'on':'')).join('')}</div>${few?`<div class="tip"><p>This lesson has ${src.length} questions for paper.</p>${arab(`المتاح لهذا الدرس ${src.length} سؤالًا فقط.`)}</div>`:''}<div class="row">${btn((sheet.key?'☑':'☐')+' Answer page',"setSheet('key',!sheet.key)")}${btn('🔄 Other questions',"setSheet('x',0)")}${btn('🖨️ Print · طباعة','window.print()','primary')}</div></section></div>
 <article class="paper"><h2>Science Practice · Grade 5</h2><p class="fill"><span>Name: ____________________</span><span>Date: ______________</span></p><ol class="single">${sheet.list.map(q=>`<li><p>${q.kind==='tf'?'(T / F) ':''}${q.q}</p>${q.kind==='choice'?`<div class="opts">${(q.extra?shuffleBy(q):q.o).map((o,j)=>`<span>${'abc'[j]}) ${o}</span>`).join('')}</div>`:q.kind==='bank'?'':q.kind==='tf'?'<p>Correct it: ______________________________________</p>':'<p class="lines"></p>'}</li>`).join('')}</ol>${sheet.list.some(q=>q.kind==='bank')?`<p><b>Word box:</b> ${WORDS.join(' · ')}</p>`:''}</article>
 ${sheet.key?`<article class="paper key"><h2>Answers · الإجابات</h2><ol class="single">${sheet.list.map(q=>`<li><b>${ans1(q)}</b></li>`).join('')}</ol></article>`:''}`)
 $('select').value=sheet.t
}
const shuffleBy=q=>{const k=+q.id.slice(3)%3;return [...q.o.slice(k),...q.o.slice(0,k)]}       // workbook answers are stored first, so move them

let offlineText='Preparing offline mode'
oldMistakes();saveG();try{history.replaceState(place,'')}catch{}
home()
if('serviceWorker' in navigator){
 const say=t=>{offlineText=t;if($('#offline'))$('#offline').textContent=t},had=!!navigator.serviceWorker.controller
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>say('✓ Offline ready')).catch(()=>say('Online only'))
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)toast('✨ New version ready '+btn('Update · تحديث','location.reload()','small'))})
}
