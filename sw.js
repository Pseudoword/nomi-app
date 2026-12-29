const files=["assets/cnf-foods-DONVY1uY.js","assets/cnf-nutrients-DCELcBK2.js","assets/index-sDuAk3Nk.css","assets/index-x9o6cspy.js","banana.svg","breakfast.svg","chicken.svg","dinner.svg","icon-180.png","icon-192.png","icon-512.png","index.html","logo.svg","manifest.webmanifest","recognition/NOTICE.txt","recognition/chi_sim.traineddata.gz","recognition/core.js","recognition/eng.traineddata.gz","recognition/worker.js"], buildId="8333418c9dbf5e";
// Precache only the public build inventory. Never cache user exports or other requests.
const prefix = 'nomi:' + self.registration.scope + ':'
const name = prefix + buildId
const urls = files.map((f) => new URL(f, self.registration.scope).href)
const version = '1.5.0'
self.addEventListener('message', (event) => {
  if (!event.source?.url?.startsWith(self.registration.scope)) return
  if (event.data?.type === 'NOMI_RELEASE') {
    event.ports[0]?.postMessage({
      version,
      buildId,
      entry: urls.find((url) => url.endsWith('.js') && !url.includes('/assets/cnf-')),
    })
  }
  // A first installation still activates normally. Only an explicit update request
  // can take over an open app, and it must name this exact, fully cached build.
  if (event.data?.type === 'NOMI_ACTIVATE' && event.data.buildId === buildId) {
    event.waitUntil(self.skipWaiting())
  }
})
self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(name)
      await cache.addAll(urls.map((url) => new Request(url, { cache: 'reload' })))
      // A CDN may briefly serve an old entry page next to a new worker.
      const html = await (await cache.match(new URL('index.html', self.registration.scope).href)).text()
      if (
        !files
          .filter((f) => f.startsWith('assets/') && !f.startsWith('assets/cnf-'))
          .every((f) => html.includes('"./' + f + '"'))
      ) {
        await caches.delete(name)
        throw Error('Inconsistent release')
      }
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
