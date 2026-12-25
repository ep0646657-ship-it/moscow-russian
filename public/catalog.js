// Scene IDs and original group positions are permanent for shared links and learning records.
const categories=[
  {id:'daily',name:'日常交流',icon:'chat',scenes:['start','friends','actions']},
  {id:'shopping',name:'购物消费',icon:'cart',scenes:['markets','delivery','checkout','food','clothes','tobacco-alcohol']},
  {id:'dining',name:'餐饮美食',icon:'fork',scenes:['steak','central-asia','cafe']},
  {id:'travel',name:'交通出行',icon:'train',scenes:['metro','taxi','rail']},
  {id:'living',name:'居住生活',icon:'home',scenes:['linen','courier','parcel']},
  {id:'campus',name:'留学办事',icon:'book',scenes:['classroom','registration']},
  {id:'health',name:'医疗应急',icon:'medical',scenes:['pharmacy','clinic']},
  {id:'basics',name:'基础俄语',icon:'number',scenes:['numbers','time']}
]
const categoryFor=id=>categories.find(c=>c.id===id)
const parentFor=id=>categories.find(c=>c.scenes.includes(id))
const drillFor=id=>id.startsWith('drill-')&&categoryFor(id.slice(6))
if(typeof module!=='undefined')module.exports=categories
function sceneInfo(id){
  if(id==='markets')return {title:'常见超市',symbol:'shop',n:groups[1].rows.filter(r=>groups[1].sections[r[4]]==='常见超市').length}
  const i=topicLinks.indexOf(id)
  return {title:groups[i].name,symbol:topicIcons[i],n:groups[i].rows.length}
}
function sceneKeys(scope){
  const c=categoryFor(scope)
  if(scope==='stars')return data.stars.filter(k=>entries.has(k))
  return [...entries.keys()].filter(k=>{
    const {row,i}=entries.get(k)
    if(c)return c.scenes.includes(topicLinks[i])
    if(scope==='markets')return groups[i].sections?.[row[4]]==='常见超市'
    return scope==='all'||i===Number(scope)
  })
}
function scopeOptions(){
  return categories.map(c=>'<option value="'+c.id+'">'+c.name+'</option>').join('')
}
function scopeName(){return categoryFor(data.scope)?.name||'全部分类'}
function showCatalog(){
  $('tabs').innerHTML=categories.map(c=>`<a href="#${c.id}"><i>${icon(c.icon)}</i><span>${c.name}<small>${c.scenes.length} 个场景 · ${sceneKeys(c.id).length} 条</small></span>${icon('right')}</a>`).join('')
  $('stats').textContent=categories.length+' 个分类 · '+entries.size+' 条词句'
}
function rememberScene(){
  if(!parentFor(route))return
  data.recent=[route,...(data.recent||[]).filter(id=>id!==route&&parentFor(id))].slice(0,5)
  save()
}
function shortcuts(){
  const chips=ids=>ids.filter(parentFor).map(id=>{
    const {title,symbol}=sceneInfo(id)
    return '<a href="#'+id+'">'+icon(symbol)+title+'</a>'
  }).join('')
  $('pins').innerHTML=chips(data.pins||[])||'<button class="addPin" data-pins>＋ 固定常用场景</button>'
  $('recents').innerHTML=chips(data.recent||[])
  $('historyRow').hidden=!$('recents').childElementCount
  for(const bar of [$('pins'),$('recents')]){
    const items=[...bar.querySelectorAll('a')]
    const limit=innerWidth<620?2:5
    if(items.length<=limit)continue
    const toggle=document.createElement('button')
    toggle.className='moreChips'
    function expand(open){
      for(const a of items.slice(limit))a.hidden=!open
      toggle.textContent=open?'收起':'+'+(items.length-limit)
      toggle.setAttribute('aria-expanded',open)
      toggle.setAttribute('aria-label',(open?'收起':'展开')+bar.parentElement.querySelector('b').textContent)
      toggle.onclick=()=>expand(!open)
    }
    expand(false);bar.append(toggle)
  }
}
function editPins(){
  const selected=new Set((data.pins||[]).filter(parentFor))
  const list=$('pinChoices')
  list.innerHTML=categories.map(c=>`<fieldset><legend>${c.name}</legend>${c.scenes.map(id=>
    '<button type="button" class="soft" data-pick="'+id+'" aria-pressed="'+selected.has(id)+'">'+sceneInfo(id).title+'</button>').join('')}</fieldset>`).join('')
  list.onclick=e=>{
    const b=e.target.closest('[data-pick]')
    if(!b)return
    const id=b.dataset.pick
    selected.has(id)?selected.delete(id):selected.add(id)
    b.setAttribute('aria-pressed',selected.has(id))
  }
  $('savePins').onclick=()=>{
    data.pins=[...selected];save();shortcuts();$('pinDialog').close()
  }
  $('closePins').onclick=()=>$('pinDialog').close()
  $('pinDialog').showModal()
  list.scrollTop=0
}
function pinButton(id){
  const active=(data.pins||[]).includes(id)
  const b=document.createElement('button')
  b.className='pinButton'
  b.setAttribute('aria-pressed',active)
  b.setAttribute('aria-label',(active?'取消固定':'固定到首页')+sceneInfo(id).title)
  b.innerHTML=icon('pin')+(active?'已固定':'固定')
  b.onclick=()=>{
    data.pins=active?data.pins.filter(x=>x!==id):[...data.pins||[],id]
    save();b.replaceWith(pinButton(id))
    toast(active?'已取消固定':'已固定到首页')
  }
  return b
}
function categoryPage(c){
  const keys=sceneKeys(c.id)
  panel.innerHTML=`<div class="categoryHero">
    <div class="row"><strong>${c.scenes.length} 个场景 · ${keys.length} 条词句</strong>
    <button class="link" data-target data-scope="${c.id}">设为学习范围</button></div>
    <div class="training">
      <a href="#drill-${c.id}">${icon('book')}练习本类</a>
      <a href="#listening" data-listen="${c.id}">${icon('phones')}听力测试</a>
      <a href="#player" id="playCategory">${icon('sound')}连续播放</a>
    </div></div><section class="box sceneList"></section>`
  $('playCategory').onclick=()=>{practiceSelection={keys,name:c.name}}
  for(const id of c.scenes){
    const {title,symbol,n}=sceneInfo(id)
    const div=document.createElement('div')
    div.className='sceneRow'
    div.innerHTML=line(id,symbol,title,n+' 条'+(id==='delivery'?' · 含常见超市':''))
    div.append(pinButton(id))
    panel.querySelector('.sceneList').append(div)
  }
}
