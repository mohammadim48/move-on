const {test}=require('node:test')
const assert=require('node:assert/strict')
const {plan,evaluate,policy,history}=require('./priority.js')
const today='2027-01-03', start='2026-12-30', yesterday='2027-01-02'
const item=(id,fields={})=>({id,title:'same',done:false,...fields})
const day=(...t)=>({idx:0,t})
const db=(days={},items=[])=>({days,items,start})
const rank=data=>plan(data,today,today)

test('one-offs age across years, cap at 10, and lose their label when done',()=>{
 const t=item(1)
 assert.equal(evaluate(t,yesterday,today).important,false)
 assert.equal(evaluate(t,'2027-01-01',today).important,true)
 assert.equal(evaluate(t,'2025-01-01',today).score,10)
 const done=evaluate({...t,done:true},start,today)
 assert.equal(done.score,1)
 assert.equal(done.important,false)
})

test('all inbox tasks are scored, only scheduled work rolls over',()=>{
 const data=db({},[item(1),item(2,{date:'2027-01-04'}),item(3,{date:today,originalDue:start}),item(4,{date:yesterday})])
 assert.deepEqual(rank(data).map(x=>x.task.id),[3,4])
 assert.equal(rank(data)[0].important,true)
 assert.deepEqual(plan(data,today,today,true).map(x=>x.score),[9,6,3,2])
})

test('misses accrue on unopened days, reset on completion and never cause red labels',()=>{
 const habit=item(1,{series:'strength'})
 const data=db({[today]:day(habit)})
 const points=()=>rank(data)[0].score
 assert.equal(points(),policy.routine+2)
 assert.equal(rank(data)[0].important,false)
 data.days['2026-12-31']=day({...habit,id:2,done:true})
 assert.equal(points(),policy.routine+1)
 data.days[yesterday]=day({...habit,id:3,done:true})
 assert.equal(points(),policy.routine)
 data.days[yesterday].t[0].done=false
 assert.equal(points(),policy.routine+1)
 assert.equal(rank(data).length,1)
})

test('series are independent, skips and future previews do not count',()=>{
 const data=db({[today]:day(item(1,{series:'reading'}),item(2,{series:'writing'})),
 [yesterday]:day(item(3,{series:'reading',done:true})),
 '2027-01-04':day(item(4,{series:'writing',done:true}))})
 assert.deepEqual(rank(data).map(x=>x.misses),[3,0])
})

test('same title does not merge unrelated tasks or different topics',()=>{
 const data=db({[start]:day(item(1,{step:1}),item(2)),[yesterday]:{idx:1,t:[item(3,{step:1})]},[today]:day(item(4,{step:1}),item(5))})
 const original=structuredClone(data)
 assert.deepEqual(rank(data).map(x=>x.task.id),[4,2,3,5])
 assert.equal(rank(data)[0].due,start)
 assert.deepEqual(data,original)
 data.days[today].t[0].done=true
 assert.equal(rank(data).at(-1).important,false)
 data.days[today].t.shift()
 data.days[today].removedSteps=[1]
 assert.deepEqual(rank(data).map(x=>x.task.id),[2,3,5])
})

test('a late completion is reported once on its actual day, undo restores the backlog',()=>{
 const t=item(1,{done:true,completedOn:yesterday})
 const data=db({[start]:day(t)})
 assert.equal(rank(data).length,0)
 assert.equal(plan(data,start,today).length,0)
 assert.equal(plan(data,yesterday,today).length,1)
 delete t.completedOn
 t.done=false
 assert.equal(rank(data)[0].important,true)
})

test('opening a past date does not manufacture overdue automatic work',()=>{
 const data=db({[start]:{...day(item(1,{auto:true}),item(2)),previewOnly:true}})
 assert.deepEqual(rank(data).map(x=>x.task.id),[2])
})

test('the next lesson waits through unopened days without aging a manual choice',()=>{
 const prior={...day(item(1,{step:0,lessonMain:true,done:true})),next:1}
 const current={...day(item(2,{step:0,lessonMain:true})),idx:1}
 const data=db({[start]:prior,[today]:current})
 assert.equal(rank(data)[0].late,3)
 current.manual=true
 assert.equal(rank(data)[0].late,0)
})

test('personal daily tasks start on the chosen date and work outside the course',()=>{
 const data=db()
 data.routines=[{id:'walk',start:'2028-02-27',cat:'health',checks:{}}]
 const on=d=>plan(data,d,d)
 assert.equal(on('2028-02-26').length,0)
 assert.equal(on('2028-02-27')[0].score,policy.routine)
 assert.equal(on('2028-02-29')[0].score,policy.routine+1)
 assert.equal(on('2028-03-02')[0].score,policy.routine+2)
 assert.equal(on('2028-03-02')[0].important,false)
 assert.equal(on('2029-01-01')[0].score,10)
})

test('daily checks are per date and per id, undo and ending preserve earlier history',()=>{
 const data=db({[today]:day(item(3))})
 data.routines=['a','b'].map(id=>({id,title:'same',start,cat:'study',checks:{}}))
 const a=data.routines[0]
 a.checks[yesterday]=true
 a.checks['2027-01-04']=true
 assert.equal(rank(data).length,3)
 assert.equal(rank(data).find(e=>e.task.id==='a').misses,0)
 assert.equal(rank(data).find(e=>e.task.id==='a').task.done,false)
 assert.equal(rank(data).find(e=>e.task.id==='b').misses,4)
 delete a.checks[yesterday]
 assert.equal(rank(data).find(e=>e.task.id==='a').misses,4)
 a.checks[yesterday]=true
 a.until=today
 assert.equal(rank(data).length,2)
 assert.equal(plan(data,yesterday,today).find(e=>e.task.id==='a').task.done,true)
})

test('inbox and calendar share exactly one daily occurrence and never roll it over',()=>{
 const data=db()
 data.routines=[{id:'one',cat:'inbox',start,checks:{[today]:true}}]
 assert.equal(plan(data,today,today,true)[0].task.done,true)
 assert.equal(rank(data)[0].task.done,true)
 const next=plan(data,'2027-01-04','2027-01-04')
 assert.equal(next.length,1)
 assert.equal(next[0].task.done,false)
 assert.equal(next[0].misses,0)
})

test('a future inbox routine waits until its start date',()=>{
 const data=db()
 data.routines=[{id:'later',cat:'inbox',start:'2027-01-05',checks:{}}]
 assert.equal(rank(data).length,0)
 assert.equal(plan(data,today,today,true)[0].score,policy.future)
 assert.equal(plan(data,'2027-01-05','2027-01-05')[0].score,policy.routine)
})

test('past work shows its outcome, skips remain skipped and timed work carries over',()=>{
 const data=db({[yesterday]:day(item('normal'),item('light',{basePriority:4}),
  item('timed',{basePriority:3,alarm:'10:00'}),item('habit',{series:'strength'}))})
 const states=()=>Object.fromEntries(history(data,yesterday,today).map(x=>[x.task.id,x.state]))
 assert.deepEqual(states(),{normal:'moved',light:'skipped',timed:'moved',habit:'missed'})
 assert.deepEqual(rank(data).map(e=>e.task.id),['normal','timed'])
 assert.equal(rank(data)[0].due,yesterday)
 assert.ok(!plan(data,'2027-05-01','2027-05-01').some(e=>e.task.id==='light'))
 const past=history(data,yesterday,today)
 for(const e of past){
  e.task.done=true
  e.task.completedOn=yesterday
 }
 assert.equal(rank(data).length,0)
 assert.equal(plan(data,yesterday,today).filter(e=>e.task.done).length,4)
})

test('a correction clears the duplicate step for today, undo restores it',()=>{
 const prior=item('old',{step:1,auto:true})
 const data=db({[yesterday]:day(prior),[today]:day(item('new',{step:1,auto:true}))})
 const previous=()=>history(data,yesterday,today)
 assert.equal(previous()[0].state,'moved')
 assert.equal(rank(data)[0].due,start)
 Object.assign(prior,{done:true,completedOn:yesterday,correctedOn:today})
 assert.equal(previous()[0].state,undefined)
 assert.equal(rank(data).length,0)
 prior.done=false
 delete prior.completedOn
 delete prior.correctedOn
 assert.equal(rank(data).length,1)
})

test('a missed routine can be corrected without checking the next occurrence',()=>{
 const r={id:'walk',cat:'health',start,checks:{}}
 const data={...db(),routines:[r]}
 const prev=history(data,yesterday,today)[0]
 assert.equal(prev.state,'missed')
 assert.equal(rank(data)[0].misses,4)
 prev.routine.checks[prev.source]=true
 assert.equal(rank(data)[0].misses,0)
 assert.equal(rank(data)[0].task.done,false)
})

test('history knows the energy destination, and backdating removes the future copy',()=>{
 const data=db({[yesterday]:day(item('short',{basePriority:3}))})
 const target='2027-01-05'
 data.days[yesterday].moves=[{id:'short',from:yesterday,source:yesterday,to:target,due:yesterday}]
 const [past]=history(data,yesterday,today)
 assert.equal(past.state,'moved')
 assert.equal(past.destination,target)
 assert.equal(plan(data,target,today).length,1)
 Object.assign(past.task,{done:true,completedOn:yesterday,correctedOn:today})
 assert.equal(plan(data,target,today).length,0)
 assert.equal(history(data,yesterday,today)[0].task.done,true)
})

test('backdating a moved daily check resets misses and undo restores its destination',()=>{
 const data=db({[yesterday]:day()})
 const r={id:'walk',cat:'health',start,checks:{}}
 data.routines=[r]
 data.days[yesterday].moves=[{id:r.id,series:r.id,from:yesterday,source:yesterday,to:today,due:yesterday}]
 assert.equal(history(data,yesterday,today)[0].destination,today)
 r.checks[yesterday]=true
 assert.equal(rank(data)[0].misses,0)
 assert.equal(rank(data)[0].move,undefined)
 assert.equal(rank(data)[0].task.done,false)
 delete r.checks[yesterday]
 assert.equal(rank(data)[0].move.from,yesterday)
})
