import {$,$$,read,esc,icon,shuffled,shuffleBag,options,durations,val,startBtn,retry} from '../assets/base.js'
import {runRound} from '../assets/round.js'

const host=$('#app'),zh=window.stmLang==='zh',t=(en,cn)=>zh?cn:en
const title=t('Five Random Words','五词即兴说')
$('main h1').textContent=title
const css=document.createElement('link')
css.rel='stylesheet'
css.href=new URL('refresh.css',import.meta.url).href
document.head.append(css)

const sample=t(['Shanghai','pilot','lemon','piano','thunder'],['上海','飞行员','柠檬','钢琴','雷声'])
const bankHint=t('A place, a person, two objects and a surprise from 5,000 words.','从 5,000 个词中抽一个地点、一个人物、两件物品，再加一个意想不到的词。')
const questionLabel=t('Table Topics','即兴问答')
const gradeLabel=i=>i===13?t('Adults','成人'):t('Grade '+i,i+' 年级')
const allGrades=t('All grades','全部年级')
const sampleHint=t('Tap a word to try it.','点一个词试试。')
const sampleDone=t('That’s five! Now bring it back to the trip.','五个词都用上了！最后再说说这趟旅行吧。')
const usedCount=n=>t(n+' of 5 marked as used','已用 '+n+' / 5 个词')
const initial=t('0 of 5 used · Tap a word to check it off.','已用 0 / 5 个词，用到哪个词就点一下。')

function tokens(words){
 return words.map((word,i)=>`<button type="button" data-n="${i}" aria-pressed="false">${icon('check')}${esc(word)}</button>`).join('')
}
function track(stage,words,marked,update){
 $$('.tokens button',stage).forEach(button=>button.onclick=()=>{
   const word=words[Number(button.dataset.n)],add=!marked.has(word)
   if(add)marked.add(word)
   else marked.delete(word)
   button.setAttribute('aria-pressed',String(add))
   // These are self-reported taps, never microphone detections.
   window.stmCue?.(marked.size===5?'success':'tap')
   update(marked.size)
 })
}

host.innerHTML=`<p class="lead">${t('Answer the question out loud. Tap each word as you work it into your answer.','开口回答问题，把五个词都用进去。每说到一个词，就点一下。')}</p>
<div class="stage-config">
 <div class="sample board">
  <span class="eyebrow">${icon('sparkles')}${t('Example round','试一试')}</span>
  <h2>${t('What makes a trip worth remembering?','什么样的旅行让人难忘？')}</h2>
  <div class="tokens samplewords">${tokens(sample)}</div>
  <p class="sample-count" role="status">${sampleHint}</p>
 </div>
 <div class="settings-stack">
  ${durations(120)}
  <div class="primary">${startBtn(t('Start countdown','开始倒计时'))}<p class="hint" id="preview" aria-live="polite"></p></div>
  <div class="group"><label for="deck">${t('Question bank','题库')}</label>
   <select id="deck"><option value="classic">${questionLabel} · ${t('365 questions','365 题')}</option><option value="all">${allGrades} · ${t('365 questions','365 题')}</option>${Array.from({length:13},(_,i)=>`<option value="${i+1}">${gradeLabel(i+1)}</option>`).join('')}</select>
  </div>
  <div>${options('draw',t('Words','抽词方式'),[['mix',t('Varied mix','分类抽取')],['any',t('Any five','随机抽取')]],'mix')}<p class="hint" id="wordtip">${bankHint}</p></div>
 </div>
</div>
<div class="tips">${icon('lightbulb')}<p><b>${t('Try a connection.','试着把词串起来。')}</b> ${t('“On my first trip to Shanghai, the pilot said the thunder would pass. Then someone behind me started playing a tiny piano.” What could the lemon change?','“第一次去上海，飞行员说雷声很快就会停。这时，后排有人弹起了一架小钢琴。”接下来，一颗柠檬会让故事发生什么变化？')}</p></div>`

track($('.sample'),sample,new Set(),n=>$('.sample-count').textContent=n===5?sampleDone:n?usedCount(n):sampleHint)
const start=$('#start')
start.disabled=true
start.setAttribute('aria-describedby','preview')
function update(){
 const deck=$('#deck').value
 const label=deck==='classic'?questionLabel:deck==='all'?allGrades:gradeLabel(Number(deck))
 $('#preview').textContent=label+' · '+t('5 seconds to get ready. Then your words appear.','准备 5 秒后显示题目和词语。')
 $('#wordtip').textContent=val('draw')==='mix'?bankHint:t('Five different words drawn freely from the whole bank.','从整个词库里随机抽出五个不同的词。')
}
$$('input[name="draw"],#deck').forEach(b=>b.onchange=update)
update()
async function load(){
 const [table,grade,words]=await Promise.all(['table.json','topics.json','words.json'].map(read))
 const allWords=Object.values(words).flat(),bags=new Map()
 const next={...Object.fromEntries(Object.entries(words).map(([k,a])=>[k,shuffleBag(a)])),any:shuffleBag(allWords)}
 function draw(){
   const deck=$('#deck').value
   if(!bags.has(deck))bags.set(deck,shuffleBag(deck==='classic'?table.map(q=>[q]):deck==='all'?grade:grade.filter(q=>q[1]===Number(deck))))
   const [en,,cn]=bags.get(deck)()
   const q=zh&&cn?cn:en,other=cn?(zh?en:cn):''
   const list=new Set()
   for(const k of val('draw')==='mix'?['object','where','who','object','wild']:Array(5).fill('any')){
     let w=next[k]()
     while(list.has(w))w=next[k]()
     list.add(w)
   }
   return {q,other,round:shuffled(list),seconds:Number(val('duration')),topic:deck==='classic'?questionLabel:deck==='all'?allGrades:gradeLabel(Number(deck))}
 }
 function launch(current=draw(),previous=null){
   const {q,other,round,seconds,topic}=current,marked=new Set()
   let ended=false
   runRound({title,seconds,theme:'word-round',again:()=>launch(),
   resultTitle:()=>ended?t('Round complete','本轮完成'):t('Time’s up!','时间到！'),
   setup(stage,{stop,skip}){
    stage.innerHTML=`<div class="word-play"><p class="eyebrow">${esc(topic)}</p><h2>${esc(q)}</h2>${other?`<details><summary lang="${zh?'en':'zh-Hans'}">${t('中文提示','English prompt')}</summary><p lang="${zh?'en':'zh-Hans'}">${esc(other)}</p></details>`:''}
    <div class="tokens">${tokens(round)}</div>
    <p class="counter" role="status">${initial}</p>
    <button type="button" class="btn dark finish-words" hidden>${icon('check')}${t('Finish round','完成本轮')}</button></div>`
    track(stage,round,marked,n=>{
      $('.counter',stage).textContent=n===5?t('All five! Bring your answer back to the question.','五个词都用上了！结尾再回到题目上。'):n?usedCount(n):initial
      $('.finish-words',stage).hidden=n!==5
    })
    $('.finish-words',stage).onclick=()=>{ended=true;skip(seconds)}
    stage.addEventListener('click',ev=>{
      if(!ev.target.closest('.retry-words'))return
      stop()
      launch(current,marked.size)
    })
   },
   finish(){
     const missed=round.filter(w=>!marked.has(w))
     const advice=missed.length?t(`Try starting with “${missed[0]}”. What could connect it to your next word?`,`试试用“${missed[0]}”开头。怎么把它和下一个词串起来？`):t('Try the same five in a different order. End by answering the question in one sentence.','换个顺序再说一次，结尾用一句话回答题目。')
     return `<p class="word-summary"><b>${usedCount(marked.size)}</b>${previous===null?'':`<span>${t('Last try','上次')} ${previous} / 5</span>`}</p>
     <p>${esc(q)}</p><div class="tokens">${round.map(w=>`<span class="${marked.has(w)?'used':''}">${marked.has(w)?'✓ ':''}${esc(w)}</span>`).join('')}</div>
     <p>${esc(advice)}</p><button type="button" class="btn retry-words">${icon('rotate-ccw')}${t('Retry these five','用这五个词再试一次')}</button>`
   }
   })
 }
 start.disabled=false
 start.onclick=()=>launch()
}
load().catch(()=>retry())
