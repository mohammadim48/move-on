async page=>{
 page.setDefaultTimeout(3500)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const check=(ok,m)=>{if(!ok)throw Error(m+' '+errors.join())}
 const l=s=>page.locator(s)
 const click=a=>l('[data-a="'+a+'"]').first().click()
 const row=t=>l('.row').filter({hasText:t})
 const original=await page.evaluate(()=>localStorage.getItem('ravaal-v1'))
 try{
 const {d,y}=await page.evaluate(()=>{
  const db=JSON.parse(localStorage.getItem('ravaal-v1'))
  const d=document.querySelector('.day.now').dataset.a.slice(4)
  const y=new Date(Date.parse(d)-86400000).toISOString().slice(0,10)
  db.start=y
  db.days[y]=structuredClone(db.days[d])
  for(const t of db.days[y].t)t.id=crypto.randomUUID()
  for(const [title,basePriority] of [['کار قبلی',6],['کار کم‌اهمیت',3]]){
   db.days[y].t.push({id:crypto.randomUUID(),title,basePriority,cat:'write',min:10,note:'',done:false})
  }
  db.routines=[{id:crypto.randomUUID(),title:'عادت شخصی',cat:'health',checks:{},start:y,min:5}]
  localStorage.setItem('ravaal-v1',JSON.stringify(db))
  return {d,y}
 })
 await page.reload()
 check(await row('کار قبلی').count()===1 && await row('کار کم‌اهمیت').count()===0,'live')
 await click('day:'+y)
 check(await row('کار قبلی').locator('.moved').count()===1,'transferred')
 check(await row('کار کم‌اهمیت').locator('.skipped').count()===1,'skipped')
 check(await row('عادت شخصی').locator('.missed').count()===1,'habit')
 await row('کار قبلی').locator('.task').click()
 await l('dialog [name=title]').fill('کار ویرایش‌شده')
 await l('dialog button.primary').click()
 await page.setViewportSize({width:375,height:812})
 await row('کار ویرایش‌شده').evaluate(el=>el.scrollIntoView({block:'center'}))
 await page.screenshot({path:'output/playwright/yesterday.png'})
 for(const t of ['کار ویرایش‌شده','کار کم‌اهمیت','عادت شخصی','تمرین عملی'])await row(t).locator('.check').click()
 check(await l('.row.done').count()===4,'yesterday done')
 await page.reload()
 check(await row('کار ویرایش‌شده').count()===0 && await row('تمرین عملی').count()===0,'duplicate today')
 check(await row('عادت شخصی').count()===1 && await row('عادت شخصی').locator('.past-state').count()===0,'habit independent')
 await click('day:'+y)
 check(await l('.row.done').count()===4,'persistence')
 await row('کار ویرایش‌شده').locator('.check').click()
 await click('go:today')
 check(await row('کار ویرایش‌شده').count()===1,'undo')
 check(!errors.length,'runtime')
 return 'passed'
 }finally{
 await page.evaluate(value=>localStorage.setItem('ravaal-v1',value),original)
 await page.reload()
 }
}
