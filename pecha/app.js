import {$,$$,asset,esc,icon,shuffled,time,options,val,startBtn,read,retry,t} from '../assets/base.js'
import {runRound} from '../assets/round.js'
import {switchState} from '../pictures/transfer.js'

const styles=document.createElement('link')
styles.rel='stylesheet'
styles.href=new URL('./refresh.css',import.meta.url).href
document.head.append(styles)
$('main h1').textContent=t('PechaKucha','PechaKucha 看图演讲')

const stages=t([
 ['Describe','Help us see it','Name the setting, one action and one detail someone else might miss.','Name the setting.','Zoom in on one detail.','Leave us with a vivid image.','Which detail helped your audience picture the scene?'],
 ['Connect','Keep one story going','Carry a person, object or idea from one picture to the next. Try a cause or a consequence.','Introduce someone with a goal.','How did the last moment lead here?','Show what happened to your character.','Which transition felt like part of the same story?'],
 ['Make it yours','Use the pictures as symbols','Choose a real experience before you start. Let a detail in each picture stand for a moment from your life.','Begin with a real memory.','What does this stand for in your story?','Connect this image to the first one.','Which unexpected photo made your own story clearer?'],
 ['Add emotion','Make the change matter','Tell us what someone stands to lose. Change your pace at the turning point and end with a message.','What matters to your character?','Let us hear a change in feeling.','Give us one message to take home.','When did your listener first understand what was at stake?'],
 ['Mastery','Deliver your own speech','Decide what you want people to think or do. Link each photo to that idea. End with one clear line.','Start with your audience in mind.','','Bring it home in your own words.','Did the images support your message? Try your last line once without a slide.']
],[
 ['描绘画面','让听众看见你说的画面','说清地点、一个动作，再补一个别人可能没注意到的细节。','先交代地点。','细说一个局部。','用一个鲜明的画面收尾。','哪个细节让听众一下子想象出了这个场景？'],
 ['串联情节','让同一个故事讲下去','用一个人物、物件或想法串起前后两张图。试着说清事情的起因或结果。','主角想要做成什么事？','上一幕怎样引出了这一幕？','说说主角后来怎么样了。','哪一次转场最自然，听起来像同一个故事？'],
 ['联系自己','借照片讲自己的经历','开始前想好一段真实经历。用每张图里的一个细节，带出往事中的一个瞬间。','从一段真实的回忆讲起。','这个画面像是你经历中的哪一幕？','把这张图和第一张图联系起来。','哪张意想不到的照片，反而让你的故事更清楚了？'],
 ['融入情感','讲出转折的分量','让听众知道主角可能失去什么。讲到转折时换个语速，结尾留下一句想让大家记住的话。','主角最在乎什么？','用声音表现情绪的变化。','你最想让大家记住哪句话？','听众从哪一刻开始明白，这件事为什么重要？'],
 ['完整演讲','讲一场自己的演讲','先想好你希望听众怎么想、怎么做。自然地用上每张图，哪怕只提一句。最后用一句精心准备的话收尾。','先想想你的听众。','','用自己的话点明主旨。','照片有没有帮你把想法讲清楚？试试不看图，再说一遍结束语。']
])

export function deck(photos,n){
 // Repeat a theme only after drawing from all remaining themes. Each deck is drawn without replacement.
 const groups=new Map()
 for(const p of shuffled(photos)){if(!groups.has(p[1]))groups.set(p[1],[]);groups.get(p[1]).push(p)}
 const out=[]
 while(out.length<n&&groups.size){
  const order=shuffled([...groups.keys()])
  if(order[0]===out.at(-1)?.[1]&&order.length>1)order.push(order.shift())
  for(const k of order){
    const g=groups.get(k);out.push(g.pop());if(!g.length)groups.delete(k)
    if(out.length===n)break
  }
 }
 return out
}
const photoURL=id=>asset+'photos/'+id+'.webp'
function loadPhoto(p){
 const im=new Image();im.alt=p[2].replaceAll('_',' ');im.decoding='async'
 return new Promise(resolve=>{
  const timer=setTimeout(()=>{im.onload=im.onerror=null;resolve(null)},12500)
  im.onload=()=>{clearTimeout(timer);resolve(im)}
  im.onerror=()=>{clearTimeout(timer);resolve(null)}
  im.src=photoURL(p[0])
 })
}

let thisLoad=0,library
const host=$('#app')
const getSeconds=()=>Number($('#length').value)
const pictureCount=n=>t(n+' pictures',n+' 张图')
function timeOption(n){
 if(n===400)return `<option value="400">${t('Classic 20 × 20 · 6m 40s','经典 20 × 20 · 6 分 40 秒')}</option>`
 const length=n===60?t('1 minute · Warm-up','1 分钟 · 热身'):t(n/60+' minutes',n/60+' 分钟')
 return `<option value="${n}" ${n===120?'selected':''}>${length} · ${pictureCount(n/20)}</option>`
}
function setup(){
 const lengths=[60,120,180,240,300,360,400,420,480,540,600]
 host.innerHTML=`<p class="lead">${t('A new photo every 20 seconds. Choose a stage and talk until the last frame.','每 20 秒自动换图。选一个阶段，一直讲到最后一张。')}</p>
 <div class="stage-config pecha-start"><div class="pecha-lead"><div class="film-demo">${[1,2,3].map(n=>`<img width="180" height="176" alt="" src="${asset}art/slide${n}.webp">`).join('')}</div>
 <div class="coach-cue" aria-live="polite" aria-atomic="true"></div></div>
 <div class="settings-stack"><div class="level-list">${options('level',t('Practice stage','练习阶段'),stages.map((s,i)=>[i,`<b>${i+1}</b>${s[0]}`]),0)}</div>
 <div class="group"><label for="length">${t('Speaking time','发言时长')}</label><select id="length">${lengths.map(timeOption).join('')}</select></div>
 <div class="primary">${startBtn(t('Start slideshow','开始放映'))}<button class="btn small cancel" hidden>${t('Cancel','取消')}</button>
 <p class="hint" id="loading" role="status">${t('The 5-second countdown starts once all photos load.','照片全部加载后开始 5 秒倒计时。')}</p></div></div></div>
 <p class="tips">${icon('image')}<span>${t('Each round draws from 1,000 photos across 20 themes. No repeats in a round.','从 20 个主题的 1,000 张照片中随机抽取。同一轮内照片不会重复。')}</span></p>`
 function show(){
  const s=Number(val('level')),l=stages[s]
  $('.coach-cue').innerHTML=`<p class="eyebrow">${t('Stage '+(s+1),'第 '+(s+1)+' 阶段')}</p><h2>${l[1]}</h2><p>${l[2]}</p>`
 }
 const params=new URL(location.href).searchParams
 const restored=switchState('pecha',()=>({stage:Number(val('level'))+1,seconds:getSeconds()}))
 const stage=Number(restored?.stage??params.get('stage')),seconds=Number(restored?.seconds??params.get('seconds'))
 if(Number.isInteger(stage)&&stage>=1&&stage<=stages.length)$$('input[name=level]')[stage-1].checked=true
 if(lengths.includes(seconds))$('#length').value=String(seconds)
 $$('input[name=level]').forEach(b=>b.onchange=()=>{show();window.stmCue?.('tap')})
 show()
 $('#start').onclick=start
 $('#start').setAttribute('aria-describedby','loading')
 $('.cancel').onclick=()=>{thisLoad++;resetSetup(t('Ready when you are.','准备好后，随时可以重新开始。'))}
}
function resetSetup(text){
 $('#start').disabled=false
 $('#start').hidden=false
 $('.cancel').hidden=true
 $$('input[name=level],#length').forEach(el=>el.disabled=false)
 $('#loading').textContent=text
 $('#start').focus({preventScroll:true})
}
async function start(){
 const token=++thisLoad
 const stage=Number(val('level')),secs=getSeconds(),needed=secs/20
 $('#start').hidden=true
 $('.cancel').hidden=false
 $('.cancel').focus({preventScroll:true})
 $('#loading').textContent=t('Preparing your pictures…','正在准备照片…')
 $$('input[name=level],#length').forEach(el=>el.disabled=true)
 try{
   library??=await read('gallery.json')
   if(token!==thisLoad)return
   const chosen=deck(library.photos,needed+10)
   const slides=new Array(needed)
   let pos=0,done=0,replacement=needed
   async function worker(){
     while(token===thisLoad&&pos<needed){
       const i=pos++
       let p=chosen[i],img
       while(token===thisLoad&&p){
        img=await loadPhoto(p)
        if(img)break
        p=chosen[replacement++]
       }
       if(token!==thisLoad||!img)return
       slides[i]={img,id:p[0]}
       ++done
       $('#loading').textContent=t(`Ready · ${done} of ${needed} pictures`,`已加载 ${done} / ${needed} 张照片`)
     }
   }
   await Promise.all(Array.from({length:5},worker))
   if(token!==thisLoad)return
   if(done!==needed)throw Error('photos unavailable')
   resetSetup(t('Your next round will use a fresh set of pictures.','下一轮会换一组新的照片。'))
   play(slides,stage)
 }catch{
   if(token!==thisLoad)return
   library=null
   resetSetup(t('Some pictures didn’t load. Check your connection and try again. The timer hasn’t started.','有些照片未能加载。请检查网络连接后重试。计时尚未开始。'))
 }
}
function play(slides,s){
 const l=stages[s],needed=slides.length,secs=needed*20
 let index=-1,prev=-1
 runRound({
  title:t('PechaKucha · '+(s+1),'看图演讲 · '+(s+1)),theme:'slides',seconds:secs,again:start,
  setup(stage,{stop}){
   stage.innerHTML=`<div class="projection"><div class="screen"></div><div class="slide-bar"><div class="mini-track"><span></span></div>
    <b class="number" role="status" aria-live="polite" aria-atomic="true"></b><div class="slide-cue"></div><b class="left"></b></div></div>`
   // Rehearse the same transitions after reflecting, without redrawing the deck.
   stage.addEventListener('click',e=>{if(e.target.closest('.same-slides')){stop();play(slides,s)}})
  },
  tick({elapsed},stage){
   const frame=Math.floor(elapsed/20),next=Math.ceil(20-elapsed%20)
   if(frame!==index){
    index=frame
    const image=slides[index].img
    $('.screen',stage).replaceChildren(image)
    const position=`${index+1} / ${needed}`
    const hint=index===0?l[3]:index===needed-1?l[5]:l[4]
    $('.number',stage).textContent=position
    $('.number',stage).setAttribute('aria-label',[position,image.alt,hint].join(' '))
    $('.slide-cue',stage).textContent=hint
   }
   $('.mini-track span',stage).style.transform='scaleX('+(1-(elapsed%20)/20)+')'
   if(prev!==next){prev=next;$('.left',stage).textContent=next+t('s',' 秒')}
  },
  finish:()=>`<p>${time(secs)} · ${pictureCount(needed)} · ${l[0]}</p>
   <div class="film-summary">${slides.map(({id,img})=>`<a target="_blank" rel="noopener" href="../credits/?photo=${id}" title="${t('Photo credit','照片来源')}" aria-label="${esc(t('Photo credit for ','照片来源，')+img.alt)}"><img src="${photoURL(id)}" alt="${esc(img.alt)}"></a>`).join('')}</div>
   <p>${l[6]}</p><button class="btn sun same-slides">${icon('play')} ${t('Retry these photos','用这组照片再练一次')}</button>`
 })
}
try{setup()}catch{retry()}
