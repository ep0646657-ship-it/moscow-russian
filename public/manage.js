const repository='ep0646657-ship-it/moscow-russian'
let owner=false,editing=null,loaded=false
function prepare(d,description){
 const params=new URLSearchParams({title:'[俄语词库] '+description,body:'```json\n'+JSON.stringify(d,null,2)+'\n```'})
 const url='https://github.com/'+repository+'/issues/new?'+params.toString()
 if(url.length>7200)throw Error('内容太长，请缩短后再提交。')
 $('follow').href=url
 window.open(url,'_blank','noopener,noreferrer')
 $('confirmation').hidden=false
}
function manage(a,item){
 if(!owner||!item)return
 const area=document.createElement('div');area.className='manage'
 for(const [name,fn] of [['编辑',()=>openEditor(item)],['删除',()=>{
  if(confirm('准备删除“'+item.ru+'”？在 GitHub 上确认后才会生效。'))prepare({action:'remove',id:item.id,version:item.version},'删除词条 '+item.id)
 }]]){
 const b=document.createElement('button');b.textContent=name;b.onclick=fn;area.append(b)}
 a.querySelector('.info').append(area)
}
function openEditor(item){
 stop();editing=item;$('dialogtitle').textContent=item?'编辑词句':'添加词句'
 $('cat').value=item?.category??idx;$('kind').value=item?.kind??'词'
 $('russian').value=item?.ru??'';$('chinese').value=item?.zh??'';$('note').value=item?.note??''
 $('error').textContent='';$('editor').showModal();$('russian').focus()
}
function toggleManage(){
 if(!loaded){toast('请先刷新扩展词库。');return}
 owner=!owner
 $('add').hidden=!owner;$('intro').hidden=!owner;$('confirmation').hidden=true
 $('manage').textContent=owner?'退出管理界面':'站长管理'
 if(owner&&!isTopic())location.hash='start';else {window.scrollTo(0,0);render()}
}
async function refresh(){
 const r=await fetch('./library.json',{cache:'no-store'});if(!r.ok)throw Error('无法载入扩展词库')
 const data=await r.json()
 if(!Array.isArray(data.items))throw Error('词库格式错误')
 groups.forEach((g,i)=>{g.rows=data.items.filter(x=>x.category===i).map(x=>[x.kind,x.ru,x.zh,x.note,null,x]).concat(original[i])})
 $('stats').textContent=groups.length+' 个生活场景 · '+groups.reduce((n,g)=>n+g.rows.length,0)+' 条词句'
 loaded=true
 if(data.items.length){ indexRows(); if(!session)render() }
}
groups.forEach((g,i)=>$('cat').add(new Option(g.name,String(i))))
for(const k of ['词','说','听','发','看'])$('kind').add(new Option(lbl[k],k))
$('add').onclick=()=>openEditor(null)
$('cancel').onclick=()=>$('editor').close()
$('manage').onclick=toggleManage
$('form').onsubmit=e=>{
 e.preventDefault();$('error').textContent=''
 const category=Number($('cat').value),ru=$('russian').value.trim(),zh=$('chinese').value.trim(),note=$('note').value.trim()
 const unique=s=>clean(s.normalize('NFC')).toLowerCase().replace(/\s+/gu,' ').replace(/[.!?…]+$/u,'')
 if(!/[а-яё]/iu.test(ru)||!zh){$('error').textContent='请填写俄语和中文。';return}
 if(groups[category].rows.some(row=>unique(row[1])===unique(ru)&&(!editing||editing.id!==row[5]?.id))){$('error').textContent='当前场景已收录这条俄语。';return}
 try{
 const change={action:editing?'edit':'add',id:editing?.id,version:editing?.version,category,kind:$('kind').value,ru,zh,note}
 prepare(change,(editing?'修改':'新增')+' · '+zh.slice(0,40))
 $('editor').close();window.scrollTo(0,0)
 }catch(e){$('error').textContent=e.message}
}
$('share').onclick=async()=>{const url=new URL('./',location.href).href+(isTopic()||route==='markets'?'#'+route:'');try{await navigator.clipboard.writeText(url);toast('已复制点读网址')}catch{prompt('复制点读网址',url)}}
window.speechSynthesis?.getVoices()
openTopic()
refresh().catch(()=>{$('access').textContent='暂时无法刷新扩展词库，基础词句仍可使用。请稍后刷新页面。'})
