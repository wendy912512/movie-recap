// 先抓最新版，離線時才用上次存的
const C = 'recap-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== C).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  e.respondWith(fetch(e.request).then((r) => { if (r.status === 200) { const c = r.clone(); e.waitUntil(caches.open(C).then((s) => s.put(e.request, c))); } return r; }).catch(async () => (await caches.match(e.request)) || Response.error()));
});
