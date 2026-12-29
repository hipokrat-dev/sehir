// Tam ekran, ekran yonu, ekranin kararmamasi ve uygulama olarak yukleme. iPhone tarayicisi oyunlara tam ekran vermez: orada ana ekrana ekleme anlatilir
const d = document, kok = d.documentElement, E = (t, c, m) => { const o = d.createElement(t); if (c) o.className = c; if (m != null) o.textContent = m; return o; };
const ist = kok.requestFullscreen || kok.webkitRequestFullscreen, cik = d.exitFullscreen || d.webkitExitFullscreen;
export const elma = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform);
export const kurulu = () => matchMedia('(display-mode: fullscreen)').matches && !tam.acik() || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
// Yuklu uygulama zaten ekrani dolduruyorsa tam ekran dugmesine gerek yoktur
const dolu = () => navigator.standalone === true || matchMedia('(display-mode: fullscreen)').matches && !tam.acik();
let yatay = true, dok = false, kilit = null;
const yon = () => { try { const o = screen.orientation; if (dok && yatay && (tam.acik() || kurulu())) o?.lock?.('landscape')?.catch(() => {}); else o?.unlock?.(); } catch { /* desteklenmiyor */ } };
export const tam = {
  var: !!ist && (d.fullscreenEnabled ?? d.webkitFullscreenEnabled ?? true),
  acik: () => !!(d.fullscreenElement || d.webkitFullscreenElement),
  async ac() { if (!this.var) return this.anlat(); if (this.acik()) return; try { await ist.call(kok, { navigationUI: 'hide' }); yon(); if (!dok) navigator.keyboard?.lock?.(['Escape'])?.catch(() => {}); } catch { /* tarayici izin vermedi */ } },
  kapat() { if (this.acik()) { this.kendi = performance.now(); cik.call(d); } },
  cevir() { if (this.acik()) this.kapat(); else if (this.var) this.ac(); else if (!dolu()) this.anlat(); },
  gerek() { return !dolu(); },
  yatay(v) { yatay = !!v; yon(); },
  basla(dokunmatik) { dok = dokunmatik; yon(); uyanik(); },
  // Yukleme: tarayici hazirsa kendi penceresi, degilse kisa anlatim
  yuklenir: () => !!window.__pwa && !kurulu(),
  async yukle() { const p = window.__pwa; if (p?.istek) { const q = p.istek; p.istek = null; q.prompt(); try { await q.userChoice; } catch { /* kapatildi */ } return; } this.anlat(true); },
  anlat(yk) { d.getElementById('pwn')?.remove(); const k = E('div'); k.id = 'pwn'; k.setAttribute('role', 'dialog'); const c = E('div', 'k'), gercek = !!window.__pwa; c.append(E('b', '', yk ? 'Oyunu uygulama olarak yükle' : 'Tam ekran için uygulama olarak yükle'));
    const l = !gercek ? ['Burası oyunun önizleme sayfası. Oyunun kendi sitesinde tam ekran ve yükleme çalışır.'] : elma ? [...(yk ? [] : ['iPhone tarayıcısı oyunlara tam ekran vermiyor. Ana ekrana eklenen oyun ise adres çubuğu olmadan, tam ekran açılır.']), '1. Safari’de Paylaş düğmesine dokun (kare içinden çıkan ok).', '2. “Ana Ekrana Ekle”yi seç, sonra “Ekle”ye dokun.', '3. Ana ekrandaki Özlüce simgesinden aç. İlk açılışta bir kez giriş yaparsın.'] : ['1. Tarayıcının menüsünü aç (üç nokta).', '2. “Uygulamayı yükle” ya da “Ana ekrana ekle”yi seç.', '3. Oyunu ana ekrandaki Özlüce simgesinden aç.'];
    for (const m of l) c.append(E('p', '', m)); const b = E('button', '', 'Tamam'); b.onclick = () => k.remove(); c.append(b); k.append(c); k.onclick = e => e.target === k && k.remove(); d.body.append(k); b.focus(); },
};
addEventListener('keydown', e => { if (e.altKey && e.code === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) tam.cevir(); } }, true);
const uyanik = async () => { try { if (!d.hidden) kilit = await navigator.wakeLock?.request('screen'); } catch { kilit = null; } }; void kilit;
d.addEventListener('visibilitychange', () => { if (!d.hidden) uyanik(); }); for (const o of ['fullscreenchange', 'webkitfullscreenchange']) d.addEventListener(o, () => { d.body.classList.toggle('tamek', tam.acik()); yon(); dispatchEvent(new Event('resize')); });
{ const s = E('style'); s.textContent = `#pwn{position:fixed;inset:0;z-index:12;background:#07101acc;display:grid;place-items:center;padding:16px;box-sizing:border-box}#pwn .k{background:#152632;color:#fff;border:1px solid #ffffff2b;border-radius:18px;padding:20px;width:min(420px,100%);max-height:100%;overflow:auto;box-sizing:border-box;font:400 16px/1.5 system-ui}#pwn b{font:700 20px/1.3 system-ui}#pwn p{margin:10px 0 0}#pwn button{margin-top:18px;width:100%;border:0;border-radius:12px;background:#f0b64a;color:#1a1205;font:700 17px system-ui;padding:13px;cursor:pointer}`; d.head.append(s); }
