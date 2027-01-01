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

function tokens(words,marked){
 return words.map((word,i)=>{
   const used=!!marked?.has(word)
   return `<button type="button" data-n="${i}" class="${used?'used':''}" aria-pressed="${used}">${icon('check')}${esc(word)}</button>`
 }).join('')
}
function track(stage,words,marked,update){
 $$('.tokens button',stage).forEach(button=>button.onclick=()=>{
   const word=words[Number(button.dataset.n)],add=!marked.has(word)
   if(add)marked.add(word)
   else marked.delete(word)
   button.setAttribute('aria-pressed',String(add))
   button.classList.toggle('used',add)
   // Only the speaker or listener marks a word. No voice detection is implied.
   window.stmCue?.(marked.size===5?'success':'tap')
   update(marked.size)
 })
}

host.innerHTML=`<div class="stage-config">
 <div class="five-brief">
  <div class="link-demo" aria-hidden="true">${[1,2,3,4,5].map(i=>`<span>${i<=2?icon('check'):i}</span>`).join('')}</div>
  <p class="lead">${t('Answer a surprise question using five words. Tap them as you speak or mark them at the end.','用五个词回答一道即兴题。可以边说边点，也可以讲完再勾选。')}</p>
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
   <p class="example-answer">${t('“I remember the surprises. On my flight to Shanghai, the pilot promised the thunder would pass. Then a tiny piano started playing behind me.”','“最难忘的是意外的事。飞往上海时，飞行员说雷声很快就会停。这时，身后传来了小钢琴的声音。”')}</p><p class="hint">${t('The example uses four words. Add the fifth.','示例用了四个词，试着把第五个词也加进去。')}</p>`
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

// A missed tap can be corrected in review. No recording or automatic scoring.
const connectors=[
 [t('because','因为'),t('Give a reason.','说出原因。'),t('The pilot smiled because the thunder stopped.','飞行员笑了，因为雷声停了。')],
 [t('but','但是'),t('Change what we expect.','说出意想不到的转折。'),t('I expected thunder, but I heard a piano.','我以为会听到雷声，但是传来的却是钢琴声。')],
 [t('so','所以'),t('Show a consequence.','说出结果。'),t('The thunder stopped, so the pilot took off.','雷声停了，所以飞行员起飞了。')]
]
function pairsFor(round,marked){
 const missing=round.filter(w=>!marked.has(w)),used=round.filter(w=>marked.has(w))
 const pairs=[]
 // Prefer joining an omitted word to an idea already used. Rotate through
 // every possible pair without changing the upcoming random draw.
 for(let shift=0;shift<used.length;shift++){
   missing.forEach((w,i)=>pairs.push([w,used[(i+shift)%used.length]]))
 }
 for(const words of [missing,used]){
   for(let i=0;i<words.length;i++){
     for(let j=i+1;j<words.length;j++)pairs.push([words[i],words[j]])
   }
 }
 return pairs
}
function bridgeFocus({pair:[a,b],index}){
 const word=connectors[index][0]
 return t(`Link “${a}” and “${b}” with “${word}”.`,`用“${word}”把“${a}”和“${b}”连起来。`)
}
function showBridge(stage,q,round,marked,retry){
 const original=$('.result-in',stage),top=stage.scrollTop
 const view=document.createElement('div')
 view.className='bridge-panel'
 const pairs=pairsFor(round,marked)
 let pair=0,index=0
 view.innerHTML=`<h2 tabindex="-1">${t('Link two words','把两个词连起来')}</h2>
 <p class="bridge-question">${esc(q)}</p>
 <p>${t('Use both words in one sentence that answers the question.','用一句话回答上面的问题，两个词都要用到。')}</p>
 <div class="bridge-words" role="status"></div>
 <div class="link-choices" role="group" aria-label="${t('Connecting word','选择连接词')}">${connectors.map(([part],i)=>`<button type="button" data-link="${i}" aria-pressed="false">${part}</button>`).join('')}</div>
 <p class="bridge-hint" aria-live="polite"></p>
 <div class="bridge-extra">
  <button type="button" class="bridge-cycle">${icon('shuffle')}${t('Change pair','换两个词')}</button>
  <details><summary>${t('Example','示例')}</summary><p></p></details>
 </div>
 <button type="button" class="btn bridge-play">${icon('rotate-ccw')}${t('Retry all five with this link','用这个连接词再练五词串讲')}</button>
 <button type="button" class="bridge-return">${icon('arrow-left')}${t('Back to review','返回回顾')}</button>`
 function render(){
   const [first,second]=pairs[pair]
   $('.bridge-words',view).innerHTML=`<b>${esc(first)}</b><span>${connectors[index][0]}</span><b>${esc(second)}</b>`
   $$('[data-link]',view).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))
   $('.bridge-hint',view).textContent=connectors[index][1]
   $('details p',view).textContent=connectors[index][2]
 }
 $$('[data-link]',view).forEach((b,i)=>b.onclick=()=>{index=i;render();window.stmCue?.('tap')})
 $('.bridge-cycle',view).onclick=()=>{pair=(pair+1)%pairs.length;render();window.stmCue?.('tap')}
 $('.bridge-play',view).onclick=()=>retry({pair:pairs[pair],index})
 $('.bridge-return',view).onclick=()=>{
   stage.replaceChildren(original);stage.scrollTop=top
   $('.link-words',original).focus({preventScroll:true})
 }
 stage.replaceChildren(view)
 render();stage.scrollTop=0;$('h2',view).focus({preventScroll:true})
}

let running
function launch(current,previous=null){
 const {q,other,round,seconds,topic,prep}=current,marked=new Set()
 let ended=false,elapsed=0,stageRef
 const focus=previous?.focus||''
 const bridge=previous?.bridge
 let ending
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
   function retry(newBridge){
     const next={size:marked.size,seconds:elapsed,check:ending,focus:newBridge?bridgeFocus(newBridge):goal(ending),bridge:newBridge}
     stop()
     launch(current,next)
   }
   stage.addEventListener('click',ev=>{
     const check=ev.target.closest('[data-ending]')
     if(check){
       $$('[data-ending]',stage).forEach(btn=>btn.setAttribute('aria-pressed',String(btn===check)))
       ending=check.dataset.ending
       $('.word-advice',stage).textContent=advice(ending==='yes')
       window.stmCue?.('tap')
       return
     }
     if(ev.target.closest('.link-words'))showBridge(stage,q,round,marked,retry)
     if(ev.target.closest('.retry-words'))retry()
   })
  },
  tick(s){elapsed=Math.min(seconds,Math.ceil(s.elapsed))},
  finish(){
   if(!ended)elapsed=seconds
   queueMicrotask(()=>{
     if(!stageRef?.isConnected)return
     track(stageRef,round,marked,n=>{
       $('.word-summary b',stageRef).textContent=usedCount(n)+' · '+time(elapsed)
       $('.word-advice',stageRef).textContent=advice(ending===undefined?undefined:ending==='yes')
       if(bridge)$('.bridge-recap',stageRef).textContent=bridgeReview()
     })
     const btn=$('.again',stageRef)
     if(btn){
       btn.innerHTML=icon('shuffle')+t('New draw','换题换词')
       btn.setAttribute('aria-label',t('New draw with a different question and five new words','换题换词，抽一道新题和五个新词'))
     }
     const settings=$('.settings',stageRef)
     if(settings)settings.textContent=t('Settings','返回设置')
   })
   return `<p class="word-summary"><b role="status">${usedCount(marked.size)} · ${time(elapsed)}</b>${previous?`<span>${t('Last try','上次')} ${previous.size} / 5 · ${time(previous.seconds)}${previous.check==='yes'?t(' · Clear ending',' · 结尾扣题'):previous.check==='no'?t(' · Rework ending',' · 结尾待改'):''}</span>`:''}</p>
   <p class="recap-question">${esc(q)}</p>
   <p class="mark-note" id="mark-note">${t('Tap a word to correct your marks.','点词语可勾选或取消。')}</p>
   <div class="tokens" role="group" aria-labelledby="mark-note">${tokens(round,marked)}</div>
   ${bridge?`<p class="bridge-recap">${esc(bridgeReview())}</p>`:''}
   <fieldset class="ending-check"><legend>${t('Did your ending answer the question?','最后一句话回答了问题吗？')}</legend>
   <button type="button" data-ending="yes" aria-pressed="false">${t('Yes','回答了')}</button>
   <button type="button" data-ending="no" aria-pressed="false">${t('Not yet','还没有')}</button></fieldset>
   <p class="word-advice" role="status">${esc(advice())}</p>
   <div class="word-actions">
   <button type="button" class="btn retry-words">${icon('rotate-ccw')}${t('Retry these five','重讲五个词')}</button>
   <button type="button" class="btn link-words">${t('Link two words','连词造句')}</button></div>`
  }
 })
 function bridgeReview(){
   const [a,b]=bridge.pair,join=connectors[bridge.index][0]
   if(!marked.has(a)||!marked.has(b))return bridgeFocus(bridge)
   return t(`Try a shorter sentence linking “${a}” and “${b}” with “${join}”.`,`用“${join}”把“${a}”和“${b}”连起来，试着再说得简短些。`)
 }
 function goal(check){
   if(check==='no')return t('Save the last sentence for a direct answer.','最后一句用来直接回答问题。')
   const missed=round.find(w=>!marked.has(w))
   if(missed)return t(`Use “${missed}” in your first sentence.`,`第一句就用上“${missed}”。`)
   return t(`Start with “${[...marked].at(-1)}” this time.`,`这次用“${[...marked].at(-1)}”开头。`)
 }
 function advice(direct){
   if(direct===false)return t('Try closing with “That’s why…” and give your answer in one sentence.','试着用“所以……”开头，用一句话回答问题。')
   const missed=round.find(w=>!marked.has(w))
   if(missed||!direct)return goal()
   return goal()+' '+t('Keep your ending.','保留刚才的结尾。')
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
