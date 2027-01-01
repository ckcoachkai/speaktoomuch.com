export const $=(q,el=document)=>el.querySelector(q)
export const $$=(q,el=document)=>[...el.querySelectorAll(q)]
export const asset=new URL('.',import.meta.url).href
export const icon=name=>`<svg class="ic" aria-hidden="true"><use href="${asset}icons.svg#${name}"/></svg>`
export const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))
export const pick=xs=>xs[Math.floor(Math.random()*xs.length)]
export function shuffled(xs){
 let a=[...xs]
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a
}
export function shuffleBag(values){
 let bag=[],last
 return ()=>{if(!bag.length){bag=shuffled(values);if(bag.length>1&&bag.at(-1)===last)bag.unshift(bag.pop())}return last=bag.pop()}
}
export const time=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
export const t=(en,zh)=>window.stmT?.(en,zh)??(window.stmLang==='zh'?zh:en)
const translated=new Set(['gallery.json','words.json','prompts.json','table.json'])
async function getData(name){
 const response=await fetch(asset+name)
 if(!response.ok)throw Error(t('Unable to load ','无法加载')+name)
 return response.json()
}
export async function read(name){
 if(window.stmLang==='zh'&&translated.has(name)){
  // A stale cache or a partially deployed translation should never block a round.
  try{return await getData(name.replace('.json','.zh.json'))}catch{}
 }
 return getData(name)
}
export function retry(message=t('We couldn’t load the practice materials.','练习内容加载失败。')){
 const host=$('#app')||$('main')
 host.innerHTML=`<div class="error" role="alert">${esc(message)} ${t('Check your connection and <a href="">try again</a>.','请检查网络连接，<a href="">再试一次</a>。')}</div>`
}
export function options(name,title,items,current){
 return `<fieldset><legend>${title}</legend><div class="choices">${items.map(item=>{const [v,t]=Array.isArray(item)?item:[item,item];return `<label><input type="radio" name="${name}" value="${v}" ${v==current?'checked':''}><span>${t}</span></label>`}).join('')}</div></fieldset>`
}
export const val=name=>$('input[name="'+name+'"]:checked')?.value
export const durations=(def=90)=>options('duration',t('Speaking time','发言时长'),[60,90,120,180].map(n=>[n,n+t('s',' 秒')]),def)
export const startBtn=(text=t('Start practice','开始练习'))=>`<button id="start" class="btn dark">${icon('play')} ${text}</button>`
const menubtn=$('.mobile-nav'),menu=$('#navmobile'),details=$('details.menu')
function show(v){
 if(!menu||!menubtn)return
 menu.hidden=!v;menubtn.setAttribute('aria-expanded',String(v));menubtn.setAttribute('aria-label',v?t('Close menu','关闭菜单'):t('Open menu','打开菜单'));menubtn.innerHTML=icon(v?'x':'menu')
}
if(menu&&menubtn){
 show(!menu.hidden)
 menubtn.onclick=()=>show(menu.hidden)
 menu.onclick=()=>show(false)
}
// The menu toggle replaces its own SVG. Its original click path still contains the header.
document.addEventListener('click',e=>{const route=e.composedPath();if(details?.open&&!route.includes(details))details.open=false;if(menu&&!menu.hidden&&!route.includes($('header')))show(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(details?.open){details.open=false;$('summary',details)?.focus()}if(menu&&!menu.hidden){show(false);menubtn?.focus()}}})
for(const b of [$('#random'),$('#roll')].filter(Boolean)){
 b.onclick=()=>{
  const links=[...document.querySelectorAll('.toolcard[href]:not([hidden])')],games=links.filter(c=>!c.closest('#tools')&&!/\/(studio|mirror)\/$/.test(c.pathname))
  const href=pick((games.length?games:links).map(c=>c.href))
  if(href){window.stmCue?.('tap');const u=new URL(href);if(new URLSearchParams(location.search).has('lang'))u.searchParams.set('lang',window.stmLang||'en');location.assign(u.href)}
  else document.querySelector('#search-games')?.focus()
 }
}
