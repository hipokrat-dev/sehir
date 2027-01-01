// Hedefler: sirayla zorlasan kucuk oduller, "simdi ne yapayim" sorusuna yanit. Ayrica gun bitince kisa ozet
import { USTA } from './isler.js';
const E = (t, c, m) => { const e = document.createElement(t); if (c) e.className = c; if (m != null) e.textContent = m; return e; }, tl = n => (n < 0 ? '-' : '') + '₺' + Math.abs(Math.round(n)).toLocaleString('tr-TR');
// [anahtar, hedef, nasil, odul, tamam mi(d), ilerleme(d)]
export const HEDEF = [
  ['bin', 'Bir arabaya bin', 'Herhangi bir arabaya yaklaş ve bin. Arabalar ücretsiz.', 10, d => d.arabada],
  ['git', 'Yol tarifiyle bir yere var', '“Nereye?” düğmesine yer adı yaz ve oraya git.', 10, d => d.s.git > 0],
  ['is1', 'İlk işini bitir', '“İşler” düğmesinden bir iş seç, bir kez tamamla.', 20, d => d.isT >= 1],
  ['ye', 'Dışarıda bir şey ye ya da iç', 'Bir kafeye, lokantaya ya da markete gir.', 15, d => d.har > 0],
  ['uyu', 'Yatağında uyu', 'Evine git, yatağa yaklaş ve uyu.', 25, d => d.s.uyu > 0],
  ['pis', 'Evinde yemek pişir', 'Marketten malzeme al ya da evden sipariş et, mutfakta pişir.', 25, d => d.s.pis > 0],
  ['k500', 'Toplam ₺500 kazan', 'Çalıştıkça birikir; harcaman bunu azaltmaz.', 50, d => d.top >= 500, d => `${tl(d.top)} / ₺500`],
  ['fid', 'Beş fidan dik', '“İşler” içinden gönüllü fidan dikme. Ağaçların kalır ve büyür.', 40, d => d.fidan >= 5, d => `${d.fidan} / 5`],
  ['cir', 'Bir işte Çırak ol', `Aynı işi ${USTA[1][0]} kez tamamla. Kazancın artar.`, 40, d => d.enCok >= USTA[1][0], d => `${d.enCok} / ${USTA[1][0]}`],
  ['is3', 'Üç farklı işte çalış', 'Her birini en az bir kez tamamla.', 50, d => d.isC >= 3, d => `${d.isC} / 3`],
  ['pol', 'Polisten kurtul', 'İşler’deki “Polis kovalamacası”nı başlat ve izini kaybettir.', 60, d => d.kurtul >= 1],
  ['arc', 'Kendi aracını al', 'Oto galeriden ya da ilan sayfasından.', 150, d => d.garaj >= 1],
  ['isy', 'Kendi işyerini al', 'Küçük bir tezgâhla başlayabilirsin.', 250, d => d.isyeri >= 1],
  ['ust', 'Bir işte Usta ol', `Aynı işi ${USTA[3][0]} kez tamamla.`, 300, d => d.enCok >= USTA[3][0], d => `${d.enCok} / ${USTA[3][0]}`],
  ['k10', 'Cüzdanında ₺10.000 biriktir', 'İşyerlerin sen uyurken de kazandırır.', 500, d => d.para >= 10000, d => `${tl(Math.max(0, d.para))} / ₺10.000`],
  ['is33', 'Üç işyerin olsun', 'Satın al, geliştir, büyüt.', 1000, d => d.isyeri >= 3, d => `${d.isyeri} / 3`]
];
export class Hedefler {
  // o: sakla, isl(), ism, hayat(), de, durum(), acik() ana ekran mi, dok
  constructor(o) { Object.assign(this, o); let k = null; try { k = JSON.parse(this.sakla.al('hdf') || 'null'); } catch { /* bozuk kayit */ } this.v = { b: {}, s: { git: 0, uyu: 0, pis: 0 }, gz: false, g: null, ...k }; this.v.s = { git: 0, uyu: 0, pis: 0, ...this.v.s }; this.t = 3; const st = E('style'); st.textContent = '#hdf{position:fixed;left:16px;top:118px;z-index:3;max-width:min(270px,26vw);display:none;align-items:center;gap:8px;background:#12202ae0;color:#fff;border:0;border-radius:10px;padding:7px 11px;font:600 13px/1.3 system-ui;text-align:left;cursor:pointer}#hdf b{color:#ffe08a;font-weight:700;white-space:nowrap}#hdf:focus-visible{outline:3px solid #fff}.pnlac #hdf,.menulu #hdf,.isli #hdf,.arabali #hdf,.dok #hdf,.dronlu #hdf,.durdu #hdf{display:none!important}@media(max-height:470px){#hdf{display:none!important}}'; document.head.append(st); const c = this.c = E('button'); c.id = 'hdf'; c.type = 'button'; c.title = 'Hedefleri aç'; this.cy = E('span'); this.co = E('b'); c.append(this.cy, this.co); c.onclick = () => { c.blur(); this.panel(); }; document.body.append(c); }
  say(k) { this.v.s[k] = (this.v.s[k] || 0) + 1; this.t = Math.min(this.t, .5); this.yaz(); }
  yaz() { this.sakla.koy('hdf', JSON.stringify(this.v)); }
  get sira() { return HEDEF.find(h => !this.v.b[h[0]]); }
  get biten() { return HEDEF.filter(h => this.v.b[h[0]]).length; }
  adim(dt) { const ac = this.acik(); if ((this.t -= dt) <= 0) { this.t = 1.5; const d = this.d = { ...this.durum(), s: this.v.s }; if (ac) for (const h of HEDEF) if (!this.v.b[h[0]] && h[4](d)) { this.v.b[h[0]] = 1; this.yaz(); this.isl().al(h[3], 'Hedef: ' + h[1]); const q = this.sira; this.de('Hedef tamam', `${h[1]}: ${tl(h[3])} kazandın. ${q ? 'Sıradaki: ' + q[1] + '.' : 'Bütün hedefleri bitirdin!'}`, 7); this.t = 8; break; } this.gun(); const q = this.sira; const m = q ? 'Hedef: ' + q[1] : ''; if (this.cy.textContent !== m) { this.cy.textContent = m; this.co.textContent = q ? '+' + tl(q[3]) : ''; } } const g = ac && !this.v.gz && !!this.sira; if (g !== this.gs) { this.gs = g; this.c.style.display = g ? 'flex' : 'none'; } }
  // Gun degisince: dunku kazanc, harcama, ceza
  gun() { const d = this.d, g = Math.floor(this.hayat().gun), e = this.v.g, y = { g, p: d.para, t: d.top, h: d.har, c: d.ceza }; if (!e || g < e.g) { this.v.g = y; this.yaz(); return; } if (g === e.g) return; this.v.g = y; this.yaz(); const k = d.top - e.t, h = d.har - e.h, c = d.ceza - e.c, f = d.para - e.p; if (k || h || c || Math.abs(f) >= 1) setTimeout(() => this.de(`${e.g + 1}. günün özeti`, `${k ? `İşlerden ${tl(k)} kazandın. ` : ''}${h ? `${tl(h)} harcadın. ` : ''}${c ? `${tl(c)} ceza ve masraf ödedin. ` : ''}Cüzdanın ${f < 0 ? tl(-f) + ' azaldı' : f > 0 ? tl(f) + ' arttı' : 'aynı kaldı'}.`, 9), 2500); }
  panel() { const M = this.ism, d = { ...this.durum(), s: this.v.s }, z = M.pencere('Hedefler', `${this.biten}/${HEDEF.length} tamam. Sıraya uyman gerekmez; yaptıkça ödülü kendiliğinden gelir.`); let bir = true; for (const h of HEDEF) { const ok = !!this.v.b[h[0]], b = M.satir(z, (ok ? '✓ ' : '') + h[1], ok ? 'Tamamlandı' : h[2] + (h[5] ? ` (${h[5](d)})` : ''), () => {}, ok); b.append(E('i', '', ok ? '' : '+' + tl(h[3]))); if (!ok && bir) { bir = false; b.classList.add('k'); } } M.satir(z, this.v.gz ? 'Sıradaki hedefi ekranda göster' : 'Sıradaki hedefi ekranda gösterme', 'Ana ekranın sol üstündeki küçük kart', () => { this.v.gz = !this.v.gz; this.yaz(); this.panel(); }); M.kap(z); }
}
