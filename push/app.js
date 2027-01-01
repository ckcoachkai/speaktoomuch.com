(()=>{
'use strict';
// The site sets language synchronously, before this standalone player starts.
const ZH=window.stmLang==='zh';
const t=window.stmT||((en,zh)=>ZH?zh:en);
const locale=ZH?'zh-Hans':'en';
let translated=null;
async function loadTranslations(){
 if(!ZH)return;
 if(typeof Speak60Chinese==='undefined'){
  await new Promise((resolve,reject)=>{
   const node=document.createElement('script');
   node.src='./zh.js?v=2';
   node.onload=resolve;
   node.onerror=()=>reject(Error('Chinese practice data unavailable'));
   document.head.append(node);
  });
 }
 translated=Speak60Chinese;
}
const topicNames={
 q01:'好奇物件',q02:'意外来客',q03:'幻想旅行',q04:'五感体验',q05:'日常作息',q06:'趣味惊喜',q07:'传统习俗',q08:'拉近距离的36问',
 q09:'学习方法',q10:'个人成长',q11:'背后的原理',q12:'公平的规则',q13:'共享空间',q14:'轻重缓急',q15:'证据',q16:'科技与人工智能',
 q17:'大自然',q18:'城市与出行',q19:'美食',q20:'游戏与运动',q21:'艺术与设计',q22:'图书与电影',q23:'团队合作',q24:'公众演讲',
 q25:'科学',q26:'媒体',q27:'未来职业',q28:'两难选择',q29:'换个说法',q30:'小谜团',q31:'说服别人',
 places:'城市生活',mystery:'神秘事件',habits:'习惯',skills:'教你一招',travel:'旅行',community:'辩论',food:'美食',invention:'发明',
 values:'价值观',friendship:'朋友',work:'团队合作',art:'艺术创作',fantasy:'奇幻想象',business:'创业',nature:'大自然',advice:'提建议',
 past:'穿越时空',powers:'超能力',words:'打比方',memory:'回忆',trips:'动物出游',pets:'趣味宠物',yummy:'美食趣事',teams:'新朋友',
 found:'失物招领',design:'动手做',snacks:'野餐',helpers:'帮帮忙',gifts:'礼物',share:'分享'
};
const familyName=i=>t(Speak60Questions.families[i],['即兴话题','人际关系','ESDP 风格','挑战题','快问快答'][i]);
const topicName=(id,name)=>t(name,topicNames[id]||name);
// Word-sized runs help Chinese labels wrap naturally in both the drawing
// animation and the finished card. Keep closing punctuation with its word.
let segmenter;
try{if(ZH&&Intl.Segmenter)segmenter=new Intl.Segmenter('zh-Hans',{granularity:'word'})}catch{}
function chineseRuns(text){
 if(!segmenter)return Array.from(text);
 const words=[];
 let lead='';
 for(const {segment:s} of segmenter.segment(text)){
  if(/^[“‘《【（(]$/.test(s)){lead+=s;continue}
  if(words.length&&/^[，。！？、；：…’”》】）).,?!%]$/.test(s)){words[words.length-1]+=s;continue}
  if(words.length&&!lead&&/^[吗呢吧了的得着过]$/.test(s)&&words.at(-1).length<4){words[words.length-1]+=s;continue}
  words.push(lead+s);lead='';
 }
 if(lead)words.push(lead);
 return words;
}
function setupPage(){
 const id=name=>document.getElementById(name);
 for(const button of document.querySelectorAll('.s60-lang')){
  button.textContent=t('中文','English');
  button.lang=t('zh-Hans','en');
  button.setAttribute('aria-label',t('中文 · Switch to Simplified Chinese','English · 切换到英文'));
  button.onclick=()=>window.stmSwitch?.(t('zh','en'));
 }
 if(!ZH)return;
 document.querySelector('meta[name="description"]').content='按下按钮抽题，开口即兴演讲。内置计时器、中英文提示和适合一年级至十二年级及成人的 1,300 道开放题。';
 const texts={
  mixName:'全部主题','tools-home':'← 演讲练习','speak-now':'现在开讲',finish:'提前结束',
  'category-name':'主题',simple:'简单',harder:'标准',questions:'按年级',help:'提示',source:'出处','ready-label':'准备',
  'grades-title':'选择年级','grades-note':'每个级别有 100 道开放题','settings-title':'设置',defaults:'恢复默认',
  's60-language-label':'语言','intro-title':'怎么玩',selectAll:'清空',apply:'完成'
 };
 for(const [name,value] of Object.entries(texts))id(name).textContent=value;
 const labels={
  find:'搜索题目','tools-home':'回到演讲练习',level:'练习模式',forget:'删除已收藏的题目','pace-strip':'建议的演讲结构',
  guide:'题目提示',clock:'还剩一分钟',home:'回到抽题页','close-grades':'关闭年级选择',dismiss:'取消',
  'close-intro':'关闭玩法说明',close:'关闭',search:'搜索题目',families:'题目合集'
 };
 for(const [name,value] of Object.entries(labels))id(name).setAttribute('aria-label',value);
 for(const [name,value] of Object.entries({find:'搜索题目',categories:'更换类别',simple:'简单，适合小学一至六年级',harder:'标准题库',questions:'按年级抽取开放题',home:'回到抽题页'}))id(name).title=value;
 for(const button of document.querySelectorAll('.gear')){
  button.title='设置';button.setAttribute('aria-label','设置');
 }
 document.querySelector('.stack').setAttribute('aria-label','演讲题目');
 document.querySelector('.clock-area').setAttribute('aria-label','演讲计时器');
 id('title').lastChild.textContent='一分钟演讲';
 id('plan').querySelectorAll('small').forEach((el,i)=>{el.textContent=['“我觉得……”','“比如有一次……”','“所以我想……”'][i]});
 id('launch').querySelector('.launch-type').textContent='开始抽题';
 id('intro-help').querySelector('span').textContent='怎么玩';
 id('resume-saved').querySelector('span').textContent='再练收藏的题目';
 id('next').querySelector('span').textContent='换一题';
 id('start').querySelector('span').textContent='开始计时';
 id('restart').lastChild.textContent=' 重新计时';
 id('mark-undo').querySelector('span').textContent='撤销';
 document.querySelector('.grade-tip').textContent='抽题后点“提示”，就能看到思路和英文原题。';
 const options=id('options');
 for(const [name,label] of Object.entries({spin:'滚动时长',motion:'即使系统设置了减少动态效果也滚动',speed:'滚动速度',prep:'准备时间',speech:'演讲时间',auto:'自动开始计时',sound:'提示音效'})){
  options.elements[name].parentElement.firstChild.nodeValue=label;
 }
 options.querySelector('p').textContent='计时设置从下一轮开始生效。';
 options.querySelector('.save').textContent='保存';
 const intro=[
  '抽题后，倒计时结束就开讲。点“提示”可以查看思路和英文原题。',
  '可以这样讲：“我最喜欢早晨。今天吃早饭前，我就写完了作业。这样下午就有空去玩了。”',
  '蓝条提示什么时候可以进入下一部分。想记录自己的节奏，就在开始举例和开始收尾时各点一次按钮。',
  '勾选讲到的内容。可以再讲一次，也可以回答 20 秒的追问。点“收藏题目”会在本机保留一道题、总用时和自评。',
  '“简单”适合小学一至六年级。“按年级”里也有成人题。组合题库会把不同话题和情境拼成问题，点“设置”可调整时间。'
 ];
 id('intro').querySelectorAll('p').forEach((p,i)=>{p.textContent=intro[i]});
 id('intro-go').lastChild.textContent='开始抽题';
 id('loadError').firstChild.nodeValue='暂时无法加载练习。';
 id('loadError').querySelector('a').textContent='重新加载';
}
setupPage();

const modules = Object.create(null);
const documents = typeof Speak60Library==='undefined'?null:Speak60Library;
async function readLocal(url) {
  const data = documents[url.split('?')[0]];
  if(data === undefined) throw Error('Missing bundled document: '+url);
  return {ok:true, json:async()=>data};
}
modules["audio.js"] = (()=>{
// Audio assets are recordings. Queue the cues on the audio clock for stable timing.
let ctx, master, enabled=false, report, generation=0;
const files=typeof Speak60Sounds==='undefined'?{}:Speak60Sounds;
const media={},decoded={},nodes=new Set(),timeouts=new Set();
function decode(key){
 if(!decoded[key]){
   const url=files[key],bytes=atob(url.slice(url.indexOf(',')+1));
   const raw=new Uint8Array(bytes.length);
   for(let i=0;i<bytes.length;i++)raw[i]=bytes.charCodeAt(i);
   // A synchronous decoder failure must not interrupt the spin or timer.
   decoded[key]=Promise.resolve().then(()=>ctx.decodeAudioData(raw.buffer)).catch(()=>null);
 }
 return decoded[key];
}
function setAudio(on,notify){
 enabled=on;report=notify;
 if(!on)quiet();
}
function unlock(){
 if(!enabled)return;
 try{
   const Context=window.AudioContext||window.webkitAudioContext;
   if((!ctx||ctx.state==="closed")&&Context){
     ctx=new Context();
     master=ctx.createGain();master.gain.value=.21;master.connect(ctx.destination);
     for(const key of Object.keys(decoded))delete decoded[key];
   }
   if(ctx&&ctx.state!=='running')ctx.resume().catch(()=>{});
 }catch{}
}
function quiet(){
 generation++;
 for(const node of nodes){try{node.stop();node.disconnect()}catch{}}
 nodes.clear();
 for(const t of timeouts)clearTimeout(t);
 timeouts.clear();
 for(const clip of Object.values(media))clip.pause();
}
function play(key){schedule([{key,delay:0}])}
function schedule(events){
 quiet();
 if(!enabled)return;
 unlock();
 const id=generation,started=performance.now();
 const valid=()=>id===generation&&enabled;
 for(const {key,delay} of events){
  if(!files[key])continue;
  const left=()=>delay+started-performance.now();
  function fallback(){
   if(!valid())return;
   const run=()=>{
    if(!valid()||(key!=='drum'&&left() < -450))return;
    const clip=media[key]??=new Audio(files[key]);
    clip.loop=key==='drum';clip.volume=.21;
    clip.currentTime=key==='drum'?Math.min(Math.max(0,-left()/1000),clip.duration||0):0;
    clip.play().catch(()=>{if(valid())report?.(t('Sound unavailable. Check your device volume.','无法播放提示音，请检查设备音量。'))});
   };
   if(left()>0)timeouts.add(setTimeout(run,left()));else run();
  }
  if(!ctx){fallback();continue}
  decode(key).then(async buffer=>{
   if(!valid())return;
   if(!buffer){fallback();return}
   if(ctx.state!=='running')await Promise.race([ctx.resume().catch(()=>{}),new Promise(r=>setTimeout(r,200))]);
   if(!valid())return;
   if(ctx.state!=='running'){fallback();return}
   if(key!=='drum'&&left() < -450)return;
   const node=ctx.createBufferSource();
   node.loop=key==='drum';node.buffer=buffer;node.connect(master||ctx.destination);nodes.add(node);
   node.onended=()=>{nodes.delete(node);node.disconnect()};
   node.start(ctx.currentTime+Math.max(0,left())/1000,key==='drum'?Math.max(0,-left())/1000:0);
  }).catch(fallback);
 }
}

return {play,quiet,schedule,setAudio,unlock};
})();
modules["reveal.js"] = (()=>{
const {play,quiet} = modules["audio.js"];
const reel=document.getElementById('reel');
const result=document.getElementById('result');
const colors=['#ff654a','#659aff','#ffe000','#00e9ad','#b28bff','#ff8a00','#ff6cae','#00d9fc'];
// A shuffled five-color ring fits the twenty pre-rendered rows exactly.
// It starts with the landing hue, so its last passing row is always different.
// Avoid grouping the two warm reds or the two blues consecutively.
function rowPalette(end){
 const other=colors.filter((_,i)=>i!==end);
 for(let i=other.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));
   [other[i],other[j]]=[other[j],other[i]];
 }
 const rgb=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16));
 const contrast=(a,b)=>Math.hypot(...rgb(a).map((c,i)=>c-rgb(b)[i]));
 const order=[colors[end]];
 while(order.length<5){
   const score=c=>Math.min(contrast(order.at(-1),c),order.length===4?contrast(c,order[0]):Infinity);
   const usable=other.filter(c=>score(c)>=155);
   const next=usable[0]??other.sort((a,b)=>score(b)-score(a))[0];
   order.push(next);other.splice(other.indexOf(next),1);
 }
 return order;
}
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
// A rapid continuous scroll, with a longer last step for the landing.

let landing=Math.floor(Math.random()*colors.length);
function colorPrompt(){
 // Pick once, before drawing. The colored result is the last card in the reel.
 landing=(landing+1+Math.floor(Math.random()*(colors.length-1)))%colors.length;
 result.style.background=colors[landing];
}
let finish;

function skipReveal(){
 if(!finish)return false;
 finish();return true;
}

function candidate(card,color){
 const item=document.createElement('div');
 item.className='candidate';
 item.setAttribute('aria-hidden','true');
 item.style.background=color;
 const label=document.createElement('span');
 label.textContent=card.text;
 if(card.pinyin)item.lang='zh-Hans';
 item.append(label);
 const length=card.text.length;
 const scale=card.pinyin?18:length>48?6.4:length>27?8.4:length>13?11:14;
 item.style.setProperty('--scale',scale+'cqw');
 return item;
}

function fitCards(cards){
 // Measure all labels together so even long concepts stay on whole words.
 const sizes=cards.map(card=>{
  const label=card.firstElementChild;
  const ratio=Math.max(1,label.scrollWidth/label.clientWidth,label.offsetHeight/(card.clientHeight*.88));
  return ratio>1?parseFloat(getComputedStyle(card).fontSize)*.98/ratio:null;
 });
 cards.forEach((card,i)=>{if(sizes[i])card.style.fontSize=sizes[i]+'px'});
}

// Measure individual words at one size. Reuse these widths across candidate
// line counts, including the fallbacks for Chinese and single long words.
function bestLines(words,widths,space,w,h,design,separator=' '){
 const {maxRows,span,inset,orphan,leading}=design;
 let best;
 const width=w*span;
 const n=words.length;
 const total=widths.reduce((a,x)=>a+x,0)+space*(n-1);
 for(let count=1;count<=Math.min(n,maxRows);count++){
  const heightCap=h*inset/(1+(count-1)*leading);
  if(best&&heightCap<=best.value)break;
  let start=0,remain=total;
  const lines=[],lengths=[];
  for(let line=0;line<count;line++){
   const rows=count-line,goal=(remain-space*(rows-1))/rows;
   let end=start+1,length=widths[start];
   while(end<n-rows+1){
    const x=length+space+widths[end];
    if(rows>1&&Math.abs(x-goal)>Math.abs(length-goal))break;
    length=x;end++;
   }
   lengths.push(length);lines.push(words.slice(start,end).join(separator));
   remain-=length+space;start=end;
  }
  const longest=Math.max(...lengths),shortest=Math.min(...lengths);
  const size=Math.min(width/Math.max(.01,longest),heightCap,h*.72,w*.16);
  const value=size*(1-orphan*(1-shortest/longest));
  if(!best||value>best.value)best={lines,lengths,size,value,leading};
 }
 return best;
}
const reelDesign={"maxRows":4,"span":0.92,"inset":0.91,"orphan":0.115,"leading":1.055};
// Render a small bank of reusable strips. Four prompts cross together so
// the screen advances about 1/5 of its height per frame instead of almost 1.
function makeStrip(w,h,pick,band,widths){
 const strip=document.createElement('canvas');
 strip.width=w;strip.height=h;
 const g=strip.getContext('2d');
 g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
 const stops=[0,.25,.5,.75,1].map(f=>Math.round(f*h));
 for(let j=0;j<4;j++){
   const text=pick().text.trim().replace(/\s+/g,' ');
   const top=stops[j],height=stops[j+1]-top;
   g.fillStyle=band[j];g.fillRect(0,top,w,height);
   g.fillStyle='#111';g.fillRect(0,top,w,Math.max(1,Math.round(h/400)));
   const max=w*reelDesign.span;
   const type=ZH?'"PingFang SC","Microsoft YaHei",Han,HelpHan,sans-serif':'Inter,Arial,Han,sans-serif';
   g.font='900 100px '+type;
   const measure=part=>{
     if(!widths.has(part))widths.set(part,g.measureText(part).width/100);
     return widths.get(part);
   };
   const words=ZH?chineseRuns(text):text.split(' ');
   const {size,lines,leading}=bestLines(words,words.map(measure),ZH?0:measure(' '),w,height,ZH?{...reelDesign,leading:1.17}:reelDesign,ZH?'':' ');
   g.font='900 '+size+'px '+type;
   g.save();g.beginPath();g.rect(0,top,w,height);g.clip();
   g.lineWidth=size*.093;g.strokeStyle='#fff';g.fillStyle='#111';
   lines.forEach((line,k)=>{
     const y=top+height/2+(k-(lines.length-1)/2)*size*leading;
     if(!ZH)g.strokeText(line,w/2,y,max);
     g.fillText(line,w/2,y,max);
   });
   g.restore();
 }
 return strip;
}
function reveal(pool,chosen,settings,onFinish){
 const duration=settings.spin*1000;
 const available=pool.filter(c=>c.id!==chosen.id);
 if(!duration||!available.length||(reduced.matches&&!settings.motion)){onFinish();return}
 let deck=[],frame,timeout;
 const pick=()=>{
   if(!deck.length)deck=available.slice();
   return deck.splice(Math.floor(Math.random()*deck.length),1)[0];
 };
 const complete=()=>{
   if(finish!==complete)return;
   finish=null;cancelAnimationFrame(frame);clearTimeout(timeout);
   reel.replaceChildren(result);result.style.transform='';
   result.removeAttribute('aria-hidden');quiet();onFinish();
 };
 finish=complete;
 result.setAttribute('aria-hidden','true');
 play('drum');
 const canvas=document.createElement('canvas');
 const palette=rowPalette(landing);
 const ctx=canvas.getContext('2d',{alpha:false});
 if(!ctx){
   const count=Math.min(4,settings.spin,available.length);
   const show=i=>{
     if(finish!==complete)return;
     if(i===count){complete();return}
     const card=candidate(pick(),palette[i+1]);
     reel.replaceChildren(card,result);fitCards([card]);
     timeout=setTimeout(()=>show(i+1),duration/count);
   };
   show(0);return;
 }
 const scale=Math.min(window.devicePixelRatio||1,1.6,1050/reel.clientWidth,700/reel.clientHeight);
 const widths=new Map();
 const w=canvas.width=Math.max(1,Math.round(reel.clientWidth*scale));
 const h=canvas.height=Math.max(1,Math.round(reel.clientHeight*scale));
 canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
 canvas.setAttribute('aria-hidden','true');
 // Strips pass the viewport in descending order (0,4,3,2,1).
 const strips=Array.from({length:5},(_,n)=>{
   const band=Array.from({length:4},(_,j)=>palette[(4*(5-n)+j)%5]);
   return makeStrip(w,h,pick,band,widths);
 });
 result.style.transform='translateY(100%)';reel.prepend(canvas);
 // Preserve the fast preset's 50.6 prompts/s. Integrate a linear brake
 // during only the last half second, independently of display refresh.
 const rate=settings.speed/(2*.79*1000);
 const start=performance.now();
 const paint=now=>{
   if(finish!==complete)return;
   const elapsed=Math.max(0,now-start),left=duration-elapsed;
   if(left<=0){complete();return}
   const distance=rate*(left>500?left-250:left*left/1000);
   const n=Math.ceil(distance),y=Math.round((distance-n)*h);
   ctx.drawImage(strips[n%5],0,y);
   if(n>1)ctx.drawImage(strips[(n-1)%5],0,y+h);
   else{ctx.fillStyle=colors[landing];ctx.fillRect(0,y+h,w,-y);}
   if(distance<=1)result.style.transform='translateY('+distance*100+'%)';
   frame=requestAnimationFrame(paint);
 };
 paint(start);
 timeout=setTimeout(complete,duration+80);
}

return {colorPrompt,reveal,skipReveal};
})();
modules["icons.js"] = (()=>{
const shapes={
 analogies:'<path d="M3 8h18l-4-4m4 12H3l4 4"/>',
 quotes:'<path d="M4 6h6v7l-4 5H4l3-5H4zM14 6h6v7l-4 5h-2l3-5h-3z"/>',
 hypothetical:'<path d="M12 21v-6m0 0L5 8V3m7 12 7-7V3M2 6l3-3 3 3m8 0 3-3 3 3"/>',
 timer:'<circle cx="12" cy="14" r="8"/><path d="M9 2h6m-3 0v4m6 2 2-2m-8 8 3-3"/>',
 bookmark:'<path d="M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16l-6-4z"/>',
 history:'<path d="M3 4v5h5M3 9a9 9 0 1 1 0 6M12 7v5l3 2"/>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8q3.5 4 0 8m3-11q6 7 0 14"/>',
 mute:'<path d="M3 9h4l5-4v14l-5-4H3zM17 10l5 5m0-5-5 5"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 chevron:'<path d="m6 9 6 6 6-6"/>',
 deck:'<path d="M3 8l9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
 pause:'<path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor"/>',
 play:'<path d="M6 4.5q0-1.4 1.5-.5l12 7q1.6 1 0 2l-12 7q-1.5.9-1.5-.5Z" fill="currentColor"/>',
 shuffle:'<path d="M3 6h2c6 0 8 12 14 12h2m-3-3 3 3-3 3M3 18h2c2 0 3.4-1.6 5-3.5M14 9.5C15.5 7.5 17 6 19 6h2m-3-3 3 3-3 3"/>',
 close:'<path d="M6 6l12 12M6 18 18 6"/>',
 search:'<circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/>',
 concepts:'<path d="M9 17q0-2-2-4a7 7 0 1 1 10 0q-2 2-2 4zm1 4h4M12 17v-6m-2-1 2 2 2-2"/>',
 society:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M3 12h18"/>',
 random:'<rect x="3" y="3" width="18" height="18" rx="4"/><path stroke-width="3" d="M8 8h.1M16 16h.1M12 12h.1"/>',
 weird:'<path d="M10 3q.5 8 8 9-7.5 1-8 9-.5-8-8-9 7.5-1 8-9ZM19 2v6m-3-3h6"/>',
 china:'<path d="M4 8h16l-8-5zM2 14h20l-10-5zM6 14v6h12v-6M3 21h18M12 3V1"/>',
 slang:'<path d="M3 17V6q0-3 3-3h12q3 0 3 3v9q0 3-3 3H9l-6 3zM7 8h10M7 13h6"/>',
 chengyu:'<path d="M4 6h13M10 3v3M6 10q3 5 7 7m1-11q-2 9-11 13M14 21l4-10 4 10m-6-3h4"/>',
 explain:'<path d="M4 4q5-1 8 2 3-3 8-2v15q-5-1-8 2-3-3-8-2zM12 6v15"/>',
 stories:'<path d="M5 21h14V3H5zM3 8h4m-4 4h4m-4 4h4m3-9h5"/>',
 choices:'<path d="M12 21v-7L5 7m0 5V5h7m0 9 7-7m-7-2h7v7"/>',
 whatif:'<circle cx="12" cy="12" r="10"/><path d="M9 9a3 3 0 1 1 4 3q-1 .5-1 2m0 3v.1"/>',
 table:'<rect x="3" y="4" width="18" height="14" rx="4"/><path d="m7 21 4-3M8 9h8m-8 4h5"/>',
 connection:'<path d="M12 21 4 13C-2 6 7-1 12 6c5-7 14 0 8 7z"/>',
 undo:'<path d="m9 4-6 6 6 6M3 10h11a7 7 0 0 1 7 7v2"/>',
 check:'<path d="m4 12 5 5L20 6"/>'
};
const icon=name=>'<svg aria-hidden="true" class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">'+shapes[name]+'</svg>';
document.querySelectorAll('i[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));

return {icon};
})();
modules["timing.mjs"] = ({speech,prep})=>{
const SPEECH=speech*1000, ROUND=SPEECH+prep*1000;
// Show all five seconds. Sound only the last three of each countdown.
const points=[SPEECH+3000,SPEECH+2000,SPEECH+1000,3000,2000,1000,0];
function cues(ms){
 return points.filter(t=>t<ms)
  .map(t=>({key:t===0?'end':'tick',delay:ms-t}));
}
function clockReadout(ms){
 const prep=ms>SPEECH,seconds=Math.ceil((prep?ms-SPEECH:ms)/1000);
 return {prep,seconds,label:prep?String(seconds):String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')};
}

return {ROUND,SPEECH,clockReadout,cues};
};
modules["million.js"] = (()=>{
// Stable question numbers. Each deck contains 100 subjects, 50 or 100 contexts
// and 10 questions. Only materialize the cards a speaker actually sees.

const fill=(frame,a,b)=>frame.replace('{a}',a).replace('{b}',b);
const key=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
const pick=size=>Math.floor(Math.random()*size);

function makeCollection(decks){
 const contexts=decks[0].b.length;
 const stride=100*contexts,perDeck=stride*10;
 const total=decks.length*perDeck;
 const offsets=new Map(decks.map((deck,i)=>[deck.id,i*perDeck]));
 const index=decks.map(({a,b,frames,name,id})=>({
   a:a.map(parts=>key(parts.join(' '))),b:b.map(parts=>key(parts.join(' '))),
   frames:frames.map(pair=>key(topicName(id,name)+' '+name+' '+pair.slice(0,2).join(' ').replace(/\{[ab]\}/g,' ')))
 }));
 function at(n){
   if(!Number.isInteger(n)||n<1||n>total)return null;
   const i=n-1,deck=decks[Math.floor(i/perDeck)];
   const subject=deck.a[i%100],context=deck.b[Math.floor(i/100)%contexts];
   const slot=Math.floor(i/stride)%10,frame=deck.frames[slot];
   const original=fill(frame[0],subject[0],context[0]);
   const chinese=fill(frame[1],subject[1],context[1]);
   const details=[subject,context].filter(row=>row[2]).map(row=>ZH?translated.vocab[row[0]]:row[2]);
   return {id:'m'+n,serial:n,group:deck.id,text:t(original,chinese),original,
     en:ZH?original:frame[2],zh:ZH?translated.frames[deck.id][slot]:chinese,
     def:details.join(ZH?'':' '),pinyin:'',equivalent:''};
 }
 function draw(group,excluded){
   const size=group==='all'?total:perDeck;
   const base=offsets.get(group)||0;
   // Vary the wording and subject across consecutive takes, even when
   // practicing just one category. Keep a bounded fallback for a full deck.
   const recent=Array.from(excluded).slice(-3).map(id=>Number(id.slice(1))-1);
   for(let attempt=0;attempt<24;attempt++){
     const i=base+pick(size);
     if(excluded.has('m'+(i+1)))continue;
     if(recent.some(r=>Math.floor(r/perDeck)===Math.floor(i/perDeck)&&
       (r%100===i%100||Math.floor(r/100)%contexts===Math.floor(i/100)%contexts||
        Math.floor(r/stride)===Math.floor(i/stride))))continue;
     return at(i+1);
   }
   const start=pick(size);
   for(let i=0;i<size;i++){
     const n=base+(start+i)%size+1;
     if(!excluded.has('m'+n))return at(n);
   }
   return at(base+start+1);
 }
 function preview(group,winner){
   const exclude=new Set([winner.id]),batch=[];
   for(let i=0;i<16;i++){
     const choice=draw(group,exclude);
     exclude.add(choice.id);batch.push(choice);
   }
   return batch;
 }
 // Look up exact numbers directly. For keywords, match the individual
 // components and combine only matching slots, in a varied, stable order.
 function search(query,limit=121){
   const q=key(query.trim());
   if(/^#?[\d,]+$/.test(q)){
     const match=at(Number(q.replace(/[#,]/g,'')));
     return match?[match]:[];
   }
   const tokens=[...new Set(q.split(/\s+/).filter(Boolean))];
   if(!tokens.length||tokens.length>30)return [];
   const cover=text=>tokens.reduce((mask,t,k)=>text.includes(t)?mask|(1<<k):mask,0);
   const all=(1<<tokens.length)-1;
   const matches=[];
   for(const [di,deck] of index.entries()){
     const aa=deck.a.map(cover),bb=deck.b.map(cover),ff=deck.frames.map(cover);
     const mask=arr=>arr.reduce((x,y)=>x|y,0);
     const ma=mask(aa),mb=mask(bb),mf=mask(ff);
     if((ma|mb|mf)!==all)continue;
     const found=[];
     // Visit different subjects first. Each step is coprime to its
     // respective list length, so every combination is reachable once.
     for(let k=0;k<10&&found.length<limit;k++){
       for(let j=0;j<contexts&&found.length<limit;j++){
         for(let i=0;i<100&&found.length<limit;i++){
           const a=(37*i+di)%100;
           const b=(i*13+j*17+di)%contexts;
           const f=(i+j+k*3+di)%10;
           if((aa[a]|bb[b]|ff[f])===all)found.push(1+di*perDeck+f*stride+b*100+a);
         }
       }
     }
     if(found.length)matches.push(found);
   }
   const output=[];
   for(let j=0;j<limit&&output.length<limit;j++){
     for(const deck of matches){
       if(j<deck.length)output.push(at(deck[j]));
       if(output.length===limit)break;
     }
   }
   return output;
 }
 return {at,draw,preview,search,total,perDeck};
}

return {makeCollection};
})();
modules["app.js"] = (()=>{
const {colorPrompt,reveal,skipReveal} = modules["reveal.js"];
const {unlock,play,schedule,quiet,setAudio} = modules["audio.js"];
const {icon} = modules["icons.js"];
const defaults={spin:0,speed:13,prep:5,speech:60,auto:true,sound:false,motion:false};
const choices={spin:[0,1,2,3,4,5,6,7,8,9,10],speed:[13,20,26],prep:[0,3,5,10,15,30,60],speech:[15,30,45,60,90,120,180,300]};
const settings={...defaults},key='speak60.settings.v1';
try{
 const saved=JSON.parse(localStorage.getItem(key));
 for(const k of Object.keys(defaults)){
   if(choices[k]?choices[k].includes(saved?.[k]):typeof saved?.[k]==='boolean')settings[k]=saved[k];
 }
}catch{}
try{
 const siteSound=localStorage.getItem('stm.sound');
 if(siteSound==='on'||siteSound==='off')settings.sound=siteSound==='on';
}catch{}
let {SPEECH,ROUND,cues,clockReadout}=modules["timing.mjs"](settings);
let toastTimer;
const $=id=>document.getElementById(id), body=document.body;
const params=new URLSearchParams(location.search);
let edition2=params.get('edition')==='2';
function retrieve(k){try{return localStorage.getItem(k)}catch{return null}}
function storePref(k,v){try{localStorage.setItem(k,String(v))}catch{}}
const validMode=mode=>['simple','harder','q'].includes(mode);
const requested=validMode(params.get('level'))?params.get('level'):retrieve('speak60.level');
const validGrade=n=>Number.isInteger(n)&&n>=1&&n<=13;
const gradeParam=params.get('grade');
// The shared Q link always opens the grade chooser. A normal return visit
// restores the previous grade. Explicit grade links go straight to practice.
const firstGrade=gradeParam==='adults'?13:Number(gradeParam??(params.get('level')==='q'?0:retrieve('speak60.grade')));
const gradeLabel=n=>n===13?t('Adults','成人'):t('Grade '+n,n+' 年级');
let level='',grade=0,simple=false,qMode=false,expanded=false,allLabel,prefix,collection,groups,groupsById,library;
const page=(v2,mode,g)=>'?'+(params.has('lang')?'lang='+t('en','zh')+'&':'')+(v2?'edition=2&':'')+'level='+mode+(mode==='q'?'&grade='+(g===13?'adults':g):'');
const levelButtons=[$('simple'),$('harder'),$('questions')];
const grades=$('grades');
levelButtons[0].onclick=()=>switchLevel('simple');
levelButtons[1].onclick=()=>switchLevel('harder');
levelButtons[2].onclick=$('grade').onclick=openGrades;
$('close-grades').onclick=()=>grades.close();
for(let g=1;g<=13;g++){
 const b=document.createElement('button');
 b.type='button';b.dataset.grade=g;
 b.textContent=g===13?t('Adults','成人'):g;
 b.setAttribute('aria-label',gradeLabel(g));
 b.onclick=()=>{grades.close();switchLevel('q',g)};
 $('grade-list').append(b);
}
function openGrades(){
 if(!ready||changing||launchPending||grades.open)return;
 skipReveal();if(active())toggle();
 for(const button of $('grade-list').children)button.setAttribute('aria-pressed',String(qMode&&+button.dataset.grade===grade));
 grades.showModal();
 const choice=grades.querySelector('[aria-pressed="true"]')||$('grade-list').firstElementChild;
 choice.focus({preventScroll:true});
}
function reflectLevel(){
 prefix=qMode?'speak60.q.v1.'+grade+'.':(simple?'kids.':'')+(expanded?'speak60.v2.':'offscript.');
 allLabel=qMode?t('All questions','全部问题'):expanded?t('1M topic mixer','百万组合题库'):t('All topics','全部主题');
 levelButtons.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(level===['simple','harder','q'][i])));
 body.classList.toggle('simple',simple);
 body.classList.toggle('question-mode',qMode);
 body.classList.toggle('million',expanded);
 const edition=$('edition');
 edition.hidden=qMode;
 $('grade').hidden=!qMode;
 if(qMode){
   $('gradeName').textContent=gradeLabel(grade);
   $('grade').setAttribute('aria-label',t('Change level, ','切换级别，当前为')+gradeLabel(grade));
 }
 document.title=t('One-Minute Speech','一分钟演讲')+' · '+(qMode?gradeLabel(grade):expanded?t('Topic mixer','组合题库'):'Speak Too Much');
 search.placeholder=qMode?t('Search this level','搜索本级别题目'):expanded?t('Keyword or number','关键词或题号'):t('Search prompts','搜索题目');
 search.setAttribute('aria-label',qMode?t('Search all questions for '+gradeLabel(grade),'搜索'+gradeLabel(grade)+'的全部题目'):expanded?t('Search by keyword or question number','按关键词或题号搜索'):t('Search prompts','搜索题目'));
 edition.href=page(!edition2,simple?'simple':'harder');
 edition.textContent=edition2?t('Classic topics','经典题库'):t('Mix a random topic','随机组合题目');
 edition.title=edition2?t('Classic topics','经典题库'):t('Build questions from a million combinations','从一百万种组合里抽题');
}
let questionLoad;
function questionData(){
 if(typeof Speak60Questions!=='undefined')return Promise.resolve(Speak60Questions);
 if(!questionLoad)questionLoad=new Promise((resolve,reject)=>{
   const el=document.createElement('script');
   el.src='./questions.js?v=1';
   const fail=()=>{questionLoad=null;el.remove();reject(Error('Questions unavailable'))};
   el.onload=()=>typeof Speak60Questions==='undefined'?fail():resolve(Speak60Questions);
   el.onerror=fail;
   document.head.append(el);
 });
 return questionLoad;
}
async function questionBank(g){
 const {families,themes}=await questionData();
 const groups={},groupsById={},library=[];
 for(const {id,name,icon,family,questions} of themes){
  groups[id]=[topicName(id,name),'#eee',icon,family];
  // Keep the original index for language data and the per-grade index for saved progress.
  groupsById[id]=questions.map((row,index)=>[...row,index]).filter(row=>row[0]===g).map(([,text,zh,en,index],i)=>{
   const card={group:id,id:id+'-'+g+'-'+i,text:t(text,zh),original:text,zh:ZH?translated.q[id][index]:zh,en:ZH?text:en,pinyin:'',def:'',equivalent:'',
    searchText:normalize([text,zh,name,topicNames[id],familyName(family),families[family]].join(' '))};
   library.push(card);return card;
  });
 }
 if(library.length!==100)throw Error('Question bank incomplete');
 groupsById.all=library;
 return {groups,groupsById,library};
}
function classicGroups(simple){
const groups={
  concepts:['Concepts','#eee'],society:['Social impact','#bddcf7'],random:['Random words','#bde7cd'],
  weird:['Weird things','#d9c8ff'],slang:['Slang','#fac2d7'],
  chengyu:['Chinese Chengyu','#ffe4a6'],explain:['Explain it','#abdfe0'],stories:['Personal stories','#ffca93'],
  choices:['Choices','#c1d9fd'],whatif:['What if?','#cccbff'],table:['Table Topics','#bce5cd'],connection:['36 Questions','#ffc4bd'],
  analogies:['Analogies','#ffce6a'],quotes:['Quotes','#b9e9bc'],hypothetical:['Hypothetical questions','#b2ceff']
};
if(simple){
 const labels=['Big ideas','Our world','Words','Silly things','Sayings','Chinese idioms','Explain it','My stories','Pick one','What if?','Questions','Friends','Analogies','Quotes','Hypothetical questions'];
 Object.keys(groups).forEach((k,i)=>{groups[k][0]=labels[i]});
}
if(ZH){
 const labels=simple
  ?['大想法','我们的世界','词语','奇趣小事','常用语','成语','讲明白','我的故事','选一个','如果……','来回答','交朋友','打比方','名言','假如是你']
  :['概念','社会议题','随机词语','奇思妙想','流行语','成语','解释原理','亲身经历','做选择','如果……','即兴话题','拉近距离的36问','类比','名言','假设情境'];
 Object.keys(groups).forEach((k,i)=>{groups[k][0]=labels[i]});
}
return groups;
}
const groupIcon=id=>icon(id==='all'?'grid':groups[id]?.[2]||id);
const sessionCache=new Map();
const read=(k,f)=>{
 if(sessionCache.has(prefix+k))return sessionCache.get(prefix+k);
 try{
   const data=JSON.parse(localStorage.getItem(prefix+k));
   return Array.isArray(data)?data:f;
 }catch{return f}
};
const write=(k,v)=>{try{localStorage.setItem(prefix+k,JSON.stringify(v))}catch{sessionCache.set(prefix+k,v)}};
const number=n=>n.toLocaleString('en-US');
const safe=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const clock=$('clock'),prompt=$('prompt'),panel=$('panel'),list=$('list'),search=$('search');
let ready=false,launchPending=false,refs={},selected=[],draft=new Set(),pool=[];
let wakeLock=null,lockPending=false;
let current,category='all',phase='ready',remaining=ROUND,timer,deadline;
const active=()=>phase==='running'||phase==='preparing';
const normalize=q=>q.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
const intro=$('intro');
let helpPrior='ready';
$('intro-help').onclick=()=>{if(ready&&!launchPending&&!changing)intro.showModal()};
$('close-intro').onclick=()=>intro.close();
$('intro-go').onclick=()=>{intro.close();push()};
let seen=new Set();
const atHome=()=>body.classList.contains('home');
const prefs=()=>read('position',['all',null]);
function chooseCategories(ids){
 const keys=Object.keys(groups);
 selected=keys.filter(k=>ids.includes(k));
 if(!selected.length)selected=keys;
 const all=selected.length===keys.length;
 category=all?'all':selected.join('+');
 const saved=read('seen.'+category,[]).filter(s=>typeof s==='string');
 seen=new Set(expanded?saved.filter(s=>/^m[1-9]\d{0,6}$/.test(s)&&Number(s.slice(1))<=collection.total).slice(-1000):saved);
 if(!expanded)pool=all?library:selected.flatMap(k=>groupsById[k]);
 if(!expanded){
   const valid=new Set(pool.map(c=>c.id));
   seen=new Set([...seen].filter(id=>valid.has(id)));
 }
 const family=familyFor(selected);
 const label=all?allLabel:family>=0?familyName(family):selected.length===1?groups[category][0]:selected.length+(qMode?t(' topics',' 个主题'):t(' categories',' 个类别'));
 $('mixName').textContent=label;
 $('category-name').textContent=t('Topics','主题');
 $('browse').setAttribute('aria-label',t('Categories, ','类别，')+label);
 $('categories').setAttribute('aria-label',(qMode?t('Topics, ','主题，')+gradeLabel(grade)+t(', ','，'):'')+t('Change categories, ','更换类别，')+label);
 write('selected',all?['all']:selected);
 write('position',[category,null]);
}
function goHome(){
 if(!ready||launchPending||changing)return;
 skipReveal();body.classList.add('home');
 topic=current=followUp=null;inReply=false;attempts=[[],[]];reset();
 for(const id of ['prompt','pinyin','equivalent','definition','subject','english','chinese','tag','tip','previous','summary','part-times'])$(id).replaceChildren();
 $('pinyin').removeAttribute('aria-label');
 $('source').removeAttribute('href');$('source').hidden=true;
 list.replaceChildren();search.value='';
 window.scrollTo(0,0);
 $('launch').focus({preventScroll:true});
}
$('categories').onclick=()=>{
 skipReveal();
 if(active())toggle();
 openCategories();
};
$('home').onclick=goHome;
window.addEventListener('speak60-home',goHome);
function push(){
 if(!ready||!atHome()||launchPending||changing||grades.open)return;
 launchPending=true;unlock();play('push');
 $('launch').classList.add('pressed');$('mix').inert=true;
 setTimeout(()=>{
  launchPending=false;$('mix').inert=false;$('launch').classList.remove('pressed');
  draw();
 },matchMedia('(prefers-reduced-motion: reduce)').matches?0:100);
}
$('launch').onclick=push;
function toast(t){clearTimeout(toastTimer);$('toast').textContent=t;$('toast').classList.add('show');toastTimer=setTimeout(()=>$('toast').classList.remove('show'),1800)}
const dialog=$('settings'),fields=$('options').elements;
for(const [k,values] of Object.entries(choices)){
 for(const n of values)fields[k].add(new Option(k==='speed'?({13:t('Classic','标准'),20:t('Fast','快速'),26:t('Turbo','极速')})[n]:n?n+t(' sec',' 秒'):t('Off','关闭'),n));
}
function fillSettings(values){
 for(const k of Object.keys(defaults))fields[k][choices[k]?'value':'checked']=values[k];
 $('motion-choice').style.display=matchMedia('(prefers-reduced-motion: reduce)').matches?'flex':'none';
 updateSpeed();
}
const secondsLabel=n=>n+t('s',' 秒');
const structure=(n,follow=false)=>{
 const edge=Math.round(n/(follow?4:6));
 return [edge,n-2*edge,edge];
};
const beats=[
 [t('State your point','先说观点'),t('Give a real example','举一个具体例子'),t('Say why it matters','点明意义')],
 [t('Point','观点'),t('Example','例子'),t('Ending','结尾')],
 [t('Answer','回答'),t('Reason','理由'),t('Link back','扣题')]
];
function applySettings(){
 setAudio(settings.sound,toast);
 $('sound').innerHTML=icon(settings.sound?'sound':'mute');
 $('sound').setAttribute('aria-pressed',String(settings.sound));
 $('sound').setAttribute('aria-label',t('Sound effects','提示音效'));
 $('sound').title=settings.sound?t('Mute sound effects','关闭提示音'):t('Enable sound effects','开启提示音');
 const {speech,prep,auto}=settings;
 const instruction=auto?t('Draw a topic.','抽一道题。'):t('Draw a topic and tap Start timer.','抽题后点“开始计时”。');
 $('s60intro').textContent=instruction+(prep?t(' Think for '+secondsLabel(prep)+', then speak for '+secondsLabel(speech)+'.','准备 '+secondsLabel(prep)+'，然后讲 '+secondsLabel(speech)+'。'):t(' Speak for '+secondsLabel(speech)+' right away.','直接开讲，限时 '+secondsLabel(speech)+'。'));
 const parts=structure(speech);
 Array.from($('plan').children).forEach((li,i)=>{
   li.firstElementChild.textContent=beats[0][i];
   li.lastElementChild.textContent=secondsLabel(parts[i]);
   li.lastElementChild.setAttribute('datetime','PT'+parts[i]+'S');
 });
}
$('sound').onclick=()=>{
 settings.sound=!settings.sound;
 applySettings();
 storePref('stm.sound',settings.sound?'on':'off');
 if(settings.sound){unlock();play('push')}
};
window.addEventListener('storage',e=>{
 if(e.key==='stm.sound'||!e.key){
  settings.sound=e.newValue==='on';applySettings();
  if(active())schedule(cues(Math.max(0,deadline-performance.now())));
 }
});
applySettings();
function updateSpeed(){
 fields.speed.disabled=!Number(fields.spin.value)||($('motion-choice').style.display==='flex'&&!fields.motion.checked);
}
fields.spin.onchange=fields.motion.onchange=updateSpeed;
$('defaults').onclick=()=>fillSettings(defaults);
$('dismiss').onclick=()=>dialog.close();
for(const gear of document.querySelectorAll('.gear'))gear.onclick=()=>{
 if(launchPending||changing)return;
 skipReveal();
 if(active())toggle();
 fillSettings(settings);dialog.showModal();
};
$('options').onsubmit=e=>{
 e.preventDefault();
 for(const k of Object.keys(defaults))settings[k]=choices[k]?Number(fields[k].value):fields[k].checked;
 applySettings();dialog.close();
 try{localStorage.setItem(key,JSON.stringify(settings));localStorage.setItem('stm.sound',settings.sound?'on':'off')}catch{toast(t('Settings saved for this visit only.','设置仅在本次访问中生效。'))}
};
// Size against the actual rendered width and height, including sublines.
function maximize(min,max,set,ok){
 set(max);
 if(ok())return;
 for(let i=0;i<10;i++){
   const size=(min+max)/2;set(size);
   if(ok())min=size;else max=size;
 }
 set(Math.floor(min*2)/2);
}
const copy=prompt.closest('.copy');
const guide=$('guide'),translation=guide.querySelector('.translation');
// Size short lines separately when a single long word leaves spare height.
// The browser chooses the line breaks. Keep every word intact.
function fillShortLines(width,height,fits){
 const text=current.text;
 const node=prompt.firstChild;
 if(ZH||!node||!$('definition').hidden||text.length>15||prompt.offsetHeight>height*.94)return;
 const lines=[],range=document.createRange();
 for(const word of text.matchAll(/\S+/g)){
   range.setStart(node,word.index);
   range.setEnd(node,word.index+word[0].length);
   const box=range.getBoundingClientRect();
   const prev=lines.at(-1);
   if(!prev||Math.abs(prev.top-box.top)>2)lines.push({top:box.top,start:word.index,left:box.left,right:box.right});
   else prev.right=box.right;
 }
 if(lines.length<2||lines.length>5)return;
 const lineHeight=prompt.offsetHeight/lines.length;
 const factors=lines.map(({left,right})=>Math.max(0,Math.min(1.24,width*.985/(right-left))-1));
 const extra=factors.reduce((sum,x)=>sum+x*lineHeight,0);
 if(extra<3)return;
 const portion=Math.min(1,(height-prompt.offsetHeight-4)/extra);
 if(portion<=0)return;
 const parts=lines.map(({start},i)=>{
   const piece=document.createElement('span');
   piece.textContent=text.slice(start,lines[i+1]?.start);
   piece.style.fontSize=(1+factors[i]*portion)+'em';
   return piece;
 });
 prompt.replaceChildren(...parts);
 if(!fits())prompt.textContent=text;
}
function typesetPrompt(card){
 const roomy=!card.pinyin&&card.text.length>(ZH?5:15);
 prompt.classList.toggle('s60-long',roomy);
 if(!roomy||!segmenter){prompt.textContent=card.text;return}
 prompt.replaceChildren(...chineseRuns(card.text).map(word=>{
  const span=document.createElement('span');
  span.textContent=word;span.className='s60-word';
  return span;
 }));
}
function fit(){
 if(!current||atHome())return;
 const w=copy.clientWidth,h=copy.clientHeight;
 if(!w||!h)return;
 const contents=[...copy.children].filter(el=>!el.hidden);
 const fits=()=>contents.reduce((t,el)=>t+el.offsetHeight+parseFloat(getComputedStyle(el).marginTop),0)<=h-1
    && copy.scrollHeight<=h+1
    && contents.every(el=>el.scrollWidth<=w+1)
    && prompt.scrollWidth<=prompt.clientWidth+1;
 if(current.pinyin){
   maximize(11,Math.min(35,w*.062,h*.108),x=>copy.style.fontSize=x+'px',fits);
 }else{
   copy.style.fontSize='';
   if(!ZH&&prompt.childElementCount)prompt.textContent=current.text;
   const compact=w<h*1.12;
   prompt.style.setProperty('--width',compact?(current.text.length<=45?63:73):86);
   const roomy=prompt.classList.contains('s60-long');
   const n=current.text.length;
   const cap=ZH?(n<=9?.16:n<=22?.127:n<40?.111:.10):(n<=30?.185:n<=60?.145:.125);
   const maximum=roomy?Math.min(w*cap,h*.27,112)
    :ZH?Math.min(w*.88/Math.max(2,n),h*.45,168)
    :Math.min(w*.57,h*.66,205);
   maximize(14,Math.max(14,maximum),x=>prompt.style.fontSize=x+'px',fits);
   if(compact&&!roomy)fillShortLines(w,h,fits);
 }
 if(phase==='help'){
   maximize(13,Math.min(43,w*.078),x=>translation.style.fontSize=x+'px',
     ()=>translation.offsetHeight<=guide.clientHeight*.90 && translation.scrollWidth<=guide.clientWidth*.92);
 }
}
function flip(show){
 $('faces').classList.toggle('flipped',show);
 $('slot').inert=show;
 guide.inert=!show;
 guide.setAttribute('aria-hidden',String(!show));
 $('help').setAttribute('aria-expanded',String(show));
 $('help').textContent=show?t('Topic','题目'):t('Hint','提示');
}
function explain(){
 if(!current||atHome())return;
 if(phase==='help'){flip(false);state(!remaining?'done':helpPrior==='ready'?'ready':'paused');return}
 skipReveal();
 if(active())tick();
 clearTimeout(timer);quiet();helpPrior=phase;
 $('subject').textContent=current.text;
 $('subject').lang=current.pinyin?'zh-Hans':locale;
 $('english').textContent=current.en;
 $('chinese').textContent=current.zh;
 state('help');fit();flip(true);
 if(!usingPointer)$('start').focus({preventScroll:true});
}
$('help').onclick=explain;
$('source').onclick=()=>{if(active())toggle()};
// A take records only button choices and elapsed timer time. No microphone.
let topic=null,followUp=null,inReply=false,attempt=null,attempts=[[],[]],finishedAt=null;
let marks=[];
const buttons=Array.from($('checks').children);
const bookmarkKey='speak60.saved-topic.v1';
const bookmarkData=()=>{
 try{
   const o=JSON.parse(retrieve(bookmarkKey));
   if(!o||!validMode(o.mode)||typeof o.expanded!=='boolean'||typeof o.id!=='string'||o.id.length>60)return null;
   if(o.mode==='q'&&(!validGrade(o.grade)||o.expanded))return null;
   if(o.mode!=='q'&&o.grade!==0)return null;
   const a=o.take;
   if(!a||!Number.isInteger(a.seconds)||!choices.speech.includes(a.limit)||a.seconds<0||a.seconds>a.limit||!Array.isArray(a.checks)||a.checks.length!==3||!a.checks.every(v=>typeof v==='boolean'))delete o.take;
   return o;
 }catch{return null}
};
let savedTopic=bookmarkData(),bookmarkedTake=null;
function bookmarkMatches(){
 return savedTopic&&topic&&savedTopic.id===topic.id&&savedTopic.expanded===expanded&&savedTopic.mode===level&&savedTopic.grade===grade;
}
function syncBookmark(){
 const keep=!!bookmarkMatches();
 $('saved-row').hidden=!savedTopic;
 $('bookmark').setAttribute('aria-pressed',String(keep));
 $('bookmark').querySelector('span').textContent=keep?t('Saved','已收藏'):t('Save topic','收藏题目');
 $('bookmark').title=keep?t('Remove this saved topic','取消收藏'):savedTopic?t('Replace your saved topic on this device','替换本机收藏的题目'):t('Save one topic on this device','在本机收藏一道题');
}
function forgetBookmark(){
 savedTopic=bookmarkedTake=null;
 try{localStorage.removeItem(bookmarkKey)}catch{}
 syncBookmark();
}
$('forget').onclick=()=>{
 forgetBookmark();
 toast(t('Saved topic removed.','已取消收藏。'));
 $('launch').focus({preventScroll:true});
};
$('bookmark').onclick=()=>{
 if(phase!=='done'||!topic)return;
 if(bookmarkMatches()){
   forgetBookmark();toast(t('Saved topic removed.','已取消收藏。'));return;
 }
 if(savedTopic&&!confirm(t('Replace the topic saved on this device?','要替换本机收藏的题目吗？')))return;
 const mainTake=attempts[0].at(-1);
 bookmarkedTake=mainTake;
 savedTopic={mode:level,grade,expanded,id:topic.id,take:mainTake&&{seconds:mainTake.seconds,limit:mainTake.limit,checks:mainTake.checks.slice()}};
 storePref(bookmarkKey,JSON.stringify(savedTopic));
 syncBookmark();
 toast(bookmarkData()?.id===topic.id?t('Topic, timing and self-check saved here.','题目、用时和自评已保存在本机。'):t('Saved for this visit only.','仅在本次访问中收藏。'));
};
$('resume-saved').onclick=async()=>{
 if(!ready||!atHome()||changing||launchPending||!savedTopic)return;
 const o={...savedTopic};
 unlock();
 changing=true;
 body.setAttribute('aria-busy','true');
 try{
   const bank=await bankFor(o.mode,o.grade,o.expanded);
   const card=o.expanded?bank.collection.at(Number(o.id.slice(1))):bank.library.find(c=>c.id===o.id);
   if(!card||card.id!==o.id){forgetBookmark();toast(t('That topic is no longer available.','这道题已下架。'));return}
   edition2=o.expanded;
   await setBank(o.mode,o.grade);
   try{history.replaceState(null,'',page(edition2,level,grade))}catch{}
   chooseCard(card,o.take);
 }catch{toast(t('Could not load that topic. Try again.','暂时无法加载这道题，请重试。'))}
 finally{body.removeAttribute('aria-busy');changing=false}
};
window.addEventListener('storage',e=>{
 if(e.key===bookmarkKey||!e.key){bookmarkedTake=null;savedTopic=bookmarkData();syncBookmark()}
});
syncBookmark();

// Select a follow-up only when the speaker asks for one. Each type tests
// a different move and the exact same question stays available for retries.
function topicFamily(card){
 const groups=[
  ['memory','stories','past','q05','q07','q08','q10','q22','friendship','travel','connection'],
  ['choices','business','community','advice','q12','q14','q28','q31','work','society','values'],
  ['weird','whatif','hypothetical','fantasy','invention','mystery','q02','q03','q06','q27','powers'],
  ['quotes','concepts','analogies','slang','chengyu','explain','skills','words','q11','q29']
 ];
 return groups.findIndex(tags=>tags.includes(card.group));
}
function makeFollowUp(card){
 const family=topicFamily(card);
 const pools=[
  [
   ['What changed because of that experience?','那次经历带来了什么改变？'],
   ['What would you do differently next time?','下次你会怎么做？'],
   ['Which detail would help us picture that moment?','加上哪个细节，能让我们想象出那个画面？'],
   ['What would someone else remember about it?','换一个人，会记得这件事的哪一点？']
  ],
  [
   ['What would someone who disagrees say?','持反对意见的人会怎么说？'],
   ['What could change your mind?','什么情况会让你改变看法？'],
   ['Who might miss out, and how could you help?','谁可能会吃亏？你能怎么帮忙？'],
   ['What is the biggest cost of that choice?','这样选择最大的代价是什么？']
  ],
  [
   ['What happens on the very next day?','到了第二天，会发生什么？'],
   ['What could go wrong, and how would you fix it?','可能出什么问题？你会怎么解决？'],
   ['How would a friend react to that idea?','朋友听了这个想法，会有什么反应？'],
   ['What would you try first, and why?','你想先试什么？为什么？']
  ],
  [
   ['Can you show us that idea with an everyday example?','能用生活中的例子说明这个意思吗？'],
   ['How would you explain that to a younger child?','你会怎么给小朋友解释？'],
   ['Where might that idea be misunderstood?','这个想法的哪一点可能会让人误解？'],
   ['What could you compare it to?','你会用什么来打比方？']
  ],
  [
   ['What would you tell a friend to remember?','你最希望朋友记住哪一点？'],
   ['Can you give a different example?','你能再举一个不同的例子吗？'],
   ['Why does this matter to you personally?','这件事对你为什么重要？'],
   ['How would a friend see it differently?','朋友可能会有哪些不同的看法？'],
   ['When might your answer be different?','什么情况下，你的回答会不一样？']
  ]
 ];
 const pool=pools[family<0?4:family];
 const [en,zh]=pool[Math.floor(Math.random()*pool.length)];
 return {text:t(en,zh),group:'follow',en:ZH?en:'Answer directly. Give one reason and link it to your speech.',zh:ZH?'先回答，再给一个理由，最后联系刚才的发言。':zh};
}
function checkLabels(){return beats[inReply?2:1]}
// Optional manual marks. Use the speech clock so prep, hints and pauses cost no time.
// Marks stay with this attempt in memory and never enter the saved topic.
function renderMarks(){
 const live=phase==='running',paused=phase==='paused',full=marks.length===2;
 const label=checkLabels(),next=$('mark-next'),undo=$('mark-undo');
 const times=marks.map((s,i)=>t(label[i+1]+' at '+secondsLabel(s),s+' 秒'+(inReply?['说理由','扣题']:['举例','收尾'])[i])).join(' · ');
 $('mark-actions').hidden=phase==='done';
 $('mark-actions').classList.toggle('marked',full&&(live||paused));
 $('mark-tip').hidden=live||paused;
 $('mark-tip').textContent=t('Use the blue guide or tap to track your timing.','参考蓝条把握节奏，也可以点按记录每段用时。');
 $('mark-times').textContent=times;
 next.hidden=(!live&&!paused)||full;
 next.disabled=!live;
 next.textContent=inReply?
  (marks.length?t('Tap as you link back','回扣原题时点这里'):t('Tap as you give your reason','开始说理由时点这里')):
  (marks.length?t('Tap as you wrap up','开始收尾时点这里'):t('Tap as you start your example','开始举例时点这里'));
 undo.hidden=(!live&&!paused)||!marks.length;
 if(marks.length)undo.setAttribute('aria-label',t('Undo mark at '+secondsLabel(marks.at(-1)),'撤销第 '+marks.at(-1)+' 秒的标记'));
}
$('mark-next').onclick=()=>{
 if(phase!=='running'||marks.length>=2)return;
 tick();
 if(phase!=='running')return;
 marks.push(Math.round((SPEECH-remaining)/1000));
 renderMarks();
 if(marks.length===2&&!usingPointer)$('mark-undo').focus({preventScroll:true});
};
$('mark-undo').onclick=()=>{
 if(!['running','paused'].includes(phase)||!marks.length)return;
 marks.pop();renderMarks();
 if(!usingPointer)$(phase==='running'?'mark-next':'start').focus({preventScroll:true});
};
function renderPartReview(){
 const label=checkLabels();
 const [first,last]=attempt.marks;
 $('part-review').hidden=first===undefined;
 $('part-bar').hidden=last===undefined||!attempt.seconds;
 if(first===undefined){$('part-times').textContent='';return}
 if(last===undefined){
  $('part-times').textContent=t(label[1]+' started at '+secondsLabel(first)+'.','第 '+first+' 秒开始'+(inReply?'说理由。':'举例。'));
  return;
 }
 const parts=[first,last-first,attempt.seconds-last];
 const bars=$('part-bar').children;
 parts.forEach((s,i)=>bars[i].style.flexGrow=s);
 $('part-times').textContent=parts.map((s,i)=>label[i]+' '+secondsLabel(s)).join(' · ');
}
function timingTip(){
 const [first,last]=attempt.marks;
 if(first===undefined)return '';
 const [edge]=structure(attempt.limit,inReply),slack=Math.max(1,Math.round(edge*.25));
 if(first>edge+slack)return inReply?
  t('Keep your answer to one sentence. Aim to give your reason at '+secondsLabel(edge)+'.','先用一句话回答，试试在第 '+edge+' 秒开始说理由。'):
  t('Make one point. Try starting your example at '+secondsLabel(edge)+'.','开头只说一个观点，试试在第 '+edge+' 秒开始举例。');
 if(last===undefined)return '';
 if(attempt.seconds-last<edge-slack)return inReply?
  t('Leave '+secondsLabel(edge)+' to connect the answer to your speech.','留 '+edge+' 秒把回答和刚才的演讲联系起来。'):
  t('Leave '+secondsLabel(edge)+' to say why your example matters.','留 '+edge+' 秒说说这个例子为什么重要。');
 if(attempt.seconds<attempt.limit*.7)return '';
 if(attempt.seconds-last>edge+slack)return inReply?
  t('Make the link to your speech in one sentence.','用一句话把回答和演讲联系起来。'):
  t('Give the example one more detail. Keep the ending to one sentence.','给例子再添一个细节，用一句话收尾。');
 return inReply?t('Keep that timing. Link back with one detail from the speech.','保持这个节奏，用演讲里的一个细节扣题。'):
  t('Keep that timing. Try a more specific example.','保持这个节奏，试试举个更具体的例子。');
}
function topicBrief(card){
 if(card.def)return card.def;
 if(card.text.length>45||/[?？]$/.test(card.text))return '';
 const prompts={
  concepts:t('What does this mean in real life?','在生活中，这是什么意思？'),
  random:t('Connect this word to a real memory.','用这个词讲一段真实的回忆。'),
  society:t('Who does this affect? Give one example.','这会影响谁？举一个例子。'),
  weird:t('Invent a story about this.','用这个题目编一个故事。'),
  analogies:t('Explain the link in your own words.','用自己的话说说两者之间的联系。')
 };
 return prompts[card.group]||'';
}
function reviewTip(){
 const missed=buttons.findIndex((_,i)=>!attempt.checks[i]);
 const timing=timingTip();
 if(timing&&(missed<0||!attempt.checks.some(Boolean)))return timing;
 if(missed>=0){
   const reminders=inReply?[
     t('Lead with a direct answer in your first sentence.','第一句就直接回答问题。'),
     t('Use “because” to add one reason.','接一句“因为……”，说出一个理由。'),
     t('Connect the answer to one detail from your speech.','用刚才演讲里的一个细节来扣题。')
   ]:[
     t('Try starting with “I think…” and a short answer.','试着用“我觉得……”开头，直接表明观点。'),
     t('Name one place, person or moment in your example.','举例时，说出一个地点、人物或时刻。'),
     t('End with “That matters because…” in one sentence.','用“这很重要，因为……”收尾。')
   ];
   if(!inReply){
     const angle=[
       [t('Begin with the moment something changed.','开头直接说发生转变的那一刻。'),t('Include one thing you saw or heard.','加上当时看到或听到的一个细节。'),t('Finish with what you learned.','结尾说说你学到了什么。')],
       [t('Name your choice in the first sentence.','第一句就说出你的选择。'),t('Show how one person would be affected.','举例说明一个人会受到怎样的影响。'),t('Say why your choice is worth the cost.','最后说说为什么值得付出这个代价。')],
       [t('Start by saying what changes in your world.','先说说你的世界会有什么变化。'),t('Describe one scene we can picture.','描述一个让人能想象出来的场景。'),t('End with one surprising consequence.','用一个意外的结果收尾。')],
       [t('Explain the idea in your own words first.','先用自己的话解释这个意思。'),t('Show how this idea comes up in daily life.','说说生活中哪里能见到这个例子。'),t('Close with when someone could use this idea.','最后说说什么时候能用上这个想法。')]
     ][topicFamily(topic)];
     if(angle)return angle[missed];
   }
   return reminders[missed];
 }
 return attempt.seconds<attempt.limit*.7?t('Use a few more seconds to make one detail vivid.','还可以多用几秒，把一个细节讲得更生动。'):t('Keep all three parts. Try a shorter opening.','三部分都保留，再把开头说得简短些。');
}
function renderChecks(){
 const labels=checkLabels();
 buttons.forEach((b,i)=>{
   b.setAttribute('aria-pressed',String(attempt.checks[i]));
   b.textContent=labels[i];
   if(attempt.checks[i])b.insertAdjacentHTML('afterbegin',icon('check'));
 });
 $('tip').textContent=reviewTip();
}
buttons.forEach((b,i)=>{b.onclick=()=>{
 if(!attempt||phase!=='done')return;
 attempt.checks[i]=!attempt.checks[i];renderChecks();
 // Keep edits to this explicitly saved check, leaving later takes independent.
 if(bookmarkedTake===attempt&&bookmarkMatches()&&savedTopic.take){
   savedTopic.take.checks=attempt.checks.slice();storePref(bookmarkKey,JSON.stringify(savedTopic));
 }
}});
function renderReview(){
 const log=attempts[inReply?1:0];
 if(!attempt){
   attempt={seconds:finishedAt??SPEECH/1000,limit:SPEECH/1000,checks:[false,false,false],marks:marks.slice()};
   log.push(attempt);
 }
 const label=inReply?t('Reply ','追问 · 第 '):t('Take ','第 ');
 $('summary').textContent=label+log.length+t(' · ',' 次 · ')+secondsLabel(attempt.seconds)+' / '+secondsLabel(attempt.limit);
 const prev=log.at(-2);
 $('previous').hidden=!prev;
 if(prev){
   const timing=secondsLabel(prev.seconds)+(prev.limit!==attempt.limit?' / '+secondsLabel(prev.limit):'');
   const marked=prev.checks.filter(Boolean).length;
   $('previous').textContent=(prev.fromBookmark?t('Saved','收藏时'):t('Previous','上次'))+' · '+timing+' · '+t(marked+'/3 marked','勾选了 '+marked+' 项');
 }else $('previous').textContent='';
 $('ask-review').textContent=t('Which parts did you include?','这次你讲到了哪些部分？');
 $('follow').querySelector('span').textContent=inReply?t('Retry speech','重讲原题'):t('20s follow-up','20 秒追问');
 renderPartReview();renderChecks();syncBookmark();
}
function updateStructure(){
 const edge=structure(SPEECH/1000,inReply)[0]*1000;
 const activeIndex=phase==='running'||(phase==='paused'&&remaining<=SPEECH)?(remaining>SPEECH-edge?0:remaining>edge?1:2):-1;
 const labels=checkLabels();
 Array.from($('pace-strip').children).forEach((el,i)=>{
   if(el.textContent!==labels[i])el.textContent=labels[i];
   const last=attempts[inReply?1:0].at(-1);
   const focus=last&&last.checks.some(Boolean)?last.checks.findIndex(mark=>!mark):-1;
   el.classList.toggle('focus-beat',focus===i);
   el.title=focus===i?t('Focus on this part in your retry','重练时重点关注这一部分'):'';
   if(i===activeIndex)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');
 });
}
function startTopic(card){
 topic=card;inReply=false;followUp=null;
 attempts=[[],[]];reset();
}
function chooseCard(card,savedTake){
 startTopic(card);
 if(savedTake)attempts[0].push({...savedTake,fromBookmark:true});
 present(card);
 if(settings.auto)begin();else state('ready');
 if(!usingPointer)$('start').focus({preventScroll:true});
}
$('follow').onclick=()=>{
 if(phase!=='done'||!topic||changing)return;
 unlock();
 inReply=!inReply;
 if(inReply&&!followUp)followUp=makeFollowUp(topic);
 reset();present(inReply?followUp:topic,false);
 if(settings.auto||!inReply)begin();else state('ready');
 if(!usingPointer)$('start').focus({preventScroll:true});
};
$('speak-now').onclick=()=>{
 if(phase!=='preparing')return;
 clearTimeout(timer);remaining=SPEECH;begin();
 if(!usingPointer)$('start').focus({preventScroll:true});
};
$('finish').onclick=()=>{
 if(phase!=='running')return;
 tick();if(phase!=='running')return;
 finishedAt=Math.round((SPEECH-remaining)/1000);
 remaining=0;clearTimeout(timer);play('end');state('done');
};
function present(card,countDraw=true){
 current=card;
 colorPrompt();
 body.classList.remove('home');
 window.scrollTo(0,0);
 for(const id of ['subject','english','chinese'])$(id).replaceChildren();
 $('source').hidden=!(card.group==='quotes'||(!simple&&card.group==='concepts'))||!refs[card.original||card.text];
 if(!$('source').hidden)$('source').href=refs[card.original||card.text];
 else $('source').removeAttribute('href');
 $('tag').innerHTML=inReply?icon('slang')+t('Follow-up · 20s','追问 · 20 秒'):groupIcon(card.group)+groups[card.group][0]+(card.serial?' · #'+number(card.serial):'');
 prompt.lang=card.group==='chengyu'?'zh-Hans':locale;
 prompt.style.fontSize='';
 typesetPrompt(card);
 $('result').classList.toggle('is-idiom',!!card.pinyin);
 $('pinyin').hidden=!card.pinyin;$('equivalent').hidden=!card.pinyin||!card.equivalent;
 $('equivalent').textContent=card.equivalent?'“'+card.equivalent+'”':'';
 $('pinyin').replaceChildren();$('pinyin').removeAttribute('aria-label');
 if(card.pinyin){
   prompt.replaceChildren();
   for(const [id,parts] of [['prompt',Array.from(card.text)],['pinyin',card.pinyin.split(' ')]]){
     for(const part of parts){
       const span=document.createElement('span');span.textContent=part;$(id).append(span);
     }
   }
   $('pinyin').setAttribute('aria-label',card.pinyin);
 }
 const brief=topicBrief(card);
 $('definition').hidden=!brief;
 $('definition').textContent=brief;
 if(inReply){fit();return}
 const inPool=expanded||pool.includes(card);
 if(countDraw&&inPool)seen.add(card.id);
 if(expanded&&seen.size>1000)seen.delete(seen.values().next().value);
 if(qMode){
   const label=groups[card.group][0];
   $('tag').replaceChildren();
   const categoryLabel=document.createElement('span');
   categoryLabel.textContent=label;
   const gradeBadge=document.createElement('span');
   gradeBadge.className='grade-badge';
   gradeBadge.textContent=gradeLabel(grade);
   $('tag').append(gradeBadge,categoryLabel);
   if(inPool){
    const progress=document.createElement('span');
    progress.className='draw-count';
    progress.textContent=seen.size+' / '+pool.length;
    progress.setAttribute('aria-label',t(seen.size+' of '+pool.length+' questions seen','已看过 '+seen.size+' 题，共 '+pool.length+' 题'));
    $('tag').append(progress);
   }
 }
 write('seen.'+category,[...seen]);fit();
}
function randomGroup(){
 return category==='all'?'all':selected[Math.floor(Math.random()*selected.length)]
}
function preview(next){
 if(!expanded)return pool;
 if(category==='all'||selected.length===1)return collection.preview(category,next);
 const excluded=new Set([next.id]);
 return Array.from({length:16},()=>{
   const card=collection.draw(randomGroup(),excluded);
   excluded.add(card.id);return card;
 });
}
function nextCard(){
 if(expanded)return collection.draw(randomGroup(),seen);
 let fresh=pool.filter(c=>!seen.has(c.id));
 if(!fresh.length){
  const previous=(current&&pool.includes(current)?current.id:null)??[...seen].at(-1);
  seen.clear();fresh=pool.length>1?pool.filter(c=>c.id!==previous):pool;
 }
 if(!simple&&category==='connection')return fresh[0];
 return fresh[Math.floor(Math.random()*fresh.length)];
}
function draw(){
 if(skipReveal()||!ready)return;
 unlock();
 const next=nextCard();
 startTopic(next);
 state('drawing');present(next);
 const previews=settings.spin?preview(next):[];
 reveal(previews,next,settings,()=>{
   if(settings.auto)begin();else state('ready');
   if(!usingPointer)$('start').focus({preventScroll:true});
 });
}
function updateClock(){
 const {prep,seconds,label}=clockReadout(['drawing','ready'].includes(phase)?SPEECH:remaining);
 $('ready-label').hidden=!prep;
 clock.textContent=label;
 clock.setAttribute('datetime','PT'+seconds+'S');
 clock.setAttribute('aria-label',t(seconds+(seconds===1?' second':' seconds')+(prep?' to prepare':' remaining'),(prep?'准备时间还剩 ':'还剩 ')+seconds+' 秒'));
 body.classList.toggle('urgent',!prep&&seconds<=5&&seconds>0);
 updateStructure();
}
async function syncWake(){
  if(!navigator.wakeLock)return;
  if(!active()||document.hidden){
    if(wakeLock){wakeLock.release().catch(()=>{});wakeLock=null}
    return;
  }
  if(lockPending||wakeLock)return;
  lockPending=true;
  try{
    const held=await navigator.wakeLock.request('screen');
    if(active()&&!document.hidden){
      wakeLock=held;
      held.addEventListener('release',()=>{if(wakeLock===held)wakeLock=null});
    }else await held.release();
  }catch{}finally{lockPending=false}
}
function state(s){
 const wasDone=phase==='done';
 body.dataset.phase=phase=s;syncWake();
 window.stmBusy?.(!['ready','done'].includes(s));
 const [a,b,msg]={
   drawing:['close',t('Skip spin','跳过动画'),''],
   ready:['play',t('Start timer','开始计时'),''],
   preparing:['pause',t('Pause','暂停'),''],
   running:['pause',t('Pause','暂停'),''],
   help:['play',remaining?(helpPrior==='ready'?t('Start timer','开始计时'):t('Resume','继续')):t('Retry','再试一次'),remaining?t('Take your time','慢慢想'):''],
   paused:['play',t('Resume','继续'),''],
   done:['history',inReply?t('Retry reply','重答追问'):t('Retry topic','重讲原题'),finishedAt===null?t('Time’s up','时间到'):t('Finished','已结束')]

 }[s];
 $('start').innerHTML=icon(a)+'<span>'+b+'</span>';
 $('next').hidden=s==='drawing';
 $('restart').hidden=s!=='paused';
 $('speak-now').hidden=s!=='preparing';
 $('finish').hidden=s!=='running';
 renderMarks();
 $('review').hidden=$('extras').hidden=s!=='done';
 if(s==='done'){
  renderReview();
  if(!usingPointer)$('summary').focus({preventScroll:true});
 }
 $('status').textContent=msg;updateClock();
 // Rapid retries can enter and leave the compact review before a resize
 // observer receives a frame. Refit both transitions synchronously.
 if(wasDone||s==='done')fit();
}
function reset(){
 attempt=null;finishedAt=null;marks=[];
 ({SPEECH,ROUND,cues,clockReadout}=modules["timing.mjs"](inReply?{...settings,speech:20}:settings));
 clearTimeout(timer);quiet();remaining=ROUND;flip(false);state('ready');
}
function tick(){
 if(!active())return;
 remaining=Math.max(0,deadline-performance.now());
 if(!remaining){clearTimeout(timer);state('done');return}
 else if(phase==='preparing'&&remaining<=SPEECH)state('running');
 else updateClock();
 armClock();
}
// Render at second boundaries. The monotonic deadline still handles tab
// suspension, early callbacks, pauses between seconds and slow devices.
function armClock(){
 clearTimeout(timer);
 const due=deadline-performance.now();
 timer=setTimeout(tick,Math.max(1,Math.ceil(due<=0?0:due%1000||1000)));
}
function begin(){
 if(!current||atHome())return;
 if(!remaining)reset();
 if(phase==='help')flip(false);
 clearTimeout(timer);
 if(document.hidden){quiet();state('paused');return}
 deadline=performance.now()+remaining;
 schedule(cues(remaining));
 state(remaining>SPEECH?'preparing':'running');
 armClock();
}
function toggle(){
 if(skipReveal()||!current)return;
 if(active()){
   tick();
   if(remaining){clearTimeout(timer);quiet();state('paused')}
 }else begin();
}
$('start').onclick=toggle;
$('next').onclick=draw;
$('restart').onclick=()=>{reset();begin()};
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    if(phase==='drawing')skipReveal();
    if(active())toggle();
    quiet();
  }
  syncWake();
});
function familyKeys(i){return Object.keys(groups).filter(k=>groups[k][3]===i)}
function familyFor(keys){
 if(!qMode||!keys.length)return -1;
 const i=groups[keys[0]][3];
 return keys.every(k=>groups[k][3]===i)&&familyKeys(i).length===keys.length?i:-1;
}
function showFamilies(){
 const strip=$('families');strip.replaceChildren();
 if(!qMode)return;
 for(const [i,name] of Speak60Questions.families.entries()){
  const b=document.createElement('button');b.type='button';b.textContent=familyName(i);b.dataset.family=i;
  b.onclick=()=>{
   draft=new Set(familyFor([...draft])===i?Object.keys(groups):familyKeys(i));
   renderList();
   const first=list.querySelector('input:checked');
   if(first)first.closest('label').scrollIntoView({block:'nearest'});
  };
  strip.append(b);
 }
}
function updateChecks(){
 const family=familyFor([...draft]);
 for(const b of $('families').children)b.setAttribute('aria-pressed',String(+b.dataset.family===family));
 const all=draft.size===Object.keys(groups).length;
 $('selectAll').textContent=all?t('Clear all','清空'):t('Select all','全选');
 $('apply').disabled=!draft.size;
 const count=Array.from(draft).reduce((n,k)=>n+groupsById[k].length,0);
 $('apply').textContent=count?t('Done · ','完成 · ')+number(count):t('Choose at least one','至少选一项');
}
$('selectAll').onclick=()=>{
 const keys=Object.keys(groups);
 draft=new Set(draft.size===keys.length?[]:keys);renderList();
};
$('apply').onclick=()=>{
 if(!draft.size)return;
 chooseCategories([...draft]);panel.close();goHome();
};
function renderList(){
 const term=normalize(search.value.trim());
 const q=expanded||qMode?term:term.replace(/^(67|6 7|six seven six seven)$/,'six seven');
 list.replaceChildren();list.scrollTop=0;
 $('actions').hidden=!!q;
 $('families').hidden=!qMode||!!q;
 list.classList.toggle('checking',!q);
 if(!q){
  for(const [k,[label]] of Object.entries(groups)){
   const row=document.createElement('label');row.className='checkrow';
   const box=document.createElement('input');
   box.type='checkbox';box.value=k;box.checked=draft.has(k);
   box.onchange=()=>{box.checked?draft.add(k):draft.delete(k);updateChecks()};
   const name=document.createElement('span');name.textContent=label;
   row.append(box,name);
   row.title=label+' · '+number(groupsById[k].length);
   list.append(row);
  }
  updateChecks();
  const note=document.createElement('p');note.className='details';
  if(qMode){
    note.textContent=t('Tap a collection to select its topics. These are original practice questions, including ESDP-style prompts.','点选一组即可选中其中全部主题。本题库为原创练习，包含 ESDP 风格的题目。');
    list.append(note);return;
  }
  if(expanded){
    note.textContent=simple?t('Grades 1–6 · Type a word or a question number to find it again.','一至六年级 · 输入关键词或题号，找回练过的题目。'):t('Find a question by number (1–'+number(collection.total)+'). Each combines a topic, a situation and a question pattern.','输入题号就能找到原题（1 至 '+number(collection.total)+'）。每道题都由话题、情境和问法组成。');
    list.append(note);
    return;
  }
  if(simple){
    note.textContent=t('Grades 1–6 · Tap Hint on a card for ideas in English and Chinese.','一至六年级 · 抽题后点“提示”，可查看中文提示和英文原题。');
    list.append(note);return;
  }
  note.innerHTML=ZH?'“即兴话题”参考了<a href="https://toastmasters-ywcaquebec.ca/wp-content/uploads/2023/11/365_Sample_Table_Topics_Questions.pdf" rel="noopener noreferrer">365 道话题合集</a>。“<a href="https://ggia.berkeley.edu/practice/36_questions_for_increasing_closeness" rel="noopener noreferrer">拉近距离的 36 问</a>”改编为单人练习，单独选中该类别时按原顺序出题。':'Table Topics draws inspiration from the <a href="https://toastmasters-ywcaquebec.ca/wp-content/uploads/2023/11/365_Sample_Table_Topics_Questions.pdf" rel="noopener noreferrer">365-question collection</a>. The <a href="https://ggia.berkeley.edu/practice/36_questions_for_increasing_closeness" rel="noopener noreferrer">36 Questions</a> are adapted for solo practice and follow the original order in their category.';
  list.append(note);
  return;
 }
 const matches=expanded?collection.search(q):library.filter(c=>c.searchText.includes(q)||(c.pinyin&&normalize(c.pinyin).replaceAll(' ','').includes(q.replaceAll(' ',''))));
 if(!matches.length){list.innerHTML='<p class="empty">'+t('No matches. Try a different word.','没有找到相关题目，换个词再试试。')+'</p>';return}
 for(const card of matches.slice(0,120)){
   const btn=document.createElement('button');btn.className='row';
   btn.innerHTML='<span class="symbol">'+groupIcon(card.group)+'</span><span>'+safe(card.text)+'<small class="meta">'+(card.pinyin?safe(card.pinyin)+' · ':'')+(card.def&&!card.serial?safe(card.def):groups[card.group][0])+(card.serial?' · #'+number(card.serial):'')+'</small></span>';
   btn.onclick=()=>{unlock();panel.close();chooseCard(card)};
   list.append(btn);
 }
 if(matches.length>120)list.insertAdjacentHTML('beforeend','<p class="details">'+t('Showing the first 120 matches. Type more to narrow your search.','仅显示前 120 条结果。再加几个字，缩小搜索范围。')+'</p>');
}
function openCategories(focusSearch=false){
 if(!ready||changing||launchPending||panel.open)return;
 draft=new Set(selected);
 search.value='';$('dialog-title').textContent=qMode?gradeLabel(grade)+t(' questions','题目'):t('Categories','选择类别');
 showFamilies();
 renderList();panel.showModal();
 $('browse').setAttribute('aria-expanded','true');
 $('categories').setAttribute('aria-expanded','true');
 if(focusSearch)search.focus();
}
$('browse').onclick=()=>openCategories();
$('find').onclick=()=>openCategories(true);
panel.onclose=()=>{if(!panel.open){search.value='';list.replaceChildren()}for(const id of ['browse','categories'])$(id).setAttribute('aria-expanded','false')};
let searchFrame;
search.oninput=()=>{
 cancelAnimationFrame(searchFrame);
 searchFrame=requestAnimationFrame(()=>{if(panel.open)renderList()});
};
$('close').onclick=()=>panel.close();
panel.onclick=e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()}};
let usingPointer=false;
document.addEventListener('pointerdown',()=>{usingPointer=true});
document.addEventListener('keydown',e=>{
 if(['Tab','Enter','Escape'].includes(e.key)||e.code==='Space'||['q','n'].includes(e.key.toLowerCase()))usingPointer=false;
 if(grades.open||changing||dialog.open||panel.open||intro.open||e.altKey||e.metaKey||e.ctrlKey||e.repeat||!ready||launchPending)return;
 if(e.key.toLowerCase()==='q'){e.preventDefault();openGrades();return}
 if(e.key.toLowerCase()==='n'){e.preventDefault();atHome()?push():draw();return}
 if(e.code==='Space'&&(!e.target.closest('button,a,select,input')||e.target.id==='start')){
   e.preventDefault();atHome()?push():toggle();
 }
 if(!atHome()&&e.key==='Escape'){if(phase==='help')explain();else if(!skipReveal())goHome()}
});
for(const wave of document.querySelectorAll('.wave')){
 wave.innerHTML=[12,28,51,33,70,93,59,35,56,42,22,33,14,8].map((n,i)=>'<b style="--h:'+n+'%;--delay:-'+(i*.307)+'s"></b>').join('');
}
let resizeFrame;
function requestFit(){
 if(!current||atHome())return;
 cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(fit);
}
window.addEventListener('resize',requestFit);
document.fonts?.addEventListener?.('loadingdone',requestFit);
if(window.ResizeObserver)new ResizeObserver(requestFit).observe(copy);
async function loadMillion(simple){
 const groups={},groupsById={};
 const [{makeCollection},decks]=await Promise.all([
   Promise.resolve(modules["million.js"]),
   readLocal(simple?'kids-million.json?v=8':'million.json?v=8').then(r=>r.json())
 ]);
 const collection=makeCollection(decks);
 for(const {id,name,icon} of decks){
   groups[id]=[topicName(id,name),'#eee',icon];
   groupsById[id]={length:collection.perDeck};
 }
 groupsById.all={length:collection.total};
 return {groups,groupsById,collection};
}
const simpleSayings=['夸别人做得好。','和对方击掌庆祝。','这件事做起来很容易。','相信对方能做到。','表示你很喜欢或赞同。','鼓励别人试一试。','夸别人做了明智的选择。','表示自己也想参加。','准备认真听别人说。','表示自己很乐意帮忙。','请大家为他们鼓掌。','修好后和新的一样。','就算没成功，也值得肯定。','鼓励别人大胆去做。','高兴得不得了。','准备好了，可以开始。','意想不到的好事。'];
const idiomDefinitions=new Map();
function localizeClassic(card,simple){
 const {text,group,index,zh,def}=card;
 card.original=text;
 if(!ZH)return;
 if(group==='chengyu'){
  if(!idiomDefinitions.size)documents['data/chengyu.json'].forEach(([id],i)=>{
   idiomDefinitions.set(id,documents['help.json'].chengyu[i][1].split('。')[0]+'。');
  });
  card.def=idiomDefinitions.get(text);
  card.en=card.equivalent?'“'+card.equivalent+'” · '+card.en:card.en;
  card.equivalent='';
 }else{
  card.text=(simple?translated.kids:translated.classic)[group][index];
  card.zh=(!simple&&translated.tips[group]?.[index])||zh;
  card.en=text;
  if(group==='quotes')card.def=translated.quotes[def];
  if(group==='slang'){
   card.def=simple?simpleSayings[index]:zh.split('。')[0]+'。';
   if(!simple)card.zh='想想谁可能这样说。用这句话编一段简短的对话。';
  }
 }
 card.searchText+=' '+normalize([card.text,card.def,card.zh].join(' '));
}
async function loadClassic(simple){
 const groups=classicGroups(simple),groupsById={},library=[];
 const starter=simple?await readLocal('kids-classic.json?v=10').then(r=>r.json()):null;
 const explanations=simple?null:await readLocal('help.json?v=10').then(r=>r.json());
 const groupsData=await Promise.all(Object.keys(groups).map(async group=>{
  if(simple)return [group,starter[group]];
  const r=await readLocal('data/'+group+'.json?v=5');
  if(!r.ok)throw Error('Missing prompts');
  return [group,await r.json()];
 }));
 for(const [group,items] of groupsData){
  groupsById[group]=items.map((item,index)=>{
   const [text,def='',pinyin='',equivalent='']=typeof item==='string'?[item]:item;
   const [en,zh]=simple?item.slice(4):explanations[group][index];
   const searchText=normalize([text,def,pinyin,equivalent,groups[group][0]+(!simple&&group==='connection'?' to fall in love':'')].join(' '));
   const card={text,def,pinyin,equivalent,en,zh,searchText,group,index,id:group+'-'+index};
   localizeClassic(card,simple);library.push(card);return card;
  });
 }
 groupsById.all=library;
 return {groups,groupsById,library};
}
const banks=new Map();
let changing=false;
async function bankFor(mode,g=0,mixed=edition2){
 const wantsQ=mode==='q',easy=mode==='simple';
 if(wantsQ&&!validGrade(g))throw Error('Invalid grade');
 const bankKey=wantsQ?'q'+g:(mixed?'mixed.':'classic.')+mode;
 if(!banks.has(bankKey)){
   const data=await (wantsQ?questionBank(g):mixed?loadMillion(easy):loadClassic(easy));
   banks.set(bankKey,data);
 }
 return banks.get(bankKey);
}
async function setBank(mode,g=0){
 const wantsQ=mode==='q',easy=mode==='simple';
 const bank=await bankFor(mode,g);
 const oldChoice=ready&&!qMode&&!wantsQ?(category==='all'?['all']:selected):null;
 const live=!atHome();
 if(live){skipReveal();reset()}
 level=mode;grade=wantsQ?g:0;simple=easy;qMode=wantsQ;expanded=edition2&&!qMode;
 ({groups,groupsById,library,collection}=bank);
 reflectLevel();
 const [initial]=prefs();
 const initialChoice=read('selected',typeof initial==='string'?initial.split('+'):['all']);
 const ids=oldChoice&&oldChoice.every(k=>Object.hasOwn(groupsById,k))?oldChoice:initialChoice;
 chooseCategories(ids);
 ready=true;
 storePref('speak60.level',level);
 if(qMode)storePref('speak60.grade',grade);
 if(!qMode&&!expanded&&!Object.keys(refs).length)refs={...documents['sources.json'],...documents['quote-sources.json']};
 if(live)draw();
}
async function switchLevel(mode,g=0){
 if(changing||!ready||launchPending||mode===level&&g===grade)return;
 changing=true;
 $('launch').disabled=true;
 body.setAttribute('aria-busy','true');
 try{
   await setBank(mode,g);
   try{history.replaceState(null,'',page(edition2,level,grade))}catch{}
 }catch{
   toast(t('Could not load this level. Tap again to retry.','无法加载这个级别，请再点一次。'));
 }finally{
   body.removeAttribute('aria-busy');
   $('launch').disabled=false;changing=false;
 }
}
async function init(){
 await loadTranslations();
 const startQ=requested==='q'&&validGrade(firstGrade);
 if(startQ){
   try{await setBank('q',firstGrade)}
   catch{await setBank('harder');toast(t('Questions unavailable. Tap By grade to retry.','题目暂时不可用。点“按年级”重试。'))}
 }else await setBank(requested==='simple'?'simple':'harder');
 $('launch').disabled=false;
 document.fonts.ready.then(fit);body.classList.add('loaded');
 if(requested==='q'&&!validGrade(firstGrade))openGrades();
}
window.addEventListener('pagehide',()=>{clearTimeout(timer);quiet()});
window.addEventListener('pageshow',e=>{
 if(e.persisted){
  for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close();
  if(!atHome())goHome();
  const shared=retrieve('stm.sound');
  if(shared==='off'||shared==='on'){settings.sound=shared==='on';applySettings()}
  savedTopic=bookmarkData();syncBookmark();
 }
});
init().catch(e=>{
 console.error(e);$('loadError').hidden=false;body.classList.add('loaded');
 $('launch').querySelector('.launch-type').textContent=t('Retry','重试');
 $('launch').disabled=false;$('launch').onclick=()=>location.reload();
});

return {};
})();
})();
