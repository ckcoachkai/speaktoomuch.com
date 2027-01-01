import {esc,icon,time} from '../assets/base.js'
import {assemble,measure,t} from './language.js'
import {content,nameOf} from './drafts.js'

const add=(a,b)=>a+b
const cueFor=text=>{
 const words=text.replace(/\s+/g,' ').trim()
 const units=Array.from(words)
 const limit=/\p{Script=Han}/u.test(words)?10:42
 const cue=units.slice(0,limit).join('').split(' ').slice(0,5).join(' ')
 return cue.length<words.length?cue.trimEnd()+'…':cue
}
// Match outline sections only while they correspond to the spoken script.
// A pasted or rewritten speech may have a completely different structure.
export function buildDeck(draft,plan,rates,seconds){
 const script=content(draft)
 const custom=draft.script!==null && script!==assemble(draft)
 const weight=text=>{
   const {han,words}=measure(text)
   return Math.max(.1,60*(han/rates.han+words/rates.words))
 }
 let items=[],grouped=false
 if(custom){
   const parts=script.split(/\n[ \t]*\n+/).map(s=>s.trim()).filter(Boolean)
   const groupSize=Math.ceil(parts.length/24)
   grouped=groupSize>1
   for(let i=0;i<parts.length;i+=groupSize){
    const position=items.length+1,text=parts.slice(i,i+groupSize).join('\n\n')
    items.push({title:t('Section '+position,'第 '+position+' 段'),text,weight:weight(text)})
   }
   // Give every section one second, then apportion remaining time by
   // estimated reading duration. Retain exactly the writer's whole target.
   const sum=items.map(x=>x.weight).reduce(add,0)
   let taken=0,passed=0
   for(const item of items){
     passed+=item.weight
     const boundary=Math.round((seconds-items.length)*passed/sum)
     item.target=1+boundary-taken
     taken=boundary
   }
 }else{
   let total=0,spent=0
   for(const s of plan.steps){
    total+=s.weight
    const end=Math.round(seconds*total/100)
    const text=s.fields.map(k=>(draft.lines[k.key]||'').trim()).filter(Boolean).join(' ')
    if(text)items.push({title:s.title,text,target:end-spent})
    spent=end
   }
 }
 for(const item of items)item.cue=cueFor(item.text)
 return {items,custom,grouped}
}
const secondsUsed=ms=>Math.round(ms/1000)
const actual=ms=>ms<1000?t('<1 s','不到 1 秒'):time(secondsUsed(ms))
const delta=(ms,target)=>{
 const n=secondsUsed(ms)-target
 if(!n)return t('On time','正好')
 const length=Math.abs(n)<60?Math.abs(n)+t(' s',' 秒'):time(Math.abs(n))
 return n>0?t(length+' over','超时 '+length):t(length+' left','余 '+length)
}

export function openSections({draft,plan,rates,seconds,say}){
 const {items,custom,grouped}=buildDeck(draft,plan,rates,seconds)
 if(!items.length)return
 const whole=items.map(x=>x.target).reduce(add,0)
 const dialog=document.createElement('dialog')
 dialog.className='cue-room'
 dialog.setAttribute('aria-label',t('Section rehearsal','分段排练'))
 const returnTo=document.activeElement
 dialog.innerHTML=`<div class="cue-top">
   <strong>${icon('timer')} ${t('Section rehearsal','分段排练')}</strong>
   <button type="button" class="square" data-cue="close" aria-label="${t('Close rehearsal','关闭排练')}">${icon('x')}</button>
 </div>
 <div class="cue-body"></div>
 <div class="cue-actions"></div>`
 document.body.append(dialog)
 const get=selector=>dialog.querySelector(selector)
 const body=get('.cue-body'),actions=get('.cue-actions')
 const btn=(key,label,svg,style='btn small')=>`<button data-cue="${key}" class="${style}">${svg?icon(svg):''}${label}</button>`
 const primary=(key,label,svg)=>btn(key,label,svg,'btn dark')
 const modes=[
  ['full',t('Script','全文')],['cue',t('Cue only','提示词')],['hide',t('From memory','脱稿')]
 ]
 let mode='full',phase='ready',queue=[],place=0,started=0,elapsed=0,timer=null
 let focusIndex=null,round=[],lastFull=null,oldFull=null
 let keep=null,request=0
 const current=()=>items[queue[place]]
 function unlock(){
  request++
  const held=keep
  keep=null
  if(held)held.release().catch(()=>{})
 }
 async function lock(){
  if(!navigator.wakeLock||document.hidden||phase!=='speaking')return
  const when=++request
  try{
   const grant=await navigator.wakeLock.request('screen')
   if(when!==request||document.hidden||phase!=='speaking'){await grant.release();return}
   keep=grant
   grant.addEventListener('release',()=>{if(grant===keep)keep=null},{once:true})
  }catch{}
 }
 function stop(){
   clearInterval(timer)
   timer=null
   unlock()
 }
 function done(){
   if(phase==='closed')return
   phase='closed'
   stop()
   window.stmBusy?.(false)
   document.removeEventListener('visibilitychange',visibility)
   window.removeEventListener('pagehide',done)
   dialog.close()
   dialog.remove()
   document.body.classList.remove('cue-open')
   if(returnTo?.isConnected)returnTo.focus({preventScroll:true})
 }
 function visibility(){
  if(document.hidden&&phase==='speaking')pause()
 }
 function screen(next,html,controls){
   phase=dialog.dataset.step=next
   body.innerHTML=html
   actions.innerHTML=controls
   body.scrollTop=dialog.scrollTop=0
   if(!dialog.open)dialog.showModal()
   const h=get('h2')
   if(h){h.tabIndex=-1;h.focus({preventScroll:true})}
 }
 function segments(){
  return `<div class="cue-tabs" role="group" aria-label="${t('Show while speaking','演讲时显示')}">${modes.map(([key,label])=>`<button data-mode="${key}" aria-pressed="${mode===key}">${label}</button>`).join('')}</div>`
 }
 function ready(){
   const summary=items.length===1?t('1 section','共 1 段'):t(items.length+' sections','共 '+items.length+' 段')
   const detail=grouped?t('Long scripts are grouped into larger sections.','长稿已合并成较大的段落。')
      :custom?t('Time is split by estimated reading length.','按预计朗读时长分配时间。')
      :items.length<plan.steps.length?t('Only written sections count toward this target.','目标时长仅包含已写好的段落。')
      :t('Time follows your outline.','按提纲分配时间。')
   screen('ready',`<p class="eyebrow">${summary} · ${time(whole)}</p><h2>${esc(nameOf(draft))}</h2>
    <p>${items.length>1?t('Tap Next after each section. At the end, retry just the part that ran long.','每讲完一段就点“下一段”。结束后可单独重练超时的段落。'):t('Tap Finish when you’re done. Add a blank line in your script to split it into sections.','讲完点“完成”。想分段计时，可以在讲稿段落之间空一行。')}</p>
    ${segments()}
    <details class="edit-cues"><summary>${t('Check times & edit cue words','查看分段时间，修改提示词')}</summary>
    <p class="fine">${detail} ${t('These cues last for this rehearsal.','提示词仅在本次排练中保留。')}</p>
    ${items.map((item,i)=>`<label><span>${esc(item.title)} <b>${time(item.target)}</b></span><input maxlength="120" type="text" autocomplete="off" data-edit="${i}" value="${esc(item.cue)}"></label>`).join('')}</details>`,
    primary('begin',t('Start timer','开始计时'),'play'))
 }
 function showWords(){
   const item=current(),el=get('.cue-words')
   if(!el||!item)return
   el.dataset.display=mode
   el.textContent=mode==='full'?item.text:mode==='cue'?item.cue.trim()||item.title:t('Speak from memory. Tap Cue only for a hint.','试着脱稿讲。想不起来时，点“提示词”。')
   el.scrollTop=0
 }
 function paint(){
   if(phase!=='speaking')return
   const used=elapsed+performance.now()-started,target=current().target
   const label=time(Math.floor(used/1000))
   if(get('time').textContent!==label)get('time').textContent=label
   get('progress').value=Math.min(1,used/(target*1000))
   const over=Math.floor(used/1000)-target
   const hint=over>0?t(time(over)+' over','超时 '+time(over)):t('Aim for '+time(target),'目标 '+time(target))
   const marker=get('.cue-aim')
   if(marker.textContent!==hint){marker.textContent=hint;marker.classList.toggle('over',over>0)}
 }
 function present(){
   const last=place+1===queue.length
   const item=current()
   const line=focusIndex!==null?t('Retry','重练'):t('Section '+(place+1)+' of '+queue.length,'第 '+(place+1)+' 段，共 '+queue.length+' 段')
   screen('speaking',`<div class="cue-elapsed"><time role="timer" aria-label="${t('Section time','本段用时')}">0:00</time><strong class="cue-aim"></strong></div>
    <progress aria-label="${t('Time used in section','本段用时占比')}" value="0" max="1"></progress>
    ${custom&&focusIndex===null?'<h2>'+line+'</h2>':'<p class="eyebrow">'+line+'</p><h2>'+esc(item.title)+'</h2>'}
    ${segments()}<div class="cue-words" aria-live="polite" tabindex="0"></div>`,
    btn('pause',t('Pause','暂停'),'pause')+primary('next',last?t('Finish','完成'):t('Next','下一段'),last?'check':'arrow-right'))
   showWords()
   started=performance.now()
   paint()
   if(!timer){timer=setInterval(paint,150);lock()}
 }
 function begin(index=null){
   focusIndex=index
   queue=index===null?items.map((_,i)=>i):[index]
   round=[]
   place=0
   elapsed=0
   window.stmBusy?.(true)
   say('start')
   present()
 }
 function pause(){
   if(phase!=='speaking')return
   elapsed+=performance.now()-started
   stop()
   screen('paused',`<p class="eyebrow">${esc(actual(elapsed))}</p><h2>${t('Paused','已暂停')}</h2>
   <p>${esc(current().title)}</p>`,btn('close',t('End practice','结束练习'))+primary('resume',t('Resume','继续'),'play'))
 }
 function next(){
   if(phase!=='speaking')return
   const ms=elapsed+performance.now()-started
   const item=current()
   item.previous=item.last
   item.last=ms
   round.push(ms)
   if(++place<queue.length){
    elapsed=0
    say('tap')
    present()
    return
   }
   stop()
   window.stmBusy?.(false)
   say('end')
   if(focusIndex===null){oldFull=lastFull;lastFull=round.reduce(add,0)}
   report()
 }
 function report(){
   const highlighted=focusIndex!==null?items[focusIndex]:items.reduce((a,b)=>b.last-b.target*1000>a.last-a.target*1000?b:a)
   const full=focusIndex===null
   const overall=full?lastFull:highlighted.last,prior=full?oldFull:highlighted.previous
   const goal=full?whole:highlighted.target
   const detail=secondsUsed(highlighted.last)-highlighted.target
   const advice=detail>0?t('Trim one detail, then try the section again.','删去一个细节，再试一次。'):detail< -5?t('Try a pause after your main point.','说完重点后，停一拍再往下讲。'):t('Try the same part with only a cue.','这次只看提示词，再讲一遍。')
   const lead=full&&items.length>1?t('Whole run','整篇用时'):highlighted.title
   screen('result',`<p class="eyebrow">${esc(lead)} · ${t('Target','目标')} ${time(goal)}</p>
    <h2>${esc(actual(overall))} · ${delta(overall,goal)}</h2>
    ${prior!==null&&prior!==undefined?`<p class="cue-compare">${t('Previous','上次')} ${esc(actual(prior))} → ${t('Now','这次')} ${esc(actual(overall))}</p>`:''}
    <div class="cue-tip"><b>${full&&items.length>1?esc(highlighted.title)+' · '+delta(highlighted.last,highlighted.target):t('Next take','下一遍')}</b><p>${advice}</p></div>
    <h3>${t('Latest time per section','每段最近一次用时')}</h3>
    ${items.map((item,i)=>`<div class="cue-row"><div><b>${esc(item.title)}</b>
     <span>${esc(actual(item.last))} / ${time(item.target)} · ${delta(item.last,item.target)}</span></div>
     <button class="btn small" data-retry="${i}" aria-label="${t('Retry','重练')} ${esc(item.title)}">${t('Retry','重练')}</button></div>`).join('')}
    <p class="fine">${t('Timing follows your taps. No microphone is used.','按点击记录时长，不使用麦克风。')}</p>`,
    btn('close',t('Edit script','改讲稿'),'pencil')+primary('setup',t('New run','重新排练'),'refresh-cw'))
 }
 dialog.addEventListener('input',e=>{
  if(e.target.hasAttribute('data-edit'))items[Number(e.target.dataset.edit)].cue=e.target.value
 })
 dialog.addEventListener('click',e=>{
   const b=e.target.closest('button')
   if(!b)return
   if(b.dataset.mode){
     mode=b.dataset.mode
     for(const tab of dialog.querySelectorAll('[data-mode]'))tab.setAttribute('aria-pressed',tab===b)
     if(phase==='speaking')showWords()
   }
   if(b.hasAttribute('data-retry'))begin(Number(b.dataset.retry))
   if(b.dataset.cue==='begin')begin()
   if(b.dataset.cue==='setup')ready()
   if(b.dataset.cue==='next')next()
   if(b.dataset.cue==='pause')pause()
   if(b.dataset.cue==='resume')present()
   if(b.dataset.cue==='close')done()
 })
 dialog.addEventListener('cancel',e=>{e.preventDefault();done()})
 dialog.addEventListener('keydown',e=>{
   if(e.repeat||e.target.closest('input,button,summary,select,textarea'))return
   if(e.code==='Space'&&['speaking','paused'].includes(phase)){
    e.preventDefault()
    if(phase==='speaking')pause()
    else present()
   }else if(e.code==='ArrowRight'&&phase==='speaking'){e.preventDefault();next()}
 })
 document.addEventListener('visibilitychange',visibility)
 window.addEventListener('pagehide',done,{once:true})
 document.body.classList.add('cue-open')
 ready()
}
