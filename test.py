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
 ev("start('Mini exam')");assert ev('list.length')==10;ev('turn=9;show();move(1)');assert page.locator('#sure').count()==1;ev('move(1)');assert '0 / 10' in page.inner_text('h1')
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
 # damaged storage must not blank the app; version 2 progress is kept
 ev("localStorage.setItem('orbit-state','{x');localStorage.setItem('orbit-log','5')");page.reload();assert page.locator('.hero').count()==1
 ev("localStorage.clear();localStorage.setItem('g5-progress','{\"3.1-1\":{\"correct\":2,\"wrong\":1,\"last\":true}}');localStorage.setItem('orbit-bonus','7')");page.reload();assert ev('stars()')==9
 cx.set_offline(True);page.reload();assert page.locator('.hero').count()==1
 assert ev("async()=>{for(let f of ['revision','model-answer'])if(!(await (await fetch('sources/'+f+'.pdf')).text()).startsWith('%PDF'))return false;return true}")
 page.set_viewport_size(dict(width=1280,height=800));fits('desktop')
 assert not errors,errors
 print('PASS: 18 lessons, 154 questions wrong and right, 11 games, exam resume, Back button, storage, offline');b.close()
