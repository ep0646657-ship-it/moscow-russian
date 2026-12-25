import {readFileSync,writeFileSync,cpSync} from 'node:fs'
// Stage locally in dist. The Pages workflow uploads public directly.
const out=process.env.GITHUB_ACTIONS==='true'?'public':'dist'
if(out==='dist')cpSync('public',out,{recursive:true})
const files=Array.from({length:649},(_,i)=>readFileSync('public/audio/'+i+'.mp3'))
const header=Buffer.alloc(4*(files.length+2))
let size=header.length
for(const [id,file] of files.entries()){
  header.writeUInt32LE(size,4+4*id)
  size+=file.length
}
header.writeUInt32LE(size,4+files.length*4)
header.writeUInt32LE(size,0)
writeFileSync(out+'/audio-v22.pack',Buffer.concat([header,...files]))
const build=String(Date.now())
let sw=readFileSync('public/sw.js','utf8').replace('BUILD_ID',build)
// A V2.1 worker may still control the first visit. Use distinct asset paths
// so it cannot mix a new HTML page with the old JS and CSS.
const page=readFileSync('public/index.html','utf8').replace(/(?:src|href)="\.\/([a-z]+\.(?:js|css))"/g,(match,file)=>{
  const path=build+'-'+file
  cpSync('public/'+file,out+'/'+path)
  sw=sw.replace("'./"+file+"'","'./"+path+"'")
  return match.replace(file,path)
})
writeFileSync(out+'/index.html',page)
writeFileSync(out+'/sw.js',sw)
