const storeName='moscow-russian:study-v2'
let data=study.empty(), route='', session=null, entries=new Map(), today=study.day(), plan
try { data=JSON.parse(localStorage.getItem(storeName))||data }
catch { $('storageWarning').hidden=false }
function save(){
  try { localStorage.setItem(storeName, JSON.stringify(data)) }
  catch { $('storageWarning').hidden=false }
}
function settings(){
  document.documentElement.classList.toggle('dark',data.theme==='dark')
  document.documentElement.style.setProperty('--scale',data.size)
}
settings()
function indexRows(){
  entries=new Map()
  groups.forEach((g,i)=>g.rows.forEach(row=>entries.set(study.key(row,i),{row,i})))
  showCatalog()
}
indexRows()
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const lists={stars:'我的收藏',fresh:'未学习',mastered:'已掌握',pending:'学习中',due:'待复习'}
const pages={study:'学习计划',learn:'今日学习',review:'今日复习',listening:'听力测试',me:'我的',dialogue:'情景对话',player:'连播与跟读',markets:'常见超市',...lists}
let practiceSelection=null, dialogueScene=0
function isTopic(){return topicLinks.includes(route)}
function openTopic(){
  route=location.hash.slice(1)
  if(!Object.hasOwn(pages,route)&&!isTopic()&&!categoryFor(route)&&!drillFor(route))route=''
  idx=Math.max(0,topicLinks.indexOf(route))
  selectedSection='';$('search').value='';session=null
  if(route==='markets'){idx=1;selectedSection='常见超市'}
  if(route!=='listening')listenScope=''
  rememberScene()
  if(route!=='player')practiceSelection=null
  window.scrollTo(0,0)
  render()
}
window.addEventListener('hashchange',openTopic)
function sync(){
  today=study.day()
  const scope=categoryFor(data.scope)
  plan=study.plan(data,[...entries.keys()],today,scope?sceneKeys(scope.id):null)
}
function updateDay(){
  if(today!==study.day()){
    session=null;render()
  }
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateDay()})
window.addEventListener('storage',e=>{
  if(e.key!==storeName||!e.newValue)return
  data=JSON.parse(e.newValue);settings()
  if(!session&&!['dialogue','player'].includes(route))render()
})
function dashboard(){
  shortcuts()
  $('currentScope').textContent=scopeName()+' ›'
  $('streak').textContent=plan.streak?'连续学习 '+plan.streak+' 天':'每天 '+plan.target+' 条'
  const goal=Math.min(plan.target,plan.learned+plan.available.length)
  $('goal').max=goal||1
  $('goal').value=plan.learned
  $('count').textContent=goal?(plan.learned>goal?'已学 '+plan.learned+' 条':plan.learned+' / '+goal):'已学完'
  const label=plan.next.length?(plan.learned?'继续学习':'开始学习'):plan.due.length?'开始复习':'查看进度'
  $('begin').href=plan.next.length?'#learn':plan.due.length?'#review':'#study'
  $('begin').innerHTML=label+icon('arrow')
  $('badge').textContent=plan.due.length
  $('badge').hidden=!plan.due.length
}
function starButton(b,k){
  const on=data.stars.includes(k)
  b.setAttribute('aria-label',on?'取消收藏':'收藏词句')
  b.setAttribute('aria-pressed',on)
  b.innerHTML=icon('star')
  b.onclick=()=>{
    if(on)data.stars=data.stars.filter(x=>x!==k)
    else data.stars.unshift(k)
    save()
    if(route==='stars'&&!$('search').value.trim())render()
    else starButton(b,k)
    toast(on?'已取消收藏':'已加入收藏')
  }
}
function pronounce(row,b){
  if(row[4]==null)say(row[1],b)
  else play(row[4],b)
}
function phrase(k){
  const {row,i}=entries.get(k),[type,ru,zh,note,id,item]=row
  const a=document.createElement('article')
  a.innerHTML=`<div class="info"><p><span class="tag t${type}">${lbl[type]}</span>${escapeHTML(zh)}</p>
    <button class="reveal">看俄语</button><div class="answer"><p lang="ru" class="ru">${escapeHTML(ru)}</p>
    ${note?'<p class="note">'+escapeHTML(note)+'</p>':''}</div>
    <div class="actions"><button class="star"></button><button class="copy">复制</button><button class="shadow">跟读</button>
    ${!isTopic()||$('search').value?'<a class="muted" href="#'+topicLinks[i]+'">'+groups[i].name+'</a>':''}</div></div>
    <button class="play" aria-label="播放俄语">${icon('sound')}</button>`
  const find=s=>a.querySelector('.'+s),rev=find('reveal'),ans=find('answer')
  rev.hidden=!quiz;ans.hidden=quiz
  rev.onclick=()=>{ans.hidden=false;rev.hidden=true}
  find('play').onclick=e=>pronounce(row,e.currentTarget)
  find('copy').onclick=()=>copy(clean(ru))
  find('shadow').onclick=()=>{practiceSelection={keys:[k],name:'单句跟读'};location.hash='player'}
  starButton(find('star'),k)
  manage(a,item)
  return a
}
function render(){
  endPractice();stop();sync()
  const q=norm($('search').value.trim()),home=!route&&!q
  const category=categoryFor(route),parent=parentFor(route),drill=drillFor(route)
  const list=Object.hasOwn(lists,route), library=!!q||isTopic()||list||route==='markets'
  $('home').hidden=$('scenes').hidden=!home
  $('control').hidden=!(library||home||category)
  $('search').placeholder=category?'搜索'+category.name+'里的词句':'搜索中文或俄语'
  $('search').setAttribute('aria-label',$('search').placeholder)
  $('slow').hidden=$('quiz').hidden=!library
  $('library').hidden=!library
  $('subhead').hidden=home
  $('panel').hidden=library||home
  const back=$('subhead').querySelector('a')
  const up=parent||drill
  back.href='#'+(q?route:up?.id||'')
  back.setAttribute('aria-label',q?'退出搜索':'返回'+(up?.name||'首页'))
  $('subhead').querySelector('.pinButton')?.remove()
  if(parent&&!q)$('subhead').append(pinButton(route))
  $('pageTitle').textContent=q?(category?category.name+' · 搜索':'搜索结果'):category?category.name:drill?drill.name+' · 练习':isTopic()?groups[idx].name:pages[route]||''
  const current=home||q||parent||category?'':route==='stars'||route==='me'?route:'study'
  for(const a of document.querySelectorAll('.dock a')){
    if(a.getAttribute('href')==='#'+current)a.setAttribute('aria-current','page')
    else a.removeAttribute('aria-current')
  }
  $('items').replaceChildren()
  $('panel').replaceChildren()
  if(home)return dashboard()
  if(category&&!q)return categoryPage(category)
  if(!library)return showPanel()
  const group=groups[idx]
  renderTools(q,group)
  if(route==='markets')$('sections').replaceChildren()
  let keys
  if(q)keys=sceneKeys(category?.id||'all').filter(k=>{
    const {row,i}=entries.get(k),g=groups[i]
    return norm([g.name,g.sections?.[row[4]],g.aliases?.[row[4]],...row.slice(1,4)].join(' ')).includes(q)
  })
  else if(list)keys=route==='stars'?data.stars.filter(k=>entries.has(k)):plan[route]
  else keys=group.rows.filter(a=>!selectedSection||group.sections?.[a[4]]===selectedSection).map(row=>study.key(row,idx))
  $('heading').textContent='共 '+keys.length+' 条词句'
  $('tip').textContent=q?(keys.length?(category?'已搜索「'+category.name+'」分类。':'已搜索所有场景。'):'换个短词试试，比如“卡”“水”或“门”。'):list?(route==='stars'&&!keys.length?'在词句下方点星标，常用的话就收在这里。':''):group.tip
  if(route==='stars'&&!q&&keys.length)$('tip').innerHTML='<a class="link" href="#listening">用收藏练听力</a>'
  if(route==='markets'&&!q)$('tip').textContent='听店名、认招牌。点复制即可把俄语店名粘贴到地图里。中文名称仅作记忆提示。'
  $('practiceLinks').innerHTML=keys.length?'<a href="#player" id="playList">'+icon('sound')+'连播跟读</a>':''
  if(keys.length)$('playList').onclick=()=>{
    practiceSelection={keys,name:q?'搜索结果':selectedSection||$('pageTitle').textContent}
  }
  if(isTopic()&&!q){
    const a=document.createElement('a')
    a.href='#dialogue';a.innerHTML=icon('chat')+'练对话'
    a.onclick=()=>{dialogueScene=idx}
    $('practiceLinks').append(a)
  }
  $('items').replaceChildren(...keys.map(phrase))
}
$('search').oninput=()=>{
  render()
  if(window.scrollY>0)window.scrollTo(0,0)
}
document.addEventListener('click',e=>{
  if(e.target.closest('[data-pins]'))return editPins()
  const a=e.target.closest('a')
  if(a && a.getAttribute('href')==='#'+route && ($('search').value||selectedSection||session)){
    e.preventDefault()
    openTopic()
  }
})
$('clearRecent').onclick=()=>{data.recent=[];save();shortcuts()}
