import {applyChanges,ownerID,prefix} from './changes.mjs'
import {readFileSync as read,statSync} from 'node:fs'
import assert from 'node:assert/strict'
const base=JSON.parse(read('public/groups.json','utf8')), rows=base.flatMap(g=>g.rows)
assert.equal(rows.length,159)
assert.equal(new Set(rows.map(r=>r[4])).size,158)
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
console.log('159 phrases, 158 audio files, permission, update and duplicate checks passed.')
