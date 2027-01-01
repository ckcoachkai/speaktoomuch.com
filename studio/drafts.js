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
 // Compare against the exact record this editor loaded. Keep it in memory
 // only, including across a failed save, and never add it to a draft.
 const original=new WeakMap(),elsewhere=new WeakMap(),recovered=new WeakSet()
 let offline=false,conflictId=null
 function getAll(){
   try{
     const existing=new Set()
     for(let i=0;i<localStorage.length;i++){
       const key=localStorage.key(i)
       if(!key?.startsWith(prefix))continue
       try{
        const raw=localStorage.getItem(key),item=JSON.parse(raw)
        if(!usable(item,key))continue
        item.tags??='';item.script??=null;item.base??='';item.updated??=0
        existing.add(item.id)
        if(!unsaved.has(item.id)){original.set(item,raw);cache.set(item.id,item)}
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
 function select(d){
   // Opening a saved talk shouldn't look like a new edit in another tab.
   if(unsaved.has(d.id))return d
   if(!original.has(d)){if(hasWork(d))save(d);return d}
   try{
     if(localStorage.getItem(prefix+d.id)!==original.get(d)){
       const latest=getAll().find(x=>x.id===d.id)
       if(!latest){
         original.delete(d);d.id=uid();recovered.add(d);inMemory(d)
         return d
       }
       d=latest
     }
     localStorage.setItem(lastKey,d.id)
   }catch{offline=true}
   return d
 }
 function observe(event,d){
   if(!original.has(d)||(event.key!==null&&event.key!==prefix+d.id))return false
   try{
     const value=localStorage.getItem(prefix+d.id)
     if(value===original.get(d))elsewhere.delete(d)
     else elsewhere.set(d,value===null?'deleted':'changed')
     return true
   }catch{return false}
 }
 function inMemory(d){
   cache.set(d.id,d);unsaved.add(d.id);temporary.add(d.id)
   return true
 }
 function save(d,retain=false){
   if(!hasWork(d)){
     if(temporary.has(d.id)){
       temporary.delete(d.id);unsaved.delete(d.id);cache.delete(d.id)
       d.updated=0
     }
     if(!d.updated&&!original.has(d))return
   }
   d.updated=Math.max(Date.now(),d.updated+1)
   // New work stays in memory until the writer chooses Save on this device.
   // Drafts already saved in this browser keep their existing autosave behavior.
   if(!retain&&!original.has(d)&&(!unsaved.has(d.id)||temporary.has(d.id)))return inMemory(d)
   temporary.delete(d.id)
   try{
     const disk=localStorage.getItem(prefix+d.id)
     if(disk!==(original.get(d)??null)){
       cache.delete(d.id);unsaved.delete(d.id)
       original.delete(d);elsewhere.delete(d)
       d.id=uid()
       if(disk===null){
         // A deletion elsewhere revokes autosave. Do not recreate the
         // deleted talk on this device without an explicit choice to save.
         recovered.add(d)
         if(!retain)return inMemory(d)
       }else{
         d.title=nameOf(d).slice(0,60)+t(' (another tab)','（另一标签页的副本）')
         conflictId=d.id
       }
     }
     const raw=JSON.stringify(d)
     localStorage.setItem(prefix+d.id,raw)
     original.set(d,raw);elsewhere.delete(d);recovered.delete(d)
     unsaved.delete(d.id);offline=false
     try{localStorage.setItem(lastKey,d.id)}catch{}
   }catch{unsaved.add(d.id);offline=true}
   cache.set(d.id,d)
   return !unsaved.has(d.id)
 }
 function persistAll(){
   for(const id of [...unsaved]){
     const item=cache.get(id)
     if(item)save(item,true)
   }
   return !unsaved.size
 }
 function remove(id,item=cache.get(id)){
   if(!item||item.id!==id)return false
   if(original.has(item))try{
     const raw=localStorage.getItem(prefix+id)
     if(raw!==null&&raw!==original.get(item))return 'changed'
     if(raw!==null)localStorage.removeItem(prefix+id)
   }catch{return false}
   cache.delete(id);unsaved.delete(id);temporary.delete(id);return true
 }
 function status(d){
   if(temporary.has(d.id)&&recovered.has(d))return t('Deleted elsewhere. Save to keep a new copy.','原稿已在别处删除。点“保存”可保留一份新副本。')
   if(temporary.has(d.id))return t('Only in this tab. Save to keep it.','仅在本页保留，点“保存”即可留在本机。')
   if(unsaved.has(d.id)||(!d.updated&&offline))return t('Unable to save. Download a copy before leaving.','无法保存，离开前请下载副本。')
   if(elsewhere.get(d)==='deleted')return t('Deleted elsewhere. Further edits stay here until you save.','原稿已在别处删除。继续编辑后需手动保存。')
   if(elsewhere.has(d))return t('Changed elsewhere. Further edits will create a copy.','原稿已在别处更新。继续编辑会另存为副本。')
   if(conflictId===d.id)return t('Another tab changed this draft. Saved your version as a separate copy.','另一个标签页改动了这份草稿。你的版本已另存为副本。')
   if(d.updated||original.has(d))return t('Autosaved in this browser','已自动保存在本机浏览器中')
   return t('Save to keep a draft in this browser.','点“保存”，把草稿留在本机浏览器中。')
 }
 return {getAll,current,select,save,remove,status,persistAll,observe,isStale:d=>elsewhere.has(d),isPending:id=>unsaved.has(id),pendingCount:()=>unsaved.size,needsBackup:()=>unsaved.size>0}
}
