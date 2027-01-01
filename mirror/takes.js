// This path intentionally does not request media or import the face tracker.
// The two takes are compared by the speaker or their partner. Only the
// stopwatch and the selected line are kept while this dialog is open.
export function runWithoutCamera({t,say,free,ownLine,limit,getPrompt,advance,gesture,onClose}){
 const dialog=document.createElement('dialog')
 dialog.className='manual-room'
 dialog.setAttribute('aria-labelledby','manual-title')
 dialog.innerHTML=`<div class="dialogTitle">
 <strong>${t('No camera','不用摄像头')}</strong>
 <button type="button" class="circle" data-move="close" aria-label="${t('End practice','结束练习')}">
 <svg class="ico" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2"><path d="M5 5l14 14M5 19 19 5"/></svg>
 </button></div><div class="manual-work"></div>`
 document.body.append(dialog)
 const $=selector=>dialog.querySelector(selector)
 const work=$('.manual-work')
 const btn=(id,label,primary=false)=>`<button type="button" data-move="${id}" class="${primary?'primary':'secondary'}">${label}</button>`
 const stamp=ms=>{
   const seconds=Math.floor(ms/1000)
   return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
 }
 const timeUsed=ms=>ms<1000?t('under 1 s','不到 1 秒'):stamp(ms)
 const ownChanges=[
   t('Pause just before the key word and lift your brows slightly.','说到关键词前停一下，轻轻扬眉。'),
   t('Glance away briefly, then look back on the key word.','先看向一旁，说到关键词时再看回来。')
 ]
 let phase='idle',take=0,change=0,started=0,elapsed=0,timer=null
 let times=[]
 const goal=()=>free?ownChanges[change]:gesture(getPrompt(),change)
 const now=()=>elapsed+performance.now()-started
 const compareLine=()=>free?ownLine||t('Pick a line you can repeat.','选一句能重复说两遍的话。'):getPrompt().line
 function stop(){clearInterval(timer);timer=null}
 function exit(){
   if(phase==='closed')return
   stop()
   phase='closed'
   document.removeEventListener('visibilitychange',visibility)
   window.removeEventListener('pagehide',exit)
   window.removeEventListener('stm:pause',pause)
   window.removeEventListener('stm:interrupt',pause)
   window.stmBusy?.(false)
   dialog.close()
   dialog.remove()
   onClose()
 }
 function visibility(){
   if(document.hidden && phase==='speaking')pause()
 }
 function view(state,title,html){
   phase=dialog.dataset.step=state
   work.innerHTML=`<h2 id="manual-title" tabindex="-1">${title}</h2>${html}`
   dialog.scrollTop=0
   if(!dialog.open)dialog.showModal()
   $('#manual-title').focus({preventScroll:true})
 }
 function measure(){
   if(phase!=='speaking')return
   const used=now()
   if(limit&&used>=limit*1000){
     elapsed=limit*1000
     stop()
     phase=dialog.dataset.step='timeout'
     say('end')
     $('time').textContent=t('Time’s up','时间到')
     $('[data-move=pause]').hidden=true
     $('[data-move=next]').focus({preventScroll:true})
     return
   }
   const label=limit?stamp(Math.max(0,Math.ceil((limit*1000-used)/1000))*1000):stamp(used)
   if($('time').textContent!==label)$('time').textContent=label
 }
 function play(){
   const prompt=getPrompt()
   const help=take===0?t('Say it as you normally would. Use a mirror or ask someone to watch.','先自然地说一遍。可以对着镜子练，或请同伴观察。'):t('Say the same line. Change one thing.','说同一句台词，只改一个动作。')
   const next=take===0?t('Try it another way','换个动作说'):t('Compare takes','比较两遍')
   view('speaking',take===0?t('Take 1 of 2','第一遍'):t('Take 2 of 2','第二遍'),
    `<div class="manual-time"><span>${limit?t('Time left','剩余时间'):t('Elapsed','用时')}</span><time role="timer" aria-live="off"></time></div>
     ${free?'':'<p class="manual-scene"></p>'}
     <blockquote></blockquote><p>${help}</p>
     ${take===1?'<div class="manual-change"></div>':''}
     <div class="manual-actions">${btn('pause',t('Pause','暂停'))}${btn('next',next,true)}</div>`)
   if(!free)$('.manual-scene').textContent=prompt.name+' · '+prompt.scene
   $('blockquote').textContent=free&&!ownLine?compareLine():'“'+compareLine()+'”'
   if(take===1)$('.manual-change').textContent=goal()
   started=performance.now()
   measure()
   timer=setInterval(measure,150)
 }
 function pause(){
   if(phase!=='speaking')return
   elapsed=now()
   stop()
   view('paused',t('Paused','已暂停'),`<p>${stamp(elapsed)}</p><div class="manual-actions">${btn('resume',t('Resume','继续'),true)}</div>`)
 }
 function launch(){
   take=elapsed=0
   times=[]
   say('start')
   play()
 }
 function next(){
   if(!['speaking','timeout'].includes(phase))return
   stop()
   times[take]=phase==='timeout'?elapsed:now()
   if(take===0){
    take=1
    elapsed=0
    say('tap')
    play()
    return
   }
   say('end')
   const summary=t('Which take fit the moment?','哪一遍更符合情境？')
   view('compare',summary,`<div class="manual-takes">
    <button data-move="first"><b>${t('Take 1','第一遍')}</b><span>${timeUsed(times[0])}</span><small>${t('Natural','自然说')}</small></button>
    <button data-move="second"><b>${t('Take 2','第二遍')}</b><span>${timeUsed(times[1])}</span><small>${t('With the change','换个动作')}</small></button>
    </div>
    <p class="manual-choice"></p>
    <p>${t('Pick one yourself or ask your partner. What made the difference?','自己选，或请同伴选。哪一点让你感觉不同？')}</p>
    <div class="manual-actions">${btn('retry',t('Try a different change','再换个动作'))}</div>`)
   $('.manual-choice').textContent=goal()
 }
 function result(first){
   const reason=first?t('Keep your natural delivery. Try a smaller movement on just one word.','保留自然的说法。试着只在一个词上加个更小的动作。'):t('Repeat the change on the same word. See if it still fits at a slower pace.','在同一个词上重复这个动作。再放慢语速，试试是否还合适。')
   say('success')
   view('result',first?t('You chose the first take','你选了第一遍'):t('You chose the second take','你选了第二遍'),
    `<blockquote></blockquote><p>${reason}</p>
    <div class="manual-actions">
    ${btn('repeat',t('Same line','再练这句'))}
    ${free?btn('edit',t('Change my line','换句话'),true):btn('advance',t('Next line','下一句'),true)}
    </div>`)
   $('blockquote').textContent=free&&!ownLine?goal():'“'+compareLine()+'”'
 }
 dialog.addEventListener('click',e=>{
   const key=e.target.closest('button')?.dataset.move
   if(key==='close')exit()
   else if(key==='edit'){exit();document.getElementById('ownLine').focus()}
   else if(key==='pause')pause()
   else if(key==='resume')play()
   else if(key==='next')next()
   else if(key==='first'||key==='second')result(key==='first')
   else if(key==='repeat')launch()
   else if(key==='retry'){change=1-change;launch()}
   else if(key==='advance'){advance();change=0;launch()}
 })
 dialog.addEventListener('cancel',e=>{e.preventDefault();exit()})
 dialog.addEventListener('keydown',e=>{
  if(e.repeat||e.target.closest('button'))return
  if(e.code==='Space'){
    e.preventDefault()
    if(phase==='paused')play()
    else if(phase==='speaking')pause()
  }
 })
 window.stmBusy?.(true)
 document.addEventListener('visibilitychange',visibility)
 window.addEventListener('pagehide',exit,{once:true})
 window.addEventListener('stm:pause',pause)
 window.addEventListener('stm:interrupt',pause)
 launch()
}
