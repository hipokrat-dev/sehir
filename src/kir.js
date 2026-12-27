// Arac kiri ve kopugu. Her aracin genel bir kir duzeyi var; yikanan arac kucuk bir haritadan okur, su nereye degerse orasi temizlenir.
import * as THREE from 'three';
import { TIPLER, E } from './arac.js';
// Harita: NU sutun govdenin cevresi, sonra NF sutun on yuz, NF sutun arka yuz (x, y)
const NU = 44, NV = 28, NF = 18, TU = NU + 2 * NF, YUVA = 4, FX = 1.1, FY = .15, FH = 1.5, b = new Uint8Array(TU * NV * YUVA * 4), tex = new THREE.DataTexture(b, TU, NV * YUVA, THREE.RGBAFormat); tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true;
const KIR = { value: tex }, dolu = [];
// Boya ve kabin malzemelerine eklenen kod. kir.x genel duzey, kir.y yuva no (0: harita yok)
export function kirKod(s, yer) { s.uniforms.kirD = KIR; s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec2 kir;varying vec2 vKir;varying vec3 vKN;${yer ? 'varying vec3 vYer;' : ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvKir=kir;vKN=normal;${yer ? 'vYer=position;' : ''}`);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vKir;varying vec3 vKN;${yer ? 'varying vec3 vYer;' : ''}uniform sampler2D kirD;
float kH(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float kN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(kH(i),kH(i+vec3(1,0,0)),f.x),mix(kH(i+vec3(0,1,0)),kH(i+vec3(1,1,0)),f.x),f.y),mix(mix(kH(i+vec3(0,0,1)),kH(i+vec3(1,0,1)),f.x),mix(kH(i+vec3(0,1,1)),kH(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec2 kU(float x0,float n,float u,float v){return vec2((x0+clamp(u*n,.5,n-.5))/${TU}.,(floor(vKir.y+.1)-1.+clamp(v,.5/${NV}.,1.-.5/${NV}.))/${YUVA}.);}
vec3 kirAl(vec3 p){if(vKir.y<.5)return vec3(vKir.x,0.,0.);vec3 c=texture2D(kirD,kU(0.,${NU}.,(p.z+2.6)/5.2,atan(p.x,p.y-.55)/6.28319+.5)).rgb;float w=smoothstep(.42,.72,abs(normalize(vKN).z))*smoothstep(1.15,1.5,abs(p.z));if(w>0.)c=mix(c,texture2D(kirD,kU(p.z>0.?${NU}.:${NU + NF}.,${NF}.,(p.x+${FX})/${2 * FX},(p.y-${FY})/${FH})).rgb,w);return c;}
// Su boncugu: xyz egim (cismin uzayinda), w kalinlik
vec4 boncuk(vec3 p,float s,float az,float ks){vec3 q=p*s,i=floor(q),f=fract(q)-.5;float h=kH(i+ks);if(h>az)return vec4(0.);float r=.12+.27*kH(i+7.7+ks);vec3 d=f-(vec3(kH(i+1.3),kH(i+2.7),kH(i+4.1))-.5)*(.92-2.*r);float u=length(d)/r;return u<1.?vec4(d/r,1.-u*u):vec4(0.);}
// Yan yuzde suzulen ince su yolu: ucunda bir damla
vec4 suYol(float a,float y,vec3 T,float ks){float c=a*13.,i=floor(c),h=kH(vec3(i,ks,3.));if(h>.42)return vec4(0.);float us=.35+kH(vec3(i,ks,5.))*.62,al=us-.1-kH(vec3(i,ks,8.))*.42,e=fract(c)-.5-(sin(y*13.+h*40.)*.1+sin(y*31.+h*90.)*.04),k=(y-al)/(us-al),g=y<al?0.:mix(.1,.045,clamp(k*3.,0.,1.));if(y<al){float v=(al-y)*13.;g=.1*sqrt(max(0.,1.-v*v*60.));}if(k>1.||g<=0.||abs(e)>g)return vec4(0.);float m=e/g;return vec4(T*m,(1.-m*m)*(1.-smoothstep(.75,1.,k)));}`)
    .replace('#include <lights_physical_fragment>', `vec3 kK=kirAl(vYer);float kF=0.,kP=0.;if(kK.x+kK.y>.01){float n1=kN(vYer*vec3(3.1,4.,2.6)),n2=kN(vYer*vec3(17.,9.,15.)),n3=kN(vYer*vec3(46.,30.,46.)),al=1.-smoothstep(.25,1.35,vYer.y);
kF=clamp(kK.x*(.55+.75*al+.55*n1)*(.72+.5*n2)-.06,0.,.93);kP=smoothstep(.28,.62,kK.y*1.15+(n2-.5)*.45+(n3-.5)*.3-.05);
diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.17,.125,.08),vec3(.30,.24,.165),n1*.6+n3*.4),kF);roughnessFactor=mix(roughnessFactor,.95,kF);metalnessFactor*=1.-kF;
float kop=.78+.22*n3-.12*n1;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(kop*.96,kop*.985,kop),kP);roughnessFactor=mix(roughnessFactor,.55,kP);metalnessFactor*=1.-kP;}
if(vKir.y>.5)diffuseColor.a=max(diffuseColor.a,max(kP*.94,kF*.72));
// Durulamadan sonra: ince su filmi, saydam boncuklar ve suzulen su yollari. Renk vermezler, isigi kirarlar. Bez gecince silinir
if(kK.z>.012){vec3 kn=normalize(vKN),yx=dFdx(vYer),yy=dFdy(vYer);float pk=max(length(yx),length(yy)),n4=kN(vYer*6.),n5=kN(vYer*1.7+4.),is_=smoothstep(.08,.55,kK.z*1.15+(n4-.5)*.35),az=is_*(.2+.55*n5),dik=1.-smoothstep(.25,.6,abs(kn.y)),fl=smoothstep(.03,.4,kK.z)*(.75+.25*n4);
vec4 b1=boncuk(vYer,54.,az*1.05,0.),b2=boncuk(vYer+3.1,118.,az,5.),b3=dik>.02?suYol(abs(kn.x)>abs(kn.z)?vYer.z:vYer.x+7.,vYer.y,abs(kn.x)>abs(kn.z)?vec3(0.,0.,1.):vec3(1.,0.,0.),kn.x>0.?1.:kn.z>0.?2.:3.)*vec4(1.,1.,1.,dik*is_):vec4(0.);
b1.xyz*=1.-smoothstep(.006,.016,pk);b2.xyz*=1.-smoothstep(.003,.0085,pk);b1.w*=1.-smoothstep(.007,.02,pk);b2.w*=1.-smoothstep(.0035,.01,pk);vec4 bs=b3.w>.02?b3:b1.w>0.?b1:b2;float su_=smoothstep(0.,.35,bs.w);
vec3 dq=bs.xyz*su_;float kA=dot(yx,yx),kB=dot(yx,yy),kC=dot(yy,yy),kD=dot(dq,yx),kE=dot(dq,yy),dt_=kA*kC-kB*kB;if(su_>0.&&dt_>0.){vec3 dv=((kD*kC-kE*kB)*dFdx(-vViewPosition)+(kE*kA-kD*kB)*dFdy(-vViewPosition))/dt_;float l_=length(dv);normal=normalize(normal+dv*min(1.,1./max(l_,1e-4))*.85);
#ifdef USE_CLEARCOAT
clearcoatNormal=normal;
#endif
}
float ust=clamp(-bs.y*.9+.1,0.,1.),pr=smoothstep(.3,.08,length(bs.xz-vec2(-.18,.18))+abs(bs.y-.42))*step(.3,bs.w);diffuseColor.rgb*=1.-.2*fl;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*(.62+.75*ust)+vec3(.012,.015,.018),su_);diffuseColor.rgb+=vec3(.34,.38,.41)*pr*su_;diffuseColor.a=max(diffuseColor.a,su_*(.2+.5*pr));roughnessFactor=mix(mix(roughnessFactor,.14,fl*.75),.04,su_);}
#include <lights_physical_fragment>
#ifdef USE_CLEARCOAT
material.clearcoat*=(1.-kF)*(1.-kP*.8);
#endif`); }
// Kaporta uzerindeki noktalar: z boyunca, kesitte aci boyunca
const nk = {}; const noktalar = t => nk[t] ||= (() => { const o = TIPLER[t], l = []; for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const z = (i + .5) / NU * 5.2 - 2.6, zz = Math.max(-o.L / 2, Math.min(o.L / 2, z)), a = ((j + .5) / NV - .5) * 2 * Math.PI, S = Math.sin(a), C = Math.cos(a), kb = zz > o.kab[0][0] && zz < o.kab.at(-1)[0], T = Math.max(E(o.ust, zz), kb ? E(o.kab, zz) : 0); let u = 9; if (Math.abs(S) > 1e-4) u = Math.min(u, o.W / Math.abs(S)); if (C > 1e-4) u = Math.min(u, (T - .55) / C); if (C < -1e-4) u = Math.min(u, .35 / -C); l.push({ x: S * u, y: .55 + C * u, z: zz, w: Math.abs(z) > o.L / 2 + .06 || .55 + C * u < .24 ? 0 : 1 }); } for (const s of [1, -1]) for (let j = 0; j < NV; j++) for (let i = 0; i < NF; i++) { const x = (i + .5) / NF * 2 * FX - FX, y = FY + (j + .5) / NV * FH; let u = 0; while (u < 1.2 && tavanY(t, s * (o.L / 2 - u)) < y) u += .04; l.push({ x, y, z: s * (o.L / 2 - u), w: Math.abs(x) > o.W * .97 || y < .3 || u > .95 ? 0 : 1 }); } return l; })();
export const tavanY = (t, z) => { const o = TIPLER[t], kb = z > o.kab[0][0] && z < o.kab.at(-1)[0]; return Math.max(E(o.ust, Math.max(-o.L / 2, Math.min(o.L / 2, z))), kb ? E(o.kab, z) : 0); };
export class Yikama {
  constructor(v) { let y = 1; while (dolu.includes(y)) y++; this.yuva = y > YUVA ? 0 : y; if (this.yuva) dolu.push(y); this.v = v; this.n = noktalar(v.tip); const N = this.n.length; this.k = new Float32Array(N); this.p = new Float32Array(N); this.y = new Float32Array(N); this.i = new Float32Array(N); const k0 = this.k0 = Math.max(.02, v.kir || 0); for (let i = 0; i < N; i++) this.k[i] = k0; this.w = this.n.reduce((a, q) => a + q.w, 0); v.kyv = this.yuva; this.bit = false; this.yukle(); }
  // Yerel noktaya puskurt: kopuk ya da su
  puskurt(x, y, z, r, dt, kopuk) { const { n, k, p, y: Y } = this; let sk = 0, sg = 1e-6; for (let i = 0; i < n.length; i++) { const q = n[i], u = Math.hypot(q.x - x, q.y - y, (q.z - z) * .9); if (u > r) continue; const g = Math.min(1, (1 - u / r) * 1.6) * dt; if (q.w) { sk += g * Math.min(1, k[i] / this.k0); sg += g; } if (kopuk) { p[i] = Math.min(1, p[i] + g * 4.2); Y[i] = Math.max(Y[i], p[i]); } else { p[i] = Math.max(0, p[i] - g * 4.6); if (p[i] < .5) { if (Y[i] > .3) k[i] = Math.max(0, k[i] - g * 4); this.i[i] = Math.min(1, this.i[i] + g * 5); } } } return this.kirO = sk / sg * Math.min(1, this.k0 * 1.4); }
  // Ortalama kir, kopuk ve kopuklenmis alan orani
  olc() { let k = 0, p = 0, y = 0; for (let i = 0; i < this.n.length; i++) if (this.n[i].w) { k += Math.min(1, this.k[i] / this.k0); p += this.p[i]; y += this.Y(i); } return { kir: k / this.w, kopuk: p / this.w, alan: y / this.w }; }
  // Kopuk tamamlaninca gozden kacan ince aralar da kapanir
  kopukTam() { for (let i = 0; i < this.n.length; i++) { this.y[i] = 1; this.p[i] = Math.max(this.p[i], .85); } this.yukle(); }
  Y(i) { return this.y[i] > .42 ? 1 : this.y[i] / .42; }
  yukle() { if (!this.yuva) return; const o = (this.yuva - 1) * TU * NV * 4; for (let i = 0; i < this.n.length; i++) { const q = i < NU * NV ? (i / NU | 0) * TU + i % NU : (m => ((m / NF | 0) % NV) * TU + NU + (m >= NF * NV ? NF : 0) + m % NF)(i - NU * NV), e = o + q * 4; b[e] = this.k[i] * 255; b[e + 1] = this.p[i] * 255; b[e + 2] = this.i[i] * 255; } tex.needsUpdate = true; }
  // Kurulama: butun kaporta islak baslar; bezin degdigi yer kurur, ince nem kendiliginden ucar
  islat() { this.k.fill(0); this.p.fill(0); for (let i = 0; i < this.n.length; i++) this.i[i] = this.n[i].w ? 1 : 0; this.yukle(); }
  kurut(x, y, z, r, dt) { let s = 0; for (let i = 0; i < this.n.length; i++) { const q = this.n[i]; if (!(this.i[i] > .1)) continue; const u = Math.hypot(q.x - x, q.y - y, (q.z - z) * .9); if (u > r) continue; const g = Math.min(1, (1 - u / r) * 2) * dt * 7, e = this.i[i]; this.i[i] = Math.max(.1, e - g); s += e - this.i[i]; } return s; }
  uc(dt) { for (let i = 0; i < this.n.length; i++) if (this.i[i] > 0) this.i[i] = Math.max(0, this.i[i] - dt * (this.i[i] <= .16 ? .09 : .004)); }
  islak() { let s = 0, m = 0; for (let i = 0; i < this.n.length; i++) if (this.n[i].w && this.n[i].y > .5) { m++; s += Math.max(0, this.i[i] - .1) / .9; } return s / m; }
  bitir(kir = 0) { this.bit = true; this.v.kir = kir; this.v.kyv = 0; const i = dolu.indexOf(this.yuva); if (i >= 0) dolu.splice(i, 1); }
}
