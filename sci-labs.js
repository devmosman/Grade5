'use strict'
/* Six simulators. Each lab: predict → experiment → missions → what we learned.
   A lab object has: init(st) html(st) draw(ctx,st,dt,t) and actions called from its buttons. Canvas space is 360 × 260. */
const W0=360,H0=260
let L=null                                     // the running lab: {id, st, raf, last}
const TAU=Math.PI*2,lerp=(a,b,k)=>a+(b-a)*k,clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const dot=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
const txt=(g,t,x,y,size=14,c='#182052',align='center',w=700)=>{g.fillStyle=c;g.textAlign=align;g.font=`${w} ${size}px system-ui,sans-serif`;g.fillText(t,x,y)}
const box=(g,x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
/* an open glass with liquid up to level (0–1) */
function glass(g,x,y,w,h,level,color){
 if(level>0){g.fillStyle=color;g.beginPath();g.roundRect(x+3,y+h*(1-level),w-6,h*level-3,[0,0,12,12]);g.fill()}
 g.strokeStyle='#8fa3c8';g.lineWidth=4;g.beginPath();g.moveTo(x,y);g.lineTo(x,y+h-12);g.quadraticCurveTo(x,y+h,x+12,y+h);g.lineTo(x+w-12,y+h);g.quadraticCurveTo(x+w,y+h,x+w,y+h-12);g.lineTo(x+w,y);g.stroke()
}
function flame(g,x,y,t,s=1){for(const [r,c,o] of [[13,'#ff7a1a',0],[8,'#ffc933',2]]){g.fillStyle=c;g.beginPath();const k=s*(1+.12*Math.sin(t*14+o));g.moveTo(x-r*s,y);g.quadraticCurveTo(x-r*s,y-r*1.4*k,x,y-r*2.6*k);g.quadraticCurveTo(x+r*s,y-r*1.4*k,x+r*s,y);g.fill()}}
const chips=(name,opts,now,fn)=>`<div class="chips" role="group" aria-label="${name}">${opts.map(([v,t])=>btn(t,`${fn}('${v}')`,v===now?'on':'')).join('')}</div>`
const slider=(id,label,min,max,val,step=1)=>`<label class="slide" for="${id}"><span>${label}</span><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}" oninput="L.st['${id}']=+this.value;LABS[L.id].change?.(L.st)"></label>`
const out=html=>{const e=$('#out');if(e&&e.innerHTML!==html)e.innerHTML=html}
const controls=()=>{const e=$('#ctl');if(!e)return;const x=e.querySelector('[role=group]')?.scrollLeft||0;e.innerHTML=LABS[L.id].html(L.st);const g=e.querySelector('[role=group]');if(g)g.scrollLeft=x}

const LABS={
/* ------------------------------------------------ dissolving */
dissolve:{icon:'🥄',en:'Dissolving lab',ar:'مختبر الإذابة',t:'mix',
 ask:['Which will make salt dissolve fastest?',['Just wait','Stir only','Stir + heat + grind'],2],
 missions:[['Dissolve salt without any help','أذب الملح دون أي مساعدة'],['Dissolve salt in less than 4 seconds','أذب الملح في أقل من ٤ ثوانٍ'],['Find something that does NOT dissolve','اكتشف مادة لا تذوب']],
 learn:['Stirring, heating and grinding make a solid dissolve faster. Salt and sugar dissolve in water. Sand and pepper do not.','التحريك والتسخين والطحن تسرّع الذوبان. الملح والسكر يذوبان في الماء، أما الرمل والفلفل فلا.'],
 subs:{salt:['🧂 Salt','#ffffff',1],sugar:['🍬 Sugar','#fff3d6',1.25],sand:['🏖️ Sand','#c79a4b',0],pepper:['🌶️ Pepper','#4a4038',0]},
 init:()=>({sub:'salt',stir:false,hot:false,fine:false,run:false,p:0,time:0,log:[],bits:[]}),
 html(s){return chips('Substance',Object.entries(this.subs).map(([k,v])=>[k,v[0]]),s.sub,'labDissolve')+`<div class="chips">${btn('🥄 Stir',"labTog('stir')",s.stir?'on':'')}${btn('🔥 Heat',"labTog('hot')",s.hot?'on':'')}${btn('🔨 Grind first',"labTog('fine')",s.fine?'on':'')}</div>`+btn(s.run?'↺ Start again':'⬇️ Drop it in the water',s.run?'labDissolve()':'labDrop()','primary wide')+(s.log.length?`<table class="log"><tr><th>Test</th><th>Time</th></tr>${s.log.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>`:'')},
 drop(s){s.run=true;s.p=0;s.time=0;s.end=false;const n=s.fine?90:36;s.bits=Array.from({length:n},(_,i)=>({x:180+(Math.random()-.5)*70,y:60-Math.random()*60,vy:0,tx:115+Math.random()*130,ty:95+Math.random()*120,a:Math.random()*TAU,at:i/n}))},
 draw(g,s,dt,t){
  const [name,color,soluble]=this.subs[s.sub],speed=(s.stir?2.5:1)*(s.hot?2:1)*(s.fine?1.8:1)
  box(g,0,0,W0,H0,0,'#eef4ff');if(s.hot){for(const x of [150,180,210])flame(g,x,256,t+x);}
  glass(g,100,70,160,160,.86,s.hot?'#cfe3fb':'#c2e2ff')
  if(s.run&&!s.end){s.time+=dt;if(s.time>.7)s.p=Math.min(1,s.p+dt*soluble*speed/12)
   if(soluble&&s.p>=1){s.end=true;const sec=s.time.toFixed(1);this.note(s,name,sec+' s ✓');sfx.ok();if(s.sub==='salt'){if(speed===1)mission(0);if(s.time<4)mission(1)}}
   if(!soluble&&s.time>6){s.end=true;this.note(s,name,'still there ✗');sfx.no();mission(2)}}
  if(s.run)for(const b of s.bits){
   const gone=soluble&&s.p>b.at,r=s.fine?2:3.6
   if(gone){b.a+=dt*(s.stir?4:1.5);b.x=lerp(b.x,b.tx+Math.cos(b.a)*9,dt*1.5);b.y=lerp(b.y,b.ty+Math.sin(b.a)*9,dt*1.5);dot(g,b.x,b.y,1.5,'#ffffffdd')}
   else{if(s.stir&&s.time>.8&&!s.end){b.a+=dt*5;b.x=clamp(b.x+Math.cos(b.a)*60*dt,110,250);b.y=clamp(b.y+Math.sin(b.a*1.3)*50*dt,110,222)}else{const floor=222-(b.at*s.bits.length%4)*4;b.vy+=dt*260;b.y=Math.min(floor,b.y+b.vy*dt*(b.y>95?.45:1));if(b.y>=floor)b.vy=0}
    dot(g,b.x,b.y,r,color);g.strokeStyle='#9aa7c4';g.lineWidth=.7;g.stroke()}}
  if(s.stir){const x=180+Math.sin(t*6)*36;g.strokeStyle='#8a8fa8';g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(x+26,30);g.lineTo(x,196);g.stroke();dot(g,x,200,9,'#8a8fa8')}
  if(s.run)txt(g,s.time.toFixed(1)+' s',318,40,20);if(s.run)txt(g,soluble?Math.round(s.p*100)+'%':'0%',318,62,14,'#565f82')
  out(!s.run?'Choose a substance and some helpers, then drop it in.':s.end?(soluble?`✅ It dissolved! You cannot see it, but it is spread evenly in the water.`:`❌ ${name} did not dissolve. It is a mixture, but not a solution.`):'Watch the particles…')},
 note(s,name,r){s.log.unshift([name+(s.stir?' 🥄':'')+(s.hot?' 🔥':'')+(s.fine?' 🔨':''),r]);s.log=s.log.slice(0,4);controls()}
},
/* ------------------------------------------------ separating */
separate:{icon:'🧻',en:'Separation lab',ar:'مختبر الفصل',t:'mix',
 ask:['Sand, salt and water are mixed. What should Sara do first?',['Filter it','Boil it','Pick it with her hand'],0],
 missions:[['Separate the nuts from the raisins','افصل المكسرات عن الزبيب'],['Take the pulp out of orange juice','أخرج اللبّ من عصير البرتقال'],['Try to filter salt water. What happens?','حاول ترشيح الماء المالح. ماذا يحدث؟'],['Get Sara’s sand AND salt back','استعد الرمل والملح لسارة']],
 learn:['Pick out big pieces by hand. Use a filter for solids that did not dissolve. Evaporate the water to get a dissolved solid back.','القطع الكبيرة تُلتقط باليد، والصلب غير الذائب يُفصل بالترشيح، والمادة الذائبة نستعيدها بتبخير الماء.'],
 mixes:{nuts:['🥜 Nuts + raisins',['nut','raisin']],juice:['🍊 Fresh orange juice',['pulp','juice']],salt:['🧂 Salt water',['salt','water']],sara:['🏖️ Sara’s mix: sand + salt + water',['sand','salt','water']]},
 init:()=>({mix:'nuts',inside:['nut','raisin'],saved:[],anim:null,msg:'Choose a mixture, then choose a tool.'}),
 html(s){return chips('Mixture',Object.entries(this.mixes).map(([k,v])=>[k,v[0]]),s.mix,'labMix')+`<div class="chips tools3">${btn('✋ Pick by hand',"labTool('pick')")}${btn('🧻 Filter',"labTool('filter')")}${btn('🔥 Evaporate',"labTool('heat')")}</div>${btn('↺ Mix it again',`labMix('${s.mix}')`,'small')}`},
 look:{nut:'#c98a4b',raisin:'#5b3550',pulp:'#ff8c1a',sand:'#c79a4b',salt:'#ffffff'},
 names:{nut:'nuts',raisin:'raisins',pulp:'pulp',sand:'sand',salt:'salt',juice:'clear juice',water:'water'},
 tool(s,tool){
  if(s.anim)return
  const has=x=>s.inside.includes(x),liquid=has('water')||has('juice'),only=s.inside.length<2
  let take=[],lose=[],msg,done=null
  if(only)msg='Nothing is left to separate here. Mix it again to retry.'
  else if(tool==='pick'){if(has('nut')){take=['nut'];msg='✅ Easy! Each piece is big enough to pick out.';done=0}else msg=has('pulp')||has('sand')&&liquid?'❌ The pieces are too small and wet to pick by hand.':'❌ You cannot pick out dissolved salt. You cannot even see it!'}
  else if(tool==='filter'){
   if(!liquid)msg='❌ A filter needs a liquid. Everything stays on top of the paper.'
   else if(has('sand')||has('pulp')){take=[has('sand')?'sand':'pulp'];msg=has('sand')?'✅ The sand stays on the paper. Salt and water go through. Now, how will you get the salt?':'✅ The pulp stays on the paper. Clear juice goes through.';if(has('pulp'))done=1}
   else{msg='❌ Nothing stays on the paper! The dissolved salt goes through with the water.';done=2}
  }else{
   if(!liquid)msg='❌ There is no water to evaporate.'
   else if(has('juice'))msg='❌ The water would leave, but pulp and sugar would stay stuck together. Try another tool.'
   else if(has('sand')){lose=['water'];msg='⚠️ The water left, but sand and salt are still mixed. Mix again and filter first.'}
   else{lose=['water'];msg='✅ The water left as vapor. The salt is left behind!';if(s.mix==='sara'&&s.saved.includes('sand'))done=3}
  }
  s.anim={tool,p:0,take,lose,msg,done,fail:!take.length&&!lose.length&&tool!=='filter'};s.msg='…'
 },
 pile(g,kind,x,y,n=12,spread=42){for(let i=0;i<n;i++){const a=i*2.4,r=Math.sqrt(i/n)*spread;dot(g,x+Math.cos(a)*r,y+Math.sin(a)*r*.35-(kind==='nut'||kind==='raisin'?2:0),kind==='nut'?7:kind==='raisin'?6:kind==='pulp'?4:3,this.look[kind]);if(kind==='salt'){g.strokeStyle='#9aa7c4';g.lineWidth=.8;g.stroke()}}},
 draw(g,s,dt,t){
  box(g,0,0,W0,H0,0,'#eef4ff')
  const a=s.anim;if(a){a.p+=dt/(a.fail?.5:2);if(a.p>=1){s.inside=s.inside.filter(x=>!a.take.includes(x)&&!a.lose.includes(x));s.saved.push(...a.take);s.msg=a.msg;a.msg.startsWith('✅')?sfx.ok():sfx.no();if(a.done!=null)mission(a.done);s.anim=null}}
  const p=a?clamp(a.p,0,1):0,wet=s.inside.includes('water')||s.inside.includes('juice'),filt=a?.tool==='filter'&&wet,heat=a?.tool==='heat'&&wet
  let level=wet?.72:0;if(heat&&a.lose.length)level*=1-p
  const col=s.inside.includes('juice')?'#ffc46b':'#bfe0ff'
  if(filt){                                                       // pour through a funnel into a second glass
   g.save();g.translate(110,70);g.rotate(.55);glass(g,-55,-46,110,96,level*(1-p),col);g.restore()
   g.strokeStyle='#8fa3c8';g.lineWidth=4;g.beginPath();g.moveTo(170,96);g.lineTo(205,140);g.lineTo(205,160);g.moveTo(262,96);g.lineTo(227,140);g.lineTo(227,160);g.stroke()
   g.fillStyle='#fffdf2';g.beginPath();g.moveTo(178,98);g.lineTo(254,98);g.lineTo(216,142);g.fill();g.strokeStyle='#d8cfae';g.lineWidth=2;g.stroke()
   if(a.take.length){g.save();g.beginPath();g.moveTo(178,98);g.lineTo(254,98);g.lineTo(216,142);g.clip();this.pile(g,a.take[0],216,128,Math.ceil(p*26),30);g.restore()}
   g.strokeStyle=col;g.lineWidth=5;g.beginPath();g.moveTo(168,62);g.quadraticCurveTo(200,70,212,112);g.stroke();for(let i=0;i<3;i++)dot(g,216,166+((t*70+i*16)%48),3,col)
   glass(g,166,166,100,80,.7*p,col)
  }else{
   if(heat){flame(g,160,256,t,1.1);flame(g,186,256,t+1,1.1);if(a.lose.length)for(let i=0;i<14;i++){const y=(t*34+i*19)%120;dot(g,130+(i*37%90)+Math.sin(t*2+i)*6,150-y,5-(y/40),'#a9c6ee88')}}
   glass(g,112,86,120,140,level,col)
   const solids=s.inside.filter(x=>this.look[x]&&!(x==='salt'&&wet&&!(heat&&p>.85)))
   solids.forEach((x,i)=>{if(a?.tool==='pick'&&a.take.includes(x))return this.pile(g,x,lerp(172,310,p),lerp(206,190,p)-Math.sin(p*Math.PI)*120,12,30)
    if(x==='pulp'){for(let k=0;k<22;k++)dot(g,124+(k*53%96),138+(k*37%76)+Math.sin(t+k)*3,4,this.look.pulp);return}
    this.pile(g,x,172+(i?6:-4),206-i*8,x==='nut'||x==='raisin'?12:34,44)})
   if(s.inside.includes('salt')&&wet)for(let k=0;k<26;k++)dot(g,122+(k*47%100),132+(k*31%84)+Math.sin(t*1.4+k)*3,1.4,'#fff')
  }
  s.saved.forEach((x,i)=>{box(g,282,40+i*62,70,48,10,'#fff');this.pile(g,x,317,64+i*62,16,22);txt(g,this.names[x],317,102+i*62,12)})
  out(s.msg)
 }
},
/* ------------------------------------------------ chemical or physical */
react:{icon:'🧪',en:'Change detective',ar:'محقق التغيرات',t:'chem',
 ask:['What proves that a change is chemical?',['A new substance forms','The shape changes','It gets smaller'],0],
 missions:[['Judge 3 chemical changes correctly','احكم على ٣ تغيرات كيميائية'],['Judge 3 physical changes correctly','احكم على ٣ تغيرات فيزيائية'],['Find all 5 clues: 🔥 🎨 👃 🫧 🧀','اكتشف الدلائل الخمسة']],
 learn:['If particles rearrange into a new substance, the change is chemical. If it is still the same substance, the change is physical.','إذا ترتبت الجسيمات وتكوّنت مادة جديدة فالتغير كيميائي، وإذا بقيت المادة نفسها فهو فيزيائي.'],
 clue:{heat:'🔥 heat or light',color:'🎨 new color',smell:'👃 new smell',bubbles:'🫧 gas bubbles',solid:'🧀 new solid'},
 tests:{cheese:['🥛🍋','🧀','Lemon + milk','Drops of lemon fall in. White lumps appear in the milk.',['solid'],1],cake:['🥣','🎂','Bake a cake','The batter turns golden. The kitchen smells wonderful!',['color','smell'],1],rust:['🔩','🟤','Nail + air','Weeks go by. Orange-brown rust covers the nail.',['color'],1],penny:['🪙','🟢','Old penny','Years go by. The copper coin becomes green.',['color'],1],fire:['🪵','🔥','Burn wood','It glows and feels hot. It smells of smoke and turns black.',['heat','smell','color'],1],fizz:['🥄🧴','🫧','Baking soda + vinegar','Fizz! Gas bubbles rush to the top.',['bubbles'],1],
  ice:['🧊','💧','Melt ice','The ice becomes liquid. It is still water.',[],0],glassy:['🥛','🧩','Break a glass','Many sharp pieces. Each piece is still glass.',[],0],paper:['📄','✂️','Cut paper','Small pieces. Each one is still paper.',[],0],band:['➰','〰️','Stretch a rubber band','It gets longer. It is still rubber.',[],0]},
 init:()=>({test:'cheese',p:0,run:false,done:false,right:{},found:{},pairs:null}),
 html(s){const T=this.tests[s.test];return chips('Experiment',Object.entries(this.tests).map(([k,v])=>[k,v[0]+' '+v[2]+(s.right[k]?' ✓':'')]),s.test,'labTest')+(s.done?`<p><b>Chemical or physical?</b></p><div class="chips">${btn('🧪 Chemical · كيميائي','labJudge(1)')}${btn('✂️ Physical · فيزيائي','labJudge(0)')}</div>`:btn('▶ Run the experiment','labRun()','primary wide'))},
 draw(g,s,dt,t){
  const T=this.tests[s.test],chem=T[5]
  if(s.run&&s.p<1){s.p=Math.min(1,s.p+dt/3);if(s.p>=1){s.done=true;for(const c of T[4])s.found[c]=1;if(Object.keys(s.found).length===5)mission(2);controls();sfx.tap()}}
  const p=s.p;box(g,0,0,W0,H0,0,'#f3eefe')
  g.globalAlpha=1-clamp(p*1.6-.4,0,1);txt(g,T[0],88,128,T[0].length>3?46:62);g.globalAlpha=clamp(p*1.6-.6,0,1);txt(g,T[1],88+(s.run&&p<1?Math.sin(t*30)*2:0),128,66);g.globalAlpha=1
  if(s.run&&p>.3&&T[4].includes('bubbles'))for(let i=0;i<16;i++)dot(g,50+(i*29%80),150-((t*60+i*17)%110),4+i%4,'#9fd4ffaa')
  if(s.run&&p>.3&&T[4].includes('smell'))for(let i=0;i<3;i++){g.strokeStyle='#b89ae6';g.lineWidth=3;g.beginPath();for(let y=0;y<46;y+=4)g.lineTo(62+i*26+Math.sin(y/8+t*4)*5,62-y*.9);g.stroke()}
  if(p>.3&&T[4].includes('heat'))flame(g,88,178,t,1.4)
  box(g,176,26,172,168,16,'#fff');txt(g,'🔍 Zoom in: particles',262,48,13,'#5a40be')
  // chemical: partners swap (AB + CD → AD + CB); physical: the same pairs only move
  const k=clamp(p*1.5-.25,0,1),e=k*k*(3-2*k),j=i=>Math.sin(t*5+i*1.7)*(1.2+p*(s.test==='ice'?3:1))
  const P=[[204,92,'#ef5350'],[228,92,'#42a5f5'],[294,92,'#ffb300'],[318,92,'#66bb6a'],[204,152,'#ef5350'],[228,152,'#42a5f5'],[294,152,'#ffb300'],[318,152,'#66bb6a']]
  P.forEach(([x,y,c],i)=>{let X=x,Y=y;if(chem){if(i%4===1)[X,Y]=[lerp(x,318,e),y-Math.sin(e*Math.PI)*22];if(i%4===3)[X,Y]=[lerp(x,228,e),y+Math.sin(e*Math.PI)*22]}else{X+=(x<262?-1:1)*e*4;Y+=(i>3?1:-1)*e*8}dot(g,X+j(i),Y+j(i+3),12,c)})
  txt(g,chem?(p>=1?'New partners = new substance':''):(p>=1?'Same pairs = same substance':''),262,186,11)
  txt(g,T[2],88,204,15);const found=p>=1?T[4].map(c=>this.clue[c]).join('   '):'';txt(g,found||(p>=1?'No clue of a new substance':''),180,238,14,'#5a40be')
  if(!s.said)out(s.run?(p>=1?T[3]:'Look carefully…'):'Predict first. Then press Run and watch for clues.')
 }
},
/* ------------------------------------------------ conservation of mass */
mass:{icon:'⚖️',en:'Mass balance lab',ar:'مختبر الميزان',t:'mass',
 ask:['A reaction happens in a closed jar. What does the scale show after it?',['Less','The same','More'],1],
 missions:[['Use 4 iron and 6 oxygen. Make 22 g of rust','استخدم ٤ حديد و٦ أكسجين واصنع ٢٢ جم من الصدأ'],['Do the fizzy reaction with the lid closed','أجرِ التفاعل والغطاء مغلق'],['Do it with the lid open. Where did 5 g go?','أجره والغطاء مفتوح. أين ذهبت ٥ جم؟']],
 learn:['Mass is never lost or made. If the scale shows less, some gas has escaped. Count the gas and the total is the same.','الكتلة لا تُفقد ولا تُخلق. إذا نقص الميزان فقد هرب غاز، وعند حسابه يعود المجموع كما كان.'],
 init:()=>({tab:'rust',fe:2,ox:3,p:0,run:false,lid:true}),
 html(s){return chips('Experiment',[['rust','🔩 Build rust'],['fizz','🫧 Fizzy jar']],s.tab,'labMass')+(s.tab==='rust'?`<div class="step2"><span>🟠 Iron (4 g each)</span>${btn('−',"labAtom('fe',-1)")}<b>${s.fe}</b>${btn('+',"labAtom('fe',1)")}</div><div class="step2"><span>🔴 Oxygen (1 g each)</span>${btn('−',"labAtom('ox',-1)")}<b>${s.ox}</b>${btn('+',"labAtom('ox',1)")}</div>`:`<div class="chips">${btn('🔒 Lid closed','labLid(true)',s.lid?'on':'')}${btn('🔓 Lid open','labLid(false)',s.lid?'':'on')}</div>`)+btn(s.run?'↺ Again':s.tab==='rust'?'⚡ React!':'⬇️ Mix baking soda and vinegar','labReact()','primary wide')},
 scale(g,x,val){box(g,x-70,214,140,38,8,'#3c4a72');box(g,x-82,206,164,10,5,'#8fa3c8');box(g,x-42,221,84,24,5,'#c9f5dd');txt(g,val+' g',x,239,17,'#0d4a33')},
 draw(g,s,dt,t){
  box(g,0,0,W0,H0,0,'#fff6ea')
  if(s.run&&s.p<1){s.p=Math.min(1,s.p+dt/(s.tab==='rust'?1.6:3.4));if(s.p>=1){sfx.ok();if(s.tab==='rust'){if(s.fe===4&&s.ox===6)mission(0)}else mission(s.lid?1:2)}}
  const p=s.p,e=p*p*(3-2*p)
  if(s.tab==='rust'){
   const A=s.fe*4,B=s.ox,use=Math.min(Math.floor(s.fe/2),Math.floor(s.ox/3))         // 2 iron : 3 oxygen, as in the book's picture (4 : 6)
   for(let i=0;i<s.fe;i++){const grp=i<use*2,x0=46+(i%4)*30,y0=60+Math.floor(i/4)*32,x1=70+Math.floor(i/2)*62+(i%2)*28,y1=150;dot(g,grp?lerp(x0,x1,e):x0,grp?lerp(y0,y1,e):y0,14,'#f5a02c')}
   for(let i=0;i<s.ox;i++){const grp=i<use*3,x0=220+(i%4)*26,y0=56+Math.floor(i/4)*26,c=Math.floor(i/3),k=i%3,x1=70+c*62+[-4,14,32][k],y1=[166,134,166][k];dot(g,grp?lerp(x0,x1,e):x0,grp?lerp(y0,y1,e):y0,8,'#d6303f')}
   if(!s.run){txt(g,'iron '+A+' g',90,30,15);txt(g,'+',180,34,22);txt(g,'oxygen '+B+' g',262,30,15)}else if(p>=1){txt(g,use?'rust':'no rust: needs at least 2 iron + 3 oxygen',180,120,15,'#9a4a12');if(use&&(s.fe>use*2||s.ox>use*3))txt(g,'(left over)',290,110,12,'#565f82')}
   this.scale(g,180,A+B);out(s.run&&p>=1?`Before: ${A} + ${B} = <b>${A+B} g</b>. After: <b>${A+B} g</b>. Same particles, same mass!`:`Iron ${s.fe} × 4 = ${A} g. Oxygen ${s.ox} × 1 = ${B} g. Together <b>${A+B} g</b>.`)
  }else{
   const gas=s.run?5*p:0,val=s.lid?110:110-gas
   glass(g,120,90,120,112,.5,p>0?'#d9eefb':'#e6f2fb');if(s.lid){box(g,112,80,136,12,5,'#e0634a')}
   if(!s.run){box(g,160,44,40,26,6,'#fff');txt(g,'soda',180,62,11)}
   if(s.run){for(let i=0;i<20;i++)if(i/20<p*1.4){const q=(t*.5+i*.137)%1;dot(g,132+(i*41%96),s.lid?lerp(196,98,q):lerp(196,8,q),4+i%3,s.lid||q<.6?'#8cc4efaa':'#8cc4ef66')}}
   if(!s.lid&&p>=1)txt(g,'5 g of gas ↗',300,60,14,'#3a6fa8')
   this.scale(g,180,val.toFixed(p>0&&p<1&&!s.lid?1:0))
   out(!s.run?'Vinegar 100 g + baking soda 10 g = <b>110 g</b>':p<1?'Fizzing…':s.lid?'Lid closed: still <b>110 g</b>. The gas is trapped inside.':'Lid open: <b>105 g</b>. 5 g of gas went into the air. 105 + 5 = <b>110 g</b>.')
  }
 }
},
/* ------------------------------------------------ atmosphere */
sky:{icon:'🌤️',en:'Sky control room',ar:'غرفة التحكم بالغلاف الجوي',t:'air',
 ask:['What would Earth be like with NO greenhouse gases?',['Much colder','Much hotter','The same'],0],
 missions:[['Take away all greenhouse gases','أزل كل غازات الدفيئة'],['Keep Earth between 13 and 17 °C','حافظ على الحرارة بين ١٣ و١٧'],['Make Earth too hot (over 24 °C)','اجعل الأرض حارة جدًا'],['Erupt the volcano and watch it cool','فجّر البركان وراقب البرودة']],
 learn:['The atmosphere lets visible light in, blocks most UV and traps some heat. Too few greenhouse gases: too cold. Too many: too hot. Volcano dust blocks sunlight and cools Earth.','الغلاف الجوي يمرّر الضوء المرئي ويمنع معظم الأشعة فوق البنفسجية ويحبس بعض الحرارة. قلة غازات الدفيئة تبرّد الأرض وكثرتها تسخنها، وغبار البراكين يحجب الشمس فيبرّدها.'],
 init:()=>({gas:35,dust:0,T:11,ok:0,shot:0,before:0}),
 html(s){return slider('gas','🏭 Greenhouse gases',0,100,s.gas)+`<div class="chips">${btn('🌋 Erupt the volcano','labErupt()')}</div>`},
 draw(g,s,dt,t){
  const goal=-18+33*(s.gas/50)**.6-s.dust*9;s.T=lerp(s.T,goal,clamp(dt*1.6,0,1));s.dust=Math.max(0,s.dust-dt*.035)
  const T=s.T;if(s.gas===0&&T<-14)mission(0);if(T>=13&&T<=17&&s.dust<.05)s.ok+=dt;else s.ok=0;if(s.ok>2)mission(1);if(T>24)mission(2);if(s.before&&T<s.before-4)mission(3)
  const sky=g.createLinearGradient(0,0,0,210);sky.addColorStop(0,'#10194a');sky.addColorStop(.45,s.dust>.3?'#6b6f86':'#4f8fe0');sky.addColorStop(1,s.dust>.3?'#a5a3a6':'#bfe3ff');g.fillStyle=sky;g.fillRect(0,0,W0,H0)
  dot(g,34,30,24,'#ffd54a');for(let i=0;i<10;i++){const a=i*TAU/10+t*.3;g.strokeStyle='#ffd54a';g.lineWidth=3;g.beginPath();g.moveTo(34+Math.cos(a)*29,30+Math.sin(a)*29);g.lineTo(34+Math.cos(a)*36,30+Math.sin(a)*36);g.stroke()}
  g.fillStyle=T<-5?'#e8f3ff':T>24?'#cf9a55':'#5cae5a';g.beginPath();g.ellipse(180,262,240,58,0,0,TAU);g.fill()
  txt(g,T<-5?'🧊  ⛄  🧊':T>24?'🌵  🥵  🌵':'🌳  😊  🌻',150,240,24);txt(g,'🌋',300,226,34)
  g.setLineDash([6,6]);g.strokeStyle='#ffffff99';g.lineWidth=2;g.beginPath();g.moveTo(0,84);g.lineTo(360,84);g.stroke();g.setLineDash([])
  const ray=(x0,y0,x1,y1,c,i,n)=>{for(let k=0;k<n;k++){const q=(t*.45+k/n+i*.13)%1,x=lerp(x0,x1,q),y=lerp(y0,y1,q);g.strokeStyle=c;g.lineWidth=3.5;g.beginPath();g.moveTo(x,y);g.lineTo(x+(x1-x0)*.05,y+(y1-y0)*.05);g.stroke()}}
  const sun=Math.round(5*(1-s.dust*.6));ray(58,44,150,206,'#ffe066',0,sun);ray(62,40,200,204,'#ffe066',1,sun);ray(62,30,210,82,'#c77dff',2,5);txt(g,'UV blocked',252,78,12,'#f0d9ff')
  ray(210,206,232,0,'#ff6b5e',3,Math.max(1,Math.round(6*(1-s.gas/130))));const back=Math.round(s.gas/16);if(back){ray(240,204,262,96,'#ff6b5e',4,back);ray(262,96,284,200,'#ff6b5e',5,back)}
  for(let i=0;i<s.gas*.45;i++)dot(g,(i*67+t*6)%360,92+(i*41%62),2.6,'#ffffffbb')
  if(s.dust>.02)for(let i=0;i<s.dust*60;i++)dot(g,(300+i*47+t*12)%360,62+(i*23%74),5+i%5,'#4a454d66')
  if(s.shot>0){s.shot-=dt;for(let i=0;i<14;i++)dot(g,300+Math.sin(i*2+t*9)*12,196-(t*150+i*13)%120,7,'#5c5358aa')}
  box(g,284,10,66,40,12,'#fff');txt(g,Math.round(T)+' °C',317,36,17,T<-5?'#2b6fc4':T>24?'#c43a1f':'#1b7a45')
  out((T<-5?'🥶 Too cold! Heat escapes to space.':T>24?'🥵 Too hot! Too much heat is trapped.':T>=13&&T<=17?'😊 Just right for life.':T<13?'🧥 A bit cold.':'😓 Getting too warm.')+(s.dust>.15?' Dust is blocking sunlight.':'')+' <small>🟡 light in · 🔴 heat · 🟣 UV</small>')
 }
},
/* ------------------------------------------------ water cycle */
cycle:{icon:'🌧️',en:'Water cycle machine',ar:'آلة دورة الماء',t:'water',
 ask:['What happens if you turn the Sun off?',['The water cycle stops','It rains more','Nothing changes'],0],
 missions:[['Turn the Sun off. Does water still rise?','أطفئ الشمس. هل ما زال الماء يصعد؟'],['Make it rain','اصنع مطرًا'],['Make it snow','اصنع ثلجًا'],['Send 5 drops into the groundwater','أوصل ٥ قطرات إلى المياه الجوفية']],
 learn:['The Sun gives the energy. Water evaporates, cools and condenses into clouds, falls as precipitation, then flows back as runoff or groundwater.','الشمس تعطي الطاقة: يتبخر الماء ثم يبرد ويتكاثف سحبًا ثم يهطل ويعود جريانًا سطحيًا أو مياهًا جوفية.'],
 init:()=>({sun:6,air:12,cloud:4,bits:[],off:0,under:0,names:true,emit:0,rain:false}),
 html(s){return slider('sun','☀️ Heat from the Sun',0,10,s.sun)+slider('air','🌡️ Air temperature',-10,25,s.air)+`<div class="chips">${btn('🏷️ Names',"labTog('names')",s.names?'on':'')}</div>`},
 hill:x=>x<150?0:x<270?(x-150)*.62:74-(x-270)*.1,
 draw(g,s,dt,t){
  const kind=s.air<=0?'snow':s.air<=3?'sleet':'rain',gy=x=>200-this.hill(x)
  g.fillStyle=s.sun?`hsl(${208},${40+s.sun*4}%,${70+s.sun*1.6}%)`:'#44507e';g.fillRect(0,0,W0,H0)
  dot(g,36,34,12+s.sun*1.3,s.sun?'#ffd54a':'#8b91ad')
  if(s.sun===0){if(!s.bits.some(b=>b.k==='up'))s.off+=dt;if(s.off>1.2)mission(0)}else s.off=0
  s.emit+=dt*s.sun*.9;while(s.emit>1){s.emit--;if(s.bits.length<140)s.bits.push({k:'up',x:12+Math.random()*120,y:198,w:Math.random()*9})}
  if(s.cloud>12)s.rain=true;if(s.cloud<2)s.rain=false
  if(s.rain&&Math.random()<dt*9){s.cloud--;s.bits.push({k:'fall',x:185+Math.random()*150,y:66,w:Math.random()*9});mission(kind==='snow'?2:1)}
  g.fillStyle='#2f7fd0';g.fillRect(0,196,154,64);g.fillStyle='#6fb56a';g.beginPath();g.moveTo(146,260);g.lineTo(150,200);for(let x=150;x<=360;x+=10)g.lineTo(x,gy(x));g.lineTo(360,260);g.fill()
  if(s.air<=0){g.strokeStyle='#fff';g.lineWidth=6;g.beginPath();for(let x=210;x<=360;x+=10)g.lineTo(x,gy(x)+2);g.stroke()}
  g.fillStyle='#8a6a45';g.beginPath();g.moveTo(150,236);g.lineTo(360,214);g.lineTo(360,260);g.lineTo(150,260);g.fill();g.fillStyle='#3a8fd9aa';g.beginPath();g.moveTo(150,246);g.lineTo(360,238);g.lineTo(360,254);g.lineTo(150,256);g.fill()
  for(const b of s.bits){
   if(b.k==='up'){b.y-=dt*(34+s.sun*3);b.x+=dt*(14+Math.sin(t+b.w)*8);if(b.y<70){b.x+=dt*80}if(b.y<56){s.cloud++;b.k='x'}dot(g,b.x+Math.sin(t*3+b.w)*3,b.y,3.4,'#ffffffcc')}
   else if(b.k==='fall'){b.y+=dt*(kind==='snow'?42:110);if(kind==='snow'){b.x+=Math.sin(t*3+b.w)*.5;txt(g,'❄',b.x,b.y,12,'#fff')}else if(kind==='sleet')dot(g,b.x,b.y,2.8,'#d4ecff');else{g.strokeStyle='#2468c9';g.lineWidth=2.6;g.beginPath();g.moveTo(b.x,b.y-7);g.lineTo(b.x,b.y);g.stroke()}
    if(b.y>=gy(b.x))b.k=s.air<=0?'x':Math.random()<.3?'soak':'run'}
   else if(b.k==='run'){b.x-=dt*46;b.y=gy(b.x)-2;dot(g,b.x,b.y,3,'#2468c9');if(b.x<152)b.k='x'}
   else if(b.k==='soak'){if(b.y<246){b.y+=dt*26;if(b.y>=246){s.under++;if(s.under>=5)mission(3)}}else b.x-=dt*14;dot(g,b.x,b.y,2.8,'#9fd0ff');if(b.x<150)b.k='x'}
  }
  s.bits=s.bits.filter(b=>b.k!=='x')
  const c=clamp(s.cloud/12,.15,1.2),shade=s.cloud>10||s.rain?'#9aa6bd':'#ffffff';for(const [x,y,r] of [[-44,4,18],[-18,-8,26],[16,-6,24],[44,4,18],[0,8,24]])dot(g,258+x*(.7+c*.5),46+y,r*(.55+c*.45),shade)
  if(s.names){const N=(w,x,y)=>{box(g,x-w.length*3.5-6,y-12,w.length*7+12,17,8,'#182052cc');txt(g,w,x,y+1,11,'#fff')};if(s.sun)N('evaporation',62,140);N('condensation',258,16);if(s.rain)N('precipitation',300,98);if(s.air>0)N('runoff',188,186);N('groundwater',268,250)}
  out(`${s.rain?{rain:'🌧️ It is raining.',sleet:'🌨️ Sleet is falling.',snow:'❄️ It is snowing.'}[kind]:s.sun?'☁️ The cloud is growing…':'🌑 No heat, no evaporation. The cycle slows and stops.'} Air: <b>${s.air} °C</b> · Groundwater drops: <b>${s.under}</b>`)
 }
}
}
/* button actions */
function labTog(k){L.st[k]=!L.st[k];sfx.tap();if(L.id==='dissolve'&&L.st.run&&k==='fine')L.st.run=false;controls()}
function labDissolve(sub){const s=L.st;if(sub)s.sub=sub;s.run=false;s.end=false;s.bits=[];sfx.tap();controls()}
function labDrop(){LABS.dissolve.drop(L.st);sfx.jump();controls()}
function labMix(m){const M=LABS.separate.mixes[m];Object.assign(L.st,{mix:m,inside:[...M[1]],saved:[],anim:null,msg:'Which tool will work?'});sfx.tap();controls()}
function labTool(k){LABS.separate.tool(L.st,k);sfx.tap()}
function labTest(k){Object.assign(L.st,{test:k,p:0,run:false,done:false,said:false});sfx.tap();controls()}
function labRun(){L.st.run=true;L.st.p=0;L.st.said=false;sfx.jump();controls()}
function labJudge(v){
 const s=L.st,T=LABS.react.tests[s.test],ok=v===T[5];s.said=true
 if(ok)s.right[s.test]=1
 out(ok?`✅ Yes, ${T[5]?'chemical':'physical'}! ${T[5]?'A new substance formed.':'It is still the same substance.'}`:`🤔 Look again at the particles. ${T[5]?'They have new partners, so a new substance formed.':'The pairs are the same, so it is the same substance.'}`)
 ok?sfx.ok():sfx.no();const n=c=>Object.keys(s.right).filter(k=>LABS.react.tests[k][5]===c).length
 if(n(1)>=3)mission(0);if(n(0)>=3)mission(1);if(ok){s.done=false;const y=s.test;controls()}
}
function labMass(tab){Object.assign(L.st,{tab,p:0,run:false});sfx.tap();controls()}
function labAtom(k,d){const s=L.st;if(s.run){s.run=false;s.p=0}s[k]=clamp(s[k]+d,0,k==='fe'?8:12);sfx.tap();controls()}
function labLid(v){Object.assign(L.st,{lid:v,run:false,p:0});sfx.tap();controls()}
function labReact(){const s=L.st;s.p=0;s.run=!s.run;s.run?sfx.jump():sfx.tap();controls()}
function labErupt(){const s=L.st;s.before=s.T;s.dust=1;s.shot=1.6;tone([90,70,60],.2,'sawtooth')}
function stopLab(){if(L){cancelAnimationFrame(L.raf);L=null}}
function runLab(id){
 stopLab();const c=$('#lab'),g=c.getContext('2d'),k=Math.min(3,window.devicePixelRatio||1)*Math.max(1,c.clientWidth/W0);c.width=W0*k;c.height=H0*k
 L={id,st:LABS[id].init(),last:0,raf:0};const me=L;controls()
 const frame=t=>{if(L!==me||!c.isConnected)return;const dt=me.last?Math.min(.05,(t-me.last)/1000):0;me.last=t;tick(me,g,k,dt,t/1000);me.raf=requestAnimationFrame(frame)}
 me.raf=requestAnimationFrame(frame)
}
function tick(me,g,k,dt,t){g.setTransform(k,0,0,k,0,0);g.globalAlpha=1;LABS[me.id].draw(g,me.st,dt,t)}
