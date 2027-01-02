"""Browser suite. Serve the folder, then: python test.py   (needs playwright + chromium; SITE overrides the address)"""
from playwright.sync_api import sync_playwright
import os
SITE=os.getenv('SITE','http://localhost:8012/')
with sync_playwright() as p:
 b=p.chromium.launch();cx=b.new_context(viewport=dict(width=360,height=740),has_touch=True);page=cx.new_page();ev=page.evaluate;errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)));page.on('console',lambda m:m.type=='error' and errors.append(m.text))
 page.goto(SITE);page.wait_for_function("document.querySelector('#offline')?.textContent.includes('ready')",timeout=8000)
 fits=lambda w:(_ for _ in ()).throw(AssertionError('overflow '+w)) if ev('document.documentElement.scrollWidth>innerWidth') else None
 # every screen fits a small phone
 for s in ['home()','map()','arcade()','boss()','rewards()','examMenu()','report()','sources()']:ev(s);fits(s)
 # every lesson: reveal all steps; every question: wrong twice, wrong then right, right
 for c in ev('lessons.map(l=>l.slice(0,3))'):
  ev(f"lesson('{c}')")
  for _ in range(3):page.get_by_role('button',name='Next step').or_(page.get_by_role('button',name='Show the answer')).click()
  assert page.locator('.answer').count()==1;fits(c)
 ev("localStorage.clear()");page.reload();ev("S.sound=false")
 for i in range(154):
  ev(f"mode='Practice';list=[BANK[{i}]];turn=0;results=[];streak=0;begin()");fits(f'q{i}')
  q=ev('({a:current().answer})')['a']
  ev(f"answer({(q+1)%4})");assert page.locator('.tip').count()==1 and not page.locator('.good').count(),i
  ev(f"answer({q if i%2 else (q+2)%4})");assert page.locator('article').count()>=3,i;fits(f'answer {i}')
  assert ev('stats[current().id].last')is False
 assert ev('mistakes(BANK).length')==154
 # leaving a round keeps the answers; browser Back returns to the app screen
 ev("home();map();lesson('3.4');start('Practice')");ev('answer(current().answer)');page.go_back();page.wait_for_timeout(100)
 assert ev("place.name")=='lesson' and ev('mistakes(BANK).length')==153
 # exam: nothing leaks, answers can change, it survives a reload, then full marks
 ev("filter='all';start('Exam')");ev("answer((current().answer+1)%4);answer(current().answer);move(1);answer(current().answer)")
 page.reload();page.get_by_role('button',name='Continue my exam').click();assert ev('turn')==1 and ev('results.filter(Boolean).length')==2
 ev("()=>{for(let i=turn;i<154;i++){answer(current().answer);if(document.querySelector('article,.good,.bad'))throw Error('leak');move(1)}}")
 assert '154 / 154' in page.inner_text('h1') and ev('S.best.exam')==100 and ev('BANK.filter(correct).length')==154
 ev("start('Mini exam')");assert ev('list.length')==10;ev('turn=9;show();move(1);move(1);move(1)');assert page.locator('#sure').count()==1 and ev("read('orbit-exam',null)");page.get_by_role('button',name='Finish anyway').click();assert '0 / 10' in page.inner_text('h1')
 # a new exam never replaces a saved one silently
 ev("start('Exam');answer(current().answer);home();start('Mini exam')");assert page.locator('#draft .tip').count()==1;page.locator('#draft button').nth(2).click();assert ev("read('orbit-exam').ids.length")==154
 ev("start('Exam')");page.locator('#draft button').nth(0).click();assert ev('results[0].ok');ev("start('Mini exam',0,true)");assert ev('list.length')==10;ev('finish()')
 # question games
 for m in ['Quick 10','Daily challenge','Math Rocket','Shopping Challenge','Number Detective','Extra practice','Boss Battle']:
  ev(f"filter='all';start('{m}',4)");n=ev('list.length');fits(m);ev("()=>{const n=list.length;for(let i=0;i<n;i++){answer(current().answer);next()}}");assert f'{n} / {n}' in page.inner_text('h1'),m
 assert ev('S.streak')==1
 ev("start('Boss Battle',5)");ev("()=>{for(let i=0;i<3;i++){answer((current().answer+1)%4);if(i<2)next()}}");page.get_by_role('button',name='Finish').click();assert '0 /' in page.inner_text('h1')
 ev("start('Math Puzzle')")
 for _ in range(4):
  for k in range(3):page.locator('.choices button').nth(ev(f'order.indexOf({k})')).click()
  page.locator('.dock .primary').click()
 assert '4 / 4' in page.inner_text('h1')
 ev("start('Math Racing')")
 for i in range(9):ev('answer(current().answer)');page.wait_for_timeout(420)
 ev('deadline=0');page.wait_for_timeout(400);assert '9 / 9' in page.inner_text('h1')
 ev('memory()');fits('memory');ev("()=>new Promise(async r=>{const w=t=>new Promise(x=>setTimeout(x,t)),c=()=>[...document.querySelectorAll('.memory button')],seen={};for(let i=0;i<12;i++)for(let j=i+1;j<12;j++){const a=c();if(!a.length)return r();if(a[i].disabled||a[j].disabled)continue;a[i].click();a[j].click();if(!a[i].classList.contains('good'))await w(1130)}await w(900);r()})")
 assert '6 / 6' in page.inner_text('h1')
 ev('hunter()')
 for i in range(6):
  fits('hunter')
  if i==0:ev('checkHunt()');assert page.locator('.tip').count()==1
  while ev('J.pos!==J.end'):page.locator('.arrow').nth(1 if ev('J.end>J.pos') else 0).click()
  page.get_by_role('button',name='Check').click();page.locator('.dock button').click()
 assert '5 / 6' in page.inner_text('h1')
 ev('builder()')
 for r in range(3):
  for i in range(4):ev("placeTile(box.cells[box.i],document.querySelector('.choices button'))")
  fits('builder');page.locator('.dock button').click()
 assert '12 / 12' in page.inner_text('h1')
 ev('meteors()');fits('meteors')
 for i in range(3):ev('shoot(fall.q.answer)');page.wait_for_timeout(720)
 page.wait_for_timeout(300);assert ev('fall.hits')==3 and ev('fall.y')>0
 ev('fall.y=.999');page.wait_for_timeout(200);assert ev('fall.life')==2
 for i in range(2):page.wait_for_timeout(2150);ev('shoot(-1)')
 page.wait_for_timeout(2150);assert '3 / 20' in page.inner_text('h1') and ev('fall')is None
 ev('meteors();home()');page.wait_for_timeout(200);assert ev('fall')is None
 # ---- version 4 ----
 ev("localStorage.clear()");page.reload();ev("S.sound=false")
 # spaced review: wrong -> tomorrow -> three days later -> kept. The clock is moved by changing today()
 ev("()=>{const real=Date.now;window.__d=0;Date.now=()=>real()+__d*864e5}")
 one="()=>{mode='Practice';list=[BANK[5]];turn=0;results=[];begin();answer(OK?current().answer:(current().answer+1)%4)}"
 ev(one.replace('OK','false'));assert ev('dueList().length')==0 and ev('waiting()')==1
 ev(one.replace('OK','true'));assert ev('stats[BANK[5].id].box')==1
 ev('__d=1');assert ev('dueList().length')==1;ev('home()');page.locator('.review').click();assert ev('mode')=='Review';ev('answer(current().answer)');assert ev('stats[BANK[5].id].box')==2 and ev('dueList().length')==0
 ev('__d=3');assert ev('dueList().length')==0;ev('__d=4');ev("start('Review');answer(current().answer)");assert ev('stats[BANK[5].id].box')is None and ev('S.best.kept')==1
 ev(one.replace('OK','false'));ev('__d=5');ev("start('Review');answer((current().answer+1)%4)");assert ev('stats[BANK[5].id].box')==1 and ev('dueList().length')==0
 ev('__d=0')
 # duel
 ev('duelMenu()');fits('duel menu');page.fill('#p0','<b>Ali');page.fill('#p1','سارة');page.get_by_role('button',name='Start the duel').click()
 over="()=>[...document.querySelectorAll('.side')].some(s=>s.scrollHeight>s.clientHeight+1||s.scrollWidth>s.clientWidth+1)"
 assert not ev(over);assert '<b>Ali' in page.locator('.who b').first.inner_text()
 page.locator('#side1 .choices button').nth(ev('duel.q.answer')).tap();assert ev('duel.score')==[0,1];ev('hit(0,duel.q.answer)');assert ev('duel.score')==[0,1]
 page.wait_for_timeout(1400);assert ev('duel.n')==2
 ev('hit(0,(duel.q.answer+1)%4);hit(0,duel.q.answer)');assert ev('duel.score')==[0,1] and not ev('duel.over');ev('hit(1,(duel.q.answer+1)%4)');assert ev('duel.over')
 page.wait_for_timeout(2300)
 for _ in range(4):assert not ev(over);ev('hit(1,duel.q.answer)');page.wait_for_timeout(1400)
 assert 'سارة' in page.inner_text('h1') and ev('S.best.duels')==1
 for t in ['3','4','5','6']:
  ev(f"duelTopic='{t}';startDuel()")
  for _ in range(12):assert not ev(over),t;ev('nextDuel()')
 ev('startDuel();home()');page.wait_for_timeout(100);assert page.locator('.duel').count()==0
 # certificates
 ev('rewards()');assert page.locator('.earned').count()==0
 ev("()=>{for(const q of BANK)if(q.lesson.startsWith('4'))stats[q.id]={correct:1,wrong:0,last:true};award();rewards()}");assert page.locator('.earned').count()==1
 page.locator('.earned').click();page.fill('#kid','حمزة');fits('certificate');assert ev("$('#cert').toDataURL().length")>50000
 ev("stats['4.1-1'].last=false;award();rewards()");assert page.locator('.earned').count()==1
 with page.expect_download() as dl:ev("()=>{navigator.canShare=undefined;certificate('4');saveCert('4')}")
 assert dl.value.suggested_filename.endswith('.png')
 # worksheets
 ev("worksheet()");assert ev('sheet.topic')=='weak'
 for t in ['all','3','4','5','6','6.4','3.1']:
  for c in ['true','false']:
   ev(f"sheet.choices={c};sheet.count=30;setSheet('topic','{t}')");n=ev('sheet.list.length');assert n==30 and page.locator('.paper').first.locator('li').count()==30 and page.locator('.key li').count()==30,(t,n);fits('sheet '+t)
   assert ev("sheet.list.every(q=>(sheet.topic==='all'||q.lesson.startsWith(sheet.topic))&&num(q.options[q.answer])===solve(q).value)")
 page.emulate_media(media='print');assert not page.locator('.noprint').is_visible() and not page.locator('nav').is_visible();page.emulate_media(media='screen')
 # damaged storage must not blank the app; version 2 progress is kept
 ev("localStorage.setItem('orbit-state','{x');localStorage.setItem('orbit-log','5')");page.reload();assert page.locator('.hero').count()==1
 ev("localStorage.clear();localStorage.setItem('g5-progress','{\"3.1-1\":{\"correct\":2,\"wrong\":1,\"last\":true}}');localStorage.setItem('orbit-bonus','7')");page.reload();assert ev('stars()')==9
 cx.set_offline(True);page.reload();assert page.locator('.hero').count()==1
 assert ev("async()=>{for(let f of ['revision','model-answer'])if(!(await (await fetch('sources/'+f+'.pdf')).text()).startsWith('%PDF'))return false;return true}")
 page.set_viewport_size(dict(width=1280,height=800));fits('desktop')
 assert not errors,errors
 print('PASS: 18 lessons, 154 questions wrong and right, 12 games, exam resume, review, duel, certificates, worksheets, Back button, storage, offline');b.close()
