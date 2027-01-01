import {$,icon,time,esc,t} from './base.js'
function cue(name){
 // Sound is optional, and an unavailable audio context must never stop the clock.
 if(!document.hidden)try{window.stmCue?.(name)}catch{}
}
// A single monotonic clock drives the cues and the countdown. Subtract all paused time.
export function clockState(ms,seconds,prep=5){
 const timeLeft=seconds*1000-Math.max(0,ms)
 return {ready:ms<0,preparing:Math.max(0,Math.min(prep,Math.ceil(-ms/1000))),elapsed:Math.min(seconds,Math.max(0,ms/1000)),left:Math.max(0,Math.ceil(timeLeft/1000)),done:timeLeft<=0}
}
export function runRound({title,seconds,prep=5,theme='',setup,tick,finish,again,onClose,resultTitle}){
 const pauseLabel=t('Pause','暂停'),resumeLabel=t('Resume round','继续本轮'),endLabel=t('End round','结束本轮'),fullLabel=t('Full screen','全屏')
 let box=document.createElement('dialog')
 box.className='round '+theme
 box.setAttribute('aria-label',title)
 box.innerHTML=`<section class="round-in">
 <div class="round-head"><b>${esc(title)}</b><div class="buttons"><time role="timer" aria-label="${t('Time left','剩余时间')}">${time(seconds)}</time><button type="button" class="square pause" aria-label="${pauseLabel}">${icon('pause')}</button>
 <button class="square full" aria-label="${fullLabel}" ${!document.documentElement.requestFullscreen||!document.fullscreenEnabled?'hidden':''}>${icon('maximize')}</button>
 <button class="square close" aria-label="${endLabel}">${icon('x')}</button></div></div>
 <div class="track"><div></div></div>
 <div class="stage" hidden></div>
 <div class="count center"><p>${t('Get ready','准备开始')}</p><strong role="status">${prep}</strong></div>
 <div class="paused center" hidden><h2>${t('Paused','已暂停')}</h2><button class="btn sun resume">${icon('play')} ${t('Resume','继续')}</button><button class="quit">${endLabel}</button></div>
 </section>`
 document.body.append(box)
 const get=q=>$(q,box),head=get('.round-head'),stage=get('.stage'),counter=get('.count'),pause=get('.pause'),paused=get('.paused'),full=get('.full'),tm=get('time'),bar=get('.track div')
 let start=performance.now()+prep*1000,stopped=null,ticker,finished=false,started=false,closed=false,lastSecond=Infinity,ownsScreen=false
 // A speaker may go several minutes without touching the phone. A lock
 // belongs only to this visible, running round, even if the grant is late.
 let screenLock=null,lockVersion=0
 function releaseScreen(){
   ++lockVersion
   const held=screenLock;screenLock=null
   if(held)held.release().catch(()=>{})
 }
 async function keepScreenOn(){
   const api=window.navigator.wakeLock
   if(!api||document.hidden||closed||finished||stopped!==null||screenLock)return
   const version=++lockVersion
   try{
     const held=await api.request('screen')
     if(version!==lockVersion||closed||finished||stopped!==null||document.hidden){await held.release();return}
     screenLock=held
     held.addEventListener('release',()=>{if(screenLock===held)screenLock=null},{once:true})
   }catch{} // Unsupported power settings never block practice.
 }
 function cleanup(){
   if(closed)return
   closed=true;clearInterval(ticker);releaseScreen()
   if(!finished)window.stmBusy?.(false)
   document.removeEventListener('visibilitychange',visibility)
   document.removeEventListener('fullscreenchange',fullscreen)
   if(ownsScreen&&document.fullscreenElement===document.documentElement)document.exitFullscreen().catch(()=>{})
   box.close();box.remove();document.body.classList.remove('playing');onClose?.()
 }
 function fullscreen(){if(!document.fullscreenElement)ownsScreen=false;full.innerHTML=icon(document.fullscreenElement?'minimize':'maximize');full.setAttribute('aria-label',document.fullscreenElement?t('Exit full screen','退出全屏'):fullLabel)}
 fullscreen()
 full.onclick=async()=>{try{
    if(document.fullscreenElement)await document.exitFullscreen()
    else{ownsScreen=true;await document.documentElement.requestFullscreen()}
 }catch{ownsScreen=false;full.hidden=true}}
 function showResult(){
   clearInterval(ticker);finished=true;releaseScreen();pause.hidden=true;tm.hidden=true
   window.stmBusy?.(false);cue('end')
   stage.className='stage result'
   stage.removeAttribute('tabindex')
   const heading=(typeof resultTitle==='function'?resultTitle():resultTitle)||t('Time’s up!','时间到！')
   stage.innerHTML=`<div class="result-in"><div class="badge">${icon('check')}</div><h2 tabindex="-1">${esc(heading)}</h2>${finish?.()||''}
    <div class="buttons">${again?'<button class="btn dark again">'+icon('refresh-cw')+' '+t('New round','再来一轮')+'</button>':''}<button class="btn settings">${t('Back to setup','返回设置')}</button></div></div>`
   if(again)get('.again').onclick=()=>{cleanup();again()}
   get('.settings').onclick=cleanup
   stage.scrollTop=0;get('.result-in h2').focus({preventScroll:true})
 }
 function step(){
   if(closed||finished||stopped!==null)return
   const s=clockState(performance.now()-start,seconds,prep)
   if(s.ready){
     if(lastSecond!==s.preparing){
       get('.count strong').textContent=s.preparing
       if(s.preparing<=3&&lastSecond!==Infinity)cue('tick')
       lastSecond=s.preparing
     }
     return
   }
   if(!started){
     counter.hidden=true;stage.hidden=false;started=true
     if(!s.done)cue('start')
     setup?.(stage,{skip,stop:cleanup})
     if(closed||finished||stopped!==null)return
   }
   bar.style.transform='scaleX('+(s.done?0:Math.max(0,1-s.elapsed/seconds))+')'
   if(lastSecond!==s.left||s.elapsed<0.15){tm.textContent=time(s.left);lastSecond=s.left}
   if(s.done){showResult();return}
   tick?.(s,stage)
 }
 function skip(to){if(closed||finished||stopped!==null)return;start=performance.now()-Math.max(0,Math.min(seconds,to))*1000;step()}
 function toggle(){
   if(closed||finished)return
   if(stopped===null){
    stopped=performance.now();releaseScreen();paused.hidden=false;head.inert=stage.inert=counter.inert=true
    pause.innerHTML=icon('play');pause.setAttribute('aria-label',resumeLabel);get('.resume').focus({preventScroll:true})
   }else{
    start+=performance.now()-stopped;stopped=null;paused.hidden=true;head.inert=stage.inert=counter.inert=false;keepScreenOn()
    pause.innerHTML=icon('pause');pause.setAttribute('aria-label',pauseLabel);pause.focus({preventScroll:true});step()
   }
 }
 function visibility(){if(document.hidden&&stopped===null)toggle()}
 box.addEventListener('cancel',e=>{e.preventDefault();cleanup()})
 box.addEventListener('keydown',e=>{
   if(e.code==='Space'&&!e.repeat&&!e.target.closest('button,input,textarea,select,summary,a')){e.preventDefault();toggle()}
 })
 get('.close').onclick=cleanup;get('.quit').onclick=cleanup
 get('.resume').onclick=pause.onclick=toggle
 document.addEventListener('visibilitychange',visibility)
 document.addEventListener('fullscreenchange',fullscreen)
 document.body.classList.add('playing');box.showModal();pause.focus({preventScroll:true})
 window.stmBusy?.(true)
 if(prep>0)cue(prep<=3?'tick':'tap')
 visibility();keepScreenOn();ticker=setInterval(step,60);step()
 return {pause:toggle,close:cleanup}
}
