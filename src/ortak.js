import * as THREE from 'three';
import './ortam.js';
export const rnd = t => { let a = t >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; };
export const tuval = (w, h, ciz) => { const c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d', { willReadFrequently: true }), w, h); return c; };
export const doku = (c, renk = true, tek = [1, 1]) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...tek); t.anisotropy = 8; if (renk) t.colorSpace = THREE.SRGBColorSpace; return t; };
// Yukseklik tuvalinden normal haritasi
export const normalYap = (c, guc = 2) => { const { width: w, height: h } = c, s = c.getContext('2d').getImageData(0, 0, w, h).data; return tuval(w, h, g => { const o = g.createImageData(w, h), H = (x, y) => s[((y + h) % h * w + (x + w) % w) * 4] / 255; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = (H(x - 1, y) - H(x + 1, y)) * guc, dy = (H(x, y - 1) - H(x, y + 1)) * guc, l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4; o.data[i] = (dx / l * .5 + .5) * 255; o.data[i + 1] = (-dy / l * .5 + .5) * 255; o.data[i + 2] = (1 / l * .5 + .5) * 255; o.data[i + 3] = 255; } g.putImageData(o, 0, 0); }); };
export const benek = (g, w, h, n, r, a, s = 1) => { const q = rnd(s); for (let i = 0; i < n; i++) { const v = q() > .5 ? 255 : 0; g.fillStyle = `rgba(${v},${v},${v},${a * q()})`; g.beginPath(); g.arc(q() * w, q() * h, r * (.3 + q()), 0, 7); g.fill(); } };
export const mat = o => new THREE.MeshStandardMaterial(o);
const birim = new THREE.BoxGeometry(1, 1, 1), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), s = new THREE.Vector3(), R = new THREE.Color();
// Ayni geometriden cok sayida parca: tek cizim cagrisi
// Uzaktan secilmeyen ince ayrintilar mesafeye gore gizlenir
export const UZAK = [];
export const uzakBak = (x, z) => { for (const u of UZAK) u.o.visible = Math.hypot(u.x - x, u.z - z) < u.r; };
export class Yigin {
  constructor(geo, mal, golge = true) { this.geo = geo || birim; this.mal = mal; this.m = []; this.c = []; this.golge = golge; }
  ekle(x, y, z, aci, sx, sy, sz, renk = 0xffffff) { M.compose(p.set(x, y, z), Q.setFromAxisAngle(Y, aci), s.set(sx, sy, sz)); this.m.push(...M.elements); R.set(renk); this.c.push(R.r, R.g, R.b); }
  matris(m, renk = 0xffffff) { this.m.push(...m.elements); R.set(renk); this.c.push(R.r, R.g, R.b); }
  // Buyuk yiginlar 80 m'lik hucrelere bolunur: ekranda olmayan parca cizilmez
  bitir(kok, huc = 80, uzak = 0) { const n = this.m.length / 16; if (!n) return []; const g = new Map(); for (let i = 0; i < n; i++) { const k = n < 150 ? '' : Math.floor(this.m[i * 16 + 12] / huc) + ',' + Math.floor(this.m[i * 16 + 14] / huc); (g.get(k) || g.set(k, []).get(k)).push(i); } const cik = []; for (const l of g.values()) { const o = new THREE.InstancedMesh(this.geo, this.mal, l.length), A = o.instanceMatrix.array, c = new Float32Array(l.length * 3); l.forEach((i, j) => { for (let q = 0; q < 16; q++) A[j * 16 + q] = this.m[i * 16 + q]; for (let q = 0; q < 3; q++) c[j * 3 + q] = this.c[i * 3 + q]; }); o.instanceColor = new THREE.InstancedBufferAttribute(c, 3); o.castShadow = this.golge; o.receiveShadow = true; o.computeBoundingSphere(); o.matrixAutoUpdate = false; kok.add(o); cik.push(o); if (uzak) UZAK.push({ o, x: o.boundingSphere.center.x, z: o.boundingSphere.center.z, r: uzak + o.boundingSphere.radius }); } this.m = this.c = null; return cik; }
}
export const sekil = q => { const s = new THREE.Shape(q[0].map(a => new THREE.Vector2(a[0], -a[1]))); for (const d of q.slice(1)) s.holes.push(new THREE.Path(d.map(a => new THREE.Vector2(a[0], -a[1])))); return s; };
// Duz yazi tabela: gercek logo ya da ozel yazi tipi kullanilmaz
// Yazi dokulari yuzlerce: telefonda yari boy cizilir ve ekran kartina gidince islemci tarafindaki resim birakilir (Safari'nin tuval siniri)
const AZ = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches ? .5 : 1;
export const birak = t => { t.onUpdate = () => { t.onUpdate = null; const c = t.image; setTimeout(() => { c.width = c.height = 1; }, 0); }; return t; };
export const yazi = (metin, { renk = '#fff', zemin = null, w = 1024, h = 160, font = '700 104px "DejaVu Sans", Arial, sans-serif' } = {}) => birak(doku(tuval(Math.round(w * AZ), Math.round(h * AZ), g => { g.scale(AZ, AZ); if (zemin) { g.fillStyle = zemin; g.fillRect(0, 0, w, h); } g.fillStyle = renk; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; const en = s => g.measureText(s).width; let o = Math.min(1, w * .92 / en(metin)), l = [metin]; g.translate(w / 2, h / 2); const k = metin.split(' '); if (o < .6 && k.length > 1 && h / w > .14) { let eu = 1e9; for (let i = 1; i < k.length; i++) { const q = [k.slice(0, i).join(' ').replace(/ [-–·&]$/, ''), k.slice(i).join(' ').replace(/^[-–·] /, '')], u = Math.max(en(q[0]), en(q[1])); if (u < eu) { eu = u; l = q; } } o = Math.min(.66, w * .92 / eu); } g.scale(o, o); const sh = h * .47 / o; l.forEach((s, i) => g.fillText(s, 0, 6 + (i - (l.length - 1) / 2) * sh)); })));

// Akan gun: gece icin kurulan malzemelerin gunduzdeki parlaklik carpani
export const GUN = { n: 1, l: [], f: [] };
export const gunlu = (m, k) => { GUN.l.push([m, m.color.clone(), k]); return m; };
export const gunUygula = n => { GUN.n = n; for (const [m, r, k] of GUN.l) m.color.copy(r).multiplyScalar(k + (1 - k) * n); for (const f of GUN.f) f(n); };

// Harita sinirlari (metre): bati, kuzey, en, boy
export const SN = { x: -960, z: -960, W: 1430, Y: 1360 };
