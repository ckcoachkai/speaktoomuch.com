// Only public photo IDs and control settings are carried through a language flip.
// Consume the entry immediately. A new visit starts fresh, and storage is optional.
export function switchState(key,getState){
 let state
 const id='stm.switch.'+key
 try{
  const raw=sessionStorage.getItem(id)
  sessionStorage.removeItem(id)
  const prior=JSON.parse(raw)
  if(prior&&prior.from!==window.stmLang&&Date.now()-prior.time<30000)state=prior.value
 }catch{}
 document.addEventListener('click',e=>{
  if(!e.target.closest?.('.stm-lang'))return
  try{
   sessionStorage.setItem(id,JSON.stringify({from:window.stmLang,time:Date.now(),value:getState()}))
  }catch{}
 },true)
 return state
}
