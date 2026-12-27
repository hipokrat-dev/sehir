// Arac hasari: her carpma, vurdugu yeri siddeti kadar goculur. Ayni yere gelen ikinci darbe derinlestirir. Far, stop ve cam ayri kirilir.
import * as THREE from 'three';
import { TIPLER, E } from './arac.js';
const GEN = 14, SAT = 32, V = new Float32Array(GEN * SAT * 4), tex = new THREE.DataTexture(V, GEN, SAT, THREE.RGBAFormat, THREE.FloatType); tex.magFilter = tex.minFilter = THREE.NearestFilter; tex.needsUpdate = true;
const T = { value: tex }, kim = Array(SAT).fill(null);
const GLSL_V = `attribute float hsr;varying float vHz;varying vec3 vHy;varying vec4 vHl;varying vec3 vHc;uniform sampler2D hasT;`;
// Butun arac malzemelerine eklenir: kose noktalarini gocurur
export function hasarMal(m) {
  if (m.userData.hasar) return; m.userData.hasar = true; const e = m.onBeforeCompile, r = m.userData.rol, kab = !!m.userData.kq, eskiAn = m.customProgramCacheKey?.bind(m);
  m.onBeforeCompile = (s, ren) => { e?.call(m, s, ren); s.uniforms.hasT = T;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + GLSL_V).replace('#include <begin_vertex>', `#include <begin_vertex>
vHz=0.;vHy=position;vHl=vec4(1.);vHc=vec3(0.);
if(hsr>.5){float hy=(hsr-.5)/${SAT}.;for(int i=0;i<6;i++){vec4 a=texture2D(hasT,vec2((float(i)*2.+.5)/${GEN}.,hy));if(a.w<=0.)continue;vec4 b=texture2D(hasT,vec2((float(i)*2.+1.5)/${GEN}.,hy));vec3 d=transformed-a.xyz;d.y*=.72;float u=length(d)/a.w;if(u<1.){float w=1.-u*u;w*=w;float n=sin(position.x*21.+position.y*29.)*sin(position.z*25.+float(i)*5.+position.y*15.);transformed+=b.xyz*b.w*w*(1.+.5*n);transformed.y+=b.w*w*.22*sin(position.z*13.+position.x*17.);vHz=max(vHz,w*min(1.,b.w*7.));}}
vHl=texture2D(hasT,vec2(12.5/${GEN}.,hy));vHc=texture2D(hasT,vec2(13.5/${GEN}.,hy)).xyz;}`);
    let f = s.fragmentShader.replace('#include <common>', `#include <common>
varying float vHz;varying vec3 vHy;varying vec4 vHl;varying vec3 vHc;
float hH(vec2 p){p=fract(p*vec2(127.31,311.7));p+=dot(p,p+34.5);return fract(p.x*p.y);}float hN(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(hH(i),hH(i+vec2(1,0)),f.x),mix(hH(i+vec2(0,1)),hH(i+vec2(1,1)),f.x),f.y);}`);
    if (r === 'far') f = f.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=vHy.x>0.?vHl.x:vHl.y;');
    else if (r === 'stop') f = f.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=vHy.x>0.?vHl.z:vHl.w;');
    else if (f.includes('#include <normal_fragment_maps>')) { f = f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
if(vHz>.02){vec3 hn=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));if(dot(hn,normal)<0.)hn=-hn;normal=normalize(mix(normal,hn,clamp(vHz*2.2,0.,.9)));}`);
      f = f.replace('#include <lights_physical_fragment>', `${r === 'boya' ? `if(vHz>.03){vec2 hp=vec2(vHy.z*9.+vHy.x*7.,vHy.y*13.);float a=hN(hp*1.7),c=hN(vec2(hp.x*.7,hp.y*9.)),k=smoothstep(.56,.72,a*.62+c*.38+vHz*.34-.16);vec3 m1=mix(vec3(.30,.31,.32),vec3(.10,.095,.09),step(.6,hN(hp*4.)));diffuseColor.rgb=mix(diffuseColor.rgb,m1,k*min(1.,vHz*3.));roughnessFactor=mix(roughnessFactor,.72,k);diffuseColor.rgb*=1.-.35*vHz;}` : 'diffuseColor.rgb*=1.-.4*vHz;'}
${kab ? `if(vHc.x>.01){vec2 q=vec2(vHy.x-vHc.y,(vHy.y-1.22)*1.6);float d=length(q),a=atan(q.y,q.x),i=floor(a*3.2+hH(vec2(3.,1.))*3.),l=smoothstep(.035,.0,abs(fract(a*3.2+sin(d*9.+i)*.18)-.5)*d*.55),h=smoothstep(.022,0.,abs(d-.12-.07*sin(a*5.)))+smoothstep(.016,0.,abs(d-.3-.05*sin(a*7.+2.)));float g=step(.35,vHy.z)*step(1.02,vHy.y)*smoothstep(vHc.x*1.1,.0,d);g*=clamp(l+h*.7,0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.92),g*.85);roughnessFactor=mix(roughnessFactor,.8,g);diffuseColor.a=max(diffuseColor.a,g*.85);}` : ''}
#include <lights_physical_fragment>`); }
    s.fragmentShader = f; };
  m.customProgramCacheKey = () => (eskiAn ? eskiAn() : '') + '|hasar' + (r || '') + (kab ? 'k' : '') + (m.userData.hk ||= ++HN); m.needsUpdate = true;
}
let HN = 0;
const yaz = v => { const h = v.hs, b = (h.y - 1) * GEN * 4; V.fill(0, b, b + GEN * 4); h.d.forEach((d, i) => { V.set([d.x, d.y, d.z, d.r, d.nx, d.ny, d.nz, d.k], b + i * 8); }); V.set([h.far[0], h.far[1], h.stop[0], h.stop[1], h.cam, h.camX, 0, 0], b + 48); tex.needsUpdate = true; };
// Carpma: X, Z dunya noktasi, nx, nz carpmanin iceri yonu, g carpma hizi (m/s), dar: direk gibi ince engel
export function hasarEkle(v, X, Z, nx, nz, g, dar, uzak) { if (TIPLER[v.tip].ozel) return 0;
  if (g < 1.4) return 0; let h = v.hs; if (!h) { let y = kim.indexOf(null); if (y < 0) { let en = -1; kim.forEach((k, i) => { const u = uzak ? uzak(k) : 0; if (u > en) { en = u; y = i; } }); hasarSil(kim[y]); } kim[y] = v; h = v.hs = { y: y + 1, d: [], far: [1, 1], stop: [1, 1], cam: 0, camX: 0, top: 0, n: 0 }; }
  const S = Math.sin(v.aci), C = Math.cos(v.aci), dx = X - v.x, dz = Z - v.z, o = TIPLER[v.tip], U = o.L / 2, lx = Math.max(-o.W, Math.min(o.W, dx * C - dz * S)), lz = Math.max(-U, Math.min(U, dx * S + dz * C)), ix = nx * C - nz * S, iz = nx * S + nz * C, ly = .52 + Math.random() * .16, k = Math.min(.34, (.012 + (g - 1.2) * .0165) * (dar ? 1.45 : 1)), r = Math.min(1.05, (dar ? .34 : .5) + g * (dar ? .022 : .034)); h.n++;
  let d = h.d.find(d => Math.hypot(d.x - lx, d.z - lz) < .5); if (!d && h.d.length >= 6) d = h.d.sort((a, b) => Math.hypot(a.x - lx, a.z - lz) - Math.hypot(b.x - lx, b.z - lz))[0];
  if (d) { d.k = Math.min(.42, d.k + k * .62); d.r = Math.min(1.15, Math.max(d.r, r) + .05); d.x += (lx - d.x) * .4; d.z += (lz - d.z) * .4; } else h.d.push({ x: lx, y: ly, z: lz, r, nx: ix, ny: -.12, nz: iz, k });
  if (Math.abs(lz) > U - .75 && k > .05) { const q = lz > 0 ? h.far : h.stop; if (lx > -.3 || g > 11) q[0] = 0; if (lx < .3 || g > 11) q[1] = 0; } if (g > 10 && lz > .2 || h.top > .75 && !h.cam) { h.cam = Math.min(1.4, h.cam + .35 + g * .03); h.camX = lx * .5; }
  h.top = Math.min(1.25, h.top + ((g - 1) / 19) ** 1.25 * (dar ? 1.15 : 1)); yaz(v); return h.top; }
export function hasarSil(v) { if (!v?.hs) return; kim[v.hs.y - 1] = null; V.fill(0, (v.hs.y - 1) * GEN * 4, v.hs.y * GEN * 4); tex.needsUpdate = true; v.hs = null; }
// Tamir sirasinda gocukler yavas yavas duzelir. f: kalan oran 1 > 0
export function hasarOran(v, f) { const h = v.hs; if (!h) return; h.ilk ||= h.d.map(d => d.k); h.d.forEach((d, i) => d.k = h.ilk[i] * f); if (f < .35) { h.far = [1, 1]; h.stop = [1, 1]; h.cam = 0; } yaz(v); }
export const hasarDuzey = v => v?.hs?.top || 0;
// Carpma aninda sacilan parcalar ve hasarli aractan cikan duman
export class Parcalar {
  constructor(kok) { this.n = 90; this.m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: .5 }), this.n); this.m.count = 0; this.m.frustumCulled = false; this.m.castShadow = true; kok.add(this.m); this.l = []; this.M = new THREE.Matrix4(); this.Q = new THREE.Quaternion(); this.E = new THREE.Euler(); this.C = new THREE.Color(); this.P = new THREE.Vector3(); this.S = new THREE.Vector3();
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); this.dt = new THREE.CanvasTexture(c); this.d = []; for (let i = 0; i < 26; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.dt, transparent: true, depthWrite: false, opacity: 0, color: '#55575a' })); s.visible = false; s.userData.aosuz = true; kok.add(s); this.d.push({ s, t: 9, v: new THREE.Vector3() }); } this.dz = 0; }
  sac(x, y, z, g, renk) { const n = Math.min(26, 3 + g * 1.7 | 0); for (let i = 0; i < n; i++) { if (this.l.length >= this.n) this.l.shift(); const a = Math.random() * 6.283, h = (.4 + Math.random()) * Math.min(5, .6 + g * .32), t = Math.random(); this.l.push({ p: [x, y + Math.random() * .3, z], v: [Math.cos(a) * h, 1 + Math.random() * 2.2, Math.sin(a) * h], r: [Math.random() * 6, Math.random() * 6], w: Math.random() * 14 - 7, s: t < .4 ? [.05, .012, .03] : t < .8 ? [.03, .006, .025] : [.13 + Math.random() * .12, .012, .06], c: t < .4 ? '#dfe7ea' : t < .6 ? '#c33a20' : t < .8 ? '#17181a' : renk || '#222', t: 0 }); } }
  duman(v, dt) { const top = v.hs?.top || 0; if (top < .55 || (this.dz -= dt) > 0) return; this.dz = .16 - Math.min(.1, (top - .55) * .15); const q = this.d.find(q => q.t > 2.4); if (!q) return; const o = TIPLER[v.tip], z = o.L / 2 - .75; q.t = 0; q.s.position.set(v.x + Math.sin(v.aci) * z + (Math.random() - .5) * .5, v.y + E(o.ust, z) + .06, v.z + Math.cos(v.aci) * z + (Math.random() - .5) * .5); q.v.set((Math.random() - .5) * .3 + .25, .75 + Math.random() * .4, (Math.random() - .5) * .3); q.k = top > 1 ? .75 : .42; q.s.material.color.set(top > 1 ? '#2c2d2f' : '#8d9092'); }
  adim(dt, yuk) { let i = 0; for (const q of [...this.l]) { q.t += dt; if (q.t > 26) { this.l.splice(this.l.indexOf(q), 1); continue; } if (!q.dur) { q.v[1] -= 9.81 * dt; for (let k = 0; k < 3; k++) q.p[k] += q.v[k] * dt; const y = yuk(q.p[0], q.p[2]) + .012; if (q.p[1] < y) { q.p[1] = y; q.v[1] *= -.28; q.v[0] *= .55; q.v[2] *= .55; q.w *= .4; if (Math.abs(q.v[1]) < .4) { q.dur = true; q.r[0] = 0; } } q.r[0] += q.w * dt; q.r[1] += q.w * .6 * dt; } this.E.set(q.r[0], q.r[1], 0); this.M.compose(this.P.set(...q.p), this.Q.setFromEuler(this.E), this.S.set(...q.s)); this.m.setMatrixAt(i, this.M); this.m.setColorAt(i++, this.C.set(q.c)); } this.m.count = i; if (i) { this.m.instanceMatrix.needsUpdate = true; this.m.instanceColor.needsUpdate = true; }
    for (const q of this.d) { if (q.t > 2.4) { q.s.visible = false; continue; } q.t += dt; const f = q.t / 2.4; q.s.visible = true; q.s.position.addScaledVector(q.v, dt); q.s.scale.setScalar(.35 + f * 1.7); q.s.material.opacity = q.k * Math.min(1, f * 6) * (1 - f); } }
}
