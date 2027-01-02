"""Browser suite for science. Serve the folder, then: python test-science.py"""
from playwright.sync_api import sync_playwright
import os
SITE=os.getenv('SITE','http://localhost:8012/')
with sync_playwright() as p:
 b=p.chromium.launch();cx=b.new_context(viewport=dict(width=360,height=740),has_touch=True);page=cx.new_page();ev=page.evaluate;errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)));page.on('console',lambda m:m.type=='error' and errors.append(m.text))
 def fits(w):assert not ev('document.documentElement.scrollWidth>innerWidth'),'overflow '+w
 # math progress and a math exam draft must survive everything below
 page.goto(SITE);page.wait_for_function("document.querySelector('#offline')?.textContent.includes('ready')",timeout=8000)
 ev("S.sound=false;save();start('Exam');answer(current().answer);move(1);answer(0);home()");keep="JSON.stringify(['g5-progress','orbit-log','orbit-bonus','orbit-exam'].map(k=>localStorage.getItem(k)))";math=ev(keep)
 page.locator('.subjects a').nth(1).click();page.wait_for_selector('.sci')
 for s in ['home()','learn()','labs()','examMenu()','rewards()','report()','sheetPage()']:ev(s);fits(s)
 # lessons: walk every screen with real taps, one wrong try where possible
 for t in ev('TOPICS.map(t=>t.id)'):
  ev(f"lesson('{t}')");fits(t);page.get_by_role('button',name='Start the lesson').click()
  for i in range(ev(f"LESSONS['{t}'].length")):
   k=ev('sub.x.type');fits(f'{t} {i}')
   if k not in('say','lab'):assert page.locator('#cont').is_disabled(),(t,i)
   if k=='flip':
    assert ev("getComputedStyle(document.querySelector('.step .flip')).transform")=='none'
    for j in range(page.locator('.step .flip').count()):page.locator('.step .flip').nth(j).click()
   if k=='sort':
    page.locator('.sorter .choices button').nth(ev('(sub.items[0][1]+1)%sub.x.bins.length')).click();assert ev('sub.n')==0
    for _ in range(ev('sub.items.length')):page.locator('.sorter .choices button').nth(ev('sub.items[sub.n][1]')).click()
   if k=='check':
    page.locator('.step .choices button',has_text=ev('sub.x.o[1]')).first.click();assert page.locator('#cont').is_disabled();page.locator('.step .choices button',has_text=ev('sub.x.o[0]')).first.click()
   if k=='order':
    for j in range(ev('sub.x.items.length')):page.locator('.step .choices button',has_text=ev(f'sub.x.items[{j}][0]')).first.click()
   if k=='layers':page.locator('.earth g').nth(3).click();page.locator('.earth g').nth(0).click();page.locator('.earth g').nth(1).click()
   fits(f'{t} {i} done');page.locator('#cont').click()
  assert ev(f"!!G.done['{t}']"),t
 # labs: every mission through its own buttons; go(s) runs the clock
 ev("()=>{window.go=s=>{const g=document.querySelector('#lab').getContext('2d');for(let i=0;i<s*25;i++){window.__t=(window.__t||0)+.04;tick(L,g,1,.04,window.__t)}}}")
 tap=lambda n:page.locator('#ctl').get_by_role('button',name=n).click()
 def won(i):assert ev(f"labStars('{i}')===LABS['{i}'].missions.length"),(i,ev(f"G.labs['{i}']"))
 ev("labPage('dissolve')");fits('dissolve');page.locator('#predict button').nth(0).click()
 tap('Drop it');ev('go(14)');tap('Start again');tap('Stir');tap('Heat');tap('Grind');tap('Drop it');ev('go(5)');tap('Sand');tap('Drop it');ev('go(7)');won('dissolve');assert 'You predicted' in page.inner_text('#learn')
 ev("labPage('separate')");fits('separate');tap('Pick');ev('go(3)');tap('Fresh orange');tap('Evaporate');ev('go(3)');tap('Filter');ev('go(3)')
 tap('🧂 Salt water');tap('Filter');ev('go(3)');assert not ev('L.st.saved.length')
 tap('Sara');tap('Evaporate');ev('go(3)');assert not ev("!!G.labs.separate[3]");tap('Sara');tap('Filter');ev('go(3)');assert ev('L.st.saved.join()')=='sand';tap('Filter');ev('go(3)');assert ev('L.st.saved.join()')=='sand';tap('Evaporate');ev('go(3)');assert ev('L.st.inside.join()')=='salt';won('separate')
 ev("labPage('react')");fits('react')
 for k,c in ev("Object.entries(LABS.react.tests).map(([k,v])=>[v[2],v[5]])"):
  tap(k);tap('Run');ev('go(4)');tap('Physical' if c else 'Chemical');assert page.locator('#ctl').get_by_role('button',name='Chemical').count()==1;tap('Chemical' if c else 'Physical')
 won('react')
 ev("labPage('mass')");fits('mass');[tap('+') if 0 else page.locator('.step2').nth(r).get_by_role('button',name='+').click() for r,n in ((0,2),(1,3)) for _ in range(n)];tap('React');ev('go(3)');assert '22 g' in page.inner_text('#out')
 tap('Fizzy');tap('Mix baking');ev('go(5)');assert '110 g' in page.inner_text('#out');tap('Lid open');tap('Mix baking');ev('go(5)');assert '105 g' in page.inner_text('#out');won('mass')
 setv=lambda i,v:ev(f"()=>{{const e=document.querySelector('#{i}');e.value={v};e.oninput()}}")
 ev("labPage('sky')");fits('sky');setv('gas',0);ev('go(5)');setv('gas',50);ev('go(8)');assert 14<=ev('L.st.T')<=16;tap('Erupt');ev('go(3)');setv('gas',100);ev('go(40)');won('sky')
 ev("labPage('cycle')");fits('cycle');setv('sun',0);ev('go(12)');setv('sun',10);setv('air',15);ev('go(60)');setv('air',-5);ev('go(30)');won('cycle');ev('home()');assert ev('L')is None
 # questions: right at once, or wrong then right; the explanation always shows
 ev("()=>{G=fresh();stats=G.stats;saveG()}")
 for i in range(97):
  ev(f"mode='Practice';from='';list=[BANK[{i}]];turn=0;ans=[];views=[];enter();show()");fits(f'q{i}');q=ev('({a:q0().a,n:q0().o.length,k:q0().kind,f:!!q0().fix,s:q0().soft??-1})')
  if i%2 and q['k']!='tf':
   w=ev('views[0].find(j=>j!==q0().a&&j!==q0().soft)');page.locator(f'[data-j="{w}"]').click();assert page.locator('.tip').count()>=1 and not page.locator('.good').count()
   page.locator(f'[data-j="{q["a"]}"]').click();assert ev('stats[q0().id].last')is False
  else:
   page.locator(f'.choices [data-j="{q["a"]}"]').click()
   if q['f']:
    assert not ev('stats[q0().id]');ev("()=>{const b=[...document.querySelectorAll('#fixes button')];b.find(x=>x.textContent===q0().fix[%d]).click()}"%(i%2))
   assert ev('stats[q0().id].last')is(not(q['f'] and i%2)),i
  assert page.locator('.tip.yes').count()>=1;fits(f'a{i}')
 ev("()=>{list=[BANK[39]];turn=0;ans=[];views=[];delete stats[BANK[39].id];mode='Practice';show();answer(2)}");assert ev('stats[BANK[39].id].last') and 'more exact' in page.inner_text('#feedback')
 # review calendar
 n=ev("BANK.filter(q=>stats[q.id].last===false).length");assert ev('waiting()')==n and ev('dueList().length')==0
 ev("()=>{const r=Date.now;window.__d=1;Date.now=()=>r()+__d*864e5}");assert ev('dueList().length')==n;ev("start('Review');ans=[];(()=>{const q=q0();answer(q.a);if(q.fix)fixIt(0,document.querySelector('#fixes button'))})()");assert ev('dueList().length')==n-1;ev('__d=0')
 # exam: sheet order, two-part false statements, essay text, reload, no leak, no silent finish
 ev("start('Exam')");assert ev('list.length')==100 and ev("list[0].id")=='SCI.A.01' and ev('views[0].join()')=='0,1,2'
 ev("answer(0);answer(1);turn=71;show()");fits('exam tf');ev('answer(1)');page.fill('#fix','Some are hard');ev('turn=98;show()');page.fill('#essay','Filter it, then boil <b>it</b>.')
 page.reload();page.get_by_role('button',name='Continue my exam').click();assert ev('turn')==98 and ev('ans[0].j')==1 and ev('ans[71].fix')=='Some are hard' and page.input_value('#essay').startswith('Filter')
 ev("home();start('Mini exam')");assert page.locator('#draft .tip').count()==1 and ev('draft().ids.length')==100;page.locator('#draft button').nth(0).click()
 ev('turn=99;show();move(1);move(1);move(1)');assert page.locator('#sure').count()==1 and ev('!!draft()')
 ev("()=>{for(let i=0;i<97;i++){turn=i;show();answer(q0().a);if(document.querySelector('.good,.bad,.tip'))throw Error('leak '+i)}}");ev('turn=99;show();move(1)');page.get_by_role('button',name='Finish anyway').click()
 assert page.inner_text('h1').strip()=='97 / 97' and 'not in this score' in page.inner_text('main') and ev('!draft()');assert page.locator('b b').count()==0;fits('result')
 page.locator('.tick input').nth(0).check();assert page.locator('.mine').count()>=3 and ev("ESSAYS.some(q=>G.essays[q.id]?.marked===1)")
 ev("start('Essays')");page.fill('#essay','');page.get_by_role('button',name='Compare').click();assert not page.locator('.rubric').count();page.fill('#essay','The mass of the rust is 22 g.');page.get_by_role('button',name='Compare').click();assert page.locator('.rubric').count()==1
 ev("start('Mini exam')");assert ev('list.length')==15;ev('leaveExam()')
 # games, print, back button
 for r in ev('Object.keys(RUSH)'):
  ev(f"rush('{r}')");fits(r)
  for _ in range(20):ev('()=>document.querySelectorAll(".sorter button")[rushed.item[1]].click()')
  ev('rushed.end=0');page.wait_for_timeout(350);assert '20 right' in page.inner_text('h1')
 for t in ['all','mass','water']:ev(f"sheet.n=30;setSheet('t','{t}')");fits('sheet');assert page.locator('.paper').first.locator('li').count()==page.locator('.key li').count()
 ev("home();learn();lesson('mix')");page.go_back();assert ev('place.name')=='learn'
 # storage: other subject untouched, damaged data survives, offline works
 assert ev(keep)==math;ev("localStorage.setItem('orbit-science','{bad')");page.reload();assert page.locator('.sci').count()==1
 page.goto(SITE);page.get_by_role('button',name='Continue my exam').click();assert ev('results[0].ok') and ev('results[1].j')==0 and ev('turn')==1
 cx.set_offline(True);page.goto(SITE+'science.html');assert page.locator('.sci').count()==1;assert ev("async()=>(await fetch('sci/c2-10.webp')).ok")
 ev("()=>{const s=Storage.prototype;s.setItem=()=>{throw Error('full')};saveG()}");assert 'not being saved' in page.inner_text('#toasts')
 page.set_viewport_size(dict(width=1280,height=800));ev('learn()');fits('desktop')
 assert not errors,errors
 print('PASS science: 7 lessons, 6 labs, 97 questions + 3 essays, exam resume, review, games, print, storage, offline');b.close()
