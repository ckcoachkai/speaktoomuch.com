import {$,esc,icon,time,t} from '../assets/base.js'
import {runRound} from '../assets/round.js'

const flag='<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg>'
const cue=name=>{try{window.stmCue?.(name)}catch{}}

// The pair exercise reuses the exact loaded photos. No extra gallery requests,
// audio recording or hidden judging. Marks belong to this deck only.
export function play(slides,focus,newPhotos,setRound){
 const total=slides.length
 const checked=new Set(),marked=new Set(),attempts=new Map()
 let pair=0,lastTalk
 const linkTitle=()=>t(`Photos ${pair+1} and ${pair+2}`,`第 ${pair+1}、${pair+2} 张照片`)
 const score=()=>t(`Full talk · ${checked.size} of ${total-1} checked`,`整场自评 · 已勾选 ${checked.size} / ${total-1} 处`)
   +(lastTalk==null?'':t(` · Previous ${lastTalk}`,` · 上次 ${lastTalk} 处`))
 const practiceHeading=t('Practice a tricky transition','选一处难接的转场再练')
 const guidedLabel=t('With hints','看提示'),freeLabel=t('No hints','不看提示')
 const yes=t('Yes','能'),no=t('Not yet','还不能')
 const retryLabel=t('Retry this pair · 20s','重练这两张 · 20 秒')
 const credit=({id,alt},i)=>`<a target="_blank" rel="noopener" href="../credits/?photo=${encodeURIComponent(id)}"
   aria-label="${t('Photo ','照片 ')}${i+1} · ${esc(t('Photo credit for ','照片来源，')+alt)}">${t('Photo ','照片 ')}${i+1}</a>`
 function finish(link){
  const round=link
   ?t('20-second retry · '+focus.label,'20 秒转场练习 · '+focus.label)
   :t(`${total} photos · ${time(total*20)} · ${focus.label}`,`${total} 张照片 · ${time(total*20)} · ${focus.label}`)
  return `<p class="deck-result">${round}</p>
  <section class="transition-review" aria-labelledby="transition-title">
   <h3 id="transition-title">${practiceHeading}</h3>
   <div class="pair-picker">
    <button class="square pair-prev" aria-label="${t('Previous transition','上一处转场')}">${icon('chevron-left')}</button>
    <div class="pair-pics"></div>
    <button class="square pair-next" aria-label="${t('Next transition','下一处转场')}">${icon('chevron-right')}</button>
   </div>
   <div class="pair-info" role="status" aria-atomic="true"></div>
   ${marked.size?`<button class="next-flag">${flag} ${marked.size>1?t(`Next flagged pair (${marked.size})`,`下一处标记（共 ${marked.size} 处）`):t('Back to flagged pair','回到标记处')}</button>`:''}
   <div class="pair-reflect" role="group" aria-labelledby="listen-question" hidden>
    <p id="listen-question">${focus.listen}</p>
    <div class="retry-answer">
     <button class="answer-yes" aria-pressed="false">${yes}</button>
     <button class="answer-no" aria-pressed="false">${no}</button>
    </div>
    <p class="retry-tip" role="status"></p>
   </div>
   <div class="pair-replay" role="group" aria-label="${retryLabel}">
    <button class="btn sun pair-go">${icon('play')} <span>${retryLabel}</span></button>
    <button class="btn pair-free" hidden>${icon('play')} ${freeLabel}</button>
   </div>
   <div class="full-check">
    <span id="talk-score" class="pair-score" role="status">${score()}</span>
    <label class="pair-check"><input type="checkbox" aria-describedby="talk-score"> <span>${focus.test}</span></label>
   </div>
  </section>
  <div class="deck-options">
   <button class="btn same-slides">${icon('rotate-ccw')} ${t('Retry all '+total,'重练全部 '+total+' 张')}</button>
   <button class="btn dark again">${icon('shuffle')} ${t('New photos','换组新图')}</button>
  </div>
  <details class="photo-credits"><summary>${t('Photo credits','照片来源')}</summary>
   <div class="film-summary">${slides.map(credit).join('')}</div>
  </details>`
 }

 function run(link=false,guided=true){
  const perSlide=link?10:20
  const frames=link?slides.slice(pair,pair+2):slides
  let index=-1,prev=-1,renderPair
  const flags=()=>[...marked].sort((a,b)=>a-b)
  const handle=runRound({
   title:link?t('Transition','练转场'):focus.label,
   theme:'slides',prep:3,seconds:frames.length*perSlide,
   onClose(){setRound(null);$('#start').focus({preventScroll:true})},
   resultTitle:link?t('How did it flow?','这次接得顺吗？'):t('Talk complete','演讲完成'),
   setup(stage,{stop}){
    stage.innerHTML=`<div class="projection${guided?'':' no-hints'}"><div class="screen"></div>
     <div class="slide-bar">
      <div class="mini-track"><span></span></div>
      <b class="number" role="status" aria-live="polite" aria-atomic="true"></b>
      <div class="slide-cue" ${guided?'':'hidden'}></div><b class="left"></b>
     </div>
     ${link?'':`<button class="flag-pair" hidden aria-pressed="false">${flag}<span></span></button>`}
    </div>`
    function assess(a){
     $('.answer-yes',stage).setAttribute('aria-pressed',String(a?.heard===true))
     $('.answer-no',stage).setAttribute('aria-pressed',String(a?.heard===false))
     if(!a){$('.retry-tip',stage).textContent='';return}
     const before=a.previous==null?'':t(`Last time · ${a.previous?yes:no}. `,`上次选了“${a.previous?yes:no}”。`)
     const tip=a.heard==null?t('Answer yourself or ask a listener.','自己选，也可以请听众判断。')
       :!a.heard?focus.coach
       :a.guided?t('Now try the same link without hints.','现在不看提示，再试一次同样的转场。')
       :t('Try the same technique on a different pair.','换两张图，试试同样的转场方法。')
     $('.retry-tip',stage).textContent=before+tip
     $('.pair-replay',stage).classList.toggle('suggest-free',a.heard===true)
    }
    function select(){
     const picker=$('.pair-pics',stage)
     if(!picker)return
     const first=slides[pair],second=slides[pair+1]
     first.img.alt=first.alt
     second.img.alt=second.alt
     picker.replaceChildren(first.img,second.img)
     $('.pair-info',stage).innerHTML=`${marked.has(pair)?`<span class="flagged">${flag} ${t('Flagged','已标记')}</span> `:''}<b>${linkTitle()}</b> <span>· ${t('10s each','每张 10 秒')}</span>`
     $('.pair-check input',stage).checked=checked.has(pair)
     const next=$('.next-flag',stage)
     if(next){
      const focused=document.activeElement===next
      next.hidden=marked.size===1&&marked.has(pair)
      if(next.hidden&&focused)$('.pair-next',stage).focus({preventScroll:true})
     }
     const a=attempts.get(pair)
     const label=a?.guided?guidedLabel:freeLabel
     $('#transition-title',stage).textContent=a?t(`Retry ${a.count} · ${label}`,`第 ${a.count} 次重练 · ${label}`):practiceHeading
     $('.pair-reflect',stage).hidden=!a
     $('.pair-free',stage).hidden=!a
     $('.pair-go span',stage).textContent=a?guidedLabel:retryLabel
     $('.pair-replay',stage).classList.toggle('has-retry',!!a)
     $('.pair-replay',stage).classList.remove('suggest-free')
     assess(a)
    }
    // Result controls replace the stage content. Delegate here to preserve focus
    // and reuse the same image elements even after a network interruption.
    stage.addEventListener('click',e=>{
     const button=e.target.closest('button')
     if(!button)return
     if(button.matches('.flag-pair')&&index>0){
      if(marked.has(index-1))marked.delete(index-1)
      else marked.add(index-1)
      markButton(stage)
      cue('tap')
     }
     else if(button.matches('.next-flag')){
      const list=flags()
      pair=list.find(i=>i>pair)??list[0]
      select()
      cue('tap')
     }
     else if(button.matches('.answer-yes,.answer-no')){
      const a=attempts.get(pair)
      if(!a)return
      a.heard=button.matches('.answer-yes')
      assess(a)
      cue(a.heard?'success':'tap')
     }
     else if(button.matches('.pair-go,.pair-free')){stop();run(true,button.matches('.pair-go'))}
     else if(button.matches('.same-slides')){
      lastTalk=checked.size||undefined
      checked.clear()
      marked.clear()
      attempts.clear()
      pair=0
      stop()
      run()
     }
     else if(button.matches('.again')){stop();newPhotos()}
     else if(button.matches('.pair-prev,.pair-next')){
      pair=(pair+(button.matches('.pair-next')?1:-1)+total-1)%(total-1)
      select()
      cue('tap')
     }
    })
    stage.addEventListener('change',e=>{
     if(!e.target.matches('.pair-check input'))return
     if(e.target.checked)checked.add(pair)
     else checked.delete(pair)
     $('.pair-score',stage).textContent=score()
     cue(e.target.checked?'success':'tap')
    })
    // runRound owns the surrounding dialog and renders finish() synchronously.
    renderPair=select
   },
   tick({elapsed},stage){
    const frame=Math.floor(elapsed/perSlide),next=Math.ceil(perSlide-elapsed%perSlide)
    if(frame!==index){
     index=frame
     const {img,alt}=frames[index]
     img.alt=alt
     $('.screen',stage).replaceChildren(img)
     const position=`${index+1} / ${frames.length}`
     const hint=!guided?'':link?focus.pair[index]:focus.cues[index===0?0:index===frames.length-1?2:1]
     $('.number',stage).textContent=position
     $('.number',stage).setAttribute('aria-label',[position,alt,hint].join(' '))
     $('.slide-cue',stage).textContent=hint
     markButton(stage)
     if(index)cue('turn')
    }
    $('.mini-track span',stage).style.transform='scaleX('+(1-(elapsed%perSlide)/perSlide)+')'
    if(prev!==next){prev=next;$('.left',stage).textContent=next+t('s',' 秒')}
   },
   finish(){
    if(link){
     const a=attempts.get(pair)
     attempts.set(pair,{count:(a?.count||0)+1,previous:a?.heard,guided})
    }else if(marked.size)pair=flags()[0]
    queueMicrotask(()=>renderPair?.())
    return finish(link)
   }
  })
  function markButton(stage){
   if(link||index===0)return
   const button=$('.flag-pair',stage),active=marked.has(index-1)
   button.hidden=false
   button.setAttribute('aria-pressed',String(active))
   $('span',button).textContent=active?t('Flagged for review','已标记，稍后复习'):t('Flag this transition','标记这次转场')
  }
  setRound(handle)
 }
 run()
}
