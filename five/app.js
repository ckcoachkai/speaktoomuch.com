import {$,$$,read,esc,icon,shuffled,shuffleBag,options,durations,val,startBtn,retry} from '../assets/base.js'
import {runRound} from '../assets/round.js'
const host=$('#app')
host.innerHTML=`<p class="lead">When the countdown ends, answer the question and work all five words into your speech. Tap each word as you use it.</p>
<div class="stage-config">
 <div class="sample board"><span class="eyebrow">Example round</span><h2>What makes a trip worth remembering?</h2><div class="tokens samplewords">${['Shanghai','pilot','lemon','piano','thunder'].map(w=>`<span>${w}</span>`).join('')}</div></div>
 <div class="settings-stack"><div class="group"><label for="deck">Question bank</label>
 <select id="deck"><option value="classic">Table Topics · 365 questions</option><option value="all">All grades · 365 questions</option>${Array.from({length:13},(_,i)=>`<option value="${i+1}">${i===12?'Adults':'Grade '+(i+1)}</option>`).join('')}</select></div>
 ${durations(120)}
 <div>${options('draw','Words',[['mix','Varied mix'],['any','Any five']],'mix')}<p class="hint" id="wordtip">A person, a place, two things and a surprise from a bank of 5,000.</p></div>
 <div class="primary">${startBtn('Start countdown')}<p class="hint">Get ready for 5 seconds. Your words stay hidden until you start speaking.</p></div>
 </div>
</div>
<p class="tips">${icon('lightbulb')}<span><b>Try a connection.</b> “On my first trip to Shanghai, the pilot said the thunder would pass. Then someone behind me started playing a tiny piano.” What could the lemon change?</span></p>`
const start=$('#start')
start.disabled=true
$$('input[name="draw"]').forEach(b=>b.onchange=()=>$('#wordtip').textContent=val('draw')==='mix'?'A person, a place, two things and a surprise from a bank of 5,000.':'Five different words drawn freely from the whole bank.')
async function load(){
 const [table,grade,words]=await Promise.all(['table.json','topics.json','words.json'].map(read))
 const allWords=Object.values(words).flat(),bags={}
 const next={...Object.fromEntries(Object.entries(words).map(([k,a])=>[k,shuffleBag(a)])),any:shuffleBag(allWords)}
 function launch(){
   const deck=$('#deck').value,summary=Number(val('duration'))
   if(!bags[deck])bags[deck]=shuffleBag(deck==='classic'?table.map(t=>[t]):deck==='all'?grade:grade.filter(q=>q[1]===Number(deck)))
   const [q,,zh]=bags[deck]()
   const list=new Set()
   for(const k of val('draw')==='mix'?['object','where','who','object','wild']:Array(5).fill('any')){
     let w=next[k]();while(list.has(w))w=next[k]();list.add(w)
   }
   const round=shuffled(list), marked=new Set()
   runRound({title:'Five Random Words',seconds:summary,theme:'word-round',again:launch,
   setup(stage){
    stage.innerHTML=`<div class="word-play"><p class="eyebrow">Table Topics</p><h2>${esc(q)}</h2>${zh?`<details><summary>中文提示</summary><p lang="zh-Hans">${esc(zh)}</p></details>`:''}<div class="tokens">${round.map((w,i)=>`<button aria-pressed="false" data-n="${i}">${icon('check')}${esc(w)}</button>`).join('')}</div><p class="counter" aria-live="polite">0 of 5 used · Tap a word to check it off.</p></div>`
    $$('.tokens button',stage).forEach(b=>b.onclick=()=>{
      const w=round[Number(b.dataset.n)]
      if(marked.has(w))marked.delete(w);else marked.add(w)
      b.setAttribute('aria-pressed',String(marked.has(w)))
      $('.counter',stage).textContent=marked.size===5?'All five! Bring your answer back to the question.':marked.size+' of 5 marked as used'
    })
   },
   finish:()=>`<p>${esc(q)}</p><div class="tokens">${round.map(w=>`<span class="${marked.has(w)?'used':''}">${marked.has(w)?'✓ ':''}${esc(w)}</span>`).join('')}</div><p>${marked.size?marked.size+' of 5 checked off. ':''}Which word felt hardest to connect? Try your last sentence again with that word.</p>`
   })
 }
 start.disabled=false;start.onclick=launch
}
load().catch(()=>retry())
