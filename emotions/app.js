import {$,$$,esc,icon,shuffled,shuffleBag,options,val,startBtn,time} from '../assets/base.js'
import {runRound} from '../assets/round.js'
import * as english from './deck.js'
import * as chinese from './deck.zh.js'

const zh=window.stmLang==='zh',t=(en,cn)=>zh?cn:en
const {feelings,words,lines}=zh?chinese:english
const title=t('Same Line, New Feeling','同一句话，不同情绪')
$('main h1').textContent=title
const css=document.createElement('link')
css.rel='stylesheet'
css.href=new URL('refresh.css',import.meta.url).href
document.head.append(css)
const host=$('#app')
const idFor=(i,j)=>english.feelings[i][1][j][0]
const cards=feelings.flatMap(([,rows],i)=>rows.map(([name,context],j)=>({name,context,i,id:idFor(i,j)})))
const draw={word:shuffleBag(words),phrase:shuffleBag(lines)}
const colors=['#ffe000','#00e9ad','#ff7bba','#00d9fc','#ae94ff','#ff6840']
const countLabel=n=>t(n+' feeling'+(n===1?'':'s'),n+' 种情绪')
const seconds=n=>t(n+'s',n+' 秒')
const quote=line=>'“'+line+'”'
// Keep the same six pictograms on the setup, live cue and result screen.
const expressions=[
 '<path d="M11 23q3-8 7 0m7 0q4-8 7 0M11 28q11 15 21 0Z"/>',
 '<path d="M11 20q2 6 6 0m9 0q2 6 6 0M14 28q7 8 15 0"/>',
 '<ellipse cx="21.5" cy="31" rx="4" ry="5"/><path d="M14 17v5m15-5v5"/>',
 '<path d="M11 18l6-4m9 0 6 4M14 21v3m15-3v3M15 32q6-6 13 0"/>',
 '<path d="M11 20q2 5 6 0m9 0q2 5 6 0M15 33q6-6 13 0"/>',
 '<path d="M10 15l8 4m7 0 8-4M15 21v3m13-3v3M15 31h13"/>'
]
function face(i){
 return `<svg class="feel-face" viewBox="0 0 44 44" aria-hidden="true" fill="none" stroke="#101012" stroke-width="2.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="22" cy="22" r="20" fill="${colors[i]}"/>${expressions[i]}</svg>`
}

host.innerHTML=`<p class="lead">${t('Repeat your line for each new feeling. Change the pitch, stretch a word or add a pause.','每换一种情绪，就把同一句话再说一遍。试试改变音高、拉长一个字，或停顿一下。')}</p>
 <div class="stage-config line-setup">
 <div class="line-block"><div class="line-board board">
 <span class="chip">${t('Your line','你的台词')}</span>
 <h2 id="line" aria-live="polite" dir="auto"></h2>
 <button id="shuffle" class="btn small">${icon('shuffle')}${t('New line','换一句')}</button>
 <div class="feel-faces" aria-hidden="true">${face(0)}${face(2)}${face(5)}</div></div>
 <div class="tips">${icon('mic')} <span>${t('Picture the person you’re talking to. Can a partner guess your feeling with their eyes closed?','想象你正在和谁说话。请同伴闭上眼睛，听听能不能猜出你的情绪。')}</span></div></div>
 <div class="settings-stack">
 ${options('kind',t('What will you say?','想说什么？'),[['word',t('One word','一个词')],['phrase',t('Short phrase','一句话')],['custom',t('My own','自己写')]],'phrase')}
 <div class="group" id="custom" hidden><label for="mine">${t('Your word or phrase','你的词语或短句')}</label><input id="mine" dir="auto" type="text" maxlength="110" placeholder="${t('Enter a line to repeat','输入要反复练习的台词')}"></div>
 <div class="primary">${startBtn(t('Start practice','开始练习'))}<p class="hint" role="status" id="expect"></p></div>
 ${options('pace',t('Seconds per feeling','每种情绪练多久？'),[4,6,8,12].map(n=>[n,seconds(n)]),8)}
 ${options('howmany',t('Feelings per round','每轮练几种情绪？'),[[5,5],[10,10],[20,20],['all',t('All','全部')]],10)}
 <details class="feel-pick"><summary>${t('Choose feelings','选择情绪')} <span id="pool"></span></summary>
 <div class="pool-actions"><button id="every">${t('Select all','全选')}</button><button id="none">${t('Clear','清空')}</button></div>
 ${feelings.map(([group,rows],i)=>`<fieldset style="--group:${colors[i]}"><legend>${face(i)}${esc(group)}</legend><div>${rows.map(([name],j)=>`<label><input type="checkbox" name="chosen" value="${esc(idFor(i,j))}" checked><span>${esc(name)}</span></label>`).join('')}</div></fieldset>`).join('')}
 <button class="btn done-feelings" type="button">${icon('check')}${t('Use selection','确认选择')}</button></details>
 </div></div>
 <p class="tips">${icon('scan-face')}<span>${t('No camera or microphone needed. To watch your face while you speak, try <a href="../mirror/">Expression Mirror</a>.','本练习无需摄像头或麦克风。想边说边看自己的表情，可以试试<a href="../mirror/">表情镜</a>。')}</span></p>`

let text='',typed=false
const selected=()=>new Set($$('input[name=chosen]:checked').map(b=>b.value))
const count=n=>Math.min(n,Number(val('howmany'))||n)
const startButton=$('#start')
startButton.setAttribute('aria-describedby','expect')
function update(){
 const n=selected().size,k=count(n),duration=time(Number(val('pace'))*k)
 const valid=!!text&&n>0
 $('#pool').textContent=n+' / '+cards.length
 const display=text?quote(text):t('Your line goes here','在下方写一句台词')
 if($('#line').textContent!==display)$('#line').textContent=display
 $('#line').classList.toggle('long-line',text.length>(zh?16:36))
 startButton.disabled=!valid
 $('#expect').textContent=!n?t('Choose at least one feeling.','请至少选择一种情绪。'):!text?t('Type your own line to start.','先输入台词，再开始练习。'):t(`${countLabel(k)} · ${duration} of practice after a 5-second countdown.`,`倒计时 5 秒后开始，练习 ${countLabel(k)}，用时 ${duration}。`)
 $('.done-feelings').disabled=n===0
}
function choose(){
 const kind=val('kind'),own=kind==='custom'
 $('#custom').hidden=!own
 $('#shuffle').hidden=own
 $('#line').setAttribute('aria-live',own?'off':'polite')
 text=own?$('#mine').value.trim():draw[kind]()
 update()
}
$('#shuffle').onclick=()=>{
 window.stmCue?.('tap')
 choose()
}
$('#mine').oninput=()=>{
 typed=!!$('#mine').value.trim()
 window.stmBusy?.(typed)
 choose()
}
$$('input[name=kind]').forEach(el=>el.onchange=choose)
$$('input[name=pace],input[name=howmany],input[name=chosen]').forEach(el=>el.onchange=update)
function setAll(v){$$('input[name=chosen]').forEach(el=>el.checked=v);update()}
$('#every').onclick=()=>setAll(true)
$('#none').onclick=()=>setAll(false)
$('.done-feelings').onclick=()=>{
 $('.feel-pick').open=false
 const target=startButton.disabled?$('#mine'):startButton
 target.focus({preventScroll:true})
 target.scrollIntoView({block:'center'})
}
// Video links use only the predefined examples. Never render a URL as custom text.
const practice=new URL(location.href).searchParams.get('practice')
const examples=new Map([['voices',t('I’ll be there.','我会去的。')],['door',t('Open up.','开门。')],['stress',t('You said it was today.','你说的是今天。')],['no',t('No.','不。')]])
if(examples.has(practice)){
 $('input[name=kind][value=custom]').checked=true
 $('#mine').value=examples.get(practice)
 if(practice==='no'){
  const chosen=new Set(['Relieved','Disappointed','Happy','Scared','Angry'])
  for(const el of $$('input[name=chosen]'))el.checked=chosen.has(el.value)
  $('input[name=howmany][value="5"]').checked=true
 }
}
choose()

function start(repeat){
 const set=selected(),pace=Number(val('pace'))
 const cues=repeat||shuffled(cards.filter(c=>set.has(c.id))).slice(0,count(set.size))
 const n=cues.length
 if(!n||!text)return
 const line=quote(text),limit=Math.min(2,n),pair=new Set(Array.from({length:limit},(_,i)=>i))
 let at=-1,last=-1
 runRound({title:t('New Feeling','换种情绪'),seconds:n*pace,theme:'feeling-round',again:()=>{choose();start()},
  resultTitle:t('Round complete','本轮完成'),
  onClose:()=>window.stmBusy?.(typed),
  setup(stage,{skip,stop}){
    stage.innerHTML=`<div class="cue-wrap"><div class="cue-box" aria-live="polite" aria-atomic="true">
    <div class="cue-name"><span class="cue-icon"></span><strong id="feeling"></strong></div><p id="scene"></p></div>
    <h2 dir="auto" class="${$('#line').classList.contains('long-line')?'long-line':''}">${esc(line)}</h2><div class="cue-progress"><span></span></div>
    <div class="cue-controls"><b id="position"></b><span id="seconds"></span><button class="btn small" id="advance"></button></div></div>`
    $('#advance',stage).onclick=()=>skip((at+1)*pace)
    stage.addEventListener('click',event=>{
      const pick=event.target.closest('[data-cue]')
      if(pick){
        const which=Number(pick.dataset.cue)
        if(pair.has(which))pair.delete(which)
        else {
          if(pair.size===limit)pair.delete(pair.values().next().value)
          pair.add(which)
        }
        $$('[data-cue]',stage).forEach(button=>button.setAttribute('aria-pressed',String(pair.has(Number(button.dataset.cue)))))
        $('.try-same',stage).disabled=pair.size!==limit
        $('.retry-label',stage).textContent=label()
        window.stmCue?.('tap')
      }
      if(event.target.closest('.try-same')&&pair.size===limit){
        stop()
        start([...pair].map(i=>cues[i]))
      }
    })
  },
  tick({elapsed},stage){
    const i=Math.floor(elapsed/pace),next=Math.ceil(pace-elapsed%pace)
    if(at!==i){
      if(at>=0)window.stmCue?.('tick')
      at=i
      const c=cues[i]
      $('#feeling',stage).textContent=c.name
      $('.cue-icon',stage).innerHTML=face(c.i)
      $('.cue-box',stage).style.background=colors[c.i]
      $('#scene',stage).textContent=c.context
      $('#position',stage).textContent=t((i+1)+' of '+n,(i+1)+' / '+n)
      $('#advance',stage).innerHTML=(i===n-1?t('Finish','完成'):t('Next','下一个'))+' '+icon('skip-forward')
    }
    $('.cue-progress span',stage).style.transform='scaleX('+(1-(elapsed%pace)/pace)+')'
    if(next!==last){last=next;$('#seconds',stage).textContent=seconds(next)}
  },
  finish(){
   const help=n===1?t('Say it again at half speed. What changed?','把语速放慢一半再说一遍。听起来有什么变化？'):
     n===2?t('Try both again and change only the pause. Can a listener tell them apart?','再试这两种情绪，只改变停顿。听的人能分辨出来吗？'):
     t('Which two sounded most alike? Pick them below. Try the same line and change only the pause.','哪两种情绪听起来最相似？在下面选出这两种，用同一句台词再练一次，只改变停顿。')
   return `<p class="recap-line" dir="auto">${esc(line)}</p><p>${esc(help)}</p>
   <div class="feel-recap" role="group" aria-label="${countLabel(n)}">${cues.map((c,i)=>n<=2?
    `<span class="chip" style="background:${colors[c.i]}">${esc(c.name)}</span>`:
    `<button type="button" class="chip" data-cue="${i}" aria-pressed="${pair.has(i)}" style="--group:${colors[c.i]}">${esc(c.name)}</button>`).join('')}</div>
   <div role="status" class="retry-label">${esc(label())}</div>
   <button type="button" class="btn try-same">${icon('rotate-ccw')}${n===1?t('Repeat this feeling','再练这种情绪'):t('Practice this pair','对比练习这两种情绪')}</button>`
  }
 })
 function label(){
  if(n<=2)return ''
  if(pair.size!==limit)return t('Choose two feelings to practice.','请选择两种情绪。')
  return t('Practice next','接下来练习')+' · '+[...pair].map(i=>cues[i].name).join(' → ')
 }
}
startButton.onclick=()=>start()
