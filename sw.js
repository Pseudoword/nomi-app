const files=["assets/index-BZZum_ay.css","assets/index-C3GNuFky.js","banana.svg","breakfast.svg","chicken.svg","dinner.svg","icon-180.png","icon-192.png","icon-512.png","index.html","logo.svg","manifest.webmanifest"], buildId="6adbf276fa9db9";
// Precache only the public build inventory. Never cache user exports or other requests.
const prefix = 'nomi:' + self.registration.scope + ':'
const name = prefix + buildId
const urls = files.map((f) => new URL(f, self.registration.scope).href)
self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(name)
      await cache.addAll(urls.map((url) => new Request(url, { cache: 'reload' })))
    })(),
  ),
)
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== name) await caches.delete(key)
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return
  const url = new URL(event.request.url)
  url.search = ''
  const path = url.href === self.registration.scope ? new URL('index.html', url).href : url.href
  if (!urls.includes(path)) return
  event.respondWith(caches.open(name).then(async (c) => (await c.match(path)) || fetch(event.request)))
})
