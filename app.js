const $=s=>document.querySelector(s),modal=$('dialog'),key='ravaal-v1',num=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]),esc=s=>String(s??'').replace(/[<>&"']/g,c=>'&#'+c.charCodeAt()+';')
const iso=d=>d.toISOString().slice(0,10),date=s=>new Date(s+'T12:00:00Z'),add=(s,n)=>iso(new Date(+date(s)+n*86400000)),gap=(a,b)=>Math.round((date(a)-date(b))/86400000),now=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tehran'}).format(new Date()),fa=(d,opts={weekday:'long',day:'numeric',month:'long',year:'numeric'})=>Object.keys(opts).map(k=>date(d).toLocaleDateString('fa-IR',{[k]:opts[k],timeZone:'Asia/Tehran'})+(k==='weekday'&&opts.day?'،':'')).join(' '),sat=d=>add(d,-((date(d).getUTCDay()+1)%7))
let today=now(),day=today,page='today',filter='all',toastTimer
let db={start:today==='2026-12-28'?add(today,1):today,days:{},items:[],book:'فانوس‌بان',name:'محمد'}
try{db=JSON.parse(localStorage.getItem(key))||db}catch{}
TaskBank.seed(db)
const names={today:'امروز',inbox:'صندوق ورودی',study:'مطالعه فنی',health:'سلامت جسم و روان',write:'نویسندگی',report:'گزارش هفتگی'},short={...names,health:'سلامت',study:'درس',inbox:'صندوق'},ic={today:'calendar-days',inbox:'inbox',study:'book-open',health:'heart-pulse',write:'feather',report:'chart-no-axes-column'}
function svg(n,size=20){return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8">'+icons[n]+'</svg>'}
function btn(a,txt,cls='',title=''){return '<button type="button" data-a="'+a+'" class="'+cls+'" '+(title?'aria-label="'+title+'" title="'+title+'"':'')+'>'+txt+'</button>'}
const icon=(a,n,t)=>btn(a,svg(n,19),'icon',t),plus=(a,t)=>btn(a,svg('plus',18)+t,'primary'),bar=n=>'<div class="track"><div style="width:'+Math.min(100,n)+'%"></div></div>'
function notify(t){clearTimeout(toastTimer);$('#toast').textContent=t;$('#toast').style.display='block';toastTimer=setTimeout(()=>$('#toast').style.display='none',3000)}
function save(){try{localStorage.setItem(key,JSON.stringify(db))}catch{notify('ذخیره نشد. دسترسی مرورگر به حافظه را بررسی کن.');return false}return true}
const lessons=[
['مبانی جاوااسکریپت و تایپ‌اسکریپت',[
['مقدار، ارجاع و کپی در جاوااسکریپت','تفاوت انتساب، کپی سطحی و کپی عمیق را با یک سبد خرید توضیح بده.','آرایه‌ای از محصول‌ها با قیمت و موجودی بساز. یک کپی با spread بگیر و تغییر موجودی در شیء داخلی را بررسی کن.','تابعی بنویس که تعداد یک محصول را با شناسه تغییر بدهد، بدون تغییر آرایه اولیه. برای شناسه ناموجود هم تست بنویس.','چرا تغییر یک شیء داخل آرایه کپی‌شده روی آرایه اصلی اثر می‌گذارد؟ کدام ارجاع‌ها باید عوض شوند؟'],
['دامنه، Hoisting و Closure','رفتار var و let در حلقه را مقایسه کن و دو شمارنده مستقل بساز.'],
['متدهای آرایه و تبدیل داده','از فهرست دامنه‌ها یک گزارش گروه‌بندی‌شده بر اساس وضعیت تمدید بساز.'],
['صف رویداد و Promise','ترتیب اجرای تایمر و Promise را پیش‌بینی کن و درخواست‌های مستقل را موازی کن.'],
['مدیریت خطا و درخواست‌های هم‌زمان','برای جست‌وجوی کاربر، درخواست قبلی را لغو کن و خطای شبکه را نمایش بده.'],
['انواع داده و Narrowing در TypeScript','وضعیت دریافت داده را با union مدل کن و تمام شاخه‌ها را بررسی کن.'],
['Generics و مرور هفته اول','یک تابع گروه‌بندی تایپ‌دار بساز و خروجی‌اش را تست کن.']]],
['ری‌اکت و مدیریت وضعیت',[
['رندر و هویت کامپوننت‌ها','تأثیر key در مرتب‌سازی فرم‌های یک جدول را بررسی کن.'],['State و به‌روزرسانی دسته‌ای','با چند به‌روزرسانی پیاپی یک شمارنده بساز.'],['Effect و پاک‌سازی','تایمر و جست‌وجوی قابل لغو بساز.'],['Hooks سفارشی','منطق صفحه‌بندی جدول را جدا کن.'],['مدیریت فرم و اعتبارسنجی','فرم ورود دومرحله‌ای را با خطاهای سرور پیاده کن.'],['Context و Redux Toolkit','وضعیت فیلتر مشترک را به یک store منتقل کن.'],['پروژه مستقل React','یک جدول با جست‌وجو، مرتب‌سازی و صفحه‌بندی بساز.']]],
['Next.js و مرورگر',[
['SSR، CSR و تولید ایستا','برای صفحه خبر و حساب کاربر روش رندر انتخاب کن.'],['کامپوننت‌های سرور و کلاینت','مرز داده و تعامل را در یک صفحه دامنه مشخص کن.'],['دریافت داده و کش','به‌روز شدن فهرست بعد از تمدید دامنه را طراحی کن.'],['مسیریابی و وضعیت خطا','یک مسیر جزئیات با وضعیت بارگذاری و خطا بساز.'],['HTTP و شبکه','سفر یک درخواست را از تایپ آدرس تا پاسخ سرور شرح بده.'],['HTML، CSS و دسترس‌پذیری','یک فرم واکنش‌گرا و قابل استفاده با صفحه‌کلید بساز.'],['عملکرد و رندر مرورگر','علت رندر دوباره یک جدول را با پروفایلر پیدا کن.']]],
['معماری و مصاحبه',[
['طراحی معماری فرانت‌اند','پنل مدیریت دامنه را به ماژول تقسیم کن.'],['سیستم طراحی','API یک دکمه و فیلد فرم مشترک را طراحی کن.'],['تست واحد و یکپارچه','رفتار فرم ورود را در حالت خطا و موفقیت تست کن.'],['Playwright و مسیرهای اصلی','یک سناریوی تمدید گروهی بنویس.'],['امنیت در فرانت‌اند','در یک فرم آزمایشی، نمایش امن محتوای کاربر و مدیریت نشست را توضیح بده.'],['مصاحبه رفتاری','یک تصمیم فنی در ایرنیک را با نقش و نتیجه خودت تعریف کن.'],['مصاحبه فنی آزمایشی','یک مسئله جدول داده را در زمان محدود حل کن و تصمیم‌هایت را توضیح بده.'],['مرور نقاط ضعف','سه سؤال دشوار این ماه را دوباره جواب بده.'],['جمع‌بندی و سنجش آمادگی','یک مصاحبه آزمایشی کامل انجام بده و شکاف‌های باقی‌مانده را بنویس.']]]]
const topics=lessons.flatMap(x=>x[1]),uid=()=>crypto.randomUUID(),past=d=>Object.keys(db.days).filter(k=>k<d).sort().reverse()
const task=(cat,title,min,note='')=>({id:uid(),cat,title,min,note,done:false})
function outcome(r){
 if(r.rating==='تمرین بیشتر')return false
 return r.rating==='یاد گرفتم'||r.t.some(t=>t.lessonMain&&t.done)
}
// Preview later dates in sequence. Past days advance only on actual progress.
function next(d){
 let base=db.start>today?db.start:today
 for(const k of past(d)){
  const r=db.days[k]
  if(!topics[r.idx]||(!r.manual&&!r.rating&&!r.t.some(t=>t.cat==='study'&&!t.bankId&&t.done)))continue
  const after=outcome(r)||(!r.rating&&k>=today)
  const from=add(k,1)
  return Math.min(topics.length,r.idx+Number(after)+Math.max(0,gap(d,from>base?from:base)))
 }
 return Math.min(topics.length,Math.max(0,gap(d,base)))
}
// Upgrade older backups once. New tasks get their identity at creation.
const routine=(series,...args)=>({...task(...args),series})
function identify(r){
 for(const t of r.t){
  if((!t.auto && !t.lessonMain) || t.series || t.step!=null)continue
  if(t.cat==='health'&&t.title==='تمرین قدرتی در خانه')t.series='strength'
  if(t.cat==='health'&&t.title==='مطالعه کتاب توسعه فردی')t.series='reading'
  if(t.cat==='write'&&t.title.startsWith('نوشتن پیش‌نویس'))t.series='writing'
  if(t.cat==='study'&&t.title==='مرور مصاحبه و فرصت‌های شغلی')t.series='interview'
  if(t.cat==='study'&&topics[r.idx]){
   if(t.lessonMain||t.title===topics[r.idx][0])t.step=0
   else if(t.title.startsWith('تمرین عملی ·'))t.step=1
   else if(t.title.startsWith('کدنویسی بدون AI ·'))t.step=2
   else if(t.title==='مرور و ارزیابی روزانه')t.step=3
  }
 }
 return r
}
function generate(d,force){
 let idx=force??next(d),n=force==null?gap(d,db.start):0,l=topics[idx],t=[]
 if(n===-1)t=[task('study','مرور تفاوت مقدار و ارجاع',15,'یک مثال از تغییر شیء مشترک بنویس و خروجی را پیش‌بینی کن.'),routine('reading','health','مطالعه کتاب توسعه فردی',15),task('write','یادداشت ایده‌ای برای '+db.book,10),task('health','مرور روز و ثبت حال امشب',5,'در بخش سلامت، حال امروزت را ثبت کن.')]
 if(n>=0&&n<90){
 if(l)t=['یادگیری','تمرین عملی','کدنویسی بدون AI','مرور و ارزیابی'].map((s,i)=>task('study',[l[0],s+' · '+(idx?'حل یک مثال':'کپی سبد خرید'),s+' · '+(idx?'پیاده‌سازی مستقل':'تغییر تعداد محصول'),s+' روزانه'][i],45,[l[1],l[2]||'برای این تمرین، ورودی و خروجی نمونه و دو حالت مرزی مشخص کن. '+l[1],l[3]||'بدون کمک، راه‌حل را اجرا کن و با مثال نقض بررسی کن. '+l[1],l[4]||'مبحث «'+l[0]+'» را با یک مثال از کار خودت توضیح بده. نتیجه را در بخش درس ثبت کن.'][i]))
 else t.push(routine('interview','study','مرور مصاحبه و فرصت‌های شغلی',45))
 t.push(routine('strength','health','تمرین قدرتی در خانه',20),routine('reading','health','مطالعه کتاب توسعه فردی',15),routine('writing','write','نوشتن پیش‌نویس «'+db.book+'»',30))
 }
 if(l&&n>=0&&n<90){
  t[0].lessonMain=true
  for(let step=0;step<4;step++)t[step].step=step
 }
 t.forEach(x=>x.auto=true)
 return {idx:n<0||n>=90?null:idx,t,log:{}}
}
function record(d=day){
 if(!db.days[d]){
  db.days[d]=generate(d)
  if(d<today)db.days[d].previewOnly=true
 }
 return db.days[d]
}
// Only today's energy controls need the full pool, including recallable moves.
function ranked(d){
 record(d)
 return d<today?Priority.history(db,d,today):Priority.plan(db,d,today,false,d===today)
}
function syncMoves(){
 const r=db.days[today]
 if(!r)return
 // Once a suggestion actually enters today's list it gets a permanent identity.
 if(r.energy>50){
  const {active}=energyPlan(ranked(today),today)
  let slot=r.t.filter(t=>t.energySlot).length
  for(const {task:t,extra} of active){
   if(!extra)continue
   const {cat,title,min,note,bankId,basePriority,effort}=t
   r.t.push({...task(cat,title,min,note),bankId,basePriority,effort,energySlot:++slot})
  }
 }
 Priority.schedule(db,today)
}
function syncSchedule(){
 syncPlan()
 syncMoves()
}
const complete=t=>t.filter(x=>x.done).length,percent=t=>t.length?Math.round(complete(t)*100/t.length):0
function update(msg){syncSchedule();render();if(save()&&msg)notify(msg)}
function sidebar(){
 const pending=Priority.plan(db,today,today,true).filter(e=>!e.task.done).length
 let nav=k=>btn('go:'+k,svg(ic[k])+'<span>'+names[k]+'</span>'+(k==='inbox'&&pending?'<small>'+num(pending)+'</small>':''),k===page?'active':'')
 $('aside').innerHTML=`<div class="brand"><svg width="36" height="36" viewBox="0 0 36 36"><rect width="36" height="36" rx="11" fill="#245fdc"/><path d="M7 24l6-12m1 12 6-12m1 12 6-12" stroke="white" stroke-width="3.6" stroke-linecap="round"/></svg>روال</div><nav>${nav('today')+nav('inbox')}<p>مسیرهای من</p>${nav('study')+nav('health')+nav('write')}</nav><div class="foot"><div class="user"><span class="avatar">${esc(db.name[0])}</span><b>${esc(db.name)}</b>${icon('settings','settings','تنظیمات')}</div></div>`
 document.querySelectorAll('nav span').forEach((el,i)=>{if(innerWidth<=850)el.textContent=short[Object.keys(names)[i]]})
}
function header(){
 return '<header><h1>'+names[page]+'</h1><div class="push"></div>'+icon('alarms','bell','اعلان‌ها')+btn('settings',svg('settings',19),'mobile icon','تنظیمات')+(page==='today'?btn('go:report',svg(ic.report,18)+'<span class="hide">گزارش هفتگی</span>','outline report','گزارش هفتگی'):btn('go:today','امروز','outline'))+(page==='report'?'':plus('new',page==='inbox'?'ثبت ایده':'افزودن کار'))+'</header>'
}

function energyPlan(entries=ranked(day),date=day){
 const r=record(date)
 const choices=TaskBank.choices(db,date,entries,topics[r.idx]?.[0])
 return Priority.balance(entries,choices,r,date)
}
function energyControl(level){
 return `<section class="energy" aria-label="تنظیم انرژی امروز">
  <div class="energy-reading"><label for="energy">انرژی امروز</label><strong><span id="energy-value">${num(level)}</span><small>٪</small></strong></div>
  <div class="energy-scale" dir="ltr">
   <div class="battery"><span class="charge"></span><input type="range" id="energy" min="0" max="100" step="1" value="${level}" aria-label="انرژی امروز"></div>
   <div class="presets">${[15,50,100].map((n,i)=>btn('power:'+n,num(n)+'٪ '+['کم','معمولی','کامل'][i])).join('')}</div>
  </div></section>`
}
function paintMeter(n){
 const meter=$('.energy')
 meter.style.setProperty('--power',n+'%')
 meter.dataset.band=n<34?'low':n>74?'high':'normal'
 $('#energy-value').textContent=num(n)
 $('#energy').setAttribute('aria-valuetext',num(n)+' درصد')
}
function previewCard(e){
 const t=e.task
 const action=e.extra?'pickTask:'+t.bankId:'keep:'+t.id
 const label=e.extra?'افزودن به امروز':'برگرداندن به امروز'
 return `<button class="future-card ${t.cat} ${e.extra?'':'deferred'}" data-move="${t.id}" data-motion="${e.extra||t.energySlot?esc(t.bankId):t.id}" data-a="${action}" title="${label}" aria-label="${label}، ${esc(t.title)}">
 <span>${esc(t.title)}</span>${e.extra?'':'<span class="moved-mark">منتقل‌شده</span>'}<small>${svg(ic[t.cat],13)}${t.min?num(t.min)+' دقیقه':short[t.cat]}</small></button>`
}
function energyBoard(plan){
 const forecast=plan.columns.map((column,i)=>{
  const d=add(day,i+1)
  return `<div class="future-day"><button class="forecast-heading" data-a="day:${d}" title="نمایش برنامهٔ ${fa(d)}">${i?fa(d,{weekday:'long'}):'فردا'} <span>${fa(d,{day:'numeric'})}</span></button>${column.map(previewCard).join('')}</div>`
 }).join('')
 const minutes=plan.active.reduce((sum,e)=>sum+(e.task.done?0:e.task.min||0),0)
 const summary=plan.later.length?num(plan.later.length)+' کار منتقل شد':num(minutes)+' دقیقه باقی‌مانده'
 return `<div class="energy-head"><div class="line"><h2>برنامه امروز</h2><span class="count">${num(plan.active.length)}</span></div>
 <span class="energy-summary" aria-live="polite">${summary}</span></div>
 <div class="board"><section class="active-day">${rows(plan.active,'امروز')}</section>
 ${filter==='done'?'':'<section class="forecast" aria-label="پیشنهاد روزهای بعد"><div class="forecast-caption">روزهای بعد · کارهای منتقل‌شده و پیشنهادی</div><div class="forecast-grid">'+forecast+'</div></section>'}</div>`
}
function energyPage(entries){
 const plan=energyPlan(entries)
 return hero(plan.active)+calendar()+energyControl(plan.level)+'<div id="schedule">'+energyBoard(plan)+'</div>'+bank()
}
// Measure the current on-screen position, including any motion still underway.
// Retargeting an interrupted drag then starts exactly where the card was.
function moveCards(plan){
 const host=$('#schedule')
 const cards=()=>Array.from(host.querySelectorAll('[data-move],[data-task]'))
 const id=el=>el.dataset.motion||el.dataset.move||el.dataset.task
 const animate=!matchMedia('(prefers-reduced-motion: reduce)').matches
 const before=new Map(animate?cards().map(el=>[id(el),el.getBoundingClientRect()]):[])
 host.innerHTML=energyBoard(plan)
 if(!animate)return
 let order=0
 const changes=cards().map(el=>[el,before.get(id(el)),el.getBoundingClientRect()])
 for(const [el,a,b] of changes){
  if(!a||!a.width||!b.width)continue
  const x=a.left-b.left,y=a.top-b.top
  if(Math.abs(x)+Math.abs(y)<1)continue
  const across=Math.abs(x)>45
  const start='translate('+x+'px,'+y+'px) scale('+a.width/b.width+','+a.height/b.height+')'
  const frames=[{transform:start}]
  if(across)frames.push({transform:'translate('+x*.44+'px,'+(y*.44-12)+'px) scale('+(1+(a.width/b.width-1)*.44)+',1)',offset:.56,boxShadow:'0 9px 22px #183c7026'})
  frames.push({transform:'none'})
  el.style.zIndex=across?'2':'1'
  const animation=el.animate(frames,{duration:across?495:345,delay:across?Math.min(order++,5)*32:0,easing:'cubic-bezier(.2,.75,.22,1)',fill:'backwards'})
  animation.onfinish=()=>el.style.zIndex=''
 }
}
let energyFrame,energySave
function setEnergy(value){
 const input=$('#energy')
 input.value=value
 const n=+input.value
 const r=record()
 const previous=r.energy??50
 r.energy=n
 paintMeter(n)
 clearTimeout(energySave)
 energySave=setTimeout(save,180)
 const bucket=value=>Priority.capacity(value,input.baseSize)
 if(bucket(previous)===bucket(n))return
 syncMoves()
 cancelAnimationFrame(energyFrame)
 energyFrame=requestAnimationFrame(()=>{
  if(!input.isConnected)return
  const next=energyPlan()
  const signature=next.active.map(e=>e.task.id).join(',')
  if(input.dataset.plan===signature)return
  input.dataset.plan=signature
  moveCards(next)
  const temp=document.createElement('template')
  temp.innerHTML=hero(next.active)
  $('.progress').replaceWith(temp.content.querySelector('.progress'))
  if($('.bank'))$('.bank').outerHTML=bank()
 })
}
function bindEnergy(){
 const input=$('#energy')
 if(!input)return
 paintMeter(+input.value)
 input.baseSize=ranked(day).filter(e=>(!e.task.energyAdded&&!e.task.energySlot)||e.source!==day).length
 input.dataset.plan=energyPlan().active.map(e=>e.task.id).join(',')
 input.oninput=()=>setEnergy(input.value)
 input.onchange=()=>{clearTimeout(energySave);save()}
}
function keepToday(id){
 const r=record()
 if(!r.energyKeep?.includes(id)&&(r.energy<50||r.t.some(t=>t.id===id&&t.energySlot))){
  r.energyKeep??=[]
  r.energyKeep.push(id)
 }
}
// An energy suggestion becomes a real task only on explicit interaction.
function acceptExtra(t){
 const {cat,title,min,note,bankId,basePriority,effort}=t
 const accepted={...task(cat,title,min,note),bankId,basePriority,effort,energyAdded:true}
 record().t.push(accepted)
 return accepted
}

function hero(entries){
 const t=entries.map(e=>e.task)
 return `<section class="hero"><h2>${day===today?'سلام، '+esc(db.name)+'!':day===add(today,1)?'برنامه فردا':fa(day,{weekday:'long'})}</h2><p>${fa(day)}</p><div class="progress"><div class="line"><span>${num(complete(t))} از ${num(t.length)} کار انجام شده</span><b class="push">${num(percent(t))}٪</b></div>${bar(percent(t))}</div></section>`
}
function calendar(){
 let days=Array.from({length:7},(_,i)=>add(sat(day),i))
 return '<div class="week">'+icon('shift:-7','chevron-right','هفته قبل')+days.map((d,i)=>btn('day:'+d,'<span class="weekday">'+['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه'][i]+'</span><span class="weekday-short">'+'شیدسچپج'[i]+'</span><b>'+fa(d,{day:'numeric'})+'</b>','day '+(d===day?'on ':'')+(d===today?'now':''),fa(d))).join('')+icon('shift:7','chevron-left','هفته بعد')+'</div>'
}
function row(entry,index){
 const {task:t,important,late,misses,source,topic}=entry
 const suggested=index===0&&!t.done&&day===today&&page!=='inbox'
 const {state,destination}=entry
 const status=state==='moved'?'منتقل‌شده به '+(destination===today?'امروز':fa(destination,{day:'numeric',month:'short'})):
  state==='skipped'?'ردشده · اولویت پایین':'انجام نشد'
 const badge=state?'<span class="past-state '+state+'">'+status+'</span>':important?'<span class="urgent">مهم</span>':''
 const details=entry.routine?['هر روز']:(entry.extra||t.energySlot&&source===day)&&!suggested?['پیشنهادی']:[]
 if(!state&&!t.done&&(entry.move||entry.carriedFrom))details.push('منتقل‌شده از '+fa(entry.carriedFrom||entry.move.from,{day:'numeric',month:'short'}))
 if(suggested)details.push('پیشنهاد بعدی')
 if(!state&&late&&!t.done&&!(t.date>today))details.push(num(late)+' روز تأخیر')
 if(!state&&misses>=Priority.policy.missesPerPoint&&!t.done)details.push(num(misses)+' نوبت انجام نشده')
 if(source!==day&&t.step>0&&topics[topic])details.push(esc(topics[topic][0]))
 const hint=details.length?'<span class="reason '+(suggested?'suggested':'')+'">'+details.join(' · ')+'</span>':''

 return `<div data-task="${t.id}" data-motion="${entry.extra||t.energySlot?esc(t.bankId):t.id}" class="row ${t.done?'done':state?'past-open':''}">${btn('tick:'+t.id,svg('check',15),'check',t.done?'بازگرداندن کار':state?'ثبت انجام در '+fa(day):'انجام شد')}<button class="task" data-a="edit:${t.id}"><span>${badge}${esc(t.title)} ${t.alarm&&!t.done&&!state?'<small dir="ltr">'+svg("bell",14)+" "+num(esc(t.alarm))+"</small>":""}${hint}</span></button><span class="tag ${t.cat}">${svg(ic[t.cat],15)}${entry.scheduled&&page==='inbox'?fa(entry.scheduled,{day:'numeric',month:'short'}):short[t.cat]}</span><span class="duration">${t.min?svg('clock-3',15)+num(t.min)+' دقیقه':''}</span>${icon('edit:'+t.id,'ellipsis','جزئیات و ویرایش')}</div>`
}
function rows(t,title){
 let f=filter==='all'?t:t.filter(x=>filter==='done'?x.task.done:!x.task.done)
 return '<div class="line tools"><h2>'+title+'</h2><span class="count">'+num(t.length)+'</span><div class="push"></div>'+btn('filter',svg('list-filter',17)+({all:'همه کارها',open:'باقی‌مانده',done:'انجام‌شده'}[filter]),'pick')+'</div>'+(f.length?f.map(row).join(''):'<div class="empty">'+svg(page==='inbox'?'inbox':'circle-check-big',36)+(filter!=='all'?'کاری با این وضعیت وجود ندارد.':page==='inbox'?'صندوق خالی است. هر چیزی که می‌خواهی بعداً به آن فکر کنی اینجا بنویس.':'برای این روز کاری ثبت نشده.')+'</div>')+btn('new',svg('plus',20)+'افزودن کار','addline')
}
let bankTab='featured'
function optionsForDay(){
 const category=page==='today'?null:page
 const entries=ranked(day)
 if(day===today)entries.push(...energyPlan(entries).active.filter(e=>e.extra))
 return TaskBank.choices(db,day,entries,topics[record().idx]?.[0],category)
}
function bank(){
 if(day<today||filter==='done')return ''
 const choices=optionsForDay()
 const groups=Object.keys(TaskBank.groups).filter(k=>page==='today'||TaskBank.groups[k].cat===page)
 const labels={featured:'منتخب روز',...Object.fromEntries(groups.map(k=>[k,TaskBank.groups[k].label])),all:'همه'}
 if(!(bankTab in labels))bankTab='featured'
 const seen=new Set()
 const list=choices.filter(t=>{
  if(bankTab==='all')return true
  if(bankTab!=='featured')return t.group===bankTab
  if(seen.has(t.group))return false
  seen.add(t.group)
  return true
 })
 const tabs=Object.entries(labels).filter(([k])=>groups.length>1||k==='all'||k==='featured')
  .map(([k,label])=>'<button data-a="bank:'+k+'" aria-pressed="'+(k===bankTab)+'">'+label+'</button>').join('')
 const cards=list.map(t=>'<article data-bank="'+t.bankId+'"><div class="bank-copy"><div class="bank-meta">'+
  svg(ic[t.cat],15)+TaskBank.groups[t.group].label+' · '+num(t.min)+' دقیقه</div><h3>'+esc(t.title)+'</h3><p>'+esc(t.note)+'</p></div>'+
  btn('pickTask:'+t.bankId,svg('plus',17)+'افزودن','bank-add','افزودن '+esc(t.title))+'</article>').join('')
 return '<section class="bank"><div class="line"><h2>پیشنهادهای بیشتر</h2><span class="count">'+num(choices.length)+'</span></div>'+
  '<p class="muted">هر کدام را که انتخاب کنی، به برنامهٔ همین روز اضافه می‌شود.</p>'+
  '<div class="bank-tabs" role="group" aria-label="نوع پیشنهاد">'+tabs+'</div>'+
  (cards||'<p class="muted">همهٔ کارهای این بخش در برنامه‌اند.</p>')+'</section>'
}
function pickTask(key){
 const option=optionsForDay().find(t=>t.bankId===key)
 if(!option)return
 const {cat,title,min,note,bankId,basePriority,effort}=option
 const picked={...task(cat,title,min,note),bankId,basePriority,effort}
 const selectedDay=day
 const apply=()=>{
  const tasks=record(selectedDay).t
  if(tasks.some(t=>t.bankId===bankId))return
  tasks.push(picked)
  if(selectedDay===today&&day===today)keepToday(picked.id)
  update('به برنامه اضافه شد')
 }
 if(!document.startViewTransition||matchMedia('(prefers-reduced-motion: reduce)').matches)return apply()
 function markCards(){
  const cards=document.querySelectorAll('[data-bank],[data-task]')
  for(const card of cards){
   const {bank,task}=card.dataset
   card.style.viewTransitionName=bank===key||task===picked.id?'picked-task':'card-'+(bank||task)
  }
  return cards
 }
 markCards()
 let after
 const transition=document.startViewTransition(()=>{
  apply()
  after=markCards()
 })
 transition.finished.then(()=>{for(const card of after||[])card.style.viewTransitionName=''})
}
function render(){
 sidebar()
 const entries=page==='today'?ranked(day):null
 let body=page==='today'&&day===today?energyPage(entries):page==='today'?hero(entries)+calendar()+rows(entries,day===today?'برنامه امروز':(day>today?'پیش‌بینی ':'')+fa(day,{day:'numeric',month:'long'}))+(day!==today?btn('go:today','برگشت به امروز','quiet'):'')+bank():page==='inbox'?'<form class="quick line" id="quick"><input aria-label="یادداشت سریع" placeholder="چی توی ذهنته؟" maxlength="250" required><label><input type="checkbox" name="daily">هر روز</label><button class="primary">'+svg('plus',17)+'ثبت</button></form>'+rows(Priority.plan(db,today,today,true),'یادداشت‌ها'):page==='report'?report():area()
 $('main').innerHTML='<div class="wrap">'+header()+body+'</div>'
 bindEnergy()
 if($('#quick'))$('#quick').onsubmit=e=>{e.preventDefault();let s=$('#quick input').value.trim();if(!s)return;
 const t=task('inbox',s,0)
 const daily=e.target.elements.daily.checked
 if(daily){addRoutine(t,today);keepToday(t.id)}
 else db.items.unshift(t)
 filter='all';update(daily?'از امروز هر روز تکرار می‌شود':'در صندوق ثبت شد');$('#quick input').focus()}
}

function area(){
 let rec=record(),log=rec.log,i=rec.idx,l=topics[i],t=(day===today?energyPlan().active:ranked(day)).filter(x=>x.task.cat===page),intro='',below=''
 if(page==='study'){
 const history=Object.keys(db.days).sort().reverse().filter(d=>db.days[d].rating||db.days[d].t.some(x=>x.cat==='study'&&x.done))
 intro=`<div class="panel tinted"><span class="muted">آمادگی مصاحبه فرانت‌اند · ${i==null?(gap(day,db.start)===-1?'آمادگی برای فردا':'خارج از برنامه'):i>=topics.length?'پایان مسیر': 'مبحث '+num(i+1)+' از '+num(topics.length)}</span><h2>${l?l[0]:i===null?'مرور آزاد':'مرور مصاحبه'}</h2><p>${l?l[1]:gap(day,db.start)===-1?'جلسه اول فردا شروع می‌شود. امشب فقط یک مرور کوتاه داری.':'از نقشه مسیر، موضوعی برای تمرین انتخاب کن.'}</p><div class="line">${gap(day,db.start)===-1?btn('shift:1','مشاهده درس فردا','primary'):btn('rate',svg('list-checks',18)+(rec.rating?'ویرایش ارزیابی':'ثبت ارزیابی'),'primary')}${rec.rating?'<span>'+esc(rec.rating)+' · '+num(rec.score)+' از ۱۰۰</span>':''}</div>${rec.next!=null?'<p class="muted">جلسه بعد · '+(topics[rec.next]?.[0]||'جمع‌بندی')+'</p>':''}</div>`
 let k=-1
 below='<div class="panel"><h2>نقشه مسیر</h2><p class="muted">با تیک درس اصلی به مبحث بعد می‌روی. برای تکرار، در ارزیابی «تمرین بیشتر» را انتخاب کن. روزهای آینده پیش‌بینی‌اند و اگر درس را تمام نکنی، فردا ادامه‌اش می‌دهی.</p>'+lessons.map(([title,group])=>'<details '+(group.includes(l)?'open':'')+'><summary>'+title+'</summary>'+group.map(([s])=>{k++;let done=history.some(d=>db.days[d].idx===k&&outcome(db.days[d]));return '<div class="topic">'+svg(done?'circle-check-big':'book-open',16)+s+'<span class="push"></span>'+(k===i?'<b>درس روز</b>':btn('choose:'+k,'انتخاب','quiet'))+'</div>'}).join('')+'</details>').join('')+'</div><h2>سابقه مطالعه</h2>'+history.map(d=>{let a=db.days[d];return '<details><summary>'+fa(d,{day:'numeric',month:'long'})+' · '+(topics[a.idx]?.[0]||'مرور آزاد')+'</summary><p class="note">'+esc(a.t.filter(t=>t.cat==='study'&&t.done).map(t=>t.title).join('\n'))+'</p><p>'+esc(a.rating||'بدون ارزیابی')+(a.rating?' · '+num(a.score)+' از ۱۰۰':'')+'</p><p class="note">'+esc(a.comment)+'</p></details>'}).join('')+(!history.length?'<p class="muted">جلسات انجام‌شده اینجا ثبت می‌شوند.</p>':'')
 }else{
 let h=page==='health'
 intro='<div class="panel tinted"><div class="line"><h2>'+(h?'حال امروزت چطوره؟':'پیش‌نویس «'+esc(db.book)+'»')+'</h2>'+btn('log',svg('pencil',16)+(h?'ثبت وضعیت':'ثبت نوشته'),'outline push')+'</div><p class="note">'+(h?['خواب '+(log.sleep!=null?num(log.sleep)+' ساعت':'—'),'حال روحی '+(log.mood!=null?num(log.mood)+' از ۱۰':'—'),'مطالعه '+(log.pages!=null?num(log.pages)+' صفحه':'—'),'بازی و اینستاگرام '+(log.screen!=null?num(log.screen)+' دقیقه':'—')].join('   ·   '):'تعداد کلمات این روز   '+num(log.words??0)+'   ·   مجموع نوشته‌ها   '+num(Object.values(db.days).reduce((n,r)=>n+(r.log.words||0),0)))+'</p><div class="note">'+esc(log[page])+'</div></div>'
 below='<h2>روزهای قبل</h2>'+ (past(day).filter(d=>{let z=db.days[d].log;return z[page]||(h?[z.sleep,z.pages,z.mood,z.screen].some(n=>n!=null):z.words!=null)}).map(d=>{let z=db.days[d].log;return '<div class="line tools">'+btn('day:'+d,fa(d,{day:'numeric',month:'long'}),'quiet')+'<span class="note">'+(h?'خواب '+num(z.sleep??'—')+' ساعت · حال '+num(z.mood??'—')+' از ۱۰':num(z.words??0)+' کلمه')+'</span></div><p class="note">'+esc(z[page])+'</p>'}).join('')||'<p class="muted">هنوز گزارشی برای روزهای قبل ثبت نشده.</p>')
 }
 return '<div class="line">'+icon('shift:-1','chevron-right','روز قبل')+fa(day)+icon('shift:1','chevron-left','روز بعد')+(day!==today?btn('back','امروز','quiet'):'')+'</div>'+intro+rows(t,'کارهای روز')+bank()+below
}
function report(){
 const a=sat(day),wk=start=>Array.from({length:7},(_,i)=>add(start,i)),tasks=d=>(d===today?energyPlan(ranked(d),d).active:d<today?Priority.history(db,d,today):Priority.plan(db,d,today)).map(e=>e.task)
 function stats(days){
 let rs=days.map(d=>db.days[d]).filter(Boolean),done=days.flatMap(tasks).filter(x=>x.done),vals=k=>rs.map(x=>x.log[k]).filter(v=>v!=null),sum=k=>vals(k).reduce((a,b)=>a+b,0),avg=arr=>arr.length?num(Math.round(arr.reduce((a,b)=>a+b,0)/arr.length*10)/10):'—'
 return [num(done.length),num(done.filter(x=>x.cat==='study').reduce((a,x)=>a+x.min,0)),num(new Set(rs.filter(x=>outcome(x)&&topics[x.idx]).map(x=>x.idx)).size),avg(rs.filter(x=>x.rating).map(x=>x.score)),num(sum('words')),num(sum('pages')),avg(vals('sleep')),avg(vals('mood')),avg(vals('screen'))]
 }
 let curr=stats(wk(a)),prev=stats(wk(add(a,-7)))
 return '<div class="line">'+icon('shift:-7','chevron-right','هفته قبل')+fa(a,{day:'numeric',month:'long'})+' تا '+fa(add(a,6),{day:'numeric',month:'long'})+icon('shift:7','chevron-left','هفته بعد')+'</div><div class="panel"><h3>کارهای انجام‌شده</h3><div class="bars">'+wk(a).map((d,i)=>{let t=tasks(d);return '<div>'+num(complete(t))+'<i style="height:'+percent(t)+'px"></i>'+['ش','ی','د','س','چ','پ','ج'][i]+'</div>'}).join('')+'</div><small>ارتفاع ستون، درصد تکمیل کارهای همان روز است.</small></div><div class="stat"><b>شاخص</b><b>این هفته</b><b>هفته قبل</b></div>'+['کار انجام‌شده','دقایق درس¹','مبحث یادگرفته','ارزیابی از ۱۰۰','کلمه نوشته‌شده','صفحه مطالعه','میانگین خواب (ساعت)','میانگین حال از ۱۰','تفریح دیجیتال (دقیقه در روز)'].map((s,i)=>'<div class="stat"><span>'+s+'</span><b>'+curr[i]+'</b><span>'+prev[i]+'</span></div>').join('')+'<p class="note">¹ مجموع زمان تعیین‌شده برای درس‌های تیک‌خورده. میانگین‌ها فقط از روزهایی محاسبه می‌شوند که داده ثبت کرده‌ای.</p>'
}
function openBox(title,html,submit,extra='',label='ذخیره'){
 modal.innerHTML='<form><div class="line"><h2>'+title+'</h2><span class="push"></span>'+icon('close','x','بستن')+'</div>'+html+(submit?'<div class="line actions">'+extra+'<span class="push"></span>'+btn('close','انصراف','outline')+'<button class="primary">'+label+'</button></div>':'')+'</form>'
 modal.querySelector('form').onsubmit=e=>{e.preventDefault();if(!submit)return;let data=Object.fromEntries(new FormData(e.target));if(submit(data)===false)return;modal.close();update()}
 modal.showModal()
}
const field=(title,k,v='',extra='')=>'<label>'+title+'<input name="'+k+'" value="'+esc(v)+'" '+extra+'></label>',areaText=(title,k,v)=>'<label>'+title+'<textarea name="'+k+'">'+esc(v)+'</textarea></label>',number=(title,k,v,max=99999,step=1)=>field(title,k,v??'','type="number" min="0" max="'+max+'" step="'+step+'"')
let target,targetDay,targetRoutine,targetMove
function locate(id){
 if(id.startsWith('extra-'))return energyPlan().active.find(e=>e.task.id===id)
 const list=page==='inbox'?Priority.plan(db,today,today,true):ranked(day)
 return list.find(e=>e.task.id===id)
}
function repeatField(daily){
 return '<fieldset class="repeat"><legend>تکرار</legend>'+
  [['once','فقط همین روز'],['daily','هر روز']].map(([value,label])=>
   '<label><input type="radio" name="repeat" value="'+value+'" '+((value==='daily')===daily?'checked':'')+'><span>'+label+'</span></label>'
  ).join('')+'</fieldset>'
}
function forgetMoves(id){
 for(const r of Object.values(db.days)){
  if(r.moves)r.moves=r.moves.filter(m=>m.id!==id)
 }
}
function removeSingle(t,source){
 forgetMoves(t.id)
 if(t.cat==='inbox')db.items=db.items.filter(x=>x.id!==t.id)
 else if(db.days[source])db.days[source].t=db.days[source].t.filter(x=>x.id!==t.id)
}
function addRoutine({id,cat,title,note,min,alarm,done,bankId,effort,basePriority},start){
 db.routines??=[]
 db.routines.push({id,cat,title,note,min,alarm,start,bankId,effort,basePriority,checks:done?{[start]:true}:{}})
}
function stopRoutine(routine,d){
 if(d===routine.start)db.routines=db.routines.filter(r=>r!==routine)
 else routine.until=d
}
function edit(id){
 const entry=id&&locate(id)
 targetRoutine=entry?.routine
 targetMove=entry?.move
 const planned=entry?.scheduled||entry?.source||day
 targetDay=entry?.source||day
 const inbox=page==='inbox'||entry?.task.cat==='inbox'
 let t=id?entry.task:task(inbox?'inbox':page==='today'?'study':page,'',0)
 target=t
 const custom=targetRoutine||(!t.auto&&!t.series&&!t.lessonMain&&t.step==null)
 const category=inbox?'':'<label>مسیر<select name="cat">'+['study','health','write'].map(c=>'<option value="'+c+'" '+(c===t.cat?'selected':'')+'>'+names[c]+'</option>').join('')+'</select></label>'
 const schedule=inbox&&!targetRoutine
  ?field('تاریخ شروع (میلادی، اختیاری)','date',entry?.scheduled||t.date,'type="date"')+btn('schedule','امروز','quiet')+btn('tomorrow','فردا','quiet')+btn('unschedule','بدون تاریخ','quiet')
  :'<p class="muted">'+fa(planned)+'</p>'
 const form=field('عنوان','title',t.title,'autofocus required maxlength="250" pattern=".*\\S.*"')+
  areaText('توضیحات','note',t.note)+'<div class="line">'+category+number('مدت (دقیقه)','min',t.min||'',1440)+'</div>'+
  (custom?repeatField(!!targetRoutine):'')+
  (targetRoutine?'<small>ویرایش مشخصات برای همهٔ روزهاست. با انتخاب «فقط همین روز» تکرار از فردای این تاریخ متوقف می‌شود.</small>':
   inbox?'<small>تکرار روزانه بدون تاریخ شروع، از امروز آغاز می‌شود.</small>':'')+
  field('زمان یادآوری (تهران)','alarm',t.alarm,'type="time"')+schedule+
  (entry?.move?'<p class="muted">تاریخ اولیهٔ کار · '+fa(entry.due)+'</p>':'')
 openBox(id?'جزئیات کار':inbox?'ثبت در صندوق':'افزودن کار',form,data=>{
 if(entry?.extra){t=acceptExtra(t);target=t}
 const daily=data.repeat==='daily'
 delete data.repeat
 data.title=data.title.trim()
 data.min=+data.min
 if(daily){
  const start=data.date||planned
  delete data.date
  if(targetRoutine)Object.assign(targetRoutine,data)
  else{
   if(id)removeSingle(t,targetDay)
   if(start===today&&day===today)keepToday(t.id)
   addRoutine({...t,...data},start)
  }
  filter='all'
  return
 }
 if(targetRoutine){
  stopRoutine(targetRoutine,targetDay)
  const single={...task(t.cat,data.title,data.min),...data,done:t.done,bankId:t.bankId,basePriority:t.basePriority,effort:t.effort}
  if(inbox)db.items.unshift({...single,date:targetDay})
  else record(targetDay).t.push(single)
  filter='all'
  return
 }
 if(inbox&&data.alarm&&!data.date){alert("اول تاریخ یادآوری را انتخاب کن.");return false}
 if(t.lessonMain&&data.note!==t.note)t.customNote=data.note
 if(inbox&&entry?.move){
  if(data.date===entry.scheduled)data.date=t.date
  else{
   forgetMoves(t.id)
   if(data.date)t.originalDue=entry.due
   if(data.date===today)keepToday(t.id)
  }
 }
 if(inbox&&data.date!==t.date){
  delete t.completedOn
  if(!data.date)delete t.originalDue
  else if(t.date&&t.date<today&&t.date<data.date)t.originalDue=t.originalDue||t.date
  else if(data.date<t.originalDue)delete t.originalDue
 }
 delete t.checkedSuggestion
 Object.assign(t,data,{auto:false})
 if(!id){if(inbox)db.items.unshift(t);else record().t.push(t);if(day===today)keepToday(t.id)}
 filter='all'
 },id?btn('delete',svg('trash-2',18),'icon red','حذف کار'):'')
}

function syncPlan(){
 for(const d of Object.keys(db.days).sort()){
  const r=identify(db.days[d])
  if(r.idx==null)continue
  const main=r.t.find(t=>t.cat==='study'&&t.title===topics[r.idx]?.[0])
  if(main&&main.auto)main.lessonMain=true
  if(d>=today&&!r.manual&&!r.rating&&!r.t.some(t=>t.cat==='study'&&!t.bankId&&t.done)){
   const idx=next(d)
   if(idx!==r.idx){
    const suggested=generate(d,idx).t.filter(t=>t.cat==='study')
    const prev=r.t.filter(t=>t.cat==='study'&&(t.auto||t.lessonMain))
    const retained=r.t.filter(t=>t.cat!=='study'||!t.auto&&!t.lessonMain)
    suggested.forEach((t,i)=>{
     if(prev[i]?.alarm)t.alarm=prev[i].alarm
     if(prev[i]?.lessonMain&&!prev[i].auto){t.min=prev[i].min;t.auto=false;t.customNote=prev[i].customNote??prev[i].note;t.note=t.customNote+'\n'+t.note}
    })
    r.t=[...suggested,...retained];r.idx=idx;delete r.removedSteps
   }
  }
  delete r.next
  if(topics[r.idx]&&(r.rating||outcome(r)))r.next=Math.min(topics.length,r.idx+Number(outcome(r)))
 }
}
function assessment(){
 let a=record()
 openBox('ارزیابی روزانه','<p class="muted">امتیاز خودت را از ۱۰۰ وارد کن. اگر به تمرین نیاز داری، مبحث را فردا ادامه می‌دهی.</p>'+field('امتیاز','score',a.score??'','type="number" min="0" max="100" required')+'<label>نتیجه<select name="rating">'+['تمرین بیشتر','یاد گرفتم'].map(x=>'<option '+(x===(a.rating||(outcome(a)?'یاد گرفتم':'تمرین بیشتر'))?'selected':'')+'>'+x+'</option>').join('')+'</select></label>'+areaText('چه چیزی یاد گرفتی؟ چه چیزی مانده؟','comment',a.comment),v=>{Object.assign(a,v,{score:+v.score});})
}
function logEntry(){
 let z=record().log
 openBox(page==='health'?'ثبت وضعیت روز':'ثبت پیشرفت کتاب',(page==='health'?'<div class="line">'+number('خواب (ساعت)','sleep',z.sleep,24,.25)+number('حال از ۱۰','mood',z.mood,10)+'</div><div class="line">'+number('صفحات مطالعه','pages',z.pages)+number('بازی و اینستاگرام (دقیقه)','screen',z.screen,1440)+'</div>':number('کلمات نوشته‌شده در این روز','words',z.words))+areaText(page==='health'?'یادداشت روز':'کجا متوقف شدی؟','text',z[page]),v=>{z[page]=v.text;delete v.text;for(let k in v)z[k]=v[k]===''?null:+v[k]})
}
function settings(){
 openBox('تنظیمات',field('نام','name',db.name,'required maxlength="18"')+field('نام کتاب','book',db.book,'required maxlength="60"')+'<p class="note">اطلاعات فقط در همین مرورگر ذخیره می‌شود. برای جابه‌جایی یا نگهداری سوابق، پشتیبان بگیر.</p>'+btn('export',svg('download',16)+'دریافت پشتیبان','quiet')+btn('import',svg('upload',16)+'بازیابی','quiet')+'<input hidden type="file" accept=".json" id="file">',v=>{
 if(!v.name.trim()||!v.book.trim())return false
 for(let s in db.days)if(s>=today)for(let t of db.days[s].t)if(t.auto&&t.cat==='write'&&!t.done)t.title=t.title.replace(db.book,()=>v.book.trim())
 db.name=v.name.trim();db.book=v.book.trim()
 })
 $('#file').onchange=async e=>{try{let data=JSON.parse(await e.target.files[0].text());if(!/^\d{4}-\d{2}-\d{2}$/.test(data.start)||Object.keys(data.days).some(d=>!/^\d{4}-\d{2}-\d{2}$/.test(d))||Object.values(data.days).some(x=>x.idx!=null&&!Number.isInteger(x.idx)))throw Error();if(!data.days||!Array.isArray(data.items)||!data.book||!data.name||!data.start)throw Error();if(data.routines!=null){
  const valid=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&iso(date(d))===d
  if(!Array.isArray(data.routines)||data.routines.some(r=>!valid(r.start)||(r.until&&(!valid(r.until)||r.until<=r.start))||!r.checks||typeof r.checks!=='object'||Array.isArray(r.checks)||Object.entries(r.checks).some(([d,v])=>!valid(d)||v!==true)))throw Error()
 }
 for(let t of [...(data.routines||[]),...data.items,...Object.values(data.days).flatMap(a=>a.t)])if(!/^[a-f0-9-]{36}$/.test(t.id)||!['study','health','write','inbox'].includes(t.cat)||!Number.isInteger(t.min))throw Error()
 if(confirm('اطلاعات فعلی با نسخه پشتیبان جایگزین شود؟')){let old=db;try{db=data;TaskBank.seed(db);syncSchedule();render();save();modal.close()}catch{db=old;render();throw Error()}}}catch{alert('فایل پشتیبان معتبر نیست.')}}
}
document.addEventListener('click',e=>{
 let el=e.target.closest('[data-a]');if(!el)return
 let [a,v]=el.dataset.a.split(':')
 if(a==='alarms')return alarms();if(a==='ask')return askDesktop();if(a==='test')return testAlert();if(a==='dismiss')return $('#reminder')?.remove();if(a==='close')return modal.close()
 if(a==='power'){setEnergy(+v);clearTimeout(energySave);return save()}
 if(a==='keep'){keepToday(v);return update('به امروز برگشت')}
 if(a==='bank'){
  bankTab=v
  $('.bank').outerHTML=bank()
  $('.bank-tabs [aria-pressed="true"]').focus({preventScroll:true})
  return
 }
 if(a==='pickTask')return pickTask(v)
 if(a==='go'){bankTab='featured';if(v==='today'||page==='inbox'||page==='report')day=today;page=v;filter='all';scrollTo(0,0)}
 if(a==='back')day=today
 if(a==='shift')day=add(day,+v)
 if(a==='day')day=v
 if(a==='filter')return openBox('نمایش کارها',['all','open','done'].map((k,i)=>btn('show:'+k,['همه کارها','باقی‌مانده','انجام‌شده'][i],filter===k?'primary':'quiet')).join(' '))
 if(a==='show'){filter=v;modal.close()}
 if(a==='new'||a==='edit')return edit(v)
 if(a==='delete'){
  if(targetRoutine){
   if(!confirm('این کار از روز انتخاب‌شده و تمام روزهای بعد حذف شود؟ سابقهٔ روزهای قبل باقی می‌ماند.'))return
   stopRoutine(targetRoutine,targetDay)
   modal.close()
   return update()
  }
  if(!confirm('این کار حذف شود؟'))return
  if(target.id.startsWith('extra-')||target.energyAdded||target.energySlot){
   const r=record()
   r.energyHidden??=[]
   r.energyHidden.push(target.bankId)
  }
  forgetMoves(target.id)
  if(targetMove?.series)targetMove.locked=true
  db.items=db.items.filter(t=>t.id!==target.id)
  const origin=db.days[targetDay]
  if(origin){
   if(target.step!=null)(origin.removedSteps??=[]).push(target.step)
   origin.t=origin.t.filter(t=>t.id!==target.id)
  }
  modal.close()
 }
 if(['schedule','tomorrow','unschedule'].includes(a)){modal.querySelector('[name=date]').value=a==='schedule'?today:a==='tomorrow'?add(today,1):'';return}
 if(a==='tick'){let {task:t,source,routine,extra,move,scheduled}=locate(v)
 const correction=page!=='inbox' && day<today
 if(move)move.locked=!t.done
 if(extra){
  t=acceptExtra(t)
  t.checkedSuggestion=true
 }else if(t.checkedSuggestion&&t.done){
  removeSingle(t,source)
  return update()
 }
 if(routine){
  if(t.done)delete routine.checks[source]
  else routine.checks[source]=true
  return update(correction&&!t.done?'انجام این نوبت ثبت شد':'')
 }
 t.done=!t.done
 if(correction&&t.done){
  t.completedOn=day
  t.correctedOn=today
 }else if(t.done&&move)t.completedOn=scheduled<today&&(day===today||page==='inbox')?today:scheduled
 else if(t.done&&source&&source<today&&(day===today||page==='inbox'))t.completedOn=today
 else delete t.completedOn
 if(!t.done)delete t.correctedOn
 if(correction)return update(t.done?'انجام کار برای '+fa(day,{day:'numeric',month:'short'})+' ثبت شد':'تیک کار برداشته شد')
 if(t.lessonMain&&t.done&&source===day){let r=record();return update(r.rating==='تمرین بیشتر'?'طبق ارزیابی، این مبحث تکرار می‌شود.':'درس ثبت شد · جلسه بعد '+(topics[r.idx+1]?.[0]||'جمع‌بندی'))}}
 if(a==='settings')return settings()
 if(a==='log')return logEntry()
 if(a==='rate')return assessment()
 if(a==='choose'){
 let x=record()
 if(x.rating||x.t.some(t=>t.auto&&t.cat==='study'&&t.done))return notify('برای حفظ سابقه، از روز دیگری انتخاب کن.')
 if(!confirm('درس‌های پیشنهادی این روز با مبحث انتخابی جایگزین شوند؟'))return
 x.idx=+v;x.manual=true;delete x.removedSteps;let g=generate(day,+v);x.t=[...g.t.filter(t=>t.cat==='study'),...x.t.filter(t=>!t.auto||t.cat!=='study')];scrollTo(0,0)
 }
 if(a==='import')return $('#file').click()
 if(a==='export'){let el=document.createElement('a');el.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));el.download='Ravaal-'+today+'.json';el.click();setTimeout(()=>URL.revokeObjectURL(el.href),2000);return}
 update()
})

icons.bell='<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21a4 4 0 0 0 4 0"/>'
const prefs=()=>db.reminders||{morning:'09:30',night:'21:30',weekly:true}
const allowed=()=>typeof Notification!=='undefined'&&Notification.permission==='granted'
function desktop(title,tag,route){
 if(!allowed())return false
 try{
 let n=new Notification('روال',{body:title,lang:'fa',dir:'rtl',tag:'ravaal-'+tag})
 n.onclick=()=>{window.focus();if(!modal.open){day=now();page=route;filter='all';update()}n.close()}
 return true
 }catch{return false}
}
function alarms(){
 let p=prefs()
 openBox('اعلان‌ها', '<p class="note">ساعت‌ها به وقت تهران هستند. برای حذف هر یادآور، ساعتش را پاک کن.</p><div class="line">'+field('برنامه صبح','morning',p.morning,'type="time"')+field('کارهای باقی‌مانده','night',p.night,'type="time"')+'</div><label><input name="weekly" type="checkbox" '+(p.weekly?'checked':'')+'> جمعه‌ها ساعت ۲۰، مرور هفته</label><hr style="border:0;border-top:1px solid #e7ebf1"><p class="note" id="perm"></p><div class="line">'+btn('ask','فعال‌سازی اعلان دسکتاپ','outline')+btn('test','آزمایش اعلان','quiet')+'</div><p class="note">برای دریافت اعلان، تب روال را باز نگه دار. زمان هر کار را هم می‌توانی در جزئیات آن تعیین کنی. عنوان کار روی دسکتاپ نمایش داده نمی‌شود.</p>',v=>{db.reminders={morning:v.morning,night:v.night,weekly:!!v.weekly,desktop:!!prefs().desktop};save()})
 permissionUI()
}
function permissionUI(){
 const a=$('[data-a=ask]'),p=$('#perm')
 if(!p)return
 let on=allowed()&&prefs().desktop
 p.textContent=on?'اعلان دسکتاپ فعال است.':typeof Notification==='undefined'?'این مرورگر فقط یادآور داخل برنامه را پشتیبانی می‌کند.':Notification.permission==='denied'?'دسترسی مسدود است. از تنظیمات سایت در مرورگر اجازه اعلان بده.':'یادآورها داخل روال نمایش داده می‌شوند.'
 a.disabled=typeof Notification==='undefined'||Notification.permission==='denied'
 a.textContent=on?'خاموش کردن اعلان دسکتاپ':'فعال‌سازی اعلان دسکتاپ'
}
function banner(message){
 let b=document.querySelector('#reminder')
 if(!b){b=document.createElement('div');b.id='reminder';b.setAttribute('role','status');document.body.append(b)}
 b.innerHTML='<span>'+esc(message)+'</span>'+icon('dismiss','x','بستن')
}
async function askDesktop(){
 let p=prefs()
 if(allowed()&&p.desktop)p.desktop=false
 else{
 try{if(!allowed())await Notification.requestPermission()}catch{}
 p.desktop=allowed()
 }
 db.reminders=p;save();permissionUI()
}
function testAlert(){
 let sent=prefs().desktop&&desktop('اعلان آزمایشی روال','test','today')
 $('#perm').textContent=sent?'اعلان آزمایشی به مرورگر ارسال شد.':'اعلان آزمایشی داخل روال نمایش داده شد. ارسال دسکتاپ در دسترس نیست یا فعال نشده.'
 if(!sent)banner('اعلان آزمایشی روال')
}
function checkReminders(clock=new Date()){
 let d=now()
 if(d!==today)return
 let time=clock.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'Asia/Tehran'})
 let minutes=t=>Number(t.slice(0,2))*60+Number(t.slice(3,5)),p=prefs(),list=energyPlan(ranked(d),d).active.filter(e=>!e.task.done).map(e=>e.task)
 let seenKey=key+'-sent',seen={}
 try{seen=JSON.parse(localStorage.getItem(seenKey))||{}}catch{}
 if(seen.date!==d)seen={date:d}
 let queue=[]
 function due(at,k,msg){
 if(!at||seen[k]||!/^([01]\d|2[0-3]):[0-5]\d$/.test(at))return
 let diff=minutes(time)-minutes(at)
 if(diff<0||diff>=30)return
 seen[k]=true;queue.push(msg)
 }
 if(list.length){
 due(p.morning,'morning','برنامه امروز · '+num(list.length)+' کار باقی مانده')
 due(p.night,'night','مرور شب · '+num(list.length)+' کار باقی مانده')
 list.forEach(t=>due(t.alarm,t.id+'@'+t.alarm,'یادآوری · '+t.title))
 }
 if(p.weekly&&date(d).getUTCDay()===5)due('20:00','week','وقت مرور گزارش هفتگی است.')
 if(!queue.length)return
 try{localStorage.setItem(seenKey,JSON.stringify(seen))}catch{}
 banner(queue.join('  /  '))
 if(p.desktop)desktop('برای دیدن یادآورها روال را باز کن.','daily',queue.length===1&&queue[0].includes('هفتگی')?'report':'today')
}
window.addEventListener('focus',()=>checkReminders())
setInterval(()=>checkReminders(),15000)

window.addEventListener('resize',sidebar)
setInterval(()=>{let d=now();if(d!==today&&!modal.open){if(day===today)day=d;today=d;update()}},30000)
update()




checkReminders()
