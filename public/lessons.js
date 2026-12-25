const panel=$('panel')
const goalButton=()=>'<button class="soft" data-target>每天 '+plan.target+' 条 · 调整</button>'
document.addEventListener('click',e=>{
  const trigger=e.target.closest('[data-target]')
  if(!trigger)return
  $('goalScope').innerHTML='<option value="all">全部分类</option>'+scopeOptions()
  $('goalScope').value=trigger.dataset.scope||categoryFor(data.scope)?.id||'all'
  $('target').max=entries.size
  $('target').value=plan.target
  $('goalDialog').showModal()
})
for(const b of $('presets').children)b.onclick=()=>{$('target').value=b.textContent}
$('cancelTarget').onclick=()=>$('goalDialog').close()
$('goalForm').onsubmit=e=>{
  e.preventDefault()
  data.target=$('target').valueAsNumber
  data.scope=$('goalScope').value
  save();$('goalDialog').close()
  if(route==='learn'){
    const key=session?.keys[session.pos]
    sync()
    session=null
    render()
    if(plan.next.indexOf(key)>0){session.pos=plan.next.indexOf(key);question()}
  }else render()
  toast(scopeName()+' · 每天 '+data.target+' 条新词句')
}
function line(url, symbol, title, caption){
  return `<a class="line" href="#${url}"><i>${icon(symbol)}</i><span>${title}<small>${caption}</small></span>${icon('right')}</a>`
}
function summary(){
  return '<div class="summary">'+['mastered','pending','fresh'].map(s=>`<a href="#${s}"><strong>${plan[s].length}</strong>${lists[s]}</a>`).join('')+'</div>'
}
function showPanel(){
  const drill=drillFor(route)
  if(drill)return session?question():startSession(study.drill(data,sceneKeys(drill.id),today))
  if(route==='player')return showPlayer()
  if(route==='dialogue')return showDialogue()
  const log=data.daily[today]
  if(route==='me'){
    panel.innerHTML=`<section class="box"><h2>学习记录</h2>
      <p class="muted">累计学习 ${Object.keys(data.daily).length} 天 · 连续 ${plan.streak} 天</p>
      ${summary()}
      <p>今天新学 ${plan.learned} 条，复习 ${log?.review||0} 条。听力共答 ${log?.total||0} 题，答对 ${log?.correct||0} 题。</p>
      <p class="hint">学习范围 · ${scopeName()}</p>
      <div class="row">${goalButton()}<a class="link" href="#study">查看学习计划</a></div></section>
      <section class="box"><h2>离线使用</h2>
      <p class="muted">下载后可离线点读基础词库、练习数字和听力。站长另加的词句需设备支持离线俄语语音。</p>
      <button id="download" class="on">下载离线音频 · 10.3 MB</button><p class="hint" id="offlineInfo" role="status"></p>
      <details><summary>添加到手机桌面</summary><p>用 Safari 打开后点分享，或在 Chrome 里打开菜单，选择“添加到主屏幕”或“安装应用”。请在常用的入口下载离线音频。</p></details></section>
      <section class="box"><h2>阅读设置</h2>
      <label>外观<select id="theme"><option value="light">浅色</option><option value="dark">深色</option></select></label>
      <label>词句字号<select id="size"><option value="1">标准</option><option value="1.15">较大</option><option value="1.3">最大</option></select></label>
      <div class="ru" lang="ru">Здра́вствуйте!</div></section>
      <p class="hint">收藏和学习记录仅保存在当前浏览器。清除网站数据或退出无痕模式可能丢失记录和离线音频。</p>`
    for(const k of ['theme','size']){
      $(k).value=data[k]
      $(k).onchange=()=>{data[k]=k==='size'?Number($(k).value):$(k).value;settings();save()}
    }
    setupDownload()
  } else if(route==='study'){
    panel.innerHTML=`<section class="box"><div class="row"><h2>今天的任务</h2>${goalButton()}</div>
      <p class="hint">学习范围 · ${scopeName()} · ${plan.available.length} 条未学习</p>
      ${line('learn','book','每日新词','今天共学 '+plan.learned+' 条 · 还剩 '+plan.next.length+' 条')}
      ${line('review','review','间隔复习',plan.due.length+' 条待复习')}
      ${line('listening','phones','听力测试','听俄语，选中文 · 每组最多 10 题')}
      ${line('dialogue','chat','情景对话','练习 '+conversations.length+' 个场景 · 三种难度')}
      ${line('player','sound','连播与跟读','循环收听、录音和回放对比')}</section>
      <section class="box">${summary()}<p class="muted">连续记住 3 次就计为已掌握。复习间隔依次为 1、3、7、14、30、60 天。没记住或听错的词句会回到当天复习。</p>
      <a class="link" href="#due">查看待复习词句</a></section>`
  } else if(route==='listening'&&!session){
    panel.innerHTML=`<section class="box"><h2>听俄语，选中文</h2><p class="muted">每题可重播或慢放。答错的词句会加入今天的复习。</p>
      <label>练习范围<select id="scope"><option value="all">全部场景</option>
      <option value="stars">我的收藏</option><optgroup label="按分类">${scopeOptions()}</optgroup>
      <optgroup label="按场景"><option value="markets">常见超市</option>${groups.map((g,i)=>'<option value="'+i+'">'+g.name+'</option>').join('')}</optgroup></select></label>
      <button class="on" id="startTest">开始测试</button><p id="testHint" role="status"></p></section>`
    $('scope').value=listenScope||categoryFor(data.scope)?.id||'all'
    $('startTest').onclick=()=>{
      const scope=$('scope').value
      const pool=sceneKeys(scope)
      if(!pool.length){$('testHint').textContent='还没有收藏。先在词句下方点星标，或切换练习范围。';return}
      startSession(shuffle(pool).slice(0,10),pool)
    }
  } else if(session)question()
  else startSession(route==='learn'?plan.next:plan.due)
}
let listenScope=''
document.addEventListener('click',e=>{
  const link=e.target.closest('a[href="#listening"]')
  if(link)listenScope=route==='stars'?'stars':link.dataset.listen||''
})
function shuffle(list){
  const copy=list.slice()
  for(let n=copy.length;n>1;n--){
    const j=Math.floor(Math.random()*n)
    ;[copy[n-1],copy[j]]=[copy[j],copy[n-1]]
  }
  return copy
}
function startSession(keys,pool){
  session={keys,pool,pos:0,mistakes:[],right:0,answered:new Map()}
  question()
}
function finish(){
  const {keys,mistakes,right,pool}=session
  sync()
  const skipped=keys.filter(k=>!session.answered.has(k))
  const drill=drillFor(route)
  const title=pool?'听力测试完成':skipped.length?'还有 '+skipped.length+' 条未作答':keys.length?'这组练完了':route==='learn'?'今日新词已学完':'今天没有待复习的词句'
  const result=pool?'答对 '+right+' / '+keys.length+' 题':keys.length?'记住 '+right+' 条，没记住 '+mistakes.length+' 条。':'今天已新学 '+plan.learned+' 条。'
  panel.innerHTML=`<section class="box lesson"><h2>${title}</h2><p>${result}</p>
    ${mistakes.length?'<p class="muted">已加入复习</p>'+mistakes.map(k=>{
      const [type,ru,zh]=entries.get(k).row
      return '<p><b lang="ru">'+escapeHTML(ru)+'</b><br>'+escapeHTML(zh)+'</p>'
    }).join(''):''}
    <div class="align">
    ${!pool&&skipped.length?'<button class="on" id="resume">继续未作答的词句</button>':''}
    ${route==='learn'?goalButton():''}
    ${drill?'<a class="primary" href="#'+drill.id+'">返回'+drill.name+'</a>':''}
    ${plan.due.length?'<button id="again" class="on">复习 '+plan.due.length+' 条</button>':''}
    ${pool?'<button id="repeat" class="soft">再测一组</button>':''}
    <a class="link" href="#study">返回学习计划</a></div></section>`
  if($('resume'))$('resume').onclick=()=>startSession(skipped)
  if($('again'))$('again').onclick=()=>{
    if(route==='review')startSession(plan.due)
    else location.hash='review'
  }
  if($('repeat'))$('repeat').onclick=()=>startSession(shuffle(pool).slice(0,10),pool)
}
function question(){
  endPractice();stop()
  const {keys,pos,pool}=session
  window.scrollTo(0,0)
  if(pos>=keys.length)return finish()
  const k=keys[pos],{row,i}=entries.get(k),[type,ru,zh,note]=row
  panel.innerHTML=`<section class="box lesson">
    <div class="row"><b>${pos+1} / ${keys.length}</b><span class="muted">${pool?'听音选义':groups[i].name}</span><button class="star"></button></div>
    ${pool?'':'<div class="prompt">'+escapeHTML(zh)+'</div>'}
    <button class="play" aria-label="播放俄语">${icon('sound')}</button>
    <button id="pace" aria-pressed="${slow}" class="${slow?'on':'soft'}">慢速</button>
    <div id="options"></div>
    <div id="solution" hidden><div class="ru" lang="ru">${escapeHTML(ru)}</div>
      <p class="note">${escapeHTML(note)}</p><div id="feedback" role="status"></div>
      <div class="align" id="answerActions"></div></div>
    ${pool?'':'<div class="pager"><button class="soft" id="prev">上一条</button><button class="on" id="next">下一条</button></div><div id="recArea"></div>'}</section>
    <div class="row"><a class="link" href="#${drillFor(route)?.id||'study'}">退出练习</a>${route==='learn'?goalButton():''}</div>`
  const b=panel.querySelector('.play')
  b.onclick=()=>pronounce(row,b)
  panel.querySelector('#pace').onclick=()=>{
    $('slow').click()
    $('pace').className=slow?'on':'soft'
    $('pace').setAttribute('aria-pressed',slow)
    b.click()
  }
  starButton(panel.querySelector('.star'),k)
  const advance=()=>{session.pos++;question()}
  function record(correct){
    if(today!==study.day()){updateDay();return false}
    if(session.answered.has(k))return false
    session.answered.set(k,correct)
    // An early correct recall should not push the next scheduled review further away.
    if(!(drillFor(route)&&correct&&data.cards[k]?.due>today))
      study.mark(data,k,today,pool?(correct?'hit':'miss'):(correct?'yes':'no'))
    if(correct)session.right++
    else session.mistakes.push(k)
    save()
    return true
  }
  const action=$('answerActions')
  if(pool){
    const choices=new Set([zh])
    // Prefer plausible distractors from the same scene and phrase type.
    const sameScene=shuffle([...entries.keys()].filter(id=>entries.get(id).i===i))
    const similar=sameScene.filter(id=>entries.get(id).row[0]===type)
    for(const id of [...similar,...sameScene,...shuffle(pool)]){
      const other=entries.get(id).row
      if(norm(other[1])!==norm(ru))choices.add(other[2])
      if(choices.size===4)break
    }
    for(const value of shuffle([...choices])){
      const option=document.createElement('button')
      option.className='choice';option.textContent=value
      option.onclick=()=>{
        if(option.disabled||!record(value===zh))return
        for(const el of $('options').children){
          el.disabled=true
          if(el.textContent===zh)el.classList.add('good')
        }
        if(value!==zh)option.classList.add('bad')
        $('feedback').textContent=value===zh?'答对了！':'正确答案是「'+zh+'」，已加入复习。'
        $('solution').hidden=false
        action.innerHTML='<button class="on">'+(pos===keys.length-1?'查看结果':'下一题')+'</button>'
        action.firstChild.onclick=advance
        action.scrollIntoView({block:'nearest'})
      }
      $('options').append(option)
    }
    b.click()
  }else{
    $('prev').disabled=pos===0
    $('prev').onclick=()=>{session.pos--;question()}
    if(pos===keys.length-1)$('next').textContent='查看小结'
    $('next').onclick=advance
    mountRecorder($('recArea'),b)
    if(session.answered.has(k)){
      $('solution').hidden=false
      $('feedback').textContent=session.answered.get(k)?'已记住 · 回看':'已加入复习 · 回看'
      return
    }
    $('options').innerHTML='<p class="hint">点「看俄语」核对答案，直接翻页不计进度。</p><button class="soft">看俄语</button>'
    $('options').lastChild.onclick=()=>{
      $('options').hidden=true;$('solution').hidden=false
      b.click()
      action.innerHTML='<button class="soft">没记住</button><button class="on">记住了</button>'
      action.firstChild.onclick=()=>{if(record(false))advance()}
      action.lastChild.onclick=()=>{if(record(true))advance()}
    }
  }
}
