import {$,$$,icon,esc,time} from '../assets/base.js'
import {runRound} from '../assets/round.js'
import {formats,plans,planBy,firstFor,assemble,wordsIn} from './plans.js'
import {blank,content,nameOf,isOld,freshCopy,findIn,newLibrary} from './drafts.js'
const host=$('#app'),db=newLibrary()
// A class link contains an outline identifier only. Never fill a shared
// worksheet with the last student's work or send draft details in a URL.
const requested=planBy(new URL(location.href).searchParams.get('outline'))
let d=requested?blank(requested):db.current()||blank(firstFor('toast')),p,f,page,fields,rate=130
const targetSec=()=>Math.round(Number(d.target)*60)
const stat=(text=content(d))=>{
 const count=wordsIn(text)
 return `${count} word${count===1?'':'s'} · about ${time(Math.round(60*count/rate))}`
}
const formatName=key=>formats[key].name
const labelOf=s=>s.replace(/\.$/,'')
const formatButton=(key)=>`<button data-format="${key}" aria-pressed="${p.format===key}">${formatName(key)}</button>`
const action=(key,title,svg,classes='btn small')=>`<button type="button" class="${classes}" data-action="${key}">${svg?icon(svg):''}${title}</button>`
const printBtn=()=>action('print','Print worksheet','printer','text-action')
const stepTitle=i=>i===0?'Plan your speech':i===p.steps.length+1?'Your script':p.steps[i-1].title
const stepNumber=i=>i===0?icon('pencil'):i===p.steps.length+1?icon('book-open'):i
const value=(key)=>esc(d.lines[key]||'')
const counter=s=>s.fields.filter(k=>d.lines[k.key]?.trim()).length+' / '+s.fields.length
function navigation(){
 return `<aside class="stepper"><div class="step-label"><strong>Worksheet</strong><span id="count"></span></div>
 <div class="step-progress"><div></div></div>
 <div class="step-list">${Array.from({length:p.steps.length+2},(_,i)=>`<button data-step="${i}" ${i===page?'aria-current="step"':''}><span class="step-icon">${stepNumber(i)}</span><span>${stepTitle(i)}</span><small>${i>0&&i<=p.steps.length?counter(p.steps[i-1]):''}</small></button>`).join('')}</div>
 <select id="jump" aria-label="Jump to a section">${Array.from({length:p.steps.length+2},(_,i)=>`<option value="${i}" ${page===i?'selected':''}>${i&&i<=p.steps.length?i+'. ':''}${stepTitle(i)}</option>`).join('')}</select>
 <div class="step-meta"><span id="word-count"></span><span>Target · ${time(targetSec())}</span></div>
 <div class="bottom-links">${printBtn()}${action('download-plan','Save worksheet','download','text-action')}
 <a class="text-action" target="_blank" rel="noopener" href="?outline=${p.id}" title="Open or share a blank copy of this structure. Your work stays in this browser.">${icon('arrow-up-right')} Blank worksheet link</a></div></aside>`
}
function prewrite(){
 const bank=p.format==='bank'
 const times=bank?[1]:[1,2,3,4,5,6,7,8,9,10,12,15,18,20]
 return `<p class="eyebrow">Get started</p><h2 tabindex="-1">${p.name}</h2><p class="outline">${p.plan}</p>
 <p class="advice">${p.tip}</p>
 <div class="set-time group"><label for="target">Target length</label>${bank?'<b>1 minute</b>':`<select id="target">${times.map(n=>`<option value="${n}" ${n==d.target?'selected':''}>${n} minute${n===1?'':'s'}</option>`).join('')}</select>`}</div>
 <h3>Planning notes</h3>
 <p class="fine">These are just for you. Only the lines you write in the next steps go into your script.</p>
 ${f.notes.map((n,i)=>`<label class="write-field">${n}<textarea rows="2" data-note="${i}" placeholder="${esc(f.hints[i])}">${esc(d.notes[i])}</textarea></label>`).join('')}`
}
function section(){
 const step=p.steps[page-1]
 return `<div class="row"><p class="eyebrow">Part ${page} of ${p.steps.length}</p><span class="time-chip">Aim for ${time(Math.round(targetSec()*step.weight/100))}</span></div>
 <h2 tabindex="-1">${step.title}</h2><p class="advice">${step.coach}</p>
 <details class="example"><summary>${icon('lightbulb')} See an example ${icon('chevron-down')}</summary>
 <p>${step.fields.map(k=>esc(k.example)).join(' ')}</p></details>
 <p class="fine">Write what you’ll say out loud. Use as many sentences as you need. Skip any question that doesn’t fit.</p>
 ${step.fields.map(k=>`<div class="write-field"><label for="field-${k.key}">${k.label}</label><textarea rows="3" data-field="${k.key}" id="field-${k.key}" placeholder="${esc(k.example)}">${value(k.key)}</textarea></div>`).join('')}
 ${p.format!=='bank'?action('insert','Insert a saved story','book-open-text','text-action insert-link'):''}`
}
function scriptPage(){
 return `<p class="eyebrow">Read it aloud</p><h2 tabindex="-1">Your script</h2>
 <p class="advice">This draft brings your answers together in order. Add transitions, shorten long sentences and listen for a natural ending.</p>
 <div class="script-state" id="script-state"></div>
 <label class="sr" for="script-text">Editable script</label>
 <textarea id="script-text" rows="13" placeholder="Your spoken lines will appear here. You can also type a script here.">${esc(content(d))}</textarea>
 <div class="script-stats row"><strong id="spoken"></strong>
 <label>Reading speed<select id="rate">${[90,100,110,120,130,140,150,160,170,180].map(v=>`<option value="${v}" ${rate===v?'selected':''}>${v} wpm</option>`).join('')}</select></label></div>
 <div class="buttons script-buttons">${action('rehearse','Rehearse · '+time(targetSec()),'play','btn dark')}${action('download','Save text','download')}${action('print-script','Print','printer')}</div>
 <p class="fine">Estimated speaking time uses words per minute. Pauses and gestures add time.</p>
 ${p.format==='bank'?'<p class="tips">'+icon('lightbulb')+'<span>Practice a different final line for three topics. To reuse this story, open a longer speech and choose <b>Insert a saved story</b> under any writing section.</span></p>':''}`
}
function footer(){
 const end=page===p.steps.length+1,last=page===p.steps.length
 return `<div class="step-footer">${page?action('prev','Back','arrow-left','btn small plain'):'<span></span>'}${end?action('copy','Make a copy','copy'):action('next',last?'View script':page?'Next section':'Start writing','arrow-right','btn dark')}</div>`
}
function render(aim=false){
 p=planBy(d.plan);f=formats[p.format];fields=p.steps.flatMap(s=>s.fields)
 page=d.step=Math.min(Math.max(0,d.step||0),p.steps.length+1)
 host.innerHTML=`<div class="builder-lead row"><p class="lead">Build your speech one section at a time. Save short stories to reuse in an impromptu answer.</p>
 <div class="buttons">${action('library','My drafts','book-open')}${action('new','New','plus','btn small dark')}</div></div>
 <div class="formats" role="group" aria-label="Speech type">${Object.keys(formats).map(formatButton).join('')}</div>
 <div class="draft-head">
 <label>${p.format==='bank'?'Story':'Speech'} title<input id="draft-title" type="text" maxlength="90" value="${esc(d.title)}" placeholder="${f.defaultTitle}"></label>
 <label>Structure<select id="plan">${plans.filter(x=>x.format===p.format).map(q=>`<option value="${q.id}" ${p===q?'selected':''}>${q.name}</option>`).join('')}</select></label>
 ${p.format==='bank'?`<label>Topic tags<input id="tags" type="text" maxlength="200" placeholder="Courage, family, surprises" value="${esc(d.tags)}"></label>`:''}
 </div>
 <div class="draft-saved row"><p class="fine" id="stored"></p><p class="fine">Changing the structure starts a new draft.</p></div>
 <div class="workbench" id="workbench">${navigation()}
 <section class="sheet">${page===0?prewrite():page>p.steps.length?scriptPage():section()}${footer()}</section></div>
 <p class="fine privacy">${icon('save')} Drafts stay in this browser on this device. Anyone who uses it may see them. Download a copy before clearing browser data or leaving a private window.</p>`
 update()
 if(aim){
   $('.sheet h2').focus({preventScroll:true})
   $('#workbench').scrollIntoView({block:'start',behavior:'instant'})
 }
}

function update(){
 // Once writing starts, refreshing should reopen the saved work.
 if(requested&&location.search){
  const url=new URL(location.href)
  if(url.searchParams.has('outline')){
   if(d.updated)url.searchParams.delete('outline')
   else url.searchParams.set('outline',d.plan)
   if(url.href!==location.href)window.history.replaceState(null,'',url)
  }
 }
 const filled=fields.filter(k=>d.lines[k.key]?.trim()).length
 $('#count').textContent=filled+' / '+fields.length+' lines'
 $('.step-progress div').style.width=100*filled/fields.length+'%'
 if(page>0&&page<=p.steps.length)$('[data-step="'+page+'"] small').textContent=counter(p.steps[page-1])
 $('#word-count').textContent=stat()
 $('#stored').textContent=db.status(d);$('#stored').classList.toggle('warning',db.needsBackup())
 if($('#draft-title').value!==d.title)$('#draft-title').value=d.title
 if($('#script-text')){
  $('#spoken').textContent=stat()
  const stale=isOld(d),custom=d.script!==null
  $('#script-state').classList.toggle('changed',stale)
  const state=stale?'Your worksheet has newer lines. Your edited script is still here.':custom?'Your script edits are saved separately from the worksheet.':'The script follows your worksheet until you edit it here.'
  if($('#script-state').dataset.state!==state){
   $('#script-state').dataset.state=state
   $('#script-state').innerHTML=`<span>${state}</span>${custom&&assemble(d)?action('rebuild','Rebuild as a new copy','refresh-cw','text-action'):''}`
  }
  for(const name of ['download','print-script','rehearse'])$('[data-action="'+name+'"]').disabled=!content(d).trim()
 }
}
function commit(){db.save(d);update()}
function go(step){d.step=step;db.save(d);render(true)}
function openDraft(draft,scroll=true){
 d=draft
 if(d.updated)db.save(d)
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
 if(t.id==='target'){d.target=Number(t.value);db.save(d);$('.step-meta span:last-child').textContent='Target · '+time(targetSec());update()}
 if(t.id==='rate'){rate=Number(t.value);update()}
 if(t.id==='jump')go(Number(t.value))
})
function showLibrary(insert=false){
 const dialog=document.createElement('dialog')
 dialog.className='library-dialog';dialog.setAttribute('aria-labelledby','library-title')
 const items=db.getAll(),candidates=p.steps[page-1]?.fields||[]
 const initial=candidates.find(k=>!d.lines[k.key]?.trim())?.key||candidates.at(-1)?.key
 dialog.innerHTML=`<div class="row library-head"><h2 id="library-title">${insert?'Insert a story':'My drafts'}</h2><button aria-label="Close drafts" class="square">${icon('x')}</button></div>
 <div class="library-tools"><label><span class="sr">Search drafts</span><input type="search" placeholder="Search titles, topics or words" id="find-draft"></label>
 ${insert?`<label>Append to<select id="insert-in">${candidates.map(k=>`<option value="${k.key}" ${k.key===initial?'selected':''}>${k.label}</option>`).join('')}</select></label>`:`<label><span class="sr">Filter by speech type</span><select id="filter-drafts"><option value="">All types</option>${Object.keys(formats).map(k=>`<option value="${k}" ${p.format==='bank'&&k==='bank'?'selected':''}>${formatName(k)}</option>`).join('')}</select></label>`}
 </div><p id="result-count" role="status"></p><div class="library-items"></div><div class="delete-check" hidden></div>`
 document.body.append(dialog)
 const get=q=>$(q,dialog),list=get('.library-items'),check=get('.delete-check'),search=get('#find-draft')
 function close(){dialog.close()}
 function show(){
  const format=insert?'bank':get('#filter-drafts').value
  const shown=findIn(items,search.value,format).filter(x=>!insert||content(x).trim())
  get('#result-count').textContent=shown.length+' '+(shown.length===1?'draft':'drafts')+' in this view'
  list.innerHTML=shown.map((x,i)=>{
    const plan=planBy(x.plan)
    return `<article class="saved-item"><p class="eyebrow">${formatName(plan.format)} · ${plan.name}</p><h3>${esc(nameOf(x))}</h3>
    ${x.tags?`<p class="saved-tags">${esc(x.tags)}</p>`:''}
    <p class="excerpt">${esc(content(x).slice(0,195))}${content(x).length>195?'…':''}</p>
    <small>${wordsIn(content(x))} words · ${new Date(x.updated).toLocaleString('en',{dateStyle:'medium',timeStyle:'short'})}</small>
    <div class="buttons"><button class="btn small dark" data-open="${i}">${insert?'Insert story':'Open'}</button>
    ${insert?'':`<button class="text-action" data-remove="${i}">${icon('trash-2')} Delete</button>`}</div></article>`
  }).join('')||`<div class="library-empty"><h3>${search.value?'No matches':insert?'Your story bank is empty':'No drafts here yet'}</h3><p>${search.value?'Try a shorter search.':insert?'Write a short story in Story bank. It will appear here once you’ve added spoken lines.':'Choose a structure and start writing. Your drafts will appear here.'}</p>${!search.value&&(insert||format==='bank')?action('story','Start a story','plus'):''}</div>`
  list.onclick=e=>{
   const btn=e.target.closest('button')
   if(!btn)return
   if(btn.dataset.action==='story'){close();openDraft(blank(firstFor('bank')));return}
   if(btn.hasAttribute('data-open')){
    const x=shown[Number(btn.dataset.open)]
    if(!insert){close();openDraft(x);return}
    const k=get('#insert-in').value,field=$('#field-'+k)
    field.value=[field.value.trimEnd(),content(x).trim()].filter(Boolean).join('\n\n')
    close();field.focus();field.dispatchEvent(new Event('input',{bubbles:true}))
    return
   }
   if(btn.hasAttribute('data-remove')){
    const x=shown[Number(btn.dataset.remove)]
    list.hidden=true;get('.library-tools').hidden=true;check.hidden=false
    check.innerHTML=`<h3>Delete “${esc(nameOf(x))}”?</h3><p>This removes the draft from this browser. You can’t undo it.</p><div class="buttons">${action('cancel','Keep draft','arrow-left','btn small dark')}${action('confirm','Delete draft','trash-2')}</div><p role="status"></p>`
    const back=()=>{check.hidden=true;list.hidden=false;get('.library-tools').hidden=false;show();search.focus()}
    get('[data-action=cancel]').onclick=back;get('[data-action=cancel]').focus()
    get('[data-action=confirm]').onclick=()=>{
     if(!db.remove(x.id)){get('.delete-check [role=status]').textContent='Could not delete this draft. Check browser storage.';return}
     items.splice(items.indexOf(x),1)
     if(x.id===d.id){d=blank(p);render()}
     back()
    }
   }
  }
 }
 dialog.onclose=()=>dialog.remove();get('.square').onclick=close
 search.oninput=show
 if(!insert)get('#filter-drafts').onchange=show
 show();dialog.showModal();search.focus()
}

function worksheet(){
 let rows=[nameOf(d),f.name+' · '+p.name+' · '+time(targetSec()),p.plan,p.tip]
 if(d.tags)rows.push('Topics — '+d.tags)
 rows.push('','PLANNING NOTES')
 f.notes.forEach((n,i)=>rows.push(n,d.notes[i]||'________________________',''))
 p.steps.forEach((s,i)=>{
  rows.push((i+1)+'. '+s.title+' · '+time(Math.round(targetSec()*s.weight/100)),s.coach,'')
  s.fields.forEach(k=>rows.push(k.label,d.lines[k.key]||'________________________',''))
 })
 if(content(d))rows.push('SCRIPT',content(d))
 return rows.join('\n')
}
function saveText(scriptOnly){
 const body=scriptOnly?nameOf(d)+'\n\n'+content(d):worksheet()
 const blob=new Blob(['\uFEFF',body],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob)
 const anchor=document.createElement('a')
 anchor.href=url;anchor.download=(nameOf(d).replace(/[^\p{L}\p{M}\p{N} ._-]/gu,'').trim()||'Speech')+(scriptOnly?' - script':' - worksheet')+'.txt'
 document.body.append(anchor);anchor.click();anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
function printView(scriptOnly){
 $('#print-view')?.remove()
 const out=document.createElement('article')
 out.id='print-view'
 const answer=(label,text)=>`<div class="print-field"><b>${esc(label)}</b>${text?.trim()?' <p>'+esc(text)+'</p>':'<div class="blank-lines"></div>'}</div>`
 out.innerHTML=`<p>Speak Too Much · ${formatName(p.format)} · ${time(targetSec())}</p><h1>${esc(nameOf(d))}</h1>${d.tags?'<p>'+esc(d.tags)+'</p>':''}`+
 (scriptOnly?`<div class="print-script">${esc(content(d))}</div>`:
 `<h2>${p.name}</h2><p>${p.plan}</p><p>${p.tip}</p><h3>Planning notes</h3>${f.notes.map((n,i)=>answer(n,d.notes[i])).join('')}
 ${p.steps.map((s,i)=>`<section><h3>${i+1}. ${s.title} · ${time(Math.round(targetSec()*s.weight/100))}</h3><p>${s.coach}</p>${s.fields.map(k=>answer(k.label,d.lines[k.key])).join('')}</section>`).join('')}`)
 document.body.append(out)
 window.addEventListener('afterprint',()=>out.remove(),{once:true})
 window.print()
}
function rehearse(){
 const script=content(d)
 if(!script.trim())return
 runRound({title:'Rehearsal',seconds:targetSec(),theme:'rehearsal',again:rehearse,
   setup(stage){
    stage.innerHTML=`<article class="reading"><p class="eyebrow">${esc(nameOf(d))} · Scroll as you speak</p><div>${esc(script)}</div></article>`
    stage.tabIndex=0;stage.focus({preventScroll:true});stage.scrollTop=0
   },
   finish:()=>`<p>${p.format==='bank'?'Could you finish the story and connect it to the question in one minute?':'Was there a moment you rushed? Try cutting a sentence before it so you can pause.'}</p>`})
}
const handlers={
 next:()=>go(page+1),prev:()=>go(page-1),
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
