const recordings='moscow-russian-audio-v23'
let downloadBusy=false, offlineReady=false
const installed = 'serviceWorker' in navigator && window.isSecureContext
  ? navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).catch(()=>null)
  : Promise.resolve(null)
function showDownload(text){
  if(!$('download'))return
  $('download').disabled=downloadBusy||offlineReady
  $('download').textContent=downloadBusy?'正在下载…':offlineReady?'已下载全部基础录音':'下载离线音频 · 10.3 MB'
  $('offlineInfo').textContent=text|| (offlineReady?'离线就绪 · 800 条词句，799 段录音':'首次下载时请保持网络连接。')
}
async function setupDownload(){
  showDownload()
  try{
    const cache=await caches.open(recordings)
    offlineReady=!!await cache.match('./audio-v23.pack')
    showDownload()
    if(!$('download'))return
    $('download').onclick=async()=>{
      downloadBusy=true;showDownload('正在准备页面和音频，请稍候。')
      let error=''
      try{
        const ready=await Promise.race([installed,new Promise(resolve=>setTimeout(()=>resolve(null),30000))])
        if(!ready)throw Error('offline unavailable')
        const r=await fetch('./audio-v23.pack')
        if(!r.ok)throw Error('download failed')
        const blob=await r.blob()
        const size=new DataView(await blob.slice(0,4).arrayBuffer()).getUint32(0,true)
        if(size!==blob.size||size<10260000)throw Error('incomplete')
        await cache.put('./audio-v23.pack',new Response(blob))
        offlineReady=true
        await caches.delete('moscow-russian-audio-v22').catch(()=>{})
        await caches.delete('moscow-russian-audio-v1').catch(()=>{})
      }catch{error='下载失败，请检查网络和可用空间后重试。'}
      downloadBusy=false;showDownload(error)
      if(offlineReady)toast('基础词库和录音已可离线使用')
    }
    if(!await installed)throw Error('unsupported')
  }catch{
    if($('download')){
      $('download').disabled=true
      $('offlineInfo').textContent='离线功能暂不可用。请使用支持离线存储的浏览器并联网刷新。'
    }
  }
}
