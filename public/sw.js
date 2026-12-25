const shellName='moscow-russian-shell-BUILD_ID'
const shell=['./','./index.html','./style.css','./moscow.svg','./logo.svg','./icon-192.png','./icon-512.png',
  './app.webmanifest','./app.js','./catalog.js','./icons.js','./numbers.js','./practice.js','./study.js','./lessons.js',
  './offline.js','./speaking.js','./dialogues.js','./manage.js','./library.json']
const url=path=>new URL(path,self.registration.scope).href
const files=new Set(shell.map(url))
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(shellName)
  await cache.addAll(shell.map(path=>new Request(url(path),{cache:'reload'})))
  await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys()){
    if(name.startsWith('moscow-russian-shell-')&&name!==shellName)await caches.delete(name)
  }
  await self.clients.claim()
})()))
async function clipResponse(request,id){
  const cache=await caches.open('moscow-russian-audio-v23')
  let bundle=await cache.match(url('./audio-v23.pack'))
  // Keep earlier downloads usable until a new full pack is saved.
  if(!bundle&&id<649)bundle=await caches.match(url('./audio-v22.pack'),{cacheName:'moscow-russian-audio-v22'})
  if(!bundle&&id<495)bundle=await caches.match(url('./audio.pack'),{cacheName:'moscow-russian-audio-v1'})
  if(!bundle)return fetch(request)
  const blob=await bundle.blob()
  const offsets=new DataView(await blob.slice(4+4*id,12+4*id).arrayBuffer())
  const audio=blob.slice(offsets.getUint32(0,true),offsets.getUint32(4,true),'audio/mpeg')
  const headers={'Content-Type':'audio/mpeg','Accept-Ranges':'bytes'}
  const range=request.headers.get('Range')?.match(/^bytes=(\d+)-(\d*)$/)
  if(!range)return new Response(audio,{headers})
  const start=+range[1], end=Math.min(range[2]?+range[2]:audio.size-1,audio.size-1)
  if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+audio.size}})
  headers['Content-Range']='bytes '+start+'-'+end+'/'+audio.size
  headers['Content-Length']=String(end-start+1)
  return new Response(audio.slice(start,end+1),{status:206,headers})
}
async function page(request,path){
  const cache=await caches.open(shellName)
  if(path===url('./library.json')||request.mode==='navigate'){
    try{
      const response=await fetch(request)
      if(response.ok){
        if(path===url('./library.json'))await cache.put(path,response.clone())
        return response
      }
    }catch{}
  }
  return (await cache.match(path))||fetch(request)
}
self.addEventListener('fetch',event=>{
  const request=event.request
  if(request.method!=='GET'||!request.url.startsWith(self.registration.scope))return
  const path=request.url.split(/[?#]/)[0]
  const audio=path.slice(self.registration.scope.length).match(/^audio\/(\d+)\.mp3$/)
  if(audio&&+audio[1]<799)event.respondWith(clipResponse(request,+audio[1]))
  else if(files.has(path))event.respondWith(page(request,path))
})
