"""Run with python test.py from the served directory. Requires playwright and chromium."""
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as p:
 b=p.chromium.launch()
 page=b.new_page(viewport=dict(width=375,height=810))
 errors=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 page.goto(os.getenv('SITE','http://localhost:8012/'))
 ev=page.evaluate
 page.wait_for_function("document.querySelector('#offline')?.textContent.includes('ready')",timeout=5000)
 assert ev('document.body.scrollWidth<=innerWidth')
 assert ev("""BANK.length===154 && lessons.length===18 && BANK.every(q=>q.options.length===4&&solve(q).steps.length===3&&(q.id==='3.1-6'?q.answer===0:solve(q).value===parseFloat(q.options[q.answer].replaceAll(',',''))))""")
 ev("""()=>{for(let l of lessons)for(let i=0;i<100;i++){let q=extra(l.slice(0,3));if(new Set(q.options).size!==4||!Number.isFinite(solve(q).value))throw Error(l)}}""")
 page.locator('.hero button').click()
 page.locator('.choices button').first.click()
 assert page.locator('article').count()==3
 ev("home();start('Exam')")
 ev("""()=>{for(let i=0;i<154;i++){answer(current().answer);if(document.querySelector('article,.good,.bad'))throw Error('leak');next()}}""")
 assert ev('score()')==154
 ev("""()=>{for(let m of [...games.slice(0,9),'Extra practice','Mini exam']){start(m,4);let n=list.length;for(let j=0;j<n;j++){if(m==='Math Puzzle'){for(let i=0;i<3;i++)document.querySelectorAll('.choices button')[order.indexOf(i)].click()}else answer(current().answer);next()}if(score()!==n)throw Error(m)}memory();report();learn();sources();arcade();boss();examMenu();filter='3.1';start('Practice');for(let i=0;i<8;i++){answer((current().answer+1)%4);next()}start('Mistakes')}""")
 assert ev('list.length')==8
 page.context.set_offline(True)
 page.reload()
 assert ev('mistakes(BANK).length')==8
 assert ev("""async()=>{for(let f of ['revision','model-answer'])if(!(await (await fetch('sources/'+f+'.pdf')).text()).startsWith('%PDF'))return false;return true}""")
 page.set_viewport_size(dict(width=1280,height=800))
 assert ev('document.body.scrollWidth<=innerWidth')
 assert not errors,errors
 print('PASS • school answers, 1800 bonus items, modes, mistakes, offline reload and both PDFs')
 b.close()
