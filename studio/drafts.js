import {planBy,formats,assemble,t,outlineTerms} from './language.js'
const prefix='speaktoo.draft.v1.',lastKey='speaktoo.current.v1'
const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)
export const blank=(p)=>({id:uid(),plan:p.id,title:'',tags:'',target:formats[p.format].minutes,notes:{},lines:{},script:null,base:'',step:0,updated:0})
export const content=d=>d.script??assemble(d)
export const hasWork=d=>!![d.title,d.tags,...Object.values(d.notes),...Object.values(d.lines),d.script].some(s=>s?.trim())
export const nameOf=d=>d.title.trim()||formats[planBy(d.plan).format].defaultTitle
export const isOld=d=>d.script!==null&&d.base!==assemble(d)
export const freshCopy=d=>({...d,id:uid(),title:nameOf(d).slice(0,66)+t(' (copy)','（副本）'),notes:{...d.notes},lines:{...d.lines},updated:0})
export const findIn=(drafts,term,format)=>drafts.filter(d=>{
 const p=planBy(d.plan)
 const index=[nameOf(d),...outlineTerms(d.plan),d.tags,...Object.values(d.notes),...Object.values(d.lines),content(d)].join(' ').toLowerCase()
 return (!format||p.format===format)&&term.trim().toLowerCase().split(/\s+/).every(w=>index.includes(w))
})
// Ignore damaged storage records rather than allowing one bad draft to
// prevent every other one opening. Never rewrite the damaged record.
const textMap=value=>value&&typeof value==='object'&&!Array.isArray(value)&&Object.values(value).every(v=>typeof v==='string')
function usable(item,key){
 return !!item&&typeof item.id==='string'&&item.id.length>0&&key===prefix+item.id&&planBy(item.plan)&&
   textMap(item.lines)&&textMap(item.notes)&&typeof item.title==='string'&&
   (item.tags==null||typeof item.tags==='string')&&(item.script==null||typeof item.script==='string')&&
   (item.base==null||typeof item.base==='string')&&Number.isFinite(+item.target)&&+item.target>0&&
   (item.step==null||Number.isInteger(+item.step))&&(item.updated==null||Number.isSafeInteger(item.updated))
}
export function newLibrary(){
 const cache=new Map(),unsaved=new Set(),temporary=new Set()
 let offline=false,removed=new Set(),conflictId=null
 function getAll(){
   try{
     const existing=new Set()
     for(let i=0;i<localStorage.length;i++){
       const key=localStorage.key(i)
       if(!key?.startsWith(prefix))continue
       try{
        const item=JSON.parse(localStorage.getItem(key))
        if(!usable(item,key))continue
        item.tags??='';item.script??=null;item.base??='';item.updated??=0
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
 function save(d,retain=false){
   if(!hasWork(d)){
     if(temporary.has(d.id)){
       temporary.delete(d.id);unsaved.delete(d.id);cache.delete(d.id)
       d.updated=0
     }
     if(!d.updated)return
   }
   let old=d.updated
   // New work stays in memory until the writer chooses Save on this device.
   // Drafts already saved in this browser keep their existing autosave behavior.
   if(!retain&&(!old||temporary.has(d.id))){
     d.updated=Math.max(Date.now(),old+1)
     cache.set(d.id,d);unsaved.add(d.id);temporary.add(d.id)
     return true
   }
   temporary.delete(d.id)
   try{
     const disk=JSON.parse(localStorage.getItem(prefix+d.id))
     if(old&&!unsaved.has(d.id)&&(!disk||disk.updated!==old)){
       d.id=uid();d.title=nameOf(d).slice(0,60)+t(' (another tab)','（另一标签页的副本）');conflictId=d.id
     }
   }catch{}
   d.updated=Math.max(Date.now(),old+1)
   cache.set(d.id,d)
   try{
     localStorage.setItem(prefix+d.id,JSON.stringify(d));unsaved.delete(d.id);offline=false
     try{localStorage.setItem(lastKey,d.id)}catch{}
   }catch{unsaved.add(d.id);offline=true}
   return !unsaved.has(d.id)
 }
 function persistAll(){
   for(const id of [...unsaved]){
     const item=cache.get(id)
     if(item)save(item,true)
   }
   return !unsaved.size
 }
 function remove(id){
   if(!temporary.has(id))try{localStorage.removeItem(prefix+id)}catch{if(!unsaved.has(id))return false}
   cache.delete(id);removed.add(id);unsaved.delete(id);temporary.delete(id);return true
 }
 function status(d){
   if(temporary.has(d.id))return t('Only in this tab. Save to keep it.','仅在本页保留，点“保存”即可留在本机。')
   if(unsaved.has(d.id)||(!d.updated&&offline))return t('Unable to save. Download a copy before leaving.','无法保存，离开前请下载副本。')
   if(conflictId===d.id)return t('Another tab changed this draft. Saved your version as a separate copy.','另一个标签页改动了这份草稿。你的版本已另存为副本。')
   if(d.updated)return t('Autosaved in this browser','已自动保存在本机浏览器中')
   return t('Save to keep a draft in this browser.','点“保存”，把草稿留在本机浏览器中。')
 }
 return {getAll,current,save,remove,status,persistAll,isPending:id=>unsaved.has(id),pendingCount:()=>unsaved.size,needsBackup:()=>unsaved.size>0}
}
