// Hizmet calisani: oyunun surumlu dosyasini cihazda tutar, internet yoksa aciklayan sayfayi gosterir. Oturum sayfalari saklanmaz
const D = 'ozluce-1', YOK = 'cevrimdisi.html';
addEventListener('install', e => e.waitUntil(caches.open(D).then(c => c.add(new Request(YOK, { cache: 'reload' }))).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k !== D).map(k => caches.delete(k)))).then(() => clients.claim())));
addEventListener('fetch', e => { const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (r.mode === 'navigate') { e.respondWith(fetch(r).catch(() => caches.match(YOK))); return; }
  if (/\/assets\/[\w.-]+-[\w-]+\.js$/.test(u.pathname)) e.respondWith((async () => { const c = await caches.open(D), v = await c.match(r); if (v) return v; const y = await fetch(r); if (y.ok) { const k = y.clone(); e.waitUntil((async () => { for (const q of await c.keys()) if (/\/assets\//.test(q.url) && q.url !== r.url) await c.delete(q); await c.put(r, k); })().catch(() => {})); } return y; })()); });
