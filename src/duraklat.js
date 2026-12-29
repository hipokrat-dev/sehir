// Duraklatma ekrani: Esc oyunu dondurur. Dunya, saat, enerji ve sesler durur; son kare ekranda kalir.
// Internet macinda karsi taraf oynadigi icin yalniz ekran acilir, dunya durmaz.
import { uyut } from './futbol/ses.js';
const E = (t, c, m) => { const o = document.createElement(t); if (c) o.className = c; if (m != null) o.textContent = m; return o; };
const CSS = `#drk{position:fixed;inset:0;z-index:11;display:none;place-items:center;padding:max(14px,env(safe-area-inset-top)) 16px max(14px,env(safe-area-inset-bottom));box-sizing:border-box;background:#060d13b0;color:#fff;font:400 16px/1.4 system-ui;overflow:auto}
#drk .k{width:min(360px,100%);box-sizing:border-box;margin:auto}#drk h2{font:700 30px/1.15 system-ui;margin:0 0 4px;text-align:center}#drk p{margin:0 0 16px;text-align:center;font-size:14.5px;color:#c9d5dd;font-variant-numeric:tabular-nums}
#drk button{display:block;width:100%;box-sizing:border-box;border:1px solid #ffffff26;border-radius:12px;background:#152833;color:#fff;font:600 17px system-ui;padding:13px 16px;margin-top:9px;cursor:pointer;touch-action:manipulation}#drk button:hover{background:#21404f}#drk button.a{background:#f0b64a;color:#1a1205;border-color:#f0b64a}#drk button.a:hover{background:#ffcb6b}#drk button:focus-visible{outline:3px solid #fff;outline-offset:2px}#drk button:disabled{opacity:.6;cursor:default}
#drk .i{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:9px}#drk .i button{margin:0}@media (max-height:430px){#drk .k{width:min(560px,100%)}#drk h2{font-size:23px}#drk p{margin-bottom:8px}#drk button{padding:10px 14px;margin-top:7px;font-size:16px}}
body.durdu *{animation-play-state:paused!important}`;
export class Duraklat {
  // o: basladi(), cevrim(), mac(), bilgi(), acikP(), tuslar(), kaydet(cik), ayar(), kural(), tam {ad(), cevir()}, radyo(m), tv(m), ciz()
  constructor(o) { Object.assign(this, o); this.acik = false; this.alt = false; const s = E('style'); s.textContent = CSS; document.head.append(s); const d = this.d = E('div'); d.id = 'drk'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Oyun durdu'); document.body.append(d);
    document.addEventListener('visibilitychange', () => { if (document.hidden && !this.acik && !this.cevrim() && !this.tvde()) this.ac(true); });
    // Tarayici Esc ile tam ekrandan cikarsa da dursun
    let t0 = false; const te = () => !!(document.fullscreenElement || document.webkitFullscreenElement); for (const o of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(o, () => { const t = te(); if (t0 && !t && !this.tam.kendi() && !this.acik) this.ac(); t0 = t; }); addEventListener('resize', () => { if (this.acik) requestAnimationFrame(() => this.ciz()); }); }
  // Dunya gercekten duruyor mu
  get dondu() { return this.acik && !this.cevrim(); }
  ac(kendi) { if (this.acik || !this.basladi()) return; this.acik = true; this.alt = false; this.t0 = performance.now(); this.tuslar(); document.body.classList.add('durdu'); if (!this.cevrim()) { uyut(true); if (!kendi) this.radyo(true); this.tv(true); } this.kur(); this.d.style.display = 'grid'; this.d.querySelector('button')?.focus({ preventScroll: true }); }
  devam() { if (!this.acik) return; this.acik = this.alt = false; this.d.style.display = 'none'; document.body.classList.remove('durdu'); uyut(false); this.radyo(false); this.tv(false); this.tuslar(); document.activeElement?.blur?.(); }
  kur() { const d = this.d, k = E('div', 'k'), b = (ad, f, c) => { const q = E('button', c || '', ad); q.type = 'button'; q.onclick = () => f(q); return q; }, i = E('div', 'i'), on = this.cevrim(), m = this.mac(); d.textContent = ''; k.append(E('h2', '', on ? 'Menü' : 'Oyun durdu'), E('p', '', on ? 'İnternet maçı sürüyor, karşı takım oynamaya devam ediyor.' : this.bilgi())); k.append(b('Devam et', () => this.devam(), 'a')); i.append(b('Kaydet', async q => { q.disabled = true; q.textContent = 'Kaydediliyor…'; const ok = await this.kaydet(false); q.disabled = false; q.textContent = ok ? 'Kaydedildi' : 'Kaydet'; }), b('Ayarlar', () => { this.altAc(); this.ayar(); }), b('Kurallar', () => { this.altAc(); this.kural(); }), b(this.tam.ad(), () => { this.tam.cevir(); setTimeout(() => this.acik && !this.alt && this.kur(), 450); })); k.append(i); if (m) k.append(b('Sahadan çık', () => { this.devam(); m(); })); k.append(b('Kaydet ve çık', q => { q.disabled = true; q.textContent = 'Kaydediliyor…'; this.kaydet(true); })); d.append(k); }
  altAc() { this.alt = true; this.d.style.display = 'none'; }
  // Donmus haldeyken her karede: acilan alt pencere kapaninca duraklatma ekrani geri gelir
  bekle() { if (!this.alt) return; if ((this.n = (this.n || 0) + 1) % 6 === 0) this.ciz(); if (!this.acikP()) { this.alt = false; this.ciz(); this.kur(); this.d.style.display = 'grid'; this.d.querySelector('button')?.focus({ preventScroll: true }); } }
  // Esc: true donerse tus baska yere gitmez
  esc() { if (!this.acik) return false; if (this.alt) return false; if (performance.now() - this.t0 > 350) this.devam(); return true; }
}
