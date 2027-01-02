/* Content and logic checks without a browser: node check.cjs */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const ctx=vm.createContext({document:{querySelector:()=>({})},assert,console})
for(const f of['data','lessons','math'])vm.runInContext(fs.readFileSync(f+'.js','utf8'),ctx)
const app=fs.readFileSync('core.js','utf8')+fs.readFileSync('app.js','utf8'),cut=(a,b)=>app.slice(app.indexOf(a),app.indexOf(b))
vm.runInContext(cut('const shuffle=','const btn=')+cut('const things=','/* ---------- question rounds'),ctx)
vm.runInContext(`
assert.equal(BANK.length,154);assert.equal(new Set(BANK.map(q=>q.id)).size,154);assert.equal(lessons.length,18)
assert.equal(rules.length,18);assert.equal(ar.length,18)
/* evaluate every plain "a op b = c" line that the child reads */
const sums=t=>{for(const part of t.replaceAll(',','').split(/<br>|<small>|<\\/small>|→|✓/)){const m=part.match(/^\\s*(?:Left: )?([\\d. ×÷+−]+)=\\s*([\\d.]+)\\s*(?:tenths)?\\s*$/);if(!m||!/[×÷+−]/.test(m[1]))continue
 const v=Function('return '+m[1].replaceAll('×','*').replaceAll('÷','/').replaceAll('−','-'))();assert(Math.abs(v-+m[2])<1e-9,part);n++}}
let n=0
for(const q of BANK){
 const s=solve(q);assert.equal(q.options.length,4);assert.equal(new Set(q.options).size,4);assert.equal(s.steps.length,3)
 if(q.id==='3.1-6')assert.equal(q.options[q.answer],'27 × 1,000 > 270 × 10')
 else assert.equal(s.value,num(q.options[q.answer]),q.id)
 s.steps.forEach(x=>{assert(x.en&&x.arabic&&x.math);sums(x.math)})
 q.options.forEach((o,j)=>{if(j!==q.answer)assert.equal(why(q,j).length,2)})
}
assert(n>250,'only '+n+' sums checked')
let made=0
for(const l of lessons)for(let i=0;i<400;i++){
 const q=extra(l.slice(0,3)),s=solve(q);assert.equal(new Set(q.options).size,4,q.q+q.options);assert(q.options.every(o=>num(o)>0&&!/e|NaN/.test(o)));assert.equal(num(q.options[q.answer]),s.value,q.q);assert.equal(s.steps.length,3);s.steps.forEach(x=>sums(x.math));made++
}
for(let i=0;i<300;i++){const q=extra('4.4',true);assert.equal(num(q.options[q.answer]),round(q.pair[0]*q.pair[1]))}
console.log('PASS: 154 questions,',n,'worked sums,',made,'generated questions')`,ctx)
const files=vm.runInNewContext(fs.readFileSync('sw.js','utf8').split('self.addEventListener')[0]+';files')
for(const f of files)assert(fs.existsSync(f),f)
