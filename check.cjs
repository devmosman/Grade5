const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const nodes={}, storage=new Map()
const el=s=>nodes[s]??={innerHTML:'',scrollIntoView(){}}
const env={document:{querySelector:el,querySelectorAll:()=>[]},window:{addEventListener(){}},navigator:{},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},scrollTo(){},clearInterval(){},setInterval(){},assert,console}
const run=s=>vm.runInNewContext(s,env)
for(let name of ['data','lessons','math','app'])run(fs.readFileSync(name+'.js','utf8'))
run(`
assert.equal(BANK.length,154)
assert.equal(new Set(BANK.map(q=>q.id)).size,154)
assert.equal(lessons.length,18)
for(const q of BANK){
 assert.equal(q.options.length,4)
 assert.equal(solve(q).steps.length,3)
 if(q.id==='3.1-6')assert.equal(q.options[q.answer],'27 × 1,000 > 270 × 10')
 else assert.equal(solve(q).value,parseFloat(q.options[q.answer].replaceAll(',','')),q.id)
}
for(let l of lessons)for(let i=0;i<100;i++){
 let q=extra(l.slice(0,3))
 assert.equal(new Set(q.options).size,4)
 assert(Number.isFinite(solve(q).value))
}
learn();report();sources();arcade();boss();examMenu();memory()
for(let m of ['Exam',...games.slice(0,9),'Extra practice','Mini exam']){
 start(m,4)
 let n=list.length
 assert(n>0)
 if(m==='Exam')assert.equal(n,154)
 for(let j=0;j<n;j++){
  if(m==='Math Puzzle'){for(let i=0;i<3;i++)pick({prepend(){}},i)}
  else answer(current().answer)
  if(exam())assert(!$('#feedback').innerHTML.includes('article'))
  next()
 }
 assert.equal(score(),n,m)
}
filter='3.1';start('Practice')
for(let i=0;i<8;i++){answer((current().answer+1)%4);next()}
start('Mistakes');assert.equal(list.length,8)
`)
for(const f of run(fs.readFileSync('sw.js','utf8').split('self.addEventListener')[0]+';files'))assert(fs.existsSync(f))
console.log('PASS: 154 questions, 1800 bonus cases, round logic, mistakes and offline asset list')
