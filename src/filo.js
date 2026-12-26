import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { GUN } from './ortak.js';
import { aracYap, TIPLER } from './arac.js';
import { huzmeYap } from './isik.js';
// Butun araclar (park, trafik, oyuncu) tur basina birkac cizim cagrisiyla
const M = new THREE.Matrix4(), A = new THREE.Matrix4(), T = new THREE.Matrix4(), C = new THREE.Color(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(1, 1, 1), E = new THREE.Euler(0, 0, 0, 'YXZ'), Y = new THREE.Vector3(0, 1, 0);
export class Filo {
  constructor(kok, gece, kap = 90) { kok.add(this.hz = huzmeYap(kap)); this.t = {}; this.a = []; this.gece = gece; this.kok = kok;
    for (const kaba of [1, 4]) for (const tip in TIPLER) { const g = aracYap(tip, '#ffffff', { gece, seyir: true, kaba }); g.updateMatrixWorld(true); const grup = new Map(), tk = new Map(); const topla = (o, kok, m) => o.traverse(k => { if (!k.isMesh) return; const q = k.geometry.clone(); for (const n of Object.keys(q.attributes)) if (!['position', 'normal'].includes(n) && !(k.material.userData.kq && n === 'kq') && !(k.material.map && n === 'uv')) q.deleteAttribute(n); q.applyMatrix4(M.copy(kok).invert().multiply(k.matrixWorld)); (m.get(k.material) || m.set(k.material, []).get(k.material)).push(q); });
      const tek = g.children.filter(c => c.name === 'teker'); topla(tek.find(t => t.rotation.y === 0), tek.find(t => t.rotation.y === 0).matrixWorld, tk); tek.forEach(t => g.remove(t)); topla(g, new THREE.Matrix4(), grup);
      const yap = (m, n) => [...m].map(([mal, l]) => { const i = new THREE.InstancedMesh(mergeGeometries(l), mal, n); i.count = 0; i.frustumCulled = false; const golge = !!mal.map; i.castShadow = !golge; i.receiveShadow = !golge; i.userData.aosuz = golge; i.userData.rol = mal.userData.rol; if (['boya', 'far', 'stop'].includes(mal.userData.rol)) i.setColorAt(0, C.set('#fff')); i.instanceMatrix.setUsage(THREE.DynamicDrawUsage); kok.add(i); return i; });
      this.t[tip + kaba] = { o: TIPLER[tip], g: yap(grup, kap), k: yap(tk, kap * 4), n: 0, sR: tek[0].scale.x }; } }
  ekle(tip, renk, x, z, aci, ek = {}) { const v = { tip, renk: new THREE.Color(renk).multiplyScalar(.8), x, z, aci, y: .03, hiz: 0, don: 0, tek: Math.random() * 6, egim: 0, yat: 0, fren: false, isik: false, durum: 'park', L: TIPLER[tip].L, W: TIPLER[tip].W, ...ek }; this.a.push(v); return v; }
  guncelle(kam) { const bx = -Math.sin(kam.yon), bz = -Math.cos(kam.yon), gc = Math.max(0, Math.min(1, (GUN.n - .3) / .5)); let hn = 0; for (const k in this.t) this.t[k].n = 0;
    for (const v of this.a) { const dx = v.x - kam.x, dz = v.z - kam.z, uz = Math.hypot(dx, dz); if (uz > 260 || uz > 28 && dx * bx + dz * bz < uz * .3) continue; const t = this.t[v.tip + (uz < 38 ? 1 : 4)]; if (t.n >= 90) continue; const i = t.n++; E.set(v.egim, v.aci, v.yat); A.compose(P.set(v.x, v.y, v.z), Q.setFromEuler(E), S); for (const m of t.g) { m.setMatrixAt(i, A); const r = m.userData.rol; if (r === 'boya') m.setColorAt(i, v.renk); else if (r === 'far') m.setColorAt(i, C.setScalar(v.isik ? .32 + 2.1 * gc : .32)); else if (r === 'stop') m.setColorAt(i, C.setScalar(v.fren ? 1.25 + gc : v.isik ? .16 + .5 * gc : .16)); }
      if (v.isik && gc > .02 && v.durum !== 'oyuncu' && uz < 170 && hn < 90) { this.hz.setMatrixAt(hn, A); this.hz.setColorAt(hn++, C.setScalar(gc * (1 - uz / 190))); }
      let w = 0; for (const z of t.o.tk) for (const s of [-1, 1]) { const on = z > 0; T.makeRotationY((s < 0 ? Math.PI : 0) + (on ? v.don : 0)); T.multiply(M.makeRotationX(s < 0 ? -v.tek : v.tek)); T.scale(S.setScalar(t.sR)); S.setScalar(1); T.setPosition(s * (t.o.W - .11), t.o.r + (v.sus ? v.sus[w] : 0), z); M.multiplyMatrices(A, T); for (const m of t.k) m.setMatrixAt(i * 4 + w, M); w++; } }
    this.hz.count = hn; this.hz.visible = hn > 0; this.hz.instanceMatrix.needsUpdate = this.hz.instanceColor.needsUpdate = true;
    for (const k in this.t) { const t = this.t[k]; for (const m of t.g) { m.count = t.n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } for (const m of t.k) { m.count = t.n * 4; m.instanceMatrix.needsUpdate = true; } } }
}
