import {$,icon,time,esc} from './base.js'
// A single monotonic clock drives the cues and the countdown. Subtract all paused time.
export function clockState(ms,seconds,prep=5){
 const timeLeft=seconds*1000-ms
 return {ready:ms<0,preparing:Math.max(0,Math.min(prep,Math.ceil(-ms/1000))),elapsed:Math.min(seconds,Math.max(0,ms/1000)),left:Math.max(0,Math.ceil(timeLeft/1000)),done:timeLeft<=0}
}
export function runRound({title,seconds,prep=5,theme='',setup,tick,finish,again,onClose}){
 let box=document.createElement('dialog')
 box.className='round '+theme
 box.setAttribute('aria-label',title)
 box.innerHTML=`<section class="round-in">
 <div class="round-head"><b>${esc(title)}</b><div class="buttons"><time aria-label="Time left">${time(seconds)}</time><button type="button" class="square pause" aria-label="Pause">${icon('pause')}</button>
 <button class="square full" aria-label="Full screen" ${!document.documentElement.requestFullscreen||!document.fullscreenEnabled?'hidden':''}>${icon('maximize')}</button>
 <button class="square close" aria-label="End round">${icon('x')}</button></div></div>
 <div class="track"><div></div></div>
 <div class="stage" hidden></div>
 <div class="count center"><p>Get ready</p><strong role="status">${prep}</strong></div>
 <div class="paused center" hidden><h2>Paused</h2><button class="btn sun resume">${icon('play')} Resume</button><button class="quit">End round</button></div>
 </section>`
 document.body.append(box)
 const get=q=>$(q,box),stage=get('.stage'),counter=get('.count'),pause=get('.pause'),paused=get('.paused'),full=get('.full'),tm=get('time'),bar=get('.track div')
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
   document.removeEventListener('visibilitychange',visibility)
   document.removeEventListener('fullscreenchange',fullscreen)
   if(ownsScreen&&document.fullscreenElement===document.documentElement)document.exitFullscreen().catch(()=>{})
   box.close();box.remove();document.body.classList.remove('playing');onClose?.()
 }
 function fullscreen(){if(!document.fullscreenElement)ownsScreen=false;full.innerHTML=icon(document.fullscreenElement?'minimize':'maximize');full.setAttribute('aria-label',document.fullscreenElement?'Exit full screen':'Full screen')}
 fullscreen()
 full.onclick=async()=>{try{
    if(document.fullscreenElement)await document.exitFullscreen()
    else{ownsScreen=true;await document.documentElement.requestFullscreen()}
 }catch{ownsScreen=false;full.hidden=true}}
 function showResult(){
   clearInterval(ticker);finished=true;releaseScreen();pause.hidden=true;tm.hidden=true
   stage.className='stage result'
   stage.innerHTML=`<div class="result-in"><div class="badge">${icon('check')}</div><h2>Time’s up!</h2>${finish?.()||''}
    <div class="buttons">${again?'<button class="btn dark again">'+icon('refresh-cw')+' New round</button>':''}<button class="btn settings">Back to setup</button></div></div>`
   if(again)get('.again').onclick=()=>{cleanup();again()}
   get('.settings').onclick=cleanup
   stage.scrollTop=0;get('.settings').focus({preventScroll:true})
 }
 function step(){
   if(closed||finished||stopped!==null)return
   const s=clockState(performance.now()-start,seconds,prep)
   if(s.ready){
     if(lastSecond!==s.preparing){get('.count strong').textContent=s.preparing;lastSecond=s.preparing}
     return
   }
   if(!started){counter.hidden=true;stage.hidden=false;started=true;setup?.(stage,{skip,stop:cleanup})}
   bar.style.transform='scaleX('+Math.max(0,1-s.elapsed/seconds)+')'
   if(lastSecond!==s.left||s.elapsed<0.15){tm.textContent=time(s.left);lastSecond=s.left}
   if(s.done){showResult();return}
   tick?.(s,stage)
 }
 function skip(to){if(finished||stopped!==null)return;start=performance.now()-Math.min(seconds,to)*1000;step()}
 function toggle(){
   if(closed||finished)return
   if(stopped===null){
    stopped=performance.now();releaseScreen();paused.hidden=false;stage.inert=true
    pause.innerHTML=icon('play');pause.setAttribute('aria-label','Resume round');get('.resume').focus({preventScroll:true})
   }else{
    start+=performance.now()-stopped;stopped=null;paused.hidden=true;stage.inert=false;keepScreenOn()
    pause.innerHTML=icon('pause');pause.setAttribute('aria-label','Pause');pause.focus({preventScroll:true});step()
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
 visibility();keepScreenOn();step();ticker=setInterval(step,60)
 return {pause:toggle,close:cleanup}
}
