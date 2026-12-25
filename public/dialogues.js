// Per turn: prompt, an appropriate response and two other everyday phrases.
// Recording IDs are persistent across releases.
const conversations=[
 ['在商场找出口','请路人指路，确认要出去到街上。',[[499,500,498,495],[501,502,496,498],[503,504,495,502]]],
 ['到店取货','取 42 号订单，并在离开前核对商品。',[[519,520,515,516],[521,522,517,515],[523,524,516,517]]],
 ['接配送员电话','你住二单元五楼。门禁坏了，准备下楼取货。',[[41,42,48,534],[43,45,48,42],[529,530,48,534]]],
 ['两个人吃牛排','没订位，想坐窗边，先要一杯水。',[[535,536,65,68],[537,538,62,70],[539,540,65,60]]],
 ['地铁站充值','去市中心，已有交通卡，想充 500 卢布。',[[545,546,91,92],[547,548,93,94],[549,550,551,94]]],
 ['超市结账','要一个袋子、没有会员卡、刷卡、不拿小票。',[[102,103,109,106],[105,106,103,109],[108,109,104,107],[111,5,109,107]]],
 ['在柜台买奶酪','要约 300 克，稍多一点也行，请店员切薄片。',[[565,566,571,570],[567,568,571,572],[569,570,571,566]]],
 ['和邻居坐电梯','准备上八楼，到了八楼就下电梯。',[[581,582,584,588],[579,580,588,587],[583,584,582,588]]],
 ['在中亚餐厅点餐','堂食，选牛肉，再加一个馕。',[[316,589,592,596],[591,592,594,595],[593,594,592,595]]],
 ['在柜台买饮料','要冰的罐装饮料，店员要求查看证件。',[[599,600,345,605],[601,602,604,345],[344,345,600,602]]],
 ['坐车去机场','在道闸旁等车，带一个箱子，去 B 航站楼出发区。',[[609,610,389,384],[611,612,386,388],[381,382,389,387]]],
 ['宿舍换床品','你住 23 号房，带齐了整套床品，还想要毛巾。',[[413,414,412,625],[620,621,624,412],[622,623,414,621]]],
 ['和朋友碰面','你还在家，十分钟后到，约在地铁口碰面。',[[629,630,634,632],[631,632,634,630],[633,634,632,635]]],
 ['去学校窗口办登记','你住宿舍，带了护照原件和复印件。',[[639,483,645,646],[640,485,488,642],[641,642,485,645]]],
 ['认识新同学','扮演来自中国的安娜，正在莫斯科读书。',[[649,650,652,664],[651,652,650,655],[653,654,657,664]]],
 ['挑选外套','想买一件黑色、48 码的外套。',[[665,666,668,674],[667,668,670,673],[669,670,668,674]]],
 ['买一杯咖啡','点一杯小杯卡布奇诺，不加糖。',[[681,682,684,690],[683,684,687,690],[685,686,684,690]]],
 ['在窗口买火车票','买一张明天到莫斯科的单程票。',[[697,698,700,704],[699,700,698,702],[701,702,698,705]]],
 ['到取件点验货','你来取件，打开应用找条形码，准备当场验货。',[[713,714,719,720],[715,716,720,721],[717,718,716,721]]],
 ['在学校走廊碰面','你要去 201 教室听课，周五早上有考查。',[[729,730,732,734],[731,732,734,730],[733,734,732,730]]],
 ['去药店买创可贴','要一包小号创可贴。',[[745,746,748,753],[747,748,751,753],[749,750,748,751]]],
 ['向医生描述症状','扮演一位从昨天开始嗓子疼、对坚果过敏的患者。',[[761,762,764,767],[763,764,766,769],[765,766,762,764]]],
 ['和朋友约时间','今天是星期三，你们打算明天下午三点见面。',[[777,778,780,783],[779,780,778,783],[781,782,778,784]]]
]
if(typeof module!=='undefined')module.exports=conversations
function showDialogue(){
  stop()
  const byId=new Map(original.flat().map(row=>[row[4],row]))
  panel.innerHTML=`<section class="box"><h2>选一个场景练开口</h2>
    <label>对话场景<select id="scene">${conversations.map(([name],i)=>'<option value="'+i+'">'+name+'</option>').join('')}</select></label>
    <label>难度<select id="level"><option value="0">初级 · 中俄对照</option><option value="1">中级 · 隐藏中文</option><option value="2">高级 · 只听对方说</option></select></label>
    <p id="mission" class="hint"></p><button id="startTalk" class="on">开始对话</button></section>`
  $('scene').value=dialogueScene
  $('scene').onchange=()=>{
    dialogueScene=+$('scene').value
    $('mission').textContent=conversations[dialogueScene][1]
  }
  $('scene').onchange()
  $('startTalk').onclick=()=>{
    const [name,mission,rounds]=conversations[dialogueScene],level=+$('level').value
    let pos=0,errors=0
    const history=[]
    const phraseText=(id,translate)=>'<span lang="ru">'+escapeHTML(byId.get(id)[1])+'</span>'+(translate?'<small>'+escapeHTML(byId.get(id)[2])+'</small>':'')
    const bubble=(id,me)=>'<button class="bubble '+(me?'mine':'')+'" data-speak="'+id+'">'+icon('sound')+'<span>'+phraseText(id,true)+'</span></button>'
    function draw(){
      stop()
      panel.innerHTML=`<section class="box talk"><div class="row"><h2>${name}</h2><b>${Math.min(pos+1,rounds.length)} / ${rounds.length}</b></div>
        <p class="hint">${mission}</p><div id="turn"></div></section><button class="link" id="restart">重新选场景</button>`
      $('restart').onclick=showDialogue
      const turn=$('turn')
      turn.onclick=e=>{
        const b=e.target.closest('[data-speak]')
        if(b)pronounce(byId.get(+b.dataset.speak),b)
      }
      if(pos===rounds.length){
        turn.innerHTML='<h3>对话完成 · 一次答对 '+(pos-errors)+' / '+pos+' 轮</h3><p class="hint">点任一句重听，跟着读一遍。</p>'+history.join('')+'<button class="on" id="redo">再练一次</button>'
        $('redo').onclick=()=>{pos=errors=0;history.length=0;draw()}
        return
      }
      const [prompt,correct,...others]=rounds[pos]
      turn.innerHTML=`<div class="row"><b>对方说</b><button class="soft" id="slowTalk">慢速重听</button></div>
        <button id="other" class="bubble" data-speak="${prompt}">${icon('sound')}<span>${level===2?'点击重听':phraseText(prompt,!level)}</span></button>
        <p>你怎么回答？</p><div id="responses"></div><div role="status" id="tipTalk"></div>`
      $('slowTalk').onclick=()=>{
        play(prompt,$('other'));audio.playbackRate=.76
      }
      let missed=false
      for(const id of shuffle([correct,...others])){
        const choice=document.createElement('button')
        choice.className='choice'
        choice.innerHTML='<span>'+phraseText(id,!level)+'</span>'
        choice.onclick=()=>{
          if(id!==correct){
            if(!missed)errors++
            missed=true;choice.classList.add('bad');choice.disabled=true
            $('tipTalk').textContent='这句是“'+byId.get(id)[2]+'”，再选一次。'
          }else{
            history.push(bubble(prompt,false)+bubble(id,true))
            $('other').innerHTML=icon('sound')+'<span>'+phraseText(prompt,true)+'</span>'
            $('responses').innerHTML=bubble(id,true)
            $('tipTalk').innerHTML='<div class="row"><b>回答正确</b><button class="on" id="nextTalk">'+(pos===rounds.length-1?'查看对话':'下一轮')+'</button></div>'
            $('nextTalk').onclick=()=>{pos++;draw()}
            $('responses').querySelector('button').click()
          }
          $('tipTalk').scrollIntoView({block:'nearest'})
        }
        $('responses').append(choice)
      }
      $('other').click()
    }
    draw()
  }
}
