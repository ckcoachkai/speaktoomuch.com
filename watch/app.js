import {$,$$,icon,esc} from '../assets/base.js'
const t=window.stmT || ((en)=>en)
const clips=[
 {id:'u9KxE4Kv9A8',name:t("Greta Thunberg at the UN", "格蕾塔·通贝里在联合国演讲"),channel:t("United Nations", "联合国"),title:t("Greta Thunberg at the Climate Action Summit 2019", "格蕾塔·通贝里在 2019 年气候行动峰会上的演讲"),skill:t("Pauses and emphasis", "停顿与重音"),color:'#00e9ad',art:'speech',
  notice:t("Listen for a repeated phrase. How does the silence around it change what you hear the second time?", "找出一句重复出现的话。第二次听到这句话时，前后的停顿让你有了什么不同的感受？"),
  try:t("Choose one sentence from your speech. Say it once as a question, pause for two beats, then say it as a decision.", "从演讲稿里选一句话。先用提问的语气说一遍，停两拍，再用下定决心的语气说一遍。"),link:'studio',tool:t("Speech Builder", "演讲稿助手")},
 {id:'FVmAEezr6ao',name:t("100 different voices", "100 种不同的声音"),channel:"Improve Your Voice",title:t("How To Create 100 Distinctly Different Voices", "如何演绎 100 种截然不同的声音"),skill:t("Vocal variety", "声音的变化"),color:'#b1f800',art:'volume-2',
  notice:t("When one voice becomes another, which change do you notice first? Listen separately for speed, pitch and the length of each vowel.", "换一种声音时，你最先听出什么变化？分别留意语速、音调高低和每个元音的长短。"),
  try:t("Say “I’ll be there” as three different people. Change only the pace first. Then keep the pace and change the pitch.", "扮演三个不同的人，分别说“我会去的”。先只改变语速，再保持语速不变，试着改变音调高低。"),link:'emotions',tool:t("Same Line, New Feeling", "同一句话，不同情绪")},
 {id:'eomhW5MLGWA',name:t("ProZD in the recording booth", "ProZD 在录音棚里"),channel:"ProZD",title:t("What recording voice acting sounds like", "在录音棚里听配音是什么感觉"),skill:t("Commitment to a character", "投入角色"),color:'#ff8a00',art:'mic',
  notice:t("Listen for the instant you can tell what a character wants. Can you hear the physical effort even with your eyes closed?", "从哪一刻起，你能听出角色想要什么？闭上眼睛，你还能听出角色在用力吗？"),
  try:t("Imagine someone on the other side of a locked door. Say “Open up” to ask for a favor, give a warning, then share good news.", "想象一扇锁着的门后有人。说三遍“开门”，先是想请人帮忙，再是要发出警告，最后是想分享好消息。"),link:'emotions',tool:t("Same Line, New Feeling", "同一句话，不同情绪")},
 {id:'bY73vFGhSVk',name:t("Zootopia at the DMV", "《疯狂动物城》里的车管所"),channel:t("Walt Disney Animation Studios", "华特迪士尼动画工作室"),title:t("Zootopia Official US Sloth Trailer", "《疯狂动物城》美版官方预告片（树懒篇）"),skill:t("Comic timing", "喜剧节奏"),color:'#63deff',art:'clock-3',
  notice:t("Watch how the wait for an answer affects the person asking the question. Where does the joke land?", "看看提问的人在等回答时有什么变化。哪一刻最让你想笑？"),
  try:t("Tell a short story with two characters. Give one a deadline and let the other take all the time in the world. Make their rhythms easy to hear.", "讲一个有两个角色的小故事。一个得赶在限时内完成任务，另一个却慢条斯理。让人一听就能分辨他们的节奏。"),link:'pictures',tool:t("Picture Stories", "看图讲故事")},
 {id:'b0IzJEifSDo',name:t("One sentence, four readings", "一句话，四种读法"),channel:"Daily Vitamin with Dori",title:t("4 Ways to Say the Same Sentence | Voice Exercise #1", "同一句话的 4 种说法 · 声音练习第 1 课"),skill:t("Word stress", "句中重音"),color:'#ffe000',art:'message-circle',
  notice:t("Which word gets the most weight in each reading? Try tapping a finger on that word.", "每次读得最重的是哪个词？听到这个词时，试着用手指轻敲一下。"),
  try:t("Repeat “You said it was today.” Stress “you,” then “said,” then “today.” What question does each version seem to answer?", "把“你说的是今天”说三遍。依次重读“你”“说”和“今天”。每种读法听起来像在回答什么问题？"),link:'emotions',tool:t("Same Line, New Feeling", "同一句话，不同情绪")},
 {id:'oABXpeOfHiI',name:t("50 ways to say “No”", "说“不”的 50 种方式"),channel:"Kevin Parry",title:t("50 Ways to Say No", "说“不”的 50 种方式"),skill:t("Emotional contrast", "情绪对比"),color:'#ff73ab',art:'smile',
  notice:t("Watch the moment before each “no.” Which movement gives away the answer first? Compare the timing of two versions that feel very different.", "留意每次说“不”之前的那一瞬间。哪个动作最先透露了答案？选两种感觉很不一样的说法，比较它们的节奏。"),
  try:t("Keep just the word “No.” Say it with relief, then with disappointment. Repeat the pair without changing your volume.", "只说一个“不”字。先如释重负地说，再失望地说。保持音量不变，把两种说法再试一遍。"),link:'emotions',tool:t("Same Line, New Feeling", "同一句话，不同情绪")},
 {id:'iGYavFom_ls',name:t("128 facial expressions", "128 种面部表情"),channel:"Augmented Actor",title:t("128 Emotions Expressed by an Actor", "一位演员演绎的 128 种情绪"),skill:t("Facial expression", "面部表情"),color:'#77a6ff',art:'scan-face',
  notice:t("This example is silent. Pick two similar expressions. Look for one small change around the eyes, eyebrows or mouth.", "这段示范没有声音。选两个相似的表情，看看眼睛、眉毛或嘴巴周围有什么细微差别。"),
  try:t("Try surprise and curiosity in the mirror. Repeat with a smaller movement, then add a line of dialogue. Which details would still be visible from the back of the room?", "对着镜子做出惊讶和好奇的表情。把动作幅度缩小再试一次，然后加一句台词。坐在最后一排的人还能看清哪些细节？"),link:'mirror',tool:t("Expression Mirror", "表情镜")}
]
const drills={FVmAEezr6ao:'voices',eomhW5MLGWA:'door',b0IzJEifSDo:'stress',oABXpeOfHiI:'no'}
const host=$('#app'),index=()=>Math.max(0,clips.findIndex(c=>c.id===new URL(location.href).searchParams.get('clip')))
host.innerHTML=`<p class="lead">${t("Watch a short example, listen for one choice and try it in your own voice.", "看一段示范，听出一个表达技巧，再用自己的声音试一试。")}</p>
 <label class="clip-jump">${t("Choose a clip", "选择视频")}<select id="clip-choice">${clips.map((c,i)=>`<option value="${i}">${i+1} · ${c.name}</option>`).join('')}</select></label>
 <div class="viewing"><div class="view-left" id="lesson" tabindex="-1"></div>
 <aside class="queue"><h2>${t("Seven clips to practice with", "7 段跟练视频")}</h2>${clips.map((c,i)=>`<button class="clip" data-i="${i}"><span style="background:${c.color}">${icon(c.art)}</span><span><b>${c.name}</b><small>${c.channel}</small></span>${icon('play')}</button>`).join('')}
 </aside></div>`
function lesson(n,scroll){
 const c=clips[n],left=$('#lesson')
 left.setAttribute('role','region')
 left.setAttribute('aria-label',c.name)
 $('#clip-choice').value=String(n)
 $$('.clip').forEach((b,i)=>b.setAttribute('aria-pressed',n===i))
 left.innerHTML=`<div class="player" style="--poster:${c.color}"><div class="poster">
 <div class="poster-top">${icon(c.art)} ${c.skill}</div>
 <strong>${c.name}</strong><button class="btn dark" id="load-video">${icon('play')} ${t("Load video", "加载视频")}</button>
 </div></div>
 <div class="video-meta"><div><h2>${esc(c.title)}</h2><p class="fine">${c.channel}</p></div>
 <a class="text-link" href="https://www.youtube.com/watch?v=${c.id}" rel="noopener" target="_blank">${t("Watch on YouTube", "在 YouTube 上观看")} ${icon('arrow-up-right')}</a></div>
 <p class="fine">${t("Only loading a video connects to YouTube. If playback is unavailable here, use the YouTube link under the player.", "只有加载视频时才会连接到 YouTube。如果这里无法播放，请使用播放器下方的 YouTube 链接。")}</p>
 <div class="coaching"><h3>${t("What to notice", "观察重点")}</h3><p>${c.notice}</p><h3>${t("Try it yourself", "自己试一试")}</h3><p>${c.try}</p>
 <a class="btn" href="../${c.link}/${drills[c.id]?'?practice='+drills[c.id]:''}">${c.tool} ${icon('arrow-right')}</a>
 ${c.id==='oABXpeOfHiI'?`<p class="fine extra-example">${t("For a full sentence, compare", "想听一整句话的不同说法，可以对比")} <a href="https://www.youtube.com/watch?v=AqOdzvIGwsI" rel="noopener" target="_blank">${t("Shubham Singhvi’s 15 readings in Hindi", "Shubham Singhvi 用印地语演绎的 15 种读法")}</a>${t(".","。")}</p>`:''}</div>`
 $('#load-video').onclick=()=>{
  const frame=document.createElement('iframe')
  frame.title=c.title+' — '+c.channel
  frame.referrerPolicy='strict-origin-when-cross-origin'
  frame.allow='encrypted-media; picture-in-picture; fullscreen'
  frame.allowFullscreen=true
  frame.src='https://www.youtube-nocookie.com/embed/'+c.id+'?playsinline=1&rel=0'+(window.stmLang==='zh'?'&hl=zh-CN&cc_lang_pref=zh-Hans':'')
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
