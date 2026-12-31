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
export const read=async name=>{let r=await fetch(asset+name);if(!r.ok)throw Error('Unable to load '+name);return r.json()}
export function retry(message='We couldn’t load the practice materials.'){
 const host=$('#app')||$('main')
 host.innerHTML=`<div class="error" role="alert">${esc(message)} Check your connection and <a href="">try again</a>.</div>`
}
export function options(name,title,items,current){
 return `<fieldset><legend>${title}</legend><div class="choices">${items.map(item=>{const [v,t]=Array.isArray(item)?item:[item,item];return `<label><input type="radio" name="${name}" value="${v}" ${v==current?'checked':''}><span>${t}</span></label>`}).join('')}</div></fieldset>`
}
export const val=name=>$('input[name="'+name+'"]:checked')?.value
export const durations=(def=90)=>options('duration','Speaking time',[60,90,120,180].map(n=>[n,n+'s']),def)
export const startBtn=(text='Start practice')=>`<button id="start" class="btn dark">${icon('play')} ${text}</button>`
const menubtn=$('.mobile-nav'),menu=$('#navmobile'),details=$('details.menu')
function show(v){
 if(v===!menu.hidden)return
 menu.hidden=!v;menubtn.setAttribute('aria-expanded',String(v));menubtn.setAttribute('aria-label',v?'Close menu':'Open menu');menubtn.innerHTML=icon(v?'x':'menu')
}
menubtn.onclick=()=>show(menu.hidden)
menu.onclick=()=>show(false)
// The menu toggle replaces its own SVG. Its original click path still contains the header.
document.addEventListener('click',e=>{const route=e.composedPath();if(!route.includes(details))details.open=false;if(!route.includes($('header')))show(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(details.open){details.open=false;$('summary',details).focus()}if(!menu.hidden){show(false);menubtn.focus()}}})
for(const b of [$('#random'),$('#roll')].filter(Boolean)){
 b.onclick=()=>location.assign(pick($$('.toolcard').map(c=>c.href)))
}
