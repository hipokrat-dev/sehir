// Banka, sandalyeye ve yere oturma. E: yakin oturma yerine; C: bulundugun yere. Yon tusu ya da E ile kalkilir.
import { klip } from './hareket.js';
import { yuru, dur, otur, bankOtur, yereOtur, pozSakla, pozKar } from './insan.js';
const yum = f => f * f * (3 - 2 * f), fark = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
export class Oturma {
  // yer: { x, z, y: oturma yuksekligi (dunya), aci: bakis, boy: bankin yarim boyu, gir: [ileri, yan] kalkis noktasi, ad }
  constructor(oy, D) { this.oy = oy; this.D = D; this.yer = []; this.s = null; const a0 = oy.adim.bind(oy); oy.adim = (dt, t, k) => this.s ? this.adim(dt, t) : a0(dt, t, k); }
  ekle(x, z, y, aci, { boy = 0, gir = [.5, 0], ad = 'Otur' } = {}) { this.yer.push({ x, z, y, aci, boy, gir, ad }); }
  yakin(R = 1.05) { const o = this.oy; let en = null, eu = R; for (const q of this.yer) { const dx = o.x - q.x, dz = o.z - q.z; if (Math.abs(dx) > 3 || Math.abs(dz) > 3) continue; const s = Math.sin(q.aci), c = Math.cos(q.aci), k = Math.max(-q.boy, Math.min(q.boy, dx * c - dz * s)), x = q.x + c * k, z = q.z - s * k, u = Math.hypot(o.x - x, o.z - z); if (u < eu && Math.abs(o.y - q.y) < 1.2) { eu = u; en = { ...q, x, z, u }; } } return en; }
  secenek() { if (this.s) return this.s.e === 'kalk' ? null : { ad: 'Kalk', kisa: 'Kalk', yap: () => this.kalk() }; const q = this.yakin(); return q ? { ad: q.ad, kisa: 'Otur', u: q.u, yap: () => this.otur(q) } : null; }
  otur(q) { const o = this.oy, s = Math.sin(q.aci), c = Math.cos(q.aci), P = { x: q.x + s * q.gir[0] + c * q.gir[1], z: q.z + c * q.gir[0] - s * q.gir[1] }; this.s = { q, P, e: 'git', t: 0, b: { x: o.x, z: o.z, aci: o.aci }, sure: Math.max(.3, Math.hypot(P.x - o.x, P.z - o.z) / 1.5) }; o.hiz = 0; }
  yere() { const o = this.oy; if (this.s) return this.kalk(); const t = this.D.tip(o.x, o.z); if (o.suda || t === 'su' || t === 'yol') return; let a = o.aci; for (const k of [0, Math.PI / 2, -Math.PI / 2, Math.PI]) if (this.D.isin(o.x, o.z, o.x + Math.sin(o.aci + k), o.z + Math.cos(o.aci + k)) >= 1) { a = o.aci + k; break; } this.s = { yer: 1, a0: o.aci, q: { x: o.x, z: o.z, y: o.y, aci: a }, P: { x: o.x, z: o.z }, e: 'in', t: 0 }; o.hiz = 0; pozSakla(o.g); }
  kalk() { const s = this.s; if (!s || s.e === 'kalk') return; if (s.e === 'git') { this.s = null; return; } s.e = 'kalk'; s.t = 0; pozSakla(this.oy.g); }
  poz(t) { const s = this.s, g = this.oy.g; s.yer ? yereOtur(g, t) : (s.q.gir[0] > .2 ? bankOtur : otur)(g, s.q.y - this.taban, Math.sin(t * .35) * .5); }
  adim(dt, t) { const s = this.s, o = this.oy, g = o.g, q = s.q; s.t += dt; o.zaman += dt; o.hiz = 0; this.taban = this.D.yuk(s.P.x, s.P.z); const yer = f => { o.x = s.P.x + (q.x - s.P.x) * f; o.z = s.P.z + (q.z - s.P.z) * f; };
    if (s.e === 'git') { const f = Math.min(1, s.t / s.sure); o.x = s.b.x + (s.P.x - s.b.x) * f; o.z = s.b.z + (s.P.z - s.b.z) * f; const h = Math.hypot(s.P.x - s.b.x, s.P.z - s.b.z) > .25 && f < .55 ? Math.atan2(s.P.x - s.b.x, s.P.z - s.b.z) : q.aci; o.aci += fark(h, o.aci) * Math.min(1, dt * 12); o.faz += dt * 7; yuru(g, o.faz, .7); if (f >= 1 && Math.abs(fark(q.aci, o.aci)) < .12) { o.aci = q.aci; dur(g, o.zaman); pozSakla(g); s.e = 'in'; s.t = 0; } else if (f >= 1) dur(g, o.zaman); }
    else if (s.e === 'in' && !s.yer) { const f = Math.min(1, s.t / 1.05); klip(g, 'otur', f); pozSakla(g); this.poz(o.zaman); pozKar(g, yum(Math.max(0, (f - .5) / .5))); yer(yum(Math.min(1, f / .72))); if (f >= 1) s.e = 'dur'; }
    else if (s.e === 'kalk' && !s.yer) { const f = Math.min(1, s.t / .9); this.poz(o.zaman); pozSakla(g); klip(g, 'otur', 1 - f); pozKar(g, yum(Math.min(1, f / .4))); yer(1 - yum(Math.max(0, (f - .28) / .72))); if (f >= 1) { this.s = null; this.D.it(o, .3, []); } }
    else if (s.e === 'in') { const f = yum(Math.min(1, s.t / (s.yer ? .75 : .6))); this.poz(o.zaman); pozKar(g, f); g.userData.k.gogus.rotation.x += Math.sin(f * Math.PI) * .38; yer(f); if (s.yer) o.aci = s.a0 + fark(q.aci, s.a0) * f; if (f >= 1) s.e = 'dur'; }
    else if (s.e === 'dur') { yer(1); this.poz(o.zaman); if (s.t > .9 && Math.hypot(t.x, t.y) > .3) this.kalk(); }
    else { const f = yum(Math.min(1, s.t / .55)); dur(g, o.zaman); pozKar(g, f); g.userData.k.gogus.rotation.x += Math.sin(f * Math.PI) * .42; yer(1 - f); if (f >= 1) { this.s = null; this.D.it(o, .3, []); } }
    o.y += (this.taban - o.y) * Math.min(1, dt * 12); g.position.set(o.x, o.y, o.z); g.rotation.set(0, o.aci, 0); }
  get indir() { const s = this.s; if (!s || s.e === 'git') return 0; const f = s.e === 'in' ? Math.min(1, s.t / .7) : s.e === 'kalk' ? 1 - Math.min(1, s.t / .55) : 1; return (s.yer ? .72 : .38) * f; }
}
