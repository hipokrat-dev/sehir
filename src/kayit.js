// Oyun hafizasi: tarayicida saklanir, girisli oyuncuda hesaba da yazilir; boylece baska cihazda kaldigi yerden surer
const KEY = ['para', 'isler', 'cezaB', 'hayat', 'hosg', 'ev', 'fidan', 'isletme', 'son', 'saat2', 'garaj', 'tvK', 'tvE', 'fiE', 'mulk'], on = k => 'sehir.' + k;
const al = k => { try { return localStorage.getItem(on(k)); } catch { return null; } }, yaz = (k, v) => { try { v == null ? localStorage.removeItem(on(k)) : localStorage.setItem(on(k), v); } catch { /* saklama kapali olabilir */ } };
const u = window.__uye, hesap = u && !u.misafir && u.kimlik; let kirli = false;
if (hesap) { const s = u.kayit, ayni = al('kayU') === String(u.kimlik), yeni = al('kayU') === null; if (s && s.v && (!ayni || (s.t || 0) >= (+al('kayT') || 0))) { for (const k of KEY) yaz(k, s.v[k] ?? null); yaz('kayT', s.t || 0); } else if (!s && !ayni && !yeni) for (const k of KEY) yaz(k, null); else kirli = true; yaz('kayU', String(u.kimlik)); }
const paket = () => { const t = Date.now(), v = {}; for (const k of KEY) { const d = al(k); if (d != null) v[k] = d; } yaz('kayT', t); return new URLSearchParams({ bel: u.bel, v: JSON.stringify({ t, v }) }); };
export const gonder = son => { if (!hesap || !kirli) return; kirli = false; const p = paket(); if (son && navigator.sendBeacon) { navigator.sendBeacon('kayit.php', p); return; } fetch('kayit.php', { method: 'POST', body: p, keepalive: true }).then(r => { if (!r.ok) kirli = r.status !== 401; }).catch(() => { kirli = true; }); };
if (hesap) { setInterval(gonder, 15000); addEventListener('pagehide', () => gonder(true)); document.addEventListener('visibilitychange', () => { if (document.hidden) gonder(true); }); }
// Elle kayit: hesaba hemen yazar, sonucu bildirir
export const simdi = () => { if (!hesap) return Promise.resolve(true); kirli = false; return fetch('kayit.php', { method: 'POST', body: paket() }).then(r => { if (!r.ok) kirli = true; return r.ok; }).catch(() => { kirli = true; return false; }); };
export const sakla = { al, koy(k, v) { yaz(k, v); if (KEY.includes(k)) kirli = true; } };
