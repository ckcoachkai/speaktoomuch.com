import {$,$$,asset,read,shuffleBag,shuffled,esc,icon,options,val,startBtn,retry,t} from '../assets/base.js'
import {runRound} from '../assets/round.js'
import {switchState} from './transfer.js'

const styles=document.createElement('link')
styles.rel='stylesheet'
styles.href=new URL('./refresh.css',import.meta.url).href
document.head.append(styles)
const app=$('#app')
const pageTitle=t('Picture Stories','看图讲故事')
$('main h1').textContent=pageTitle
const url=s=>asset+'photos/'+s.id+'.webp'
const photo=s=>`<img data-photo-pending src="${url(s)}" alt="${esc(s.alt)}" decoding="async">`
document.addEventListener('load',e=>{
 if(e.target?.matches?.('img[data-photo-pending]'))e.target.removeAttribute('data-photo-pending')
},true)
const isInterview=()=>val('mode')==='vericant'
const cue=()=>window.stmCue?.('tap')
let scene,other,next,chosen,view=0,selectedSeconds=90

// Keep the descriptive prompt usable if an individual asset fails to load.
document.addEventListener('error',e=>{
 const img=e.target
 if(!img.matches?.('.photos img,.photo-round img,.large-photo img')||img.hidden)return
 img.removeAttribute('data-photo-pending')
 img.hidden=true
 const fallback=document.createElement('small')
 fallback.className='photo-fallback'
 fallback.textContent=t('Photo unavailable. ','照片暂时无法显示。')+img.alt
 img.after(fallback)
},true)

// A static image is always usable while the optional 3D view loads.
let three
async function draw3(el){
 const version=++view
 const card=$(el)
 if(!card||navigator.connection?.saveData||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const image=$('img',card)
 try{await image.decode()}catch{return}
 three??=import('./photo3.js').catch(()=>null)
 const engine=await three
 if(version===view&&card.isConnected)engine?.display(card,image)
}
function button(s,n){
 const label=n===0?'A':'B'
 return `<button class="pick-photo" data-choice="${n}">${photo(s)}<span>${t('Choose photo '+label,'选照片 '+label)} ${icon('arrow-right')}</span></button>`
}
function fresh(){
 const previous=scene
 chosen=false
 do{scene=next()}while(scene===previous)
 // In story mode use one photo at a time, keeping all 48 in the rotation.
 if(isInterview()){do{other=next()}while(other===scene)}
 render()
}
function questions(){
 return isInterview()?[
  t('Where might this be? Point out two clues in the picture.','这可能是哪里？请指出照片中的两条线索。'),
  scene.ask,
  t('What can you see that supports your idea? What else might explain it?','你看到了什么，才会这样想？还可能有别的解释吗？'),
  t('What does this remind you of in your own life? Tell me about one moment.','这张照片让你想起了自己的哪段经历？讲讲其中的一个瞬间。')
 ]:scene.q
}
function showPhoto(){
 const dlg=document.createElement('dialog')
 dlg.className='large-photo'
 dlg.setAttribute('aria-label',t('Enlarged photo','照片大图'))
 dlg.innerHTML=`${photo(scene)}<button class="btn dark small">${icon('x')} ${t('Close','关闭')}</button><a class="photo-credit" target="_blank" rel="noopener" href="../credits/?photo=${scene.id}">${t('Photo credit','照片来源')} ${icon('arrow-up-right')}</a>`
 document.body.append(dlg)
 dlg.showModal()
 dlg.onclick=e=>{if(!e.target.closest('a'))dlg.close()}
 dlg.onclose=()=>dlg.remove()
}
function render(){
 const v=isInterview(),pair=v&&!chosen
 const frame=$('#frames')
 const redraw=`<button class="btn small redraw">${icon('shuffle')} ${v?t('New pair','换一组'):t('New photo','换张图')}</button>`
 if(pair){
   ++view
   three?.then(engine=>engine?.detach())
   frame.innerHTML=`<div class="pair">${button(scene,0)}${button(other,1)}</div><div class="actions">${redraw}<p class="fine">${t('Choose one photo to begin.','选一张照片开始练习。')}</p></div>`
   $$('.pick-photo',frame).forEach(b=>b.onclick=()=>{
     if(+b.dataset.choice)[scene,other]=[other,scene]
     chosen=true
     cue()
     render()
     $('#prompt').focus({preventScroll:true})
   })
 }else{
   const swap=`<button class="btn small swap">${t('Choose again','重新选择')}</button>`
   const caption=`<details class="caption"><summary>${t('Photo description','照片描述')}</summary>${esc(scene.alt)}</details>`
   frame.innerHTML=`<button id="photo-frame" class="photo-frame" aria-label="${t('Enlarge the photo','放大照片')}" aria-describedby="photo-alt">${photo(scene)}<span class="zoom">${icon('maximize')}</span></button>
    <span id="photo-alt" hidden>${esc(scene.alt)}</span>
    <div class="actions">${v?swap:caption}${redraw}</div>`
   $('#photo-frame').onclick=showPhoto
   draw3('#photo-frame')
   if(v)$('.swap').onclick=()=>{
     chosen=false
     render()
     $('.pick-photo').focus({preventScroll:true})
   }
 }
 $('.redraw').onclick=()=>{
   cue()
   fresh()
   $('.redraw').focus({preventScroll:true})
 }
 const prompt=v?t('Describe what you see in this photo. What do you think is happening?','描述一下你看到的画面。你觉得发生了什么？'):scene.story
 const heading=v?t('Interview prompt','面试问题'):t('Your story prompt','故事开头')
 const hints=v?t('Four follow-up questions','四个追问'):t('Four story questions','四个故事提示')
 $('#prompt').innerHTML=pair?
  `<p class="eyebrow">${t('Vericant-style interview','Vericant 面试练习')}</p><h2>${t('Pick one of the two photos.','从两张照片中选一张。')}</h2><p>${t('Describe what you see, then explain your thinking. A partner can ask the follow-ups one at a time.','先说你看到了什么，再解释你为什么这样想。也可以请同伴根据提示逐个追问。')}</p>`:
  `<p class="eyebrow">${heading}</p><h2>${esc(prompt)}</h2>
   <details class="help"><summary>${icon('lightbulb')} ${hints} ${icon('chevron-down')}</summary><ol>${questions().map(q=>'<li>'+esc(q)+'</li>').join('')}</ol></details>`
 const seconds=v?[60,90,120,150,180]:[60,90,120,180]
 $('#timing').innerHTML=options('duration',t('Speaking time','发言时长'),seconds.map(n=>[n,n+t('s',' 秒')]),!v&&selectedSeconds===150?120:selectedSeconds)
 $('#timing').onchange=()=>selectedSeconds=Number(val('duration'))
 $('#start').hidden=pair
 $('#source-note').hidden=!v
 $('#start').onclick=()=>start(prompt,v)
}
function start(prompt,v){
 const qs=questions(),src=scene,seconds=Number(val('duration'))
 const intro=v?t('Describe the scene','描述画面'):t('Your story prompt','故事开头')
 const nextHint=v?t('Next question','下一个问题'):t('Story hint','故事提示')
 function take(){
  let i=-1
  runRound({title:v?t('Picture interview','看图面试'):pageTitle,theme:'photo-round',prep:3,seconds,
   setup(stage,{stop}){
    stage.innerHTML=`<div class="photo-stage"><div class="photo-frame live-photo">${photo(src)}</div>
    <section><div><p class="eyebrow" id="type">${intro}</p><h2 aria-live="polite">${esc(prompt)}</h2></div>
     <div class="buttons"><button class="btn small cue">${nextHint} ${icon('arrow-right')}</button><button class="btn small main-prompt" hidden>${t('Original prompt','回到原题')}</button></div></section></div>`
    const live=$('.live-photo',stage),image=$('img',live)
    function size(){
     if(image.naturalHeight)live.style.setProperty('--photo-ratio',String(image.naturalWidth/image.naturalHeight))
    }
    if(image.complete)size()
    else image.addEventListener('load',size,{once:true})
    draw3('.live-photo')
    function update(){
     const hint=v?t('Follow-up','追问'):t('Story hint','故事提示')
     $('#type',stage).textContent=i<0?intro:hint+' '+(i+1)+' / 4'
     $('h2',stage).textContent=i<0?prompt:qs[i]
     $('.main-prompt',stage).hidden=i<0
     $('.cue',stage).innerHTML=(i===3?t('First question','第一个问题'):nextHint)+' '+icon('arrow-right')
    }
    $('.cue',stage).onclick=()=>{i=(i+1)%4;update()}
    $('.main-prompt',stage).onclick=()=>{i=-1;update();$('.cue',stage).focus({preventScroll:true})}
    stage.addEventListener('click',e=>{if(e.target.closest('.same-photo')){stop();take()}})
   },
   finish:()=>`<p>${v?t('Did you point to a detail before explaining what it might mean?','你有没有先指出具体的细节，再解释它可能意味着什么？'):t('What changed between the first sentence and the last?','从第一句话到最后一句话，故事里有什么变化？')}</p>${photo(src)}
    <button class="btn sun same-photo">${icon('play')} ${t('Try this photo again','用这张图再练一次')}</button>`,
   onClose(){draw3('#photo-frame')},
   again(){fresh();$('#frames').scrollIntoView({block:'nearest'});$('#prompt').focus({preventScroll:true})}
  })
 }
 take()
}
async function init(){
 const scenes=await read('prompts.json')
 if(!Array.isArray(scenes)||scenes.length<2)throw Error('prompts unavailable')
 const modes=[['normal',t('Tell a story','讲故事')],['vericant',t('Photo interview','看图面试')]]
 const source=`<a href="https://www.vericant.com/the-vericant-interview/" target="_blank" rel="noopener">${t('Vericant interview format','Vericant 面试形式')}</a>`
 app.innerHTML=`<p class="lead">${t('Read the prompt. Speak after 3 seconds.','读完提示，倒计时 3 秒后开口。')}</p>
 <div class="stage-config photos">
  ${options('mode',t('Practice mode','练习模式'),modes,'normal')}
  <div id="frames"></div>
  <div id="prompt" tabindex="-1" aria-live="polite"></div>
  <div id="timing"></div>
  ${startBtn(t('Start speaking','开始讲述'))}
 </div>
 <div class="tips" id="source-note" hidden>${icon('circle-help')}<span>${t('Independent practice based on the '+source+'. The photo conversation, including follow-ups, lasts about 150 seconds for K–12 or 180 seconds for university applicants. These are practice materials only.','本练习参考'+source+'，仅供模拟，不是官方试题。看图对话含追问，中小学申请者约 150 秒，大学申请者约 180 秒。')}</span></div>`
 $$('input[name=mode]').forEach(b=>b.onchange=()=>{selectedSeconds=isInterview()?150:90;fresh()})
 const params=new URL(location.href).searchParams
 const restored=switchState('pictures',()=>({
  a:scene?.id,b:other?.id,picked:chosen,mode:val('mode'),seconds:selectedSeconds
 }))
 if((restored?.mode??params.get('mode'))==='vericant'){
   $('input[name=mode][value=vericant]').checked=true
   selectedSeconds=150
 }
 const seconds=Number(restored?.seconds??params.get('seconds'))
 if([60,90,120,180].includes(seconds)||(isInterview()&&seconds===150))selectedSeconds=seconds
 next=shuffleBag(scenes)
 scene=scenes.find(s=>s.id===restored?.a)
 other=isInterview()?scenes.find(s=>s.id===restored?.b):null
 if(scene&&(!isInterview()||(other&&other!==scene))){
  const tail=shuffled(scenes.filter(s=>s!==scene&&s!==other)),restart=next
  next=()=>tail.pop()??restart()
  chosen=restored.picked===true
  render()
  return
 }
 fresh()
}
init().catch(()=>retry())
