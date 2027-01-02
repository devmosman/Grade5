/* Science content checks: node check-science.cjs [school-sheet.txt school-key.txt]  (text made with pdftotext -layout) */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const ctx=vm.createContext({assert,console,sheet:process.argv[2]&&fs.readFileSync(process.argv[2],'utf8'),key:process.argv[3]&&fs.readFileSync(process.argv[3],'utf8'),exists:fs.existsSync})
for(const f of['sci-data','sci-lessons'])vm.runInContext(fs.readFileSync(f+'.js','utf8'),ctx)
vm.runInContext(`
const count=s=>SCI.filter(q=>q.sec===s).length
assert.equal(JSON.stringify(['A','B','C1','C2','D','E'].map(count)),'[43,10,8,10,26,3]');assert.equal(new Set([...SCI,...WB].map(q=>q.id)).size,100+WB.length)
for(const q of [...SCI,...WB]){
 assert(TOPICS.some(t=>t.id===q.t),q.id);assert.equal(K[q.k]?.length,4,q.id)
 if(q.o){assert.equal(new Set(q.o).size,q.o.length,q.id);assert(q.a>=0&&q.a<q.o.length,q.id)}
 if(q.img)assert(exists(q.img)&&q.alt,q.id)
 if(q.fix)assert.equal(new Set(q.fix).size,3,q.id)
}
assert.equal(SCI.filter(q=>q.fix).length,14)
assert.equal(SCI.filter(q=>q.sec==='C2').map(q=>'ABCDEFGH'[q.a]).join(''),'FDAECHGBBF')
for(const t of TOPICS){const L=LESSONS[t.id];assert(L.length>=6);for(const x of L){assert(x.type==='say'?x.pic&&x.en&&x.ar:true);if(x.type==='sort')assert(x.items.every(i=>x.bins[i[1]]));if(x.type==='check')assert(x.o.length===3&&x.en&&x.ar)}}
if(sheet&&key){
 const n=s=>s.replace(/[^a-z0-9+]/gi,'').toLowerCase(),S=n(sheet),Kt=n(key);let bad=0
 const miss=(w,q)=>{bad++;console.log('NOT FOUND in',w,q.id,q.q)}
 for(const q of SCI){if(q.id==='SCI.C1.04'||q.sec==='C2')continue;if(!S.includes(n(q.q))&&!n(q.q).startsWith('the law'.replace(' ',''))) miss('sheet',q)
  if(q.sec==='A'&&!S.includes(n(q.o.map((o,i)=>'abc'[i]+')'+o).join(''))))miss('options',q)}
 const marks=key.split('Fill in the Blanks')[0].match(/\\b(\\d+)\\s*([abc])\\b/g).map(x=>x.match(/(\\d+)\\s*([abc])/));assert.equal(marks.length,43)
 for(const [,i,l] of marks){const q=SCI[+i-1];if('abc'[q.a]!==l){bad++;console.log('KEY',q.id,l)}}
 const blanks=key.match(/Answers\\s+1 Solution[\\s\\S]*?Thunderstorms/)[0].replace(/\\s+/g,' ').match(/\\d+ [A-Z][a-z]+/g).map(x=>x.split(' ')[1]);SCI.filter(q=>q.sec==='B').forEach((q,i)=>{if(q.o[q.a]!==blanks[i]){bad++;console.log('KEY',q.id)}})
 const rows=key.split('Answers with corrections')[1].split('Essay Questions')[0];SCI.filter(q=>q.sec==='D').forEach(q=>{const line=rows.split('\\n').find(l=>n(l).includes(n(q.q)));const m=line?.match(/\\s([TF])(\\s|$)/g)?.at(-1)?.trim();if(m!=='TF'[q.a]){bad++;console.log('KEY',q.id,m)}if(q.fix){const w=q.fix[0].split(/[^A-Za-z]+/).filter(x=>x.length>2);if(!w.every(x=>rows.toLowerCase().includes(x.toLowerCase()))){bad++;console.log('FIX',q.id)}}})
 SCI.filter(q=>q.sec==='E').forEach(q=>{if(!Kt.includes(n(q.model)))miss('model answers',q)})
 console.log('compared with the school PDFs, problems:',bad);assert.equal(bad,0)
}
console.log('PASS: 100 school questions,',WB.length,'extra,',TOPICS.length,'lessons,',Object.values(LESSONS).flat().length,'lesson screens')`,ctx)
