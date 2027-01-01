import {$,$$,read,esc,icon,shuffled,shuffleBag,options,durations,val,startBtn,time,t} from '../assets/base.js'
import {runRound} from '../assets/round.js'

const host=$('#app'),zh=window.stmLang==='zh'
const title=t('Connect Five Words','五词串讲')
$('main h1').textContent=title
document.title=title+' · Speak Too Much'

const questionLabel=t('Table Topics','即兴问答')
const allGrades=t('All grades','全部年级')
const gradeLabel=i=>i===13?t('Adults','成人'):t('Grade '+i,i+' 年级')
const deckName=deck=>deck==='classic'?questionLabel:deck==='all'?allGrades:gradeLabel(Number(deck))
const usedCount=n=>t(n+' of 5 words marked','已勾选 '+n+' / 5 个词')
const initial=t('Tap each word as you say it.','说到哪个词，就点一下。')
const visibleSource=()=>deckName($('#deck').value)

function tokens(words){
 return words.map((word,i)=>`<button type="button" data-n="${i}" aria-pressed="false">${icon('check')}${esc(word)}</button>`).join('')
}
function track(stage,words,marked,update){
 $$('.tokens button',stage).forEach(button=>button.onclick=()=>{
   const word=words[Number(button.dataset.n)],add=!marked.has(word)
   if(add)marked.add(word)
   else marked.delete(word)
   button.setAttribute('aria-pressed',String(add))
   // Only the speaker or listener marks a word. No voice detection is implied.
   window.stmCue?.(marked.size===5?'success':'tap')
   update(marked.size)
 })
}

host.innerHTML=`<div class="stage-config">
 <div class="five-brief">
  <div class="link-demo" aria-hidden="true">${[1,2,3,4,5].map(i=>`<span>${i<=2?icon('check'):i}</span>`).join('')}</div>
  <p class="lead">${t('Answer a surprise question out loud. Use all five words and tap each one as you say it.','抽一道题，开口回答。把五个词都用上，说到哪个词就点一下。')}</p>
 </div>
 <div class="settings-stack">
  ${durations(120)}
  <div class="primary">${startBtn(t('Start & reveal five words','开始抽题和抽词'))}
    <p class="hint" id="preview" role="status"></p>
  </div>
  <details class="config-more">
   <summary>${icon('layers')}${t('Question & word options','题库与抽词设置')}${icon('chevron-down')}</summary>
   <div class="config-in">
    <div class="group"><label for="deck">${t('Question bank','题库')}</label>
     <select id="deck"><option value="classic">${questionLabel} · ${t('365 questions','365 题')}</option><option value="all">${allGrades} · ${t('365 questions','365 题')}</option>${Array.from({length:13},(_,i)=>`<option value="${i+1}">${gradeLabel(i+1)}</option>`).join('')}</select>
    </div>
    <div>${options('draw',t('Word mix','抽词方式'),[['mix',t('By category','分类抽取')],['any',t('Any five','随机抽取')]],'mix')}<p class="hint" id="wordtip"></p></div>
    ${options('prep',t('Reveal','何时出题'),[[0,t('Right away','立即')],[5,t('After 5 seconds','倒计时 5 秒')]],0)}
    <button type="button" class="btn done-settings">${icon('check')}${t('Use settings','确认设置')}</button>
   </div>
  </details>
  <details class="sample-wrap">
    <summary>${icon('lightbulb')}${t('Try an example','试试示例')}${icon('chevron-down')}</summary>
    <div class="example-body"></div>
  </details>
 </div>
</div>`

// A fixed, separate example is built only when requested. It never consumes a draw.
const example=$('.sample-wrap')
example.ontoggle=()=>{
 const body=$('.example-body')
 if(!example.open){body.replaceChildren();return}
 const sample=t(['Shanghai','pilot','lemon','piano','thunder'],['上海','飞行员','柠檬','钢琴','雷声'])
 const hint=t('Tap a word to mark it. Tap again to undo.','点词语做标记，再点一下可撤销。')
 body.innerHTML=`<div class="sample">
    <h2>${t('What makes a trip worth remembering?','什么样的旅行让人难忘？')}</h2>
    <div class="tokens samplewords">${tokens(sample)}</div>
    <p class="sample-count" role="status">${hint}</p>
   </div>
   <p class="example-answer">${t('“I remember the surprises. On my flight to Shanghai, the pilot promised the thunder would pass. Then a tiny piano started playing behind me.” Where could the lemon fit?','“最难忘的是意外的事。飞往上海时，飞行员说雷声很快就会停。这时，身后传来了小钢琴的声音。”那颗柠檬会在哪里出现呢？')}</p>`
 track(body,sample,new Set(),n=>$('.sample-count').textContent=n===5?t('All five! Finish with your answer about the trip.','五个词都用上了！用一句话说说旅行为何难忘。'):n?usedCount(n):hint)
}

const start=$('#start'),preview=$('#preview')
start.setAttribute('aria-describedby','preview')
function update(){
 const prep=Number(val('prep'))
 preview.textContent=visibleSource()+' · '+(prep?t('5-second countdown','倒计时 5 秒'):t('Timer starts on reveal','出题即开始计时'))
 $('#wordtip').textContent=val('draw')==='mix'?t('One place, one person, two objects and a wild card.','一个地点、一个人物、两件物品，再加一个意想不到的词。'):t('Five different words from the full bank of 5,000.','从全部 5,000 个词里随机抽出五个不同的词。')
}
$$('input[name="draw"],input[name="prep"],#deck').forEach(b=>b.onchange=update)
$('.done-settings').onclick=()=>{
 $('.config-more').open=false
 start.focus({preventScroll:true})
 start.scrollIntoView({block:'center'})
}
update()

// Fetch the selected banks only after Start. A failed request leaves the settings intact.
let loading=false,session=0,wordBags,previousWords=new Set(),previousQuestion=''
const decks=new Map(),banks=new Map()
function bank(name){
 if(!banks.has(name))banks.set(name,read(name).catch(e=>{banks.delete(name);throw e}))
 return banks.get(name)
}
async function prepare({deck}){
 const [rows,words]=await Promise.all([bank(deck==='classic'?'table.json':'topics.json'),bank('words.json')])
 if(!wordBags){
   const all=Object.values(words).flat()
   if(['where','who','object','wild'].some(k=>!Array.isArray(words[k])||new Set(words[k]).size<12)){
    banks.delete('words.json')
    throw Error('Incomplete word bank')
   }
   wordBags=Object.fromEntries(Object.entries({...words,any:all}).map(([k,a])=>[k,shuffleBag(a)]))
 }
 if(!decks.has(deck)){
   const eligible=deck==='classic'?rows.map(q=>[q]):deck==='all'?rows:rows.filter(q=>q[1]===Number(deck))
   if(!eligible.length){banks.delete(deck==='classic'?'table.json':'topics.json');throw Error('No questions')}
   decks.set(deck,{next:shuffleBag(eligible),length:eligible.length})
 }
}
function draw(settings){
 const {deck,mix}=settings,bag=decks.get(deck)
 let q,other
 for(let i=0;i<bag.length;i++){
   const [en,,cn]=bag.next()
   q=zh&&cn?cn:en
   other=cn?(zh?en:cn):''
   if(previousQuestion!==q)break
 }
 const list=new Set()
 for(const k of mix==='mix'?['object','where','who','object','wild']:Array(5).fill('any')){
   let word=wordBags[k]()
   while(list.has(word)||previousWords.has(word))word=wordBags[k]()
   list.add(word)
 }
 previousQuestion=q
 previousWords=list
 return {...settings,q,other,round:shuffled(list)}
}

let running
function launch(current,previous=null){
 const {q,other,round,seconds,topic,prep}=current,marked=new Set()
 let ended=false,elapsed=0,stageRef
 const focus=previous?.focus||''
 running=runRound({title,seconds,prep,theme:'word-round',again:()=>launch(draw(current)),
  resultTitle:()=>ended?t('Round complete','本轮完成'):t('Time’s up!','时间到！'),
  setup(stage,{stop,skip}){
   stageRef=stage
   stage.innerHTML=`<div class="word-play"><p class="eyebrow">${esc(topic)}</p><h2 tabindex="-1">${esc(q)}</h2>${other?`<details><summary lang="${zh?'en':'zh-Hans'}">${t('中文提示','English prompt')}</summary><p lang="${zh?'en':'zh-Hans'}">${esc(other)}</p></details>`:''}
   ${focus?`<p class="focus-words">${esc(focus)}</p>`:''}
   <div class="tokens">${tokens(round)}</div>
   <p class="counter" role="status">${initial}</p>
   <button type="button" class="btn finish-words">${icon('check')}<span>${t('Review my answer','结束并回顾')}</span></button></div>`
   $('.word-play h2',stage).focus({preventScroll:true})
   track(stage,round,marked,n=>{
     $('.counter',stage).textContent=n===5?t('All five! End with a direct answer.','五个词都用上了！最后一句话要扣题。'):n?usedCount(n):initial
     $('.finish-words',stage).classList.toggle('dark',n===5)
     $('.finish-words span',stage).textContent=n===5?t('Finish round','完成本轮'):t('Review my answer','结束并回顾')
   })
   $('.finish-words',stage).onclick=()=>{ended=true;skip(seconds)}
   stage.addEventListener('click',ev=>{
     const check=ev.target.closest('[data-ending]')
     if(check){
       $$('[data-ending]',stage).forEach(btn=>btn.setAttribute('aria-pressed',String(btn===check)))
       const direct=check.dataset.ending==='yes'
       $('.word-advice',stage).textContent=advice(direct)
       window.stmCue?.('tap')
     }
     if(!ev.target.closest('.retry-words'))return
     const checkResult=$('[data-ending][aria-pressed=true]',stage)?.dataset.ending
     const next={size:marked.size,seconds:elapsed,check:checkResult,focus:goal(checkResult)}
     stop()
     launch(current,next)
   })
  },
  tick(s){elapsed=Math.min(seconds,Math.ceil(s.elapsed))},
  finish(){
   if(!ended)elapsed=seconds
   queueMicrotask(()=>{
     const btn=$('.again',stageRef)
     if(btn){
       btn.innerHTML=icon('shuffle')+t('New draw','换题换词')
       btn.setAttribute('aria-label',t('New draw with a different question and five new words','换题换词，抽一道新题和五个新词'))
     }
     const settings=$('.settings',stageRef)
     if(settings)settings.textContent=t('Settings','返回设置')
   })
   return `<p class="word-summary"><b>${usedCount(marked.size)} · ${time(elapsed)}</b>${previous?`<span>${t('Last try','上次')} ${previous.size} / 5 · ${time(previous.seconds)}${previous.check==='yes'?t(' · Clear ending',' · 结尾扣题'):previous.check==='no'?t(' · Rework ending',' · 结尾待改'):''}</span>`:''}</p>
   <p class="recap-question">${esc(q)}</p><div class="tokens">${round.map(w=>`<span class="${marked.has(w)?'used':''}">${marked.has(w)?'✓ ':''}${esc(w)}</span>`).join('')}</div>
   <fieldset class="ending-check"><legend>${t('Did your ending answer the question?','最后一句话回答了问题吗？')}</legend>
   <button type="button" data-ending="yes" aria-pressed="false">${t('Yes','回答了')}</button>
   <button type="button" data-ending="no" aria-pressed="false">${t('Not yet','还没有')}</button></fieldset>
   <p class="word-advice" role="status">${esc(advice())}</p>
   <button type="button" class="btn retry-words">${icon('rotate-ccw')}${t('Retry these five','用这五个词再试一次')}</button>`
  }
 })
 function goal(check){
   if(check==='no')return t('Save the last sentence for a direct answer.','最后一句用来直接回答问题。')
   const missed=round.find(w=>!marked.has(w))
   if(missed)return t(`Use “${missed}” in your first sentence.`,`第一句就用上“${missed}”。`)
   return t(`Start with “${[...marked].at(-1)}” this time.`,`这次用“${[...marked].at(-1)}”开头。`)
 }
 function advice(direct){
   if(direct===false)return t('Try closing with “That’s why…” and give your answer in one sentence.','试着用“所以……”开头，用一句话回答问题。')
   const missed=round.find(w=>!marked.has(w))
   if(missed)return goal()
   return goal()+' '+(direct?t('Keep your ending. Change the way you get there.','保留原来的结尾，换个过程试试。'):t('Can you bring the ending back to the question?','结尾能回到题目上吗？'))
 }
}

function busy(value){
 loading=value
 start.disabled=value
 $$('.settings-stack input,.settings-stack select,.done-settings').forEach(e=>e.disabled=value)
}
start.onclick=async()=>{
 if(loading||$('dialog.round[open]'))return
 const current=++session
 const settings={deck:$('#deck').value,mix:val('draw'),seconds:Number(val('duration')),prep:Number(val('prep')),topic:visibleSource()}
 busy(true)
 preview.textContent=t('Loading the word bank…','正在加载词库…')
 try{
   await prepare(settings)
   if(session!==current)return
   busy(false)
   update()
   start.focus({preventScroll:true})
   launch(draw(settings))
 }catch{
   if(session!==current)return
   busy(false)
   preview.textContent=t('Couldn’t load the words. Check your connection and tap Start again.','加载失败，请检查网络后点“开始”重试。')
   start.focus({preventScroll:true})
 }
}
// A restored history entry starts at setup, with no accidental reveal.
window.addEventListener('pagehide',()=>{
 ++session
 running?.close()
 busy(false)
 update()
})
