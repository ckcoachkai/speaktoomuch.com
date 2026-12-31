import {$,$$,icon,esc} from '../assets/base.js'
const clips=[
 {id:'u9KxE4Kv9A8',name:'Greta Thunberg at the UN',channel:'United Nations',title:'Greta Thunberg at the Climate Action Summit 2019',skill:'Pauses and emphasis',color:'#c9eedb',art:'speech',
  notice:'Listen for a repeated phrase. How does the silence around it change what you hear the second time?',
  try:'Choose one sentence from your speech. Say it once as a question, pause for two beats, then say it as a decision.',link:'studio',tool:'Speech Builder'},
 {id:'FVmAEezr6ao',name:'100 different voices',channel:'Improve Your Voice',title:'How To Create 100 Distinctly Different Voices',skill:'Vocal variety',color:'#e2d7ff',art:'volume-2',
  notice:'When one voice becomes another, which change do you notice first? Listen separately for speed, pitch and the length of each vowel.',
  try:'Say “I’ll be there” as three different people. Change only the pace first. Then keep the pace and change the pitch.',link:'emotions',tool:'Same Line, New Feeling'},
 {id:'eomhW5MLGWA',name:'ProZD in the recording booth',channel:'ProZD',title:'What recording voice acting sounds like',skill:'Commitment to a character',color:'#ffd8c3',art:'mic',
  notice:'Listen for the instant you can tell what a character wants. Can you hear the physical effort even with your eyes closed?',
  try:'Imagine someone on the other side of a locked door. Say “Open up” to ask for a favor, give a warning, then share good news.',link:'emotions',tool:'Same Line, New Feeling'},
 {id:'bY73vFGhSVk',name:'Zootopia at the DMV',channel:'Walt Disney Animation Studios',title:'Zootopia Official US Sloth Trailer',skill:'Comic timing',color:'#cbe8ff',art:'clock-3',
  notice:'Watch how the wait for an answer affects the person asking the question. Where does the joke land?',
  try:'Tell a short story with two characters. Give one a deadline and let the other take all the time in the world. Make their rhythms easy to hear.',link:'pictures',tool:'Picture Stories'},
 {id:'b0IzJEifSDo',name:'One sentence, four readings',channel:'Daily Vitamin with Dori',title:'4 Ways to Say the Same Sentence | Voice Exercise #1',skill:'Word stress',color:'#fff09c',art:'message-circle',
  notice:'Which word gets the most weight in each reading? Try tapping a finger on that word.',
  try:'Repeat “You said it was today.” Stress “you,” then “said,” then “today.” What question does each version seem to answer?',link:'emotions',tool:'Same Line, New Feeling'},
 {id:'oABXpeOfHiI',name:'50 ways to say “No”',channel:'Kevin Parry',title:'50 Ways to Say No',skill:'Emotional contrast',color:'#ffd4e6',art:'smile',
  notice:'Watch the moment before each “no.” Which movement gives away the answer first? Compare the timing of two versions that feel very different.',
  try:'Keep just the word “No.” Say it with relief, then with disappointment. Repeat the pair without changing your volume.',link:'emotions',tool:'Same Line, New Feeling'},
 {id:'iGYavFom_ls',name:'128 facial expressions',channel:'Augmented Actor',title:'128 Emotions Expressed by an Actor',skill:'Facial expression',color:'#d5eeff',art:'scan-face',
  notice:'This example is silent. Pick two similar expressions. Look for one small change around the eyes, eyebrows or mouth.',
  try:'Try surprise and curiosity in the mirror. Repeat with a smaller movement, then add a line of dialogue. Which details would still be visible from the back of the room?',link:'mirror',tool:'Expression Mirror'}
]
const drills={FVmAEezr6ao:'voices',eomhW5MLGWA:'door',b0IzJEifSDo:'stress',oABXpeOfHiI:'no'}
const host=$('#app'),index=()=>Math.max(0,clips.findIndex(c=>c.id===new URL(location.href).searchParams.get('clip')))
host.innerHTML=`<p class="lead">Watch a short example, listen for one choice and try it in your own voice.</p>
 <label class="clip-jump">Choose a clip<select id="clip-choice">${clips.map((c,i)=>`<option value="${i}">${i+1} · ${c.name}</option>`).join('')}</select></label>
 <div class="viewing"><div class="view-left" id="lesson" tabindex="-1"></div>
 <aside class="queue"><h2>Seven clips to practice with</h2>${clips.map((c,i)=>`<button class="clip" data-i="${i}"><span style="background:${c.color}">${icon(c.art)}</span><span><b>${c.name}</b><small>${c.channel}</small></span>${icon('play')}</button>`).join('')}
 <p class="fine">Only loading a video connects to YouTube. If playback is unavailable here, use the YouTube link under the player.</p></aside></div>`
function lesson(n,scroll){
 const c=clips[n],left=$('#lesson')
 $('#clip-choice').value=String(n)
 $$('.clip').forEach((b,i)=>b.setAttribute('aria-pressed',n===i))
 left.innerHTML=`<div class="player" style="--poster:${c.color}"><div class="poster">
 <div class="poster-top">${icon(c.art)} ${c.skill}</div>
 <strong>${c.name}</strong><button class="btn dark" id="load-video">${icon('play')} Load video</button>
 </div></div>
 <div class="video-meta"><div><h2>${esc(c.title)}</h2><p class="fine">${c.channel}</p></div>
 <a class="text-link" href="https://www.youtube.com/watch?v=${c.id}" rel="noopener" target="_blank">Watch on YouTube ${icon('arrow-up-right')}</a></div>
 <div class="coaching"><h3>What to notice</h3><p>${c.notice}</p><h3>Try it yourself</h3><p>${c.try}</p>
 <a class="btn" href="../${c.link}/${drills[c.id]?'?practice='+drills[c.id]:''}">${c.tool} ${icon('arrow-right')}</a>
 ${c.id==='oABXpeOfHiI'?'<p class="fine extra-example">For a full sentence, compare <a href="https://www.youtube.com/watch?v=AqOdzvIGwsI" rel="noopener" target="_blank">Shubham Singhvi’s 15 readings in Hindi</a>.</p>':''}</div>`
 $('#load-video').onclick=()=>{
  const frame=document.createElement('iframe')
  frame.title=c.title+' — '+c.channel
  frame.referrerPolicy='strict-origin-when-cross-origin'
  frame.allow='encrypted-media; picture-in-picture; fullscreen'
  frame.allowFullscreen=true
  frame.src='https://www.youtube-nocookie.com/embed/'+c.id+'?playsinline=1&rel=0'
  $('.player').replaceChildren(frame)
  frame.focus({preventScroll:true})
 }
 if(scroll){left.focus({preventScroll:true});left.scrollIntoView({block:'start',behavior:'instant'})}
}
$$('.clip').forEach((b,i)=>b.onclick=()=>{
 if(index()!==i){const url=new URL(location.href);url.searchParams.set('clip',clips[i].id);history.pushState(null,'',url);lesson(i,true)}
 else $('#lesson').scrollIntoView({block:'start'})
})
window.addEventListener('popstate',()=>lesson(index(),false))
$('#clip-choice').onchange=e=>$$('.clip')[Number(e.target.value)].click()
lesson(index(),false)
