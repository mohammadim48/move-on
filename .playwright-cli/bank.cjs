async page=>{
 page.setDefaultTimeout(4000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const check=(ok,msg)=>{if(!ok)throw Error(msg+errors.join())}
 const loc=s=>page.locator(s)
 const click=a=>loc('[data-a="'+a+'"]').first().click()
 const original=await page.evaluate(()=>localStorage.getItem('ravaal-v1'))
 try{
 const initial=await loc('.row').count()
 check(await loc('.bank article').count()===4,'featured')
 for(const [tab,n] of [['body',8],['write',8],['study',8],['mind',8],['all',32]]){
  await click('bank:'+tab)
  check(await loc('.bank article').count()===n,tab)
 }
 await click('bank:write')
 await click('pickTask:write-scene')
 await loc('.row').filter({hasText:'طرح صحنه'}).waitFor()
 await page.reload()
 check(await loc('.row').count()===initial+1,'added')
 await click('bank:all')
 check(await loc('.bank article').count()===31,'no duplicate')
 await page.setViewportSize({width:375,height:812})
 await click('bank:featured')
 await loc('.bank').evaluate(el=>el.scrollIntoView())
 await page.screenshot({path:'output/playwright/bank.png'})
 check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'mobile width')
 await click('go:study')
 await click('bank:all')
 const title=await loc('.tinted h2').innerText()
 await click('pickTask:study-explain')
 await loc('.row').filter({hasText:'پاسخ شفاهی'}).locator('.check').click()
 check(await loc('.tinted h2').innerText()===title,'topic')
 await click('go:health')
 await click('bank:all')
 check(await loc('.bank article').count()===16,'health')
 check(!errors.length,'runtime')
 return 'passed'
 }finally{
 await page.evaluate(s=>localStorage.setItem('ravaal-v1',s),original)
 await page.reload()
 }
}
