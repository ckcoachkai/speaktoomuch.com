const prefix='speak-too-much-practice-',version=prefix+'ab10ba6428c4',urls=["/practice/art/brand.svg","/practice/art/case.webp","/practice/art/case192.png","/practice/art/case512.png","/practice/art/catch.webp","/practice/art/catch192.png","/practice/art/catch512.png","/practice/art/chair.webp","/practice/art/chair192.png","/practice/art/chair512.png","/practice/art/counter.webp","/practice/art/counter192.png","/practice/art/counter512.png","/practice/art/cut.webp","/practice/art/cut192.png","/practice/art/cut512.png","/practice/art/icon.webp","/practice/art/icon192.png","/practice/art/icon512.png","/practice/art/pace.webp","/practice/art/pace192.png","/practice/art/pace512.png","/practice/art/room.webp","/practice/art/room192.png","/practice/art/room512.png","/practice/art/spot.webp","/practice/art/spot192.png","/practice/art/spot512.png","/practice/assets/body.woff2","/practice/assets/chunk-23CX2K5O.js","/practice/assets/chunk-GKDVOJXQ.js","/practice/assets/chunk-SQE76S5B.js","/practice/assets/chunk-ZZRLAHDY.js","/practice/assets/display.woff2","/practice/assets/main-CD2H7X3S.js","/practice/assets/style-NTYFGOS2.css","/practice/audio/l01.mp3","/practice/audio/l02.mp3","/practice/audio/l03.mp3","/practice/audio/l04.mp3","/practice/audio/l05.mp3","/practice/audio/l06.mp3","/practice/audio/l07.mp3","/practice/audio/l08.mp3","/practice/audio/l09.mp3","/practice/audio/l10.mp3","/practice/audio/l11.mp3","/practice/audio/l12.mp3","/practice/audio/l13.mp3","/practice/audio/l14.mp3","/practice/audio/l15.mp3","/practice/audio/l16.mp3","/practice/case-builder/","/practice/case-builder/manifest.webmanifest","/practice/catch-that/","/practice/catch-that/manifest.webmanifest","/practice/counterpoint/","/practice/counterpoint/manifest.webmanifest","/practice/cut-to-it/","/practice/cut-to-it/manifest.webmanifest","/practice/","/practice/licenses.txt","/practice/manifest.webmanifest","/practice/on-the-spot/","/practice/on-the-spot/manifest.webmanifest","/practice/pace-lab/","/practice/pace-lab/manifest.webmanifest","/practice/read-the-room/","/practice/read-the-room/manifest.webmanifest","/practice/take-the-chair/","/practice/take-the-chair/manifest.webmanifest"]
const allowed=new Set(urls)
let checking
async function repair(){
  const c=await caches.open(version)
  const keys=await c.keys(),present=new Set(keys.map(r=>new URL(r.url).pathname))
  const missing=urls.filter(u=>!present.has(u))
  if(missing.length){
    try{await c.addAll(missing.map(u=>new Request(u,{cache:'reload'})))}catch{return false}
  }
  return true
}
self.addEventListener('message',evt=>{
  if(evt.data?.type!=='stm:cache-status'||!evt.ports?.[0])return
  if(!checking)checking=repair().catch(()=>false).finally(()=>checking=null)
  evt.waitUntil(checking.then(complete=>evt.ports[0].postMessage({complete})))
})
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(version)
    await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})))
  })())
})
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==version)await caches.delete(k)
    await self.clients.claim()
  })())
})
self.addEventListener('fetch',event=>{
  const r=event.request,url=new URL(r.url)
  if(r.method!=='GET'||url.origin!==self.location.origin||!url.pathname.startsWith('/practice/'))return
  const p=url.pathname.replace(/index\.html$/,'')
  if(!p.endsWith('/')&&allowed.has(p+'/')){
    url.pathname=p+'/'
    event.respondWith(Response.redirect(url.href,301))
    return
  }
  if(!allowed.has(p))return
  event.respondWith((async()=>{
    const c=await caches.open(version)
    const match=await c.match(p)
    if(match){
      const range=r.headers.get('range')
      if(range&&p.endsWith('.mp3')){
        const m=/^bytes=(\d*)-(\d*)$/i.exec(range.trim())
        if(!m||!m[1]&&!m[2])return match
        const buf=await match.arrayBuffer(),len=buf.byteLength
        const start=m[1]?Number(m[1]):Math.max(0,len-Number(m[2]))
        const end=m[1]&&m[2]?Math.min(len-1,Number(m[2])):len-1
        if(start>end||start>=len)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+len}})
        return new Response(buf.slice(start,end+1),{status:206,headers:{
          'Content-Type':'audio/mpeg','Content-Range':'bytes '+start+'-'+end+'/'+len,
          'Content-Length':String(end+1-start),'Accept-Ranges':'bytes'
        }})
      }
      return match
    }
    if(!r.headers.has('range')){
      const fresh=await fetch(new Request(p,{cache:'reload'}))
      if(fresh.status===200&&fresh.type==='basic'&&!fresh.redirected){
        try{await c.put(p,fresh.clone())}catch{}
      }
      return fresh
    }
    return fetch(r)
  })())
})
