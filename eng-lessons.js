/* Interactive English lessons. Extra step types: tap – touch words in a sentence · machine – press the buttons and watch the sentence change */
const say=(pic,en,ar)=>({type:'say',pic,en,ar}),flip=(en,ar,cards)=>({type:'flip',en,ar,cards}),sort=(en,ar,bins,items)=>({type:'sort',en,ar,bins,items}),
 check=(q,o,en,ar)=>({type:'check',q,o:o.split('|'),en,ar}),ord=(en,ar,items)=>({type:'order',en,ar,items}),
 tap=(en,ar,text,hit,done,doneAr)=>({type:'tap',en,ar,text,hit:hit.split('|'),done,doneAr}),machine=(en,ar,states)=>({type:'machine',en,ar,states})
const LESSONS={
 read:[
  say('🕵️📖','A good reader is a <b>detective</b>. The answer is hiding in the story. Your job: find the sentence that proves it.','القارئ الجيد <b>محقق</b>. الإجابة مختبئة في القصة، ومهمتك أن تجد الجملة التي تثبتها.'),
  flip('Three kinds of text. Tap each one.','ثلاثة أنواع من النصوص. اضغط كل بطاقة.',[['👦🏫','<b>Realistic fiction</b><br>made up, but could happen','قصة واقعية'],['🐉✨','<b>Fantasy fiction</b><br>magic, could not happen','قصة خيالية'],['📊🌍','<b>Informational text</b><br>true facts','نص معلوماتي']]),
  sort('What kind of text is it?','ما نوع النص؟',['👦 Realistic fiction','🐉 Fantasy','📊 Informational'],[['A girl loses her cat and finds it',0],['A dragon goes to school',1],['How bees make honey',2],['Two friends fix a bike',0],['A talking tree gives wishes',1],['Facts about the Moon',2]]),
  tap('Why did Yusuf feel guilty? Tap the word that shows a <b>reason</b>.','لماذا شعر يوسف بالذنب؟ اضغط الكلمة التي تدل على <b>السبب</b>.','Yusuf felt guilty because Mrs. Salma had trusted him with the plants.','because','“because” opens the door to the reason.','كلمة because تفتح لك باب السبب.'),
  ord('How does a character change? Put Daniel’s story in order.','كيف تتغير الشخصية؟ رتّب قصة دانيال.',[['😢 Daniel sees his broken model','يرى مجسّمه المكسور'],['🙅 He thinks it is impossible to fix','يظن إصلاحه مستحيلًا'],['🛠️ He and Emma repair it','يصلحه مع إيما'],['😊 He smiles and thanks her','يبتسم ويشكرها']]),
  check('What is a theme?','The lesson of the whole story|The name of the hero|The first sentence','Look at the end of the story. Words like “realized” and “understood” show the lesson.','انظر إلى نهاية القصة. كلمات مثل realized وunderstood تدل على الدرس.'),
  tap('“Yusuf was <u>reluctant</u> to go.” Tap the words that tell what he wanted.','اضغط الكلمات التي تخبرنا بما أراده.','He wanted to stay indoors and play games, not pull weeds.','stay|indoors','He wanted to stay indoors, so <b>reluctant</b> = not eager.','أراد البقاء في الداخل، إذن reluctant تعني غير راغب.')
 ],
 camp:[
  say('🧱 il- + logical','A <b>prefix</b> is a small part at the front of a word. It changes the meaning.','<b>البادئة</b> جزء صغير في أول الكلمة يغيّر معناها.'),
  flip('Three prefixes. Tap to see what they mean.','ثلاث بادئات. اضغط لترى معناها.',[['il-','<b>not</b><br>il + logical = not logical','غير'],['ir-','<b>not</b><br>ir + responsible = not responsible','غير'],['inter-','<b>between, together</b><br>inter + act = act together','بين، معًا']]),
  sort('Which prefix does the word need?','أي بادئة تحتاجها الكلمة؟',['il-','ir-','inter-'],[['___legible (easy to read)',0],['___responsible',1],['___act',2],['___logical',0],['___replaceable',1],['___mingle (mix)',2],['___twine (twist)',2]]),
  say('L → il &nbsp; R → ir','Here is a secret: words that start with <b>l</b> take <b>il-</b>. Words that start with <b>r</b> take <b>ir-</b>.','سر صغير: الكلمة التي تبدأ بـ <b>l</b> تأخذ il-، والتي تبدأ بـ <b>r</b> تأخذ ir-.'),
  flip('Look at the pictures. Tap to read the word.','انظر إلى الصور واضغط لتقرأ الكلمة.',[['🌿🔄🌿','<b>intertwine</b><br>vines twist together','يتشابك'],['🎨🌀','<b>intermingle</b><br>colors mix','يختلط'],['📝❓','<b>illegible</b><br>I cannot read it','غير مقروء'],['👵🖼️','<b>irreplaceable</b><br>you cannot get another one','لا يُعوَّض']]),
  check('He left the front door open all night. This was very…','irresponsible|illegible|innovative','He was not careful about his duty. ir + responsible.','لم ينتبه لواجبه: غير مسؤول.'),
  check('Which one can intertwine?','Two vines|A messy letter|A wrong idea','Vines, roots and threads can twist together: intertwine.','الأغصان والجذور والخيوط يمكن أن تتشابك.')
 ],
 vocab:[
  say('🔦','Every sentence gives you a <b>clue</b>. Find the clue first. Then choose the word.','كل جملة تعطيك <b>دليلًا</b>. ابحث عنه أولًا ثم اختر الكلمة.'),
  tap('“The writing was too messy and ___ to read.” Tap the clue.','اضغط الدليل.','The writing was too messy and ___ to read.','messy','Messy writing is hard to read: <b>illegible</b>.','الخط الفوضوي صعب القراءة: illegible.'),
  flip('Seven more words. Tap each one.','سبع كلمات أخرى. اضغط كل واحدة.',[['💡','<b>innovative</b><br>new and clever','مبتكر'],['🏢','<b>enterprise</b><br>a big project or business','مشروع'],['😠↔😠','<b>conflict</b><br>a disagreement','خلاف'],['🏫👥','<b>assembly</b><br>many people meet','تجمّع'],['👩‍⚕️','<b>profession</b><br>a job with training','مهنة'],['📣','<b>advocate</b><br>speaks up for an idea','يدافع عن'],['🙅','<b>defy</b><br>refuse to obey','يعصي']]),
  sort('Person’s job, meeting, or fight?','مهنة أم تجمّع أم خلاف؟',['profession','assembly','conflict'],[['👩‍🏫 Teaching',0],['🏫 The whole school meets in the morning',1],['😠 Two friends argue about the rules',2],['👨‍⚕️ Nursing',0],['🏆 Everyone meets to cheer the winners',1],['🏠 Neighbors disagree',2]]),
  check('Doctors ___ for healthy food.','advocate|defy|intertwine','They speak up for it. advocate for = support.','يدافعون عنه. ‏advocate for = يؤيد.'),
  check('The knight did not obey the king. He…','defied the king|interacted with the king|advocated for the king','defy = refuse to obey. defy → defied.','‏defy = يرفض الطاعة، والماضي defied.')
 ],
 mean:[
  say('🔎','You see a new word. Do not stop! Read the whole sentence and look for help.','رأيت كلمة جديدة؟ لا تتوقف! اقرأ الجملة كاملة وابحث عن المساعدة.'),
  flip('Meet the words. Tap the pictures.','تعرّف على الكلمات. اضغط الصور.',[['🗿','<b>gigantic</b><br>extremely large','ضخم جدًا'],['🥅','<b>goalie</b><br>guards the goal','حارس المرمى'],['🐔🦆','<b>poultry</b><br>chickens and ducks','دواجن'],['🥣','<b>basin</b><br>a large bowl','حوض'],['👑','<b>royalty</b><br>a royal family','العائلة المالكة'],['🌊🪣','<b>overflow</b><br>flow over the edges','يفيض']]),
  sort('Money word or people word?','كلمة عن المال أم عن الناس؟',['💰 Money','🧑 People'],[['finance',0],['client',1],['investment',0],['employee',1],['allowance',0],['goalie',1],['royalty',1]]),
  tap('“The children rejoiced when they won the prize.” Tap the words that show why they were happy.','اضغط الكلمات التي تبين سبب فرحهم.','The children rejoiced when they won the prize.','won|prize','They won, so <b>rejoiced</b> = felt great happiness.','فازوا، إذن rejoiced تعني ابتهجوا.'),
  check('“Although it was late, he finished his work.” Although means…','even though|because|before','It was late, BUT he finished. Although = even though.','كان الوقت متأخرًا ومع ذلك أنهى عمله.'),
  check('The pond is too full after the rain. It will…','overflow|approach|rejoice','over + flow = flow over the edges.','‏over ثم flow: يتدفق فوق الحواف.')
 ],
 spell:[
  say('🐄 ow &nbsp; ☁️ ou','Two letters can make <b>one sound</b>. ow and ou can sound the same!','حرفان يمكن أن يصنعا <b>صوتًا واحدًا</b>. ‏ow وou قد يتشابهان في الصوت!'),
  say('👦 boy &nbsp; 🪙 coin','<b>oy</b> comes at the end of a word or part: b<b>oy</b>, r<b>oy</b>-al. <b>oi</b> comes in the middle: c<b>oi</b>n, rej<b>oi</b>ce.','<b>oy</b> تأتي في نهاية الكلمة أو المقطع، و<b>oi</b> تأتي في الوسط.'),
  sort('Which letters are missing?','ما الحرفان الناقصان؟',['oi','oy'],[['c__n 🪙',0],['b__ 👦',1],['rej__ce 🎉',0],['empl__ee 👷',1],['r__alty 👑',1],['s__l 🌱',0]]),
  sort('Now these. Which letters?','والآن هذه. ما الحرفان؟',['ow','ou'],[['someh__ 🤷',0],['p__ltry 🐔',1],['overfl__ 🌊',0],['alth__gh',1],['all__ance 💵',0],['cl__d ☁️',1]]),
  flip('Long words are easy in parts. Tap!','الكلمات الطويلة سهلة إذا قسّمتها. اضغط!',[['commitment','com · <b>mit</b> · ment','التزام'],['investment','in · <b>vest</b> · ment','استثمار'],['dynamic','dy · <b>nam</b> · ic','حيوي'],['gigantic','gi · <b>gan</b> · tic','ضخم']]),
  check('Which one is correct?','goalie|golie|goalee','goal + ie = goalie.','‏goal ثم ie.')
 ],
 verbs:[
  say('🏃 &nbsp; 🔗','Some verbs <b>do</b>. Some verbs <b>join</b>. Action verbs do. Linking verbs join the subject to a description.','بعض الأفعال <b>تعمل</b> وبعضها <b>يربط</b>. فعل الحركة يعمل، وفعل الربط يصل الفاعل بوصفه.'),
  machine('The magic swap: change the verb to “is”. Press every button.','الخدعة: بدّل الفعل بـ is. اضغط كل الأزرار.',[['The mango tastes sweet.','🥭 The mango <b>is</b> sweet. ✅<br>It works → <b>linking</b>'],['The chef tastes the sauce.','👨‍🍳 The chef <b>is</b> the sauce. 😂<br>It does not work → <b>action</b>'],['Lani felt fine.','🙂 Lani <b>was</b> fine. ✅<br>It works → <b>linking</b>'],['She felt the rock.','🪨 She <b>was</b> the rock. 😂<br>It does not work → <b>action</b>']]),
  sort('Action or linking?','حركة أم ربط؟',['🏃 action','🔗 linking'],[['Sami <b>collects</b> shells.',0],['The cake <b>smells</b> nice.',1],['Dad <b>opened</b> the door.',0],['The story <b>seemed</b> real.',1],['He <b>became</b> king.',1],['Jackie <b>sang</b>.',0]]),
  say('🦸 + 🧑‍🤝‍🧑','Now a team! The <b>main verb</b> is the hero. <b>Helping verbs</b> walk in front of it: will, am, was, have, can, should…','والآن فريق! <b>الفعل الرئيسي</b> هو البطل، و<b>الأفعال المساعدة</b> تمشي أمامه.'),
  tap('Tap the two <b>helping</b> verbs.','اضغط الفعلين <b>المساعدين</b>.','The puppy will be arriving tomorrow.','will|be','will + be help. arriving is the hero.','‏will وbe يساعدان، وarriving هو البطل.'),
  tap('Tap the <b>main</b> verb. It is the last verb!','اضغط الفعل <b>الرئيسي</b>، وهو الفعل الأخير!','I could have spent my money.','spent','could + have help. spent is the main verb.','‏could وhave يساعدان، وspent هو الرئيسي.'),
  check('She had <u>decided</u> on a model. What is “decided”?','main|helping','had helps. decided comes last, so it is the main verb.','‏had مساعد، وdecided جاء أخيرًا فهو الرئيسي.')
 ],
 agree:[
  say('1 → s &nbsp; 👥 → no s','<b>One</b> person: the verb takes <b>s</b>. <b>Many</b> people: no s. He run<b>s</b>. They run.','<b>الواحد</b> فعله فيه s، و<b>الجمع</b> بدون s. ‏He runs, They run.'),
  machine('Change the subject and watch the verb.','غيّر الفاعل وراقب الفعل.',[['🧒 My cousin','My cousin sit<b>s</b> in the yard.'],['🧒🧒 My cousins','My cousins <b>sit</b> in the yard.'],['👩 She','She ha<b>s</b> a toy.'],['👩👩 They','They <b>have</b> a toy.'],['📘 The book','The book <b>is</b> new.'],['📚 The books','The books <b>are</b> new.']]),
  tap('A trick! Tap the real subject.','انتبه للخدعة! اضغط الفاعل الحقيقي.','The books on the shelf are new.','books','“on the shelf” only tells where. The <b>books</b> are new.','‏on the shelf تخبر بالمكان فقط، والفاعل books.'),
  tap('Again! Who tells great stories? Tap one word.','مرة أخرى! من يحكي القصص؟ اضغط كلمة واحدة.','One of my brothers tells great stories.','One','Only <b>one</b> brother → tells.','أخ <b>واحد</b> فقط، لذلك tells.'),
  machine('Time machine! Press the three buttons.','آلة الزمن! اضغط الأزرار الثلاثة.',[['⏪ Yesterday','Josh <b>jumped</b>. → <b>past</b> (-ed)'],['⏺️ Every day','Josh <b>jumps</b>. → <b>present</b>'],['⏩ Tomorrow','Josh <b>will jump</b>. → <b>future</b> (will)']]),
  sort('Past, present or future?','ماضٍ أم مضارع أم مستقبل؟',['⏪ past','⏺️ present','⏩ future'],[['The movie <b>started</b>.',0],['The bell <b>will ring</b>.',2],['Hector <b>sees</b> his grandparents.',1],['Eva <b>created</b> a list.',0],['We <b>will buy</b> a dog.',2],['Everyone <b>wants</b> an idea.',1]]),
  check('Winnie ___ up the stairs.','hurries|hurry','Winnie is one girl. hurry → hurries.','‏Winnie مفرد: ‏hurry تصبح hurries.')
 ],
 write:[
  say('🚂🚃🚃🚃','A paragraph is a <b>train</b>. The engine is the topic sentence. The last car is the ending.','الفقرة مثل <b>القطار</b>: القاطرة هي جملة الموضوع، والعربة الأخيرة هي الخاتمة.'),
  flip('Order words are your map. Tap!','كلمات الترتيب هي خريطتك. اضغط!',[['🟢 Start','First<br>Last month<br>One day','البداية'],['🟡 Middle','Then<br>Next<br>Soon','الوسط'],['🔴 End','Finally<br>At last<br>At the end','النهاية']]),
  sort('Start, middle or end?','بداية أم وسط أم نهاية؟',['🟢 Start','🟡 Middle','🔴 End'],[['First, …',0],['Finally, …',2],['Then, …',1],['At last, …',2],['Next, …',1]]),
  tap('Tap the word that says “this is the end”.','اضغط الكلمة التي تقول: هذه هي النهاية.','Finally, the judges gave prizes.','Finally','Finally = the last thing.','‏Finally = آخر شيء.'),
  ord('Build the paragraph.','ابنِ الفقرة.',[['Our class learned about recycling.','تعلّم فصلنا عن إعادة التدوير'],['We collected old bottles and paper.','جمعنا الزجاجات والورق'],['Then, we sorted them into boxes.','ثم فرزناها في صناديق'],['Finally, a truck took them away.','وأخيرًا أخذتها شاحنة']]),
  check('“He took it to the school office.” Can this be the FIRST sentence?','No, we do not know who “he” is yet|Yes, it is a good start|Yes, because it is short','he, it, them need a name before them. Look for the sentence with the name first.','الضمائر مثل he وit تحتاج اسمًا قبلها. ابحث أولًا عن الجملة التي فيها الاسم.')
 ]
}
