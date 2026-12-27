const ar=[
'عدّ الأصفار: الفاصلة تقفز لليمين قفزة لكل صفر. لو انتهت الأرقام أضف أصفارًا.',
'انظر للرقم على يمين المنزلة المطلوبة: ٥ أو أكثر نزيد واحدًا، أقل من ٥ نترك الرقم. ثم اضرب.',
'فكّك العدد الكبير إلى مئات وعشرات وآحاد. اضرب كل جزء ثم اجمع.',
'فكّك أحد العددين إلى عشرات وآحاد. اضرب في العشرات، ثم في الآحاد، ثم اجمع.',
'فكّك العدد المكوّن من رقمين إلى عشرات وآحاد، واضرب كل جزء، ثم اجمع.',
'خبّئ أصفار النهاية، اضرب الأرقام السهلة، ثم أعد كل الأصفار. والصفر في الوسط يحفظ مكانه.',
'عدّ الأصفار: الفاصلة تقفز لليمين قفزة لكل صفر. الأسّ يخبرك بعدد القفزات.',
'قرّب العدد العشري لأقرب عدد صحيح ثم اضرب.',
'اضرب بدون الفاصلة، ثم أعد نفس عدد المنازل العشرية من اليمين.',
'ابدأ من الحقيقة التي تعرفها. لو صغر أحد العددين عشر مرات يصغر الناتج عشر مرات.',
'ابحث عن حقيقة جدول الضرب المختبئة، ثم أعد الأصفار.',
'قرّب المقسوم عليه لأقرب عشرة، ثم اختر عددًا قريبًا يقبل القسمة عليه.',
'وزّع على مجموعات: ابدأ بعشر مجموعات أو خمس، ثم وزّع الباقي.',
'وزّع المئات أولًا، ثم العشرات، ثم الآحاد، واجمع الحصص.',
'عدّ الأصفار: الفاصلة تقفز لليسار قفزة لكل صفر. ضع صفرًا في أي مكان فارغ.',
'بدّل العدد بعدد قريب يقبل القسمة بسهولة. المطلوب تقدير وليس الناتج الدقيق.',
'حوّل العدد إلى أعشار واقسم، ثم أعد الناتج من أعشار إلى عدد عشري.',
'اضرب العددين في ١٠ أو ١٠٠ حتى يصبح المقسوم عليه عددًا صحيحًا، ثم اقسم.'
]
const code=q=>q.lesson.slice(0,3), idx=q=>lessons.indexOf(q.lesson)
const round=x=>+x.toFixed(8), places=x=>(String(x).split('.')[1]||'').length
const fmt=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:8})
const num=t=>parseFloat(String(t).replaceAll(',',''))
function numbers(q){
 if(q.pair)return q.pair
 let n=q.q.replaceAll(',','').replace('10²','100').replace('10³','1000').match(/\d+(?:\.\d+)?/g)?.map(Number)||[]
 return code(q)==='4.8'&&n.length===5?n.slice(-2):n.slice(0,2)
}
const isStory=q=>!!q.story||(!q.pair&&/[a-z]/i.test(q.options[0]))
const split=a=>[...String(a)].map((v,i)=>v*10**(String(a).length-i-1)).filter(Boolean)
const tail=n=>String(n).match(/0*$/)[0].length

/* ---- pictures that go with a solution ---- */
let J=null                                   // the one decimal-jump widget on the page
function jump(a,k,goal=k){                   // k > 0 jumps right, k < 0 jumps left
 let s=String(a).replace('.',''),pos=(String(a).split('.')[0]).length
 let end=pos+goal
 while(end<1){s='0'+s;pos++;end++}
 while(s.length<end)s+='0'
 J={s,pos,start:pos,end}
 return `<div class="jump" id="jump">${jumpTiles()}</div>`
}
function jumpTiles(){
 const {s,pos}=J
 return `<div class="tiles">${[...s].map((d,i)=>`<span class="${(i<pos-1&&+s.slice(0,i+1)===0)||(i>=pos&&+s.slice(i)===0)?'off':''}">${d}</span>`).join('')}<i style="left:${pos*38}px"></i></div><b class="now">${fmt(jumpValue())}</b>`
}
const jumpValue=()=>+(J.s.slice(0,J.pos)+'.'+(J.s.slice(J.pos)||0))
function area(big,parts){
 return `<div class="scroll"><table class="area"><tr><th>×</th>${parts.map(p=>`<th>${fmt(p)}</th>`).join('')}</tr><tr><th>${fmt(big)}</th>${parts.map(p=>`<td>${fmt(p*big)}</td>`).join('')}</tr></table></div>`
}
function shares(b,chunks){
 return `<div class="shares">${chunks.map((c,i)=>`<div style="flex:${Math.max(c,1)**.4}"><b>${fmt(c*b)}</b><small>${fmt(c)} × ${fmt(b)}</small></div>`).join('')}</div>`
}
function line(x,to,k){
 let lo=round(Math.floor(round(x/k))*k),hi=round(lo+k),p=(x-lo)/k*100
 return `<div class="line"><span class="${lo===to?'pick':''}">${fmt(lo)}</span><div><i style="left:${p}%"><b>${fmt(x)}</b></i></div><span class="${hi===to?'pick':''}">${fmt(hi)}</span></div>`
}
function scaled(rows){return `<div class="scaled">${rows.map(([a,m,x])=>`<span>${fmt(a)}</span><em>×${fmt(m)} →</em><b>${fmt(x)}</b>`).join('')}</div>`}

/* Every solution has exactly three steps (Math Puzzle needs them), a value, and usually a picture. */
function solve(q){
 let [a,b]=numbers(q), l=code(q), div=l[0]>=5, op=div?'÷':'×'
 let steps=[],value,visual='',story=null
 const add=(en,arabic,...math)=>steps.push({en,arabic,math:math.join('<br>')})
 if(q.id==='3.1-6'){
 add('Work out the left side.','احسب الطرف الأيسر.','27 × 1,000 = 27,000')
 add('Work out the right side.','احسب الطرف الأيمن.','270 × 10 = 2,700')
 add('The open mouth eats the bigger number.','الفم المفتوح يأكل العدد الأكبر.','27,000 > 2,700')
 return {steps,value:27000,visual,story}
 }
 if(['3.1-5','4.1-6'].includes(q.id)){
 value=round(b/a);let k=Math.log10(value)
 add('Find the missing number.','ابحث عن العدد الناقص.',fmt(a)+' × ? = '+fmt(b))
 add('Count the jumps.','عدّ القفزات حتى تصل.',Array.from({length:k+1},(_,i)=>fmt(round(a*10**i))).join(' → '))
 add(k+' jumps means '+k+' zeros.','عدد القفزات = عدد الأصفار.',fmt(a)+' × '+fmt(value)+' = '+fmt(b))
 return {steps,value,visual:jump(a,k),story}
 }
 value=round(div?a/b:a*b)
 if(isStory(q)&&q.id!=='4.8-8')story=div
  ?{en:'Sharing equally → divide',arabic:'نوزّع بالتساوي ← نقسم',math:fmt(a)+' ÷ '+fmt(b)}
  :{en:'Equal groups → multiply',arabic:'مجموعات متساوية ← نضرب',math:fmt(a)+' × '+fmt(b)}
 let expr=fmt(a)+' '+op+' '+fmt(b)
 if(['3.2','4.2','5.2','6.2'].includes(l)||q.id==='4.8-6'){
 const near=(x,k)=>Math.round(round(x/k))*k
 let ky=l==='5.2'?10:l==='3.2'?(b>=10?10:1):1, y=near(b,ky)
 let kx=div?y:l==='3.2'?(a>=100?100:10):1
 let x=div?(q.id==='5.2-6'?2400:q.id==='6.2-7'?80:near(a,y)):near(a,kx)
 value=div?x/y:x*y
 let moves=[[a,x,kx],[b,y,ky]].filter(([f,t])=>f!==t)
 add('“Estimate” means close, not exact.','«قدّر» تعني إجابة قريبة وليست دقيقة.',expr+' ≈ ?')
 add(div?'Swap for close, easy numbers.':'Round to the nearest friendly number.',div?'بدّل بأعداد قريبة وسهلة القسمة.':'قرّب لأقرب عدد سهل.',...moves.map(([f,t])=>fmt(f)+' ≈ '+fmt(t)))
 add('Now it is easy!','الآن الحساب سهل!',fmt(x)+' '+op+' '+fmt(y)+' = '+fmt(value))
 visual=moves.map(m=>line(...m)).join('')
 }else if(['3.1','4.1','6.1'].includes(l)){
 if(q.id==='3.1-7')[a,b]=[b,a]
 let k=Math.round(Math.log10(b)),z=k===1?'1 zero':k+' zeros'
 add('Count the zeros in '+fmt(b)+'.','عدّ الأصفار.',fmt(b)+' → '+z)
 add('Jump '+(div?'left':'right')+' '+k+(k===1?' time.':' times.'),div?'اقفز بالفاصلة لليسار بعدد الأصفار.':'اقفز بالفاصلة لليمين بعدد الأصفار.',Array.from({length:k+1},(_,i)=>fmt(round(a*10**(div?-i:i)))).join(' → '))
 add(div?'Dividing makes it smaller. ✓':'Multiplying makes it bigger. ✓',div?'القسمة على ١٠ تصغّر العدد. ✓':'الضرب في ١٠ يكبّر العدد. ✓',fmt(a)+' '+op+' '+fmt(b)+' = '+fmt(value))
 visual=jump(a,div?-k:k)
 }else if(l==='4.8'){
 let k=places(a)+places(b),x=round(a*10**places(a)),y=round(b*10**places(b))
 add('Start with the fact you know.','ابدأ بالحقيقة التي تعرفها.',fmt(x)+' × '+fmt(y)+' = '+fmt(x*y))
 add('One number is '+10**k+' times smaller.','أحد العددين أصغر '+(k===1?'عشر مرات':'مئة مرة')+'.',fmt(y)+' ÷ '+10**k+' = '+fmt(b))
 add('So the answer is '+10**k+' times smaller too.','إذن الناتج يصغر بنفس المقدار.',fmt(x*y)+' ÷ '+10**k+' = '+fmt(value))
 visual=jump(x*y,-k)
 }else if(!div&&(places(a)+places(b))){
 let k=places(a)+places(b),x=round(a*10**places(a)),y=round(b*10**places(b))
 add('Hide the decimal point and multiply.','خبّئ الفاصلة واضرب.',fmt(x)+' × '+fmt(y)+' = '+fmt(x*y))
 add('Count the digits after the point.','عدّ الأرقام بعد الفاصلة.',fmt(places(a)?a:b)+' → '+k+(k===1?' digit':' digits'))
 add('Put the point back: jump left '+k+'.','أعد الفاصلة: اقفز لليسار بنفس العدد.',fmt(x*y)+' → '+fmt(value))
 visual=jump(x*y,-k)
 }else if(!div&&tail(a)&&tail(b)){
 let za=tail(a),zb=tail(b),x=a/10**za,y=b/10**zb,z=za+zb
 add('Hide the zeros at the end.','خبّئ أصفار النهاية واضرب.',fmt(x)+' × '+fmt(y)+' = '+fmt(x*y))
 add('Count the zeros you hid.','عدّ الأصفار التي خبّأتها.',za+' + '+zb+' = '+z+' zeros')
 add('Put all the zeros back.','أعد كل الأصفار.',fmt(x*y)+' → '+fmt(value))
 visual=jump(x*y,z)
 }else if(!div){
 // break the larger number for 1-digit products, otherwise the shorter one (never a round one like 40)
 if(b<10||a<10){if(a<b)[a,b]=[b,a]}
 else if(split(b).length>1&&(String(b).length<=String(a).length||split(a).length===1))[a,b]=[b,a]
 let parts=split(a)
 add('Break '+fmt(a)+' into easy parts.','فكّك العدد إلى أجزاء سهلة.',fmt(a)+' = '+parts.map(fmt).join(' + '))
 add('Multiply each part.','اضرب كل جزء وحده.',...parts.map(p=>fmt(p)+' × '+fmt(b)+' = '+fmt(p*b)))
 add('Add the parts together.','اجمع النواتج.',parts.map(p=>fmt(p*b)).join(' + ')+' = '+fmt(value))
 visual=area(b,parts)
 }else if(l==='5.1'){
 let z=Math.min(tail(a),tail(b)),x=a/10**z,y=b/10**z,k=0
 while(x/10**(k+1)%y===0)k++
 let f=x/10**k
 z?add('Cross out the same zeros on both.','احذف نفس عدد الأصفار من العددين.',expr+' = '+fmt(x)+' ÷ '+fmt(y))
  :add('Find the hidden times-table fact.','ابحث عن حقيقة الجدول المختبئة.',fmt(x)+' = '+fmt(f)+' × '+fmt(10**k))
 add('Use the times table.','استخدم جدول الضرب.',fmt(f)+' ÷ '+fmt(y)+' = '+fmt(f/y),'<small>'+fmt(y)+' × '+fmt(f/y)+' = '+fmt(f)+'</small>')
 add(k?'Put the other zeros back.':'No zeros left. Done!',k?'أعد الأصفار الباقية.':'لا توجد أصفار باقية.',fmt(f/y)+(k?' × '+fmt(10**k):'')+(k?' = '+fmt(value):''))
 }else if(l==='6.5'){
 let m=10**places(b),x=round(a*m),y=round(b*m)
 add('Make the divisor whole: × '+m+' on both.','اضرب العددين في '+(m===10?'١٠':'١٠٠')+'.',expr+' = '+fmt(x)+' ÷ '+fmt(y))
 add('Now divide.','الآن اقسم.',fmt(x)+' ÷ '+fmt(y)+' = '+fmt(value))
 add('Check by multiplying.','تحقّق بالضرب.',fmt(value)+' × '+fmt(b)+' = '+fmt(a)+' ✓')
 visual=scaled([[a,m,x],[b,m,y]])
 }else if(l==='6.4'){
 let x=round(a*10),n=round(x/b)
 add('Think in tenths.','فكّر بالأعشار.',fmt(a)+' = '+fmt(x)+' tenths')
 add('Divide the tenths.','اقسم الأعشار.',fmt(x)+' ÷ '+fmt(b)+' = '+fmt(n)+' tenths')
 add('Change tenths back: jump left 1.','أعد الأعشار إلى عدد عشري.',fmt(n)+' tenths = '+fmt(value))
 visual=jump(n,-1)
 }else{
 // take out hundreds, then tens, then ones – a one-digit answer starts from five groups
 let chunks=value<10?(value>5?[5,value-5]:[value]):split(value)
 let left=a,rows=chunks.map(c=>{let take=c*b,r=`${fmt(b)} × ${fmt(c)} = ${fmt(take)}`;left-=take;return [r,left]})
 add('Start with easy groups.','ابدأ بمجموعات سهلة.',rows[0][0],'Left: '+fmt(a)+' − '+fmt(chunks[0]*b)+' = '+fmt(rows[0][1]))
 add(rows.length>1?'Share what is left.':'Nothing is left.',rows.length>1?'وزّع الباقي.':'لم يبقَ شيء.',...(rows.length>1?rows.slice(1).map(r=>r[0]+' → '+fmt(r[1])+' left'):['0 left']))
 add('Add the groups.','اجمع المجموعات.',(chunks.length>1?chunks.map(fmt).join(' + ')+' = ':'')+fmt(value),'<small>✓ '+fmt(value)+' × '+fmt(b)+' = '+fmt(a)+'</small>')
 visual=shares(b,chunks)
 }
 return {steps,value,visual,story}
}

/* Explain what probably went wrong with the chosen option. */
function why(q,j){
 if(q.id==='3.1-6')return ['Work out both sides first, then compare.','احسب كل طرف أولًا ثم قارن بينهما.']
 let v=solve(q).value,y=num(q.options[j]),[a,b]=numbers(q),r=round(y/v),p=Math.log10(r)
 let dec=!['3.1-5','4.1-6'].includes(q.id)&&(!Number.isInteger(v)||!Number.isInteger(y)||!Number.isInteger(a)||!Number.isInteger(b)),n=Math.abs(Math.round(p))
 const bare=x=>String(x).replace(/[.0]/g,''),sorted=x=>[...bare(x)].sort().join('')
 if(Math.abs(p-Math.round(p))<1e-9){
  let big=p>0
  return dec?[`Right digits! But the decimal point is ${n} ${n===1?'place':'places'} too far ${big?'right':'left'}.`,`الأرقام صحيحة! لكن الفاصلة بعيدة ${n===1?'خطوة':'خطوتين أو أكثر'} جهة ${big?'اليمين':'اليسار'}.`]
   :[`Right digits! But there ${n===1?'is 1 zero':'are '+n+' zeros'} too ${big?'many':'few'}.`,`الأرقام صحيحة! لكن عدد الأصفار ${big?'أكثر':'أقل'} من المطلوب.`]
 }
 if(y===round(a+b))return ['You added. This question needs '+(code(q)[0]>=5?'÷':'×')+'.','لقد جمعت العددين. راجع العملية المطلوبة.']
 if(bare(y)===bare(v))return ['Check the zeros: one is in the wrong place.','راجع الأصفار: يوجد صفر في غير مكانه.']
 if(sorted(y)===sorted(v))return ['Look closely: the digits are in the wrong order.','انتبه: الأرقام صحيحة لكن ترتيبها مختلف.']
 if(r===2||r===.5)return [`That is ${r===2?'double':'half'} the answer. Check your rounding.`,`هذا ${r===2?'ضعف':'نصف'} الإجابة. راجع التقريب.`]
 if(Math.abs(r-1)<.35)return ['So close! Check the last step again.','قريب جدًا! راجع آخر خطوة في الحساب.']
 return ['Try breaking it into smaller steps.',ar[idx(q)]]
}
