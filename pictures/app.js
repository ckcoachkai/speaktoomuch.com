import {$,$$,asset,esc,icon,options,val,startBtn,t,time,shuffled} from '../assets/base.js'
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
  <p class="listener-hint">${t('With a partner? Keep the photo hidden so they can pick it out later.','和搭档一起练？先别让对方看图，讲完再请对方选出照片。')}</p>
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
 $('#start').innerHTML=icon('play')+' '+(pair?t('Reveal two photos','开始选图'):t('Reveal the photo','开始看图'))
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

// Carry the speaker’s own priority into the short retell without repeating
// a photo caption, a story prompt or any other clue to the answer.
function memoryCue(pair,aim){
 const prompts=pair?[
  t('Start with one detail someone could spot. Say what it might mean.','先说一个别人能找到的细节，再说说它可能说明什么。'),
  t('Name a visible clue. Use “because” to explain your guess.','先说出一条看得见的线索，再用“因为”说明你的推测。'),
  t('Name a visible clue. Give two possible explanations.','说出一条看得见的线索，再给出两种可能的解释。'),
  t('Lead with your strongest clue. Explain what it suggests.','先说出最有说服力的线索，再解释它说明什么。')
 ]:[
  t('Name one detail. Say what changed and how it ended.','说一个画面细节。讲清发生了什么变化，结局如何。'),
  t('Turn a detail from the photo into a problem. How did it end?','用照片里的一个细节给主角出个难题。最后怎么样了？'),
  t('Start with a detail. Show how it changed by the end.','从一个细节讲起，结尾说说它有了什么变化。'),
  t('Keep one detail. Tell the story from another point of view.','保留一个画面细节，换个角色的视角来讲。')
 ]
 return prompts[aim]||prompts[3]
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
 if(signal.aborted)return Promise.resolve({...item,image:null})
 return new Promise(resolve=>{
  const image=new Image()
  image.alt=item.alt
  let settled=false
  const done=ok=>{
   if(settled)return
   settled=true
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
  image.onload=async()=>{
   try{
    if(image.decode)await image.decode()
    done(!!image.naturalWidth&&!!image.naturalHeight)
   }catch{done(false)}
  }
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
  $('#start').focus({preventScroll:true})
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
 async function fresh(keep=false,keepSelection=keep&&preparing){
  stopPrep()
  if(!keep){
   prior=undefined
   chosen=0
  }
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
   const next=await Promise.all(entries.map(x=>x.image?.naturalWidth?x:loadPhoto(x,request.signal)))
   if(!dlg.isConnected||request!==controller)return
   if(request.signal.aborted)throw Error('Timeout')
   records=next
   drawResult?.commit()
   if(pair&&!keepSelection)choose()
   else prepare()
  }catch{
   if(!dlg.isConnected||request!==controller)return
   stage.innerHTML=`<div class="photo-loading"><p role="alert">${t('Couldn’t load a photo. Check your connection.','照片加载失败，请检查网络连接。')}</p><button class="btn dark try-load">${icon('refresh-cw')} ${t('Try again','重试')}</button></div>`
   $('.try-load',stage).onclick=()=>fresh(keep,keepSelection)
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
  $('.redraw',stage).onclick=()=>{cue('turn');fresh()}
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
  if(pair)$('.swap',stage).onclick=()=>{cue('turn');choose()}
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

function runTake(records,selected,pair,prior,memory=false){
 const src=records[selected],qs=questions(src,pair)
 const heading=pair?t('Interview question','面试问题'):t('Opening line','故事开头')
 const nextHint=pair?t('Next question','下个问题'):t('Story hint','故事提示')
 const lines=reviewLines(pair)
 const limit=memory?20:seconds
 const checkTitle=pair?t('Check your answer','回顾你的回答'):t('Check your story','回顾你的故事')
 const partner=memory&&!!src.image
 let closeCheck
 let i=-1,elapsed=0,early=false,stopRound,reviewStage
 const round=runRound({
  title:memory?t('From memory','凭记忆说'):speakLabel(),theme:'photo-round',prep:memory?3:0,seconds:limit,
  setup(stage,{skip,stop}){
   reviewStage=stage
   stage.innerHTML=memory?`<div class="story-memory">
     <span>${icon('eye-off')}</span>
     <h2 tabindex="-1">${pair?t('Describe the scene in two sentences.','用两句话描述刚才的画面。'):t('Retell the story in two sentences.','用两句话重讲刚才的故事。')}</h2>
     <p>${memoryCue(pair,prior?.aim)}</p>
     <button class="btn dark finish-take">${icon('check')} ${t('Finish','讲完了')}</button>
   </div>`:`<div class="photo-stage"><div class="photo-frame live-photo"></div>
    <section>
     <div><p class="eyebrow" id="type">${heading}</p><h2 aria-live="polite" tabindex="-1">${esc(opening(src,pair))}</h2></div>
     <div class="buttons">
      <button class="btn small cue">${nextHint} ${icon('arrow-right')}</button>
      <button class="btn small main-prompt" hidden>${t('Original prompt','回到原题')}</button>
      <button class="btn small finish-take">${icon('check')} ${t('Finish','讲完了')}</button>
     </div>
    </section></div>`
   const h2=$('h2',stage)
   h2.focus({preventScroll:true})
   function hint(){
    cue()
    $('#type',stage).textContent=i<0?heading:(pair?t('Follow-up','追问'):t('Story hint','故事提示'))+' '+(i+1)+' / '+qs.length
    h2.textContent=i<0?opening(src,pair):qs[i]
    $('.main-prompt',stage).hidden=i<0
    $('.cue',stage).innerHTML=(i===qs.length-1?t('First question','第一个问题'):nextHint)+' '+icon('arrow-right')
   }
   if(!memory){
    const live=$('.live-photo',stage)
    showImage(live,src)
    if(src.image)live.style.setProperty('--photo-ratio',String(src.image.naturalWidth/src.image.naturalHeight))
    $('.cue',stage).onclick=()=>{i=(i+1)%qs.length;hint()}
    $('.main-prompt',stage).onclick=()=>{i=-1;hint();$('.cue',stage).focus({preventScroll:true})}
   }
   $('.finish-take',stage).onclick=()=>{early=true;skip(limit)}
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
    for(const badge of $$('.review-before',stage)){
     badge.textContent=checked.includes(Number(badge.dataset.row))?t('Both','两次都有'):t('Last time','上次有')
    }
    cue(checked.length===3?'success':'tap')
   })
   stage.addEventListener('click',e=>{
    if(e.target.closest('.same-photo,.try-memory')){
     const checked=marked()
     const comparison={checked,count:checked.length,used:early?elapsed:limit,focus:target(pair,checked),aim:lines.findIndex((_,n)=>!checked.includes(n)),memory}
     stop()
     if(e.target.closest('.try-memory'))runTake(records,selected,pair,comparison,true)
     else reveal({records,selected,prior:comparison})
    }else if(e.target.closest('.again')){
     stop()
     reveal()
    }
   })
  },
  tick:s=>{elapsed=Math.min(Math.round(s.elapsed),limit)},
  resultTitle:()=>partner?t('Ready for a listener?','请听众试试看？'):checkTitle,
  finish(){
   const used=early?elapsed:limit
   // The existing image moves from the speaking stage into a tappable
   // review thumbnail. No second fetch or background recording is needed.
   const thumbnail=()=>{
    const button=$('.review-photo',reviewStage)
    if(!button?.isConnected)return
    showImage(button,src)
    button.onclick=()=>showPhoto(src)
   }
   const last=prior?`<span>${prior.memory?t('Last retell','上次凭记忆说'):t('Last take','上一次')} · ${time(prior.used)} · ${prior.count} ${t('checked','项已勾选')}</span>`:''
   const review=`<div class="photo-review">
    <div class="review-summary">
     ${src.image?`<button class="review-photo" aria-label="${t('Enlarge the photo','放大照片')}">${icon('maximize')}</button>`:''}
     <div class="review-times"><span>${memory?t('From memory','本次凭记忆说'):t('Time used','本次用时')} · ${time(used)} / ${time(limit)}</span> ${last}</div>
    </div>
    <fieldset class="photo-check">
     <legend>${t('What did you or a listener hear?','自己勾选，也可以请听众来选。')}</legend>
     ${lines.map(([label],n)=>`<label><input type="checkbox" value="${n}">${label}${n===prior?.aim?`<span class="review-aim">${t('Focus','重点')}</span>`:prior?.checked?.includes(n)?`<span class="review-before" data-row="${n}">${t('Last time','上次有')}</span>`:''}</label>`).join('')}
    </fieldset>
    <div class="review-focus" aria-live="polite">
     <div><strong>${t('Try next','下次试试')}</strong><span>${t('Checked','已勾选')} <b class="review-count">0 / 3</b></span></div>
     <p class="review-next">${target(pair,[])}</p>
    </div>
    <div class="review-actions">
     <button class="btn same-photo">${icon('rotate-ccw')} ${t('Retry this photo','同一张再练')}</button>
     <button class="btn again">${icon('shuffle')} ${pair?t('New pair','换一组'):t('New photo','换张图')}</button>
     <button class="btn try-memory">${icon('eye-off')} ${t('Try from memory · 20s','不看图再讲 · 20 秒')}</button>
    </div>
    ${src.image?`<p class="listener-hint">${t('After your retell, a listener can pick the photo from three choices.','不看图重讲后，听众可以从三张照片中选出原图。')}</p>`:''}
   </div>`
   if(!partner){
    if(src.image)queueMicrotask(thumbnail)
    return review
   }
   queueMicrotask(()=>{
    if(!reviewStage?.isConnected)return
    closeCheck=listenerCheck(reviewStage,src,records,()=>{
     const h=$('.result-in>h2',reviewStage)
     h.textContent=checkTitle
     $('.story-handoff',reviewStage).outerHTML=review
     thumbnail()
     reviewStage.scrollTop=0
     h.focus({preventScroll:true})
    })
   })
   return '<div class="story-handoff"></div>'
  },
  onClose(){
   closeCheck?.()
   exitZoom?.()
   if(activeClose===stopRound)activeClose=undefined
   $('#start').focus({preventScroll:true})
  }
 })
 stopRound=round.close
 activeClose=stopRound
}

// A listener can identify the photo from the description. Keep the prompt out
// of this screen and build the three choices only after explicit handoff.
// Nothing from this check goes into the draw history or permanent storage.
let gallery,lastAlternatives=[]
async function listenerPhotos(src,records,signal){
 if(!gallery){
  const response=await fetch(asset+t('gallery.json','gallery.zh.json'),{signal})
  if(!response.ok)throw Error('Photo list unavailable')
  const {photos}=await response.json()
  if(signal.aborted||!Array.isArray(photos))throw Error('No photo list')
  gallery=photos.filter(p=>Array.isArray(p)&&/^\d+$/.test(p[0])&&typeof p[2]==='string'&&p[2].trim())
 }
 const row=gallery.find(p=>p[0]===src.id)
 if(!row)throw Error('No photo match')
 // Alternatives must never give away the next story or interview prompt.
 const used=new Set([...(deck||records).map(s=>s.id),...lastAlternatives])
 const descriptions=new Set([row[2],src.alt])
 // Keep alternatives close in subject. These tokens only rank public photo
 // captions. Shuffling within a similar group keeps each handoff fresh.
 const terms=line=>window.stmLang==='zh'
  ?Array.from(line).slice(1).map((_,i)=>line.slice(i,i+2)).filter(q=>/^\p{Script=Han}{2}$/u.test(q))
  :line.toLowerCase().match(/\b[a-z]{4,}\b/g)?.filter(s=>!['with','over','from','into','near','above','next','under','beside','behind','through','while'].includes(s))||[]
 const target=new Set(terms(row[2]))
 const pool=[]
 for(const [id,theme,alt] of shuffled(gallery)){
  if(used.has(id)||theme!==row[1]||descriptions.has(alt))continue
  used.add(id);descriptions.add(alt)
  pool.push({id,alt,score:terms(alt).filter(s=>target.has(s)).length})
 }
 pool.sort((a,b)=>b.score-a.score)
 const available=shuffled(pool.slice(0,7)),loaded=[]
 while(loaded.length<2&&available.length&&!signal.aborted){
  const slots=available.splice(0,2-loaded.length)
  const photos=await Promise.all(slots.map(p=>loadPhoto(p,signal)))
  loaded.push(...photos.filter(p=>p.image))
 }
 if(signal.aborted||loaded.length!==2)throw Error('Not enough photos')
 lastAlternatives=loaded.map(p=>p.id)
 return shuffled([src,...loaded])
}
function listenerCheck(stage,src,records,review){
 const host=$('.story-handoff',stage),title=$('.result-in>h2',stage)
 let request
 const reviewButton=()=>`<button type="button" class="btn listener-review">${t('Review my answer','回顾我的回答')} ${icon('arrow-right')}</button>`
 const close=()=>{request?.abort();request=undefined}
 function display(heading,content,focus=true){
  title.textContent=heading
  host.innerHTML=content
  const next=$('.listener-review',host)
  if(next)next.onclick=()=>{cue();close();review()}
  if(focus){
   stage.scrollTop=0
   title.focus({preventScroll:true})
  }
 }
 display(title.textContent,`<p>${t('Hand the phone to someone who heard your answer without seeing the photo.','把手机交给听过回答、没看过照片的人。')}</p>
 <button type="button" class="btn dark listener-start">${icon('image')} ${t('Find the photo','听描述选照片')}</button>
 ${reviewButton()}`,false)
 $('.listener-start',host).onclick=load

 async function load(){
  cue()
  close()
  const task=request=new AbortController()
  display(t('Preparing three photos…','正在准备三张照片…'),reviewButton())
  const timeout=setTimeout(()=>task.abort(),16000)
  try{
   const photos=await listenerPhotos(src,records,task.signal)
   if(task!==request||!host.isConnected)return
   if(task.signal.aborted)throw Error('Timed out')
   choose(photos)
  }catch{
   if(task!==request||!host.isConnected)return
   display(t('Photos unavailable','照片暂时无法加载'),`<p>${t('Try again or return to your review.','可以重试，也可以直接回顾回答。')}</p>
    <button type="button" class="btn dark listener-start">${t('Try again','重试')}</button>${reviewButton()}`)
   $('.listener-start',host).onclick=load
  }finally{clearTimeout(timeout)}
 }
 function choose(photos){
  display(t('Which photo did you hear about?','刚才描述的是哪张照片？'),`<div class="listener-options"></div>${reviewButton()}`)
  const group=$('.listener-options',host)
  photos.forEach((photo,i)=>{
   const button=document.createElement('button')
   button.type='button'
   button.className='listener-photo'
   const letter='ABC'[i]
   const label=document.createElement('span')
   label.textContent=letter
   button.append(photo.image,label)
   button.onclick=()=>response(photos,i)
   group.append(button)
  })
 }
 function response(photos,pick){
  const correct=photos.indexOf(src),hit=correct===pick
  cue(hit?'success':'tap')
  const feedback=hit?t('Which detail helped you choose? Tell the speaker.','哪个细节让你选对了？告诉讲述者。'):t('What detail would make the two scenes easier to tell apart?','说出哪个细节，能让人分清这两个画面？')
  display(hit?t('You found it!','找对了！'):t('Compare the two photos','对比两张照片'),`<div class="listener-result"></div>
   <p class="listener-feedback">${feedback}</p>
   ${reviewButton()}
   <details><summary>${t('Photo credits','照片来源')}</summary><div class="listener-credits">${photos.map(({id},i)=>`<a target="_blank" rel="noopener" href="../credits/?photo=${encodeURIComponent(id)}">${t('Photo ','照片 ')}${'ABC'[i]} ${icon('arrow-up-right')}</a>`).join('')}</div></details>`)
  for(const i of hit?[correct]:[correct,pick]){
   const fig=document.createElement('figure')
   const caption=document.createElement('figcaption')
   caption.textContent='ABC'[i]+' · '+(i===correct?t('Original','原图'):t('Your choice','你的选择'))
   fig.append(photos[i].image,caption)
   $('.listener-result',host).append(fig)
  }
 }
 return close
}
