// A change is effective only when the repository owner confirms it on GitHub.
export const ownerID = 346589566
export const repository = 'ep0646657-ship-it/moscow-russian'
export const prefix = '[俄语词库] '
const norm = ru=>ru.normalize('NFC').replaceAll('\u0301','').trim().toLowerCase().replace(/\s+/gu,' ').replace(/[.!?…]+$/u,'')
const key = (n,ru)=>n+'|'+norm(ru)
export function applyChanges(base,issues) {
  const ids=new Map(), taken=new Set()
  for (const [i,group] of base.entries())for(const row of group.rows)taken.add(key(i,row[1]))
  for(const issue of [...issues].sort((a,b)=>a.number-b.number)){
    if (issue.pull_request || issue.user?.id!==ownerID || !issue.title?.startsWith(prefix) ||
        !Number.isSafeInteger(issue.number) || typeof issue.body!=='string' || issue.body.length>4000)continue
    const match=issue.body.match(/^\s*```json\s*([\s\S]+?)\s*```\s*$/)
    if(!match)continue
    let d
    try {d=JSON.parse(match[1])}catch{continue}
    if(!d||!['add','edit','remove'].includes(d.action))continue
    const old=ids.get(d.id)
    if(d.action!=='add'&&(!old||old.version!==d.version))continue
    if(d.action==='remove'){
      ids.delete(old.id);taken.delete(key(old.category,old.ru));continue
    }
    const {category,kind}=d
    if(!Number.isInteger(category)||!base[category]||!['词','说','听','发','看'].includes(kind))continue
    const [ru,zh,note]=[d.ru,d.zh,d.note].map(s=>typeof s==='string'?s.trim():'')
    if(!/[а-яё]/iu.test(ru)||!zh||ru.length>200||zh.length>160||note.length>240)continue
    const id=d.action==='add'?issue.number:old.id
    const identity=key(category,ru)
    if(taken.has(identity)&&!(d.action==='edit'&&identity===key(old.category,old.ru)))continue
    if(d.action==='edit')taken.delete(key(old.category,old.ru))
    ids.set(id,{id,category,kind,ru,zh,note,version:issue.number})
    taken.add(identity)
  }
  return [...ids.values()].sort((a,b)=>b.version-a.version)
}
