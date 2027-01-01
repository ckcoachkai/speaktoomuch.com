import {$,$$,icon,options,val,startBtn,retry,t} from '../assets/base.js'
import {switchState} from '../pictures/transfer.js'
import {loadSlides,remember} from './deck.js'
import {play} from './play.js'
export {deck} from './deck.js'

const cue=()=>{try{window.stmCue?.('tap')}catch{}}
const title=t('Timed Photo Talk','限时换图演讲')
$('main h1').textContent=title
document.title=title+' · Speak Too Much'
$('meta[property="og:title"]').content=document.title
if(window.stmLang==='zh'){
 $$('meta[name="description"],meta[property="og:description"]').forEach(meta=>{
  meta.content='每 20 秒自动换一张照片，接着往下讲。讲完可任选前后两张照片，单练转场。'
 })
}

// Each focus has one prompt at a time, plus a short two-photo exercise on the result screen.
const stages=t([
 {
  label:'Describe',goal:'Make it vivid',how:'Say where you are, what’s happening and one detail people might miss.',
  cues:['Where are we?','Zoom in on one detail.','Leave us with one vivid image.'],
  pair:['Name one detail.','Spot a similarity or contrast.'],test:'I linked the photos with a detail.'
 },
 {
  label:'Link scenes',goal:'Tell one story',how:'Give someone a goal. Carry that person into each new scene and tell us how it ends.',
  cues:['What does your character want?','How did that lead here?','Did they get what they wanted?'],
  pair:['Set up a problem.','Start with “Because of that…”'],test:'I explained how one event led to the next.'
 },
 {
  label:'A memory',goal:'Tell a true story',how:'Pick a memory before you start. Use each photo to bring back a different moment.',
  cues:['Start with a real memory.','What does this remind you of?','Return to your first memory.'],
  pair:['Recall one moment.','Start with “That took me back to…”'],test:'I connected both photos to my memory.'
 },
 {
  label:'Emotion',goal:'Let us hear a change',how:'Tell us what someone could lose. Slow down when their feelings change.',
  cues:['What’s at stake?','Show a change in feeling.','How do they feel now?'],
  pair:['Choose a feeling.','Change your tone on the first word.'],test:'I changed my tone as the picture changed.'
 },
 {
  label:'Make a point',goal:'Persuade the audience',how:'Pick a message before you start. Turn each photo into a reason to believe it.',
  cues:['What do you want us to do?','Give one reason.','End with a clear request.'],
  pair:['Make one claim.','Start with “For example…”'],test:'I gave a concrete example of my point.'
 }
],[
 {
  label:'描述细节',goal:'讲得有画面感',how:'说清地点和正在发生的事，再补一个容易忽略的细节。',
  cues:['这是哪里？','细说一个局部。','用一个鲜明的画面收尾。'],
  pair:['说出一个细节。','找出相似或不同之处。'],test:'我用细节串起了两张图。'
 },
 {
  label:'串联情节',goal:'把故事讲下去',how:'给主角一个目标。每换一张图，让故事往前走一步，最后说出结局。',
  cues:['主角想做什么？','上一幕怎样引出了这一幕？','主角如愿了吗？'],
  pair:['让主角遇到难题。','用“正因为这样……”开头。'],test:'我说清了两件事的因果关系。'
 },
 {
  label:'讲段往事',goal:'讲自己的经历',how:'开始前想好一段往事。借每张照片，讲出其中一个片段。',
  cues:['从一段真实经历讲起。','这让你想起了什么？','回到最初的记忆。'],
  pair:['回忆一个瞬间。','用“这让我想起了……”开头。'],test:'我把两张照片都和往事联系起来了。'
 },
 {
  label:'表达情绪',goal:'让人听出情绪变化',how:'讲清主角可能失去什么。情绪出现转折时，放慢语速。',
  cues:['主角在乎什么？','用语气表现情绪变化。','现在主角的心情如何？'],
  pair:['选一种情绪开口。','从第一个字开始换语气。'],test:'换图时，我也换了语气。'
 },
 {
  label:'说服听众',goal:'围绕一个观点讲',how:'先想好要说服听众接受什么。每换一张照片，就补充一个理由。',
  cues:['你希望听众做什么？','给出一个理由。','用明确的请求收尾。'],
  pair:['说出一个观点。','用“举个例子……”开头。'],test:'我用具体例子说明了观点。'
 }
])
const lengths=[60,120,180,240,300,360,400,420,480,540,600]
const host=$('#app'),getSeconds=()=>Number($('#length').value)
const ready=t('Photos appear after a 3-second countdown.','倒计时 3 秒后，第一张照片才会出现。')
let loading,round

function timeOption(n){
 const timing=n===400?t('6m 40s · Classic 20 × 20','6 分 40 秒 · 经典 20 × 20')
  :t(`${n/60} min · ${n/20} photos`,`${n/60} 分钟 · ${n/20} 张照片`)
 return `<option value="${n}" ${n===120?'selected':''}>${timing}</option>`
}

function setup(){
 host.innerHTML=`<p class="lead">${t('Talk about each photo out loud. A new one appears every <b>20 seconds</b>.','看图开讲。每 <b>20 秒</b>自动换图，跟着新画面继续说。')}</p>
 <div class="pecha-start">
  <div class="level-list">${options('level',t('What will you practice?','今天练什么？'),stages.map((s,i)=>[i,`<b aria-hidden="true">${i+1}</b>${s.label}`]),0)}</div>
  <div class="coach-cue" aria-live="polite" aria-atomic="true"></div>
  <div class="group"><label for="length">${t('Speaking time','演讲时长')}</label><select id="length">${lengths.map(timeOption).join('')}</select></div>
  <div class="primary">
   ${startBtn(t('Start photo talk','开始看图演讲'))}
   <button class="btn cancel" hidden>${icon('x')} ${t('Cancel loading','取消加载')}</button>
   <p class="hint" id="loading" role="status">${ready}</p>
  </div>
 </div>`
 function show(){
  const i=Number(val('level')),s=stages[i]
  $('.coach-cue').innerHTML=`<div><span class="eyebrow">${t('Focus '+(i+1),'练习 '+(i+1))}</span><h2>${s.goal}</h2></div><p>${s.how}</p>`
 }
 const params=new URL(location.href).searchParams
 const restored=switchState('pecha',()=>({stage:Number(val('level'))+1,seconds:getSeconds()}))
 const stage=Number(restored?.stage??params.get('stage')),seconds=Number(restored?.seconds??params.get('seconds'))
 if(Number.isInteger(stage)&&stage>=1&&stage<=stages.length)$$('input[name=level]')[stage-1].checked=true
 if(lengths.includes(seconds))$('#length').value=String(seconds)
 $$('input[name=level]').forEach(b=>b.onchange=()=>{show();cue()})
 show()
 $('#start').onclick=start
 $('#start').setAttribute('aria-describedby','loading')
 $('.cancel').onclick=cancel
 document.addEventListener('keydown',e=>{
  if(loading&&e.key==='Escape')cancel()
 })
 window.addEventListener('pagehide',()=>{
  if(loading)cancel()
  round?.close()
 })
}

function switchControls(busy,text){
 $('#start').hidden=busy
 $('.cancel').hidden=!busy
 $$('input[name=level],#length').forEach(el=>el.disabled=busy)
 $('#loading').textContent=text
 $(busy?'.cancel':'#start').focus({preventScroll:true})
}
function cancel(){
 loading?.abort()
 loading=null
 switchControls(false,ready)
}

async function start(){
 if(loading||round)return
 const request=loading=new AbortController()
 const timeout=setTimeout(()=>request.abort(),60000)
 const focus=stages[Number(val('level'))],needed=getSeconds()/20
 switchControls(true,t('Preparing photos…','正在准备照片…'))
 cue()
 try{
  const slides=await loadSlides(needed,request.signal,done=>{
   if(loading===request)$('#loading').textContent=t(`Loading ${done} of ${needed} photos…`,`正在加载第 ${done} 张，共 ${needed} 张…`)
  })
  if(loading!==request)return
  if(!slides||request.signal.aborted)throw Error('Photo load timed out')
  remember(slides)
  switchControls(false,ready)
  play(slides,focus,start,handle=>{round=handle})
 }catch{
  if(loading!==request)return
  request.abort()
  switchControls(false,t('Photos didn’t load. Check your connection and try again. The clock hasn’t started.','照片加载失败，请检查网络后重试。计时尚未开始。'))
 }finally{
  clearTimeout(timeout)
  if(loading===request)loading=null
 }
}
try{setup()}catch{retry()}
