// Kendiliginden guncelleme: sunucudaki surum degisince uygun anda kaydeder, sayfayi yeniler ve oyunu kaldigi yerden surdurur.
import { uyandir } from './futbol/ses.js';
const F = 'sehir.gncl', H = 'sehir.gncH', oku = k => { try { return JSON.parse(sessionStorage.getItem(k) || 'null'); } catch { return null; } }, yaz = (k, v) => { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
export const SURUM = (document.querySelector('script[src*="assets/index-"]')?.src.match(/index-([\w-]+)\.js/) || [])[1] || '';
export class Guncel {
  // o: ekranda() acilis ekrani mi, uygun(uzun) simdi bolunebilir mi, kaydet() => Promise<bool>, birak(), tam {acik(), ac()}, goren() gosterilmis hatirlatmalar
  constructor(o) { Object.assign(this, o); this.n = 0; this.t0 = 0; const f = oku(F); yaz(F, null); this.don = f && Date.now() - f.t < 240000 ? f : null; }
  // Sunucu her yoklamada guncel surumu bildirir. Yayin yarim olabilir: ayni yeni surum iki kez gorulmeden davranma
  gel(s) { if (!s || !SURUM || s === SURUM) { this.n = 0; this.yeni = null; return; } this.n = this.yeni === s ? this.n + 1 : 1; if (this.yeni !== s) this.t0 = Date.now(); this.yeni = s; if (this.n < 2 || this.is) return;
    const h = oku(H); if (h?.s === s && Date.now() - h.t < 600000) return; // bu surum icin yenilendi ama eski dosya geldi: ust uste yenileme
    if (this.ekranda()) return this.yenile(s, false); if (this.uygun(Date.now() - this.t0 > 300000)) this.say(s); }
  async say(s) { this.is = true; const k = document.createElement('div'); k.setAttribute('role', 'status'); k.id = 'gnc'; k.style.cssText = 'position:fixed;left:50%;top:max(84px,calc(env(safe-area-inset-top) + 70px));transform:translateX(-50%);z-index:10;box-sizing:border-box;width:max-content;max-width:min(420px,88vw);background:#0f1d27f2;color:#fff;border:1px solid #ffffff2b;border-radius:14px;padding:12px 18px;font:600 16px/1.4 system-ui;text-align:center;pointer-events:none'; document.body.append(k);
    for (let i = 5; i > 0; i--) { k.textContent = `Oyun güncelleniyor. Kaydedip ${i} saniye sonra kaldığın yerden sürdüreceğim.`; await new Promise(r => setTimeout(r, 1000)); if (!this.uygun(true)) { k.remove(); this.is = false; return; } }
    k.textContent = 'Kaydediliyor…'; const ok = await this.kaydet().catch(() => false); if (!ok) { k.remove(); this.is = false; return; } this.yenile(s, true); }
  yenile(s, sur) { this.is = true; if (!yaz(H, { s, t: Date.now() })) return; if (sur) { yaz(F, { t: Date.now(), tam: this.tam.acik(), g: this.goren() }); this.birak(); } const u = new URL(location.href); u.searchParams.delete('oda'); location.replace(u.href); }
  // Yenilemeden sonra: acilis ekranini gec. Ses ve tam ekran tarayici kurali geregi ilk dokunusta geri gelir
  surdur(basla) { const f = this.don; if (!f) return; this.don = null; basla(); const e = () => { for (const o of ['pointerup', 'keydown']) removeEventListener(o, e, true); uyandir(); if (f.tam) this.tam.ac(); }; for (const o of ['pointerup', 'keydown']) addEventListener(o, e, true); }
}
