const key='island-english-v5',media='island-english-media-v1'
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(['./index.html','./manifest.webmanifest','./fsrs.js','./studio.css','./studio.js','./180.png','./192.png','./512.png'].map(x=>new Request(x,{cache:'reload'})))).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.delete('island-english-v4').then(()=>self.clients.claim()))
async function asset(r){
 const c=await caches.open(media),hit=await c.match(r)
 if(hit)return hit
 const response=await fetch(r)
 if(response.ok)try{
 await c.put(r,response.clone())
 const keys=await c.keys()
 if(keys.length>600)await Promise.all(keys.slice(0,50).map(k=>c.delete(k)))
 }catch{}
 return response
}
async function audioResponse(request){
 const full=await asset(new Request(request.url,{credentials:'omit',referrerPolicy:'no-referrer'}))
 if(!full.ok)return full
 const buf=await full.arrayBuffer(),n=buf.byteLength
 const range=/^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range')||'')
 const headers={'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Length':String(n)}
 if(!range)return new Response(buf,{headers})
 const start=range[1]?Number(range[1]):Math.max(0,n-Number(range[2]))
 const end=range[1]&&range[2]?Math.min(n-1,Number(range[2])):n-1
 if(start>end||start>=n)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+n}})
 headers['Content-Range']='bytes '+start+'-'+end+'/'+n
 headers['Content-Length']=String(end-start+1)
 return new Response(buf.slice(start,end+1),{status:206,headers})
}
self.onfetch=e=>{
const r=e.request
if(r.method!=='GET')return
if(r.url.startsWith('https://raw.githubusercontent.com/designfuchen/word-atlas/707b475535483e45dacb65643fb7a13e445ac693/public/atlas/'))e.respondWith(r.url.endsWith('.mp3')?audioResponse(r):asset(r))
else if(r.url.startsWith(self.registration.scope))e.respondWith(caches.open(key).then(c=>c.match(r.mode==='navigate'?'./index.html':r)).then(hit=>hit||fetch(r)))
}
