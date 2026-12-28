async page=>{
 page.setDefaultTimeout(3200)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const check=(b,m)=>{if(!b)throw Error(m+' '+errors.join())}
 const loc=s=>page.locator(s)
 const click=a=>loc('[data-a="'+a+'"]').first().click()
 const count=n=>page.waitForFunction(n=>document.querySelectorAll('.active-day .row').length===n,n)
 const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ravaal-v1')))
 const original=await page.evaluate(()=>localStorage.getItem('ravaal-v1'))
 try{
 await page.setViewportSize({width:1340,height:820})
 await page.reload()
 await click('power:50')
 await count(7)
 const day=await loc('.day.now').getAttribute('data-a')
 const today=day.slice(4)
 const ids=await loc('.row').evaluateAll(es=>es.map(e=>e.dataset.task))
 await click('new')
 await loc('[name=title]').fill('تست انتقال واقعی')
 await loc('dialog button.primary').click()
 await count(8)
 await click('power:15')
 await count(2)
 await page.reload()
 await count(2)
 const moves=(await read()).days[today].moves
 check(moves.length===6,'six moves')
 const single=moves.find(m=>!ids.includes(m.id))
 check(single,'missing manual task')
 for(const dest of new Set(moves.map(m=>m.to))){
  const button=loc('.forecast-heading[data-a="day:'+dest+'"]')
  await button.click()
  await page.reload().catch(()=>{})
  await click('day:'+dest).catch(async()=>{await loc('.forecast-heading[data-a="day:'+dest+'"]').click()})
  check(await loc('.row').filter({hasText:'منتقل‌شده از'}).count()===moves.filter(m=>m.to===dest).length,'destination '+dest)
  if(dest===single.to){
   const row=loc('[data-task="'+single.id+'"]')
   check(await row.count()===1,'manual task')
   await row.locator('.task').click()
   check((await loc('dialog').innerText()).includes('تاریخ اولیه'),'due label')
   await click('close')
  }
  await click('go:today')
 }
 await click('power:50')
 await count(8)
 check(!(await read()).days[today].moves,'clear moves')
 await loc('.forecast-heading[data-a="day:'+single.to+'"]').click()
 check(await loc('[data-task="'+single.id+'"]').count()===0,'removed after restore')
 await click('go:today')
 await click('power:15')
 await count(2)
 await loc('.forecast-heading[data-a="day:'+single.to+'"]').click()
 await loc('[data-task="'+single.id+'"] .check').click()
 await click('go:today')
 await click('power:100')
 await page.reload()
 check(await loc('[data-task="'+single.id+'"]').count()===0,'done returned incorrectly')
 await loc('.forecast-heading[data-a="day:'+single.to+'"]').click()
 check(await loc('[data-task="'+single.id+'"].done').count()===1,'done not preserved')
 check(!errors.length,'runtime')
 return 'passed'
 }finally{
 await page.evaluate(s=>localStorage.setItem('ravaal-v1',s),original)
 await page.reload()
 }
}
