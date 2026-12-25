import {applyChanges,ownerID,prefix} from './changes.mjs'
import {readFileSync as read,statSync} from 'node:fs'
import assert from 'node:assert/strict'
const base=JSON.parse(read('public/groups.json','utf8')), rows=base.flatMap(g=>g.rows)
assert.equal(rows.length,800)
assert.equal(new Set(rows.map(r=>r[4])).size,799)
assert.deepEqual(JSON.parse(read('public/index.html','utf8').match(/^const groups=(.*);$/m)[1]),base)
for(const g of base.slice(6))for(const r of g.rows)assert(g.sections[r[4]])
import numberReader from './public/numbers.js'
const numbers=numberReader(base[7].rows)
const plain=(n,money=false)=>numbers(n,money).join(' ').replaceAll('\u0301','')
assert.equal(plain(305),'триста пять')
assert.equal(plain(21001),'двадцать одна тысяча один')
assert.equal(plain(2354,true),'две тысячи триста пятьдесят четыре рубля')
assert.equal(plain(112000,true),'сто двенадцать тысяч рублей')
for(const n of [0,5,11,12,13,14,100,111,1012,100014])assert.equal(numbers(n,true).at(-1),'рубле́й')
for(const n of [1,21,101,11001])assert.equal(numbers(n,true).at(-1),'рубль')
for(const n of [2,3,4,22,104,999994])assert.equal(numbers(n,true).at(-1),'рубля́')
for(const n of [-1,0.5,1000000])assert.throws(()=>numbers(n))
for(let n=0;n<1000;n++){
 for(const x of [n,n*1000+n])assert(numbers(x,true).every(word=>base[7].rows.some(r=>r[1]===word)))
}
for(const row of rows)assert(statSync('public/audio/'+row[4]+'.mp3').size>1000)
const d={action:'add',category:0,kind:'词',ru:'приве́т',zh:'你好',note:'示例'}
const entry=(number,change,user=ownerID)=>({number,title:prefix+'测试',user:{id:user},body:'```json\r\n'+JSON.stringify(change)+'\r\n```'})
const edit={...d,action:'edit',id:1,version:1,zh:'你好呀'}
const history=[entry(1,d),entry(2,{...d,ru:'Привет!'}),entry(3,{...d,ru:'Спасибо!'}),entry(4,edit,8)]
assert.equal(applyChanges(base,history).length,1)
assert.equal(applyChanges(base,history)[0].zh,'你好')
history.push(entry(5,edit),entry(6,{...edit,zh:'过期'}))
assert.equal(applyChanges(base,history)[0].zh,'你好呀')
history.push(entry(7,{action:'remove',id:1,version:5},6))
assert.equal(applyChanges(base,history).length,1)
history.push(entry(8,{action:'remove',id:1,version:5}))
assert.equal(applyChanges(base,history).length,0)
assert.equal(applyChanges(base,[{...entry(1,d),pull_request:{}}]).length,0)
for(const f of ['public/index.html','public/manage.js','public/groups.json']){
 const src=read(f,'utf8')
 for(const forbidden of ['chatgpt.site','/api/library','Lenovo','LIBRARY_OWNER','ghp_','github_pat_'])assert(!src.includes(forbidden))
}
console.log('800 phrases, 799 audio files, number, permission, update and duplicate checks passed.')
import study from './public/study.js'
const ids=base.flatMap((g,i)=>g.rows.map(r=>study.key(r,i)))
assert.equal(new Set(ids).size,800)
assert.equal(study.key(['词','привет','','',null,{id:5}],1),'issue-5')
const state=study.empty()
const schedule=d=>study.plan(state,ids,d)
assert.deepEqual(schedule(50).next,ids.slice(0,10))
for(const id of schedule(50).next)study.mark(state,id,50,'yes')
assert.equal(schedule(50).next.length,0)
assert.equal(schedule(50).due.length,0)
assert.deepEqual(schedule(51).due,ids.slice(0,10))
assert.deepEqual(schedule(51).next,ids.slice(10,20))
study.mark(state,ids[0],51,'yes')
assert.equal(state.cards[ids[0]].due,54)
assert.equal(schedule(51).streak,2)
study.mark(state,ids[0],54,'yes')
assert.deepEqual(schedule(54).mastered,[ids[0]])
assert.equal(state.cards[ids[0]].due,61)
study.mark(state,ids[0],54,'miss')
assert(schedule(54).due.includes(ids[0]))
assert.equal(schedule(54).mastered.length,0)
study.mark(state,ids[0],54,'no')
study.mark(state,ids[0],54,'yes')
assert.equal(state.cards[ids[0]].due,55)
assert.equal(state.daily[54].review,1)
study.mark(state,ids[10],54,'hit')
assert.equal(state.daily[54].correct,1)
assert.equal(state.daily[54].total,2)
assert.equal(schedule(54).next.length,10)
assert.equal(study.day(new Date(2027,0,1))-study.day(new Date(2026,11,31)),1)
console.log('Study keys, daily limits, review intervals, listening and streak checks passed.')
import conversations from './public/dialogues.js'
assert.equal(conversations.length,base.length)
assert.equal(conversations.reduce((n,x)=>n+x[2].length,0),70)
for(const [i,[name,task,rounds]] of conversations.entries()){
  assert(name&&task)
  const scene=new Map(base[i].rows.map(r=>[r[4],r]))
  for(const turn of rounds){
    assert.equal(new Set(turn).size,4)
    for(const id of turn)assert(scene.has(id),name+' missing '+id)
    assert.equal(scene.get(turn[0])[0],'听')
    assert.equal(scene.get(turn[1])[0],'说')
  }
}
assert.equal(Object.values(base[1].sections).filter(x=>x==='常见超市').length,10)
const custom=study.empty()
delete custom.target
assert.equal(study.plan(custom,ids,0).next.length,10)
custom.target=7
study.mark(custom,ids[0],0,'yes')
study.mark(custom,ids[1],0,'no')
assert.equal(study.plan(custom,ids,0).next.length,5)
custom.target=1
assert.equal(study.plan(custom,ids,0).next.length,0)
assert.equal(study.plan(custom,ids,0).learned,2)
assert.deepEqual(study.plan(custom,ids,0).due,[ids[1]])
custom.target=25
assert.equal(study.plan(custom,ids,0).next.length,23)
console.log('Custom goals, 10 stores and all conversation rounds passed.')
import categories from './public/catalog.js'
assert.equal(categories.length,8)
const topics=read('public/practice.js','utf8').match(/const topicLinks=(\[[^\]]+\])/)[1]
const routes=JSON.parse(topics.replaceAll("'",'"'))
assert.equal(routes.length,base.length)
assert.deepEqual(categories.flatMap(c=>c.scenes).sort(),[...routes,'markets'].sort())
assert.equal(new Set(categories.map(c=>c.id)).size,8)
const scoped=study.empty()
scoped.target=3
study.mark(scoped,ids[0],0,'no')
study.mark(scoped,ids[11],0,'no')
const focus=ids.slice(10,20)
const scopedPlan=study.plan(scoped,ids,0,focus)
assert.deepEqual(scopedPlan.next,[ids[10]])
assert.deepEqual(scopedPlan.due,[ids[11],ids[0]])
assert.deepEqual(study.drill(scoped,focus,0),[ids[11],ids[10],ids[12]])
assert.equal(study.plan(scoped,ids,0).fresh.length,798)
console.log('Eight category pages, route coverage, focused plan and due order passed.')
