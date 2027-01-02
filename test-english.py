"""Browser suite for English. Serve the folder, then: python test-english.py"""
from playwright.sync_api import sync_playwright
import os
SITE=os.getenv('SITE','http://localhost:8012/')
with sync_playwright() as p:
 b=p.chromium.launch();cx=b.new_context(viewport=dict(width=360,height=740),has_touch=True);page=cx.new_page();ev=page.evaluate;errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)));page.on('console',lambda m:m.type=='error' and errors.append(m.text))
 def fits(w):assert not ev('document.documentElement.scrollWidth>innerWidth'),'overflow '+w
 page.goto(SITE);page.wait_for_function("document.querySelector('#offline')?.textContent.includes('ready')",timeout=8000)
 ev("S.sound=false;save();start('Exam');answer(current().answer);home()")
 page.goto(SITE+'science.html');ev("start('Practice');answer(q0().a);home()")
 keep="JSON.stringify(['g5-progress','orbit-log','orbit-exam','orbit-science'].map(k=>localStorage.getItem(k)))";before=ev(keep)
 page.locator('.subjects a').nth(2).click();page.wait_for_selector('.eng');ev('S.sound=false')
 for s in ['home()','learn()','labs()','examMenu()','rewards()','report()','sheetPage()','story(0)','story(1)','story(2)']:ev(s);fits(s)
 # every lesson screen, with real taps and a wrong try
 for t in ev('TOPICS.map(t=>t.id)'):
  ev(f"lesson('{t}')");fits(t);page.get_by_role('button',name='Start the lesson').click()
  for i in range(ev(f"LESSONS['{t}'].length")):
   k=ev('sub.x.type');fits(f'{t} {i}')
   if k!='say':assert page.locator('#cont').is_disabled(),(t,i)
   if k=='flip':
    for j in range(page.locator('.step .flip').count()):page.locator('.step .flip').nth(j).click()
   if k=='sort':
    page.locator('.sorter .choices button').nth(ev('(sub.items[0][1]+1)%sub.x.bins.length')).click();assert ev('sub.n')==0
    for _ in range(ev('sub.items.length')):page.locator('.sorter .choices button').nth(ev('sub.items[sub.n][1]')).click()
   if k=='check':
    O=ev('sub.x.o');B=page.locator('.step .choices button');B.get_by_text(O[1],exact=True).click();assert page.locator('#cont').is_disabled();B.get_by_text(O[0],exact=True).click()
   if k=='order':
    for j in range(ev('sub.x.items.length')):page.locator('.step .choices button',has_text=ev(f'sub.x.items[{j}][0]')).first.click()
   if k=='tap':
    W=page.locator('.words button');find=lambda js:ev(f"[...document.querySelectorAll('.words button')].findIndex(b=>{js})")
    W.nth(find('!sub.x.hit.includes(bare(b.textContent))')).click();assert page.locator('#cont').is_disabled()
    for h in ev('sub.x.hit'):W.nth(find(f'bare(b.textContent)==={h!r}')).click()
   if k=='machine':
    for c in page.locator('.step .chips button').all():c.click()
   fits(f'{t} {i} done');assert page.locator('#cont').is_enabled(),(t,i,k);page.locator('#cont').click()
  assert ev(f"!!G.done['{t}']"),t
 # all 172 questions: wrong then right, and right at once
 R="""wrong=>{const q=q0();
  if(q.kind==='letters'){for(const c of wrong?(q.lost==='zz'?'xx':'zz'):q.lost)typeLetter(c);checkLetters()}
  else if(q.kind==='order'){const s=q.key;const tapS=c=>{const t=q.sent['ABCD'.indexOf(c)];[...document.querySelectorAll('#train button')].find(b=>b.textContent===t).click()};if(wrong)tapS(s[3]);else for(const c of s)tapS(c)}
  else answer(wrong?(q.a+1)%q.o.length:q.a)}"""
 one="id=>{start('Practice');list=[ALL.find(q=>q.id===id)];turn=0;ans=[];views=[];show()}"
 for q in ev("ALL.map(q=>({id:q.id,two:q.o?.length===2,story:q.story!=null}))"):
  ev(one,q['id']);fits(q['id']);ev(R,True);assert ev(f"stats['{q['id']}'].last===false"),q
  if not q['two']:assert 'Try once more' in page.inner_text('#feedback'),q;ev(R,False)
  assert ev('locked') and len(page.inner_text('#feedback'))>40,q;fits(q['id']+' done')
  if q['story']:assert page.locator('.story .proof').count()==1,q
  assert ev(f"stats['{q['id']}'].last===false"),'first try counts'
  ev(one,q['id']);ev(R,False);assert ev(f"stats['{q['id']}'].last===true"),q
 ev('next()');assert '1 / 1' in page.inner_text('#app')
 # on-screen letters by touch; the exam never says or shows the word
 ev(one,'ENG.PB.01');lost=ev('q0().lost')
 for c in lost:page.locator('.keys').get_by_role('button',name=c,exact=True).click()
 page.get_by_role('button',name='Check').click();assert 'Try once more' not in page.inner_text('#feedback')
 # story order: each story is a round of its own
 ev("start('Practice','read')");assert ev('new Set(list.map(q=>q.story)).size')==1 and ev('list.length')==5
 # exam: sheet order, half-typed word is not an answer, resume, score
 ev("start('Exam')");assert ev('list.map(q=>q.id).join()===SHEET_Q.map(q=>q.id).join()')
 ev("()=>{turn=list.findIndex(q=>q.kind==='letters');show();typeLetter(q0().lost[0])}");assert not ev('answered(ans[turn])');assert ev('!SUB.say(q0(),true).includes(q0().word)') and page.get_by_role('button',name='Hint').count()==0
 page.reload();ev("resume()") if ev("typeof resume==='function'") else page.get_by_role('button',name='Continue').first.click()
 assert ev('typed.length')==1,'typed letter kept'
 ev("()=>{list.forEach((q,i)=>{turn=i;show();if(q.kind==='letters'){typed='';for(const c of q.lost)typeLetter(c)}else answer(i===0?(q.a+1)%3:q.a)});}");fits('exam end');ev('move(1)')
 assert '148 / 149' in page.inner_text('#app'),page.inner_text('#app')[:200];fits('exam result')
 ev("start('Mini exam')");assert ev('list.length')==17;ev('home()')
 # games
 for g in ev('Object.keys(RUSH)'):ev(f"rush('{g}')");fits(g)
 ev('detective()')
 for i in range(5):
  ev("()=>proofSpan(det.qs[det.i]).click()");page.get_by_role('button',name='Finish' if i==4 else 'Next case').click()
 assert '5 / 5' in page.inner_text('#app')
 ev('wordPairs()')
 for w in ev("[...document.querySelectorAll('.pairs div:first-child button')].map(b=>b.dataset.w)"):
  for s in(1,2):page.locator(f'.pairs>div:nth-child({s}) button[data-w="{w}"]').click()
 page.wait_for_selector('text=All matched');fits('pairs')
 # review comes back tomorrow
 ev("()=>{start('Practice','camp');G.best={}}");ev(one,'CAMP.CV.01');ev(R,True);assert ev("isDue.length>=1 && !!stats['CAMP.CV.01'].due || waiting()>0")
 # print, parents
 for t in ['all','spell','write','camp']:
  ev(f"setSheet('t','{t}')");assert page.locator('.paper').count()==2,t;fits('sheet '+t)
 assert 'undefined' not in page.inner_text('#app');ev('report()');assert 'undefined' not in page.inner_text('#app')
 ev('resetAll()');assert ev(keep)==before,'other subjects changed'
 # offline
 page.wait_for_function("document.querySelector('#offline')?.textContent.includes('ready')",timeout=8000);cx.set_offline(True);page.goto(SITE+'english.html');page.wait_for_selector('.eng');cx.set_offline(False)
 assert not errors,errors
 print('PASS english: 8 lessons, 172 questions wrong and right, exam resume, stories, games, print, storage, offline')
