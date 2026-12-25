import { readFileSync,writeFileSync } from 'node:fs'
import {applyChanges,repository,ownerID} from './changes.mjs'
const base=JSON.parse(readFileSync('public/groups.json','utf8'))
if(process.env.GITHUB_REPOSITORY!==repository||!process.env.GH_TOKEN)throw Error('Use the site repository workflow.')
const issues=[]
for(let p=1;;p++){
 const url=new URL('https://api.github.com/repos/'+repository+'/issues')
 url.search=new URLSearchParams({state:'all',creator:repository.split('/')[0],sort:'created',direction:'asc',per_page:100,page:p})
 const r=await fetch(url,{headers:{Authorization:'Bearer '+process.env.GH_TOKEN,Accept:'application/vnd.github+json'},signal:AbortSignal.timeout(30000)})
 if(!r.ok)throw Error('GitHub API status '+r.status)
 const result=await r.json()
 issues.push(...result.filter(x=>x.user?.id===ownerID))
 if(result.length<100)break
}
const items=applyChanges(base,issues)
writeFileSync('public/library.json',JSON.stringify({items}))
console.log('Added vocabulary:',items.length)
await import('./bundle.mjs')
