const prefix = 'gambit:' + self.registration.scope + ':'
const CACHE_NAME = prefix + 'v6'
const app = new URL('./index.html', self.registration.scope).href
const assets = ['180.png','192.png','512.png','manifest.webmanifest'].map(path => new URL(path,self.registration.scope).href)
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(CACHE_NAME)
  const response = await fetch(app,{cache:'reload'})
  const html = await response.clone().text()
  if (!response.ok || !html.includes('name="gambit-cache" content="v6"') || !html.trim().endsWith('</html>')) throw Error('Incomplete Gambit Pocket update')
  await cache.put(app,response)
  await cache.addAll(assets.map(url => new Request(url,{cache:'reload'})))
  await self.skipWaiting()
})()))
self.addEventListener('activate', event => event.waitUntil((async () => {
  const upgrading = (await caches.keys()).some(n => n.startsWith(prefix) && n !== CACHE_NAME)
  await self.clients.claim()
  for (const name of await caches.keys()) {
    if (name.startsWith(prefix) && name !== CACHE_NAME) await caches.delete(name)
  }
  // Old v5 pages have no controllerchange listener.
  if (!upgrading) return
  for (const client of await self.clients.matchAll({type:'window'})) {
    const url = new URL(client.url)
    url.search = url.hash = ''
    if (url.href === app || url.href === self.registration.scope) {
      if (client.frameType === 'top-level') client.navigate(client.url).catch(()=>{})
    }
  }
})()))
self.addEventListener('fetch',event=>{
  if(event.request.method !== 'GET') return
  const url = new URL(event.request.url)
  url.search = url.hash = ''
  const key = url.href === self.registration.scope ? app : url.href
  if(key !== app && !assets.includes(key)) return
  event.respondWith(caches.open(CACHE_NAME).then(async cache => (await cache.match(key)) || fetch(event.request)))
})
