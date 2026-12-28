async page=>{
 page.setDefaultTimeout(3000); const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.reload()
 const original=await page.evaluate(()=>localStorage.getItem('ravaal-v1'))
 const check=(b,msg)=>{if(!b)throw Error(msg)}
 try{
 await page.evaluate(()=>{
  const sample=JSON.parse(localStorage.getItem('ravaal-v1'))
  const d=Object.keys(sample.days)[0]
  const old=new Date(Date.parse(d)-4*86400000).toISOString().slice(0,10)
  sample.start=old
  sample.days[old]=structuredClone(sample.days[d])
  for(const t of sample.days[old].t){t.id=crypto.randomUUID();delete t.series;delete t.step}
  sample.days[old].t.push({title:'کار قبلی',cat:'study',id:crypto.randomUUID(),min:15,done:false})
  sample.items.push({title:'صندوق قبلی',cat:'inbox',date:old,id:crypto.randomUUID(),min:0,done:false})
  localStorage.setItem('ravaal-v1',JSON.stringify(sample))
 })
 await page.reload()
 const rows=page.locator('.row')
 const find=s=>rows.filter({hasText:s})
 check(await rows.count()===9,'unique rows '+await rows.count())
 check(await page.locator('.urgent').count()===6,'urgent labels')
 check(await page.locator('.suggested').count()===1,'next suggestion')
 check((await find('تمرین قدرتی').innerText()).includes('۴ نوبت'),'misses')
 await find('کار قبلی').locator('.check').click()
 await page.reload()
 check(await find('کار قبلی').locator('.urgent').count()===0,'persist completion')
 await find('کار قبلی').locator('.check').click()
 check(await find('کار قبلی').locator('.urgent').count()===1,'undo')
 await find('صندوق قبلی').locator('.task').click()
 await page.locator('[data-a=schedule]').click()
 await page.locator('dialog button.primary').click()
 check(await find('صندوق قبلی').locator('.urgent').count()===1,'reschedule')
 await page.setViewportSize({width:360,height:800})
 for(const area of ['today','study','health','write','inbox','today','report']){
  await page.locator('[data-a="go:'+area+'"]').first().click()
  check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+area)
 }
 check(!errors.length,errors.join())
 return 'ok'
 }finally{
  await page.evaluate(value=>localStorage.setItem('ravaal-v1',value),original)
  await page.reload()
 }
}

