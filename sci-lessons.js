/* Interactive lessons: one idea on each screen. Step types:
   say – read and look · flip – tap the cards · sort – put each thing in its group · check – one quick question
   order – tap in order · layers – tap the parts of Earth · lab – go to a simulator */
const say=(pic,en,ar)=>({type:'say',pic,en,ar}),flip=(en,ar,cards)=>({type:'flip',en,ar,cards}),sort=(en,ar,bins,items)=>({type:'sort',en,ar,bins,items}),
 check=(q,o,en,ar)=>({type:'check',q,o:o.split('|'),en,ar}),ord=(en,ar,items)=>({type:'order',en,ar,items}),lab=(id,en,ar)=>({type:'lab',id,en,ar})
const LESSONS={
 mix:[
  say('🥜 + 🍇 = 🥣','Mix peanuts and raisins. The peanuts are still peanuts. The raisins are still raisins. This is a <b>mixture</b>.','اخلط الفول السوداني والزبيب: كل واحد يبقى كما هو. هذا <b>مخلوط</b>.'),
  say('🧂 + 💧 = 🥛','Put salt in water and stir. The salt seems to disappear! It is spread out evenly. This special mixture is a <b>solution</b>.','ضع الملح في الماء وحرّك. كأن الملح اختفى! لقد توزّع بالتساوي. هذا المخلوط الخاص اسمه <b>محلول</b>.'),
  flip('Two names to remember. Tap each card.','اسمان مهمان. اضغط كل بطاقة.',[['🧂 Salt','<b>Solute</b><br>It gets dissolved','المذاب'],['💧 Water','<b>Solvent</b><br>It does the dissolving','المذيب']]),
  sort('Can you see pieces? Then it is not a solution.','هل ترى قطعًا؟ إذن ليس محلولًا.',['Solution · محلول','Mixture, not a solution · مخلوط فقط'],[['🍎 Clear apple juice',0],['🍊 Fresh orange juice with pulp',1],['🥗 Salad',1],['🌊 Salt water',0],['🥜 Nuts and raisins',1],['🍬 Sugar in water',0]]),
  lab('dissolve','How can you make salt dissolve faster? Test it!','كيف تجعل الملح يذوب أسرع؟ جرّب بنفسك!'),
  check('You pour salt water through filter paper. What happens?','The salt goes through with the water|The salt stays on the paper|The water stays on the paper','Dissolved salt is tiny. It slips through the paper. To get the salt back, let the water evaporate.','الملح الذائب صغير جدًا فيمرّ من الورقة. لاستعادته نبخّر الماء.'),
  lab('separate','Help Sara get the sand AND the salt back.','ساعد سارة في استعادة الرمل والملح معًا.')
 ],
 chem:[
  say('🥚🥛🌾 → 🔥 → 🎂','Flour, eggs and milk go into a hot oven. A cake comes out. Can you get the egg back? No! A <b>new substance</b> formed.','الدقيق والبيض والحليب يدخلون الفرن فيخرج كعك. هل تستعيد البيضة؟ لا! تكوّنت <b>مادة جديدة</b>.'),
  say('🔴🔵 + 🟡🟢 → 🔴🟢 + 🟡🔵','Why? The particles <b>rearrange</b>. Same particles, new partners. This is a <b>chemical change</b>.','لماذا؟ الجسيمات <b>تترتب من جديد</b>: نفس الجسيمات مع شركاء جدد. هذا <b>تغير كيميائي</b>.'),
  say('🧊 → 💧','Ice melts. It is still water. The shape changes but not the substance. This is a <b>physical change</b>.','الجليد يذوب ويبقى ماءً. تغيّر الشكل ولم تتغير المادة. هذا <b>تغير فيزيائي</b>.'),
  flip('Be a detective! Five clues of a chemical change.','كن محققًا! خمسة دلائل على التغير الكيميائي.',[['🔥','Heat or light','حرارة أو ضوء'],['🎨','New color','لون جديد'],['👃','New smell','رائحة جديدة'],['🫧','Gas bubbles','فقاعات غاز'],['🧀','A solid forms','تتكوّن مادة صلبة']]),
  lab('react','Run the experiments and find the clues.','شغّل التجارب وابحث عن الدلائل.'),
  sort('New substance or same substance?','مادة جديدة أم نفس المادة؟',['Chemical · كيميائي','Physical · فيزيائي'],[['🔩 A nail rusts',0],['🪟 Glass breaks',1],['🍳 An egg fries',0],['✂️ Paper is cut',1],['🧀 Milk makes curds',0],['🧊 Ice melts',1],['🪙 A penny turns green',0]]),
  check('Lemon juice is added to milk and white lumps form. What is the clue?','A solid forms|The milk gets wet|The milk is white','The lumps are called curds. A new solid formed, so it is a chemical change.','هذه الكتل اسمها خثرة. تكوّنت مادة صلبة جديدة، إذن هو تغير كيميائي.')
 ],
 mass:[
  say('🟠🟠🟠🟠 + 🔴🔴🔴🔴🔴🔴','Look at the picture from your book. Each iron particle has a mass of 4. Each oxygen particle has a mass of 1.','هذه صورة من كتابك: كتلة كل جسيم حديد ٤، وكتلة كل جسيم أكسجين ١.'),
  check('4 iron particles × 4 = 16. 6 oxygen particles × 1 = 6. What is the mass of the rust?','22|16|10','16 + 6 = 22. All the particles are still there, so all the mass is still there.','١٦ + ٦ = ٢٢. كل الجسيمات ما زالت موجودة، فالكتلة كلها موجودة.'),
  say('⚖️','<b>Law of conservation of matter:</b> in any change, the total mass stays the same. Physical or chemical: it does not matter!','<b>قانون حفظ المادة:</b> في أي تغير تبقى الكتلة الكلية ثابتة، سواء كان فيزيائيًا أو كيميائيًا.'),
  lab('mass','Weigh it before. Weigh it after. Then open the lid!','زِن قبل التغير وبعده، ثم افتح الغطاء!'),
  check('A rusty nail is heavier than when it was new. Why?','Oxygen from the air joined the iron|Mass was created|The nail grew','The extra mass came from oxygen. Iron + oxygen = rust, so nothing was created.','الكتلة الزائدة جاءت من الأكسجين. حديد + أكسجين = صدأ، فلم تُخلق مادة.'),
sort('Will the number on the scale go down?','هل ينقص الرقم على الميزان؟',['No · لا','Yes · نعم'],[['🧊 Ice melts in a closed jar',0],['✂️ Paper is cut into pieces',0],['🫧 A fizzy reaction with the lid OPEN (gas escapes)',1],['🧪 A fizzy reaction with the lid CLOSED',0]])
 ],
 geo:[
  say('🌍','Earth has <b>four systems</b> that work together. We call them spheres.','للأرض <b>أربعة أنظمة</b> تعمل معًا، ونسميها أغلفة.'),
  flip('Tap to meet the four spheres.','اضغط لتتعرف على الأغلفة الأربعة.',[['⛰️','<b>Geosphere</b><br>rocks, soil, sediments','الغلاف الأرضي'],['💧','<b>Hydrosphere</b><br>all the water','الغلاف المائي'],['🌬️','<b>Atmosphere</b><br>the layer of gases','الغلاف الجوي'],['🐘','<b>Biosphere</b><br>all living things','الغلاف الحيوي']]),
  sort('Which sphere?','أي غلاف؟',['⛰️ Geosphere','💧 Hydrosphere','🌬️ Atmosphere','🐘 Biosphere'],[['🌳 A tree',3],['🪨 A rock',0],['🌊 The ocean',1],['💨 The air you breathe',2],['🦠 Bacteria',3],['🏜️ Sand and soil',0],['🏞️ A river',1],['👧 You!',3]]),
  {type:'layers',en:'The <b>lithosphere</b> is the hard, rocky outside. Tap its two parts.',ar:'<b>الغلاف الصخري</b> هو الجزء الصلب الخارجي. اضغط على جزأيه.'},
  check('What is at the bottom of the ocean?','The lithosphere|The atmosphere|Nothing','The lithosphere is under the land and under the ocean too.','الغلاف الصخري موجود تحت اليابسة وتحت المحيط أيضًا.'),
  ord('Acid rain can hurt every sphere. Put the story in order.','المطر الحمضي يؤذي كل الأغلفة. رتّب القصة.',[['🏭 Pollutants go into the air','ملوثات تصعد إلى الهواء'],['🌧️ Rain picks them up: acid rain','المطر يلتقطها فيصبح حمضيًا'],['🏞️ It enters lakes and strips minerals from soil','يدخل البحيرات وينزع معادن التربة'],['🐟 Fish and plants are harmed','تتأذى الأسماك والنباتات']])
 ],
 air:[
  say('🌊🧊🏞️☁️','The <b>hydrosphere</b> is all the water: oceans, rivers, ice, groundwater, even clouds.','<b>الغلاف المائي</b> هو كل الماء: محيطات وأنهار وجليد ومياه جوفية وحتى السحب.'),
  {type:'say',pic:'<div class="drops">'+'<i></i>'.repeat(39)+'<i class="f"></i></div>',en:'Imagine all of Earth’s water is 40 drops. 39 are <b>saltwater</b>. Only 1 is <b>freshwater</b>, and we need it to live.',ar:'تخيّل أن ماء الأرض ٤٠ قطرة: ٣٩ <b>مالحة</b> وواحدة فقط <b>عذبة</b>، ونحن نحتاجها لنعيش.'},
  flip('The <b>atmosphere</b> is a layer of mixed gases.','<b>الغلاف الجوي</b> طبقة من الغازات المختلطة.',[['78%','<b>Nitrogen</b><br>the most plentiful','نيتروجين'],['21%','<b>Oxygen</b><br>we breathe it','أكسجين'],['1%','argon, carbon dioxide and others','غازات أخرى']]),
  sort('What does the atmosphere do with it?','ماذا يفعل الغلاف الجوي به؟',['Lets most of it in · يسمح بمرور معظمه','Blocks most of it · يمتص معظمه'],[['☀️ Visible sunlight',0],['🟣 Harmful UV rays',1]]),
  lab('sky','Be the boss of the sky. Keep Earth comfortable!','تحكّم في الغلاف الجوي وحافظ على حرارة مناسبة للأرض!'),
  ord('How does a hurricane form?','كيف يتكوّن الإعصار؟',[['🌊 Ocean water gets warm','يسخن ماء المحيط'],['💨 A lot of water evaporates into the air','يتبخر ماء كثير إلى الهواء'],['☁️ Huge clouds form','تتكوّن سحب ضخمة'],['🌀 The storm spins: a hurricane','تدور العاصفة: إعصار']]),
  check('A hurricane is the … and the … working together.','hydrosphere and atmosphere|geosphere and biosphere|biosphere and atmosphere','Warm ocean water (hydrosphere) feeds the spinning air (atmosphere).','ماء المحيط الدافئ يغذّي الهواء الذي يدور.')
 ],
 link:[
  say('⛰️ ↔ 💧 ↔ 🌬️ ↔ 🐘','No sphere works alone. They are <b>interdependent</b>: they depend on each other.','لا يعمل أي غلاف وحده. إنها <b>مترابطة</b>: يعتمد كل منها على الآخر.'),
  flip('What does the biosphere get?','ماذا يأخذ الغلاف الحيوي؟',[['🌬️ Atmosphere','air','الهواء'],['💧 Hydrosphere','water','الماء'],['⛰️ Geosphere','minerals','المعادن']]),
  sort('Which two spheres are interacting?','أي غلافين يتفاعلان؟',['💧 + 🐘','🌬️ + ⛰️','💧 + 🌬️'],[['🐪 A camel drinks water',0],['🏜️ Air and wind wear away a rock',1],['🌧️ Water vapor becomes rain',2],['🏔️ A mountain pushes the wind up',1],['🐟 Fish live in the sea',0],['🌀 A hurricane forms',2]]),
  ord('Wind meets a mountain. What happens?','الرياح تقابل جبلًا. ماذا يحدث؟',[['💨 Wind hits the mountain','الرياح تصطدم بالجبل'],['⬆️ The air goes up','يرتفع الهواء'],['❄️ The air cools','يبرد الهواء'],['☁️ Clouds form','تتكوّن السحب'],['🌧️ Rain or snow falls','يهطل المطر أو الثلج']]),
  say('🏡 ☀️ 🌡️','<b>Greenhouse gases</b> trap heat like a glass house. We need some. Too much makes Earth too warm. Burning fossil fuels adds more.','<b>غازات الدفيئة</b> تحبس الحرارة مثل بيت زجاجي. نحتاج بعضها، لكن الزيادة تجعل الأرض أدفأ من اللازم. وحرق الوقود الأحفوري يزيدها.'),
  lab('sky','Add gases. Erupt a volcano. Watch the temperature.','أضف الغازات وفجّر بركانًا وراقب الحرارة.'),
  check('Volcano dust fills the sky. What happens next?','Less sunlight arrives, so it gets cooler|More sunlight arrives, so it gets hotter|Nothing changes','Dust blocks some sunlight. Earth can be cooler for a while, and some living things may die.','الغبار يحجب بعض ضوء الشمس فقد تبرد الأرض لفترة، وقد تموت بعض الكائنات.')
 ],
 water:[
  say('💧 🔄 ☁️','Water never stops moving. This is the <b>water cycle</b>. It has no start and no finish. Dinosaurs drank the same water!','الماء لا يتوقف عن الحركة. هذه <b>دورة الماء</b>، بلا بداية ولا نهاية. الديناصورات شربت نفس الماء!'),
  flip('Tap the words of the water cycle.','اضغط كلمات دورة الماء.',[['☀️💧⬆️','<b>Evaporation</b><br>liquid → vapor','تبخر'],['❄️☁️','<b>Condensation</b><br>vapor → liquid','تكاثف'],['🌧️❄️','<b>Precipitation</b><br>rain, snow, sleet, hail','هطول'],['🏞️','<b>Runoff</b><br>flows into rivers','جريان سطحي'],['🕳️💧','<b>Groundwater</b><br>soaks into the ground','مياه جوفية']]),
  lab('cycle','Control the Sun and the cold air. Make rain, then snow!','تحكّم في الشمس والهواء البارد. اصنع مطرًا ثم ثلجًا!'),
  ord('Follow one drop from the sea.','اتبع قطرة من البحر.',[['☀️ The Sun heats the sea','الشمس تسخّن البحر'],['⬆️ Water evaporates','يتبخر الماء'],['☁️ Vapor cools and makes a cloud','يبرد البخار ويصنع سحابة'],['🌧️ Rain falls','يهطل المطر'],['🏞️ Runoff flows back to the sea','يجري الماء عائدًا إلى البحر']]),
  sort('Steam or water vapor?','بخار الغليان أم بخار الماء في الهواء؟',['♨️ Steam','🌫️ Water vapor'],[['Very hot, from boiling water',0],['Invisible',1],['Same temperature as the air',1],['You can see its tiny droplets',0]]),
  check('The grass is wet in the morning, but it did not rain. Why?','Water vapor in the air cooled and condensed|The grass was crying|The Sun melted it','At night the air cooled. Water vapor became drops of water on the grass: condensation.','برد الهواء ليلًا فصار بخار الماء قطرات على العشب: هذا تكاثف.')
 ]
}
