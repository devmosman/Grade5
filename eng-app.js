'use strict'
/* What makes the English page different: the story reader, missing letters, sentence order and the word games. */
const WB=[],LABS={},clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const stopLab=()=>{pairs=null;if(window.speechSynthesis)speechSynthesis.cancel()}
const inSec=s=>ENG.filter(q=>q.sec===s),some=(s,n)=>shuffle(inSec(s)).slice(0,n)
const SUB={
 id:'english',key:'orbit-english',name:'English',nameAr:'الإنجليزية',icon:'📚',hero:'eng',hi:'Welcome back, reader!',hiAr:'اقرأ، العب بالكلمات، ثم أجب',mapAr:'ابدأ بالدرس ثم الأسئلة',star:'Word wizard!',
 all:ENG,exam:SHEET_Q,examNote:'Reading 15 · Words 28 · Spelling 40 · Grammar 56 · Writing 10',
 sec:{R1:'A Helping Hand',R2:'The Community Garden',R3:'The Missing Lines',VA:'Vocabulary A',VB:'Vocabulary B',PA:'Word meaning',PB:'Missing letters',GA:'Action or linking',GB:'Main or helping',GC:'Agreement',GD:'Tense',WA:'Paragraph',CV:'Stormy Campout',CM:'Campout match'},
 print:['VA','VB','CV','PA','PB','GA','GB','GC','GD','WA'],
 labName:'🎮 Games',labTitle:'🎮 Word games · الألعاب',labAr:'العب وتدرّب على الكلمات والقواعد',
 mini:()=>[...inSec(['R1','R2','R3'][rand(0,2)]),...some('VA',1),...some('VB',2),...some('PA',2),...some('PB',2),...some('GA',1),...some('GB',1),...some('GC',1),...some('GD',1),...some('WA',1)],
 // one story at a time: the least finished one first
 pick:(m,t)=>m==='Practice'&&t==='read'?['R1','R2','R3'].map(inSec).sort((a,b)=>a.filter(correct).length-b.filter(correct).length)[0]:null,
 words:id=>({camp:['illegible','illogical','interact','intermingle','intertwine','irreplaceable','irresponsible'],vocab:['innovative','enterprise','conflict','assembly','profession','advocate','defy'],mean:SHEET.PA.map(x=>x[3].toLowerCase()),read:['irregular','reluctant','confident']}[id]||[]),
 lessonTop:id=>id==='read'?SHEET.stories.map((s,i)=>btn(`📖 ${s.title} <small>Read and listen · اقرأ واستمع</small>`,`story(${i})`,'wide')).join(''):'',
 homeTile:()=>btn(`<em>📖</em><span><b>Read a story</b><small dir="rtl">اقرأ قصة واستمع إليها</small></span>`,"lesson('read')",'wide next'),
 screens:{story:i=>story(i)},tabs:{story:'learn'},
 notes:'<ul><li>الأسئلة (172) وإجاباتها من ورقتي المدرسة: Final Practice ‏(149) وThe Stormy Campout ‏(23).</li><li>اختبار التطبيق يتبع ورقة النهائي فقط. كلمات Campout تدريب مستقل.</li><li>أوراق المراجعة بتاريخ 30 ديسمبر ليس لها مفتاح إجابة، لذلك لم تُضف بعد.</li><li>الأدلة والشرح العربي من إعداد التطبيق وليست من المدرسة.</li></ul>',
 before:q=>q.story==null?'':storyBox(q.story),
 after:q=>{if(q.story!=null){const b=$('.story .text');b.scrollTop=spot[q.story]||0;b.onscroll=()=>spot[q.story]=b.scrollTop}},
 solved:q=>{if(q.story!=null)showProof(q)},
 say:(q,ex)=>q.kind==='letters'?(ex?q.q.replace(/\S*_\S*/,' blank '):q.word+'. '+q.q.replace(q.mask,q.word)):q.kind==='order'?q.sent.join(' '):'',
 body:(q,a)=>q.kind==='letters'?lettersBox(q,a):q.kind==='order'?orderBox(q):'',
 show:(q,j)=>q.kind==='letters'?q.word:undefined,
 given:(q,a)=>q.kind==='letters'?fill(q,a.text||''):a.j==null?'another order':undefined,
 right:(q,a)=>q.kind==='letters'?(a.text||'').toLowerCase()===q.lost:undefined,
 printBody:q=>q.kind==='order'?`<div class="sents">${q.sent.map((s,i)=>`<div>${'ABCD'[i]}. ${s}</div>`).join('')}</div><div class="opts">${q.o.map((o,j)=>`<span>${'ABC'[j]}) ${o}</span>`).join('')}</div>`:q.kind==='letters'?' ':'',
 printKey:q=>q.kind==='letters'?q.word:''
}
const RUSH={
 verbs:{icon:'🏃',en:'Action or linking?',ar:'حركة أم ربط؟',bins:['🏃 action','🔗 linking'],items:[['The cake <b>looks</b> tasty.',1],['Ali <b>kicks</b> the ball.',0],['She <b>is</b> happy.',1],['They <b>built</b> a tent.',0],['The soup <b>smells</b> good.',1],['Mom <b>smells</b> the flower.',0],['He <b>became</b> a doctor.',1],['The cat <b>jumped</b>.',0],['I <b>feel</b> sleepy.',1],['Sara <b>reads</b> a book.',0],['The boys <b>were</b> tired.',1],['We <b>planted</b> seeds.',0],['It <b>seems</b> easy.',1],['Dad <b>cooks</b> dinner.',0]]},
 time:{icon:'⏰',en:'Time machine',ar:'آلة الزمن',bins:['⏪ past','⏺️ present','⏩ future'],items:[['She <b>walked</b> home.',0],['He <b>plays</b> chess.',1],['We <b>will travel</b>.',2],['They <b>went</b> out.',0],['The sun <b>rises</b> early.',1],['I <b>will call</b> you.',2],['Ali <b>ate</b> lunch.',0],['Birds <b>fly</b>.',1],['It <b>will rain</b>.',2],['Mona <b>wrote</b> a story.',0],['The shop <b>opens</b> at 9.',1],['You <b>will win</b>.',2]]},
 agree:{icon:'🤝',en:'One or many?',ar:'مفرد أم جمع؟',bins:['sits','sit'],items:[['The cat ___ here.',0],['The cats ___ here.',1],['My brother ___ here.',0],['My friends ___ here.',1],['She ___ here.',0],['They ___ here.',1],['One of the boys ___ here.',0],['The boys in my class ___ here.',1],['Omar and Ali ___ here.',1],['The teacher ___ here.',0],['We ___ here.',1],['The bag of books ___ here.',0]]},
 sounds:{icon:'🔤',en:'ou, ow, oi or oy?',ar:'أي حرفين؟',bins:['ou','ow','oi','oy'],items:[['p__ltry 🐔',0],['overfl__ 🌊',1],['rej__ce 🎉',2],['empl__ee 👷',3],['cl__d ☁️',0],['someh__ 🤷',1],['c__n 🪙',2],['r__alty 👑',3],['alth__gh',0],['all__ance 💵',1],['p__nt 👉',2],['t__ 🧸',3],['m__se 🐭',0],['sn__ ⛄',1]]}
}
SUB.games=()=>btn('<em>🕵️</em>Proof detective<small dir="rtl">اعثر على الجملة التي تثبت الإجابة</small>','detective()','tile')+btn('<em>🧠</em>Word pairs<small dir="rtl">طابق الكلمة بمعناها</small>','wordPairs()','tile')

/* ---------- stories ---------- */
const spot={};let storyOpen=true
const sentences=p=>p.match(/[^.!?]+[.!?]+["”’]*\s*|[^.!?]+$/g)||[p]
const storyText=i=>SHEET.stories[i].paras.map((p,n)=>`<p data-p="${n}">${sentences(p).map(s=>`<span>${s}</span>`).join('')}</p>`).join('')
const voice=i=>`<div class="row tools">${btn('🔊 Listen',`readStory(${i},.9)`,'small')}${btn('🐢 Slowly',`readStory(${i},.65)`,'small')}${btn('⏹ Stop','speechSynthesis?.cancel()','small')}</div>`
const storyBox=i=>`<details class="story" ${storyOpen?'open':''} ontoggle="storyOpen=this.open"><summary>📖 ${SHEET.stories[i].title}</summary><div class="text" tabindex="0">${storyText(i)}</div>${voice(i)}</details>`
function story(i){page('story',i,`<h2>📖 ${SHEET.stories[i].title}</h2><section class="card story full">${voice(i)}<div class="text">${storyText(i)}</div></section>${btn('🎯 Answer the questions · أجب عن الأسئلة',`askStory(${i})`,'primary wide')}${btn('← Lesson',"lesson('read')",'wide')}`)}
function askStory(i){start('Practice','read');list=inSec('R'+(i+1));views=[];ans=[];turn=0;show()}
function readStory(i,rate){
 if(!window.speechSynthesis)return toast('Voice is not available on this device')
 speechSynthesis.cancel()
 SHEET.stories[i].paras.forEach((p,n)=>{const u=new SpeechSynthesisUtterance(p.replace(/[“”"]/g,''));u.lang='en-US';u.rate=rate;u.onstart=()=>$$('.story p').forEach(x=>x.classList.toggle('now',+x.dataset.p===n));u.onend=()=>$$('.story p').forEach(x=>x.classList.remove('now'));speechSynthesis.speak(u)})
}
const same=t=>t.replace(/’/g,"'").replace(/\s+/g,' ')
function proofSpan(q){return $$('.story span').find(s=>same(s.textContent).includes(same(q.proof).slice(0,38)))||$$('.story span').find(s=>same(q.proof).includes(same(s.textContent).trim()))}
function showProof(q){const d=$('.story');if(!d)return;d.open=true;const s=proofSpan(q);if(!s)return;s.classList.add('proof');const b=$('.story .text');b.scrollTop+=s.getBoundingClientRect().top-b.getBoundingClientRect().top-30}

/* ---------- missing letters ---------- */
const fill=(q,t)=>{let i=0;return [...q.mask].map(c=>c==='_'?(t[i++]||'_'):c).join('')}
function lettersBox(q,a){
 typed=a?.text||a?.part||'';const extra=shuffle([...'aeiouwytnlrs'].filter(c=>!q.lost.includes(c))).slice(0,8-new Set(q.lost).size);keys=shuffle([...new Set(q.lost),...extra])
 return `<div class="slots" id="slots">${slotsOf(q)}</div><div class="keys">${keys.map(c=>btn(c,`typeLetter('${c}')`)).join('')}${btn('⌫',"typeLetter('')",'wipe')}</div>${isExam()?'':btn('✓ Check','checkLetters()','primary wide')}`
}
let typed='',keys=[]
const slotsOf=q=>{let i=0;return [...q.mask].map(c=>c==='_'?`<b class="${typed[i]?'full':''}">${typed[i++]||''}</b>`:`<span>${c}</span>`).join('')}
function typeLetter(c){if(locked)return;const q=q0();typed=c?(typed.length<q.lost.length?typed+c:typed):typed.slice(0,-1);$('#slots').innerHTML=slotsOf(q);sfx.tap();if(isExam()){ans[turn]=typed.length===q.lost.length?{text:typed}:typed?{part:typed}:null;saveDraft()}}
function checkLetters(){
 const q=q0();if(locked)return;if(typed.length<q.lost.length)return toast('Fill both spaces first')
 const ok=typed===q.lost;if(!ok&&!tries){const t=typed;typed='';$('#slots').innerHTML=slotsOf(q);shake($('#slots'));return miss({text:t},`<p>“${fill(q,t)}” is not right yet.</p>`)}
 const t=typed;typed=q.lost;$('#slots').innerHTML=slotsOf(q);$('#slots').classList.add(ok?'good':'bad');$$('.keys button').forEach(b=>b.disabled=true);settle(ok,undefined);if(!tries)ans[turn]={text:t,ok}
 speak(q.word)
}

/* ---------- sentence order ---------- */
let built=[]
function orderBox(q){
 if(isExam())return `<div class="sents">${q.sent.map((s,i)=>`<div><b>${'ABCD'[i]}</b> ${s}</div>`).join('')}</div><div class="choices one">${q.o.map((o,j)=>`<button data-j="${j}" onclick="answer(${j})" class="${ans[turn]?.j===j?'sel':''}"><b>${'①②③'[j]}</b> ${o}</button>`).join('')}</div>`
 built=[];return `<p>Tap the sentences in order.</p>${arab('اضغط الجمل بالترتيب الصحيح.')}<div class="choices one" id="train">${shuffle([0,1,2,3]).map(i=>`<button onclick="addCar(${i},this)">${q.sent[i]}</button>`).join('')}</div>`
}
function addCar(i,el){
 if(locked)return;const q=q0();if('ABCD'[i]!==q.key[built.length]){shake(el);if(!tries)return miss({});return sfx.no()}
 built.push(i);el.disabled=true;el.className='good';el.style.order=built.length-5;el.insertAdjacentHTML('afterbegin',`<b>${built.length}</b> `);sfx.ok();if(built.length===4)settle(true,q.a)
}

/* ---------- games ---------- */
let pairs=null,det=null
function detective(){mode='Proof detective';det={n:0,i:0,miss:0,qs:shuffle(ENG.filter(q=>q.story!=null&&q.sec&&+q.id.slice(-1)!==1)).slice(0,5)};enter();nextCase()}
function nextCase(){
 const q=det.qs[det.i];det.miss=0;if(!q){const w=det.n;G.bonus+=w;note('Proof detective',det.n,5);return endGame('🕵️',`${det.n} / 5`,w,'detective()',det.n>=4)}
 render(`${bar(`🕵️ Case ${det.i+1} / 5`,'labs()')}<section class="card"><p class="talk">${q.q.replace(/<br>/g,' ')}</p><p class="answer">${q.o[q.a]}</p><p><b>Tap the sentence that proves it.</b></p>${arab('اضغط الجملة التي تثبت هذه الإجابة.')}<div id="feedback" aria-live="polite"></div><div class="story tapme"><div class="text">${storyText(q.story)}</div></div></section>`,false)
 const good=proofSpan(q);$$('.story span').forEach(s=>{s.tabIndex=0;s.setAttribute('role','button');s.onkeydown=e=>{if(e.key==='Enter')s.click()};s.onclick=()=>{
  if($('.proof'))return;if(s===good||s.contains(good)){s.classList.add('proof');if(!det.miss)det.n++;sfx.ok()}else{det.miss++;s.classList.add('nope');sfx.no();if(det.miss<3)return void($('#feedback').innerHTML=`<div class="tip"><p>Not this one. ${hintOf(q)[0]}</p>${arab(hintOf(q)[1])}</div>`);good.classList.add('proof');good.scrollIntoView({block:'center'})}
  $('#feedback').innerHTML=`<div class="tip yes"><p>${q.why[0]}</p>${arab(q.why[1])}</div>${btn(det.i===4?'Finish 🏁':'Next case →','det.i++;nextCase()','primary wide')}`;if(det.miss<3)$('#feedback').scrollIntoView({block:'center'})}})
}
function wordPairs(){
 mode='Word pairs';enter();const ws=shuffle([...SUB.words('camp'),...SUB.words('vocab'),...SUB.words('mean')]).slice(0,5);pairs={left:5,miss:0,sel:null}
 render(`${bar('🧠 Word pairs','labs()')}<p>Tap a word, then its meaning.</p>${arab('اضغط الكلمة ثم معناها')}<div class="pairs"><div>${shuffle(ws).map(w=>`<button data-w="${w}" onclick="pick2(this,0)">${w}</button>`).join('')}</div><div>${shuffle(ws).map(w=>`<button data-w="${w}" onclick="pick2(this,1)">${GL[w][0]}</button>`).join('')}</div></div>`,false)
 pairs={left:5,miss:0,sel:null}
}
function pick2(el,side){
 const p=pairs;if(!p)return;if(!side||!p.sel){$$('.pairs .sel').forEach(x=>x.classList.remove('sel'));if(side)return shake(el);p.sel=el;el.classList.add('sel');sfx.tap();if(el.dataset.w)speak(el.dataset.w);return}
 if(el.dataset.w===p.sel.dataset.w){for(const x of[el,p.sel]){x.className='good';x.disabled=true}sfx.ok();if(!--p.left){const w=Math.max(1,5-p.miss);G.bonus+=w;note('Word pairs',w,5);setTimeout(()=>{if(pairs===p)endGame('🧠','All matched!',w,'wordPairs()',p.miss<2)},600)}}else{p.miss++;sfx.no();shake(el);p.sel.classList.remove('sel')}
 p.sel=null
}
function endGame(icon,title,w,again,won){saveG();place={name:'result'};try{history.replaceState(place,'')}catch{};render(`<section class="card center"><div class="launch">${icon}</div><h1>${title}</h1><p class="pill">+${w} ★</p><div class="row">${btn('🔁 Again',again,'primary')}${btn('🎮 Games','labs()')}</div></section>`);if(won){sfx.win();confetti()}}
