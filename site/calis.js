// Hizmet calisani: oyunun surumlu dosyasini cihazda tutar, siteye ulasilamazsa aciklayan sayfayi gosterir. Oturum sayfalari saklanmaz
const D = 'ozluce-1', YOK = 'cevrimdisi.html';
addEventListener('install', e => e.waitUntil(caches.open(D).then(c => c.add(new Request(YOK, { cache: 'reload' }))).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k !== D).map(k => caches.delete(k)))).then(() => clients.claim())));
// Telefon uykudan uyaninca ya da ag degisince ilk istek kopabiliyor: hemen "internet yok" deme, taze baglantiyla iki kez daha dene
const bek = ms => new Promise(r => setTimeout(r, ms)), sureli = (p, ms) => Promise.race([p, bek(ms).then(() => { throw 0; })]);
async function sayfa(r) { for (const b of [0, 600, 1800]) { if (b) await bek(b); try { return await sureli(fetch(b ? new Request(r.url, { credentials: 'same-origin', redirect: 'manual', cache: 'no-store' }) : r), 12000); } catch { if (!navigator.onLine) break; } } return await caches.match(YOK) || Response.error(); }
addEventListener('fetch', e => { const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (r.mode === 'navigate') { if (!u.searchParams.has('dogrudan')) e.respondWith(sayfa(r)); return; } // dogrudan: araya girme, tarayici kendisi acsin
  if (/\/assets\/[\w.-]+-[\w-]+\.js$/.test(u.pathname)) e.respondWith((async () => { const c = await caches.open(D), v = await c.match(r); if (v) return v; const y = await fetch(r); if (y.ok) { const k = y.clone(); e.waitUntil((async () => { for (const q of await c.keys()) if (/\/assets\//.test(q.url) && q.url !== r.url) await c.delete(q); await c.put(r, k); })().catch(() => {})); } return y; })()); });
