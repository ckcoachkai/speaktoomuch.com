import {$,$$,icon,esc,time} from '../assets/base.js'
import {runRound} from '../assets/round.js'
import {formats,plans,planBy,firstFor,assemble,measure,t,zh,jumpTitle} from './language.js'
import {blank,content,nameOf,isOld,freshCopy,findIn,newLibrary} from './drafts.js'
import {openSections} from './sections.js'
const host=$('#app'),db=newLibrary()
// The active editor can compare timings across revisions. Never include
// rehearsal data or cue edits in the stored draft, printout or URL.
let rehearsal={}
window.addEventListener('pagehide',()=>{rehearsal={};$('.revise-section',host)?.remove()})
$('main h1').textContent=t('Speech Outline Builder','演讲提纲助手')
document.title=$('main h1').textContent+' · Speak Too Much'
const say=which=>{try{window.stmCue?.(which)}catch{}}
const secs=n=>t(n+' minute'+(n===1?'':'s'),n+' 分钟')
const targetLabel=t('Target','目标')
const languageTransfer='speaktoo.builder.language.v1'
const rates={words:130,han:240}
const speeds={han:[120,150,180,210,240,270,300,330,360],words:[90,100,110,120,130,140,150,160,170,180]}
// Keep this tab's selection across a language switch even if another tab
// edits a different draft. No speech content or title goes in the URL.
function resumeSelection(){
 try{
  const selection=JSON.parse(sessionStorage.getItem(languageTransfer))
  sessionStorage.removeItem(languageTransfer)
  if(!selection||selection.to!==(zh?'zh':'en')||Math.abs(Date.now()-selection.at)>60000)return
  const plan=planBy(selection.plan)
  if(!plan||requested&&plan.id!==requested.id)return
  for(const key of ['han','words'])if(speeds[key].includes(selection.rates?.[key]))rates[key]=selection.rates[key]
  if(selection.id)return requested?undefined:db.getAll().find(x=>x.id===selection.id)
  return {...blank(plan),step:selection.step,target:selection.target}
 }catch{}
}
// A class link contains an outline identifier only. Never fill a shared
// worksheet with the last student's work or send draft details in a URL.
const requested=planBy(new URL(location.href).searchParams.get('outline'))
let d=resumeSelection()||(requested?blank(requested):db.current()||blank(firstFor('toast'))),p,f,page,fields
window.addEventListener('storage',event=>{if(db.observe(event,d))update()})
window.addEventListener('pageshow',event=>{if(event.persisted){db.observe({key:null},d);update()}})
function selectOnSwitch(){
 try{sessionStorage.setItem(languageTransfer,JSON.stringify({id:d.updated?d.id:null,plan:d.plan,step:page,target:d.target,rates,to:zh?'en':'zh',at:Date.now()}))}catch{}
}
// The language control reloads the page. Never silently persist a temporary
// speech to change languages or drop earlier, unsaved drafts from this tab.
document.addEventListener('click',e=>{
 if(!e.target.closest?.('.stm-lang'))return
 if(!db.needsBackup()){selectOnSwitch();return}
 e.preventDefault()
 e.stopImmediatePropagation()
 const dialog=document.createElement('dialog')
 dialog.className='library-dialog switch-check'
 dialog.setAttribute('aria-labelledby','switch-title')
 dialog.innerHTML=`<h2 id="switch-title">${t('Keep your drafts?','要保留草稿吗？')}</h2>
  <p>${t('Switching languages reloads the page. Save all drafts in this browser first? Anyone using it can open them.','切换语言会刷新页面。要先把所有草稿保存在本机浏览器中吗？共用浏览器的人也能看到。')}</p>
  <p role="status"></p>
  <div class="buttons">${action('cancel',t('Keep editing','继续编辑'))}${action('switch',t('Save & switch','保存并切换'),'save','btn dark')}</div>`
 document.body.append(dialog)
 dialog.onclose=()=>dialog.remove()
 $('[data-action=cancel]',dialog).onclick=()=>dialog.close()
 $('[data-action=switch]',dialog).onclick=()=>{
  if(db.persistAll()){
   selectOnSwitch()
   dialog.close()
   window.stmSwitch(zh?'en':'zh')
  }else{$('[role=status]',dialog).textContent=t('Couldn’t save. Download a copy before leaving.','未能保存，离开前请下载副本。');update()}
 }
 dialog.showModal()
},true)
const rateLabel=which=>which==='han'?t('Chinese characters per minute','每分钟汉字数'):t('Words per minute','每分钟词数')
function rateOptions(which){
 const values=speeds[which]
 return values.map(v=>`<option value="${v}" ${v===rates[which]?'selected':''}>${v} ${which==='han'?t('chars/min','字/分'):t('wpm','词/分')}</option>`).join('')
}
function speedControls(){
 const {han,words}=measure(content(d))
 const first=han||(!words&&zh)?'han':'words'
 const controls=han&&words?['han','words']:[first]
 const area=$('#speed-controls'),mode=controls.join(',')
 if(area.dataset.mode===mode)return
 area.dataset.mode=mode
 area.innerHTML=controls.map((which,i)=>`<label>${t('Reading speed','朗读速度')}<select id="${i?'rate-words':'rate'}" data-rate="${which}" aria-label="${t('Reading speed','朗读速度')} · ${rateLabel(which)}">${rateOptions(which)}</select></label>`).join('')
}
const targetSec=()=>Math.round(Number(d.target)*60)
function projection(){
 const {han,words,label}=measure(content(d))
 const full=rehearsal.full,pace=full?.pace
 const canUse=!!pace&&Boolean(han)===Boolean(pace.han)&&Boolean(words)===Boolean(pace.words)
 const timed=canUse&&!rehearsal.manual
 const length=(h,w,speed)=>60*(w/speed.words+h/speed.han)
 const raw=timed?(full.ms/1000)*length(han,words,pace.rates)/length(pace.han,pace.words,pace.rates):length(han,words,rates)
 const seconds=Math.round(raw)
 return {canUse,timed,seconds,label:label+' · '+t('about ','约 ')+time(seconds)}
}
const formatName=key=>formats[key].name
const buttonLabel={
 toast:t('Tell a story','故事演讲'),explain:t('Explain','说明演讲'),
 persuade:t('Persuade','说服演讲'),bank:t('Story bank','故事库')
}
const formatButton=(key)=>`<button data-format="${key}" aria-pressed="${p.format===key}">${icon({toast:'mic',explain:'lightbulb',persuade:'speech',bank:'book-open-text'}[key])}<span>${buttonLabel[key]}</span></button>`
function earlyActions(){
 const hasText=!!content(d).trim()
 const scriptLink=action('script',hasText?t('View script','查看讲稿'):t('Paste a speech','粘贴讲稿'),'book-open','text-action')
 if(page>p.steps.length)return action('resume',t('Edit script','编辑讲稿'),'pencil','btn dark')+action('cards',t('Time sections','分段计时'),'timer','text-action')
 if(page>0)return action('resume',t('Keep writing','继续写作'),'pencil','btn dark')+scriptLink
 return action('opening',t('Write the opening','写开头'),'pencil','btn dark')+scriptLink
}
function targetField(){
 const times=[1,2,3,4,5,6,7,8,9,10,12,15,18,20]
 return `<label class="target-field">${t('Target time','目标时长')}<select id="target" ${p.format==='bank'?'disabled':''}>${(p.format==='bank'?[1]:times).map(n=>`<option value="${n}" ${n==d.target?'selected':''}>${secs(n)}</option>`).join('')}</select></label>`
}
const action=(key,title,svg,classes='btn small')=>`<button type="button" class="${classes}" data-action="${key}">${svg?icon(svg):''}${title}</button>`
const printBtn=()=>action('print',t('Print worksheet','打印练习单'),'printer','text-action')
const stepTitle=i=>i===0?t('Plan your speech','构思演讲'):i===p.steps.length+1?t('Your script','完整讲稿'):p.steps[i-1].title
const stepNumber=i=>i===0?icon('pencil'):i===p.steps.length+1?icon('book-open'):i
// The HTML parser consumes one newline immediately after a textarea tag.
// Supply that newline so leading blank lines and edit offsets stay intact.
const textareaText=text=>'\n'+esc(text)
const counter=s=>s.fields.filter(k=>d.lines[k.key]?.trim()).length+' / '+s.fields.length
function navigation(){
 return `<aside class="stepper"><div class="step-label"><strong>${t('Worksheet','练习单')}</strong><span id="count"></span></div>
 <div class="step-progress" aria-hidden="true"><div></div></div>
 <div class="step-list">${Array.from({length:p.steps.length+2},(_,i)=>`<button data-step="${i}" ${i===page?'aria-current="step"':''}><span class="step-icon">${stepNumber(i)}</span><span>${stepTitle(i)}</span><small>${i>0&&i<=p.steps.length?counter(p.steps[i-1]):''}</small></button>`).join('')}</div>
 <select id="jump" aria-label="${t('Jump to a section','跳转到指定段落')}">${Array.from({length:p.steps.length+2},(_,i)=>`<option value="${i}" ${page===i?'selected':''}>${i&&i<=p.steps.length?i+'. ':''}${jumpTitle(stepTitle(i))}</option>`).join('')}</select>
 <div class="step-meta"><span id="word-count"></span><span>${targetLabel} · ${time(targetSec())}</span></div>
 <div class="bottom-links">${action('save',t('Save draft','保存草稿'),'save','text-action')}${printBtn()}${action('download-plan',t('Save worksheet','保存练习单'),'download','text-action')}
 <a class="text-action" target="_blank" rel="noopener" href="?outline=${p.id}${zh?'&amp;lang=zh':''}" title="${t('Open or share a blank copy of this structure. Your work stays in this browser.','打开或分享此结构的空白练习单。你写的内容只留在此浏览器中。')}">${icon('arrow-up-right')} ${t('Blank worksheet link','空白练习单链接')}</a></div></aside>`
}
function prewrite(){
 return `<p class="eyebrow">${t('Get started','开始构思')}</p><h2 tabindex="-1">${p.name}</h2><p class="outline">${p.plan}</p>
 <p class="advice">${p.tip}</p>
 <h3>${t('Planning notes','构思笔记')}</h3>
 <p class="fine">${t('Optional. These stay off cue cards.','选填，不显示在提示卡上。')}</p>
 ${f.notes.map((n,i)=>`<label class="write-field">${n}<textarea rows="2" data-note="${i}" placeholder="${esc(f.hints[i])}">${textareaText(d.notes[i])}</textarea></label>`).join('')}`
}
function section(){
 const step=p.steps[page-1]
 return `<div class="row"><p class="eyebrow">${t('Part '+page+' of '+p.steps.length,'第 '+page+' 段，共 '+p.steps.length+' 段')}</p><span class="time-chip">${t('Aim for','目标')} ${time(Math.round(targetSec()*step.weight/100))}</span></div>
 <h2 tabindex="-1">${step.title}</h2><p class="advice">${step.coach}</p>
 <details class="example"><summary>${icon('lightbulb')} ${t('See an example','查看示例')} ${icon('chevron-down')}</summary>
 <p>${step.fields.map(k=>esc(k.example)).join(zh?'':' ')}</p></details>
 <p class="fine">${t('Write as you speak. Skip any question.','按你说话的习惯写，不合适的问题可以跳过。')}</p>
 ${step.fields.map(k=>`<div class="write-field"><label for="field-${k.key}">${k.label}</label><textarea rows="3" data-field="${k.key}" id="field-${k.key}" placeholder="${esc(k.example)}">${textareaText(d.lines[k.key])}</textarea></div>`).join('')}
 ${p.format!=='bank'?action('insert',t('Insert a saved story','插入已保存的故事'),'book-open-text','text-action insert-link'):''}`
}
function scriptPage(){
 return `<p class="eyebrow">${t('Read it aloud','大声读一遍')}</p><h2 tabindex="-1">${t('Your script','完整讲稿')}</h2>
 <p class="advice">${t('Leave a blank line between sections to time them separately.','段落之间空一行，排练时就能分段计时。')}</p>
 <div class="script-state" id="script-state"></div>
 <label class="sr" for="script-text">${t('Editable script','可编辑的讲稿')}</label>
 <textarea id="script-text" rows="7" placeholder="${t('Paste or type your speech here.','在这里粘贴或输入讲稿。')}">${textareaText(content(d))}</textarea>
 <div class="script-stats row"><strong id="spoken"></strong><span id="estimate-gap"></span>
 <div id="speed-controls"></div><div id="pace-toggle" hidden></div></div>
 <div class="buttons script-buttons">${action('cards',t('Time each section','分段计时排练'),'timer','btn dark')}${action('rehearse',t('Read all · ','通篇朗读 · ')+time(targetSec()),'play')}${action('download',t('Save text','保存文本'),'download')}${action('print-script',t('Print','打印'),'printer')}</div>
 <p class="fine" id="estimate-note"></p>
 ${p.format==='bank'?'<p class="tips">'+icon('lightbulb')+'<span>'+t('Practice a different final line for three topics. To reuse this story, open a longer speech and choose <b>Insert a saved story</b> under any writing section.','用三个不同的话题，各练一句结尾。想复用这个故事，打开一篇较长的演讲稿，在任意写作段落下选择<b>插入已保存的故事</b>。')+'</span></p>':''}`
}
function footer(){
 const end=page===p.steps.length+1,last=page===p.steps.length
 return `<div class="step-footer">${page?action('prev',t('Back','上一步'),'arrow-left','btn small plain'):'<span></span>'}${end?action('copy',t('Make a copy','创建副本'),'copy'):action('next',last?t('View script','查看讲稿'):page?t('Next section','下一段'):t('Start writing','开始写作'),'arrow-right','btn dark')}</div>`
}
const compact=window.matchMedia('(max-width:860px)')
function placeExports(){
 const links=$('.bottom-links',host)
 const destination=$(compact.matches?'#workbench':'.stepper',host)
 if(links&&destination&&links.parentNode!==destination)destination.append(links)
}
compact.addEventListener?.('change',placeExports)
function render(aim=false){
 p=planBy(d.plan);f=formats[p.format];fields=p.steps.flatMap(s=>s.fields)
 page=d.step=Math.min(Math.max(0,d.step||0),p.steps.length+1)
 host.innerHTML=`<div class="builder-lead row"><p class="lead">${t('Write or paste a speech. Time each section with cue cards.','写一篇讲稿，或直接粘贴，再用提示卡分段计时排练。')}</p>
 </div>
 <div class="formats" role="group" aria-label="${t('Speech type','演讲类型')}">${Object.keys(formats).map(formatButton).join('')}</div>
 <div class="draft-head">
 <label class="structure-field">${t('Structure','结构')}<select id="plan">${plans.filter(x=>x.format===p.format).map(q=>`<option value="${q.id}" ${p===q?'selected':''}>${q.name}</option>`).join('')}</select></label>
 <label>${p.format==='bank'?t('Story title','故事标题'):t('Speech title','演讲标题')}<input id="draft-title" type="text" maxlength="90" value="${esc(d.title)}" placeholder="${f.defaultTitle}"></label>
 ${targetField()}
 ${p.format==='bank'?`<label class="tag-field">${t('Topic tags','话题标签')}<input id="tags" type="text" maxlength="200" placeholder="${t('Courage, family, surprises','勇气、家人、惊喜')}" value="${esc(d.tags)}"></label>`:''}
 </div>
 <div class="early-actions">${earlyActions()}</div>
 <div class="builder-lead row draft-controls"><div class="buttons">${action('library',t('My drafts','我的草稿'),'book-open')}${action('new',t('New','新建'),'plus','btn small')}${action('save',t('Save','保存'),'save','btn small')}</div><div class="draft-saved row"><p class="fine" id="stored" role="status"></p></div></div>
 <div class="workbench" id="workbench">${navigation()}
 <section class="sheet" aria-labelledby="studio-section">${page===0?prewrite():page>p.steps.length?scriptPage():section()}${footer()}</section></div>
 <p class="fine privacy">${icon('save')} ${t('Changing the structure starts a new draft. Saved drafts update automatically in this browser. Anyone using it can open them.','切换结构会新建草稿。已保存的草稿会在本机浏览器中自动更新，共用浏览器的人也能看到。')}</p>`
 $('.sheet h2').id='studio-section'
 placeExports()
 update()
 if(aim)focusWorksheet()
}
function focusWorksheet(){
 $('.sheet h2').focus({preventScroll:true})
 $(compact.matches?'#jump':'#workbench').scrollIntoView({block:'start',behavior:'instant'})
}

function update(){
 // Once writing starts, refreshing should reopen the saved work.
 if(requested&&location.search){
  const url=new URL(location.href)
  if(url.searchParams.has('outline')){
   if(d.updated)url.searchParams.delete('outline')
   else url.searchParams.set('outline',d.plan)
   if(url.href!==location.href)window.history.replaceState(window.history.state,'',url)
  }
 }
 const filled=fields.filter(k=>d.lines[k.key]?.trim()).length
 const independent=!!$('#script-text')&&d.script!==null&&!filled
 $('#count').textContent=independent?t('Script only','仅讲稿'):filled+' / '+fields.length+t(' lines',' 项')
 $('.step-progress').hidden=independent
 $('.step-progress div').style.width=100*filled/fields.length+'%'
 if(page>0&&page<=p.steps.length)$('[data-step="'+page+'"] small').textContent=counter(p.steps[page-1])
 if(rehearsal.id&&rehearsal.id!==d.id){rehearsal={};$('.revise-section',host)?.remove()}
 const available=!!content(d).trim()
 if(!available){rehearsal={};$('.revise-section',host)?.remove()}
 const estimate=projection()
 $('#word-count').textContent=estimate.label
 const stored=$('#stored'),label=db.status(d)
 if(stored.textContent!==label)stored.textContent=label
 stored.classList.toggle('warning',db.isPending(d.id)||db.isStale(d))
 stored.classList.toggle('blank',!d.updated)
 for(const b of $$('[data-action=save]',host))b.disabled=!db.isPending(d.id)
 const marker=$('.revise-section',host)
 if(marker){
  const current=rehearsal.items?.find(x=>x.key===rehearsal.editKey)
  if(!current)marker.remove()
  else if(current.last!=null)$('span',marker).innerHTML=lastTake(current)
 }
 for(const b of $$('[data-action=cards],[data-action=retest]',host))b.disabled=!available
 const scriptLink=$('[data-action=script]',host)
 if(scriptLink)scriptLink.lastChild.textContent=content(d).trim()?t('View script','查看讲稿'):t('Paste a speech','粘贴讲稿')
 const reading=$('[data-action=rehearse]',host)
 if(reading)reading.lastChild.textContent=t('Read all · ','通篇朗读 · ')+time(targetSec())
 if($('#draft-title').value!==d.title)$('#draft-title').value=d.title
 if($('#script-text')){
  $('#spoken').textContent=estimate.label;speedControls()
  const gap=targetSec()-estimate.seconds,chip=$('#estimate-gap')
  chip.hidden=!available
  chip.classList.toggle('over',gap<0)
  chip.textContent=gap===0?t('On target','预计刚好'):gap<0?t(time(-gap)+' over target','预计超时 '+time(-gap)):t(time(gap)+' to spare','预计剩余 '+time(gap))
  $('#speed-controls').hidden=estimate.timed
  const toggle=$('#pace-toggle')
  toggle.hidden=!estimate.canUse
  if(toggle.dataset.timed!==String(estimate.timed)){
   toggle.dataset.timed=String(estimate.timed)
   toggle.innerHTML=(estimate.timed?`<span>${t('Last run’s pace','按上次语速')}</span>`:'')+
    action('pace',estimate.timed?t('Use reading speed','按设定语速'):t('Use last run’s pace','按上次语速'),'refresh-cw','text-action')
  }
  $('#estimate-note').textContent=estimate.timed?t('Estimate from your last full reading and tap times. Time the new version to check.','按上一次全文朗读的手动计时估算。修改后请再计时确认。'):t('Estimates use your reading speed. Try a timed run with pauses.','按所选语速估算。计时练一遍，记得留出停顿。')
  const stale=isOld(d),custom=d.script!==null
  $('#script-state').classList.toggle('changed',stale)
  const state=stale?t('Your worksheet has newer lines. Your edited script is still here.','练习单有新内容，这里仍保留你编辑过的讲稿。'):custom?t('Editing here leaves the worksheet unchanged.','修改讲稿不会改动练习单。'):t('The script follows your worksheet until you edit it here.','直接编辑讲稿前，讲稿会随练习单同步更新。')
  if($('#script-state').dataset.state!==state){
   $('#script-state').dataset.state=state
   $('#script-state').innerHTML=`<span>${state}</span>${custom&&assemble(d)?action('rebuild',t('Rebuild as a new copy','按练习单重新生成一份副本'),'refresh-cw','text-action'):''}`
  }
  for(const name of ['download','print-script','rehearse'])$('[data-action="'+name+'"]').disabled=!content(d).trim()
 }
}
function commit(){db.save(d);update()}
function go(step){if(step>page)say(step>p.steps.length?'success':'tap');d.step=step;if(!db.isStale(d))db.save(d);render(true)}
function openDraft(draft,scroll=true){
 rehearsal={}
 d=db.select(draft)
 render()
 if(scroll)$('.formats').scrollIntoView({block:'start',behavior:'instant'})
}
function storeText(event){
 const t=event.target
 if(t.id==='draft-title')d.title=t.value
 else if(t.id==='tags')d.tags=t.value
 else if(t.id==='script-text'){
   if(d.script===null)d.base=assemble(d)
   d.script=t.value
   if(d.script===assemble(d)){d.script=null;d.base=''}
 }
 else if(t.hasAttribute('data-field'))d.lines[t.dataset.field]=t.value
 else if(t.hasAttribute('data-note'))d.notes[t.dataset.note]=t.value
 else return
 commit()
}
host.addEventListener('input',storeText)
host.addEventListener('change',event=>{
 const t=event.target
 if(t.id==='plan')openDraft(blank(planBy(t.value)),false)
 if(t.id==='target'){d.target=Number(t.value);db.save(d);$('.step-meta span:last-child').textContent=targetLabel+' · '+time(targetSec());if($('.time-chip'))$('.time-chip').textContent=targetLabel+' '+time(Math.round(targetSec()*p.steps[page-1].weight/100));update()}
 if(t.dataset.rate){rates[t.dataset.rate]=Number(t.value);update()}
 if(t.id==='jump')go(Number(t.value))
})
function showLibrary(insert=false){
 const dialog=document.createElement('dialog')
 dialog.className='library-dialog';dialog.setAttribute('aria-labelledby','library-title')
 let items=db.getAll()
 const candidates=p.steps[page-1]?.fields||[]
 const initial=candidates.find(k=>!d.lines[k.key]?.trim())?.key||candidates.at(-1)?.key
 dialog.innerHTML=`<div class="row library-head"><h2 id="library-title">${insert?t('Insert a story','插入故事'):t('My drafts','我的草稿')}</h2><button aria-label="${t('Close drafts','关闭草稿列表')}" class="square">${icon('x')}</button></div>
 <div class="library-tools"><label><span class="sr">${t('Search drafts','搜索草稿')}</span><input type="search" placeholder="${t('Search titles, topics or words','搜索标题、话题或正文')}" id="find-draft"></label>
 ${insert?`<label>${t('Append to','追加到以下问题的回答末尾')}<select id="insert-in">${candidates.map(k=>`<option value="${k.key}" ${k.key===initial?'selected':''}>${k.label}</option>`).join('')}</select></label>`:`<label><span class="sr">${t('Filter by speech type','按演讲类型筛选')}</span><select id="filter-drafts"><option value="">${t('All types','全部类型')}</option>${Object.keys(formats).map(k=>`<option value="${k}" ${p.format==='bank'&&k==='bank'?'selected':''}>${formatName(k)}</option>`).join('')}</select></label>`}
 </div><p id="result-count" role="status"></p><div class="library-items"></div><div class="delete-check" hidden></div>`
 document.body.append(dialog)
 const get=q=>$(q,dialog),list=get('.library-items'),check=get('.delete-check'),search=get('#find-draft')
 function close(){dialog.close()}
 function show(){
  const format=insert?'bank':get('#filter-drafts').value
  const shown=findIn(items,search.value,format).filter(x=>!insert||content(x).trim())
  get('#result-count').textContent=t(shown.length+' '+(shown.length===1?'draft':'drafts')+' in this view','共 '+shown.length+' 份草稿')
  list.innerHTML=shown.map((x,i)=>{
    const plan=planBy(x.plan)
    return `<article class="saved-item"><p class="eyebrow">${formatName(plan.format)} · ${plan.name}</p><h3>${esc(nameOf(x))}</h3>
    ${x.tags?`<p class="saved-tags">${esc(x.tags)}</p>`:''}
    <p class="excerpt">${esc(content(x).slice(0,195))}${content(x).length>195?'…':''}</p>
    <small>${db.isPending(x.id)?t('This tab only · ','仅本页 · '):''}${measure(content(x)).label} · ${new Date(x.updated).toLocaleString(zh?'zh-CN':'en',{dateStyle:'medium',timeStyle:'short'})}</small>
    <div class="buttons"><button class="btn small dark" data-open="${i}">${insert?t('Insert story','插入故事'):t('Open','打开')}</button>
    ${insert?'':`<button class="text-action" data-remove="${i}">${icon('trash-2')} ${t('Delete','删除')}</button>`}</div></article>`
  }).join('')||`<div class="library-empty"><h3>${search.value?t('No matches','没有找到匹配的草稿'):insert?t('Your story bank is empty','故事库里还没有可插入的故事'):t('No drafts here yet','这里还没有草稿')}</h3><p>${search.value?t('Try a shorter search.','试试更短的关键词。'):insert?t('Write a short story in Story bank. It will appear here once you’ve added spoken lines.','在故事库里写一个短故事。写下正文后，故事就会出现在这里。'):t('Choose a structure and start writing. Your drafts will appear here.','选好结构，开始写作。你的草稿会出现在这里。')}</p>${!search.value&&(insert||format==='bank')?action('story',t('Start a story','新建故事'),'plus'):''}</div>`
  list.onclick=e=>{
   const btn=e.target.closest('button')
   if(!btn)return
   if(btn.dataset.action==='story'){close();openDraft(blank(firstFor('bank')));return}
   if(btn.hasAttribute('data-open')){
    const x=shown[Number(btn.dataset.open)]
    if(!insert){close();openDraft(x);return}
    const k=get('#insert-in').value,field=$('#field-'+k)
    field.value=[field.value.trimEnd(),content(x).trim()].filter(Boolean).join('\n\n')
    close();field.focus();field.dispatchEvent(new Event('input',{bubbles:true}));say('success')
    return
   }
   if(btn.hasAttribute('data-remove')){
    const x=shown[Number(btn.dataset.remove)]
    list.hidden=true;get('.library-tools').hidden=true;check.hidden=false
    check.innerHTML=`<h3>${t('Delete “','要删除“')}${esc(nameOf(x))}${t('”?','”吗？')}</h3><p>${t('This removes the draft from this browser. You can’t undo it.','此操作将从当前浏览器中删除这份草稿，且无法撤销。')}</p><div class="buttons">${action('cancel',t('Keep draft','保留草稿'),'arrow-left','btn small dark')}${action('confirm',t('Delete draft','删除草稿'),'trash-2')}</div><p role="status"></p>`
    const back=()=>{items=db.getAll();check.hidden=true;list.hidden=false;get('.library-tools').hidden=false;show();search.focus()}
    get('[data-action=cancel]').onclick=back;get('[data-action=cancel]').focus()
    get('[data-action=confirm]').onclick=()=>{
     const result=db.remove(x.id,x)
     if(result==='changed'){
      get('[data-action=confirm]').disabled=true
      get('[data-action=cancel]').focus()
      get('.delete-check [role=status]').textContent=t('This draft changed elsewhere. Nothing was deleted. Go back to review it.','这份草稿已在别处更新，未删除。请返回查看。')
      return
     }
     if(!result){get('.delete-check [role=status]').textContent=t('Could not delete this draft. Check browser storage.','无法删除这份草稿。请检查浏览器存储设置。');return}
     if(x.id===d.id){rehearsal={};d=blank(p);render()}
     back()
    }
   }
  }
 }
 dialog.onclose=()=>dialog.remove();get('.square').onclick=close
 search.oninput=show
 if(!insert)get('#filter-drafts').onchange=show
 show();dialog.showModal();(window.matchMedia('(pointer: coarse)').matches?get('.square'):search).focus({preventScroll:true})
}

function worksheet(){
 let rows=[nameOf(d),f.name+' · '+p.name+' · '+time(targetSec()),p.plan,p.tip]
 if(d.tags)rows.push(t('Topics — ','话题 — ')+d.tags)
 rows.push('',t('PLANNING NOTES','构思笔记'))
 f.notes.forEach((n,i)=>rows.push(n,d.notes[i]||'________________________',''))
 p.steps.forEach((s,i)=>{
  rows.push((i+1)+'. '+s.title+' · '+time(Math.round(targetSec()*s.weight/100)),s.coach,'')
  s.fields.forEach(k=>rows.push(k.label,d.lines[k.key]||'________________________',''))
 })
 if(content(d))rows.push(t('SCRIPT','完整讲稿'),content(d))
 return rows.join('\n')
}
function saveText(scriptOnly){
 const body=scriptOnly?nameOf(d)+'\n\n'+content(d):worksheet()
 const blob=new Blob(['\uFEFF',body],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob)
 const anchor=document.createElement('a')
 anchor.href=url;anchor.download=(nameOf(d).replace(/[^\p{L}\p{M}\p{N} ._-]/gu,'').trim()||t('Speech','演讲'))+(scriptOnly?t(' - script',' - 讲稿'):t(' - worksheet',' - 练习单'))+'.txt'
 document.body.append(anchor);anchor.click();anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
function printView(scriptOnly){
 $('#print-view')?.remove()
 const out=document.createElement('article')
 out.id='print-view'
 const answer=(label,text)=>`<div class="print-field"><b>${esc(label)}</b>${text?.trim()?' <p>'+esc(text)+'</p>':'<div class="blank-lines"></div>'}</div>`
 out.innerHTML=`<p>Speak Too Much · ${formatName(p.format)} · ${time(targetSec())}</p><h1>${esc(nameOf(d))}</h1>${d.tags?'<p>'+esc(d.tags)+'</p>':''}`+
 (scriptOnly?`<div class="print-script">${esc(content(d))}</div>`:
 `<h2>${p.name}</h2><p>${p.plan}</p><p>${p.tip}</p><h3>${t('Planning notes','构思笔记')}</h3>${f.notes.map((n,i)=>answer(n,d.notes[i])).join('')}
 ${p.steps.map((s,i)=>`<section><h3>${i+1}. ${s.title} · ${time(Math.round(targetSec()*s.weight/100))}</h3><p>${s.coach}</p>${s.fields.map(k=>answer(k.label,d.lines[k.key])).join('')}</section>`).join('')}`)
 document.body.append(out)
 window.addEventListener('afterprint',()=>out.remove(),{once:true})
 window.print()
}
function rehearse(){
 const script=content(d)
 if(!script.trim())return
 runRound({title:t('Rehearsal','计时排练'),seconds:targetSec(),theme:'rehearsal',again:rehearse,
   setup(stage){
    stage.innerHTML=`<article class="reading"><p class="eyebrow">${esc(nameOf(d))} · ${t('Scroll as you speak','边讲边滚动查看讲稿')}</p><div>${esc(script)}</div></article>`
    stage.tabIndex=0;stage.focus({preventScroll:true});stage.scrollTop=0
   },
   finish:()=>`<p>${p.format==='bank'?t('Could you finish the story and connect it to the question in one minute?','你能在一分钟内讲完故事，并扣回题目吗？'):t('Was there a moment you rushed? Try cutting a sentence before it so you can pause.','有没有哪一处讲得太急？试着删掉前面的一句话，给自己留点停顿的时间。')}</p>`})
}
function lastTake(item){
 const elapsed=item.last<1000?t('<1 s','不到 1 秒'):time(Math.floor(item.last/1000))
 return `<b>${esc(item.title)}</b>${t('Last take','上次用时')} ${esc(elapsed)} / ${time(item.lastGoal)}`
}
function editSection(item){
 const section=item.step||p.steps.length+1
 if(page!==section)go(section)
 $('.revise-section',host)?.remove()
 const field=item.step?$$('[data-field]',host).find(el=>el.value.trim()):$('#script-text')
 if(!field)return
 const start=item.step?0:content(d).slice(0,item.start).replace(/\r\n?/g,'\n').length
 const bar=document.createElement('div')
 bar.className='revise-section'
 bar.innerHTML=`<span>${lastTake(item)}</span>${action('retest',t('Retest','再试'),'timer','btn small')}`
 const hostRow=item.step?field.closest('.write-field'):field
 hostRow.before(bar)
 field.focus({preventScroll:true})
 // Leave a caret rather than a selection. The next keystroke must not
 // silently replace a whole paragraph of an autosaved talk.
 field.setSelectionRange(start,start)
 // Keep the start of the selected paragraph visible even in a long talk.
 if(start){
  const mirror=document.createElement('div'),style=getComputedStyle(field)
  for(const key of ['font','fontSize','fontFamily','fontWeight','lineHeight','letterSpacing','whiteSpace','wordBreak','overflowWrap','padding','tabSize'])mirror.style[key]=style[key]
  Object.assign(mirror.style,{position:'fixed',visibility:'hidden',boxSizing:'border-box',width:field.clientWidth+'px',inset:'0 auto auto 0',maxHeight:'none'})
  mirror.textContent=field.value.slice(0,start)
  const mark=document.createElement('span')
  mark.textContent='X'
  mirror.append(mark)
  document.body.append(mirror)
  field.scrollTop=Math.max(0,mark.offsetTop-parseFloat(style.paddingTop))
  mirror.remove()
 }else field.scrollTop=0
 bar.scrollIntoView({block:'start',behavior:'instant'})
}
const startSections=(revisit=false)=>openSections({draft:d,plan:p,rates,seconds:targetSec(),say,practice:rehearsal,edit:editSection,refresh:update,revisit})
const handlers={
 script:()=>go(p.steps.length+1),
 cards:()=>startSections(),retest:()=>startSections(true),
 pace:()=>{rehearsal.manual=!rehearsal.manual;update();$('[data-action=pace]',host)?.focus({preventScroll:true})},
 save:()=>{if(db.save(d,true))say('success');update()},
 next:()=>go(page+1),prev:()=>go(page-1),resume:focusWorksheet,opening:()=>go(1),
 library:()=>showLibrary(),insert:()=>showLibrary(true),
 new:()=>{openDraft(blank(p));$('#draft-title').focus({preventScroll:true})},
 copy:()=>openDraft(freshCopy(d)),
 rebuild:()=>openDraft({...freshCopy(d),script:null,base:''}),
 print:()=>printView(false),'print-script':()=>printView(true),
 'download-plan':()=>saveText(false),download:()=>saveText(true),rehearse
}
host.addEventListener('click',event=>{
 const b=event.target.closest('button')
 if(!b)return
 if(b.dataset.format&&b.dataset.format!==p.format){
  const format=b.dataset.format
  openDraft(db.getAll().find(x=>planBy(x.plan).format===format)||blank(firstFor(format)),false)
 }
 if(b.hasAttribute('data-step'))go(Number(b.dataset.step))
 handlers[b.dataset.action]?.()
})
window.addEventListener('beforeunload',e=>{if(db.needsBackup()){e.preventDefault();e.returnValue=true}})
render()
