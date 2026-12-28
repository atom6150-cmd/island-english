const key='island-english-v3',media='island-english-media-v1'
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(['./index.html','./manifest.webmanifest','./fsrs.js','./180.png','./192.png','./512.png'].map(x=>new Request(x,{cache:'reload'})))).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.delete('island-english-v2').then(()=>self.clients.claim()))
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
self.onfetch=e=>{
const r=e.request
if(r.method!=='GET')return
if(r.url.startsWith('https://raw.githubusercontent.com/designfuchen/word-atlas/707b475535483e45dacb65643fb7a13e445ac693/public/atlas/'))e.respondWith(asset(r))
else if(r.url.startsWith(self.registration.scope))e.respondWith(caches.open(key).then(c=>c.match(r.mode==='navigate'?'./index.html':r)).then(hit=>hit||fetch(r)))
}
