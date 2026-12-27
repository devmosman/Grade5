const ar=[
'حرّك الفاصلة يمينًا خطوة لكل صفر في قوة العشرة. لو انتهت الأرقام أضف أصفارًا.',
'حدّد المنزلة المطلوبة. لو الرقم على يمينها 5 أو أكثر زِدها واحدًا، ثم اضرب.',
'فكّك العدد الكبير إلى مئات وعشرات وآحاد. اضرب كل جزء ثم اجمع.',
'فكّك العامل الثاني إلى عشرات وآحاد. اضرب في العشرات كاملة ثم في الآحاد.',
'وزّع الضرب على العشرات والآحاد واجمع الناتجين.',
'حافظ على مكان الصفر وسط العدد. فكّك العدد حسب قيمة كل رقم.',
'كل ضربة في عشرة تحرّك الفاصلة خطوة لليمين. الأسّ يخبرك بعدد الخطوات.',
'قرّب العدد العشري لأقرب عدد صحيح ثم اضرب.',
'اضرب من غير الفاصلة، ثم أعد نفس عدد المنازل العشرية من اليمين.',
'قدّر حجم الإجابة أولًا. لو صغر عامل عشر مرات يصغر الناتج عشر مرات.',
'فكّر في جدول الضرب. ابحث عن عدد لو ضربته في المقسوم عليه يعطيك المقسوم.',
'اختر عددين قريبين يسهل قسمتهما. ابدأ بتقريب المقسوم عليه لأقرب عشرة.',
'وزّع بالتساوي. جرّب مجموعات من عشرة ثم أضف المجموعات المتبقية.',
'قسّم المبلغ إلى أجزاء سهلة تقبل القسمة، ثم اجمع حصصها.',
'القسمة على عشرة تحرّك الفاصلة لليسار خطوة. ضع صفرًا في أي مكان فارغ.',
'اختر مضاعفًا قريبًا يقبل القسمة بسهولة. المطلوب تقدير.',
'حوّل العدد إلى أعشار واقسم، ثم اكتب حصتك من الأعشار كعدد عشري.',
'اضرب العددين في نفس قوة العشرة حتى يصبح المقسوم عليه عددًا صحيحًا.'
]
const code=q=>q.lesson.slice(0,3), idx=q=>lessons.indexOf(q.lesson)
const round=x=>+x.toFixed(8), places=x=>(String(x).split('.')[1]||'').length
function numbers(q){
 if(q.pair)return q.pair
 let n=q.q.replaceAll(',','').replace('10²','100').replace('10³','1000').match(/\d+(?:\.\d+)?/g)?.map(Number)||[]
 return code(q)==='4.8'&&n.length===5?n.slice(-2):n.slice(0,2)
}
function solve(q){
 let [a,b]=numbers(q), l=code(q), div=l[0]>=5, op=div?'÷':'×'
 const step=(en,arabic,math)=>({en,arabic,math})
 let steps=[],value
 const add=(...args)=>steps.push(step(...args))
 if(q.id==='3.1-6'){
 add('Work out each side.','احسب كل طرف وحده.','27 × 1,000 = 27,000')
 add('Now check the other product.','احسب الطرف الثاني.','270 × 10 = 2,700')
 add('The wide side faces the larger number.','الفتحة الواسعة تواجه العدد الأكبر.','27,000 > 2,700')
 return {steps,value:27000}
 }
 if(['3.1-5','4.1-6'].includes(q.id)){
 value=round(b/a)
 add('Find the missing factor.','ابحث عن العامل الناقص.',a+' × ? = '+b)
 add('Count the jumps to the right.','عدّ خطوات الفاصلة لليمين.',Array.from({length:Math.log10(value)+1},(_,i)=>round(a*10**i)).join(' → '))
 add('Each jump multiplies by ten.','كل خطوة تعني الضرب في عشرة.',a+' × '+value+' = '+b)
 return {steps,value}
 }
 value=round(div?a/b:a*b)
 let expr=a+' '+op+' '+b
 if(['3.2','4.2','5.2','6.2'].includes(l)||q.id==='4.8-6'){
 const near=(x,k)=>Math.round(x/k)*k
 let y=l==='5.2'?near(b,10):l==='3.2'?near(b,b>=10?10:1):Math.round(b)
 let x=div?(q.id==='5.2-6'?2400:q.id==='6.2-7'?80:near(a,y)):l==='3.2'?near(a,a>=100?100:10):Math.round(a)
 value=div?x/y:x*y
 add('We need an estimate.','نحتاج إجابة تقريبية.',expr)
 add(div?'Pick a nearby multiple.':'Round to friendly numbers.',div?'اختر مضاعفًا قريبًا للمقسوم عليه.':'قرّب للأرقام الأسهل.',a+' → '+x+'   •   '+b+' → '+y)
 add('Calculate with the new numbers.','احسب بالأعداد الجديدة.',x+' '+op+' '+y+' = '+value)
 }else if(['3.1','4.1','6.1'].includes(l)){
 if(q.id==='3.1-7')[a,b]=[b,a]
 let k=Math.log10(b)
 add('Count the zeros.','عدّ أصفار قوة العشرة.',b+' = '+Array(k).fill(10).join(' × '))
 add(div?'Jump left.':'Jump right.',div?'حرّك الفاصلة لليسار.':'حرّك الفاصلة لليمين.',Array.from({length:k+1},(_,i)=>round(a*10**(div?-i:i))).join(' → '))
 add('Check by reversing the operation.','تحقّق بالعملية العكسية.',value+(div?' × ':' ÷ ')+b+' = '+a)
 }else if(!div&&(places(a)+places(b))){
 let k=places(a)+places(b),x=round(a*10**places(a)),y=round(b*10**places(b))
 add('Count decimal places.','عدّ المنازل العشرية في العاملين.',expr+'   •   '+places(a)+' + '+places(b)+' = '+k)
 add('Multiply as whole numbers.','اضرب كأعداد صحيحة.',x+' × '+y+' = '+x*y)
 add('Restore the decimal places.','أعد الفاصلة من اليمين.',x*y+' ÷ '+10**k+' = '+value)
 }else if(!div){
 if(b<10||a<10){if(a<b)[a,b]=[b,a]}
 else [a,b]=[b,a]
 let parts=[...String(a)].map((v,i)=>v*10**(String(a).length-i-1)).filter(Boolean)
 add('Split by place value.','فكّك العدد حسب قيمة كل رقم.',a+' = '+parts.join(' + '))
 add('Multiply each part.','اضرب كل جزء.',parts.map(p=>p+' × '+b+' = '+p*b).join('   •   '))
 add('Add the products.','اجمع النواتج.',parts.map(p=>p*b).join(' + ')+' = '+value)
 }else if(l==='6.5'||l==='6.4'){
 let m=l==='6.4'?10:10**places(b),x=round(a*m),y=l==='6.5'?round(b*m):b
 add(l==='6.5'?'Scale both numbers.':'Count tenths.',l==='6.5'?'اضرب العددين في نفس العدد.':'حوّل إلى أعشار.',l==='6.5'?expr+' = '+x+' ÷ '+y:a+' × '+m+' = '+x)
 add('Divide whole numbers.','اقسم الأعداد الصحيحة.',x+' ÷ '+y+' = '+round(x/y))
 add(l==='6.5'?'Check by multiplying.':'Change tenths back to units.',l==='6.5'?'تحقّق بالضرب.':'أعد الأعشار إلى وحدات.',l==='6.5'?value+' × '+b+' = '+a:round(x/y)+' ÷ '+m+' = '+value)
 }else{
 let p=Math.floor(value/10)*10||Math.min(5,value),r=value-p
 add('Find groups that fit.','ابدأ بمجموعات يسهل حسابها.',b+' × '+p+' = '+b*p)
 add('Share what remains.','وزّع الباقي.',a+' − '+b*p+' = '+b*r+'   •   '+b*r+' ÷ '+b+' = '+r)
 add('Count all groups and check.','اجمع المجموعات وتحقّق.',p+' + '+r+' = '+value+'   •   '+value+' × '+b+' = '+a)
 }
 return {steps,value}
}
