// Practice audio and microphone lifetimes never extend beyond the current card.
let disposePlayer, disposeRecorder
function endPractice(){
  disposePlayer?.();disposePlayer=null
  disposeRecorder?.();disposeRecorder=null
}
window.addEventListener('pagehide',endPractice)
window.addEventListener('pageshow',e=>{if(e.persisted)openTopic()})
function mountRecorder(area,example,pause=stop){
  disposeRecorder?.()
  area.innerHTML=`<div class="recordControls"><button class="soft" id="record">录音跟读</button>
    <button class="soft" id="replay" disabled>听自己</button>
    <button class="link" id="compare">听示范</button></div>
    <div class="hint" role="status" id="micInfo">录音只在本机回放，切换词句后清除。</div>`
  const rec=$('record'),replay=$('replay'),info=$('micInfo'),mine=new Audio()
  let recorder,stream,timeout,url,dead=false
  const release=()=>{clearTimeout(timeout);stream?.getTracks().forEach(t=>t.stop());stream=null}
  const discard=()=>{mine.pause();if(url)URL.revokeObjectURL(url);url=null;replay.disabled=true}
  const finishRec=()=>{
    if(recorder?.state==='recording'){
      recorder.stop()
      rec.disabled=true
      release()
    }
  }
  const silence=()=>{finishRec();mine.pause()}
  example.addEventListener('click',silence,true)
  const hide=()=>{if(document.hidden)silence()}
  document.addEventListener('visibilitychange',hide)
  disposeRecorder=()=>{
    dead=true;silence();release();discard()
    example.removeEventListener('click',silence,true)
    document.removeEventListener('visibilitychange',hide)
  }
  $('compare').onclick=()=>example.click()
  replay.onclick=async()=>{
    pause();mine.currentTime=0
    try{await mine.play()}catch{info.textContent='无法回放，请重新录音。'}
  }
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){
    rec.disabled=true;info.textContent='此浏览器不支持录音，请用新版 Chrome 或 Safari 打开。';return
  }
  rec.onclick=async()=>{
    if(recorder?.state==='recording'){finishRec();return}
    pause();discard();rec.disabled=true
    info.textContent='请允许使用麦克风。录音不会上传。'
    try{
      stream=await navigator.mediaDevices.getUserMedia({audio:true})
      if(dead||document.hidden){release();rec.disabled=false;return}
      pause()
      const chunks=[]
      recorder=new MediaRecorder(stream)
      recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
      recorder.onstop=()=>{
        release()
        if(dead)return
        rec.disabled=false;rec.textContent='重新录音'
        if(!chunks.length){info.textContent='录音为空，请再试一次。';return}
        url=URL.createObjectURL(new Blob(chunks,{type:recorder.mimeType||chunks[0].type}))
        mine.src=url;replay.disabled=false
        info.textContent='交替听示范和自己的录音，对比重音与语调。'
      }
      recorder.start()
      timeout=setTimeout(finishRec,30000)
      rec.disabled=false;rec.textContent='停止录音'
      info.textContent='正在录音，最长 30 秒。'
    }catch(error){
      release();rec.disabled=false
      info.textContent=error.name==='NotAllowedError'?'未获麦克风权限。可在浏览器的网站设置中允许后重试。':'无法使用麦克风，请检查设备或换浏览器重试。'
    }
  }
}
function showPlayer(){
  const initial=practiceSelection
  panel.innerHTML=`<section class="box player">
    <label>播放范围<select id="playlist">
      ${initial?'<option value="picked">'+escapeHTML(initial.name)+'</option>':''}
      <option value="all">全部场景</option><option value="stars">我的收藏</option>
      <option value="due">待复习</option><option value="markets">常见超市</option>
      ${groups.map((g,i)=>'<option value="'+i+'">'+g.name+'</option>').join('')}
    </select></label>
    <div id="track"></div>
    <div id="deck">
      <div class="pager"><button class="soft" id="backTrack">上一条</button>
      <button class="on" id="auto">开始连播</button><button class="soft" id="forward">下一条</button></div>
      <div class="modes">
        <label>语速<select id="speed"><option value="1">正常</option><option value="0.76">慢速</option></select></label>
        <label>句间停顿<select id="gap"><option value="1">1 秒</option><option value="3">3 秒</option><option value="5">5 秒</option><option value="0">无</option></select></label>
        <label>播放方式<select id="loop"><option value="once">顺序</option><option value="list">列表循环</option><option value="one">单句循环</option></select></label>
      </div>
      <div id="recArea"></div>
    </div><div class="hint" id="playerStatus" role="status"></div>
  </section>`
  const auto=$('auto'),status=$('playerStatus'),sound=new Audio()
  let keys=[],pos=0,continuous=false,delay,run=0
  function pause(){
    continuous=false;run++;clearTimeout(delay)
    sound.onended=sound.onerror=null;sound.pause()
    window.speechSynthesis?.cancel()
    auto.textContent='开始连播'
    status.textContent=''
    $('sample')?.classList.remove('active')
  }
  disposePlayer=pause
  function playTrack(loop){
    pause()
    continuous=loop
    const token=run,b=$('sample'),row=entries.get(keys[pos]).row
    b.classList.add('active')
    if(loop)auto.textContent='暂停连播'
    const failed=()=>{
      if(run!==token)return
      pause();status.textContent='播放失败，请检查网络、离线音频或设备的俄语语音。'
    }
    const done=()=>{
      if(run!==token)return
      b.classList.remove('active')
      if(!continuous)return
      delay=setTimeout(()=>{
        if(run!==token)return
        const mode=$('loop').value
        if(mode==='once'&&pos===keys.length-1){
          pause();status.textContent='这组已播完。';return
        }
        if(mode!=='one'){pos=(pos+1)%keys.length;draw()}
        playTrack(true)
      },Number($('gap').value)*1000)
    }
    if(row[4]==null){
      if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return failed()
      const u=new SpeechSynthesisUtterance(clean(row[1]))
      u.lang='ru-RU';u.rate=Number($('speed').value);u.onend=done;u.onerror=failed
      speechSynthesis.speak(u)
    }else{
      sound.src='./audio/'+row[4]+'.mp3'
      sound.playbackRate=Number($('speed').value)
      sound.onended=done;sound.onerror=failed
      sound.play().catch(failed)
    }
  }
  function draw(){
    const k=keys[pos],{row,i}=entries.get(k)
    $('track').innerHTML=`<div class="row"><b>${pos+1} / ${keys.length}</b><span class="muted">${groups[i].name}</span><button class="star"></button></div>
      <div class="ru" lang="ru">${escapeHTML(row[1])}</div><p>${escapeHTML(row[2])}</p>
      <button class="play" id="sample" aria-label="重听本句">${icon('sound')}</button>`
    starButton($('track').querySelector('.star'),k)
    $('sample').onclick=()=>playTrack(false)
    mountRecorder($('recArea'),$('sample'),pause)
  }
  function move(delta){
    const wasPlaying=continuous
    pause();pos=(pos+delta+keys.length)%keys.length;draw()
    if(wasPlaying)playTrack(true)
  }
  $('speed').onchange=()=>sound.playbackRate=Number($('speed').value)
  $('backTrack').onclick=()=>move(-1)
  $('forward').onclick=()=>move(1)
  auto.onclick=()=>{
    if(continuous)return pause()
    if(status.textContent==='这组已播完。'){pos=0;draw()}
    if(!$('replay').disabled||$('record').textContent==='停止录音')draw()
    playTrack(true)
  }
  $('playlist').onchange=()=>{
    pause();disposeRecorder?.()
    const value=$('playlist').value
    keys=value==='picked'?initial.keys.filter(k=>entries.has(k)):
      value==='stars'?data.stars.filter(k=>entries.has(k)):
      value==='due'?plan.due:[...entries.keys()].filter(k=>{
        const {row,i}=entries.get(k)
        return value==='all'||(value==='markets'?groups[i].sections?.[row[4]]==='常见超市':i===+value)
      })
    pos=0;$('deck').hidden=!keys.length
    if(keys.length)draw()
    else $('track').textContent='这里还没有词句，换一个播放范围试试。'
  }
  $('playlist').onchange()
}
