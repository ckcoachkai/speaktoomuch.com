import {$,$$,esc,icon,shuffled,shuffleBag,options,val,startBtn,time,t} from '../assets/base.js'
import {runRound} from '../assets/round.js'

const zh=window.stmLang==='zh',host=$('#app')
const title=t('Say It with Feeling','换语气说台词')
$('main h1').textContent=title
document.title=title+' · Speak Too Much'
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

// The four lesson links specify a preset, never a user-provided URL string.
const practice=new URL(location.href).searchParams.get('practice')
const linked=['voices','door','stress','no'].includes(practice)
const kinds=[['phrase',t('Short line','短句')],['word',t('One word','一个词')],['custom',t('My own','自己写')]]
if(linked)kinds.unshift(['lesson',t('Lesson','课程台词')])
let pool=practice==='no'?new Set(['Relieved','Disappointed','Happy','Scared','Angry']):null
let loading=false,session=0,running
let cards,draw,lastCue='',lastPlayed=[],total=60
const selectedCount=()=>pool?pool.size:total
const count=n=>Math.min(n,Number(val('howmany'))||n)

host.innerHTML=`<div class="stage-config line-setup">
 <div class="line-block">
  <div class="line-board">
   <div class="feel-faces" aria-hidden="true">${face(0)}${face(2)}${face(5)}</div>
   <p class="lead">${t('Say the same line with each new feeling. Try changing your pitch, pace or pauses.','每换一种情绪，就把原台词再说一遍。试着调整音高、语速或停顿。')}</p>
  </div>
 </div>
 <div class="settings-stack">
  ${options('kind',t('What will you say?','想说什么？'),kinds,linked?'lesson':'phrase')}
  <div class="group" id="custom" hidden><label for="mine">${t('Your word or line','你的词语或短句')}</label><input id="mine" dir="auto" type="text" autocomplete="off" maxlength="110" placeholder="${t('Type a line to repeat','输入要反复练习的台词')}"></div>
  ${options('howmany',t('Feelings per round','每轮练几种情绪？'),[[2,2],[5,5],[10,10],[20,20],['all',t('All','全部')]],5)}
  <div class="primary">${startBtn(t('Start & reveal my line','开始看台词'))}<p class="hint" role="status" id="expect"></p></div>
  <details class="config-more">
   <summary>${icon('timer')}${t('Timing','时间设置')}${icon('chevron-down')}</summary>
   <div class="config-in">
    ${options('pace',t('Seconds per feeling','每种情绪练多久？'),[4,6,8,12].map(n=>[n,seconds(n)]),8)}
    ${options('prep',t('Reveal','何时开始'),[[0,t('Right away','立即')],[5,t('After 5 seconds','倒计时 5 秒')]],0)}
    <button class="btn done-settings" type="button">${icon('check')}${t('Use settings','确认设置')}</button>
   </div>
  </details>
  <details class="feel-pick">
   <summary>${icon('smile')}${t('Choose feelings','选择情绪')} <span id="pool"></span>${icon('chevron-down')}</summary>
   <div class="pool-inside"></div>
  </details>
  <details class="partner-explain">
   <summary>${icon('speech')}${t('Playing with a partner?','想和同伴一起练？')}${icon('chevron-down')}</summary>
   <p>${t('After a round, pick two feelings and tap “Partner guesses”. Hide the screen while you speak. Pass it over so your partner can pick the sound and feeling they heard.','一轮结束后，选两种情绪，点“让同伴猜”。说话时别让同伴看屏幕。说完后把屏幕交给同伴，请对方选出听到的声音变化和情绪。')}</p>
   <p>${t('No camera or mic needed.','无需摄像头或麦克风。')}<a href="../mirror/">${t('Facial Expression Practice','表情练习')}${icon('arrow-right')}</a></p>
  </details>
 </div>
</div>`
const startButton=$('#start'),notice=$('#expect'),mine=$('#mine'),picker=$('.feel-pick')
startButton.setAttribute('aria-describedby','expect')
function update(){
 const own=val('kind')==='custom',n=selectedCount(),k=count(n),pace=Number(val('pace')),prep=Number(val('prep'))
 $('#custom').hidden=!own
 $('#pool').textContent=n+' / '+total
 startButton.disabled=loading||!n||(own&&!mine.value.trim())
 startButton.innerHTML=icon('play')+' '+(own?t('Start & reveal feelings','开始抽情绪'):val('kind')==='word'?t('Start & reveal a word','开始抽词'):t('Start & reveal my line','开始抽台词'))
 notice.textContent=loading?t('Loading…','加载中…'):!n?t('Choose at least one feeling.','请至少选择一种情绪。'):
   own&&!mine.value.trim()?t('Type a line to start.','先输入台词，再开始练习。'):
   countLabel(k)+' × '+seconds(pace)+' · '+time(k*pace)+(prep?t(' after countdown','（倒计时后开始）'):'')
 const done=$('.done-feelings')
 if(done)done.disabled=!n
}
function closeSettings(container){
 container.open=false
 const target=!selectedCount()?$('summary',picker):startButton.disabled?mine:startButton
 target.focus({preventScroll:true})
 target.scrollIntoView({block:'center'})
}
$('.done-settings').onclick=()=>closeSettings($('.config-more'))
mine.oninput=()=>{
 window.stmBusy?.(!!mine.value.trim())
 update()
}
$$('input[type=radio]').forEach(input=>input.onchange=update)
update()

// Only an explicit visit to the picker loads its names. No scenes or lines are loaded.
picker.ontoggle=async()=>{
 const inside=$('.pool-inside')
 if(!picker.open){inside.replaceChildren();return}
 inside.innerHTML=`<p role="status">${t('Loading…','加载中…')}</p>`
 try{
   const {groups}=await import('./pool.js')
   if(!picker.open)return
   const lang=zh?1:0
   inside.innerHTML=`<div class="pool-actions"><button id="every" type="button">${t('Select all','全选')}</button><button id="none" type="button">${t('Clear','清空')}</button><button class="btn done-feelings" type="button">${icon('check')}${t('Done','完成')}</button></div>
   ${groups.map(([group,rows],i)=>`<fieldset style="--group:${colors[i]}"><legend>${face(i)}${esc(group[lang])}</legend><div>${rows.map(pair=>`<label><input type="checkbox" name="chosen" value="${esc(pair[0])}" ${!pool||pool.has(pair[0])?'checked':''}><span>${esc(pair[lang])}</span></label>`).join('')}</div></fieldset>`).join('')}
   `
   const choices=$$('input[name=chosen]',inside)
   function setSelected(){
    const list=choices.filter(e=>e.checked).map(e=>e.value)
    pool=list.length===total?null:new Set(list)
    update()
   }
   choices.forEach(el=>el.onchange=setSelected)
   function all(v){choices.forEach(el=>el.checked=v);setSelected()}
   $('#every').onclick=()=>all(true)
   $('#none').onclick=()=>all(false)
   $('.done-feelings').onclick=()=>closeSettings(picker)
   update()
 }catch{
   inside.innerHTML=`<p role="alert">${t('Couldn’t load feelings. Check your connection and reload.','加载失败，请检查网络后重新加载。')}</p><button class="btn reload" type="button">${t('Reload','重新加载')}</button>`
   $('.reload',inside).onclick=()=>location.reload()
 }
}

async function load(){
 if(cards)return
 const {feelings,groups,words,lines,lessons}=await(zh?import('./deck.zh.js'):import('./deck.js'))
 cards=feelings.flatMap(([,rows],i)=>rows.map(([name,context],j)=>({name,context,i,id:groups[i][1][j][0]})))
 total=cards.length
 draw={word:shuffleBag(words),phrase:shuffleBag(lines),custom:()=>mine.value.trim(),lesson:()=>lessons[practice]}
}
function newRound(){
 const set=cards.filter(c=>!pool||pool.has(c.id)),n=count(set.length)
 // Prefer cues the speaker has not just had, then avoid the previous final cue.
 const shuffledSet=shuffled(set)
 const ordered=[...shuffledSet.filter(c=>!lastPlayed.includes(c.id)),...shuffledSet.filter(c=>lastPlayed.includes(c.id))]
 if(ordered.length>1&&ordered[0].id===lastCue)ordered.push(ordered.shift())
 const cues=ordered.slice(0,n)
 const kind=val('kind')
 begin({cues,line:draw[kind](),kind,pace:Number(val('pace')),prep:Number(val('prep'))})
}
startButton.onclick=async()=>{
 if(loading||startButton.disabled||$('dialog.round[open]'))return
 const current=++session
 loading=true
 update()
 $('.settings-stack').inert=true
 try{
   await load()
   if(current!==session)return
   loading=false
   $('.settings-stack').inert=false
   update()
   startButton.focus({preventScroll:true})
   newRound()
 }catch{
   if(current!==session)return
   loading=false
   $('.settings-stack').inert=false
   update()
   notice.innerHTML=t('Couldn’t load the exercise. Check your connection and <a href="">reload</a>.','加载失败，请检查网络后<a href="">重新加载</a>。')
   startButton.focus({preventScroll:true})
 }
}
window.addEventListener('pagehide',()=>{
 ++session
 running?.close()
 mine.value=''
 window.stmBusy?.(false)
 loading=false
 $('.settings-stack').inert=false
 update()
})

const focusOptions=[
 [t('Pause','停顿'),t('Pause before you speak.','开口前停一下。'),t('Start immediately.','直接开口。')],
 [t('Pitch','音高'),t('Finish on a higher note.','结尾把音调提起来。'),t('Let the ending fall.','结尾把音调放低。')],
 [t('Pace','语速'),t('Stretch the first sound.','把第一个音拉长。'),t('Keep the first sound short.','把第一个音说得短促些。')]
]
const listenFor=[
 [t('How did it start?','开头听起来怎样？'),t('A pause','先停顿'),t('Right away','马上开口')],
 [t('Where did the pitch go at the end?','结尾的音调有什么变化？'),t('Up','上扬'),t('Down','下降')],
 [t('How long was the first sound?','第一个音是怎么说的？'),t('Stretched','拉长'),t('Short','短促')]
]

function begin(round){
 const {line,cues,kind,pace,prep,focus,reverse=false}=round
 const n=cues.length
 if(!n||!line)return
 const quoted=quote(line),limit=Math.min(2,n),pair=new Set(Array.from({length:limit},(_,i)=>i))
 const contrast=focus===undefined?null:focusOptions[focus]
 const pairNames=()=>[...pair].map(i=>cues[i].name)
 let at=-1,last=-1,stageRef
 running=runRound({title,seconds:n*pace,prep,theme:'feeling-round',again:newRound,
  resultTitle:t('Round complete','本轮完成'),
  onClose:()=>window.stmBusy?.(!!mine.value.trim()),
  setup(stage,{skip,stop}){
    stageRef=stage
    stage.innerHTML=`<div class="cue-wrap"><div class="cue-box" aria-live="polite" aria-atomic="true">
    <div class="cue-name"><span class="cue-icon"></span><strong id="feeling"></strong></div><p id="scene"></p>
    ${contrast?'<p class="cue-focus"></p>':''}</div>
    <h2 dir="auto" id="line" tabindex="-1" class="${line.length>(zh?16:36)?'long-line':''}${line.length>(zh?44:75)?' dense-line':''}">${esc(quoted)}</h2><div class="cue-progress"><span></span></div>
    <div class="cue-controls"><b id="position"></b><span id="seconds"></span><button class="btn small" id="advance"></button></div></div>`
    $('#line',stage).focus({preventScroll:true})
    $('#advance',stage).onclick=()=>skip((at+1)*pace)
    stage.addEventListener('click',event=>{
      const more=event.target.closest('.more-cues')
      if(more){
        const expanded=more.getAttribute('aria-expanded')!=='true'
        more.setAttribute('aria-expanded',String(expanded))
        more.textContent=expanded?t('Show fewer','收起'):t('Show all '+n+' feelings','查看全部 '+n+' 种情绪')
        $('.feel-recap',stage).classList.toggle('limited',!expanded)
        if(!expanded)more.scrollIntoView({block:'nearest'})
        return
      }
      const pick=event.target.closest('[data-cue]')
      if(pick){
        const which=Number(pick.dataset.cue)
        if(pair.has(which))pair.delete(which)
        else{
          if(pair.size===limit)pair.delete(pair.values().next().value)
          pair.add(which)
        }
        $$('[data-cue]',stage).forEach(button=>button.setAttribute('aria-pressed',String(pair.has(Number(button.dataset.cue)))))
        $$('.try-same,.partner-test',stage).forEach(button=>button.disabled=pair.size!==limit)
        $('.retry-label',stage).textContent=label()
        window.stmCue?.('tap')
      }
      if(pair.size!==limit)return
      const selected=[...pair].map(i=>cues[i])
      if(event.target.closest('.try-same')){
        const chosen=Number(val('focus'))
        stop()
        begin({...round,cues:selected,focus:chosen,reverse:n===1&&focus===chosen&&!reverse})
      }
      if(event.target.closest('.partner-test'))partnerGuess(stage,selected,quoted,Number(val('focus')))
    })
  },
  tick({elapsed},stage){
    const i=Math.min(n-1,Math.floor(elapsed/pace)),next=Math.ceil(pace-elapsed%pace)
    if(at!==i){
      if(at>=0)window.stmCue?.('tick')
      at=i
      const c=cues[i]
      lastCue=c.id
      lastPlayed=cues.slice(0,i+1).map(cue=>cue.id)
      $('#feeling',stage).textContent=c.name
      $('.cue-icon',stage).innerHTML=face(c.i)
      $('.cue-box',stage).style.background=colors[c.i]
      $('#scene',stage).textContent=c.context
      if(contrast)$('.cue-focus',stage).textContent=contrast[reverse?2:i+1]
      $('#position',stage).textContent=t((i+1)+' of '+n,(i+1)+' / '+n)
      $('#advance',stage).innerHTML=(i===n-1?t('Finish','完成'):t('Next','下一个'))+' '+icon('skip-forward')
    }
    $('.cue-progress span',stage).style.transform='scaleX('+(1-(elapsed%pace)/pace)+')'
    if(next!==last){last=next;$('#seconds',stage).textContent=seconds(next)}
  },
  finish(){
   const help=n===1?t('Keep the same line. Change one thing on the next try.','台词不变，下次只改一点。'):
     n===2?t('Did the two sound different? Change one thing and try again.','两次听起来有区别吗？只改一点，再对比一次。'):
     t('Pick the two that sounded most alike.','选出听起来最相近的两种情绪。')
   queueMicrotask(()=>{
     const fresh=$('.again',stageRef),settings=$('.settings',stageRef)
     if(fresh){
      fresh.innerHTML=icon('shuffle')+(kind==='custom'||kind==='lesson'?t('New feelings','换情绪'):kind==='word'?t('New word','换个词'):t('New line','换台词'))
      if((kind==='custom'||kind==='lesson')&&selectedCount()===1)fresh.hidden=true
     }
     if(settings)settings.textContent=t('Settings','返回设置')
   })
   return `<p class="recap-line" dir="auto">${esc(quoted)}</p><p>${esc(help)}</p>
    <div class="feel-recap${n>7?' limited':''}" id="all-feelings" role="group" aria-label="${countLabel(n)}">${cues.map((c,i)=>n<=2?
      `<span class="chip" style="background:${colors[c.i]}">${esc(c.name)}</span>`:
      `<button type="button" class="chip" data-cue="${i}" aria-pressed="${pair.has(i)}" style="--group:${colors[c.i]}">${esc(c.name)}</button>`).join('')}</div>
    ${n>7?`<button type="button" class="more-cues" aria-controls="all-feelings" aria-expanded="false">${t('Show all '+n+' feelings','查看全部 '+n+' 种情绪')}</button>`:''}
    <div role="status" class="retry-label">${esc(label())}</div>
    ${options('focus',t('Change just one thing','这次只改一项'),focusOptions.map(([name],i)=>[i,name]),focus??0)}
    <div class="recap-actions">
     <button type="button" class="btn try-same">${icon('rotate-ccw')}${n===1?t('Repeat this feeling','再练这种情绪'):t('Retry this pair','对比练习')}</button>
     ${n===1?'':`<button type="button" class="btn partner-test">${icon('speech')}${t('Partner guesses','让同伴猜')}</button>`}
    </div>`
  }
 })
 function label(){
  if(n<=2)return ''
  if(pair.size!==limit)return t('Choose two feelings to practice.','请选择两种情绪。')
  return pairNames().join(' → ')
 }
}

// Pass-and-play. Only the speaker sees the answer. No voice recognition or uploads.
function partnerGuess(stage,pair,line,index){
 const summary=$('.result-in',stage),previousY=stage.scrollTop
 const focus=focusOptions[index],sounds=listenFor[index],unsure=t('Not sure','没听清')
 const panel=document.createElement('div')
 panel.className='partner-panel'
 stage.replaceChildren(panel)
 function show(content){
   panel.innerHTML=content+`<button class="btn return-pair" type="button">${icon('arrow-left')}${t('Back to pair','返回对比练习')}</button>`
   stage.scrollTop=0
   $('h2',panel).focus({preventScroll:true})
   $('.return-pair',panel).onclick=()=>{
    stage.replaceChildren(summary)
    stage.scrollTop=previousY
    $('.partner-test',summary).focus({preventScroll:true})
   }
 }
 function speak(practice){
   const answer=practice||shuffled(pair)[0]
   const intended=pair.indexOf(answer)+1
   window.stmCue?.('tap')
   show(`<h2 tabindex="-1">${practice?t('Rehearse together','一起练习'):t('Speaker only','请说话的人看屏幕')}</h2>
    <p>${practice?t('Take turns saying the line. How does the sound change?','轮流说这句台词。听听你们的语气有什么不同。'):t('Hide the screen. Say the line with this feeling.','别让同伴看屏幕。用这种情绪说出台词。')}</p>
    <div class="cue-box" style="background:${colors[answer.i]}"><div class="cue-name">${face(answer.i)}<strong>${esc(answer.name)}</strong></div><p>${esc(answer.context)}</p><p class="cue-focus">${esc(focus[intended])}</p></div>
    <p class="recap-line" dir="auto">${esc(line)}</p>
    ${practice?`<button class="btn dark guess-again" type="button">${icon('shuffle')}${t('Start a new guess','重新抽情绪再猜')}</button>`:
    `<button class="btn dark handoff" type="button">${icon('eye-off')}${t('Hide answer & pass','隐藏答案，交给同伴')}</button>`}`)
   if(practice){
    $('.guess-again',panel).onclick=()=>speak()
    return
   }
   $('.handoff',panel).onclick=()=>{
    const choices=shuffled(pair)
    let heard=null
    show(`<h2 tabindex="-1">${t('What did you hear?','你听到了什么？')}</h2>
     <div role="group" aria-labelledby="sound-question" class="listener-sound">
      <p id="sound-question">${esc(sounds[0])}</p>
      ${[1,2,0].map(i=>`<button class="btn" type="button" data-sound="${i}" aria-pressed="false">${esc(i?sounds[i]:unsure)}</button>`).join('')}
     </div>
     <div class="guesses" role="group" aria-labelledby="feeling-question">
      <p id="feeling-question">${t('Choose a feeling to reveal the answer.','选出一种情绪，查看答案。')}</p>
      ${choices.map((c,i)=>`<button type="button" class="btn" data-guess="${i}">${esc(c.name)}</button>`).join('')}
      <button type="button" class="btn guess-unsure">${unsure}</button>
     </div>`)
    const buttons=$$('[data-sound]',panel)
    buttons.forEach(button=>button.onclick=()=>{
      heard=Number(button.dataset.sound)
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
      window.stmCue?.('tap')
    })
    $$('[data-guess]',panel).forEach((button,i)=>button.onclick=()=>reveal(choices[i]))
    $('.guess-unsure',panel).onclick=()=>reveal(null)
    function reveal(guess){
      const match=guess===answer,clear=heard===intended
      const feedback=match&&clear?t('Both came through!','语气和情绪都听对了！'):
       match?t('The feeling came through','情绪猜对了'):
       clear?t('You caught the sound','声音变化听对了'):t('Try it once more','再试一次')
      const tip=match&&clear?t('Try the other feeling. Keep the line exactly the same.','台词不变，换另一种情绪再说一遍。'):
       clear?t('Keep that sound. Stress one word to bring out the feeling.','保留这种语气，再重读一个词来突出情绪。'):
       t('Say it again with the same feeling. ','用同一种情绪再说一次。')+focus[intended]
      window.stmCue?.(match&&clear?'success':'tap')
      show(`<h2 tabindex="-1">${feedback}</h2>
       <div class="answer-pair">
        <p>${t('Speaker','说话者')}<b>${esc(answer.name)} · ${esc(sounds[intended])}</b></p>
        <p>${t('Listener','听者')}<b>${esc(guess?.name||unsure)}${heard===null?'':' · '+esc(heard?sounds[heard]:unsure)}</b></p>
       </div>
       <p>${esc(tip)}</p>
       <button class="btn drill-again" type="button">${icon('rotate-ccw')}${match&&clear?t('Try the other feeling','练另一种情绪'):t('Retry this feeling','重试这种情绪')}</button>
       <button class="btn dark guess-again" type="button">${icon('shuffle')}${t('Swap roles & play again','交换角色再猜一次')}</button>`)
      $('.drill-again',panel).onclick=()=>speak(match&&clear?pair[2-intended]:answer)
      $('.guess-again',panel).onclick=()=>speak()
    }
   }
 }
 speak()
}
