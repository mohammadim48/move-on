const {test}=require('node:test')
const assert=require('node:assert/strict')
const Bank=require('./catalog.js')
const Priority=require('./priority.js')
const today='2026-12-29'
function fixture(){
 const db={book:'فانوس‌بان',start:today,items:[],days:{[today]:{idx:0,t:[]}}}
 Bank.seed(db)
 return db
}
const options=(db,d=today,cat)=>Bank.choices(db,d,Priority.plan(db,d,d),'جاوااسکریپت',cat)

test('32 distinct options with varied effort and priority, without extra commitments',()=>{
 const db=fixture()
 Bank.seed(db)
 assert.equal(new Set(db.catalog.map(x=>x.bankId)).size,32)
 assert.equal(Priority.plan(db,today,today).length,0)
 for(const key of Object.keys(Bank.groups)){
  const list=options(db).filter(x=>x.group===key)
  assert.equal(list.length,8)
  assert.equal(new Set(list.map(t=>t.effort)).size,3)
  assert.ok(new Set(list.map(t=>t.basePriority)).size>=4)
  assert.ok(list.every(t=>t.min>0&&t.note.length>30&&!/[{}]/.test(t.title+t.note)))
 }
 assert.equal(options(db,today,'health').length,16)
 assert.ok(options(db).some(t=>t.title.includes(db.book)))
 assert.ok(options(db).some(t=>t.note.includes('جاوااسکریپت')))
})
test('all eight choices per group get a turn and recent completions are demoted',()=>{
 const db=fixture()
 for(const group of Object.keys(Bank.groups)){
  const seen=new Set()
  for(let i=0;i<8;i++){
   const d=new Date(Date.parse(today)+i*86400000).toISOString().slice(0,10)
   seen.add(options(db,d).find(t=>t.group===group).bankId)
  }
  assert.equal(seen.size,8)
 }
 const pick=options(db)[0]
 const next='2026-12-30'
 const before=options(db,next).find(t=>t.bankId===pick.bankId).rank
 db.days[today].t.push({...pick,id:'a',done:true})
 assert.ok(options(db,next).find(t=>t.bankId===pick.bankId).rank<before)
})
test('selected tasks respect base score, carry-over, completion and recurring rules',()=>{
 const db=fixture()
 const t={...options(db).find(t=>t.basePriority===4),id:'abc',done:false}
 db.days[today].t.push(t)
 assert.equal(options(db).length,31)
 assert.equal(Priority.plan(db,today,today)[0].score,4)
 const later='2027-01-02'
 assert.equal(options(db,later).length,32)
 assert.equal(Priority.plan(db,later,later).length,0)
 assert.equal(Priority.history(db,today,later)[0].state,'skipped')
 const normal={...options(db).find(t=>t.basePriority===5),id:'def',done:false}
 db.days[today].t.push(normal)
 assert.equal(options(db,later).length,31)
 assert.equal(Priority.plan(db,later,later)[0].score,9)
 assert.ok(Priority.plan(db,later,later)[0].important)
 db.days[today].t=[]
 db.routines=[{...t,start:today,checks:{}}]
 const [daily]=Priority.plan(db,later,later)
 assert.equal(daily.score,6)
 assert.equal(daily.important,false)
 assert.equal(options(db,later).length,31)
})
