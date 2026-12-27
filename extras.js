'use strict'
/* Version 4: spaced review, two-player duel, certificates and printable worksheets. Loaded before app.js; uses its helpers. */
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')

/* ---------- spaced review: a missed question returns after 1 day, then after 3 more days ---------- */
const isDue=q=>{const s=stats[q.id];return !!s?.box&&s.due<=today()}
const dueList=()=>BANK.filter(isDue)
function schedule(s,ok){
 if(!ok){s.box=1;s.due=today(1);return}
 if(!s.box||s.due>today())return                          // right on the same day does not count as remembered yet
 if(s.box===1){s.box=2;s.due=today(3)}
 else{delete s.box;delete s.due;S.best.kept=(S.best.kept||0)+1}
}
const waiting=()=>BANK.filter(q=>stats[q.id]?.box&&!isDue(q)).length
function oldMistakes(){for(const s of Object.values(stats))if(s&&s.last===false&&!s.box){s.box=1;s.due=today()}}

/* ---------- duel: one phone, two players, same question ---------- */
const duelSkills={all:['3.1','3.6','4.1','4.8','5.1','6.1','6.5'],3:['3.1','3.3','3.6'],4:['4.1','4.2','4.8'],5:['5.1','5.2'],6:['6.1','6.2','6.5']}
let duel=null,duelTopic='all'
const player=i=>S.names[i]||['Player 1','Player 2'][i]
function duelMenu(){
 page('duelMenu',undefined,`<h2>⚔️ Duel · تحدّي لاعبين</h2>${arab('ضعا الهاتف بينكما. يظهر نفس السؤال للاعبَين، والأسرع بالإجابة الصحيحة يأخذ النقطة. الإجابة الخاطئة توقفك حتى السؤال التالي. أول من يصل إلى ٥ يفوز!')}
 <section class="card">${[0,1].map(i=>`<label for="p${i}">${['🔵 Player 1 · اللاعب الأول','🟠 Player 2 · اللاعب الثاني'][i]}</label><input id="p${i}" maxlength="16" autocomplete="off" placeholder="Name · الاسم" value="${esc(S.names[i])}" oninput="S.names[${i}]=this.value.trim();save()">`).join('')}
 <label>Questions · الأسئلة<select onchange="duelTopic=this.value"><option value="all">Quick mix</option>${units.map((u,i)=>`<option value="${i+3}">Topic ${i+3} · ${u}</option>`).join('')}</select></label>
 <div class="row">${btn('🙃 Face to face',"S.flip=true;save();duelMenu()",S.flip?'on':'')}${btn('🙂 Side by side',"S.flip=false;save();duelMenu()",S.flip?'':'on')}</div>
 ${btn('Start the duel ⚔️','startDuel()','primary wide')}</section>`)
 $('select').value=duelTopic
}
function startDuel(){game('Duel');duel={score:[0,0],n:0};nextDuel()}
function nextDuel(){
 const d=duel;d.n++;d.out=[false,false];d.over=false
 let q;do q=extra(duelSkills[duelTopic][rand(0,duelSkills[duelTopic].length-1)]);while(q.q===d.q?.q)
 d.q=q
 const side=i=>`<section class="side s${i} ${i===0&&S.flip?'flip':''}" id="side${i}"><div class="who"><b>${esc(player(i))}</b><span>${'●'.repeat(d.score[i])}<i>${'●'.repeat(5-d.score[i])}</i></span></div><h2>${q.q}</h2><div class="choices">${q.options.map((o,j)=>`<button data-j="${j}" onpointerdown="hit(${i},${j})" onclick="if(!event.detail)hit(${i},${j})">${o}</button>`).join('')}</div></section>`
 render(`<div class="duel">${side(0)}<div class="mid">${btn('✕','duelMenu()','x')}<b id="call">Go!</b></div>${side(1)}</div>`,false)
}
function hit(i,j){
 const d=duel;if(!d||d.over||d.out[i])return
 const ok=j===d.q.answer,b=$(`#side${i} [data-j="${j}"]`)
 if(!ok){
  d.out[i]=true;b.className='bad';$('#side'+i).classList.add('out');sfx.no()
  if(!d.out[1-i])return void($('#call').textContent=player(1-i)+'?')
 }else{d.score[i]++;$('#side'+i).classList.add('won');sfx.ok()}
 d.over=true
 $$(`.duel [data-j="${d.q.answer}"]`).forEach(x=>x.className='good')
 $('#call').textContent=ok?'⭐ '+player(i):'= '+d.q.options[d.q.answer]
 setTimeout(()=>{if(duel===d&&place.name==='round'&&mode==='Duel')d.score[i]>=5&&ok?endDuel(i):nextDuel()},ok?1300:2200)
}
function endDuel(i){
 const [a,b]=duel.score;duel=null;bonus+=3;S.best.duels=(S.best.duels||0)+1
 historyLog.unshift(`${new Date().toLocaleDateString()} · Duel · ${player(0)} ${a} – ${b} ${player(1)}`);historyLog=historyLog.slice(0,10)
 place={name:'result'};try{history.replaceState(place,'')}catch{}
 award()
 render(`<section class="card center"><div class="launch">🏆</div><h1>${esc(player(i))}</h1>${arab('الفائز!')}<h2>${a} – ${b}</h2><p>Great game, both of you! <span class="pill">+3 ★</span></p><div class="row">${btn('🔁 Rematch','startDuel()','primary')}${btn('🎮 Games','arcade()')}</div></section>`)
 sfx.win();confetti()
}

/* ---------- certificates: one for each topic and one for the whole term ---------- */
let certCache
const certList=()=>certCache??=[...units.map((u,i)=>({id:String(i+3),en:`Topic ${i+3}: ${u}`,ar:unitsAr[i],lessons:lessons.filter(l=>l.startsWith(i+3))})),{id:'all',en:'All of First Term Math',ar:'رياضيات الفصل الأول كاملة',lessons}]
/* the date is kept, so a later mistake never takes a certificate away */
function checkCerts(){for(const c of certList())if(!S.certs[c.id]&&c.lessons.every(l=>planetStars(l)===3)){S.certs[c.id]=today();toast(`<b>📜 New certificate!</b> ${c.en}<br><span dir="rtl">شهادة جديدة في صفحة الجوائز</span>`)}}
const certCards=()=>`<section class="card"><h3>📜 Certificates · الشهادات</h3><div class="certs">${certList().map(c=>{const n=c.lessons.filter(l=>planetStars(l)===3).length
 return S.certs[c.id]?btn(`<em>📜</em>${c.en}<small dir="rtl">${c.ar}</small>`,`certificate('${c.id}')`,'tile earned'):`<div class="tile locked"><em>🔒</em>${c.en}<small>${n} / ${c.lessons.length} planets with ★★★</small></div>`}).join('')}</div></section>`
function certificate(id){
 const c=certList().find(x=>x.id===id);if(!c||!S.certs[id])return rewards()
 page('certificate',id,`<h2>📜 Certificate · شهادة</h2><section class="card"><label for="kid">Name on the certificate · الاسم على الشهادة</label><input id="kid" maxlength="40" autocomplete="off" placeholder="Name · الاسم" value="${esc(S.kid)}" oninput="S.kid=this.value.trim();save();drawCert('${id}')">
 <canvas id="cert" width="1600" height="1130" role="img" aria-label="Certificate for ${c.en}"></canvas>
 <div class="row">${btn('💾 Save picture · حفظ',`saveCert('${id}')`,'primary')}${btn('🖨️ Print · طباعة','printPage()')}</div></section>`)
 drawCert(id)
}
function drawCert(id){
 const c=certList().find(x=>x.id===id),cv=$('#cert'),g=cv?.getContext('2d');if(!g)return
 const W=1600,H=1130,font='system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans Arabic",sans-serif'
 g.fillStyle='#fffdf6';g.fillRect(0,0,W,H)
 g.fillStyle='#1c2563';g.beginPath();g.moveTo(0,0);g.lineTo(W,0);g.lineTo(W,190);g.quadraticCurveTo(W/2,330,0,190);g.fill()
 g.beginPath();g.moveTo(0,H);g.lineTo(W,H);g.lineTo(W,H-60);g.quadraticCurveTo(W/2,H-130,0,H-60);g.fill()
 let r=7;for(let i=0;i<46;i++){r=(r*16807)%2147483647;const x=r%W;r=(r*16807)%2147483647;g.fillStyle='#ffffff'+['55','99','dd'][i%3];g.beginPath();g.arc(x,r%175,1.5+i%3,0,7);g.fill()}
 // the planet of the app icon
 g.save();g.translate(W/2,235);g.rotate(-.3);g.fillStyle='#ffb741';g.beginPath();g.arc(0,0,88,0,7);g.fill();g.fillStyle='#f47a54';g.beginPath();g.arc(0,0,88,-1,1.5);g.fill();g.strokeStyle='#e1d7ff';g.lineWidth=16;g.beginPath();g.ellipse(0,0,150,38,0,-.35,Math.PI+.35);g.stroke();g.restore()
 g.strokeStyle='#ebc04a';g.lineWidth=6;g.strokeRect(34,34,W-68,H-68)
 g.textAlign='center'
 const put=(t,y,size,color,weight=700,rtl=false)=>{g.direction=rtl?'rtl':'ltr';g.fillStyle=color;do g.font=`${weight} ${size}px ${font}`;while(g.measureText(t).width>W-220&&(size-=4)>20);g.fillText(t,W/2,y)}
 put('Certificate of Mastery',450,82,'#1c2563',800);put('شهادة إتقان',520,46,'#5a40be',700,true)
 put('This is proudly given to',595,34,'#565f82',500)
 const name=S.kid||'______________________';put(name,695,84,'#d3541f',800,/[\u0600-\u06ff]/.test(name))
 put('for three stars on every planet of',775,34,'#565f82',500)
 put(c.en,845,54,'#1c2563',800);put(c.ar,908,40,'#5a40be',700,true)
 put('★ ★ ★',970,48,'#ebaa00')
 const date=new Date(S.certs[id]+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})
 g.direction='ltr';g.font=`600 30px ${font}`;g.fillStyle='#1c2563';g.textAlign='left';g.fillText(date,120,985);g.textAlign='right';g.fillText('Parent: ______________',W-120,985)
 g.textAlign='center';g.fillStyle='#fff';g.fillText('Math Orbit • Grade 5',W/2,H-45)
}
function saveCert(id){
 $('#cert').toBlob(async blob=>{
 const file=new File([blob],`Math-Orbit-certificate-${id}.png`,{type:'image/png'})
 try{if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]}))return await navigator.share({files:[file]})}catch(e){if(e.name==='AbortError')return}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000)
 },'image/png')
}
function printPage(){try{window.print()}catch{toast('Printing is not available here')}}

/* ---------- printable worksheet with new numbers ---------- */
let sheet={topic:'',count:12,choices:false,key:true,list:[],no:0}
const weakLessons=()=>lessons.filter(l=>BANK.some(q=>q.lesson===l&&(stats[q.id]?.last===false||stats[q.id]?.box)))
function makeSheet(){
 const from=sheet.topic==='weak'?weakLessons():sheet.topic.length===3?lessons.filter(l=>l.startsWith(sheet.topic)):lessons.filter(l=>sheet.topic==='all'||l.startsWith(sheet.topic))
 const use=from.length?from:lessons,seen=new Set();sheet.list=[];sheet.no=rand(1000,9999)
 for(let i=0,tries=0;sheet.list.length<sheet.count&&tries<900;tries++){const c=use[i%use.length].slice(0,3),q=extra(c,c==='4.4'&&i%2===1);if(seen.has(q.q))continue;seen.add(q.q);sheet.list.push(q);i++}
 sheet.list.sort((a,b)=>lessons.indexOf(a.lesson)-lessons.indexOf(b.lesson))
}
function setSheet(k,v){sheet[k]=v;if(k!=='choices'&&k!=='key')makeSheet();sfx.tap();worksheet()}
function worksheet(){
 if(!sheet.topic)sheet.topic=weakLessons().length?'weak':'all'
 if(sheet.topic==='weak'&&!weakLessons().length){sheet.topic='all';sheet.list=[]}
 if(!sheet.list.length)makeSheet()
 const plain=q=>q.q.replace(/^\p{Extended_Pictographic}\uFE0F?\s*/u,'').replace(' = ?',sheet.choices?' <span class="nw">=</span>':' <span class="nw">= __________</span>')
 page('worksheet',undefined,`<div class="noprint"><h2>🖨️ Worksheet · ورقة تدريب</h2>${arab('أسئلة جديدة بنفس أفكار المدرسة وبأرقام مختلفة، مع ورقة إجابات منفصلة.')}
 <section class="card"><label>Lessons · الدروس<select onchange="setSheet('topic',this.value)">${weakLessons().length?'<option value="weak">⭐ Lessons that need practice · ما يحتاج مراجعة</option>':''}<option value="all">All lessons · كل الدروس</option>${units.map((u,i)=>`<option value="${i+3}">Topic ${i+3} · ${u}</option>${lessons.filter(l=>l.startsWith(i+3)).map(l=>`<option value="${l.slice(0,3)}">↳ ${l}</option>`).join('')}`).join('')}</select></label>
 <div class="row">${[12,20,30].map(n=>btn(n+' questions',`setSheet('count',${n})`,sheet.count===n?'on':'')).join('')}</div>
 <div class="row">${btn((sheet.choices?'☑':'☐')+' A B C D choices',"setSheet('choices',!sheet.choices)",sheet.choices?'on':'')}${btn((sheet.key?'☑':'☐')+' Answer page',"setSheet('key',!sheet.key)",sheet.key?'on':'')}</div>
 <div class="row">${btn('🔄 New numbers',"setSheet('no',0)")}${btn('🖨️ Print · طباعة','printPage()','primary')}</div></section></div>
 <article class="paper"><h2>Math Practice · Grade 5</h2><p class="fill"><span>Name: ____________________</span><span>Date: ______________</span><span>Score: ____ / ${sheet.list.length}</span><small>Sheet ${sheet.no}</small></p>
 <ol class="${sheet.choices?'mcq':''}">${sheet.list.map(q=>`<li><p>${plain(q)}${q.story&&!sheet.choices?'<br>Answer: __________':''}</p>${sheet.choices?`<div>${q.options.map((o,j)=>`<span>${'ABCD'[j]}) ${o}</span>`).join('')}</div>`:''}</li>`).join('')}</ol></article>
 ${sheet.key?`<article class="paper key"><h2>Answers · الإجابات</h2><small>Sheet ${sheet.no}</small><ol>${sheet.list.map(q=>`<li><b>${sheet.choices?'ABCD'[q.answer]+') ':''}${q.options[q.answer]}</b> <small>${solve(q).steps.map(s=>s.math.replace(/<br>/g,', ').replace(/<[^>]+>/g,' ')).slice(0,3).join(' ; ')}</small></li>`).join('')}</ol></article>`:''}`)
 $('select').value=sheet.topic
}
