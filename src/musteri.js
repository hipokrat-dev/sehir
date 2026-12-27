// Dukkan musterileri: kapidan gelir, oturur, siparis verir, yer, icer, kalkip gider. Yogunluk dukkana, saate ve anlik dalgaya gore degisir.
import { Yeme } from './yeme.js';
import * as THREE from 'three';
import { insanYap, yuru, dur, otur, TEN, elDuz, pozSakla, pozKar } from './insan.js';
import { klip } from './hareket.js';
import { urunYap } from './urun.js';
import { icme } from './icme.js';
import { OLC } from './servis.js';
export const MASA = [[-4.3, 3], [4.3, 3], [-2.1, .8], [2.1, .8], [-4.3, -.6], [4.3, -.6]];
const af = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), yum = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, ras = (a, b) => a + Math.random() * (b - a), sec = l => l[Math.random() * l.length | 0], V0 = new THREE.Vector3();
// Saat egrileri: [tepe saati, genislik, doluluk]
const EGRI = { kahve: [[9, 1.6, .75], [13, 1.3, .4], [16.5, 2, .85], [20.5, 1.8, .55]], tatli: [[10.5, 1.4, .4], [16, 2, .75], [21, 1.6, .85]], yemek: [[13, 1.3, .95], [19.6, 1.8, 1]], pub: [[13.5, 1.5, .25], [21.5, 2.4, 1]] }, TEMEL = { kahve: .1, tatli: .08, yemek: .06, pub: .04 };
const cesit = m => m.ozel === 'kahve' ? 'kahve' : m.ozel === 'tatli' ? 'tatli' : m.ozel === 'pub' ? 'pub' : 'yemek';
export const talep = (m, h) => { const c = cesit(m); let t = TEMEL[c]; for (const [s, g, d] of EGRI[c]) { let u = Math.abs(h - s); u = Math.min(u, 24 - u); t += d * Math.exp(-u * u / (2 * g * g)); } if (h >= 1.5 && h < 7) t *= .06; else if (h >= 23.5 || h < 1.5) t *= .35; let q = 5; for (const k of m.ad) q = (q * 33 + k.charCodeAt(0)) >>> 0; return Math.min(1, t * (.6 + (q % 1000) / 1000 * .6)); };
export const yogun = t => t < .14 ? 'çok sakin' : t < .34 ? 'sakin' : t < .62 ? 'normal' : 'kalabalık';
export const dolarSaat = m => ({ kahve: '9 ve 16.30', tatli: '16 ve 21', yemek: '13 ve 19.30', pub: '21.30' }[cesit(m)]);
const AD = ['adam1_h', 'kadin1_h', 'adam2_h', 'kadin2_h'], UST = ['#8f2a2e', '#e6e2d8', '#3f5a66', '#c9a45a', '#4a5d3a', '#7a8894', '#2c3440', '#b06a7a', '#d8b48a', '#5b4a78'], SAC = ['#120c09', '#2a1a12', '#4a2f1c', '#6b5a48', '#8f8d8a'], ALT = ['#262a33', '#3a4a63', '#4a443c', '#1c1e22'];
export class Musteri {
  constructor(o, saat) { this.o = o; this.m = o.m; this.saat = saat; this.g = []; this.havuz = []; this.kirli = {}; this.dalga = ras(.5, 1.2); this.dH = this.dalga; this.dT = ras(20, 80); this.bek = ras(4, 14); this.n = 0; this.doldur(); }
  get talep() { return Math.min(1, talep(this.m, this.saat()) * this.dalga); }
  get dolu() { return this.g.length + Object.keys(this.kirli).length; }
  bosMasa() { return MASA.map((_, n) => n).filter(n => !this.g.some(p => p.n === n) && !this.kirli[n] && !this.o.yer.some(y => y.masa === n && y.dolu)); }
  kisiAl() { let k = this.havuz.filter(k => !k.isi); if (k.length < 3 && this.havuz.length < 13 || !k.length) { const g = insanYap(sec(AD), { ten: sec(TEN), ust: sec(UST), alt: sec(ALT), sac: sec(SAC) }); g.visible = false; this.o.G.add(g); const y = { g }; this.havuz.push(y); k = [y]; } const y = sec(k); return Object.assign(y, { isi: true, x: 0, z: 4.6, aci: Math.PI, yol: [], hiz: 0, faz: Math.random() * 6, f: Math.random() * 9, e: 'yur', t: 0, bekle: 0, u: [], ye: 0, v: ras(1.05, 1.35), mesgul: false }); }
  parti(n) { const s = Math.random() < .38 ? 1 : 2, yan = Math.random() < .5 ? 1 : -1, p = { n, k: [], a: 'gel', t: 0, u: [], tb: null, no: ++this.n }; for (let i = 0; i < s; i++) { const k = this.kisiAl(); k.s = i ? -yan : yan; k.p = p; k.yer = this.o.yer.find(y => y.masa === n && y.s === k.s); p.k.push(k); } for (const y of this.o.yer) if (y.masa === n) y.dolu = true; this.g.push(p); return p; }
  // Iceriye ilk giriste odanin o anki hali
  doldur() { const h = this.talep; for (const n of this.bosMasa().sort(() => Math.random() - .5)) if (Math.random() < h * .85) { const p = this.parti(n); for (const k of p.k) this.oturmus(k); if (Math.random() < .72) { this.menuSec(p); this.koyHemen(p); p.a = 'ye'; p.sure = ras(45, 80); p.t = ras(0, p.sure * .7); } else { p.a = 'bak'; p.sure = ras(3, 9); } } }
  bosalt() { for (const p of [...this.g]) this.sil(p); for (const n in this.kirli) this.temiz(n); }
  // Uzun sure sonra donunce oda yeniden dolar
  don(gecen) { if (gecen > 45) { this.bosalt(); this.dalga = ras(.45, 1.35); this.doldur(); } }
  oturmus(k) { const y = k.yer; k.e = 'otur'; k.x = y.x - this.o.ox; k.z = y.z; k.aci = y.aci; k.g.visible = true; k.yol = []; this.ciz(k); }
  sil(p) { for (const u of p.tb || []) u.g.removeFromParent(); for (const k of p.k) { k.isi = false; k.g.visible = false; k.ic = null; } this.bosYer(p.n); const i = this.g.indexOf(p); if (i >= 0) this.g.splice(i, 1); }
  bosYer(n) { for (const y of this.o.yer) if (y.masa === n) y.dolu = false; }
  menuSec(p) { const mn = this.m.menu, ic = mn.filter(u => /kupa|uzun|cay|ayran/.test(u.tip)), ye = mn.filter(u => !/kupa|uzun|cay|ayran/.test(u.tip)), acik = cesit(this.m) === 'yemek' ? .85 : .4, l = []; let y = 0; p.k.forEach((k, i) => { let n = 0; if (ye.length && y < 2 && Math.random() < acik) { l.push({ m: sec(ye), k: i }); n++; y++; } if (ic.length && l.length < 3 && (!n || Math.random() < .5)) { l.push({ m: sec(ic), k: i }); n++; } if (!n && l.length < 3) l.push({ m: sec(mn), k: i }); }); p.u = l; }
  urunler(p) { return p.u.map(u => { const g = urunYap(u.m.tip, u.m.renk, u.m.ek); g.userData.renk = u.m.renk; return g; }); }
  // Masadaki yer (oda ici): kisinin sagina bardak, onune tabak
  yeri(p, i, g) { const [x, z] = MASA[p.n], s = p.k[p.u[i].k].s; return g.userData.icecek ? [x + s * .28, z - s * .14] : [x + s * .2, z + s * .1]; }
  koyHemen(p) { this.konsun(p, this.urunler(p).map((g, i) => { const [x, z] = this.yeri(p, i, g); g.scale.setScalar(OLC); g.position.set(x, .762, z); this.o.G.add(g); return g; })); }
  konsun(p, l) { p.tb = l.map((g, i) => ({ g, k: p.k[p.u[i].k], p0: g.position.clone(), kal: 1 })); p.a = 'ye'; p.t = 0; p.sure = ras(42, 78); for (const k of p.k) { k.f = -ras(.6, 2.2); k.ye = 0; } }
  // Kapidan gir, siradan gec, sandalyenin yanina var
  girsin(p) { const [x, z] = MASA[p.n], r = z - .95; p.k.forEach((k, i) => { k.x = (i ? .35 : -.2); k.z = 4.72 + i * .1; k.aci = Math.PI; k.bekle = i * .75; k.e = 'yur'; k.g.visible = false; const X = x + k.s * .82; k.yol = [[i ? .22 : -.12, 3.7], [i ? .2 : -.1, r], [X, r], [X, z - .56]]; k.son = () => { k.e = 'otur+'; k.t = 0; k.a0 = k.aci; }; }); }
  gitsin(p) { const [x, z] = MASA[p.n], r = z - .95; p.a = 'git'; p.t = 0; p.k.forEach((k, i) => { this.birakir(k); const X = x + k.s * .82; k.bekle = .3 + i * .9; k.e = 'kalk-'; k.t = 0; k.yol = [[X, r], [i ? .45 : .28, r], [i ? .4 : .25, 4.75]]; k.son = () => { k.e = 'yok'; k.g.visible = false; k.isi = false; }; }); if (p.tb) { for (const u of p.tb) { u.g.position.copy(u.p0); u.g.quaternion.identity(); u.g.userData.ic.visible = u.g.userData.ic.visible && u.kal > .06; } this.kirli[p.n] = { l: p.tb.map(u => u.g), t: 0 }; p.tb = null; } }
  temiz(n) { for (const g of this.kirli[n]?.l || []) g.removeFromParent(); delete this.kirli[n]; if (!this.g.some(p => p.n === +n)) this.bosYer(+n); }
  // Tabaklar tepsiye alindi: masa bosalir
  temiz2(n) { delete this.kirli[n]; if (!this.g.some(p => p.n === +n)) this.bosYer(+n); }
  birakir(k) { k.ye_?.sil(); k.ye_ = null; if (k.ic) { k.g.userData.k.elL?.quaternion.identity(); k.ic.g.position.copy(k.ic.p0); k.ic.g.quaternion.identity(); if (k.ic.g.userData.altlik) k.ic.g.userData.altlik.visible = true; k.ic = null; elDuz(k.g); } }
  adim(dt, oy, calisan) { const o = this.o; dt = Math.min(dt, .06);
    // Dalga: bir sure kalabalik, bir sure bos
    if ((this.dT -= dt) <= 0) { this.dT = ras(50, 150); this.dH = Math.random() < .22 ? ras(0, .15) : Math.random() < .3 ? ras(1.3, 1.9) : ras(.5, 1.2); } this.dalga += (this.dH - this.dalga) * Math.min(1, dt * .05);
    const h = this.talep * 6; if ((this.bek -= dt) <= 0) { const b = this.bosMasa(), v = this.g.filter(p => p.a !== 'git').length; if (b.length && v < h && this.havuz.filter(k => k.isi).length < 11) { const p = this.parti(sec(b)); this.girsin(p); this.geldi?.(p); } else if (!b.length && v < h && Object.keys(this.kirli).length) this.geldi?.(null); this.bek = ras(.5, 1.5) * Math.max(5, 95 / Math.max(.25, h) * (calisan ? .55 : .8)); }
    for (const p of [...this.g]) { p.t += dt; if (p.a === 'gel' && p.k.every(k => k.e === 'otur')) { p.a = 'bak'; p.t = 0; p.sure = ras(3.5, 8); } else if (p.a === 'bak' && p.t > p.sure) { this.menuSec(p); p.a = 'cagir'; p.t = 0; p.top = 70; this.cagirdi?.(p); } else if (p.a === 'ye' && p.t > p.sure) this.gitsin(p); else if (p.a === 'git' && p.k.every(k => k.e === 'yok')) { this.g.splice(this.g.indexOf(p), 1); if (!this.kirli[p.n]) this.bosYer(p.n); } for (const k of p.k) if (k.isi) this.kisi(k, dt, oy, p); }
    for (const n in this.kirli) this.kirli[n].t += dt; }
  kisi(k, dt, oy, p) { const o = this.o; k.f += dt; if (k.bekle > 0) { k.bekle -= dt; if (k.e === 'yur') return; } else if (k.e === 'yur') k.g.visible = true;
    if (k.e === 'yur') { let h = 0; const q = k.yol[0]; if (!q) { const s = k.son; k.son = null; s?.(); } else { const dx = q[0] - k.x, dz = q[1] - k.z, u = Math.hypot(dx, dz); if (u < .07) k.yol.shift(); else { const a = Math.atan2(dx, dz), f = af(a, k.aci), ox = oy.x - o.ox - k.x, oz = oy.z - k.z, on = Math.hypot(ox, oz) < .62 && Math.cos(af(Math.atan2(ox, oz), a)) > .45 && (k.dr = (k.dr || 0) + dt) < 3; if (!on && Math.hypot(ox, oz) > .7) k.dr = 0; k.aci += f * Math.min(1, dt * 8); h = on ? 0 : k.v * Math.max(.2, Math.cos(f)); const s = Math.min(u, h * dt); k.x += dx / u * s; k.z += dz / u * s; } } k.hiz += (h - k.hiz) * Math.min(1, dt * 9); k.faz += k.hiz * dt / .72 * Math.PI; k.hiz > .15 ? yuru(k.g, k.faz, .85) : dur(k.g, k.faz += dt * .4); }
    else if (k.e === 'otur+' || k.e === 'kalk-') { const y = k.yer, X = y.x - o.ox, ot = k.e === 'otur+'; if (k.bekle > 0) { this.oturan(k, dt, p); this.ciz(k); return; } k.t += dt; const f = Math.min(1, k.t / 1.15), g = ot ? f : 1 - f; klip(k.g, 'otur', g); pozSakla(k.g); otur(k.g, .45, 0); pozKar(k.g, yum((g - .5) / .5)); const s = yum(g / .8); k.x = X; k.z = y.z - .56 * (1 - s); if (ot) k.aci = k.a0 + af(y.aci, k.a0) * yum(f / .6); else k.aci = y.aci + af(Math.PI, y.aci) * yum((f - .45) / .55); if (f >= 1) { if (ot) { k.e = 'otur'; k.t = 0; } else { k.e = 'yur'; k.t = 0; } } }
    else if (k.e === 'otur') this.oturan(k, dt, p); this.ciz(k); }
  oturan(k, dt, p) { otur(k.g, .45, Math.sin(k.f * .5 + k.s) * .22); if (p.a === 'bak') k.g.userData.k.kafa.rotation.x += .22; if (p.a !== 'ye' || !p.tb) return; const l = p.tb.filter(u => u.k === k && u.kal > .06); if (!k.ic) { if (k.f > 0 && l.length) { k.ic = sec(l); k.f = 0; k.sr = k.ic.g.userData.icecek ? 3 : 2.4; } return; } const u = k.ic, q = k.f / k.sr, ic = u.g.userData.ic; if (!u.az && q > .55) { u.az = true; const n = Math.max(2, Math.round(p.sure / (l.length * 9))); u.kal = Math.max(0, u.kal - 1 / n); if (u.g.userData.icecek) { ic.scale.y = Math.max(.05, u.kal); } else ic.scale.set(1, 1, Math.max(.05, u.kal)); if (u.kal <= .06) ic.visible = false; } if (q >= 1) { u.az = false; this.birakir(k); k.f = -ras(2.5, 6); return; } if (u.g.userData.icecek) { V0.copy(u.p0); u.g.parent.localToWorld(V0); this.ciz(k); icme(k.g, u.g, q, V0); } else { V0.copy(u.p0); u.g.parent.localToWorld(V0); this.ciz(k); const m = p.u[p.tb.indexOf(u)]?.m; if (!m) return; if (!k.ye_ || k.ye_.u !== u) { k.ye_?.sil(); k.ye_ = new Yeme(this.o.G, m.tip, m.renk); k.ye_.u = u; } k.ye_.poz(k.g, q, V0, true, true, Math.max(.4, u.kal)); if (['iki', 'tek'].includes(k.ye_.kip)) ic.visible = q < .2 || q > .62 && u.kal > .06; } }
  ciz(k) { k.g.position.set(k.x, 0, k.z); k.g.rotation.y = k.aci; }
  engel() { const l = []; for (const p of this.g) for (const k of p.k) if (k.isi && k.e === 'yur' && k.g.visible) l.push({ x: k.x + this.o.ox, z: k.z, r: .2, ins: 1 }); return l; }
  kapida() { return this.g.some(p => p.k.some(k => k.isi && k.e === 'yur' && !(k.bekle > 0) && k.z > 3.4)); }
}
