const {test}=require('node:test')
const assert=require('node:assert/strict')
const Priority=require('./priority.js')
const Bank=require('./catalog.js')
const day='2026-12-29'
function example(){
 const record={t:Array.from({length:7},(_,id)=>({id:String(id),basePriority:9-id,done:false}))}
 const db={days:{[day]:record},items:[],book:'فانوس',start:day}
 Bank.seed(db)
 const entries=Priority.plan(db,day,day)
 const choices=Bank.choices(db,day,entries,'تمرین')
 const plan=energy=>Priority.balance(entries,choices,{...record,energy},day)
 return {record,db,entries,choices,plan}
}
test('energy sweeps are monotone, reversible and do not change dates or records',()=>{
 const {db,entries,plan}=example()
 const before=structuredClone(db)
 let previous=[]
 for(let energy=0;energy<=100;energy++){
  const {active,columns}=plan(energy)
  assert.ok(previous.every(e=>active.some(x=>x.task.id===e.task.id)))
  assert.ok(active.every((e,i)=>!i||active[i-1].score>=e.score))
  const all=[...active,...columns.flat()]
  assert.equal(new Set(all.map(e=>e.task.id)).size,23)
  assert.equal(all.length,23)
  previous=active
 }
 assert.deepEqual(plan(50).active,entries)
 assert.deepEqual(plan(15).active,entries.slice(0,2))
 assert.equal(plan(100).active.length,15)
 assert.deepEqual(db,before)
})
test('alarms, checks and explicit choices remain on a low-energy day',()=>{
 const {record,plan}=example()
 record.t[6].alarm='09:30'
 record.t[5].done=true
 record.energyKeep=['4']
 assert.deepEqual(plan(0).active.map(e=>e.task.id),['4','5','6'])
 assert.equal(plan(50).active.length,7)
})
test('an accepted suggestion survives reducing energy and does not duplicate',()=>{
 const {db,record,plan}=example()
 const {task}=plan(100).active.find(e=>e.extra)
 record.t.push({...task,id:'real',done:true,energyAdded:true})
 const entries=Priority.plan(db,day,day)
 const choices=Bank.choices(db,day,entries)
 for(const energy of [100,15,50]){
  const {active,columns}=Priority.balance(entries,choices,{energy},day)
  assert.equal(active.filter(e=>e.task.done).length,1)
  assert.equal([...active,...columns.flat()].filter(e=>e.task.bankId===task.bankId).length,1)
  if(energy===100)assert.equal(active.length,15)
 }
})

test('real moves survive reload, partial return and a second deferral across the year',()=>{
 const {db,record,entries}=example()
 record.energy=15
 Priority.schedule(db,day)
 assert.equal(record.moves.length,5)
 const persisted=JSON.parse(JSON.stringify(db))
 assert.deepEqual(Priority.plan(persisted,day,day).map(e=>e.task.id),['0','1'])
 const previous=structuredClone(record.moves)
 for(const m of previous){
  const onTarget=Priority.plan(persisted,m.to,day).filter(e=>e.task.id===m.id)
  assert.equal(onTarget.length,1)
  assert.equal(onTarget[0].due,day)
 }
 record.energy=30
 Priority.schedule(db,day)
 assert.equal(record.moves.length,3)
 assert.ok(record.moves.every(m=>previous.some(x=>x.id===m.id&&x.to===m.to)))
 record.energy=50
 Priority.schedule(db,day)
 assert.deepEqual(Priority.plan(db,day,day),entries)
 for(const m of previous)assert.ok(!Priority.plan(db,m.to,day).some(e=>e.task.id===m.id))
 const m=previous.find(x=>x.to>'2026-12-31')
 const r=persisted.days[m.to]={t:[{id:'urgent',basePriority:10}],energy:0}
 Priority.schedule(persisted,m.to)
 const next=r.moves.find(x=>x.id===m.id)
 assert.equal(next.due,day)
 const overdue=Priority.plan(persisted,next.to,next.to).find(e=>e.task.id===m.id)
 assert.equal(overdue.important,true)
 assert.equal(overdue.due,day)
})
test('pre-existing overdue inbox item stays overdue, even after a move and return',()=>{
 const {db,record}=example()
 db.items=[{id:'inbox',date:'2026-12-23',originalDue:'2026-12-20',done:false}]
 record.t.forEach(t=>t.alarm='08:00')
 record.energy=15
 Priority.schedule(db,day)
 const [move]=record.moves
 const inbox=Priority.plan(db,day,day,true)[0]
 assert.equal(inbox.scheduled,move.to)
 assert.equal(inbox.due,'2026-12-20')
 assert.equal(Priority.plan(db,move.to,move.to)[0].score,10)
 record.energy=50
 Priority.schedule(db,day)
 assert.equal(Priority.plan(db,day,day,true)[0].due,'2026-12-20')
})
test('daily moves merge with existing occurrences, never double or inflate missed counts',()=>{
 const tomorrow='2026-12-30'
 const {db,record}=example()
 record.t=[{id:'pin',alarm:'08:00'},{id:'old',series:'strength'}]
 db.days[tomorrow]={t:[{id:'new',series:'strength'}]}
 db.routines=[{id:'custom',start:day,checks:{},cat:'health'}]
 record.energy=0
 Priority.schedule(db,day)
 assert.equal(Priority.plan(db,day,day).length,1)
 for(const move of record.moves){
  const list=Priority.plan(db,move.to,move.to).filter(e=>e.task.series===move.series)
  assert.equal(list.length,1)
  assert.equal(list[0].move.from,day)
  assert.equal(Priority.plan(db,tomorrow,tomorrow).find(e=>e.task.series===move.series).misses,0)
 }
 record.energy=50
 Priority.schedule(db,day)
 assert.equal(Priority.plan(db,day,day).length,3)
 assert.equal(Priority.plan(db,tomorrow,tomorrow).filter(e=>e.task.series).length,2)
})
test('a postponed lesson is not recreated early by the next auto-generated plan',()=>{
 const {db,record}=example()
 record.t=[{id:'pin',alarm:'08:00'},{id:'first',step:1},{id:'last',step:2}]
 record.idx=0
 record.energy=0
 Priority.schedule(db,day)
 const m=record.moves.find(x=>x.to==='2026-12-31')
 db.days['2026-12-30']={idx:0,t:[{id:'preview',step:1}]}
 db.days[m.to]={idx:0,t:[{id:'preview2',step:1}]}
 assert.ok(!Priority.plan(db,'2026-12-30','2026-12-30').some(e=>e.task.step===1))
 const arrived=Priority.plan(db,m.to,m.to).filter(e=>e.task.step===1)
 assert.equal(arrived.length,1)
 assert.equal(arrived[0].task.id,m.id)
 assert.equal(arrived[0].late,2)
})


test('tasks accepted above 50% move to real future days and come back with their IDs',()=>{
 const {db,record,entries,plan}=example()
 const picked=plan(100).active.filter(e=>e.extra)
 picked.forEach(({task},i)=>record.t.push({...task,id:'chosen-'+i,energySlot:i+1}))
 record.energy=50
 Priority.schedule(db,day)
 assert.equal(record.moves.length,8)
 assert.deepEqual(Priority.plan(db,day,day).map(e=>e.task.id),entries.map(e=>e.task.id))
 const moves=structuredClone(record.moves)
 for(const m of moves){
  const arrival=Priority.plan(db,m.to,day).find(e=>e.task.id===m.id)
  assert.equal(arrival.due,day)
  assert.equal(arrival.scheduled,m.to)
 }
 record.energy=100
 Priority.schedule(db,day)
 assert.equal(Priority.plan(db,day,day).length,15)
 for(const m of moves)assert.ok(!Priority.plan(db,m.to,day).some(e=>e.task.id===m.id))
})

test('checking an extra on its destination date prevents recall and re-suggestion',()=>{
 const {db,record,plan}=example()
 const picked=plan(100).active.find(e=>e.extra).task
 record.t.push({...picked,id:'locked',energySlot:1})
 record.energy=50
 Priority.schedule(db,day)
 const [m]=record.moves
 const {task}=Priority.plan(db,m.to,day).find(e=>e.task.id===m.id)
 m.locked=task.done=true
 task.completedOn=m.to
 record.energy=100
 Priority.schedule(db,day)
 const base=Priority.plan(db,day,day,false,true)
 assert.ok(!base.some(e=>e.task.id===m.id))
 assert.ok(!Bank.choices(db,day,base).some(t=>t.bankId===picked.bankId))
 assert.ok(Priority.plan(db,m.to,day).some(e=>e.task.id===m.id&&e.task.done))
})
