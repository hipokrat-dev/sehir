import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/examples/jsm/postprocessing/SMAAPass.js';
import { SAAT, gokKur } from './gok.js';
import { zeminKur, yuruyusYolu, cimSerit, cep } from './zemin.js';
import { binalarKur, vitrinKur } from './bina.js';
import { agaclarKur } from './agac.js';
import { aracYap } from './arac.js';
import { modelYukle, insanYap, yuru, TEN } from './insan.js';
import { sokakKur, gerilimDiregi } from './sokak.js';
import { kuleKur } from './kule.js';
import { rnd, mat } from './ortak.js';
const q = new URLSearchParams(location.search), k = SAAT[q.get('saat')] || SAAT.aksam, gece = k.gece;
const ren = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true }); ren.setPixelRatio(Math.min(devicePixelRatio, 1.5)); ren.setSize(innerWidth, innerHeight); ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap; ren.toneMapping = THREE.ACESFilmicToneMapping; ren.toneMappingExposure = k.pozlama; document.body.appendChild(ren.domElement);
const s = new THREE.Scene(), kam = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, .1, 5200); const B = new THREE.Vector3(70, 0, -322);
const H = await (await fetch('veri/harita.json')).json(); await modelYukle();
const gok = gokKur(s, ren, k), z = zeminKur(s, H, gece);
yuruyusYolu(s, [[68.7, -268], [69.4, -290], [70.0, -312], [70.6, -330], [70.4, -344], [69.2, -351]], 4.6, z); yuruyusYolu(s, [[29.8, -283], [30.6, -305], [31.6, -330], [32.0, -345]], 3, z);
cep(s, z, [[56.6, -297.5], [62.6, -297.5], [62.9, -318.4], [57.2, -318.4]]); cimSerit(s, z, [[62.2, -319], [66.2, -319], [66.6, -345], [63, -345]]); cimSerit(s, z, [[63.2, -296], [66.2, -296], [66.6, -314], [63.4, -314]]);
const V = binalarKur(s, H, gece, B), vis = vitrinKur(s, H, V, gece, B, [1477364957]);
// Agaclar: haritadakiler + videodan dogrulanan kaldirim agaclari
const ek = [[64.6, -299, 'yaprak', 1.02], [64.8, -311, 'yaprak', .92], [66.4, -340, 'yaprak', .9], [62.6, -286, 'yaprak', 1]]; const orta = []; for (let i = 0; i < 12; i++) orta.push([44.9 + i * .1 + (i > 6 ? .6 : 0), -276 - i * 7.6, i % 3 === 1 ? 'cam' : 'yaprak', .72]);
const ag = agaclarKur(s, [...H.agac.filter(a => Math.hypot(a[0] - 66.66, a[1] + 332.47) > 1).map(a => [a[0], a[1], (Math.abs(a[0] * 7) | 0) % 5 === 0 ? 'cam' : 'yaprak']), ...ek, ...orta.filter(a => a[1] > -350)], B);
for (let i = 0; i < 9; i++) ag.cali(63.6 + (i % 2) * .8, -320.5 - i * 1.6, .95, .55, .62, .85);
const kule = kuleKur(s, gece, ag); ag.bitir();
const so = sokakKur(s, H, gece, B); so.lamba(62.9, -304.5, Math.PI, true); so.lamba(63.1, -338.5, Math.PI, true); so.isikYap(62.4, -350.2, 0, 0); so.isikYap(37.6, -357, 0, 2); so.isikYap(37.8, -371, Math.PI, 0); so.isikYap(62.3, -372, Math.PI, 2); so.isikYap(49.3, -356.5, 0, 0); gerilimDiregi(s, -60, -470, 38, .4); gerilimDiregi(s, 210, -520, 40, .7);
// Reklam sutunu (bos)
{ const g = new THREE.Group(), a = new THREE.Mesh(new THREE.CylinderGeometry(.34, .4, 9, 20), mat({ color: '#d9dcd8', metalness: .4, roughness: .4 })); a.position.y = 4.5; const b = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 6.4, 36), mat({ color: '#e9efe6', roughness: .4, emissive: gece ? '#4d7a55' : '#000' })); b.position.y = 12; const c = new THREE.Mesh(new THREE.CylinderGeometry(1.07, 1.07, 2.2, 36), mat({ color: '#3f9a52', roughness: .4, emissive: gece ? '#1f5a2c' : '#000' })); c.position.y = 13.6; g.add(a, b, c); g.position.set(63.2, 0, -347.5); g.traverse(o => o.castShadow = true); s.add(g); }
// Araclar
const R = rnd(31), RENK = ['#f1f1ef', '#eceae5', '#e9e9e9', '#1a1c20', '#8b8f94', '#5b6066', '#b9bcc0', '#7a1b1d', '#22334f'], TIP = ['sedan', 'hatch', 'kasa', 'suv', 'sedan'];
const koy = (t, r, x, zz, a, o) => { const g = aracYap(t, r, { gece, ...o }); g.position.set(x, .03, zz); g.rotation.y = a; s.add(g); return g; };
const bul = (d, zz) => d > 0 ? 51.4 + (-272 - zz) * .042 : 38.6 + (-272 - zz) * .054;
// kaldirim kenarinda park: videodaki gibi capraz dizilis
[['kasa', '#f1f1ef', -312.5], ['suv', '#efeeea', -315.8], ['sedan', '#8b8f94', -323], ['hatch', '#1a1c20', -328.5], ['sedan', '#f1f1ef', -334]].forEach(([t, r, zz], i) => i < 2 ? koy(t, r, 60.0 + i * .1, zz + 1.2, 1.12 + R() * .05) : koy(t, r, bul(1, zz) + 4.05, zz, Math.PI + .03));
for (let i = 0; i < 9; i++) if (i % 4 !== 3) koy(TIP[R() * 5 | 0], RENK[R() * 9 | 0], bul(1, -300 + i * 5.9) + 4.05, -303 + i * 5.9, Math.PI + .03); for (let i = 0; i < 12; i++) if (i % 5 !== 2) koy(TIP[R() * 5 | 0], RENK[R() * 9 | 0], bul(-1, -276 - i * 6) - 4.0, -276 - i * 6, .04);
// seyir halinde: sag serit akisi, kirmizida bekleyenler
[['sedan', '#f1f1ef', 1.6, -344], ['suv', '#1a1c20', -1.7, -344.6], ['hatch', '#7a1b1d', 1.5, -337.6], ['sedan', '#b9bcc0', -1.8, -331], ['kasa', '#e9e9e9', 1.5, -318]].forEach(([t, r, o, zz]) => koy(t, r, bul(1, zz) + o, zz, Math.PI + .04, { seyir: true }));
[['sedan', '#22334f', -1.6, -322], ['hatch', '#f1f1ef', 1.7, -309], ['suv', '#8b8f94', -1.7, -341], ['sedan', '#e8b90e', 1.6, -331], ['sedan', '#eceae5', -1.5, -296]].forEach(([t, r, o, zz]) => koy(t, r, bul(-1, zz) + o, zz, .05, { seyir: true })); koy('sedan', '#f1f1ef', 58, -366, -Math.PI / 2, { seyir: true }); koy('suv', '#1a1c20', 30, -365, -Math.PI / 2, { seyir: true });
// Yayalar
const yaya = (ad, r, x, zz, a, f) => { const i = insanYap(ad, r); yuru(i, f); i.position.set(x, .185, zz); i.rotation.y = a; s.add(i); return i; };
yaya('adam1', { ten: TEN[0], ust: '#1f5c63', alt: '#2b2f38', ayakkabi: '#e4e2dc', sac: '#17100b' }, 69.45, -316.4, Math.PI + .03, 1.25); yaya('kadin1', { ten: TEN[2], ust: '#8f2a2e', alt: '#23262d', sac: '#2a1a12', ayakkabi: '#e9e6e0' }, 71.4, -329.5, .05, 1.35); yaya('adam1', { ten: TEN[0], ust: '#e6e2d8', alt: '#38465c', ayakkabi: '#d9d9d9' }, 70.6, -336, Math.PI - .05, 1.1); yaya('kadin2', { ten: TEN[0], ust: '#3f5a66', alt: '#1f2228', sac: '#120c09' }, 71.4, -335.7, Math.PI - .02, 4.3); yaya('adam2', { ten: TEN[1], ust: '#2f3b33', alt: '#4b4238', ayakkabi: '#2a2522' }, 69.2, -334, .02, 4.6); yaya('adam1', { ten: TEN[3], ust: '#33383f', alt: '#20242b' }, 71.2, -341, Math.PI, 1.8); yaya('kadin1', { ten: TEN[1], ust: '#c9a45a', alt: '#2d3340', sac: '#4a2f1c' }, 55, -355, Math.PI / 2, 1.2); yaya('adam2', { ten: TEN[0], ust: '#7a8894', alt: '#23262b' }, 48.5, -354.2, -Math.PI / 2, 4.4); yaya('kadin2', { ten: TEN[2], ust: '#d8d3c8', alt: '#39424f' }, 31.3, -318, .05, 1.2); yaya('adam1', { ten: TEN[0], ust: '#5c2f2b', alt: '#2a2f38' }, 30.7, -331, Math.PI, 4.4);
// Isiklar: yakindaki en onemliler
if (gece) { const nk = (x, y, zz, r, g, m, gol) => { const l = new THREE.PointLight(r, g, m, 2); l.position.set(x, y, zz); if (gol) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -.002; l.shadow.normalBias = .05; l.shadow.radius = 4; } s.add(l); }; kule.isik.forEach(([x, y, zz, r, g], i) => nk(x, y, zz, r, g, 22, i < 2)); so.lambalar.map(p => [Math.hypot(p[0] - 68, p[2] + 324), p]).sort((a, b) => a[0] - b[0]).slice(0, 9).forEach(([, p]) => nk(p[0], p[1] - .3, p[2], '#ffc387', 120, 44)); vis.map(p => [Math.hypot(p[0] - 50, p[2] + 335), p]).sort((a, b) => a[0] - b[0]).slice(0, 7).forEach(([, p]) => nk(p[0], p[1], p[2], p[3], 22, 15)); }
const KAM = { starbucks: [[69.9, 2.15, -311.6], [70.3, 3.0, -345]], karsi: [[62.5, 2.2, -300], [30, 6, -380]], kus: [[20, 75, -230], [62, 0, -350]], genis: [[60, 9, -285], [60, 5, -350]], bati: [[49, 1.8, -345], [22, 4, -385]], teras: [[73.5, 1.7, -314.5], [82, 1.6, -326]], araba: [[66.5, 1.5, -308.5], [59, .9, -314]], insan: [[70, 1.55, -314.2], [69, 1.1, -317.2]], cati: [[-40, 160, -120], [40, 0, -330]] };
const [kp, kh] = KAM[q.get('kamera')] || KAM.starbucks; kam.position.set(...kp); kam.lookAt(...kh); if (q.get('kamera') === 'insan') kam.fov = 45; kam.updateProjectionMatrix(); gok.takip(new THREE.Vector3(kp[0] * .5 + kh[0] * .5, 0, kp[2] * .55 + kh[2] * .45));
const W = innerWidth, Y = innerHeight, pr = ren.getPixelRatio(), co = new EffectComposer(ren, new THREE.WebGLRenderTarget(W * pr, Y * pr, { type: THREE.HalfFloatType, samples: +(q.get('ms') ?? 4) })); co.setPixelRatio(pr); co.setSize(W, Y); co.addPass(new RenderPass(s, kam)); if (q.get('ao') !== '0') { const ao = new GTAOPass(s, kam, W, Y); ao.updateGtaoMaterial({ radius: .55, distanceExponent: 1.3, thickness: 1, scale: 1.15, samples: 16 }); ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, rings: 2, samples: 16 }); ao.blendIntensity = .85; const eski = ao._overrideVisibility || ao.overrideVisibility, gor = function () { eski.call(ao); s.traverse(o => { if (o.userData.aosuz) o.visible = false; }); }; if (ao._overrideVisibility) ao._overrideVisibility = gor; else ao.overrideVisibility = gor; co.addPass(ao); } co.addPass(new UnrealBloomPass(new THREE.Vector2(W, Y), gece ? .34 : .06, .55, gece ? .95 : 1.1)); co.addPass(new OutputPass()); co.addPass(new SMAAPass());
window.__cek = () => { const t = performance.now(); co.render(); ren.getContext().finish(); return { ms: Math.round(performance.now() - t), ucgen: ren.info.render.triangles, cagri: ren.info.render.calls }; };
window.__hazir = true;
if (!q.has('dur')) { let n = 0; const don = () => { co.render(); if (n++ < 3) requestAnimationFrame(don); }; don(); }
addEventListener('resize', () => { kam.aspect = innerWidth / innerHeight; kam.updateProjectionMatrix(); ren.setSize(innerWidth, innerHeight); co.setSize(innerWidth, innerHeight); co.render(); });
