import test from 'node:test'
import assert from 'node:assert/strict'
import {sample,shift,readTime,restore,getDay,dateKey,parse,ask,end,gaps,delay,quickAdd,plan,place,current,task} from '../web/core.mjs'
import {view} from '../web/views.mjs'
import {pages} from '../web/pages.mjs'
const key='2026-12-23'
const s=()=>sample(key)

test('all navigation routes render original local artwork',()=>{
 const state=s()
 for(const page of pages){
   const html=view(state,{page,today:key,key,flash:0,flip:false,notes:false,running:false,elapsed:0},getDay(state,key),580)
   assert.match(html,/class="art day"/)
   assert.equal(html.match(/.{1,100}(undefined|NaN).{1,100}/)?.[0],undefined,page)
 }
})
test('input routing, durations and day boundary',()=>{
 const state=s()
 quickAdd(state,key,'Gym at 5, buy milk and call Ana tomorrow for 45 min')
 assert.equal(state.days[key].blocks.find(b=>b.title==='Gym').start,1020)
 assert.equal(state.days[key].tasks.at(-1).title,'buy milk')
 assert.equal(state.shopping.at(-1),'milk')
 assert.equal(state.days[shift(key,1)].tasks[0].length,45)
 assert.equal(shift('2026-12-31',1),'2027-01-01')
 assert.equal(readTime('12am'),0)
 assert.equal(readTime('12pm'),720)
 assert.equal(readTime('05:00'),300)
 assert.throws(()=>parse('Lunch at 25:00'))
 assert.throws(()=>parse('Write for 0 min'))
})
test('planner prioritizes high priority work inside free gaps and leaves overflow',()=>{
 const state=s()
 const d=state.days[key]
 d.blocks=[]
 d.tasks=[task(state,'Low'),task(state,'Urgent',45,2),task(state,'Short',15)]
 plan(state,key,1260)
 assert.deepEqual(d.blocks.map(t=>t.title),['Urgent','Short'])
 assert.equal(d.tasks[0].title,'Low')
 assert.equal(gaps(d.blocks,1260,1320).length,0)
})
test('assistant agrees with timeline, fixed appointments and remaining time',()=>{
 const state=s(),day=state.days[key]
 assert.equal(end(current(day,580))-580,80)
 assert.match(ask(state,key,580,'when am I free?'),/11:00 to 11:30/)
 ask(state,key,580,'Move lunch to 2pm')
 assert.equal(day.blocks.find(t=>t.title==='Lunch').start,840)
 assert.throws(()=>ask(state,key,580,'Move lunch to 11:30'))
 assert.throws(()=>ask(state,key,580,'Move design review to 4pm'))
 assert.deepEqual(restore(JSON.stringify(state)),state)
})
test('late shifts skip fixed appointments, queue overflow and preserve IDs',()=>{
 const state=s()
 delay(state,key,580,30)
 assert.equal(state.days[key].blocks.find(b=>b.fixed).start,690)
 assert.equal(state.days[shift(key,1)].tasks[0].title,'Reading')
 assert.deepEqual(restore(JSON.stringify(state)),state)
})
test('arbitrary moves, plans and delays preserve non-overlap',()=>{
 for(let i=0;i<50;i++){
   const state=s(),d=state.days[key]
   plan(state,key,i*30)
   const b=d.blocks.find(t=>!t.fixed)
   try{place(state,key,b,key,i*25)}catch(e){assert.match(e.message,/fixed/)}
   delay(state,key,500,i*10)
   for(const [i,b] of d.blocks.entries())if(i)assert.ok(end(d.blocks[i-1])<=b.start)
   assert.deepEqual(restore(JSON.stringify(state)),state)
 }
})
test('backup rejects malformed shapes, duplicate IDs and overlaps',()=>{
 assert.throws(()=>restore('null'))
 assert.throws(()=>restore('{bad'))
 for(const edit of [s=>s.profile.currency='<x>',s=>s.days[key].tasks.push(s.days[key].tasks[0]),s=>s.days[key].blocks[0].length=120,s=>s.load=['hi']]){
   const state=s();edit(state)
   assert.throws(()=>restore(JSON.stringify(state)))
 }
})
test('mixed fixed and flexible moves keep titles and place displaced tasks in order',()=>{
 const state=s(),day=state.days[key]
 quickAdd(state,key,'Gym at 5, buy milk')
 assert.equal(day.blocks.find(b=>b.title==='Call Ana').start,1050)
 assert.equal(day.blocks.find(b=>b.title==='Gym').start,1020)
 const next=shift(key,1)
 place(state,key,day.tasks.at(-1),next,540)
 assert.equal(state.days[next].blocks[0].title,'buy milk')
 assert.equal(day.tasks.some(t=>t.title==='buy milk'),false)
 assert.equal(day.blocks.find(t=>t.title==='Design review').start,690)
})
test('view escapes profile names and task text, and can render an empty day',()=>{
 const state=s(),next=shift(key,1)
 const v={page:'Today',today:next,key:next,notes:false}
 state.profile.name='<b>Guest</b>'
 assert.match(view(state,v,getDay(state,next),20),/Free time/)
 quickAdd(state,next,'<img src=x> at 2pm')
 const html=view(state,v,getDay(state,next),20)
 assert.doesNotMatch(html,/<img src=x>|<b>Guest<\/b>/)
 assert.match(html,/&lt;img src=x&gt;/)
})

test('timeline uses exact drop times and protects appointments and completed rows',()=>{
 const state=s(),day=getDay(state,key)
 const call=day.blocks.find(b=>b.title==='Call Ana')
 const fixed=day.blocks.find(b=>b.fixed)
 day.blocks[0].done=true
 const html=view(state,{page:'Today',today:key,key},day,700)
 assert.match(html,new RegExp('data-movable id="item'+call.id+'"'))
 for(const item of [fixed,day.blocks[0]])
   assert.doesNotMatch(html,new RegExp('data-movable id="item'+item.id+'"'))
 const before=JSON.stringify(state)
 assert.throws(()=>place(state,key,call,key,fixed.start),/fixed/)
 assert.equal(JSON.stringify(state),before)
 place(state,key,call,key,961)
 assert.equal(day.blocks.find(b=>b.id===call.id).start,961)
 assert.equal(day.blocks.filter(b=>b.id===call.id).length,1)
})
