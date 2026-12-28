const key='island-english-v12',media='island-english-media-v1'
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(['./index.html','./manifest.webmanifest','./fsrs.js','./studio.css','./ultimate.js','./studio.js','./sync.js','./plan.js','./themes.js','./year.js','./180.png','./192.png','./512.png',...["./voice/0-1.mp3", "./voice/0-3.mp3", "./voice/0-5.mp3", "./voice/1-1.mp3", "./voice/1-3.mp3", "./voice/1-5.mp3", "./voice/2-1.mp3", "./voice/2-3.mp3", "./voice/2-5.mp3", "./voice/3-1.mp3", "./voice/3-3.mp3", "./voice/3-5.mp3", "./voice/4-1.mp3", "./voice/4-3.mp3", "./voice/4-5.mp3", "./voice/5-1.mp3", "./voice/5-3.mp3", "./voice/5-5.mp3", "./voice/6-1.mp3", "./voice/6-3.mp3", "./voice/6-5.mp3", "./voice/7-1.mp3", "./voice/7-3.mp3", "./voice/7-5.mp3", "./voice/8-1.mp3", "./voice/8-3.mp3", "./voice/9-1.mp3", "./voice/9-3.mp3", "./voice/word.mp3"]].map(x=>new Request(x,{cache:'reload'})))).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.delete('island-english-v11').then(()=>self.clients.claim()))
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
 const local=request.url.startsWith(self.registration.scope+'voice/')
 const full=local?await caches.open(key).then(c=>c.match(request.url)).then(r=>r||fetch(request.url)):await asset(new Request(request.url,{credentials:'omit',referrerPolicy:'no-referrer'}))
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
if(r.url.startsWith(self.registration.scope+'voice/'))e.respondWith(audioResponse(r))
else if(r.url.startsWith('https://raw.githubusercontent.com/designfuchen/word-atlas/707b475535483e45dacb65643fb7a13e445ac693/public/atlas/'))e.respondWith(r.url.endsWith('.mp3')?audioResponse(r):asset(r))
else if(r.url.startsWith(self.registration.scope))e.respondWith(caches.open(key).then(c=>c.match(r.mode==='navigate'?'./index.html':r)).then(hit=>hit||fetch(r)))
}
