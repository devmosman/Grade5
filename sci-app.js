'use strict'
/* What makes the Science page different from the other subjects. The screens are in study.js. */
const SUB={
 id:'science',key:'orbit-science',name:'Science',nameAr:'العلوم',icon:'🔬',hero:'sci',hi:'Welcome back, scientist!',hiAr:'تعلّم، جرّب في المختبر، ثم أجب',mapAr:'ابدأ بالدرس، ثم المختبر، ثم الأسئلة',star:'Super scientist!',
 all:SCI,exam:SCI,examNote:'A 43 · B 10 · C 18 · D 26 · E 3',
 sec:{A:'Multiple choice',B:'Fill in the blank',C1:'Matching words',C2:'Matching pictures',D:'True or false',E:'Essay'},print:['A','B','D','E'],
 labName:'🧪 Lab',labTitle:'🧪 Science lab · المختبر',labAr:'توقّع أولًا، ثم جرّب، ثم فسّر ما رأيت.',
 mini:()=>[...shuffle(SCI.filter(q=>q.sec==='A')).slice(0,5),...shuffle(SCI.filter(q=>q.sec==='B')).slice(0,2),...shuffle(SCI.filter(q=>q.sec==='C1')).slice(0,1),...shuffle(SCI.filter(q=>q.sec==='C2')).slice(0,2),...shuffle(SCI.filter(q=>q.sec==='D')).slice(0,4),shuffle(ESSAYS)[0]],
 words:id=>Object.keys(GL).filter(w=>SCI.some(q=>q.t===id&&q.o&&(q.q+' '+(q.o[q.a]||'')).toLowerCase().includes(w))).slice(0,8),
 notes:`<ul><li><b>A40 (عصير التفاح الصافي):</b> إجابة المدرسة Solution. كلمة Mixture صحيحة علميًا أيضًا لأن كل محلول مخلوط، لذلك لا يحسبها التطبيق خطأ.</li><li><b>A32 وA43 (النقود الخضراء):</b> الكتاب يسمي الطبقة الخضراء «أكسيد النحاس»، وهذه إجابة الاختبار. علميًا، الأكسيد داكن، والطبقة الخضراء مركّب نحاس يتكوّن مع الهواء والرطوبة.</li><li>أرقام المحاكيات تقريبية للتعليم وليست قياسات حقيقية.</li></ul>`
}
const RUSH={
 spheres:{icon:'🌍',en:'Which sphere?',ar:'أي غلاف؟',bins:['⛰️ Geosphere','💧 Hydrosphere','🌬️ Atmosphere','🐘 Biosphere'],items:[['🌵 Cactus',3],['🪨 Rock',0],['🌊 Ocean',1],['💨 Air',2],['🐠 Fish',3],['🏖️ Sand',0],['🧊 Glacier',1],['🌫️ Nitrogen gas',2],['🍄 Mushroom',3],['⛰️ Mountain',0],['🏞️ River',1],['🫁 Oxygen we breathe',2],['🧒 A child',3],['🌋 Melted rock',0],['💧 Groundwater',1],['🐝 Bee',3]]},
 changes:{icon:'🔥',en:'Chemical or physical?',ar:'كيميائي أم فيزيائي؟',bins:['🧪 Chemical','✂️ Physical'],items:[['🔩 Iron rusts',0],['🧊 Ice melts',1],['🍞 Bread bakes',0],['📄 Paper is torn',1],['🔥 Wood burns',0],['🪟 Glass breaks',1],['🍳 An egg fries',0],['💧 Water freezes',1],['🧀 Milk curdles',0],['🪵 Wood is cut',1],['🪙 Copper turns green',0],['➰ A rubber band stretches',1]]},
 words:{icon:'🌧️',en:'Water cycle words',ar:'كلمات دورة الماء',bins:['⬆️ Evaporation','☁️ Condensation','🌧️ Precipitation','🏞️ Runoff'],items:[['A puddle dries in the sun',0],['Drops on a cold glass',1],['Snow falls',2],['Rain flows into a river',3],['Wet clothes get dry',0],['A cloud forms',1],['Hail falls',2],['Water runs down a hill',3],['Liquid → vapor',0],['Vapor → liquid',1],['Dew on the grass',1],['Sleet falls',2]]}
}
