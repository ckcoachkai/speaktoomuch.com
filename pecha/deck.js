import {asset,shuffled,t} from '../assets/base.js'

// Draw from as many different themes as the remaining photos allow.
export function deck(photos,n){
 const groups=new Map()
 for(const p of shuffled(photos)){
  if(!groups.has(p[1]))groups.set(p[1],[])
  groups.get(p[1]).push(p)
 }
 const out=[]
 while(out.length<n&&groups.size){
  const order=shuffled([...groups.keys()])
  if(order.length>1&&order[0]===out.at(-1)?.[1])order.push(order.shift())
  for(const k of order){
   const g=groups.get(k)
   out.push(g.pop())
   if(!g.length)groups.delete(k)
   if(out.length===n)break
  }
 }
 return out
}

// Only anonymous public photo IDs survive a reload or a language switch.
// Access storage only after Start. A private browser can keep the queue in memory.
const key='stm.pecha.seen.v3'
let history
function recent(){
 if(history)return history
 try{
  const saved=JSON.parse(sessionStorage.getItem(key))
  if(Array.isArray(saved))history=saved.filter(id=>typeof id==='string').slice(-1200)
 }catch{}
 return history??=[]
}
export function remember(slides){
 const used=new Set(slides.map(s=>s.id))
 history=recent().filter(id=>!used.has(id)).concat([...used]).slice(-1200)
 try{sessionStorage.setItem(key,JSON.stringify(history))}catch{}
}
function draw(photos,count){
 const positions=new Map(recent().map((id,i)=>[id,i]))
 const unseen=[],repeat=[]
 for(const p of photos)(positions.has(p[0])?repeat:unseen).push(p)
 const fresh=deck(unseen,count)
 if(fresh.length===count)return fresh
 // At the very end of a pass, finish it first. Reuse the oldest photos next.
 repeat.sort((a,b)=>positions.get(a[0])-positions.get(b[0]))
 const missing=count-fresh.length
 return fresh.concat(deck(repeat.slice(0,Math.max(80,missing)),missing))
}

let library
async function getPhotos(signal){
 if(library)return library
 const response=await fetch(asset+t('gallery.json','gallery.zh.json'),{signal})
 if(!response.ok)throw Error('No photo index')
 const {photos}=await response.json()
 if(!Array.isArray(photos))throw Error('Invalid photo index')
 const valid=new Map()
 for(const p of photos){
  if(Array.isArray(p)&&/^\d+$/.test(p[0])&&typeof p[2]==='string'&&p[2].trim())valid.set(String(p[0]),p)
 }
 if(!signal.aborted)library=[...valid.values()]
 return library??[]
}

// No DOM image, filename or description until the clock reveals that slide.
// Finish decoding before the countdown so a slow first load cannot cost speaking time.
function loadImage([id,,description],signal){
 if(signal.aborted)return Promise.resolve(null)
 const img=new Image()
 img.decoding='async'
 return new Promise(resolve=>{
  let done=false
  function complete(value){
   if(done)return
   done=true
   clearTimeout(timeout)
   signal.removeEventListener('abort',fail)
   img.onload=img.onerror=null
   if(!value)img.removeAttribute('src')
   resolve(value)
  }
  const fail=()=>complete(null)
  const timeout=setTimeout(fail,12500)
  signal.addEventListener('abort',fail,{once:true})
  img.onerror=fail
  img.onload=async()=>{
   try{
    if(img.decode)await img.decode()
    if(!img.naturalWidth||!img.naturalHeight)return fail()
    complete({id:String(id),img,alt:description.replaceAll('_',' ')})
   }catch{fail()}
  }
  img.src=asset+'photos/'+id+'.webp'
 })
}

export async function loadSlides(n,signal,progress){
 const photos=await getPhotos(signal)
 if(signal.aborted)return
 if(photos.length<n)throw Error('Insufficient photos')
 const chosen=draw(photos,n+10)
 const slides=new Array(n)
 let pos=0,done=0,spare=n
 async function worker(){
  while(!signal.aborted&&pos<n){
   const i=pos++
   let p=chosen[i]
   while(!signal.aborted&&p){
    const slide=await loadImage(p,signal)
    if(signal.aborted)return
    if(slide){
     slides[i]=slide
     progress(++done)
     break
    }
    p=chosen[spare++]
   }
   if(!slides[i])throw Error('Photo unavailable')
  }
 }
 await Promise.all(Array.from({length:Math.min(n,5)},worker))
 if(!signal.aborted&&done===n)return slides
}
