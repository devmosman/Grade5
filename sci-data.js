/* Grade 5 Science, first term: the 100 questions of the school's Final Practice Sheet 2026–2027, in sheet order,
   with the school's answers. K = the idea behind a question: [hint, hint AR, explanation, explanation AR]. */
const TOPICS=[
 {id:'mix',icon:'🥤',en:'Mixtures and solutions',ar:'المخاليط والمحاليل',pages:'80–85',color:'#3ba7d9'},
 {id:'chem',icon:'🧪',en:'Chemical changes',ar:'التغيرات الكيميائية',pages:'66–73',color:'#8a5bd6'},
 {id:'mass',icon:'⚖️',en:'Conservation of matter',ar:'حفظ المادة والكتلة',pages:'68–69',color:'#e08a2c'},
 {id:'geo',icon:'⛰️',en:'Geosphere and biosphere',ar:'الغلاف الأرضي والحيوي',pages:'104–109',color:'#4c9a52'},
 {id:'air',icon:'🌬️',en:'Hydrosphere and atmosphere',ar:'الغلاف المائي والجوي',pages:'112–115',color:'#3d7fe0'},
 {id:'link',icon:'🔗',en:'How Earth’s systems interact',ar:'تفاعل أنظمة الأرض',pages:'122–127',color:'#c4563c'},
 {id:'water',icon:'💧',en:'The water cycle',ar:'دورة الماء',pages:'146–150',color:'#159aa5'}
]
const K={
 mixture:['Do the parts change, or do they stay themselves?','هل تتغير المواد أم تبقى كما هي؟','In a mixture, each material keeps its own properties, like nuts and raisins.','في المخلوط تحتفظ كل مادة بخصائصها، مثل المكسرات والزبيب.'],
 hardmix:['Nuts and raisins are easy. Is iron ore easy too?','المكسرات سهلة الفصل. وماذا عن خام الحديد؟','Some mixtures are easy to separate. Others, like solutions and iron ore, are hard.','بعض المخاليط سهل الفصل، وبعضها صعب مثل المحاليل وخام الحديد.'],
 solution:['Are the parts spread out evenly, or can you see pieces?','هل المواد موزّعة بالتساوي أم ترى قطعًا؟','A solution is a mixture that is spread out evenly. It looks the same in every part and nothing sinks.','المحلول مخلوط موزّع بالتساوي، متشابه في كل أجزائه ولا يترسّب.'],
 solute:['One part disappears into the other. Which one?','إحدى المادتين تختفي داخل الأخرى. أيهما؟','The solute is the part that gets dissolved. In salt water, it is the salt.','المذاب هو المادة التي تذوب. في الماء المالح هو الملح.'],
 solvent:['Which part does the dissolving?','أي مادة تقوم بالإذابة؟','The solvent does the dissolving. In salt water, it is the water.','المذيب هو الذي يذيب. في الماء المالح هو الماء.'],
 faster:['Think about a spoon in a cup of tea.','تذكّر الملعقة في كوب الشاي.','Stirring, heating and grinding all make a solid dissolve faster.','التحريك والتسخين والطحن تجعل المادة الصلبة تذوب أسرع.'],
 filter:['Are dissolved particles bigger or smaller than the holes in the paper?','هل جسيمات المادة الذائبة أكبر أم أصغر من ثقوب الورقة؟','Dissolved particles are so small that they pass through filter paper. Evaporate the water instead.','الجسيمات الذائبة صغيرة جدًا فتمرّ من ورق الترشيح. بخّر الماء بدلًا من ذلك.'],
 juice:['Look for pieces of fruit in the juice.','ابحث عن قطع الفاكهة في العصير.','Fresh orange juice has pulp pieces, so it is a mixture but not a solution. Clear apple juice is the same in every part, so it is a solution.','عصير البرتقال الطازج فيه لبّ فهو مخلوط وليس محلولًا. عصير التفاح الصافي متشابه في كل أجزائه فهو محلول.'],
 gasdis:['What makes the bubbles in a fizzy drink?','ما الذي يصنع فقاعات المشروب الغازي؟','Gases can dissolve in liquids. Water holds dissolved oxygen, and fish use it.','الغازات تذوب في السوائل. الماء فيه أكسجين ذائب تستخدمه الأسماك.'],
 allmix:['Every solution is a kind of…?','كل محلول هو نوع من…؟','Every solution is a mixture. But a mixture with pieces you can see is not a solution.','كل محلول مخلوط، لكن المخلوط الذي ترى قطعه ليس محلولًا.'],
 chem:['Did a NEW substance form?','هل تكوّنت مادة جديدة؟','In a chemical change, particles rearrange and a new substance forms. It has different properties.','في التغير الكيميائي تترتب الجسيمات من جديد وتتكوّن مادة جديدة بخصائص مختلفة.'],
 phys:['Is it still the same substance?','هل ما زالت المادة نفسها؟','In a physical change, the shape or state changes but the substance stays the same. Melted ice is still water.','في التغير الفيزيائي يتغير الشكل أو الحالة وتبقى المادة نفسها. الجليد الذائب ما زال ماءً.'],
 clues:['What would you see, smell or feel?','ماذا سترى أو تشم أو تحس؟','Clues of a chemical change: heat or light, a new color, a new smell, gas bubbles, or a new solid.','دلائل التغير الكيميائي: حرارة أو ضوء، لون جديد، رائحة جديدة، فقاعات غاز، أو مادة صلبة جديدة.'],
 cheese:['Lemon juice makes white lumps in milk.','عصير الليمون يصنع كتلًا بيضاء في الحليب.','Lemon juice changes milk chemically and solid curds form. Later, bacteria age the cheese.','عصير الليمون يغيّر الحليب كيميائيًا فتتكوّن خثرة صلبة، ثم تعتّق البكتيريا الجبن.'],
 rust:['Iron meets a gas from the air.','الحديد يلتقي بغاز من الهواء.','Iron joins with oxygen from the air and makes a new substance: rust. So rusting is a chemical change.','يتحد الحديد مع أكسجين الهواء فتتكوّن مادة جديدة هي الصدأ. إذن الصدأ تغير كيميائي.'],
 penny:['Old copper coins change color in the air.','النقود النحاسية القديمة يتغير لونها في الهواء.','Copper joins with oxygen from the air and a green layer forms on old pennies. Your book calls it copper oxide.','يتحد النحاس مع أكسجين الهواء فتتكوّن طبقة خضراء يسميها الكتاب أكسيد النحاس.'],
 nails:['Think of a new nail before it rusts.','فكّر في مسمار جديد قبل أن يصدأ.','Shiny new nails are made of iron. That is why they can rust later.','المسامير اللامعة الجديدة من الحديد، ولهذا قد تصدأ لاحقًا.'],
 mass:['Count the particles before and after.','عُدّ الجسيمات قبل التغير وبعده.','No matter is lost or made, so the total mass stays the same in every physical or chemical change. This is the law of conservation of matter.','لا تُفقد مادة ولا تُخلق، فتبقى الكتلة الكلية ثابتة في كل تغير فيزيائي أو كيميائي. هذا قانون حفظ المادة.'],
 four:['Name them: rock, water, air, life.','سمّها: صخور، ماء، هواء، حياة.','Earth has four major systems: geosphere, hydrosphere, atmosphere and biosphere.','للأرض أربعة أنظمة رئيسية: الأرضي والمائي والجوي والحيوي.'],
 geos:['“Geo” means Earth: rocks and soil.','‏Geo تعني الأرض: صخور وتربة.','The geosphere is Earth’s rocks, soil and sediments.','الغلاف الأرضي هو الصخور والتربة والرواسب.'],
 litho:['Think of the hard outside of Earth.','فكّر في القشرة الصلبة الخارجية للأرض.','The lithosphere is the rocky outer part of the geosphere: the crust plus the outer, rigid part of the mantle. It also forms the ocean floor.','الغلاف الصخري هو الجزء الصخري الخارجي: القشرة مع الجزء الخارجي الصلب من الوشاح، ويشكّل قاع المحيط أيضًا.'],
 bio:['“Bio” means life.','‏Bio تعني الحياة.','The biosphere is all living things: plants, animals, people, even bacteria. Earth is the only planet known to have one.','الغلاف الحيوي هو كل الكائنات الحية: نباتات وحيوانات وبشر وحتى البكتيريا. الأرض هي الكوكب الوحيد المعروف بوجوده فيه.'],
 hydro:['“Hydro” means water.','‏Hydro تعني الماء.','The hydrosphere is all the water on, under and above Earth, even groundwater.','الغلاف المائي هو كل الماء فوق الأرض وتحتها وفي الجو، حتى المياه الجوفية.'],
 salty:['Taste the ocean. Could you drink it?','تذكّر طعم البحر. هل تشربه؟','Most of Earth’s water is saltwater in the ocean. Only a very small part is freshwater, and people and animals need it to live.','معظم ماء الأرض مالح في المحيط. جزء صغير جدًا عذب، ويحتاجه الإنسان والحيوان ليعيش.'],
 gases:['You breathe it in and out.','تتنفسه شهيقًا وزفيرًا.','The atmosphere is a layer of mixed gases around Earth. Most of it is nitrogen, then oxygen.','الغلاف الجوي طبقة من الغازات المختلطة حول الأرض، أغلبها نيتروجين ثم أكسجين.'],
 light:['What reaches your eyes on a sunny day?','ماذا يصل إلى عينيك في يوم مشمس؟','The atmosphere lets most visible light through and absorbs most UV rays.','يسمح الغلاف الجوي بمرور معظم الضوء المرئي ويمتص معظم الأشعة فوق البنفسجية.'],
 uv:['Why do we wear sunscreen?','لماذا نضع واقي الشمس؟','UV rays are harmful. They can burn your skin.','الأشعة فوق البنفسجية ضارة وقد تحرق الجلد.'],
 trap:['It works like a blanket.','يعمل مثل البطانية.','The atmosphere traps some of the heat that leaves Earth. This keeps Earth warm enough for life.','يحبس الغلاف الجوي بعض الحرارة الخارجة من الأرض، فتبقى دافئة بما يكفي للحياة.'],
 hurricane:['Warm ocean water + spinning air.','ماء محيط دافئ + هواء يدور.','A hurricane is a large, swirling tropical storm. It forms when warm ocean water evaporates into the air, so the hydrosphere and atmosphere work together.','الإعصار عاصفة استوائية كبيرة تدور. يتكوّن عندما يتبخر ماء المحيط الدافئ في الهواء، فيعمل الغلافان المائي والجوي معًا.'],
 inter:['Can one sphere work alone?','هل يعمل غلاف وحده؟','Interdependent means the spheres depend on each other. None of them works alone.','مترابطة تعني أن كل غلاف يعتمد على الآخر، ولا يعمل أي منها وحده.'],
 gives:['What do living things take from each sphere?','ماذا تأخذ الكائنات من كل غلاف؟','Living things get air from the atmosphere, water from the hydrosphere and minerals from the geosphere.','تأخذ الكائنات الهواء من الغلاف الجوي، والماء من المائي، والمعادن من الأرضي.'],
 breathe:['What do you breathe out?','ماذا تُخرج في الزفير؟','Living things take in gases and give off gases. You breathe out carbon dioxide, and plants give off oxygen.','الكائنات تأخذ غازات وتطلق غازات: أنت تُخرج ثاني أكسيد الكربون، والنبات يطلق الأكسجين.'],
 rocks:['Think in thousands of years, not days.','فكّر في آلاف السنين لا في أيام.','Air, water and wind slowly wear rocks away. Over thousands of years their shape changes.','الهواء والماء والرياح تُبلي الصخور ببطء، فيتغير شكلها خلال آلاف السنين.'],
 green:['Think of a glass house for plants.','فكّر في بيت زجاجي للنباتات.','Greenhouse gases trap heat near Earth’s surface. The main source people add is burning fossil fuels: coal, oil and natural gas.','غازات الدفيئة تحبس الحرارة قرب سطح الأرض. والمصدر الرئيسي حرق الوقود الأحفوري: الفحم والنفط والغاز.'],
 change:['What if it gets much too hot or too cold?','ماذا لو صار الجو حارًا جدًا أو باردًا جدًا؟','Living things need certain conditions. If conditions change too much, some may die.','تحتاج الكائنات ظروفًا معينة. إذا تغيرت كثيرًا قد يموت بعضها.'],
 volcano:['A huge dark cloud goes up into the sky.','سحابة داكنة ضخمة ترتفع في السماء.','An eruption sends gas and dust into the air. The dust blocks some sunlight, and thunderstorms are common nearby.','يرسل البركان غازات وغبارًا إلى الجو. يحجب الغبار بعض ضوء الشمس، وتكثر العواصف الرعدية قربه.'],
 cycle:['Does a circle have a first point?','هل للدائرة نقطة بداية؟','The water cycle is the continuous movement of water on Earth. Like a circle, it has no start and no finish.','دورة الماء هي الحركة المستمرة للماء على الأرض، مثل الدائرة بلا بداية ولا نهاية.'],
 sun:['What heats the ocean in the daytime?','ما الذي يسخّن المحيط في النهار؟','The Sun’s heat gives the energy for the water cycle. It melts ice, evaporates water and makes winds blow.','حرارة الشمس تعطي الطاقة لدورة الماء: تذيب الجليد وتبخر الماء وتحرّك الرياح.'],
 evap:['A puddle disappears on a sunny day.','بركة ماء تختفي في يوم مشمس.','Evaporation: liquid water heats up and becomes water vapor.','التبخر: يسخن الماء السائل فيصبح بخار ماء.'],
 cond:['Drops appear on a cold glass.','قطرات تظهر على كوب بارد.','Condensation: water vapor cools and becomes liquid water. This makes clouds and dew.','التكاثف: يبرد بخار الماء فيصبح ماءً سائلًا، فتتكوّن السحب والندى.'],
 precip:['It falls from the clouds.','يسقط من السحب.','Precipitation is water that falls from clouds as rain, snow, sleet or hail.','الهطول هو الماء الساقط من السحب: مطر أو ثلج أو مطر ثلجي أو بَرَد.'],
 runoff:['Water running down a hill.','ماء يجري على منحدر.','Runoff is fallen water that flows over the land into streams and rivers.','الجريان السطحي هو ماء سقط ثم جرى فوق الأرض إلى الجداول والأنهار.'],
 ground:['Where does rain go when the soil drinks it?','أين يذهب المطر عندما تشربه التربة؟','Water that soaks into the ground and is stored there is groundwater.','الماء الذي يتسرب إلى باطن الأرض ويُخزَّن فيه هو المياه الجوفية.'],
 vapor:['Is it there even when you cannot see it?','هل هو موجود حتى لو لم تره؟','Water vapor is an invisible gas, usually the same temperature as the air. Steam from boiling water is much hotter, and the white cloud you see is tiny water droplets.','بخار الماء غاز غير مرئي وحرارته عادة مثل الهواء حوله. أما بخار الغليان فأسخن بكثير، والسحابة البيضاء التي تراها قطرات ماء صغيرة.']
}
/* short meanings, used for the word cards and to explain a wrong choice */
const GL={
 mixture:['materials together, each keeps its properties','مخلوط'],solution:['a mixture spread out evenly','محلول'],solute:['the part that gets dissolved','مذاب'],solvent:['the part that does the dissolving','مذيب'],
 filter:['paper that holds back solid pieces','مرشّح'],curds:['solid lumps made from milk','خثرة الجبن'],rust:['iron + oxygen','صدأ'],'chemical change':['a new substance forms','تغير كيميائي'],'physical change':['same substance, new shape or state','تغير فيزيائي'],
 conservation:['the total stays the same','حفظ'],geosphere:['rocks, soil and sediments','الغلاف الأرضي'],biosphere:['all living things','الغلاف الحيوي'],hydrosphere:['all the water','الغلاف المائي'],atmosphere:['the layer of gases','الغلاف الجوي'],
 lithosphere:['the crust and the outer rigid mantle','الغلاف الصخري'],groundwater:['water stored under the ground','مياه جوفية'],runoff:['water flowing over land into rivers','جريان سطحي'],evaporation:['liquid → vapor','تبخر'],condensation:['vapor → liquid','تكاثف'],
 precipitation:['water falling from clouds','هطول'],freezing:['liquid → solid','تجمّد'],melting:['solid → liquid','انصهار'],interdependent:['depending on each other','مترابط'],independent:['working alone','مستقل'],'greenhouse gases':['gases that trap heat','غازات الدفيئة'],
 hurricane:['a large, swirling tropical storm','إعصار'],nitrogen:['the most plentiful gas in air','نيتروجين'],vapor:['water as an invisible gas','بخار الماء'],'fossil fuels':['coal, oil and natural gas','وقود أحفوري'],bacteria:['tiny living things','بكتيريا'],freshwater:['water with very little salt','ماء عذب'],saltwater:['water with a lot of salt, like the ocean','ماء مالح']
}
const SCI=[]
const put=(sec,rows)=>rows.forEach((r,i)=>SCI.push({id:`SCI.${sec}.${String(i+1).padStart(2,'0')}`,sec,...r}))
const A=(t,k,q,o,a)=>({t,k,q,o:o.split('|'),a:'abc'.indexOf(a),kind:'choice'})
put('A',[
 A('mix','solute','Salt in salt water is an example of a ________.','mixture|solute|solvent','b'),
 A('mix','faster','Grinding, heating and ________ can make solids dissolve faster in a liquid.','fixing|stirring|freezing','b'),
 A('air','light','The atmosphere allows most ________ to pass through it.','X-rays|UV rays|visible light','c'),
 A('geo','litho','The lithosphere is made up of the crust and the ________ rigid part of the mantle.','outer|soft|liquid','a'),
 A('mass','mass','Mass stays the ________ before and after any change.','less|same|more','b'),
 A('water','cycle','The continuous movement of water on Earth is called the water ________.','circle|cycle|chain','b'),
 A('chem','chem','A ________ change happens when particles rearrange, forming new substances.','magnetic|physical|chemical','c'),
 A('geo','litho','The lithosphere is part of the ________.','biosphere|geosphere|atmosphere','b'),
 A('chem','chem','________ is an example of a chemical change.','Melting an ice cube|Cutting paper|Frying an egg','c'),
 A('air','hydro','Water under Earth’s surface is part of the ________.','biosphere|atmosphere|hydrosphere','c'),
 A('water','sun','The ________ provides the energy that drives the water cycle.','clouds|Sun|wind','b'),
 A('link','gives','The atmosphere provides ________ for the biosphere.','water|soil|air','c'),
 A('chem','cheese','When lemon juice is added to milk, ________ form.','curds|butter|cream','a'),
 A('air','salty','Humans and animals need ________ to survive.','freshwater|saltwater|ice','a'),
 A('geo','litho','The lithosphere also forms the bottom of the ________.','lake|ocean|river','b'),
 A('link','volcano','Volcanic dust can block some of the ________ from reaching Earth’s surface.','rainfall|sunlight|gases','b'),
 A('mass','mass','Physical and chemical changes do not change the total ________ of matter.','mass|color|shape','a'),
 A('mix','filter','You cannot separate a solution using a ________.','condensation|filter|boiling','b'),
 A('mix','mixture','A combination of materials that keep their own properties is called a ________.','mixture|solution|solvent','a'),
 A('link','change','Some living things may ________ if conditions change too much.','grow|die|multiply','b'),
 A('air','salty','A very small amount of Earth’s water is ________.','freshwater|seawater|saltwater','a'),
 A('water','ground','Some precipitation soaks into the ground and becomes ________.','groundwater|rain|vapor','a'),
 A('chem','cheese','Milk curdling is an example of a ________ change.','chemical|reversible|physical','a'),
 A('link','green','The main source of greenhouse gases is burning ________.','electricity|fossil fuels|rocks','b'),
 A('air','salty','Most of the water on Earth is ________.','rainwater|saltwater|freshwater','b'),
 A('water','cycle','The water cycle has ________ start or finish.','no|two|one','a'),
 A('air','trap','The ________ traps some of the heat that leaves Earth to keep it warm.','atmosphere|hydrosphere|biosphere','a'),
 A('link','inter','The relationship among the spheres is called ________.','independent|interdependent|separate','b'),
 A('chem','chem','In a chemical change, the new substance has ________ properties from the original ones.','different|identical|the same','a'),
 A('water','precip','Water that falls from clouds as rain, sleet, snow or hail is called ________.','runoff|precipitation|evaporation','b'),
 A('water','evap','The process of liquid water changing to vapor is called ________.','freezing|condensation|evaporation','c'),
 A('chem','penny','Copper oxide forms when copper reacts with ________.','nitrogen|hydrogen|oxygen','c'),
 A('chem','rust','When iron combines with oxygen gas, the new substance that forms is ________.','rust|water|smoke','a'),
 A('air','gases','The atmosphere is made of mixed ________.','solids|liquids|gases','c'),
 A('geo','litho','The lithosphere is the ________ part of Earth.','middle|deepest|outer rocky','c'),
 A('water','cond','The process of vapor changing into liquid is called ________.','condensation|evaporation|melting','a'),
 A('air','hydro','The hydrosphere is made up of all the ________ on Earth.','water|soil|air','a'),
 A('water','cond','Water vapor in the air changes to liquid water when it ________.','cools|heats|freezes','a'),
 A('mass','mass','The law that says mass does not change in chemical or physical changes is the law of ________ of matter.','destruction|formation|conservation','c'),
 {...A('mix','juice','Clear apple juice is an example of a ________.','solution|cocktail|mixture','a'),note:['“Mixture” is also true, because every solution is a mixture. “Solution” is the best answer because it is more exact.','كلمة «مخلوط» صحيحة أيضًا لأن كل محلول مخلوط، لكن «محلول» أدق، وهي إجابة المدرسة.'],soft:2},
 A('air','uv','UV rays can cause a ________.','cold|burn|rash','b'),
 A('mix','juice','Fresh-squeezed orange juice is an example of a ________.','solvent|mixture|solution','b'),
 A('chem','penny','The copper oxide on old pennies has a ________ color.','blue|green|orange','b')
])
const WORDS=['Solvent','Greenhouse','Nitrogen','Runoff','Conservation','Bacteria','Thunderstorms','Solution','Precipitation','Vapor']
const B=(t,k,q,w)=>({t,k,q,o:WORDS,a:WORDS.indexOf(w),kind:'bank'})
put('B',[
 B('mix','solution','A mixture where substances are spread evenly is a ________.','Solution'),
 B('link','green','Certain gases in the atmosphere that trap heat are called ________ gases.','Greenhouse'),
 B('water','precip','Rain and snow are types of ________.','Precipitation'),
 B('chem','cheese','Cheese aging is caused by ________ in the cheese.','Bacteria'),
 B('air','gases','The most plentiful gases in the atmosphere are ________ and oxygen.','Nitrogen'),
 B('mass','mass','Mass stays the same in every change. This is the law of ________.','Conservation'),
 B('water','runoff','Fallen water that flows into streams and rivers is called ________.','Runoff'),
 B('water','vapor','Much of the water you cannot see is an invisible gas called water ________.','Vapor'),
 B('mix','solvent','In a solution, the substance that the solute dissolves in is called the ________.','Solvent'),
 B('link','volcano','________ are common after volcanic eruptions.','Thunderstorms')
])
const TERMS=['lithosphere','groundwater','solute','solvent','evaporation','condensation','chemical change','greenhouse gases']
const C=(t,k,q,l)=>({t,k,q,o:TERMS,a:'ABCDEFGH'.indexOf(l),kind:'match'})
put('C1',[
 C('chem','chem','A change that forms one or more new substances','G'),
 C('water','evap','Liquid water changing into water vapor','E'),
 C('water','cond','Water vapor cooling and changing back into liquid water','F'),
 C('water','ground','Water that soaks into the ground and is stored under Earth’s surface','B'),
 C('mix','solvent','The substance that does the dissolving (like water in salt water)','D'),
 C('geo','litho','The solid, rocky outer layer of Earth: the crust and upper mantle','A'),
 C('mix','solute','The substance that dissolves in a solution (like salt in salt water)','C'),
 C('link','green','Gases in the atmosphere that trap heat near Earth’s surface','H')
])
const PICS=['Physical change','Chemical change','Geosphere','Atmosphere','Hydrosphere','Biosphere','Hurricane','Conservation of mass']
const P=(t,k,q,l,alt)=>({t,k,q,o:PICS,a:'ABCDEFGH'.indexOf(l),alt,kind:'picture'})
put('C2',[
 P('geo','bio','Which sphere is this?','F','A leafy green plant'),
 P('air','gases','Which sphere is this?','D','Tiny circles around a cloud marked N, with the word nitrogen'),
 P('chem','phys','Chemical or physical change?','A','Ice cubes melting in a small puddle'),
 P('air','hydro','Which sphere is this?','E','Water falling and splashing'),
 P('geo','geos','Which sphere is this?','C','Three rocky peaks'),
 P('mass','mass','This supports the law of ________.','H','Iron 16 g plus oxygen 6 makes rust 22'),
 P('air','hurricane','Atmosphere + hydrosphere interaction:','G','A huge spiral of cloud seen from above'),
 P('chem','rust','Rusting is a ________ change.','B','An iron nail with patches on it'),
 P('chem','chem','Chemical or physical change?','B','A woman takes baked food out of a hot oven'),
 P('geo','bio','Which sphere is this?','F','An elephant')
])
SCI.filter(q=>q.sec==='C2').forEach((q,i)=>q.img=`sci/c2-${String(i+1).padStart(2,'0')}.webp`)
/* fix: the school's correction first, then two corrections that do not repair the sentence */
const D=(t,k,q,fix)=>({t,k,q,o:['True','False'],a:fix?1:0,fix,kind:'tf'})
put('D',[
 D('mix','hardmix','All mixtures can be separated easily.',['Some, like solutions, are hard to separate.','No mixture can ever be separated.','Only solutions are easy to separate.']),
 D('chem','nails','Shiny new nails are made of iron.'),
 D('geo','four','Earth has more than four major systems.',['Earth has four major systems (spheres).','Earth has only two major systems.','Earth has seven major systems.']),
 D('link','volcano','Thunderstorms never happen near volcanoes.',['They are common after eruptions.','Only snow falls near volcanoes.','Volcanoes stop all storms.']),
 D('geo','geos','The geosphere includes rocks and soil.'),
 D('air','hurricane','A hurricane is a small, slow-moving storm.',['It is a large, powerful storm.','It is a small, warm wind.','It is a kind of earthquake.']),
 D('geo','bio','The biosphere includes only plants.',['It includes all living things.','It includes only animals.','It includes rocks and soil.']),
 D('chem','clues','Giving off heat or a new smell can show a chemical change.'),
 D('water','sun','The Moon provides the main energy for the water cycle.',['The Sun provides the energy.','The wind provides the energy.','The clouds provide the energy.']),
 D('mix','filter','Filter paper can remove the solute from a solution.',['A filter cannot separate a solution.','A filter removes only the water.','A bigger filter can remove the solute.']),
 D('link','rocks','Rocks never change shape over time.',['Rocks change shape slowly over time.','Rocks change shape every day.','Only new rocks change shape.']),
 D('chem','rust','Rusting is a physical change.',['Rusting is a chemical change.','Rusting is not a change.','Rusting only changes the shape of iron.']),
 D('chem','phys','Breaking glass is a chemical change.',['It is a physical change.','It makes a new substance.','It is not a change.']),
 D('air','light','The atmosphere allows visible sunlight to pass through.'),
 D('link','gives','The hydrosphere provides water for the biosphere.'),
 D('chem','chem','A baked cake has the same properties as its raw ingredients.',['Baking forms new substances.','Baking only changes the shape.','A cake has no properties.']),
 D('mass','mass','Conservation of matter applies only to chemical changes.',['It applies to physical and chemical changes.','It applies only to physical changes.','It applies only to rusting.']),
 D('mix','gasdis','A gas can dissolve in a liquid.'),
 D('water','vapor','Steam and water vapor are always the same temperature.',['Steam is very hot; vapor in air can be cool.','Steam is always colder than vapor.','Water vapor is always boiling.']),
 D('mix','allmix','All solutions are mixtures, but not all mixtures are solutions.'),
 D('link','breathe','Living things release gases into the atmosphere.'),
 D('air','trap','Trapped heat helps keep Earth warm enough for life.'),
 D('mass','mass','Mass stays the same before and after a change.'),
 D('geo','bio','Earth is the only planet known to have a biosphere.'),
 D('chem','clues','A change in color can be evidence of a chemical change.'),
 D('air','salty','Humans can live by drinking only saltwater.',['Humans need freshwater.','Humans need only ice.','Humans do not need water.'])
])
const E=(t,k,q,model,points,start)=>({t,k,q,model,points,start,kind:'essay'})
put('E',[
 E('mass','mass','16 g of iron reacts with 6 g of oxygen to make rust. What is the mass of the rust? Which law does this show?',
  'The rust has a mass of 22 g (16 g + 6 g). This shows the law of conservation of mass: mass is not lost or gained in a chemical change.',
  [['I added 16 + 6 = 22','جمعت ١٦ + ٦ = ٢٢'],['I wrote the unit: grams (g)','كتبت الوحدة: جرام'],['I named the law of conservation of mass (matter)','ذكرت قانون حفظ الكتلة']],'The mass of the rust is … This shows the law of …'),
 E('mix','filter','Sara mixed sand, salt and water in a cup. Describe how she can get the sand and the salt back.',
  'First she pours the mix through a filter: the sand stays in the filter paper. Then she boils (or evaporates) the salt water: the water leaves as vapor and the salt is left behind.',
  [['Filter first: the sand stays in the paper','الترشيح أولًا: يبقى الرمل في الورقة'],['The salt goes through with the water','الملح يمرّ مع الماء'],['Boil or evaporate the water: the salt is left','نغلي الماء أو نبخّره فيبقى الملح']],'First, she … Then she …'),
 E('water','cycle','Explain how the atmosphere and the hydrosphere work together in the water cycle.',
  'The Sun heats water in the hydrosphere so it evaporates into the atmosphere as water vapor. In the atmosphere the vapor cools, condenses into clouds and falls back to the hydrosphere as precipitation.',
  [['The Sun heats water and it evaporates into the air','الشمس تسخّن الماء فيتبخر إلى الهواء'],['The vapor cools and condenses into clouds','يبرد البخار ويتكاثف سحبًا'],['It falls back as precipitation','يعود إلى الأرض هطولًا']],'The Sun heats … In the atmosphere, the vapor … Then it …')
])
/* Extra practice from the school workbook (same lessons, other sentences). Stars only: not part of the 100. */
const W=(t,k,q,o,a=0)=>({t,k,q,o:o.split('|'),a,kind:'choice',extra:true})
const WB=[
 W('chem','clues','Gas bubbles can be evidence of a ________ change.','chemical|physical|melting'),
 W('chem','chem','In a chemical change, the particles of matter ________ to form new substances.','rearrange|vanish|shrink'),
 W('chem','phys','Melting ice is a ________ change.','physical|chemical|new'),
 W('chem','chem','Baking a cake is a ________ change.','chemical|physical|magnetic'),
 W('chem','rust','Rusting is a ________ change.','chemical|physical|thermal'),
 W('chem','penny','When a copper penny turns green, it is a ________ change.','chemical|physical|magnetic'),
 W('mass','mass','A closed jar has a mass of 110 g. A reaction happens inside. Its mass is now ________.','110 g|100 g|120 g'),
 W('mass','mass','8 g of iron joins with 3 g of oxygen. The rust has a mass of ________.','11 g|5 g|24 g'),
 W('mix','hardmix','Iron ore is a ________ of different substances.','mixture|solution|solvent'),
 W('mix','hardmix','To get iron out of iron ore, factories use a lot of ________.','energy|water|filter paper'),
 W('mix','filter','To separate a solution, you use a ________ change.','physical|chemical|new'),
 W('mix','filter','Salt passes through filter paper because its particles are ________.','spread out evenly in the water|stuck to the paper|bigger than sand'),
 W('mix','gasdis','Fish can breathe because water has dissolved ________.','oxygen|salt|sand'),
 W('geo','bio','The part of Earth that includes all living things is the ________.','biosphere|geosphere|atmosphere'),
 W('geo','geos','The part of Earth that includes rocks, soil and sediments is the ________.','geosphere|hydrosphere|biosphere'),
 W('geo','litho','The lithosphere can reach more than ________ kilometers below continents.','200|100|50'),
 W('geo','litho','Below the lithosphere, the hot rock of the mantle can ________.','move and flow|freeze|disappear'),
 W('air','uv','UV rays are ________ to living things.','harmful|helpful|useful'),
 W('air','hurricane','________ are an example of the atmosphere and hydrosphere interacting.','Hurricanes|Rocks|Fossil fuels'),
 W('air','gases','The most plentiful gas in the atmosphere is ________.','nitrogen|helium|argon'),
 W('air','precip','The ________ of the air decides if rain or snow will fall.','temperature|color|smell'),
 W('link','rocks','Rock cliffs are worn away by the geosphere and the ________ interacting.','atmosphere|Moon|biosphere'),
 W('link','change','Mountains can change the ________ of moving air.','direction|color|smell'),
 W('link','green','More greenhouse gases trap ________ heat.','more|less|no'),
 W('link','volcano','A big volcanic eruption can ________ Earth’s surface for a few years.','cool|heat|paint'),
 W('link','gives','Living things get minerals from the ________.','geosphere|atmosphere|Sun'),
 W('water','vapor','Water vapor is ________ to the eye.','invisible|visible|cloudy'),
 W('water','vapor','What you see as steam are tiny water ________.','droplets|streams|crystals'),
 W('water','cond','Clouds are formed from cooled water ________.','vapor|ice|salt'),
 W('water','runoff','Water in streams and rivers flows into ________.','lakes and oceans|mountains|clouds'),
 W('water','sun','The Sun’s heat makes winds blow, and the wind moves ________.','clouds|mountains|rocks'),
 W('water','cond','Early in the morning the grass is wet but it did not rain. This is because of ________.','condensation|runoff|melting')
]
WB.forEach((q,i)=>q.id='WB.'+String(i+1).padStart(2,'0'))
