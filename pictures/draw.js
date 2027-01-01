// No prompt or asset is requested until the user starts. Store only the
// viewed public photo IDs in this tab, in either language. A canceled
// download does not use up a photo. Storage can be blocked in private mode.
const seenKey='stm.pictures.seen.v3'
let memory=[],memoryOnly=false
function seen(){
 if(memoryOnly)return memory
 try{
  const saved=JSON.parse(sessionStorage.getItem(seenKey))
  if(Array.isArray(saved))return saved
 }catch{}
 return memory
}
export function draw(items,count){
 const available=new Set(items.map(x=>x.id))
 if(available.size<count||!count)throw Error('Insufficient photos')
 const history=[...new Set(seen().filter(x=>available.has(x)))]
 const recent=history.slice(-2)
 const chosen=[]
 let used=new Set(history),restarting=false
 while(chosen.length<count){
  let pool=items.filter(x=>!used.has(x.id))
  if(!pool.length){
   used=new Set(chosen.map(x=>x.id))
   pool=items.filter(x=>!used.has(x.id))
   restarting=true
  }
  if(restarting){
   const fresh=pool.filter(x=>!recent.includes(x.id))
   if(fresh.length)pool=fresh
  }
  const item=pool[Math.floor(Math.random()*pool.length)]
  used.add(item.id)
  chosen.push(item)
 }
 return {items:chosen,commit(){
  memory=[...used]
  try{sessionStorage.setItem(seenKey,JSON.stringify(memory))}catch{memoryOnly=true}
 }}
}
