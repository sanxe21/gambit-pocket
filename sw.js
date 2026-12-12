const prefix='gambit:'+self.registration.scope+':'
const nameCache=prefix+'v5'
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(nameCache)
 const res=await fetch('./index.html',{cache:'reload'})
 if(!res.ok||!(await res.clone().text()).includes('Gambit Pocket'))throw Error('Missing app')
 await c.put('./index.html',res)
 await c.addAll(['./180.png','./192.png','./512.png','./manifest.webmanifest'])
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const n of await caches.keys())if(n.startsWith(prefix)&&n!==nameCache)await caches.delete(n);await clients.claim()})()))
self.addEventListener('fetch',e=>{
 let u=new URL(e.request.url)
 if(u.origin!==location.origin||e.request.method!=='GET')return
 let key=u.origin+u.pathname===self.registration.scope?'./index.html':e.request
 e.respondWith(caches.open(nameCache).then(async c=>(await c.match(key))||fetch(e.request)))
})
