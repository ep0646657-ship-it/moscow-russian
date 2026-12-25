import {readFileSync,writeFileSync,cpSync} from 'node:fs'
// Stage locally in dist. The Pages workflow uploads public directly.
const out=process.env.GITHUB_ACTIONS==='true'?'public':'dist'
if(out==='dist')cpSync('public',out,{recursive:true})
const files=Array.from({length:495},(_,i)=>readFileSync('public/audio/'+i+'.mp3'))
const header=Buffer.alloc(4*(files.length+2))
let size=header.length
for(const [id,file] of files.entries()){
  header.writeUInt32LE(size,4+4*id)
  size+=file.length
}
header.writeUInt32LE(size,4+files.length*4)
header.writeUInt32LE(size,0)
writeFileSync(out+'/audio.pack',Buffer.concat([header,...files]))
const sw=readFileSync('public/sw.js','utf8').replace('BUILD_ID',String(Date.now()))
writeFileSync(out+'/sw.js',sw)
