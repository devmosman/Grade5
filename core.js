'use strict'
/* Shared by every subject page: storage, settings, sounds, voice, dates and the review calendar. */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}
let warned=false
/* returns false, and says so once, when the browser refuses to save */
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{if(!warned&&$('#toasts')){warned=true;toast('<b>⚠️ Progress is not being saved</b><br><span dir="rtl">الجهاز لا يحفظ التقدم. أفرغ بعض المساحة أو أغلق وضع التصفح الخاص.</span>')}return false}}
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{}
/* settings and rewards that belong to the child, not to a subject */
const freshState=()=>({sound:true,arabic:true,ship:0,streak:0,daily:'',badges:[],best:{},certs:{},names:['',''],kid:'',flip:true})
let S=Object.assign(freshState(),obj(read('orbit-state',{})))
if(!Array.isArray(S.badges))S.badges=[]
S.best=obj(S.best);S.certs=obj(S.certs)
if(!Array.isArray(S.names))S.names=['','']
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const rand=(a,b)=>a+Math.floor(Math.random()*(b-a+1))
const btn=(t,f,c='')=>`<button class="${c}" onclick="${f}">${t}</button>`
const arab=(t,tag='p')=>S.arabic?`<${tag} dir="rtl" class="ar">${t}</${tag}>`:''
const meter=(n,m)=>`<div class="bar"><i style="width:${m?n/m*100:0}%"></i></div>`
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
function speak(t,lang='en-US',rate=.85){
 if(!window.speechSynthesis)return toast('Voice is not available on this device')
 speechSynthesis.cancel()
 const u=new SpeechSynthesisUtterance(t.replace(/<[^>]+>/g,' ').replaceAll('×',lang==='ar-SA'?' في ':' times ').replaceAll('÷',lang==='ar-SA'?' على ':' divided by ').replaceAll('≈',' is about ').replaceAll('→',' then ').replace(/[✓“”]/g,'').replace(/\.{3,}/g,' blank ').replaceAll('²',' squared ').replaceAll('³',' cubed '))
 u.lang=lang;u.rate=rate;speechSynthesis.speak(u)
}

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

/* a page restored from the back/forward cache may hold old progress */
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
/* ---------- subject switch ---------- */
const subjects=now=>`<div class="subjects" role="group" aria-label="Subject">${[['math','➗','Math','رياضيات','./index.html'],['science','🔬','Science','علوم','./science.html'],['english','🔤','English','إنجليزي','./english.html']].map(([id,i,en,a,url])=>`<a href="${url}" class="${id===now?'on':''}" ${id===now?'aria-current="page"':''}><i>${i}</i><b>${en}</b><small dir="rtl">${a}</small></a>`).join('')}</div>`
