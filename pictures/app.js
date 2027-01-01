import {$,$$,asset,esc,icon,options,val,startBtn,t,time} from '../assets/base.js'
import {runRound} from '../assets/round.js'
import {switchState} from './transfer.js'
import {draw} from './draw.js?v=3'

const app=$('#app')
const pageTitle=t('Tell a Photo Story','看图讲故事')
const prepTime=15
const speechTimes=[60,90,120,180]
const interviewTimes=[60,90,120,150,180]
const cue=(name='tap')=>{try{window.stmCue?.(name)}catch{}}
const interview=()=>val('mode')==='vericant'
const speakLabel=()=>interview()?t('Photo interview','看图面试'):pageTitle
const params=new URL(location.href).searchParams
let seconds=90,deck,activeClose,exitZoom,three
$('main h1').textContent=pageTitle
document.title=pageTitle+' · Speak Too Much'
$('meta[property="og:title"]').content=document.title
if(window.stmLang==='zh')for(const el of $$('meta[name="description"],meta[property="og:description"]')){
 el.content='揭晓一张照片，讲个故事或回答面试问题，再用同一张照片练一次。'
}

// Setup contains only controls. Even changing language or coming back via
// the browser's history requires a fresh Start before showing a photo.
const restored=switchState('pictures',()=>({mode:val('mode'),seconds}))
const mode=(restored?.mode??params.get('mode'))==='vericant'?'vericant':'normal'
const duration=Number(restored?.seconds??params.get('seconds'))
app.innerHTML=`<div class="photos stage-config">
 <section class="photo-guide" aria-labelledby="how-title">
  <h2 id="how-title">${t('How to play','怎么玩')}</h2>
  <ol id="how-play" aria-live="polite"></ol>
  <details class="photo-example" ${matchMedia('(min-width: 861px)').matches?'open':''}><summary>${icon('lightbulb')} ${t('Try a sentence starter','试试这样开头')} ${icon('chevron-down')}</summary><p></p></details>
 </section>
 <div class="photo-setup">
  ${options('mode',t('Practice mode','练习模式'),[['normal',t('Tell a story','讲故事')],['vericant',t('Photo interview','看图面试')]],mode)}
  <div id="timing"></div>
  ${startBtn()}
  <p id="source-note" class="fine" hidden>${t('Independent practice based on the','本练习参考')} <a href="https://www.vericant.com/the-vericant-interview/" target="_blank" rel="noopener">${t('Vericant interview format','Vericant 面试形式')} ${icon('arrow-up-right')}</a>${t('.','，仅供练习。')}</p>
 </div>
</div>`
function configure(preferred){
 const pair=interview()
 const times=pair?interviewTimes:speechTimes
 seconds=times.includes(preferred)?preferred:(pair?150:90)
 const steps=pair?[
   t('Pick one of two surprise photos.','开始后会出现两张照片，任选一张。'),
   t('Plan for 15 seconds. Describe a detail and explain what it suggests.','准备 15 秒，描述一个细节，说说你从中看出了什么。')
  ]:[
   t('Reveal a photo and opening line.','开始后会出现一张照片和一句开场白。'),
   t('Plan for 15 seconds. Add a twist and an ending to the story.','准备 15 秒，接着讲出转折和结局。')
  ]
 $('#how-play').innerHTML=steps.map(x=>'<li>'+x+'</li>').join('')
 $('.photo-example p').textContent=pair?t('“I notice ___. That makes me think ___, because ___.”','“我看到……，这让我想到……，因为……”'):t('“At first ___ wanted ___. But then ___. In the end ___.”','“起初，……想要……。没想到……。最后……”')
 $('#timing').innerHTML=options('duration',t('Speaking time','发言时长'),times.map(n=>[n,time(n)]),seconds)
 $('#source-note').hidden=!pair
 $('#start').innerHTML=icon('play')+' '+(pair?t('Start with two photos','开始看图面试'):t('Start & reveal the photo','开始，揭晓照片'))
}
configure(duration)
$$('input[name=mode]').forEach(b=>b.onchange=()=>{configure();cue()})
$('#timing').onchange=()=>{seconds=Number(val('duration'));cue()}
$('#start').onclick=()=>reveal()
window.addEventListener('pagehide',()=>{exitZoom?.();activeClose?.()})
window.addEventListener('pageshow',e=>{if(e.persisted)configure(Number(val('duration')))})

function questions(src,pair){
 return pair?[
  t('Where might this be? Point out two clues in the picture.','这可能是哪里？请指出照片中的两条线索。'),
  src.ask,
  t('What supports your idea? What else might explain it?','哪些细节支持你的想法？还可能有别的解释吗？'),
  t('What does this remind you of in your own life? Tell me about one moment.','这张照片让你想起了哪段经历？讲讲其中的一个瞬间。')
 ]:src.q
}
function opening(src,pair){
 return pair?t('What do you see? What might be happening here?','你看到了什么？你觉得发生了什么？'):src.story
}
function reviewLines(pair){
 return pair?[
  [t('A detail I could point to','指出了画面中的细节'),t('Start with one thing you can see, such as a gesture.','先说出你看到的一个细节，比如一个手势。')],
  [t('What the detail suggests','解释了细节的含义'),t('Use “because” to link the detail to your guess.','用“因为”把细节和你的推测连起来。')],
  [t('Another possible explanation','给出了另一种解释'),t('Offer a second reading. Try “It could also be…”','再换个角度，试着说“也有可能是……”')]
 ]:[
  [t('A detail from the photo','用到了照片里的细节'),t('Pick one visible detail and put it in your first sentence.','挑一个看得见的细节，用在第一句话里。')],
  [t('A problem or surprise','讲出了问题或意外'),t('Give someone a goal, then put one obstacle in the way.','让主角有个目标，再给主角出个难题。')],
  [t('An ending that fits','结局呼应前文'),t('Return to the opening detail and show how it changed.','回到开头的细节，说说它有什么变化。')]
 ]
}
function target(pair,checked){
 const lines=reviewLines(pair)
 const missing=lines.findIndex((_,i)=>!checked.includes(i))
 return missing>=0?lines[missing][1]:(pair?t('Give the strongest clue first, then explain it in one sentence.','先说最有说服力的线索，再用一句话解释它。'):t('Tell it again from a different point of view.','换个角色的视角再讲一遍。'))
}

// Fetch only after Start and check all records before selecting a photo.
// A network failure leaves setup, retry and a text-only route available.
async function getDeck(signal){
 const file=window.stmLang==='zh'?'prompts.zh.json':'prompts.json'
 const response=await fetch(asset+file,{signal})
 if(!response.ok)throw Error('No photo prompts')
 const list=await response.json()
 if(!Array.isArray(list)||list.length<2||list.some(x=>!x||!/^\d+$/.test(x.id)||!x.story||!x.ask||!x.alt||x.q?.length!==4))throw Error('Incomplete prompts')
 return list
}
function loadPhoto(item,signal){
 return new Promise(resolve=>{
  const image=new Image()
  image.alt=item.alt
  const done=ok=>{
   clearTimeout(timer)
   signal.removeEventListener('abort',cancel)
   image.onload=image.onerror=null
   if(!ok)image.removeAttribute('src')
   resolve({...item,image:ok?image:null})
  }
  const cancel=()=>done(false)
  const timer=setTimeout(cancel,15000)
  signal.addEventListener('abort',cancel,{once:true})
  image.onerror=cancel
  image.onload=()=>done(!!image.naturalWidth)
  image.src=asset+'photos/'+item.id+'.webp'
 })
}
function showImage(host,photo){
 if(photo.image){host.append(photo.image);return}
 const fallback=document.createElement('small')
 fallback.className='photo-fallback'
 fallback.textContent=t('Photo unavailable. ','照片暂时无法显示。')+photo.alt
 host.append(fallback)
}

// Reuse the decoded image on the clock, including when the server forbids
// caching. A fine-pointer 3D reveal is optional and only runs during prep.
function decorate(frame,item){
 if(!item.image||navigator.connection?.saveData||!matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)').matches)return
 three??=import('./photo3.js').catch(()=>null)
 three.then(engine=>{if(frame.isConnected&&frame.contains(item.image))engine?.display(frame,item.image)})
}
function detach(){three?.then(engine=>engine?.detach())}
function showPhoto(src){
 const dlg=document.createElement('dialog')
 dlg.className='large-photo'
 dlg.setAttribute('aria-label',t('Enlarged photo','照片大图'))
 dlg.innerHTML=`<button class="btn dark small">${icon('x')} ${t('Close','关闭')}</button><a class="photo-credit" target="_blank" rel="noopener" href="../credits/?photo=${src.id}">${t('Photo credit','照片来源')} ${icon('arrow-up-right')}</a>`
 document.body.append(dlg)
 const original=src.image.parentElement
 dlg.prepend(src.image)
 dlg.showModal()
 dlg.onclick=e=>{if(!e.target.closest('a'))dlg.close()}
 exitZoom=()=>{
  dlg.onclose=null
  if(dlg.open)dlg.close()
  if(original.isConnected)original.prepend(src.image)
  dlg.remove()
  exitZoom=undefined
 }
 dlg.onclose=exitZoom
}

// One active stage owns all timer and image work. Switching photos, closing
// the preview or navigating away invalidates older requests and callbacks.
function reveal(retry){
 if(activeClose)return
 cue()
 const pair=interview()
 const dlg=document.createElement('dialog')
 dlg.className='round photo-round photo-preview'
 dlg.setAttribute('aria-label',speakLabel())
 dlg.innerHTML=`<section class="round-in">
  <div class="round-head">
   <b>${speakLabel()}</b>
   <div class="buttons">
    <div class="prep-clock" hidden><span>${t('Plan','准备')}</span><time role="timer" aria-label="${t('Planning time left','剩余准备时间')}">0:15</time></div>
    <button type="button" class="square pause" hidden></button>
    <button type="button" class="square close" aria-label="${t('Back to setup','返回设置')}">${icon('x')}</button>
   </div>
  </div>
  <div class="track" hidden><div></div></div>
  <div class="stage" id="frames"></div>
 </section>`
 const stage=$('#frames',dlg),pauseButton=$('.pause',dlg),clock=$('.prep-clock',dlg),bar=$('.track',dlg)
 let records=retry?.records,prior=retry?.prior,chosen=retry?.selected||0
 let controller,timer,deadline,left,paused=true,preparing=false,lastSecond=Infinity
 const cleanup=()=>{
  if(activeClose!==cleanup)return
  stopPrep()
  controller?.abort()
  document.removeEventListener('visibilitychange',visibility)
  exitZoom?.()
  dlg.close()
  dlg.remove()
  document.body.classList.remove('playing')
  activeClose=undefined
 }
 const visibility=()=>{if(document.hidden&&preparing)pause()}
 activeClose=cleanup
 $('.close',dlg).onclick=cleanup
 dlg.oncancel=e=>{e.preventDefault();cleanup()}
 document.addEventListener('visibilitychange',visibility)
 document.body.append(dlg)
 document.body.classList.add('playing')
 dlg.showModal()

 function stopPrep(){
  preparing=false
  paused=true
  pauseButton.hidden=clock.hidden=bar.hidden=true
  clearInterval(timer)
  lastSecond=Infinity
  detach()
 }
 async function fresh(keep=false){
  stopPrep()
  prior=undefined
  chosen=0
  controller?.abort()
  controller=new AbortController()
  const request=controller
  stage.innerHTML=`<div class="photo-loading" role="status">${icon('image')}${t('Loading photos…','正在加载照片…')}</div>`
  $('.close',dlg).focus({preventScroll:true})
  const timeout=setTimeout(()=>request.abort(),18000)
  try{
   deck??=await getDeck(request.signal)
   if(!dlg.isConnected||request!==controller)return
   const drawResult=keep?null:draw(deck,pair?2:1)
   const entries=drawResult?.items??records
   const next=await Promise.all(entries.map(x=>loadPhoto(x,request.signal)))
   if(!dlg.isConnected||request!==controller)return
   if(request.signal.aborted)throw Error('Timeout')
   records=next
   drawResult?.commit()
   if(pair)choose()
   else prepare()
  }catch{
   if(!dlg.isConnected||request!==controller)return
   stage.innerHTML=`<div class="photo-loading"><p role="alert">${t('Couldn’t load a photo. Check your connection.','照片加载失败，请检查网络连接。')}</p><button class="btn dark try-load">${icon('refresh-cw')} ${t('Try again','重试')}</button></div>`
   $('.try-load',stage).onclick=()=>fresh(keep)
   $('.try-load',stage).focus({preventScroll:true})
  }finally{clearTimeout(timeout)}
 }
 function choose(){
  stopPrep()
  stage.innerHTML=`<div class="photo-choose">
   <h2 tabindex="-1">${t('Pick a photo','选择一张照片')}</h2>
   <p>${t('You’ll have 15 seconds to plan once you choose.','选好后有 15 秒准备时间。')}</p>
   <div class="pair">${records.map((_,i)=>`<button class="pick-photo" data-choice="${i}"><div class="photo-option"></div><span>${t('Choose photo ','选照片 ')}${i?'B':'A'} ${icon('arrow-right')}</span></button>`).join('')}</div>
   <div class="buttons"><button class="btn small redraw">${icon('shuffle')} ${t('New pair','换一组')}</button>${records.some(x=>!x.image)?retryButton():''}</div>
  </div>`
  $$('.pick-photo',stage).forEach((b,i)=>{
   showImage($('.photo-option',b),records[i])
   b.onclick=()=>{
    if(chosen!==i)prior=undefined
    chosen=i
    cue()
    prepare()
   }
  })
  wireActions()
  stage.scrollTop=0
  $('h2',stage).focus({preventScroll:true})
 }
 function retryButton(){return `<button class="btn small retry-photo">${icon('refresh-cw')} ${t('Retry loading','重新加载')}</button>`}
 function wireActions(){
  $('.redraw',stage).onclick=()=>{cue();fresh()}
  const reload=$('.retry-photo',stage)
  if(reload)reload.onclick=()=>{cue();fresh(true)}
 }
 function prepare(){
  stopPrep()
  const src=records[chosen]
  const data=questions(src,pair)
  const prompt=opening(src,pair)
  const controls=`<div class="photo-actions">
    <button class="btn small redraw">${icon('shuffle')} ${pair?t('New pair','换一组'):t('New photo','换张图')}</button>
    ${pair?`<button class="btn small swap">${t('Choose again','重新选择')}</button>`:''}
    ${!src.image?retryButton():''}
   </div>`
  stage.innerHTML=`<div class="photo-plan">
   <div class="photo-art">
    ${src.image?`<button class="photo-frame" id="photo-frame" aria-label="${t('Enlarge the photo','放大照片')}" aria-describedby="photo-alt"><span class="zoom">${icon('maximize')}</span></button><span id="photo-alt" hidden>${esc(src.alt)}</span>`:`<div class="photo-frame" id="photo-frame"></div>`}
    ${src.image?`<details class="caption"><summary>${t('Photo description','照片描述')}</summary>${esc(src.alt)}</details>`:''}
   </div>
   <div id="prompt">
    <p class="eyebrow">${pair?t('Interview question','面试问题'):t('Opening line','故事开头')}</p>
    <h2 tabindex="-1">${esc(prompt)}</h2>
    ${prior?`<p class="photo-target">${esc(prior.focus)}</p>`:''}
    <button class="btn speak-now">${icon('play')} ${src.image?t('Speak now','现在开讲'):t('Use the description','按描述开讲')} <span>${time(seconds)}</span></button>
    <p class="prep-note" role="status"></p>
    <details class="help"><summary>${icon('lightbulb')} ${pair?t('Four follow-up questions','四个追问'):t('Four story hints','四个故事提示')} ${icon('chevron-down')}</summary>${pair?`<p class="fine">${t('Try answering aloud or have a partner ask you.','自己出声回答，也可以请同伴来提问。')}</p>`:''}<ol>${data.map(q=>'<li>'+esc(q)+'</li>').join('')}</ol></details>
    ${controls}
   </div>
  </div>`
  const frame=$('#photo-frame',stage)
  showImage(frame,src)
  if(src.image){
   frame.onclick=()=>{pause();showPhoto(src)}
   decorate(frame,src)
  }
  if(pair)$('.swap',stage).onclick=()=>{cue();choose()}
  wireActions()
  for(const d of $$('details',stage))d.ontoggle=()=>{if(d.open)pause()}
  $('.speak-now',stage).onclick=speak
  stage.scrollTop=0
  $('h2',stage).focus({preventScroll:true})
  preparing=true
  left=prepTime*1000
  clock.hidden=bar.hidden=false
  pauseButton.hidden=!src.image
  if(!src.image||document.hidden)paintClock()
  else resume()
 }
 function paintClock(){
  const n=Math.ceil(left/1000)
  $('time',clock).textContent=time(n)
  $('span',clock).textContent=paused?t('Paused','已暂停'):t('Plan','准备')
  $('div',bar).style.transform='scaleX('+Math.max(0,left/(prepTime*1000))+')'
  pauseButton.setAttribute('aria-label',paused?t('Resume planning','继续准备'):t('Pause planning','暂停准备'))
  pauseButton.innerHTML=icon(paused?'play':'pause')
  const status=$('.prep-note',stage)
  status.textContent=!records[chosen].image?t('Start when you’re ready.','准备好就可以开讲。'):paused?t('Planning paused. Speak whenever you’re ready.','准备时间已暂停，准备好即可开讲。'):t('The speaking timer starts automatically.','准备时间结束后自动开始计时。')
  lastSecond=n
 }
 function countdown(){
  if(paused||!preparing)return
  left=Math.max(0,deadline-performance.now())
  if(left<=0){speak();return}
  const n=Math.ceil(left/1000)
  if(n!==lastSecond){
   if(n<=3)cue('tick')
   $('time',clock).textContent=time(n)
   lastSecond=n
  }
  $('div',bar).style.transform='scaleX('+left/(prepTime*1000)+')'
 }
 function pause(){
  if(paused||!preparing)return
  paused=true
  left=Math.max(0,deadline-performance.now())
  clearInterval(timer)
  paintClock()
 }
 function resume(){
  if(!paused||!preparing)return
  paused=false
  deadline=performance.now()+left
  paintClock()
  timer=setInterval(countdown,60)
 }
 pauseButton.onclick=()=>{cue();if(paused)resume();else pause()}
 function speak(){
  if(!preparing||activeClose!==cleanup)return
  cleanup()
  runTake(records,chosen,pair,prior)
 }
 if(retry)prepare()
 else fresh()
}

function runTake(records,selected,pair,prior){
 const src=records[selected],qs=questions(src,pair)
 const heading=pair?t('Interview question','面试问题'):t('Opening line','故事开头')
 const nextHint=pair?t('Next question','下个问题'):t('Story hint','故事提示')
 const lines=reviewLines(pair)
 let i=-1,elapsed=0,early=false,stopRound,reviewStage
 const round=runRound({
  title:speakLabel(),theme:'photo-round',prep:0,seconds,
  setup(stage,{skip,stop}){
   reviewStage=stage
   stage.innerHTML=`<div class="photo-stage"><div class="photo-frame live-photo"></div>
    <section>
     <div><p class="eyebrow" id="type">${heading}</p><h2 aria-live="polite" tabindex="-1">${esc(opening(src,pair))}</h2></div>
     <div class="buttons">
      <button class="btn small cue">${nextHint} ${icon('arrow-right')}</button>
      <button class="btn small main-prompt" hidden>${t('Original prompt','回到原题')}</button>
      <button class="btn small finish-take">${icon('check')} ${t('Finish','讲完了')}</button>
     </div>
    </section></div>`
   const live=$('.live-photo',stage)
   showImage(live,src)
   if(src.image)live.style.setProperty('--photo-ratio',String(src.image.naturalWidth/src.image.naturalHeight))
   const h2=$('h2',stage)
   h2.focus({preventScroll:true})
   function hint(){
    cue()
    $('#type',stage).textContent=i<0?heading:(pair?t('Follow-up','追问'):t('Story hint','故事提示'))+' '+(i+1)+' / '+qs.length
    h2.textContent=i<0?opening(src,pair):qs[i]
    $('.main-prompt',stage).hidden=i<0
    $('.cue',stage).innerHTML=(i===qs.length-1?t('First question','第一个问题'):nextHint)+' '+icon('arrow-right')
   }
   $('.cue',stage).onclick=()=>{i=(i+1)%qs.length;hint()}
   $('.main-prompt',stage).onclick=()=>{i=-1;hint();$('.cue',stage).focus({preventScroll:true})}
   $('.finish-take',stage).onclick=()=>{early=true;skip(seconds)}
   // The shared round shell replaces the stage on finish. Keep the review
   // and the previous take local to this dialog, with no saved audio/text.
   const marked=()=>$$('.photo-check input:checked',stage).map(el=>Number(el.value))
   stage.addEventListener('change',e=>{
    if(!e.target.matches('.photo-check input'))return
    const checked=marked()
    $('.review-next',stage).textContent=target(pair,checked)
    $('.review-count',stage).textContent=checked.length+' / 3'
    const focus=$('.review-aim',stage)
    if(focus)focus.textContent=checked.includes(prior.aim)?t('Added','已补充'):t('Focus','重点')
    cue(checked.length===3?'success':'tap')
   })
   stage.addEventListener('click',e=>{
    if(e.target.closest('.same-photo')){
     const checked=marked()
     const comparison={count:checked.length,used:early?elapsed:seconds,focus:target(pair,checked),aim:lines.findIndex((_,n)=>!checked.includes(n))}
     stop()
     reveal({records,selected,prior:comparison})
    }else if(e.target.closest('.again')){
     stop()
     reveal()
    }
   })
  },
  tick:s=>{elapsed=Math.min(Math.round(s.elapsed),seconds)},
  resultTitle:()=>pair?t('Check your answer','回顾你的回答'):t('Check your story','回顾你的故事'),
  finish(){
   const used=early?elapsed:seconds
   // The existing image moves from the speaking stage into a tappable
   // review thumbnail. No second fetch or background recording is needed.
   if(src.image)queueMicrotask(()=>{
    const button=$('.review-photo',reviewStage)
    if(!button?.isConnected)return
    showImage(button,src)
    button.onclick=()=>showPhoto(src)
   })
   const last=prior?`<span>${t('Last take','上一次')} · ${time(prior.used)} · ${prior.count} ${t('checked','项已勾选')}</span>`:''
   return `<div class="photo-review">
    <div class="review-summary">
     ${src.image?`<button class="review-photo" aria-label="${t('Enlarge the photo','放大照片')}">${icon('maximize')}</button>`:''}
     <div class="review-times"><span>${t('Time used','本次用时')} · ${time(used)} / ${time(seconds)}</span> ${last}</div>
    </div>
    <fieldset class="photo-check">
     <legend>${t('What did you or a listener hear?','自己勾选，也可以请听众来选。')}</legend>
     ${lines.map(([label],n)=>`<label><input type="checkbox" value="${n}">${label}${n===prior?.aim?`<span class="review-aim">${t('Focus','重点')}</span>`:''}</label>`).join('')}
    </fieldset>
    <div class="review-focus" aria-live="polite">
     <div><strong>${t('Try next','下次试试')}</strong><span>${t('Checked','已勾选')} <b class="review-count">0 / 3</b></span></div>
     <p class="review-next">${target(pair,[])}</p>
    </div>
    <div class="review-actions">
     <button class="btn same-photo">${icon('rotate-ccw')} ${t('Retry this photo','同一张再练')}</button>
     <button class="btn again">${icon('shuffle')} ${pair?t('New pair','换一组'):t('New photo','换张图')}</button>
    </div>
   </div>`
  },
  onClose(){if(activeClose===stopRound)activeClose=undefined}
 })
 stopRound=round.close
 activeClose=stopRound
}
