// Arac kiri ve kopugu. Her aracin genel bir kir duzeyi var; yikanan arac kucuk bir haritadan okur, su nereye degerse orasi temizlenir.
import * as THREE from 'three';
import { TIPLER, E } from './arac.js';
const NU = 44, NV = 28, YUVA = 4, b = new Uint8Array(NU * NV * YUVA * 4), tex = new THREE.DataTexture(b, NU, NV * YUVA, THREE.RGBAFormat); tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true;
const KIR = { value: tex }, dolu = [];
// Boya ve kabin malzemelerine eklenen kod. kir.x genel duzey, kir.y yuva no (0: harita yok)
export function kirKod(s, yer) { s.uniforms.kirD = KIR; s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec2 kir;varying vec2 vKir;${yer ? 'varying vec3 vYer;' : ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvKir=kir;${yer ? 'vYer=position;' : ''}`);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vKir;${yer ? 'varying vec3 vYer;' : ''}uniform sampler2D kirD;
float kH(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float kN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(kH(i),kH(i+vec3(1,0,0)),f.x),mix(kH(i+vec3(0,1,0)),kH(i+vec3(1,1,0)),f.x),f.y),mix(mix(kH(i+vec3(0,0,1)),kH(i+vec3(1,0,1)),f.x),mix(kH(i+vec3(0,1,1)),kH(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 kirAl(vec3 p){if(vKir.y<.5)return vec3(vKir.x,0.,0.);float a=atan(p.x,p.y-.55)/6.28319+.5;vec2 u=vec2(clamp((p.z+2.6)/5.2,.012,.988),(floor(vKir.y+.1)-1.+clamp(a,.02,.98))/${YUVA}.);return texture2D(kirD,u).rgb;}
float damla(vec3 p,float s){vec3 q=p*s,i=floor(q),f=fract(q)-.5;float h=kH(i),r=.13+.24*kH(i+7.7);vec3 o=(vec3(kH(i+1.3),kH(i+2.7),kH(i+4.1))-.5)*.46;return step(.3,h)*smoothstep(r,r*.55,length(f-o));}`)
    .replace('#include <lights_physical_fragment>', `vec3 kK=kirAl(vYer);float kF=0.,kP=0.;if(kK.x+kK.y>.01){float n1=kN(vYer*vec3(3.1,4.,2.6)),n2=kN(vYer*vec3(17.,9.,15.)),n3=kN(vYer*vec3(46.,30.,46.)),al=1.-smoothstep(.25,1.35,vYer.y);
kF=clamp(kK.x*(.55+.75*al+.55*n1)*(.72+.5*n2)-.06,0.,.93);kP=smoothstep(.28,.62,kK.y*1.15+(n2-.5)*.45+(n3-.5)*.3-.05);
diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.17,.125,.08),vec3(.30,.24,.165),n1*.6+n3*.4),kF);roughnessFactor=mix(roughnessFactor,.95,kF);metalnessFactor*=1.-kF;
float kop=.78+.22*n3-.12*n1;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(kop*.96,kop*.985,kop),kP);roughnessFactor=mix(roughnessFactor,.55,kP);metalnessFactor*=1.-kP;}
// Durulamadan sonra: su filmi, damlalar ve yanlarda suzulen izler. Bez gecince silinir
if(kK.z>.012){float n4=kN(vYer*7.),is_=smoothstep(.06,.5,kK.z*1.2+(n4-.5)*.3),dk=clamp(max(damla(vYer*vec3(1.,.8,1.),46.),damla(vYer*vec3(1.,.7,1.)+3.1,25.))*is_,0.,1.),iz=smoothstep(.66,.74,kN(vec3((vYer.x+vYer.z)*31.,vYer.y*2.6,vYer.x*5.)))*is_*step(vYer.y,1.35)*.45,fl=smoothstep(.02,.3,kK.z)*(1.-dk);
diffuseColor.rgb*=1.-.22*fl;roughnessFactor=mix(roughnessFactor,.12,fl*.7);float s_=max(dk,iz);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.75,.82),s_*.62);diffuseColor.a=max(diffuseColor.a,s_*.75);roughnessFactor=mix(roughnessFactor,.05,s_);metalnessFactor*=1.-s_;}
#include <lights_physical_fragment>
#ifdef USE_CLEARCOAT
material.clearcoat*=(1.-kF)*(1.-kP*.8);
#endif`); }
// Kaporta uzerindeki noktalar: z boyunca, kesitte aci boyunca
const nk = {}; const noktalar = t => nk[t] ||= (() => { const o = TIPLER[t], l = []; for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const z = (i + .5) / NU * 5.2 - 2.6, zz = Math.max(-o.L / 2, Math.min(o.L / 2, z)), a = ((j + .5) / NV - .5) * 2 * Math.PI, S = Math.sin(a), C = Math.cos(a), kb = zz > o.kab[0][0] && zz < o.kab.at(-1)[0], T = Math.max(E(o.ust, zz), kb ? E(o.kab, zz) : 0); let u = 9; if (Math.abs(S) > 1e-4) u = Math.min(u, o.W / Math.abs(S)); if (C > 1e-4) u = Math.min(u, (T - .55) / C); if (C < -1e-4) u = Math.min(u, .35 / -C); l.push({ x: S * u, y: .55 + C * u, z: zz, w: Math.abs(z) > o.L / 2 + .06 || .55 + C * u < .24 ? 0 : 1 }); } return l; })();
export const tavanY = (t, z) => { const o = TIPLER[t], kb = z > o.kab[0][0] && z < o.kab.at(-1)[0]; return Math.max(E(o.ust, Math.max(-o.L / 2, Math.min(o.L / 2, z))), kb ? E(o.kab, z) : 0); };
export class Yikama {
  constructor(v) { let y = 1; while (dolu.includes(y)) y++; this.yuva = y > YUVA ? 0 : y; if (this.yuva) dolu.push(y); this.v = v; this.n = noktalar(v.tip); const N = this.n.length; this.k = new Float32Array(N); this.p = new Float32Array(N); this.y = new Float32Array(N); this.i = new Float32Array(N); const k0 = this.k0 = Math.max(.02, v.kir || 0); for (let i = 0; i < N; i++) this.k[i] = k0; this.w = this.n.reduce((a, q) => a + q.w, 0); v.kyv = this.yuva; this.bit = false; this.yukle(); }
  // Yerel noktaya puskurt: kopuk ya da su
  puskurt(x, y, z, r, dt, kopuk) { const { n, k, p, y: Y } = this; for (let i = 0; i < n.length; i++) { const q = n[i], u = Math.hypot(q.x - x, q.y - y, (q.z - z) * .9); if (u > r) continue; const g = Math.min(1, (1 - u / r) * 1.6) * dt; if (kopuk) { p[i] = Math.min(1, p[i] + g * 4.2); Y[i] = Math.max(Y[i], p[i]); } else { p[i] = Math.max(0, p[i] - g * 4.6); if (p[i] < .5) { if (Y[i] > .3) k[i] = Math.max(0, k[i] - g * 4); this.i[i] = Math.min(1, this.i[i] + g * 5); } } } }
  // Ortalama kir, kopuk ve kopuklenmis alan orani
  olc() { let k = 0, p = 0, y = 0; for (let i = 0; i < this.n.length; i++) if (this.n[i].w) { k += Math.min(1, this.k[i] / this.k0); p += this.p[i]; y += this.Y(i); } return { kir: k / this.w, kopuk: p / this.w, alan: y / this.w }; }
  // Kopuk tamamlaninca gozden kacan ince aralar da kapanir
  kopukTam() { for (let i = 0; i < this.n.length; i++) { this.y[i] = 1; this.p[i] = Math.max(this.p[i], .85); } this.yukle(); }
  Y(i) { return this.y[i] > .42 ? 1 : this.y[i] / .42; }
  yukle() { if (!this.yuva) return; const o = (this.yuva - 1) * NU * NV * 4; for (let i = 0; i < this.n.length; i++) { b[o + i * 4] = this.k[i] * 255; b[o + i * 4 + 1] = this.p[i] * 255; b[o + i * 4 + 2] = this.i[i] * 255; } tex.needsUpdate = true; }
  // Kurulama: butun kaporta islak baslar; bezin degdigi yer kurur, ince nem kendiliginden ucar
  islat() { this.k.fill(0); this.p.fill(0); for (let i = 0; i < this.n.length; i++) this.i[i] = this.n[i].w ? 1 : 0; this.yukle(); }
  kurut(x, y, z, r, dt) { let s = 0; for (let i = 0; i < this.n.length; i++) { const q = this.n[i]; if (!(this.i[i] > .1)) continue; const u = Math.hypot(q.x - x, q.y - y, (q.z - z) * .9); if (u > r) continue; const g = Math.min(1, (1 - u / r) * 2) * dt * 7, e = this.i[i]; this.i[i] = Math.max(.1, e - g); s += e - this.i[i]; } return s; }
  uc(dt) { for (let i = 0; i < this.n.length; i++) if (this.i[i] > 0) this.i[i] = Math.max(0, this.i[i] - dt * (this.i[i] <= .16 ? .09 : .004)); }
  islak() { let s = 0, m = 0; for (let i = 0; i < this.n.length; i++) if (this.n[i].w && this.n[i].y > .5) { m++; s += Math.max(0, this.i[i] - .1) / .9; } return s / m; }
  bitir(kir = 0) { this.bit = true; this.v.kir = kir; this.v.kyv = 0; const i = dolu.indexOf(this.yuva); if (i >= 0) dolu.splice(i, 1); }
}
