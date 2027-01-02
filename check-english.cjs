// Content check. Optional: node check-english.cjs final.txt campout.txt compares every text with the school PDFs (pdftotext -layout).
const vm=require('vm'),fs=require('fs'),path=require('path'),box={console};vm.createContext(box)
vm.runInContext(['eng-sheet.js','eng-data.js','eng-lessons.js'].map(f=>fs.readFileSync(path.join(__dirname,f),'utf8')).join('\n')+';Object.assign(globalThis,{SHEET,TOPICS,K,GL,ENG,SHEET_Q,LESSONS})',box)
const {SHEET,TOPICS,K,GL,ENG,SHEET_Q,LESSONS}=box,bad=[],ok=(c,m)=>c||bad.push(m),q1=t=>t.replace(/’/g,"'"),ar=/[\u0600-\u06ff]/
ok(ENG.length===172&&SHEET_Q.length===149,'count');ok(new Set(ENG.map(q=>q.id)).size===172,'ids')
for(const q of ENG){
 ok(TOPICS.some(t=>t.id===q.t)&&K[q.k]?.length===4,q.id+' topic/idea');ok(q.why?.length===2&&q.why[0].length>8&&ar.test(q.why[1]),q.id+' why');ok(!/undefined|NaN/.test(JSON.stringify(q)),q.id+' undefined')
 if(q.o)ok(Number.isInteger(q.a)&&q.o[q.a]!=null&&new Set(q.o).size===q.o.length,q.id+' options')
 if(q.clue)ok(q.q.includes(q.clue),q.id+' clue not in sentence');if(q.subject)ok(q.q.includes(q.subject),q.id+' subject')
 if(q.story!=null)ok(SHEET.stories[q.story].paras.some(p=>q1(p).includes(q1(q.proof))),q.id+' proof')
 if(q.kind==='letters'){let i=0;ok([...q.mask].map(c=>c==='_'?q.lost[i++]:c).join('').toLowerCase()===q.word.toLowerCase()&&i===q.lost.length,q.id+' letters');ok(q.q.includes(q.mask),q.id+' mask');ok(GL[q.word.toLowerCase()],q.id+' meaning')}
 if(q.kind==='order')ok(q.sent.length===4&&[...q.key].sort().join('')==='ABCD'&&q.o[q.a].replace(/–/g,'')===q.key,q.id+' order')
}
let screens=0
for(const t of TOPICS){const L=LESSONS[t.id];ok(L?.length>5,t.id+' lesson');screens+=L.length
 for(const s of L){ok(ar.test(s.ar||s.doneAr||''),t.id+' arabic');if(s.type==='sort')ok(s.items.every(i=>s.bins[i[1]])&&new Set(s.items.map(i=>i[1])).size===s.bins.length,t.id+' sort');if(s.type==='tap'){const w=s.text.split(' ').map(x=>x.replace(/[^A-Za-z'’_]/g,''));ok(s.hit.every(h=>w.filter(x=>x===h).length===1),t.id+' tap '+s.hit)}}}
if(process.argv[2]){const n=t=>q1(t).replace(/<br>|<\/?u>|[“”"]/g,' ').replace(/[^A-Za-z']+/g,'').toLowerCase(),f=n(fs.readFileSync(process.argv[2],'utf8')),c=n(fs.readFileSync(process.argv[3],'utf8'));let miss=0
 const has=(src,t,id)=>{if(!src.includes(n(t))){miss++;console.log('not in PDF:',id,t.slice(0,90))}}
 for(const s of SHEET.stories)for(const p of s.paras)has(f,p,s.title)
 for(const q of ENG){const src=q.id.startsWith('CAMP')?c:f;if(q.sec==='CM'){q.o.forEach(o=>has(src,o,q.id));continue};if(q.kind!=='order')q.q.replace(/<br><small>.*/,'').split(/_{3,}/).forEach(x=>has(src,x,q.id));else q.sent.forEach(x=>has(src,x,q.id));if(!['GA','GB','GD'].includes(q.sec)&&q.kind!=='order')q.o?.forEach(o=>has(src,o,q.id))}
 console.log('compared with the school PDFs, problems:',miss)}
console.log(bad.length?bad.join('\n'):`PASS: 172 school questions, ${TOPICS.length} lessons, ${screens} lesson screens`);process.exitCode=bad.length?1:0
