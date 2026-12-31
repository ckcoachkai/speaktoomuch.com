import {$,$$,asset,esc,icon,shuffled,time,options,val,startBtn,read,retry} from '../assets/base.js'
import {runRound} from '../assets/round.js'
const stages=[
 ['Describe','Help us see it','Name the setting, one action and one detail someone else might miss.','Name the setting.','Zoom in on one detail.','Leave us with a vivid image.','Which detail helped your audience picture the scene?'],
 ['Connect','Keep one story going','Carry a person, object or idea from one picture to the next. Try a cause or a consequence.','Introduce someone with a goal.','How did the last moment lead here?','Show what happened to your character.','Which transition felt like part of the same story?'],
 ['Make it yours','Use the pictures as symbols','Choose a real experience before you start. Let a detail in each picture stand for a moment from your life.','Begin with a real memory.','What does this stand for in your story?','Connect this image to the first one.','Which unexpected photo made your own story clearer?'],
 ['Add emotion','Make the change matter','Tell us what someone stands to lose. Change your pace at the turning point and end with a message.','What matters to your character?','Let us hear a change in feeling.','Give us one message to take home.','When did your listener first understand what was at stake?'],
 ['Mastery','Deliver your own speech','Decide what you want the audience to think or do. Use each image naturally, even as a brief reference. Finish with a deliberate closing line.','Start with your audience in mind.','','Bring it home in your own words.','Did the images support your message? Try your last line once without a slide.']
]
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
function setup(){
 host.innerHTML=`<p class="lead">One story, a new picture every 20 seconds. Choose your challenge and keep talking until the last frame.</p>
 <div class="stage-config pecha-start"><div class="pecha-lead"><div class="film-demo">${[1,2,3].map(n=>`<img width="180" height="176" alt="" src="${asset}art/slide${n}.webp">`).join('')}</div>
 <div class="coach-cue" aria-live="polite"></div></div>
 <div class="settings-stack"><div class="level-list">${options('level','Practice stage',stages.map((s,i)=>[i,`<b>${i+1}</b>${s[0]}`]),0)}</div>
 <div class="group"><label for="length">Speaking time</label><select id="length">${[120,180,240,300,360,400,420,480,540,600].map(n=>`<option value="${n}">${n===400?'6 min 40 sec · Classic 20 × 20':n/60+' minutes'} · ${n/20} pictures</option>`).join('')}</select></div>
 <div class="primary">${startBtn('Start slideshow')}<button class="btn small cancel" hidden>Cancel</button><p class="hint" id="loading" role="status">A 5-second countdown starts when all pictures are ready.</p></div></div></div>
 <p class="tips">${icon('image')}<span>Each round draws from 1,000 photos across 20 themes. You’ll never get the same photo twice in one round.</span></p>`
 function show(){
  const s=Number(val('level')),l=stages[s]
  $('.coach-cue').innerHTML=`<p class="eyebrow">Stage ${s+1}</p><h2>${l[1]}</h2><p>${l[2]}</p>`
 }
 const params=new URL(location.href).searchParams
 const stage=Number(params.get('stage')),seconds=Number(params.get('seconds'))
 if(Number.isInteger(stage)&&stage>=1&&stage<=stages.length)$$('input[name=level]')[stage-1].checked=true
 if([...$('#length').options].some(o=>Number(o.value)===seconds))$('#length').value=String(seconds)
 $$('input[name=level]').forEach(b=>b.onchange=show);show()
 $('#start').onclick=start
 $('.cancel').onclick=()=>{thisLoad++;resetSetup('Ready when you are.')}
}
function resetSetup(t){
 $('#start').disabled=false;$('#start').hidden=false;$('.cancel').hidden=true
 $$('input[name=level],#length').forEach(el=>el.disabled=false)
 $('#loading').textContent=t
}
async function start(){
 const token=++thisLoad
 const s=Number(val('level')),l=stages[s],secs=getSeconds(),needed=secs/20
 $('#start').hidden=true;$('.cancel').hidden=false;$('#loading').textContent='Preparing your pictures…'
 $$('input[name=level],#length').forEach(el=>el.disabled=true)
 try{
   library??=await read('gallery.json')
   const chosen=deck(library.photos,needed+10)
   const slides=new Array(needed)
   let pos=0,done=0,replacement=needed
   async function worker(){
     while(token===thisLoad&&pos<needed){
       const i=pos++;let p=chosen[i],img
       while(token===thisLoad&&p){
        img=await loadPhoto(p)
        if(img)break
        p=chosen[replacement++]
       }
       if(token!==thisLoad||!img)return
       slides[i]={img,id:p[0]};$('#loading').textContent=`Ready · ${++done} of ${needed} pictures`
     }
   }
   await Promise.all(Array.from({length:5},worker))
   if(token!==thisLoad)return
   if(done!==needed)throw Error('photos unavailable')
   resetSetup('Your next round will use a fresh set of pictures.')
   let index=-1,prev=-1
   runRound({title:'PechaKucha · '+(s+1),theme:'slides',seconds:secs,again:start,
    setup(stage){
       stage.innerHTML=`<div class="projection"><div class="screen"></div><div class="slide-bar"><div class="mini-track"><span></span></div><b class="number" aria-live="polite"></b><div class="slide-cue"></div><b class="left"></b></div></div>`
    },
    tick({elapsed},stage){
      const frame=Math.floor(elapsed/20),next=Math.ceil(20-elapsed%20)
      if(frame!==index){
       index=frame
       $('.screen',stage).replaceChildren(slides[index].img)
       $('.number',stage).textContent=`${index+1} / ${needed}`
       $('.slide-cue',stage).textContent=index===0?l[3]:index===needed-1?l[5]:l[4]
      }
      $('.mini-track span',stage).style.transform='scaleX('+(1-(elapsed%20)/20)+')'
      if(prev!==next){prev=next;$('.left',stage).textContent=next+'s'}
    },
    finish:()=>`<p>${time(secs)} · ${needed} pictures · ${l[0]}</p><div class="film-summary">${slides.map(({id,img})=>`<a target="_blank" rel="noopener" href="../credits/?photo=${id}" title="Photo credit"><img src="${photoURL(id)}" alt="${esc(img.alt)}"></a>`).join('')}</div><p>${l[6]}</p>`
   })
 }catch{if(token===thisLoad)resetSetup('Some pictures didn’t load. Check your connection and try again. The timer hasn’t started.')}
}
setup()
