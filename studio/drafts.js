import {planBy,formats,assemble} from './plans.js'
const prefix='speaktoo.draft.v1.',lastKey='speaktoo.current.v1'
const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)
export const blank=(p)=>({id:uid(),plan:p.id,title:'',tags:'',target:formats[p.format].minutes,notes:{},lines:{},script:null,base:'',step:0,updated:0})
export const content=d=>d.script??assemble(d)
export const hasWork=d=>!![d.title,d.tags,...Object.values(d.notes),...Object.values(d.lines),d.script].some(s=>s?.trim())
export const nameOf=d=>d.title.trim()||formats[planBy(d.plan).format].defaultTitle
export const isOld=d=>d.script!==null&&d.base!==assemble(d)
export const freshCopy=d=>({...d,id:uid(),title:nameOf(d).slice(0,66)+' (copy)',notes:{...d.notes},lines:{...d.lines},updated:0})
export const findIn=(drafts,term,format)=>drafts.filter(d=>{
 const p=planBy(d.plan)
 const index=[nameOf(d),p.name,d.tags,formats[p.format].name,...Object.values(d.notes),...Object.values(d.lines),content(d)].join(' ').toLowerCase()
 return (!format||p.format===format)&&term.trim().toLowerCase().split(/\s+/).every(w=>index.includes(w))
})
export function newLibrary(){
 const cache=new Map(),unsaved=new Set()
 let offline=false,removed=new Set(),conflict=false
 function getAll(){
   try{
     const existing=new Set()
     for(let i=0;i<localStorage.length;i++){
       const key=localStorage.key(i)
       if(!key?.startsWith(prefix))continue
       try{
        const item=JSON.parse(localStorage.getItem(key))
        if(!item?.id||key!==prefix+item.id||!planBy(item.plan)||!item.lines||!item.notes||typeof item.title!=='string')continue
        existing.add(item.id)
        if(!unsaved.has(item.id)&&!removed.has(item.id))cache.set(item.id,item)
       }catch{}
     }
     for(const id of cache.keys())if(!existing.has(id)&&!unsaved.has(id))cache.delete(id)
     offline=false
   }catch{offline=true}
   return [...cache.values()].sort((a,b)=>b.updated-a.updated)
 }
 function current(){
   const list=getAll()
   try{return list.find(d=>d.id===localStorage.getItem(lastKey))}catch{}
 }
 function save(d){
   if(!hasWork(d)&&!d.updated)return
   let old=d.updated
   try{
     const disk=JSON.parse(localStorage.getItem(prefix+d.id))
     if(old&&!unsaved.has(d.id)&&(!disk||disk.updated!==old)){
       d.id=uid();d.title=nameOf(d).slice(0,60)+' (another tab)';conflict=true
     }
   }catch{}
   d.updated=Math.max(Date.now(),old+1)
   cache.set(d.id,d)
   try{
     localStorage.setItem(prefix+d.id,JSON.stringify(d));unsaved.delete(d.id);offline=false
     try{localStorage.setItem(lastKey,d.id)}catch{}
   }catch{unsaved.add(d.id);offline=true}
 }
 function remove(id){
   try{localStorage.removeItem(prefix+id)}catch{if(!unsaved.has(id))return false}
   cache.delete(id);removed.add(id);unsaved.delete(id);return true
 }
 function status(d){
   if(offline||unsaved.has(d.id))return 'Browser storage unavailable. Download a copy before leaving.'
   if(conflict)return 'Another tab changed this draft. Saved your version as a separate copy.'
   if(d.updated)return 'Saved in this browser'
   return 'Autosaves in this browser'
 }
 return {getAll,current,save,remove,status,needsBackup:()=>unsaved.size>0}
}
