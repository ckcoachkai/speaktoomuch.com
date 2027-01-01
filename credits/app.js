import {$,read,retry,asset,esc,icon} from '../assets/base.js'
const t=window.stmT || ((en)=>en)
const zh=window.stmLang==='zh'
const host=$('#app')
const creditPageSize=24

async function main(){
 const {themes,photos}=await read('gallery.json')
 host.innerHTML=`<p class="lead">${t('Tell a Photo Story and Timed Photo Talk draw from a collection of 1,000 photographs from','看图讲故事和限时换图演讲所用的图库收录了 1,000 张照片，均来自')} <a href="https://pxhere.com/en/">PxHere</a>${t('. Select a picture to see its original source.','。选择照片即可查看原始出处。')}</p>
 <p class="source-info">${t('The source pages list these photos under','原始页面将这些照片标为')} <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a>${t('. We resized and compressed them for the web and cropped a few previews. Photographer names appear where available.','。为方便网页显示，我们调整了照片尺寸并压缩了文件，还裁剪了部分预览图。如有摄影师署名，本站会一并显示。')}</p>
 <div class="credit-controls" id="gallery"><label>${t('Find a picture','查找照片')}<input type="search" maxlength="180" placeholder="${t('Try a subject, name or photo ID','输入主题、摄影师姓名或照片编号')}" id="query"></label>
 <label>${t('Theme','主题')}<select id="theme"><option value="">${t('All 20 themes','全部 20 个主题')}</option>${themes.map((name,i)=>`<option value="${i}">${esc(name)}</option>`).join('')}</select></label></div>
 <div class="row pagination"><p role="status" id="found"></p><button class="text-link" id="clear">${t('Clear filters','清除筛选条件')}</button></div>
 <div class="credit-gallery"></div>
 <div class="pager buttons"><button class="btn small" id="prev">${icon('arrow-left')} ${t('Previous','上一页')}</button><span id="page"></span><button class="btn small" id="next">${t('Next','下一页')} ${icon('arrow-right')}</button></div>
 <section class="software"><h2>${t('Tools and type','工具与字体')}</h2><p>${t('One-Minute Speech began as a project at','一分钟演讲源自')} <a href="https://speakkai.com/push/">SpeakKai</a>${t('. Table Topics practice uses prompts from that collection.','。即兴演讲练习使用了这套题库中的题目。')}</p>
 <p>${t('Tell a Photo Story and Facial Expression Practice use Three.js. The optional camera mode runs MediaPipe Face Landmarker on your device. See the','看图讲故事和表情练习都使用 Three.js。若开启摄像头，MediaPipe Face Landmarker 会在你的设备上运行。详情请参阅')} <a href="../mirror/notices.txt">${t('camera tool notices','摄像头工具的许可声明')}</a>${t('.','。')}</p>
 <p>${t('License files for ','许可文件 · ')}<a href="../assets/licenses/dm-sans.txt">DM Sans</a>${t(', ','、')}<a href="../assets/licenses/archivo.txt">Archivo</a>${t(', ','、')}<a href="../assets/licenses/lucide.txt">${t('Lucide icons','Lucide 图标')}</a> ${t('and','和')} <a href="../assets/licenses/three.txt">Three.js</a>${t('.','。')}</p>
 <p><a href="../practice/licenses.txt">${t('Practice studio licenses and narration credits','开口练习室许可及配音说明')}</a></p>
 <p>${t('These are independent practice activities. ','本站独立设计了这些练习。')}<a href="../watch/">${t('Watch & try','看视频跟练')}</a>${t(' links to the original YouTube channels. The videos load from YouTube when you select “Load video.”','提供相应 YouTube 原频道的链接。选择“加载视频”后，视频才会从 YouTube 加载。')}</p></section>`

 let current=0
 const query=$('#query'),theme=$('#theme')
 const photo=new URL(location.href).searchParams.get('photo')
 if(photo&&/^\d+$/.test(photo))query.value=photo

 // Search the other caption language on demand without sending search terms anywhere.
 const alternate=new Map()
 let requested=false
 async function crossSearch(){
  if(requested)return
  requested=true
  try{
   const response=await fetch(asset+(zh?'gallery.json':'gallery.zh.json'))
   if(!response.ok)return
   const extra=await response.json()
   for(const [id,i,description] of extra.photos)alternate.set(id,description+' '+extra.themes[i])
   if(query.value.trim())render()
  }catch{ /* The original index still works offline. */ }
 }
 function render(){
  const q=query.value.trim().normalize('NFKC').toLowerCase(),terms=q.split(/\s+/)
  if(zh?/[a-z]/i.test(q):/\p{Script=Han}/u.test(q))crossSearch()
  const specific=photos.some(p=>p[0]===q)
  const matches=photos.filter(([id,i,description,author])=>{
   if(theme.value!==''&&Number(theme.value)!==i)return false
   if(specific)return id===q
   const haystack=[id,description,author,themes[i],alternate.get(id)].join(' ').toLowerCase()
   return terms.every(term=>haystack.includes(term))
  })
  const pageCount=Math.ceil(matches.length/creditPageSize)
  current=Math.max(0,Math.min(current,pageCount-1))
  const first=current*creditPageSize
  const selection=matches.slice(first,first+creditPageSize)
  const range=selection.length===1?first+1:`${first+1}–${first+selection.length}`
  $('#found').textContent=matches.length===1?t('1 matching photo','找到 1 张照片'):matches.length
   ? t(`${range} of ${matches.length.toLocaleString('en')} photos`,`第 ${range} 张，共 ${matches.length.toLocaleString('zh-CN')} 张`)
   : t('No matches. Try a different search.','没有找到匹配的照片。换个关键词试试。')
  $('#page').textContent=`${current+1} / ${pageCount}`
  $('.pager').hidden=pageCount<=1
  $('#clear').hidden=!q&&theme.value===''
  $('#prev').disabled=!current
  $('#next').disabled=current+1>=pageCount
  $('.credit-gallery').innerHTML=selection.map(([id,i,desc,author])=>`<a href="https://pxhere.com/en/photo/${id}" target="_blank" rel="noopener noreferrer">
  <img alt="${esc(desc)}" src="${asset}photos/${id}.webp" loading="lazy" width="240" height="152"><b>${esc(themes[i])} ${icon('arrow-up-right')}</b>
  <span>${author?esc(author)+' · ':''}PxHere #${id}</span></a>`).join('')
 }
 function filter(){current=0;render()}
 query.oninput=e=>{if(!e.isComposing)filter()}
 query.oncompositionend=filter
 theme.onchange=filter
 $('#clear').onclick=()=>{
  query.value='';theme.value=''
  if(photo){
   const url=new URL(location.href)
   url.searchParams.delete('photo')
   history.replaceState(history.state,'',url)
  }
  filter()
  query.focus()
 }
 for(const [id,dir] of [['prev',-1],['next',1]])$('#'+id).onclick=()=>{
  current+=dir
  render()
  $('#gallery').scrollIntoView({block:'start',behavior:'instant'})
  $('.credit-gallery a')?.focus({preventScroll:true})
 }
 render()
}
main().catch(()=>retry(t('Photo credits could not be loaded.','无法加载照片来源。')))
