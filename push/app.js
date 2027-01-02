(()=>{
'use strict';
// The site selects a language before this standalone player starts.
const ZH=window.stmLang==='zh'||!window.stmLang&&new URLSearchParams(location.search).get('lang')==='zh';
const t=window.stmT||((en,zh)=>ZH?zh:en);
const locale=ZH?'zh-Hans':'en';
document.documentElement.lang=locale;
const decks=window.Speak60Decks||=Object.create(null);
// Keep one request per topic file. A late response is still useful. Only
// the latest choice can set the active level or release a queued spin.
const loading=new Map();
function deck(name){
 if(decks[name])return Promise.resolve(decks[name]);
 if(!loading.has(name)){
  const pending=new Promise((resolve,reject)=>{
   const el=document.createElement('script');
   el.src=(name==='hard'?'./challenges':'./deck-'+name)+'.js?v=1';
   el.fetchPriority=name==='hints'?'auto':'high';
   const finish=()=>{
    el.onload=el.onerror=null;el.remove();
    if(decks[name])resolve(decks[name]);
    else reject(Error('Missing topic collection '+name));
   };
   el.onload=el.onerror=finish;document.head.append(el);
  });
  loading.set(name,pending);
  const settled=()=>loading.delete(name);
  pending.then(settled,settled);
 }
 return loading.get(name);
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
  button.onclick=()=>{
   const next=t('zh','en');
   if(window.stmSwitch)return window.stmSwitch(next);
   const u=new URL(location.href);u.searchParams.set('lang',next);location.replace(u.href);
  };
 }
 if(!ZH)return;
 document.querySelector('meta[name="description"]').content='按下按钮抽题，开口即兴演讲。提供计时、中英文提示和适合一年级至十二年级及成人的 1,300 道开放题。';
 const texts={
  edition:'随机组合题目',mixName:'全部主题','tools-home':'← 演讲练习','speak-now':'现在开讲',finish:'提前结束',
  'category-name':'主题',simple:'简单',harder:'标准',hard:'困难',questions:'按年级',help:'提示',source:'出处','ready-label':'准备',
  'grades-title':'选择年级','grades-note':'每个级别有 100 道开放题','settings-title':'设置',defaults:'恢复默认',
  's60-language-label':'语言','intro-title':'怎么玩',selectAll:'清空',apply:'完成',
  'style-title':'演讲结构','structure-label':'结构','style-name':'自由发挥'
 };
 for(const [name,value] of Object.entries(texts))id(name).textContent=value;
 const labels={
  find:'搜索题目','tools-home':'回到演讲练习',level:'难度',forget:'删除已收藏的题目','pace-strip':'演讲结构',
  guide:'题目提示',clock:'还剩一分钟',home:'回到抽题页','close-grades':'关闭年级选择',dismiss:'取消',
  'close-intro':'关闭玩法说明',close:'关闭',search:'搜索题目',families:'题目合集',setup:'设置本轮练习','close-style':'关闭结构选择'
 };
 for(const [name,value] of Object.entries(labels))id(name).setAttribute('aria-label',value);
 for(const [name,value] of Object.entries({find:'搜索题目',categories:'更换类别',simple:'简单，适合小学一至六年级',harder:'标准题库',hard:'有挑战的特殊情境',questions:'按年级抽取开放题',home:'回到抽题页'}))id(name).title=value;
 for(const button of document.querySelectorAll('.gear')){
  button.title='设置';button.setAttribute('aria-label','设置');
 }
 document.querySelector('.stack').setAttribute('aria-label','演讲题目');
 document.querySelector('.clock-area').setAttribute('aria-label','演讲计时器');
 id('title').lastChild.textContent='一分钟演讲';
 id('intro-help').querySelector('span').textContent='怎么玩';
 id('resume-saved').querySelector('span').textContent='再练收藏题';
 id('start').querySelector('span').textContent='开始计时';
 id('restart').lastChild.textContent='重新计时';
 id('mark-undo').querySelector('span').textContent='撤销';
 document.querySelector('.grade-tip').textContent='抽题后点“提示”，就能看到思路和英文原题。';
 const options=id('options');
 for(const [name,label] of Object.entries({spin:'抽题动画时长',motion:'在“减少动态效果”下仍播放动画',speed:'滚动速度',prep:'准备时间',speech:'演讲时间',auto:'自动开始计时',sound:'提示音效',music:'抽题页背景音乐'})){
  options.elements[name].parentElement.firstChild.nodeValue=label;
 }
 options.querySelector('p').textContent='计时设置从下一轮开始生效。';
 options.querySelector('.save').textContent='保存';
 const steps=[
  null,
  ['想怎么讲就怎么讲。','默认自由发挥。想按时间分段，就选一种演讲结构。'],
  null,
  ['再试一次。','讲完勾选做到的事，请听众给反馈，或挑战 20 秒追问。可以在本机收藏一道题和自评。']
 ];
 id('steps').querySelectorAll('li').forEach((el,i)=>{
  if(!steps[i])return;
  el.firstElementChild.textContent=steps[i][0];el.lastChild.textContent=steps[i][1];
 });
 id('loadError').firstChild.nodeValue='暂时无法加载练习。';
 id('loadError').querySelector('a').textContent='重新加载';
}
setupPage();
const modules = Object.create(null);
modules["audio.js"] = (()=>{
// Optional effects must not block a round when the browser cannot play audio.
const api=window.STMSound;
let preview;
function call(key,...args){try{return api?.[key]?.(...args)}catch{}}
function quiet(){clearTimeout(preview);call('quiet')}
function play(key,seconds){if(!document.hidden)call('cue',key,seconds)}
function unlock(){call('unlock')}
function music(active){call('music',!!active&&!document.hidden)}
function audition(){
 quiet();unlock();music(false);play('drum',.8);
 preview=setTimeout(()=>{play('pop');preview=setTimeout(()=>music(document.body.classList.contains('home')&&!document.querySelector('dialog[open]')),370)},800);
}
return {call,play,quiet,unlock,music,audition};
})();
modules["reveal.js"] = (()=>{
const {play,quiet}=modules["audio.js"];
const result=document.getElementById('result'),strip=document.getElementById('ribbon');
const spinner=strip.parentElement;
const colors=['#ff775d','#75aaff','#ffe000','#00e9ad','#bb95ff','#ff9e24','#ff82bd','#49e1ff'];
let landing=Math.floor(Math.random()*colors.length);
function colorPrompt(){
 landing=(landing+1+Math.floor(Math.random()*(colors.length-1)))%colors.length;
 result.style.background=colors[landing];
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const spins=s=>s.spin>0&&(!reduced.matches||s.motion);
let finish;
function skipReveal(){
 if(!finish)return false;
 finish(true);return true;
}
function cancelReveal(){if(finish)finish(false)}
// Only categories roll through the window. Neither the winning question nor
// the rest of the deck enters the DOM until the draw has stopped.
function reveal(labels,winner,settings,onFinish){
 if(!spins(settings)){onFinish();return}
 const duration=settings.spin*1000;
 const n=Math.max(8,Math.round(duration*({13:.006,20:.008,26:.010}[settings.speed])));
 let handle,backup;
 const complete=land=>{
  if(finish!==complete)return;
  finish=null;cancelAnimationFrame(handle);clearTimeout(backup);quiet();
  spinner.hidden=true;strip.replaceChildren();strip.style.transform='';
  if(land)onFinish();
 };
 finish=complete;
 const shuffled=labels.slice();
 for(let i=shuffled.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];
 }
 const end=shuffled.indexOf(winner),offset=(end-(n+2)%shuffled.length+shuffled.length)%shuffled.length;
 const fragment=document.createDocumentFragment();
 const rows=n+5;
 const tone=Math.floor(Math.random()*colors.length);
 for(let j=0;j<rows;j++){
  const row=document.createElement('span');
  const label=shuffled[(j+offset)%shuffled.length];
  const color=colors[(j*3+tone)%colors.length];
  const mark=document.createElement('i');
  mark.innerHTML=label.icon;mark.style.background=color;
  row.append(mark,document.createTextNode(label.text));
  fragment.append(row);
 }
 strip.replaceChildren(fragment);spinner.hidden=false;
 play('drum',settings.spin);
 const start=performance.now();
 // Each label is 1/4 of the opening. Position by percentage to keep the
 // center line fixed on rotation or resize. At most a few rows are visible.
 const paint=now=>{
  if(finish!==complete)return;
  const t=Math.max(0,(now-start)/duration);
  if(t>=1){complete(true);return}
  const fraction=1-(1-t)**1.8;
  strip.style.transform='translate3d(0,'+(-(.5+n*fraction)*25)+'%,0)';
  handle=requestAnimationFrame(paint);
 };
 paint(start);
 backup=setTimeout(complete,duration+60,true);
}
return {colorPrompt,reveal,skipReveal,cancelReveal,spins,reduced};
})();
modules["icons.js"] = (()=>{
const shapes={
 home:'<path d="m3 10 9-7 9 7v10H15v-7H9v7H3z"/>',
 music:'<path d="M9 17V6l12-3v12M9 10l12-3"/><ellipse cx="5.5" cy="17.7" rx="3.5" ry="2.7"/><ellipse cx="17.5" cy="15.7" rx="3.5" ry="2.7"/>',
 listener:'<path d="M5 10a7 7 0 0 1 14 0c0 4-5 5-5 8a4 4 0 1 1-8 0M9 10a3 3 0 1 1 6 0c0 2-3 2-3 4"/>',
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
function clockReadout(ms){
 const prep=ms>SPEECH,seconds=Math.ceil((prep?ms-SPEECH:ms)/1000);
 return {prep,seconds,label:prep?String(seconds):String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')};
}

return {ROUND,SPEECH,clockReadout};
};
modules["million.js"] = (()=>{
// Stable question numbers. Each deck contains 100 subjects, 50 or 100 contexts
// and 10 questions. Only materialize the cards a speaker actually sees.

const fill=(frame,a,b)=>frame.replace('{a}',a).replace('{b}',b);
const key=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
const pick=size=>Math.floor(Math.random()*size);

function makeCollection(decks,translated){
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
 return {at,draw,search,total,perDeck};
}

return {makeCollection};
})();
modules["app.js"] = (()=>{
const {colorPrompt,reveal,skipReveal,cancelReveal,spins,reduced} = modules["reveal.js"];
const {unlock,play,quiet,call,music,audition} = modules["audio.js"];
const {icon} = modules["icons.js"];
const defaults={spin:2,speed:13,prep:5,speech:60,auto:true,sound:false,motion:false};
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
let {SPEECH,ROUND,clockReadout}=modules["timing.mjs"](settings);
let toastTimer;
const $=id=>document.getElementById(id), body=document.body;
const params=new URLSearchParams(location.search);
let edition2=params.get('edition')==='2';
function retrieve(k){try{return localStorage.getItem(k)}catch{return null}}
function storePref(k,v){try{localStorage.setItem(k,String(v))}catch{}}
const validMode=mode=>['simple','harder','hard','q'].includes(mode);
const alias=params.get('level');
const requested=validMode(alias)?alias:alias==='easy'?'simple':alias==='standard'?'harder':retrieve('speak60.level');
const validGrade=n=>Number.isInteger(n)&&n>=1&&n<=13;
const gradeParam=params.get('grade');
// The shared Q link always opens the grade chooser. A normal return visit
// restores the previous grade. Explicit grade links go straight to practice.
const firstGrade=gradeParam==='adults'?13:Number(gradeParam??(params.get('level')==='q'?0:retrieve('speak60.grade')));
const gradeLabel=n=>n===13?t('Adults','成人'):t('Grade '+n,n+' 年级');
let level='',grade=0,simple=false,hard=false,qMode=false,expanded=false,allLabel,prefix,collection,groups,groupsById,library;
const page=(v2,mode,g)=>'?'+(params.has('lang')?'lang='+t('en','zh')+'&':'')+(device||deviceId&&params.has('device')?'device='+encodeURIComponent(deviceId)+'&':'')+(v2?'edition=2&':'')+'level='+mode+(mode==='q'?'&grade='+(g===13?'adults':g):'');
const levels=['simple','harder','hard','q'];
const levelButtons=[$('simple'),$('harder'),$('hard'),$('questions')];
const levelButton=mode=>levelButtons[levels.indexOf(mode)];
function showEdition(mode,g=0){
 const edition=$('edition'),mixed=edition2&&mode!=='q'&&mode!=='hard';
 edition.hidden=mode==='q';
 $('grade').hidden=mode!=='q';
 if(mode==='q'){
   $('gradeName').textContent=gradeLabel(g);
   $('grade').setAttribute('aria-label',t('Change level, ','切换级别，当前为')+gradeLabel(g));
 }
 edition.href=page(!mixed,mode==='simple'?'simple':'harder');
 edition.textContent=mixed?t('Classic topics','经典题库'):t('Mix a random topic','随机组合题目');
 edition.title=mixed?t('Classic topics','经典题库'):t('Build questions from a million combinations','从一百万种组合里抽题');
 document.title=t('One-Minute Speech','一分钟演讲')+' · '+(mode==='q'?gradeLabel(g):mixed?t('Topic mixer','组合题库'):'Speak Too Much');
}
const grades=$('grades');
levelButtons[0].onclick=()=>switchLevel('simple');
levelButtons[1].onclick=()=>switchLevel('harder');
levelButtons[2].onclick=()=>switchLevel('hard');
levelButtons[3].onclick=$('grade').onclick=openGrades;
$('close-grades').onclick=()=>grades.close();
for(let g=1;g<=13;g++){
 const b=document.createElement('button');
 b.type='button';b.dataset.grade=g;
 b.textContent=g===13?t('Adults','成人'):g;
 b.setAttribute('aria-label',gradeLabel(g));
 b.onclick=()=>{
  grades.close();
  // A grade picked from a live round may take time to arrive. Show
  // its setup and wait for an explicit draw instead of timing in a dialog.
  if(!atHome()&&(!qMode||g!==grade))goHome();
  void switchLevel('q',g);
 };
 $('grade-list').append(b);
}
function openGrades(){
 if(launchPending||grades.open||restoring||changing&&!atHome())return;
 cancelWait();skipReveal();if(active())toggle();
 for(const button of $('grade-list').children)button.setAttribute('aria-pressed',String(qMode&&+button.dataset.grade===grade));
 grades.showModal();
 const choice=grades.querySelector('[aria-pressed="true"]')||$('grade-list').firstElementChild;
 choice.focus({preventScroll:true});
}
function reflectLevel(){
 prefix=hard?'speak60.hard.v1.':qMode?'speak60.q.v1.'+grade+'.':(simple?'kids.':'')+(expanded?'speak60.v2.':'offscript.');
 allLabel=qMode?t('All questions','全部问题'):expanded?t('1M topic mixer','百万组合题库'):t('All topics','全部主题');
 levelButtons.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(level===levels[i])));
 body.classList.toggle('simple',simple);
 body.classList.toggle('challenge-mode',hard);
 $('level-note').textContent=qMode?gradeLabel(grade)+t(' · 100 open questions',' · 100 道开放题'):
  hard?t('Tough choices, twists and tricky audiences.','取舍、反转，或面对挑剔的听众。'):
  expanded?t('A fresh mix of people, places and situations.','人物、地点和情境，随机组合出题。'):
  simple?t('Familiar topics for grades 1–6.','熟悉的生活话题，适合一至六年级。'):
  t('Everyday questions and big ideas.','从日常小事聊到抽象概念。');
 body.classList.toggle('question-mode',qMode);
 body.classList.toggle('million',expanded);
 showEdition(level,grade);
 search.placeholder=qMode?t('Search this level','搜索本级别题目'):expanded?t('Keyword or number','关键词或题号'):t('Search prompts','搜索题目');
 search.setAttribute('aria-label',qMode?t('Search all questions for '+gradeLabel(grade),'搜索'+gradeLabel(grade)+'的全部题目'):expanded?t('Search by keyword or question number','按关键词或题号搜索'):t('Search prompts','搜索题目'));
}
let questionLoad;
function questionData(){
 if(typeof Speak60Questions!=='undefined')return Promise.resolve(Speak60Questions);
 if(!questionLoad)questionLoad=new Promise((resolve,reject)=>{
   const el=document.createElement('script');
   el.src='./questions.js?v=1';el.fetchPriority='high';
   const fail=()=>{questionLoad=null;el.remove();reject(Error('Questions unavailable'))};
   el.onload=()=>typeof Speak60Questions==='undefined'?fail():resolve(Speak60Questions);
   el.onerror=fail;
   document.head.append(el);
 });
 // questions.js defines a global constant. Never execute a second copy.
 return questionLoad;
}
async function questionBank(g){
 const [{families,themes},translated]=await Promise.all([questionData(),ZH?deck('grade'):null]);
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
$('intro-help').onclick=()=>{
 if(launchPending||restoring)return;
 cancelWait();$('intro-go').disabled=!ready&&!changing;
 intro.showModal();
};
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
let queued=false,launchTimer,restoring=null,retryBank=null,slowTopics=false;
function paintLaunch(){
 const spin=spins(settings),button=$('launch');
 button.classList.toggle('queued',queued);
 button.querySelector('.launch-type').textContent=retryBank?t('RETRY','重试'):queued?t('WAIT','等待'):spin?t('SPIN','抽题'):t('DRAW','抽题');
 button.setAttribute('aria-label',retryBank?t('Retry and draw a topic','重试并抽题'):queued?t('Cancel the pending draw','取消等待抽题'):spin?t('Spin for a topic','转动抽题'):t('Draw a topic','直接抽题'));
}
function waitingNote(){
 paintLaunch();
 $('level-note').textContent=queued?t('Starting when ready. Tap again to cancel.','题目加载后自动抽取，再点一次取消。'):
  slowTopics?t('Still loading. You can change levels.','题目还在加载，可以先换个难度。'):t('Loading topics…','正在加载题目……');
}
function cancelWait(){
 if(!queued)return;
 queued=false;waitingNote();
}
function goHome(){
 if(!ready||launchPending||changing)return;
 cancelReveal();body.classList.add('home');
 topic=current=followUp=null;inReply=false;attempts=[[],[]];reset();syncMusic();
 for(const id of ['prompt','pinyin','equivalent','definition','subject','english','chinese','tag','tip','previous','summary','part-times','starter'])$(id).replaceChildren();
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
 if(!atHome()||launchPending||document.querySelector('dialog[open]')||document.hidden||restoring)return;
 unlock();
 if(changing){
  queued=!queued;
  waitingNote();
  return;
 }
 if(retryBank){
   queued=true;void switchLevel(retryBank.mode,retryBank.g);return;
 }
 if(!ready)return;
 launchPending=true;quiet();music(false);
 $('launch').classList.add('pressed');$('setup').inert=true;
 launchTimer=setTimeout(()=>{
  launchPending=false;$('setup').inert=false;$('launch').classList.remove('pressed');
  if(!document.hidden)draw();
 },reduced.matches?0:115);
}
$('launch').onclick=push;
function toast(t){clearTimeout(toastTimer);$('toast').textContent=t;$('toast').classList.add('show');toastTimer=setTimeout(()=>$('toast').classList.remove('show'),1800)}
const dialog=$('settings'),fields=$('options').elements;
for(const [k,values] of Object.entries(choices)){
 for(const n of values)fields[k].add(new Option(k==='speed'?({13:t('Classic','标准'),20:t('Fast','快速'),26:t('Turbo','极速')})[n]:n?n+t(' sec',' 秒'):t('Off','关闭'),n));
}
function fillSettings(values){
 for(const k of Object.keys(defaults))fields[k][choices[k]?'value':'checked']=values[k];
 fields.music.checked=values.music;
 $('motion-choice').style.display=matchMedia('(prefers-reduced-motion: reduce)').matches?'flex':'none';
 updateSpeed();
}
const secondsLabel=n=>n+t('s',' 秒');
// Format, timed cues and review language travel together. Freestyle has
// no segments or manual marks and never falls back to a structured cue.
const styles={
 free:{
  name:t('Freestyle','自由发挥'),
  labels:[t('On topic','切题'),t('Easy to follow','清楚'),t('Steady pace','节奏稳')],
  detail:t('Speak in any order. Just watch the clock.','顺序随你，只需留意时间。'),
  tips:[
   t('Choose one detail you want your listener to remember.','想想你最希望听众记住的一个细节。'),
   t('Say the trickiest idea using words a friend would use.','用跟朋友聊天时会用的词，说清楚最难懂的地方。'),
   t('Take a quiet breath before the sentence you want us to remember.','在最想让人记住的那句话前，停下来吸口气。')
  ],
  listener:t('Tell the speaker one detail you still remember.','告诉演讲者你还记得的一个细节。')
 },
 point:{
  name:t('Make a point','表达观点'),weights:[1,4,1],
  labels:[t('Point','观点'),t('Example','例子'),t('Meaning','意义')],
  starters:t('“I think…” · “For example…” · “This matters because…”','“我觉得……” · “比如……” · “这很重要，因为……”'),
  tips:[
   t('Put your opinion in the first sentence.','第一句就亮明观点。'),
   t('Name one person, place or moment in your example.','举例时，说出一个人物、地点或时刻。'),
   t('Say what your example tells us.','说说这个例子说明了什么。')
  ],
  listener:t('Say the point you heard in one sentence.','用一句话复述你听到的观点。')
 },
 story:{
  name:t('Tell a story','讲故事'),weights:[2,3,1],
  labels:[t('Scene','场景'),t('Twist','转折'),t('Result','结果')],
  starters:t('“There we were…” · “Suddenly…” · “In the end…”','“当时我们……” · “突然……” · “最后……”'),
  tips:[
   t('Give us one sound or sight from the scene.','讲一个让人仿佛身临其境的声音或画面。'),
   t('Show the moment the plan changed.','讲讲计划改变的那一刻。'),
   t('Show what was different by the end.','结尾交代事情有了什么变化。')
  ],
  listener:t('Which moment changed the story for you?','你觉得哪个瞬间改变了故事的走向？')
 },
 compare:{
  name:t('Compare two sides','比较两面'),weights:[2,2,2],
  labels:[t('One side','一面'),t('Other side','另一面'),t('Verdict','结论')],
  starters:t('“One option…” · “The alternative…” · “I would choose…”','“一种选择是……” · “另一种是……” · “我会选……”'),
  tips:[
   t('Name one advantage of the first option.','说出第一种选择的一个好处。'),
   t('Give the second option a fair hearing.','也说说第二种选择的可取之处。'),
   t('Say what tipped the balance for you.','点明让你做出选择的关键。')
  ],
  listener:t('What did the speaker weigh before choosing?','演讲者做决定前权衡了什么？')
 },
 pitch:{
  name:t('Pitch an idea','推介想法'),weights:[2,3,1],
  labels:[t('Problem','问题'),t('Solution','办法'),t('Ask','请求')],
  starters:t('“People struggle with…” · “What if…” · “Please try…”','“大家常常苦于……” · “不如这样……” · “请试试……”'),
  tips:[
   t('Name the person who needs this change.','指出最需要这个改变的是谁。'),
   t('Walk us through one way your idea could work.','举例说清楚你的办法怎样解决问题。'),
   t('Ask us to do one small thing today.','邀请听众今天就做一件小事。')
  ],
  listener:t('What could you do next if you agreed?','如果认同这个想法，你下一步能做什么？')
 },
 timeline:{
  name:t('Across time','时间线'),weights:[2,2,2],
  labels:[t('Past','过去'),t('Present','现在'),t('Future','未来')],
  starters:t('“I used to…” · “Now I…” · “Next I will…”','“以前我……” · “现在我……” · “接下来我会……”'),
  tips:[
   t('Show us what life looked like before.','用一个画面讲讲从前的样子。'),
   t('Point to a change we could see today.','指出一个今天就看得到的变化。'),
   t('Make a specific prediction for the future.','说一个对未来的具体预测。')
  ],
  listener:t('What changed between then and now?','从过去到现在，什么变了？')
 }
};
const styleKey='speak60.structure.v1';
let preference=retrieve(styleKey);
if(!Object.hasOwn(styles,preference))preference='free';
let structureId=preference;
const guideFor=()=>styles[structureId];
function structure(n){
 const weights=guideFor().weights;
 if(!weights)return [];
 const front=Math.round(n*weights[0]/6),back=Math.round(n*weights[2]/6);
 return [front,n-front-back,back];
}
function reflectStructure(){
 $('style-name').textContent=styles[preference].name;
 const live=$('round-style');
 live.querySelector('span').textContent=guideFor().name;
 live.setAttribute('aria-label',t('Speaking structure, ','演讲结构，')+guideFor().name);
 live.title=t('Choose a structure','选择演讲结构');
 live.hidden=phase==='drawing';
 body.classList.toggle('free',!guideFor().weights);
}
const styleDialog=$('structures');
function openStyles(){
 if(launchPending||restoring||phase==='drawing'||!atHome()&&(!ready||changing))return;
 cancelWait();
 if(active())toggle();
 const home=atHome(),after=!home&&(phase==='done'||phase==='help'&&helpPrior==='done'),live=!home&&!after;
 const picked=home?preference:structureId;
 $('style-note').textContent=after?t('Choose a structure to try the same topic again.','选一种结构，再讲一次同一道题。'):
  live?t('Choose a guide, then resume. Changing it clears this take’s timing marks.','选好结构后点继续。换结构会清除本次的分段标记。'):
  t('Pick a guide for this and future rounds. You can switch at any time.','为这轮和以后的练习选一种结构，随时可换。');
 const list=$('style-list');
 list.replaceChildren();
 for(const [id,style] of Object.entries(styles)){
  const btn=document.createElement('button'),copy=document.createElement('span');
  btn.type='button';btn.dataset.style=id;
  const name=document.createElement('b'),hint=document.createElement('small');
  name.textContent=style.name;
  hint.textContent=style.detail||style.labels.join(' → ');
  copy.append(name,hint);
  btn.setAttribute('aria-pressed',String(picked===id));
  btn.innerHTML=icon({free:'shuffle',point:'concepts',story:'stories',compare:'choices',pitch:'slang',timeline:'history'}[id]);
  btn.append(copy);
  if(picked===id)btn.insertAdjacentHTML('beforeend',icon('check'));
  btn.onclick=()=>{
   styleDialog.close();
   preference=id;storePref(styleKey,id);
   if(structureId!==id)marks=[];
   structureId=id;reflectStructure();
   if(home)return;
   if(after){
    reset();
    if(settings.auto)begin();else state('ready');
    afterReveal();
    return;
   }
   if(phase==='help')explain();
   renderMarks();updateStructure();fit();
  };
  list.append(btn);
 }
 styleDialog.showModal();
 list.querySelector('[aria-pressed=true]').focus();
}
$('style-picker').onclick=$('round-style').onclick=openStyles;
$('close-style').onclick=()=>styleDialog.close();
let device=null;
const deviceId=params.get('device');
async function loadDevice(){
 if(!deviceId||deviceId.length>96)return;
 const script=document.createElement('script');
 script.src='./devices.js?v=1';
 script.onload=()=>{
  const content=window.Speak60Devices;
  if(!content||!Object.hasOwn(content,deviceId))return;
  const card=content[deviceId];
  if(![card.name,card.rule,card.model].every(pair=>Array.isArray(pair)&&pair.length===2&&pair.every(x=>typeof x==='string')))return;
  device=card;
  const target=document.createElement('aside');
  target.id='practice-target';
  const details=document.createElement('details'),summary=document.createElement('summary');
  summary.textContent=t('Try ','试试')+t(...device.name);
  const rule=document.createElement('p'),example=document.createElement('p');
  rule.textContent=t(...device.rule);
  example.textContent='“'+t(...device.model)+'”';
  const link=document.createElement('a');
  link.href='/practice/rhetorical-devices/?device='+encodeURIComponent(deviceId)+'&lang='+t('en','zh');
  link.textContent=t('Back to lesson','返回课程');
  details.append(summary,example);
  const dismiss=document.createElement('button');
  dismiss.setAttribute('aria-label',t('Dismiss this practice target','取消本轮修辞目标'));
  dismiss.innerHTML=icon('close');
  dismiss.onclick=()=>{
   device=null;params.delete('device');target.remove();
   try{const q=new URL(location.href);q.searchParams.delete('device');history.replaceState(null,'',q.href)}catch{}
   if(ready&&!changing)reflectLevel();$('launch').focus({preventScroll:true});
  };
  target.append(details,rule,link,dismiss);
  $('setup').prepend(target);
  if(ready&&!changing)reflectLevel();
  if(phase==='help')showHint();
 };
 document.head.append(script);
}
const hasEffects=typeof window.STMSound?.cue==='function'&&typeof window.STMSound?.setSound==='function';
const hasMusic=typeof window.STMSound?.music==='function'&&typeof window.STMSound?.setMusic==='function';
fields.sound.disabled=!hasEffects;
fields.music.disabled=!hasMusic;
function paintSound(){
 const enabled=hasEffects&&settings.sound;
 for(const id of ['sound','round-sound']){
  const btn=$(id);
  btn.innerHTML=icon(enabled?'sound':'mute');
  if(id==='sound'){
   const label=document.createElement('span');
   label.textContent=!hasEffects?t('No effects','音效不可用'):enabled?t('Effects on','音效开'):t('Effects off','音效关');
   btn.append(label);
  }
  btn.setAttribute('aria-pressed',String(enabled));
  if(!hasEffects){
   btn.disabled=true;
   btn.title=t('No effects available. You can still play.','音效不可用，仍可抽题。');
   btn.setAttribute('aria-label',btn.title);
   continue;
  }
  const visible=enabled?t('Effects on','音效开'):t('Effects off','音效关');
  btn.setAttribute('aria-label',visible+(!enabled&&id==='sound'?t(' · Turn on the drumroll and hear a preview',' · 打开音效，试听鼓声和揭题音'):''));
  btn.setAttribute('aria-description',enabled?t('Mute sound effects','关闭音效'):t('Turn on sound effects','开启音效'));
  btn.title=enabled?t('Mute sound effects','关闭提示音效'):id==='sound'?t('Turn on effects and preview the drumroll and pop','开启音效，试听鼓声和揭题音'):t('Turn on sound effects','开启提示音效');
 }
}
function paintMusic(on){
 const btn=$('music');
 if(!hasMusic){
  btn.disabled=true;
  btn.querySelector('span').textContent=t('No music','音乐不可用');
  btn.title=t('No music available. You can still play.','音乐不可用，仍可抽题。');
  btn.setAttribute('aria-label',btn.title);
  return;
 }
 const state=on?t('Music on','音乐开'):t('Music off','音乐关');
 btn.querySelector('span').textContent=state;
 btn.setAttribute('aria-label',state+t(' · Setup only',' · 仅在抽题页播放'));
 btn.setAttribute('aria-pressed',String(!!on));
 btn.title=on?t('Mute setup music','关闭抽题页音乐'):t('Play music during setup','在抽题页播放音乐');
}
$('music').onclick=()=>{
 const next=!call('getMusic');
 call('setMusic',next);paintMusic(call('getMusic'));syncMusic();
};
call('watchMusic',paintMusic);
paintMusic(call('getMusic'));
window.addEventListener('stm:music-unavailable',()=>toast(t('Music is unavailable. You can still play.','暂时无法播放音乐，仍可抽题。')));
function syncMusic(){
 music(atHome()&&!launchPending&&!document.querySelector('dialog[open]'));
}
function showInstructions(spin,auto,prep){
 const steps=$('steps').children;
 steps[0].firstElementChild.textContent=spin?t('Spin for a topic.','转动抽题。'):t('Draw a topic.','直接抽题。');
 const effect=!hasEffects?'':spin?t(' Turn on Effects for a drumroll.','开启音效就能听到鼓声。'):t(' Turn on Effects for a pop.','开启音效就能听到揭题音。');
 steps[0].lastChild.textContent=effect+(spin?t(' Tap Skip spin to reveal it right away.','想马上看题，点“跳过动画”。'):t(' Your topic appears immediately.','点一下就能看到题目。'));
 steps[2].firstElementChild.textContent=!auto?t('Tap Start timer when you’re ready.','准备好了，点“开始计时”。'):
  prep?t('Speak when prep ends.','准备倒计时结束就开讲。'):t('Speak as soon as the topic appears.','看到题目就开讲。');
 steps[2].lastChild.textContent=t(' Hint pauses the timer. Change prep and speaking time in Settings.','点“提示”会暂停计时。可以在“设置”里调整准备和演讲时长。');
}
function applySettings(){
 paintSound();
 const {speech,prep,auto}=settings,spin=spins(settings);
 showInstructions(spin,auto,prep);
 const launch=spin?t('Spin for a topic','转动抽题'):t('Draw a topic','直接抽题');
 paintLaunch();
 $('next').querySelector('span').textContent=spin?t('Spin again','再抽一题'):t('New topic','换一题');
 $('intro-go').querySelector('span').textContent=spin?t('Spin now','现在抽题'):t('Draw now','直接抽题');
 $('s60intro').textContent=auto?
  (prep?t(launch+'. Think for '+secondsLabel(prep)+'. Speak for '+secondsLabel(speech)+'.','随机抽题，准备 '+secondsLabel(prep)+'，讲 '+secondsLabel(speech)+'。'):
    t(launch+' and speak for '+secondsLabel(speech)+' right away.','抽到题就开讲，限时 '+secondsLabel(speech)+'。')):
  t(launch+'. Tap Start timer when you’re ready.','抽题后准备好了，再点“开始计时”。');
 const timing=t('Settings · Prep '+secondsLabel(prep)+', speak '+secondsLabel(speech),'设置 · 准备 '+secondsLabel(prep)+'，演讲 '+secondsLabel(speech));
 document.querySelector('#launch-meta .gear').title=timing;
 reflectStructure();
}
function enableSound(next,preview=false){
 settings.sound=!!next;
 call('setSound',settings.sound);
 if(!next)quiet();
 paintSound();
 if(next&&preview)audition();
 if(!next&&atHome())syncMusic();
}
$('sound').onclick=$('round-sound').onclick=()=>enableSound(!settings.sound,atHome()&&!launchPending);
if(retrieve('stm.sound')===null&&settings.sound)call('setSound',true);
call('watchSound',on=>{settings.sound=!!on;paintSound()});
window.addEventListener('storage',e=>{
 if(e.key==='stm.sound'||!e.key){
  settings.sound=e.newValue==='on';paintSound();
  if(!settings.sound)quiet();
 }
});
reduced.addEventListener?.('change',()=>{
 if(!spins(settings))skipReveal();
 applySettings();
});
applySettings();
syncMusic();
function updateSpeed(){
 fields.speed.disabled=!Number(fields.spin.value)||($('motion-choice').style.display==='flex'&&!fields.motion.checked);
}
fields.spin.onchange=fields.motion.onchange=updateSpeed;
$('defaults').onclick=()=>fillSettings({...defaults,music:false});
$('dismiss').onclick=()=>dialog.close();
for(const sheet of [dialog,intro,grades,styleDialog,panel])sheet.addEventListener('close',syncMusic);
for(const gear of document.querySelectorAll('.gear'))gear.onclick=()=>{
 if(launchPending||restoring)return;
 cancelWait();skipReveal();
 if(active())toggle();
 quiet();music(false);
 fillSettings({...settings,music:!!call('getMusic')});dialog.showModal();
};
$('options').onsubmit=e=>{
 e.preventDefault();
 const before=settings.sound;
 for(const k of Object.keys(defaults))settings[k]=choices[k]?Number(fields[k].value):fields[k].checked;
 call('setMusic',fields.music.checked);
 if(settings.sound!==before)enableSound(settings.sound);
 dialog.close();applySettings();syncMusic();
 try{localStorage.setItem(key,JSON.stringify(settings))}catch{toast(t('Settings saved for this visit only.','设置仅在本次访问中生效。'))}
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
function showHint(){
 const card=current;
 supplyHint(card);
 $('subject').textContent=card.text;
 $('subject').lang=card.pinyin?'zh-Hans':locale;
 $('english').textContent=card.delayed?t('Loading the hint…',''):card.en;
 $('chinese').textContent=card.delayed?t('','提示加载中……'):card.zh;
 const parts=[guideFor().starters,device&&[t(...device.name),t(...device.rule),'“'+t(...device.model)+'”'].join(' · ')].filter(Boolean);
 $('starter').textContent=parts.join(' \n');
 $('starter').hidden=!parts.length;
 guide.scrollTop=0;
 fit();
 if(card.delayed){
  const suggest=()=>{
   if(current!==card||phase!=='help'||!card.delayed)return;
   $('english').textContent=t('Think of one moment that comes to mind.',card.en);
   $('chinese').textContent=t('','想想这道题让你联想到了哪个瞬间。');fit();
  };
  const pause=setTimeout(suggest,4000);
  deck('hints').then(()=>{
   if(current!==card||phase!=='help')return;
   supplyHint(card);
   if(card.delayed)suggest();else showHint();
  }).catch(suggest).finally(()=>clearTimeout(pause));
 }
}
// Keep keyboard focus visible at large text sizes without jumping past the prompt.
function focusRound(id){
 if(usingPointer)return;
 const control=$(id);
 control.focus({preventScroll:true});
 keepVisible(control);
}
function keepVisible(control){
 if(usingPointer||document.activeElement!==control)return;
 const {top,bottom}=control.getBoundingClientRect();
 if(top<5||bottom>innerHeight-5)window.scrollBy({top:top<5?top-5:bottom-innerHeight+5,behavior:'instant'});
}
// Firefox can leave a partly visible button clipped when Tab moves to it.
document.addEventListener('focusin',event=>{
 const el=event.target;
 if(!usingPointer&&!atHome()&&el instanceof HTMLElement&&el.matches('.practice button'))
  requestAnimationFrame(()=>keepVisible(el));
});
function explain(){
 if(!current||atHome())return;
 if(phase==='help'){flip(false);state(!remaining?'done':helpPrior==='ready'?'ready':'paused');return}
 skipReveal();
 if(active())tick();
 clearTimeout(timer);quiet();helpPrior=phase;
 state('help');flip(true);showHint();
 focusRound('start');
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
   if(o.expanded?!/^m[1-9]\d{0,6}$/.test(o.id):!/^[a-z0-9]+-\d+(?:-\d+)?$/.test(o.id))return null;
   if(o.mode!=='q'&&o.grade!==0||o.mode==='hard'&&o.expanded)return null;
   if(!Object.hasOwn(styles,o.style))o.style='point';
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
 savedTopic={mode:level,grade,expanded,id:topic.id,style:mainTake?.style??structureId,take:mainTake&&{seconds:mainTake.seconds,limit:mainTake.limit,checks:mainTake.checks.slice()}};
 storePref(bookmarkKey,JSON.stringify(savedTopic));
 syncBookmark();
 toast(bookmarkData()?.id===topic.id?t('Topic, timing and self-check saved here.','题目、用时和自评已保存在本机。'):t('Saved for this visit only.','仅在本次访问中收藏。'));
};
// A saved prompt can live in a different deck. A new action on the setup
// screen takes precedence even when that file arrives much later.
function cancelRestore(){
 if(!restoring)return;
 restoring=null;changing=false;
 $('resume-saved').querySelector('span').textContent=t('Retry saved topic','再练收藏题');
 $('mix').removeAttribute('aria-busy');
}
document.addEventListener('click',e=>{
 if(restoring&&e.target.closest('button,a')&&!e.target.closest('#resume-saved'))cancelRestore();
},true);
$('resume-saved').onclick=async()=>{
 if(restoring){cancelRestore();return}
 if(!ready||!atHome()||changing||launchPending||!savedTopic)return;
 const o={...savedTopic};
 unlock();
 changing=true;restoring=o;
 $('mix').setAttribute('aria-busy','true');
 $('resume-saved').querySelector('span').textContent=t('Loading · Cancel','加载中 · 取消');
 try{
   const bank=await bankFor(o.mode,o.grade,o.expanded);
   if(restoring!==o)return;
   const card=o.expanded?bank.collection.at(Number(o.id.slice(1))):bank.library.find(c=>c.id===o.id);
   if(!card||card.id!==o.id){forgetBookmark();toast(t('That topic is no longer available.','这道题已下架。'));return}
   edition2=o.expanded;
   await setBank(o.mode,o.grade);
   if(restoring!==o)return;
   try{history.replaceState(null,'',page(edition2,level,grade))}catch{}
   chooseCard(card,o.take&&{...o.take,style:o.style});
 }catch{if(restoring===o)toast(t('Could not load that topic. Try again.','暂时无法加载这道题，请重试。'))}
 finally{if(restoring===o)cancelRestore()}
};
window.addEventListener('storage',e=>{
 if(e.key===bookmarkKey||!e.key){cancelRestore();bookmarkedTake=null;savedTopic=bookmarkData();syncBookmark()}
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
 if(card.follow){
  const [en,zh]=card.follow;
  return {text:t(en,zh),group:'follow',en:ZH?en:'What changed since your first answer?',zh:ZH?'和刚才的发言相比，什么变了？':zh};
 }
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
 return {text:t(en,zh),group:'follow',en:ZH?en:'What comes to mind first?',zh:ZH?'你最先想到的是什么？':zh};
}
function checkLabels(){return guideFor().labels}
// Marks use speech time; never include preparation or the time spent reading a hint.
function renderMarks(){
 const action=$('mark-actions');
 action.hidden=!guideFor().weights||!['running','preparing','ready','paused'].includes(phase);
 if(action.hidden){$('mark-times').textContent='';return}
 const live=phase==='running',paused=phase==='paused',full=marks.length===2;
 const labels=checkLabels(),next=$('mark-next'),undo=$('mark-undo');
 const times=marks.map((s,i)=>t(labels[i+1]+' at '+secondsLabel(s),s+' 秒 · '+labels[i+1])).join(' · ');
 action.classList.toggle('marked',full&&(live||paused));
 $('mark-tip').hidden=live||paused;
 $('mark-tip').textContent=t('Follow the blue bar or mark your own timing.','参考蓝条分段，或点按记录自己的节奏。');
 $('mark-times').textContent=times;
 next.hidden=(!live&&!paused)||full;
 next.disabled=!live;
 if(!full)next.textContent=t('Mark “'+labels[marks.length+1]+'”','标记“'+labels[marks.length+1]+'”开始');
 undo.hidden=(!live&&!paused)||!marks.length;
 if(marks.length)undo.setAttribute('aria-label',t('Undo mark at '+secondsLabel(marks.at(-1)),'撤销第 '+marks.at(-1)+' 秒的标记'));
}
$('mark-next').onclick=()=>{
 if(phase!=='running'||!guideFor().weights||marks.length>=2)return;
 tick();
 if(phase!=='running')return;
 marks.push(Math.round((SPEECH-remaining)/1000));
 renderMarks();
 if(marks.length===2)focusRound('mark-undo');
};
$('mark-undo').onclick=()=>{
 if(!['running','paused'].includes(phase)||!marks.length)return;
 marks.pop();renderMarks();
 focusRound(phase==='running'?'mark-next':'start');
};
function renderPartReview(){
 const label=checkLabels();
 const [first,last]=attempt.marks;
 $('part-review').hidden=first===undefined;
 $('part-bar').hidden=last===undefined||!attempt.seconds;
 if(first===undefined){$('part-times').textContent='';return}
 if(last===undefined){
  $('part-times').textContent=t(label[1]+' started at '+secondsLabel(first)+'.','第 '+first+' 秒开始“'+label[1]+'”。');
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
 const [front,,back]=structure(attempt.limit),label=checkLabels();
 if(first>front+Math.max(1,Math.round(front*.25))){
  return t('Try reaching “'+label[1]+'” by '+secondsLabel(front)+'.','下次试试在第 '+front+' 秒进入“'+label[1]+'”。');
 }
 if(last!==undefined&&attempt.seconds-last<back-Math.max(1,Math.round(back*.25))){
  return t('Leave '+secondsLabel(back)+' for “'+label[2]+'”.','给“'+label[2]+'”留出 '+back+' 秒。');
 }
 return '';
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
let listening=false;
function reviewTip(){
 const guide=guideFor();
 if(listening)return guide.listener;
 const checked=attempt.checks,started=checked.some(Boolean);
 const missed=checked.findIndex(v=>!v);
 const timing=timingTip();
 if(timing&&(missed<0||!started))return timing;
 if(!started){
   if(inReply)return t('Try your reply again using different words.','换种说法再回答一次。');
   if(topic?.follow)return t('Try the follow-up to see what changes in this situation.','试试追问，看看情境有了什么变化。');
   return t('Try again. Keep the sentence you liked most.','再讲一次，保留你最满意的那句话。');
 }
 if(missed>=0)return guide.tips[missed];
 if(attempt.seconds<attempt.limit*.65)return t('Use a few more seconds to bring one detail to life.','还可以多用几秒，把一个细节讲得更生动。');
 return t('Try the same topic for a different audience.','换一群听众，再讲一次这道题。');
}
function renderChecks(){
 const labels=checkLabels();
 const listener=$('listener');
 listener.setAttribute('aria-pressed',String(listening));
 listener.querySelector('span').textContent=t('Listener','听众');
 listener.title=listening?t('Return to your self-check','回到自评'):t('Ask a listener to check this take','请听众给这次发言反馈');
 $('ask-review').textContent=listening?t('What did you hear?','你听到了什么？'):t('What worked?','哪些做到了？');
 const checks=listening?attempt.heard:attempt.checks;
 buttons.forEach((b,i)=>{
   b.setAttribute('aria-pressed',String(checks[i]));
   b.textContent=labels[i];
   if(checks[i])b.insertAdjacentHTML('afterbegin',icon('check'));
 });
 $('tip').textContent=reviewTip();
}
$('listener').onclick=()=>{
 if(!attempt||phase!=='done')return;
 listening=!listening;renderChecks();
};
buttons.forEach((b,i)=>{b.onclick=()=>{
 if(!attempt||phase!=='done')return;
 const checks=listening?attempt.heard:attempt.checks;
 checks[i]=!checks[i];renderChecks();
 // A listener's opinion is never written to storage.
 if(!listening&&bookmarkedTake===attempt&&bookmarkMatches()&&savedTopic.take){
   savedTopic.take.checks=attempt.checks.slice();storePref(bookmarkKey,JSON.stringify(savedTopic));
 }
}});
function renderReview(){
 const log=attempts[inReply?1:0];
 if(!attempt){
   listening=false;
   attempt={seconds:finishedAt??SPEECH/1000,limit:SPEECH/1000,checks:[false,false,false],heard:[false,false,false],marks:marks.slice(),style:structureId};
   log.push(attempt);
 }
 const label=inReply?t('Reply ','追问 · 第 '):t('Take ','第 ');
 $('summary').textContent=label+log.length+t(' · ',' 次 · ')+secondsLabel(attempt.seconds)+' / '+secondsLabel(attempt.limit);
 const prev=log.at(-2);
 $('previous').hidden=!prev;
 if(prev){
   const timing=secondsLabel(prev.seconds)+(prev.limit!==attempt.limit?' / '+secondsLabel(prev.limit):'');
   const marked=prev.checks.filter(Boolean).length;
   const same=prev.style===structureId;
   const saved=(prev.fromBookmark?t('Saved','收藏时'):t('Previous','上次'))+' · '+timing;
   const detail=marked&&same?t(marked+'/3 marked','勾选了 '+marked+' 项'):!same?(styles[prev.style]||styles.point).name:'';
   $('previous').textContent=saved+(detail?' · '+detail:'');
 }else $('previous').textContent='';
 $('follow').querySelector('span').textContent=inReply?t('Retry speech','重讲原题'):t('20s follow-up','20 秒追问');
 renderPartReview();renderChecks();syncBookmark();
}
function updateStructure(){
 const guide=guideFor(),strip=$('pace-strip');
 strip.hidden=!guide.weights||['drawing','done','help'].includes(phase);
 if(strip.hidden)return;
 const [front,,back]=structure(SPEECH/1000);
 const running=phase==='running'||phase==='paused'&&remaining<=SPEECH;
 const activeIndex=running?(remaining>SPEECH-front*1000?0:remaining>back*1000?1:2):-1;
 const last=attempts[inReply?1:0].at(-1);
 const focus=last&&last.style===structureId&&last.checks.some(Boolean)?last.checks.findIndex(v=>!v):-1;
 Array.from(strip.children).forEach((el,i)=>{
   const label=guide.labels[i];
   if(el.textContent!==label)el.textContent=label;
   el.classList.toggle('focus-beat',focus===i);
   el.title=focus===i?t('Focus on this part in your retry','重练时重点关注这一部分'):'';
   if(i===activeIndex)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');
 });
}
function startTopic(card){
 quiet();music(false);topic=card;inReply=false;followUp=null;structureId=preference;
 attempts=[[],[]];reset();
}
function chooseCard(card,savedTake){
 startTopic(card);
 if(savedTake)attempts[0].push({...savedTake,fromBookmark:true});
 present(card);
 if(settings.auto)begin();else state('ready');
 focusRound('start');
}
$('follow').onclick=()=>{
 if(phase!=='done'||!topic||changing)return;
 unlock();
 inReply=!inReply;
 if(inReply&&!followUp)followUp=makeFollowUp(topic);
 reset();present(inReply?followUp:topic,false);
 if(settings.auto)begin();else state('ready');
 focusRound('start');
};
$('speak-now').onclick=()=>{
 if(phase!=='preparing')return;
 clearTimeout(timer);remaining=SPEECH;begin();
 focusRound('start');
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
function afterReveal(){
 focusRound('start');
}
function draw(){
 if(skipReveal()||!ready||document.hidden)return;
 unlock();
 const next=nextCard();
 startTopic(next);
 body.classList.remove('home');
 window.scrollTo(0,0);
 for(const id of ['prompt','pinyin','equivalent','definition','subject','english','chinese','tag','starter'])$(id).replaceChildren();
 $('source').removeAttribute('href');$('source').hidden=true;
 state('drawing');
 const labels=selected.map(name=>({text:groups[name][0],icon:groupIcon(name)}));
 const winner=labels[selected.indexOf(next.group)];
 if(labels.length===1)labels.push(
  {text:t('Get ready','准备好'),icon:icon('timer')},
  {text:t('One topic','一道题'),icon:icon('weird')},
  {text:secondsLabel(settings.speech),icon:icon('slang')}
 );
 afterReveal();
 reveal(labels,winner,settings,()=>{
   present(next);
   if(settings.auto)begin(true);else state('ready');
   play('pop');afterReveal();
 });
}
function updateClock(){
 const {prep,seconds,label}=clockReadout(['drawing','ready'].includes(phase)?SPEECH:remaining);
 $('ready-label').hidden=!prep;
 clock.textContent=label;
 clock.setAttribute('datetime','PT'+seconds+'S');
 clock.setAttribute('aria-label',t(seconds+(seconds===1?' second':' seconds')+(prep?' to prepare':' remaining'),(prep?'准备时间还剩 ':'还剩 ')+seconds+' 秒'));
 body.classList.toggle('urgent',!prep&&seconds<=5&&seconds>0);
 const fraction=prep?(remaining-SPEECH)/(ROUND-SPEECH):remaining/SPEECH;
 $('meter').firstElementChild.style.transform='scaleX('+Math.min(1,Math.max(0,fraction))+')';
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
 const wasDrawing=phase==='drawing';
 body.dataset.phase=phase=s;syncWake();
 // During the spin the prompt heading is hidden. Give the visible title its role until reveal.
 if(wasDrawing||s==='drawing'){
  const wordmark=document.querySelector('.round-wordmark');
  if(s==='drawing'){
   wordmark?.setAttribute('role','heading');wordmark?.setAttribute('aria-level','1');
  }else{
   wordmark?.removeAttribute('role');wordmark?.removeAttribute('aria-level');
  }
 }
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
 $('help').hidden=s==='drawing';$('categories').hidden=s==='drawing';
 reflectStructure();
 $('restart').hidden=s!=='paused';
 $('speak-now').hidden=s!=='preparing';
 $('finish').hidden=s!=='running';
 renderMarks();
 $('review').hidden=$('extras').hidden=s!=='done';
 if(s==='done'){
  renderReview();
  focusRound('summary');
 }
 $('status').textContent=msg;updateClock();
 $('clock-state').textContent={
  drawing:t('Spinning','抽题中'),
  preparing:t('Get ready. '+secondsLabel(Math.ceil((remaining-SPEECH)/1000))+' to prepare.','准备时间 '+secondsLabel(Math.ceil((remaining-SPEECH)/1000))+'。'),
  running:t('Speak now. '+secondsLabel(Math.ceil(remaining/1000))+' remaining.','现在开讲。还剩 '+secondsLabel(Math.ceil(remaining/1000))+'。'),
  paused:t('Timer paused.','已暂停计时。')
 }[s]||'';
 // Rapid retries can enter and leave the compact review before a resize
 // observer receives a frame. Refit both transitions synchronously.
 if(wasDrawing||wasDone||s==='done')fit();
}
function reset(){
 attempt=null;finishedAt=null;marks=[];
 ({SPEECH,ROUND,clockReadout}=modules["timing.mjs"](inReply?{...settings,speech:20}:settings));
 clearTimeout(timer);quiet();remaining=ROUND;flip(false);state('ready');
}
function tick(){
 if(!active())return;
 remaining=Math.max(0,deadline-performance.now());
 if(!remaining){clearTimeout(timer);play('end');state('done');return}
 else if(phase==='preparing'&&remaining<=SPEECH){if(SPEECH-remaining<250)play('start');state('running')}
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
function begin(landing=false){
 if(!current||atHome())return;
 if(!remaining)reset();
 if(phase==='help')flip(false);
 clearTimeout(timer);
 if(document.hidden){quiet();state('paused');return}
 deadline=performance.now()+remaining;
 if(!landing&&remaining===SPEECH)play('start');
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
    cancelRestore();cancelWait();
    clearTimeout(launchTimer);launchPending=false;$('setup').inert=false;$('launch').classList.remove('pressed');
    if(phase==='drawing')skipReveal();
    if(active())toggle();
    quiet();
  }
  syncWake();syncMusic();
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
// Chinese classic searches also cover the explanatory text. Fetch this
// larger index only when someone types Chinese or opens a hint.
let indexing=null;
function includeHints(rows){
 if(indexing===rows)return;
 indexing=rows;
 const build=()=>rows.forEach(supplyHint);
 if(decks.hints){build();return}
 deck('hints').then(()=>{
  build();
  if(panel.open&&library===rows&&document.activeElement===search&&search.value.trim())renderList();
 }).catch(()=>{indexing=null});
}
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
  if(hard){
    note.textContent=t('Each situation has a different 20-second follow-up.','每道情境题都配有一道专属的 20 秒追问。');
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
 if(ZH&&level==='harder'&&!expanded&&/\p{Script=Han}/u.test(q))includeHints(library);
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
 if(restoring&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&!e.repeat&&['Escape','n','q'].includes(e.key))cancelRestore();
 if(grades.open||styleDialog.open||changing||dialog.open||panel.open||intro.open||e.altKey||e.metaKey||e.ctrlKey||e.repeat||!ready||launchPending)return;
 if(e.key.toLowerCase()==='q'){e.preventDefault();openGrades();return}
 if(e.key.toLowerCase()==='n'){e.preventDefault();atHome()?push():draw();return}
 if(e.code==='Space'&&(!e.target.closest('button,a,select,input')||e.target.id==='start')){
   e.preventDefault();atHome()?push():toggle();
 }
 if(!atHome()&&e.key==='Escape'){if(phase==='help')explain();else if(!skipReveal())goHome()}
});
let resizeFrame;
function requestFit(){
 if(!current||atHome())return;
 cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(fit);
}
window.addEventListener('resize',requestFit);
document.fonts?.addEventListener?.('loadingdone',requestFit);
if(window.ResizeObserver)new ResizeObserver(requestFit).observe(copy);
const simpleSayings=['夸别人做得好。','和对方击掌庆祝。','这件事做起来很容易。','相信对方能做到。','表示你很喜欢或赞同。','鼓励别人试一试。','夸别人做了明智的选择。','表示自己也想参加。','准备认真听别人说。','表示自己很乐意帮忙。','请大家为他们鼓掌。','修好后和新的一样。','就算没成功，也值得肯定。','鼓励别人大胆去做。','高兴得不得了。','准备好了，可以开始。','意想不到的好事。'];
async function loadMillion(simple){
 const groups={},groupsById={};
 const {decks,frames,vocab}=await deck(simple?'mix-kids':'mix');
 const collection=modules['million.js'].makeCollection(decks,{frames,vocab});
 for(const {id,name,icon} of decks){
   groups[id]=[topicName(id,name),'#eee',icon];
   groupsById[id]={length:collection.perDeck};
 }
 groupsById.all={length:collection.total};
 return {groups,groupsById,collection};
}
function localizeClassic(card,simple,translated){
 const {text,group,index,def}=card;
 card.original=text;
 if(!ZH)return;
 if(group==='chengyu'){
  card.def=translated.idioms[text];
  card.en=card.equivalent?'“'+card.equivalent+'” · '+card.en:card.en;
  card.equivalent='';
 }else{
  card.text=(simple?translated.kids:translated.classic)[group][index];
  card.en=text;
  if(group==='quotes')card.def=translated.quotes[def];
  if(group==='slang'){
   card.def=simple?simpleSayings[index]:translated.slang[index];
   if(!simple)card.zh='想想谁可能这样说。用这句话编一段简短的对话。';
  }
 }
 card.searchText+=' '+normalize([card.text,card.def,card.zh].join(' '));
}
function supplyHint(card){
 if(!card?.delayed||!decks.hints)return;
 const {group,index}=card,pair=decks.hints.hints?.[group]?.[index];
 if(!Array.isArray(pair)||pair.length<2){delete decks.hints;return}
 const [en,zh]=pair;
 const addToSearch=ZH&&!card.zh;
 if(ZH&&group==='chengyu'){
  card.en=(card.alt?'“'+card.alt+'” · ':'')+en;
  card.zh=zh;
 }else if(ZH){
  card.zh=card.zh||decks.hints.tips?.[group]?.[index]||zh;
 }else{
  card.en=en;card.zh=zh;
 }
 if(addToSearch&&card.zh)card.searchText+=normalize(card.zh);
 delete card.delayed;
}
async function loadClassic(simple){
 const [data,translations]=await Promise.all([
  deck(simple?'easy':'topics'),ZH&&!simple?deck('chinese'):null
 ]);
 const groups=classicGroups(simple),groupsById={},library=[];
 for(const group of Object.keys(groups)){
  groupsById[group]=data.topics[group].map((item,index)=>{
   const [text,def='',pinyin='',equivalent='']=typeof item==='string'?[item]:item;
   const [en,zh]=simple?item.slice(4):['',''];
   const searchText=normalize([text,def,pinyin,equivalent,groups[group][0]+(!simple&&group==='connection'?' to fall in love':'')].join(' '));
   const card={text,def,pinyin,equivalent,en,zh,searchText,group,index,id:group+'-'+index,delayed:!simple,alt:equivalent};
   localizeClassic(card,simple,translations||data);
   library.push(card);return card;
  });
 }
 groupsById.all=library;
 return {groups,groupsById,library,refs:data.sources};
}
async function loadHard(){
 const rows=await deck('hard');
 const groups={
  judgment:[t('Tough choices','艰难取舍'),'','choices'],
  repair:[t('Repair trust','挽回信任'),'','connection'],
  explain:[t('Explain simply','深入浅出'),'','explain'],
  pressure:[t('Tough audience','应对质疑'),'','slang'],
  imagine:[t('Story twists','故事反转'),'','stories'],
  bridge:[t('Unexpected links','意外联系'),'','analogies']
 };
 const groupsById=Object.fromEntries(Object.keys(groups).map(key=>[key,[]]));
 const library=rows.map(({group,id,text,hint,follow})=>{
  const card={group,id,original:text[0],text:t(...text),en:ZH?text[0]:hint[0],
   zh:ZH?hint[1]:text[1],follow,searchText:normalize([...text,groups[group][0]].join(' '))};
  groupsById[group].push(card);return card;
 });
 if(!library.length||Object.values(groupsById).some(pool=>!pool.length))throw Error('Missing scenarios');
 groupsById.all=library;
 return {groups,groupsById,library};
}
const banks=new Map();
let changing=false,loadGeneration=0;
async function bankFor(mode,g=0,mixed=edition2){
 const wantsQ=mode==='q',easy=mode==='simple';
 if(wantsQ&&!validGrade(g))throw Error('Invalid grade');
 const bankKey=wantsQ?'q'+g:mode==='hard'?'hard':(mixed?'mixed.':'classic.')+mode;
 if(!banks.has(bankKey)){
   try{
     const data=await (wantsQ?questionBank(g):mode==='hard'?loadHard():mixed?loadMillion(easy):loadClassic(easy));
     banks.set(bankKey,data);
   }catch(error){
     // An incomplete file can set a global before it fails. Rebuild only
     // the requested collection on retry. Keep other in-flight loads.
     const keys=wantsQ?['grade']:mode==='hard'?['hard']:mixed?[easy?'mix-kids':'mix']:
      easy?['easy']:ZH?['topics','chinese']:['topics'];
     for(const key of keys)if(!loading.has(key))delete decks[key];
     throw error;
   }
 }
 return banks.get(bankKey);
}
async function setBank(mode,g=0,job=loadGeneration){
 const wantsQ=mode==='q',easy=mode==='simple';
 const bank=await bankFor(mode,g);
 if(job!==loadGeneration)return;
 const oldChoice=ready&&!qMode&&!wantsQ&&!hard&&mode!=='hard'?(category==='all'?['all']:selected):null;
 const live=!atHome();
 if(live){cancelReveal();reset()}
 level=mode;grade=wantsQ?g:0;simple=easy;qMode=wantsQ;hard=mode==='hard';expanded=edition2&&!qMode&&!hard;
 ({groups,groupsById,library,collection,refs={}}=bank);
 reflectLevel();
 const [initial]=prefs();
 const initialChoice=read('selected',typeof initial==='string'?initial.split('+'):['all']);
 const ids=oldChoice&&oldChoice.every(k=>Object.hasOwn(groupsById,k))?oldChoice:initialChoice;
 chooseCategories(ids);
 ready=true;
 storePref('speak60.level',level);
 if(qMode)storePref('speak60.grade',grade);
 if(live)draw();
}
async function switchLevel(mode,g=0,initial=false){
 if(launchPending||restoring||ready&&!initial&&!changing&&mode===level&&g===grade)return;
 const job=++loadGeneration;
 changing=true;retryBank=null;slowTopics=false;
 $('mix').setAttribute('aria-busy','true');
 body.classList.add('loading-topics');
 const notice=$('loadError'),again=notice.querySelector('a');
 notice.hidden=true;
 again.href=page(edition2,mode,g);
 again.onclick=null;
 $('launch').disabled=$('intro-go').disabled=false;
 ['browse','find','resume-saved'].forEach(id=>$(id).disabled=true);
 showEdition(mode,g);
 waitingNote();
 // A slow deck is not a failed one. If the connection stalls, offer a
 // fresh navigation for exactly this selection without detaching the script.
 const slow=setTimeout(()=>{if(job===loadGeneration){slowTopics=true;waitingNote()}},5500);
 const stuck=setTimeout(()=>{
   if(job!==loadGeneration)return;
   notice.firstChild.nodeValue=t('Still waiting for topics. ','仍在等待题目。');
   again.href=page(edition2,mode,g);
   again.textContent=t('Reload this level','重新加载当前难度');
   notice.hidden=false;
 },25000);
 levelButtons.forEach(btn=>btn.setAttribute('aria-pressed',String(btn===levelButton(mode))));
 try{
   await setBank(mode,g,job);
   if(job!==loadGeneration)return;
   notice.hidden=true;
   if(!initial)try{history.replaceState(null,'',page(edition2,level,grade))}catch{}
 }catch{
   if(job!==loadGeneration)return;
   queued=false;
   if(ready){
    notice.hidden=true;reflectLevel();
    toast(t('Could not load that level. Tap it again to retry.','无法加载这个级别，请再点一次。'));
   }else{
    retryBank={mode,g};
    notice.firstChild.nodeValue=t('Topics could not load. ','暂时无法加载题目。');
    again.textContent=t('Try again','重试');
    again.onclick=e=>{e.preventDefault();$('launch').focus({preventScroll:true});void switchLevel(mode,g)};
    notice.hidden=false;
    $('level-note').textContent=t('Try again or choose another level.','请重试或选择其他难度。');
    $('intro-go').disabled=true;
   }
 }finally{
   clearTimeout(slow);clearTimeout(stuck);
   if(job===loadGeneration){
    const start=queued&&ready;
    changing=false;queued=false;
    $('mix').removeAttribute('aria-busy');body.classList.remove('loading-topics');
    ['browse','find','resume-saved'].forEach(id=>$(id).disabled=!ready);
    applySettings();
    if(start)push();
   }
 }
}
async function init(){
 const mode=requested==='q'&&validGrade(firstGrade)?'q':['simple','hard'].includes(requested)?requested:'harder';
 body.classList.add('loaded');
 document.fonts?.ready.then(fit);
 if(requested==='q'&&!validGrade(firstGrade)){
  // Open immediately. Only fetch a fallback deck if dismissed without choosing.
  grades.addEventListener('close',()=>{if(!loadGeneration)void switchLevel('harder',0,true)},{once:true});
  openGrades();return;
 }
 await switchLevel(mode,mode==='q'?firstGrade:0,true);

}
window.addEventListener('pagehide',()=>{clearTimeout(timer);clearTimeout(launchTimer);launchPending=false;cancelRestore();cancelWait();cancelReveal();quiet();music(false)});
window.addEventListener('pageshow',e=>{
 if(e.persisted){
  for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close();
  $('launch').classList.remove('queued','pressed');$('setup').inert=false;
  if(!atHome())goHome();
  syncMusic();
  const shared=retrieve('stm.sound');
  if(shared==='off'||shared==='on'){settings.sound=shared==='on';applySettings()}
  savedTopic=bookmarkData();syncBookmark();
 }
});
void loadDevice();
init().catch(e=>{
 console.error(e);$('loadError').hidden=false;body.classList.add('loaded');
 $('launch').querySelector('.launch-type').textContent=t('Retry','重试');
 $('launch').disabled=false;$('launch').onclick=()=>location.reload();
});

return {};
})();
})();
