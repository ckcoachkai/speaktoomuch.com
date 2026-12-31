import {$,$$,esc,icon,shuffled,shuffleBag,options,val,startBtn,time} from '../assets/base.js'
import {runRound} from '../assets/round.js'
import {feelings,words,lines} from './deck.js'
const host=$('#app')
const cards=feelings.flatMap(([group,rows],i)=>rows.map(([name,context])=>({name,context,i})))
const draw={word:shuffleBag(words),phrase:shuffleBag(lines)}
const colors=['#ffea00','#c8f2d8','#e2d7ff','#c6e6ff','#d6dffa','#ffd1b4']
host.innerHTML=`<p class="lead">Say the same line every time the feeling changes. Try a pause, stretch one word or change your pitch.</p>
 <div class="stage-config line-setup">
 <div><div class="line-board board">
 <span class="chip">Your line</span><h2 id="line" aria-live="polite"></h2>
 <button id="shuffle" class="btn small">${icon('shuffle')} New line</button></div>
 <div class="tips">${icon('mic')} <span>Imagine who you’re talking to. Can a partner guess the feeling with their eyes closed?</span></div></div>
 <div class="settings-stack">
 ${options('kind','What will you say?',[['word','One word'],['phrase','Short phrase'],['custom','My own']],'phrase')}
 <div class="group" id="custom" hidden><label for="mine">Your word or phrase</label><input id="mine" type="text" maxlength="110" placeholder="Enter a line to repeat"></div>
 ${options('pace','Seconds per feeling',[4,6,8,12].map(n=>[n,n+'s']),8)}
 ${options('howmany','Feelings per round',[[5,5],[10,10],[20,20],['all','All']],10)}
 <details class="feel-pick"><summary>Choose feelings <span id="pool"></span></summary><div class="pool-actions"><button id="every">Select all</button><button id="none">Clear</button></div>
 ${feelings.map(([title,group],i)=>`<fieldset><legend>${title}</legend><div>${group.map(([name])=>`<label><input type="checkbox" name="chosen" value="${name}" checked><span>${name}</span></label>`).join('')}</div></fieldset>`).join('')}</details>
 <div class="primary">${startBtn('Start practice')}<p class="hint" role="status" id="expect"></p></div>
 </div></div>
 <p class="tips">${icon('scan-face')}<span>Want to see your expressions too? Try <a href="../mirror/">Expression Mirror</a> with your camera. This exercise needs no camera or microphone.</span></p>`
let text=''
const selected=()=>new Set($$('input[name=chosen]:checked').map(b=>b.value))
const count=n=>Math.min(n,Number(val('howmany'))||n)
function update(){
 const n=selected().size,k=count(n),seconds=Number(val('pace'))*k
 const valid=!!text&&n>0
 $('#pool').textContent=n+' / '+cards.length
 $('#line').textContent=text?'“'+text+'”':'Your line goes here'
 $('#start').disabled=!valid
 $('#expect').textContent=!n?'Choose at least one feeling.':!text?'Type your own line to start.':`${k} feeling${k===1?'':'s'} · ${time(seconds)} of practice after a 5-second countdown.`
}
function choose(){
 const kind=val('kind'),own=kind==='custom'
 $('#custom').hidden=!own;$('#shuffle').hidden=own
 text=own?$('#mine').value.trim():draw[kind]()
 update()
}
$('#shuffle').onclick=choose
$('#mine').oninput=choose
$$('input[name=kind]').forEach(el=>el.onchange=choose)
$$('input[name=pace],input[name=howmany],input[name=chosen]').forEach(el=>el.onchange=update)
function setAll(v){$$('input[name=chosen]').forEach(el=>el.checked=v);update()}
$('#every').onclick=()=>setAll(true);$('#none').onclick=()=>setAll(false)
// A video lesson can suggest one of these lines. Never hydrate user content from a link.
const practice=new URL(location.href).searchParams.get('practice')
const examples=new Map([['voices','I’ll be there.'],['door','Open up.'],['stress','You said it was today.'],['no','No.']])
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

function start(){
 const set=selected(),n=count(set.size),cues=shuffled(cards.filter(c=>set.has(c.name))).slice(0,n),pace=Number(val('pace'))
 if(!n||!text)return
 let at=-1,last=-1
 const script=esc(text)
 runRound({title:'New Feeling',seconds:n*pace,theme:'feeling-round',again:()=>{choose();start()},
  setup(stage,{skip}){
    stage.innerHTML=`<div class="cue-wrap"><div class="cue-box" aria-live="polite" aria-atomic="true"><strong id="feeling"></strong><p id="scene"></p></div>
    <h2>“${script}”</h2><div class="cue-progress"><span></span></div>
    <div class="cue-controls"><b id="position"></b><span id="seconds"></span><button class="btn small" id="advance"></button></div></div>`
    $('#advance',stage).onclick=()=>skip((at+1)*pace)
  },
  tick({elapsed},stage){
    const i=Math.floor(elapsed/pace),next=Math.ceil(pace-elapsed%pace)
    if(at!==i){
      at=i;const c=cues[i]
      $('#feeling',stage).textContent=c.name
      $('.cue-box',stage).style.background=colors[c.i]
      $('#scene',stage).textContent=c.context
      $('#position',stage).textContent=(i+1)+' of '+n
      $('#advance',stage).innerHTML=(i===n-1?'Finish':'Next')+' '+icon('skip-forward')
    }
    $('.cue-progress span',stage).style.transform='scaleX('+(1-(elapsed%pace)/pace)+')'
    if(next!==last){last=next;$('#seconds',stage).textContent=next+'s'}
  },
  finish:()=>`<p>One line · ${n} feeling${n===1?'':'s'}</p><div class="feel-recap">${cues.map(c=>`<span class="chip" style="background:${colors[c.i]}">${c.name}</span>`).join('')}</div><p>${n===1?'Say it again at half speed. What changed?':'Which two sounded most alike? Repeat them and change only the pause.'}</p>`
 })
}
$('#start').onclick=start
