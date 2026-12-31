import {$,read,retry,asset,esc,icon} from '../assets/base.js'
const host=$('#app')
const creditPageSize=24
async function main(){
 const {themes,photos}=await read('gallery.json')
 host.innerHTML=`<p class="lead">Picture Stories and PechaKucha use 1,000 photographs from <a href="https://pxhere.com/en/">PxHere</a>. Select a picture to see its original source.</p>
 <p class="source-info">The source pages list these photos under <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a>. We resized and compressed them for the web and cropped a few previews. Photographer names appear where available.</p>
 <div class="credit-controls" id="gallery"><label>Find a picture<input type="search" placeholder="Try a subject, name or photo ID" id="query"></label>
 <label>Theme<select id="theme"><option value="">All 20 themes</option>${themes.map((t,i)=>`<option value="${i}">${esc(t)}</option>`).join('')}</select></label></div>
 <div class="row pagination"><p role="status" id="found"></p><button class="text-link" id="clear">Clear filters</button></div>
 <div class="credit-gallery"></div>
 <div class="pager buttons"><button class="btn small" id="prev">${icon('arrow-left')} Previous</button><span id="page"></span><button class="btn small" id="next">Next ${icon('arrow-right')}</button></div>
 <section class="software"><h2>Tools and type</h2><p>Speak60 comes from <a href="https://speakkai.com/push/">SpeakKai</a>. Table Topics practice uses that same collection of prompts.</p>
 <p>Picture Stories and Expression Mirror use Three.js. Expression Mirror also runs MediaPipe Face Landmarker on your device. See the <a href="../mirror/notices.txt">camera tool notices</a>.</p>
 <p>License files for <a href="../assets/licenses/dm-sans.txt">DM Sans</a>, <a href="../assets/licenses/archivo.txt">Archivo</a>, <a href="../assets/licenses/lucide.txt">Lucide icons</a> and <a href="../assets/licenses/three.txt">Three.js</a>.</p>
 <p>These are independent practice activities. <a href="../watch/">Watch &amp; try</a> links to the original YouTube channels. The videos load from YouTube when you select “Load video.”</p></section>`
 let current=0
 const query=$('#query'),theme=$('#theme')
 const photo=new URL(location.href).searchParams.get('photo')
 if(photo&&/^\d+$/.test(photo))query.value=photo
 function render(){
  const q=query.value.trim().toLowerCase(),terms=q.split(/\s+/)
  const specific=photos.some(p=>p[0]===q)
  const matches=photos.filter(([id,i,description,author])=>{
   if(theme.value!==''&&Number(theme.value)!==i)return false
   if(specific)return id===q
   const haystack=[id,description,author,themes[i]].join(' ').toLowerCase()
   return terms.every(t=>haystack.includes(t))
  })
  const pageCount=Math.ceil(matches.length/creditPageSize),first=current*creditPageSize
  const selection=matches.slice(first,first+creditPageSize)
  $('#found').textContent=matches.length===1?'1 matching photo':matches.length?`${first+1}–${first+selection.length} of ${matches.length.toLocaleString('en')} photos`:'No matches. Try a different search.'
  $('#page').textContent=`${current+1} / ${pageCount}`
  $('.pager').hidden=pageCount<=1;$('#clear').hidden=!q&&theme.value===''
  $('#prev').disabled=!current;$('#next').disabled=current+1>=pageCount
  $('.credit-gallery').innerHTML=selection.map(([id,i,desc,author])=>`<a href="https://pxhere.com/en/photo/${id}" target="_blank" rel="noopener noreferrer">
  <img alt="${esc(desc)}" src="${asset}photos/${id}.webp" loading="lazy" width="240" height="152"><b>${esc(themes[i])} ${icon('arrow-up-right')}</b>
  <span>${author?esc(author)+' · ':''}PxHere #${id}</span></a>`).join('')
 }
 function filter(){current=0;render()}
 query.oninput=filter;theme.onchange=filter
 $('#clear').onclick=()=>{query.value='';theme.value='';if(photo)history.replaceState(null,'',location.pathname);filter();query.focus()}
 for(const [id,dir] of [['prev',-1],['next',1]])$('#'+id).onclick=()=>{
  current+=dir;render();$('#gallery').scrollIntoView({block:'start',behavior:'instant'});$('.credit-gallery a')?.focus({preventScroll:true})
 }
 render()
}
main().catch(()=>retry('Photo credits could not be loaded.'))
