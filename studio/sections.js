import {esc,icon,time} from '../assets/base.js'
import {assemble,measure,t} from './language.js'
import {content,nameOf} from './drafts.js'

const add=(a,b)=>a+b
// Retain offsets in the edited script, including duplicate paragraphs and
// extra blank lines. Textarea selection offsets are UTF-16 code units.
function paragraphs(script){
 const result=[]
 let start=0
 function append(end){
  const raw=script.slice(start,end),value=raw.trim()
  if(!value)return
  const first=start+raw.length-raw.trimStart().length
  result.push({first,last:first+value.length})
 }
 for(const m of script.matchAll(/\r?\n[^\S\r\n]*\r?\n/g)){
  append(m.index)
  start=m.index+m[0].length
 }
 append(script.length)
 return result
}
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
   const parts=paragraphs(script)
   const groupSize=Math.ceil(parts.length/24)
   grouped=groupSize>1
   for(let i=0;i<parts.length;i+=groupSize){
    const position=items.length+1,start=parts[i].first,end=parts[Math.min(parts.length,i+groupSize)-1].last
    const text=script.slice(start,end)
    items.push({key:'custom-'+position,start,end,title:t('Section '+position,'第 '+position+' 段'),text,weight:weight(text)})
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
   for(const [i,s] of plan.steps.entries()){
    total+=s.weight
    const end=Math.round(seconds*total/100)
    const text=s.fields.map(k=>(draft.lines[k.key]||'').trim()).filter(Boolean).join(' ')
    if(text)items.push({key:'outline-'+i,step:i+1,title:s.title,text,target:end-spent})
    spent=end
   }
 }
 for(const item of items)item.cue=cueFor(item.text)
 return {items,custom,grouped}
}
const secondsUsed=ms=>Math.floor(ms/1000)
const actual=ms=>ms<1000?t('<1 s','不到 1 秒'):time(secondsUsed(ms))
const delta=(ms,target)=>{
 const n=secondsUsed(ms)-target
 if(!n)return t('On time','正好')
 const length=Math.abs(n)<60?Math.abs(n)+t(' s',' 秒'):time(Math.abs(n))
 return n>0?t(length+' over','超时 '+length):t(length+' left','余 '+length)
}

// This cache belongs to the active editor, not the stored draft. Never carry
// a cue or timing across a rearrangement or an unrelated speech.
function reconnect(items,practice,budget){
 const was=practice.items||[]
 const sameOrder=items.length===was.length&&items.every((item,i)=>item.key===was[i].key)
 const changed=items.filter((item,i)=>item.text!==was[i]?.text)
 const revision=sameOrder&&changed.length===1&&changed[0].key===practice.editKey
 // Cutting words in a pasted section would otherwise shorten its own target.
 // Hold the original split only for a known edit and unchanged total/speeds.
 practice.fixed=!!(budget&&practice.budget===budget&&sameOrder&&(revision||(!changed.length&&practice.fixed)))
 practice.budget=budget
 for(const [i,item] of items.entries()){
  const prev=was[i]
  if(!sameOrder)continue
  if(practice.fixed)item.target=prev.target
  if(item.text===prev.text){
   item.cue=prev.cue
   item.last=prev.last
   item.lastGoal=prev.lastGoal
   item.before=prev.before
  }else if(revision){
   // Bind a before/after comparison only to an explicitly selected edit.
   // A new cue comes from the revised words, never from deleted text.
   item.before=prev.last??prev.before
  }
 }
 if(was.length&&(!sameOrder||changed.length)){
  if(practice.full)practice.full.edited=true
  if(practice.single)practice.single.edited=true
  if(!sameOrder||!revision)practice.editKey=null
 }
 practice.items=items
}

function coaching(item){
 const excess=secondsUsed(item.last)-item.target
 if(excess>0){
  const {han,words}=measure(item.text),count=han||words
  if(item.read&&!(han&&words)&&count>4&&item.last>=3000){
   const cut=Math.min(count-1,Math.max(1,Math.round(count*(1-item.target*1000/item.last))))
   const units=han?t(cut+(cut===1?' character':' characters'),cut+' 个字'):t(cut+(cut===1?' word':' words'),cut+' 个词')
   return t('If you read every line, try cutting about '+units+' at the same pace.','如果刚才逐句读完了，按这个语速试着删去约 '+units+'。')
  }
  return t('Drop one detail. Keep your main point and say it again.','保留重点，删去一个细节再讲一遍。')
 }
 if(excess< -5)return t('Pause after the main point. Can a listener repeat it?','说完重点停一拍。听众能复述出来吗？')
 return t('Look up and say the key line from memory.','抬起头，脱稿说出关键句。')
}

export function openSections({draft,plan,rates,seconds,say,practice={},edit,refresh,revisit=false}){
 const {items,custom,grouped}=buildDeck(draft,plan,rates,seconds)
 if(!items.length)return
 if(practice.id!==draft.id)Object.assign(practice,{id:draft.id,items:[],full:null,single:null,editKey:null})
 const allocation=items.map(item=>item.target)
 reconnect(items,practice,custom&&items.length>1?[seconds,rates.han,rates.words].join('.'):null)
 const whole=items.map(x=>x.target).reduce(add,0)
 const dialog=document.createElement('dialog')
 dialog.className='cue-room'
 dialog.setAttribute('aria-label',t('Section rehearsal','分段排练'))
 const returnTo=document.activeElement
 dialog.innerHTML=`<div class="cue-top">
   <strong>${icon('timer')} ${t('Section rehearsal','分段排练')}</strong>
   <button type="button" class="square cue-size" data-cue="size" aria-pressed="${!!practice.large}" aria-label="${t('A+ Large text','大字显示')}" title="${t('Large text','大字显示')}">${t('A+','大字')}</button>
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
 let focusIndex=null,round=[],lastFull=practice.full,oldFull=null
 let scroll=0,read=false,completed=0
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
 function done(event){
   if(phase==='closed')return
   phase='closed'
   stop()
   window.stmBusy?.(false)
   document.removeEventListener('visibilitychange',visibility)
   window.removeEventListener('pagehide',done)
   dialog.close()
   dialog.remove()
   document.body.classList.remove('cue-open')
   if(event?.type!=='pagehide')refresh?.()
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
 function lastTiming(){
   const previous=lastFull||practice.single
   if(!previous)return ''
   const label=lastFull?(lastFull.edited?t('Before edits','修改前整篇'):t('Last full run','上次整篇排练')):(previous.edited?t('Section before edits','修改前单段'):t('Last section','上次单段排练'))
   const rows=parts=>parts.map(row=>`<div><span>${esc(row.title)}</span><b>${esc(actual(row.ms))} / ${time(row.goal)}</b></div>`).join('')
   return `<details class="cue-past"><summary>${label} <b>${esc(actual(previous.ms))} / ${time(previous.goal)}</b>${icon('chevron-down')}</summary>
    ${rows(previous.parts)}
    ${lastFull&&practice.single?`<p class="fine"><b>${practice.single.edited?t('Single section before edits','修改前单段'):t('Last single section','上次单段排练')}</b></p>${rows(practice.single.parts)}`:''}
    <p class="fine">${t('Tap times stay here until you close this page or change drafts.','关闭页面或切换草稿后，计时记录会清除。')}</p></details>`
 }
 function ready(selected){
   const summary=items.length===1?t('1 section','共 1 段'):t(items.length+' sections','共 '+items.length+' 段')
   const detail=practice.fixed?t('We kept the previous time split so you can compare.','分段目标沿用上次的设定，方便对比。')
      :grouped?t('Long scripts are grouped into larger sections.','长稿已合并成较大的段落。')
      :custom?t('Time is split by estimated reading length.','按预计朗读时长分配时间。')
      :items.length<plan.steps.length?t('Only written sections count toward this target.','目标时长仅包含已写好的段落。')
      :t('Time follows your outline.','按提纲分配时间。')
   screen('ready',`<p class="eyebrow">${summary} · ${time(whole)}</p><h2>${esc(nameOf(draft))}</h2>
    <p>${items.length>1?t('Tap Next as each section ends, or practice one part on its own.','每讲完一段就点“下一段”，也可以单练一段。'):t('Tap Finish when you’re done. Add a blank line in your script to split it into sections.','讲完点“完成”。想分段计时，可以在讲稿段落之间空一行。')}</p>
    ${lastTiming()}
    ${practice.fixed?`<p class="cue-kept">${t('Same time targets as before.','分段目标与上次相同。')} ${btn('recalculate',t('Recalculate','重新分配'),null,'text-action')}</p>`:''}
    ${items.length>1?`<label class="cue-choice">${t('Practice','练习范围')}<select data-cue-part>
      <option value="">${t('All sections','全部段落')} · ${time(whole)}</option>
      ${items.map((item,i)=>`<option value="${i}" ${(selected===undefined?revisit&&item.key===practice.editKey:String(i)===selected)?'selected':''}>${time(item.target)} · ${esc(item.title)}</option>`).join('')}
    </select></label>`:''}
    ${segments()}
    <details class="edit-cues"><summary>${t('Check times & edit cue words','查看分段时间，修改提示词')}</summary>
    <p class="fine">${detail} ${t('Edited cues stay here until the section changes, you close the page or switch drafts.','修改段落、关闭页面或切换草稿后，自选提示词会清除。')}</p>
    ${items.map((item,i)=>`<label><span>${esc(item.title)} <b>${time(item.target)}</b></span><input maxlength="120" type="text" autocomplete="off" data-edit="${i}" value="${esc(item.cue)}"></label>`).join('')}</details>`,
    primary('begin',t('Start timer','开始计时'),'play'))
 }
 function showWords(){
   const item=current(),el=get('.cue-words')
   if(!el||!item)return
   el.classList.toggle('large',!!practice.large)
   el.dataset.display=mode
   el.textContent=mode==='full'?item.text:mode==='cue'?item.cue.trim()||item.title:t('Speak from memory. Tap Cue only for a hint.','试着脱稿讲。想不起来时，点“提示词”。')
   el.scrollTop=mode==='full'?scroll:0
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
   const total=get('.cue-whole strong')
   if(total){
    const left=whole-secondsUsed(completed+used)
    const remaining=left>=0?t(time(left)+' left','还剩 '+time(left)):t(time(-left)+' over','超时 '+time(-left))
    if(total.textContent!==remaining){total.textContent=remaining;total.classList.toggle('over',left<0)}
   }
 }
 function present(){
   const last=place+1===queue.length
   const item=current()
   const line=focusIndex!==null?(item.last!=null?t('Retry','重练'):t('One section','单段练习')):t('Section '+(place+1)+' of '+queue.length,'第 '+(place+1)+' 段，共 '+queue.length+' 段')
   screen('speaking',`<div class="cue-elapsed"><time role="timer" aria-label="${t('Section time','本段用时')}">0:00</time><strong class="cue-aim"></strong></div>
    <progress aria-label="${t('Time used in section','本段用时占比')}" value="0" max="1"></progress>
    ${custom&&focusIndex===null?'<h2>'+line+'</h2>':'<p class="eyebrow">'+line+'</p><h2>'+esc(item.title)+'</h2>'}
    ${segments()}<div class="cue-words" aria-live="polite" tabindex="0"></div>
    ${queue.length>1?`<div class="cue-whole"><span>${icon('timer')} ${t('Whole run','整篇排练')}</span><strong></strong></div>`:''}`,
    btn('pause',t('Pause','暂停'),'pause')+primary('next',last?t('Finish','完成'):t('Next','下一段'),last?'check':'arrow-right'))
   showWords()
   started=performance.now()
   paint()
   if(!timer){timer=setInterval(paint,150);lock()}
 }
 function begin(index=null){
   if(index!==null&&(!Number.isInteger(index)||!items[index]))return
   focusIndex=index
   queue=index===null?items.map((_,i)=>i):[index]
   round=[]
   place=0
   elapsed=0
   completed=0
   scroll=0
   read=mode==='full'
   window.stmBusy?.(true)
   say('start')
   present()
 }
 function pause(){
   if(phase!=='speaking')return
   elapsed+=performance.now()-started
   if(mode==='full')scroll=get('.cue-words').scrollTop
   stop()
   screen('paused',`<p class="eyebrow">${esc(actual(elapsed))}</p><h2>${t('Paused','已暂停')}</h2>
   <p>${esc(current().title)}</p>`,btn('close',t('End practice','结束练习'))+primary('resume',t('Resume','继续'),'play'))
 }
 function next(){
   if(phase!=='speaking')return
   const ms=elapsed+performance.now()-started
   round.push({item:current(),ms,read})
   completed+=ms
   if(++place<queue.length){
    elapsed=0
    scroll=0
    read=mode==='full'
    say('tap')
    present()
    return
   }
   stop()
   window.stmBusy?.(false)
   say('end')
   // Only finished attempts change the comparison. A paused or abandoned
   // run must not replace a result or mix a partial with a full run.
   const parts=round.map(({item,ms,read})=>{
    item.previous=item.last??item.before
    item.revised=item.last==null&&item.before!=null
    item.last=ms
    item.read=read
    item.lastGoal=item.target
    return {title:item.title,ms,goal:item.target}
   })
   if(focusIndex===null){
    oldFull=lastFull
    // A time projection is only useful after reading the complete script.
    // Keep counts, not another copy of the draft, alongside the tap times.
    const {han,words}=measure(content(draft))
    const pace=completed>=3000&&han+words>=4&&round.every(take=>take.read&&take.ms>=1000)?{han,words,rates:{...rates}}:null
    lastFull=practice.full={ms:completed,goal:whole,parts,pace}
    practice.single=null
    practice.manual=false
   }else{
    practice.single={ms:completed,goal:items[focusIndex].target,parts}
   }
   report()
 }
 function report(){
   const gap=item=>item.last-item.target*1000
   const highlighted=focusIndex!==null?items[focusIndex]:items.reduce((a,b)=>gap(b)>0||gap(a)>0?(gap(b)>gap(a)?b:a):(gap(b)<gap(a)?b:a))
   const full=focusIndex===null
   const overall=full?lastFull.ms:highlighted.last,prior=full?oldFull?.ms:highlighted.previous
   const revised=full?oldFull?.edited:highlighted.revised
   const goal=full?whole:highlighted.target
   const advice=coaching(highlighted)
   const index=highlighted.step||items.indexOf(highlighted)+1
   const editLabel=items.length===1?t('Edit section','修改本段'):t('Edit section '+index,'修改第 '+index+' 段')
   const lead=full&&items.length>1?t('Whole run','整篇用时'):highlighted.title
   screen('result',`<p class="eyebrow">${esc(lead)} · ${t('Target','目标')} ${time(goal)}</p>
    <h2>${esc(actual(overall))} · ${delta(overall,goal)}</h2>
    ${prior!=null?`<p class="cue-compare">${revised?t('Before edits','修改前'):t('Previous','上次')} ${esc(actual(prior))} → ${t('Now','这次')} ${esc(actual(overall))}</p>`:''}
    <div class="cue-tip"><b>${full&&items.length>1?esc(highlighted.title)+' · '+delta(highlighted.last,highlighted.target):t('Next take','下一遍')}</b><p>${advice}</p></div>
    <h3>${t('Section times','分段用时')}</h3>
    ${items.map((item,i)=>`<div class="cue-row"><div><b>${esc(item.title)}</b>
     <span>${item.last!=null?esc(actual(item.last))+' / '+time(item.lastGoal)+' · '+delta(item.last,item.lastGoal):t('Target ','目标 ')+time(item.target)}</span>
     ${item.last!=null?`<i class="cue-meter" aria-hidden="true"><i style="width:${Math.min(100,item.last/(item.lastGoal*10))}%" data-over="${secondsUsed(item.last)>item.lastGoal}"></i></i>`:''}</div>
     <button class="btn small" data-retry="${i}" aria-label="${item.last!=null?t('Retry','重练'):t('Practice','练习')} ${esc(item.title)}">${item.last!=null?t('Retry','重练'):t('Practice','练习')}</button></div>`).join('')}
    <p class="fine">${t('Latest tap times for each section. No microphone.','显示各段最近一次的手动计时，不用麦克风。')}</p>`,
    btn('edit',editLabel,'pencil')+primary('setup',t('New run','重新排练'),'refresh-cw'))
   get('[data-cue=edit]').onclick=()=>{
    practice.editKey=highlighted.key
    done()
    edit?.(highlighted)
   }
 }
 dialog.addEventListener('input',e=>{
  if(e.target.hasAttribute('data-edit'))items[Number(e.target.dataset.edit)].cue=e.target.value
 })
 dialog.addEventListener('click',e=>{
   const b=e.target.closest('button')
   if(!b)return
   if(b.dataset.mode){
     if(phase==='speaking'&&mode==='full')scroll=get('.cue-words').scrollTop
     mode=b.dataset.mode
     if(mode!=='full')read=false
     for(const tab of dialog.querySelectorAll('[data-mode]'))tab.setAttribute('aria-pressed',tab===b)
     if(phase==='speaking')showWords()
   }
   if(b.hasAttribute('data-retry'))begin(Number(b.dataset.retry))
   if(b.dataset.cue==='size'&&phase==='speaking'){
    const words=get('.cue-words')
    const ratio=words.scrollTop/Math.max(1,words.scrollHeight-words.clientHeight)
    practice.large=!practice.large
    b.setAttribute('aria-pressed',String(practice.large))
    words.classList.toggle('large',practice.large)
    words.scrollTop=ratio*(words.scrollHeight-words.clientHeight)
   }
   if(b.dataset.cue==='recalculate'){
    practice.fixed=false
    for(const [i,item] of items.entries())item.target=allocation[i]
    ready(get('[data-cue-part]')?.value)
   }
   if(b.dataset.cue==='begin'){
    const part=get('[data-cue-part]')?.value
    begin(part?Number(part):null)
   }
   if(b.dataset.cue==='setup'){revisit=false;ready()}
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
