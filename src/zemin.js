import * as THREE from 'three';
import { tuval, doku, normalYap, benek, mat, sekil, rnd, Yigin } from './ortak.js';
const dunyaUV = (g, o) => { const p = g.attributes.position, u = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { u[i * 2] = p.getX(i) / o; u[i * 2 + 1] = p.getZ(i) / o; } g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); return g; };
export const alan = (liste, y, m, olcek, kalin = 0) => { const s = liste.map(sekil); const g = kalin ? new THREE.ExtrudeGeometry(s, { depth: kalin, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 1 }) : new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); g.translate(0, y - kalin, 0); dunyaUV(g, olcek); const k = new THREE.Mesh(g, m); k.receiveShadow = true; return k; };
const parke = (renkler, tip) => { const R = rnd(7), h = tuval(1024, 1024, g => { g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024); }), r = tuval(1024, 1024, g => { g.fillStyle = '#4a4640'; g.fillRect(0, 0, 1024, 1024); const H = h.getContext('2d'); const cz = (x, y, w, b) => { g.fillStyle = renkler[R() * renkler.length | 0]; g.fillRect(x + 1.5, y + 1.5, w - 3, b - 3); g.fillStyle = `rgba(0,0,0,${R() * .14})`; g.fillRect(x + 1.5, y + 1.5, w - 3, b - 3); const v = 200 + R() * 55 | 0; H.fillStyle = `rgb(${v},${v},${v})`; H.fillRect(x + 2.5, y + 2.5, w - 5, b - 5); };
  if (tip === 'kare') for (let y = 0; y < 16; y++) for (let x = 0; x < 9; x++) cz(x * 128 - (y % 2) * 64, y * 64, 128, 64); else for (let y = -2; y < 18; y++) for (let x = -2; x < 18; x += 1) { const k = ((x - y) % 4 + 4) % 4; if (k === 0) cz(x * 64, y * 64, 128, 64); if (k === 3) cz(x * 64, y * 64, 64, 128); }
  benek(g, 1024, 1024, 900, 14, .07, 3); benek(g, 1024, 1024, 7000, 2, .16, 4); }); const H = h.getContext('2d'); benek(H, 1024, 1024, 6000, 2, .12, 9); return { map: doku(r), normalMap: doku(normalYap(h, 1.6), false), roughness: .88 }; };
export function zeminKur(kok, H, gece) {
  const asf = tuval(1024, 1024, g => { g.fillStyle = '#5b5c5f'; g.fillRect(0, 0, 1024, 1024); benek(g, 1024, 1024, 26000, 1.7, .15, 1); benek(g, 1024, 1024, 60, 120, .05, 2); g.strokeStyle = 'rgba(25,25,28,.4)'; g.lineWidth = 2; const R = rnd(5); for (let i = 0; i < 5; i++) { let x = R() * 1024, y = R() * 1024; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 14; k++) g.lineTo(x += (R() - .5) * 90, y += (R() - .3) * 60); g.stroke(); } });
  const asfN = tuval(512, 512, g => { g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 512); benek(g, 512, 512, 24000, 1.5, .5, 8); });
  const mA = mat({ map: doku(asf), normalMap: doku(normalYap(asfN, .9), false), roughness: gece ? .56 : .86, color: gece ? '#8d8f96' : '#ffffff' }); mA.normalScale.set(.25, .25);
  const mK = mat(parke(['#8d857b', '#857d74', '#968e84', '#7f786f'], 'kare')), mKir = mat(parke(['#96604c', '#8b5745', '#a06a54', '#7f4f40', '#99705c'], 'balik'));
  const cimT = tuval(512, 512, g => { g.fillStyle = '#4f6a2f'; g.fillRect(0, 0, 512, 512); const R = rnd(3); for (let i = 0; i < 16000; i++) { g.strokeStyle = `hsl(${72 + R() * 34},${30 + R() * 28}%,${18 + R() * 22}%)`; const x = R() * 512, y = R() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + R() * 5 - 2, y - 3 - R() * 6); g.stroke(); } });
  const mC = mat({ map: doku(cimT), roughness: 1 }), mT = mat({ map: doku(cimT), color: '#c9b99a', roughness: 1 });
  const taban = new THREE.Mesh(new THREE.PlaneGeometry(2600, 2600).rotateX(-Math.PI / 2).translate(-100, -.02, -180), mT); dunyaUV(taban.geometry, 5); taban.receiveShadow = true; kok.add(taban);
  kok.add(alan(H.yol, .03, mA, 7), alan(H.otopark, .025, mA, 7), alan(H.kaldirim, .17, mK, 3.2, .17), alan(H.cim, .19, mC, 3, .19), alan(H.park, .1, mC, 3, .1));
  kok.add(alan(H.su, .05, mat({ color: '#1f3a3d', roughness: .12, metalness: .1 }), 5));
  // Serit cizgileri
  const cz = new Yigin(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mat({ color: '#e9e7df', roughness: .7, polygonOffset: true, polygonOffsetFactor: -4, transparent: true, opacity: .82 }), false);
  const kavsak = p => H.gecit.some(g => Math.hypot(g[0] - p[0], g[1] - p[1]) < 13);
  for (const m of H.merkez) { if (!['secondary', 'tertiary'].includes(m.t)) continue; const of = m.t === 'secondary' ? [-m.en / 6, m.en / 6] : [0]; for (let i = 1; i < m.g.length; i++) { const a = m.g[i - 1], b = m.g[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, ac = Math.atan2(ux, uz); for (let s = 1.5; s < L; s += 7) for (const o of of) { const x = a[0] + ux * s - uz * o, z = a[1] + uz * s + ux * o; if (!kavsak([x, z])) cz.ekle(x, .036, z, ac, .13, 1, 3); } if (m.t === 'secondary') for (const o of [-m.en / 2 + .3, m.en / 2 - .3]) for (let s = 0; s < L; s += 2) { const x = a[0] + ux * s - uz * o, z = a[1] + uz * s + ux * o; if (!kavsak([x, z])) cz.ekle(x, .036, z, ac, .12, 1, 2); } } }
  // Yaya gecitleri: yola dik seritler
  for (const g of H.gecit) { let en = null, u = 1e9; for (const m of H.merkez) for (let i = 1; i < m.g.length; i++) { const a = m.g[i - 1], b = m.g[i], L2 = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2, t = Math.max(0, Math.min(1, ((g[0] - a[0]) * (b[0] - a[0]) + (g[1] - a[1]) * (b[1] - a[1])) / L2)), q = Math.hypot(g[0] - a[0] - t * (b[0] - a[0]), g[1] - a[1] - t * (b[1] - a[1])); if (q < u) { u = q; en = { m, ux: (b[0] - a[0]) / Math.sqrt(L2), uz: (b[1] - a[1]) / Math.sqrt(L2) }; } } if (!en || u > 3) continue; const ac = Math.atan2(en.ux, en.uz); for (let o = -en.m.en / 2 + .5; o <= en.m.en / 2 - .3; o += 1) cz.ekle(g[0] - en.uz * o, .037, g[1] + en.ux * o, ac, .5, 1, 3.6); }
  cz.bitir(kok);
  return { mKir, mK, mC, mA };
}
// Kabartmali yurume seridi ve kirmizi parke yol
export const cep = (kok, m, g) => kok.add(alan([[g]], .212, m.mA, 7));
export const cimSerit = (kok, m, g) => kok.add(alan([[g]], .235, m.mC, 3, .235));
export function yuruyusYolu(kok, hat, en, m) {
  const D = (g, w, y) => { const a = [], b = []; g.forEach((p, i) => { const q = g[Math.max(0, i - 1)], r = g[Math.min(g.length - 1, i + 1)], l = Math.hypot(r[0] - q[0], r[1] - q[1]), nx = -(r[1] - q[1]) / l, nz = (r[0] - q[0]) / l; a.push([p[0] + nx * w / 2, p[1] + nz * w / 2]); b.unshift([p[0] - nx * w / 2, p[1] - nz * w / 2]); }); return [[...a, ...b]]; };
  kok.add(alan([D(hat, en)], .205, m.mKir, 2.6));
  const h = tuval(256, 256, g => { g.fillStyle = '#404040'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#eee'; for (let i = 0; i < 4; i++) g.fillRect(i * 64 + 14, 8, 34, 240); });
  const r = tuval(256, 256, g => { g.fillStyle = '#c9a24d'; g.fillRect(0, 0, 256, 256); benek(g, 256, 256, 3000, 3, .16, 6); g.strokeStyle = '#7a6433'; g.lineWidth = 3; g.strokeRect(0, 0, 256, 256); });
  const s = alan([D(hat, .42)], .222, mat({ map: doku(r), normalMap: doku(normalYap(h, 3), false), roughness: .85 }), .42); kok.add(s);
}
