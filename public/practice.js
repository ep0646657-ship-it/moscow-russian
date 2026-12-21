const readNumber=numberReader(groups[7].rows)
const tracks=new Map(groups[7].rows.map(row=>[row[1],row[4]]))
const buffers=new Map()
let selectedSection='', money=false, context, sources=[],generation=0
function cancelNumber(){
 generation++
 for(const src of sources){src.onended=null;src.stop()}
 sources=[]
 $('listen').textContent='听读音'
}
async function clip(id){
 if(buffers.has(id))return buffers.get(id)
 const res=await fetch('./audio/'+id+'.mp3')
 if(!res.ok)throw Error('Missing audio')
 const sound=await context.decodeAudioData(await res.arrayBuffer())
 // Trim the silence between independently generated words.
 const data=sound.getChannelData(0)
 let a=0,b=data.length-1
 while(a<b&&Math.abs(data[a])<.008)a++
 while(b>a&&Math.abs(data[b])<.008)b--
 const start=Math.max(0,a/sound.sampleRate-.04)
 const duration=Math.min(sound.duration,b/sound.sampleRate+.08)-start
 const result={sound,start,duration}
 buffers.set(id,result)
 return result
}
function words(){
 const s=$('digits').value.trim().replace(/\s/g,'')
 return /^\d{1,6}$/.test(s)?readNumber(Number(s),money):[]
}
async function speakNumber(){
 const wasPlaying=playing===$('listen')
 stop()
 if(wasPlaying)return
 const parts=words()
 if(!parts.length)return
 const current=generation
 playing=$('listen');playing.textContent='加载中…'
 try{
  context??=new (window.AudioContext||window.webkitAudioContext)()
  await context.resume()
  const pieces=await Promise.all(parts.map(word=>clip(tracks.get(word))))
  if(generation!==current)return
  let when=context.currentTime+.04
  playing.textContent='停止'
  for(const {sound,start,duration} of pieces){
   const src=context.createBufferSource()
   src.buffer=sound;src.connect(context.destination)
   src.playbackRate.value=slow?.78:1
   src.start(when,start,duration);sources.push(src)
   when+=duration/src.playbackRate.value+(slow?.16:.035)
  }
  sources.at(-1).onended=()=>{if(current===generation){sources=[];playing=null;$('listen').textContent='听读音'}}
 }catch{
  if(current!==generation)return
  stop();say(parts.join(' '),$('listen'))
 }
}
function updateDigits(){
 stop()
 const parts=words()
 $('reading').textContent=parts.join(' ')
 $('reading').hidden=quiz||!parts.length
 $('showNumber').hidden=!quiz||!parts.length
 $('listen').disabled=$('copyNum').disabled=!parts.length
 $('parts').textContent=parts.length?decompose(Number($('digits').value.replace(/\s/g,''))):'请输入 0 到 999999 的整数'
 for(const [id,on] of [['rubles',money],['plain',!money]]){
  $(id).classList.toggle('on',on);$(id).setAttribute('aria-pressed',on)
 }
}
function decompose(n){
 const hundreds=x=>[x-x%100,x%100<20?x%100:x%100-x%10,x%100<20?0:x%10].filter(Boolean)
 if(n<20)return n===0?'零单独读出来':n<=10?'先记住个位和 10':'留意共同的结尾 -надцать'
 const nums=[Math.floor(n/1000)*1000,...hundreds(n%1000)].filter(Boolean)
 return nums.length>1 ? n+' = '+nums.join(' + '):'整十、整百或整千，直接读'
}
function renderTools(q,group){
 $('practice').hidden=!!q||idx!==7
 $('official').hidden=!!q||idx!==13
 if(!$('practice').hidden)updateDigits()
 const area=$('sections')
 area.replaceChildren()
 if(q||!group.sections)return
 const sections=group.rows.map(row=>group.sections[row[4]]).filter(Boolean)
 for(const section of ['',...new Set(sections)]){
   const btn=document.createElement('button')
   btn.textContent=section||'全部'
   btn.setAttribute('aria-pressed',section===selectedSection)
   btn.onclick=()=>{selectedSection=section;render();$('sections').scrollIntoView({block:'start'})}
   area.append(btn)
 }
}
const topicLinks=['start','delivery','courier','steak','metro','checkout','food','numbers','central-asia','tobacco-alcohol','taxi','linen','actions','registration']
function openTopic(){
 idx=Math.max(0,topicLinks.indexOf(location.hash.slice(1)))
 selectedSection='';$('search').value='';render();window.scrollTo(0,0)
}
window.addEventListener('hashchange',openTopic)
$('digits').oninput=updateDigits
$('listen').onclick=speakNumber
$('showNumber').onclick=()=>{$('reading').hidden=false;$('showNumber').hidden=true}
$('copyNum').onclick=()=>copy(clean(words().join(' ')))
$('plain').onclick=()=>{money=false;updateDigits()}
$('rubles').onclick=()=>{money=true;updateDigits()}
for(const n of [14,40,68,112,2354,21001]){
 const b=document.createElement('button');b.textContent=n
 b.onclick=()=>{$('digits').value=n;updateDigits()}
 $('examples').append(b)
}
