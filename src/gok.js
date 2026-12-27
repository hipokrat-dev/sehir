import * as THREE from 'three';
import { gunUygula } from './ortak.js';
const A = { ust: '#142c62', orta: '#43659f', ufuk: '#e0a884', yer: '#2a2a30', gunRenk: '#ffb48a', sis: '#7d8fb0' }, G = { ust: '#4a7fc0', orta: '#8db8e0', ufuk: '#cfe0ee', yer: '#8d8a84', gunRenk: '#fff1dc', sis: '#bcd0e4' };
for (const o of [A, G]) for (const k in o) o[k] = new THREE.Color(o[k]);
const ALTIN = { ufuk: new THREE.Color('#ffb36b'), orta: new THREE.Color('#b9a9b4'), gunRenk: new THREE.Color('#ffa256'), sis: new THREE.Color('#d9b79c') }, GC = new THREE.Color('#0a1530');
const yum = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, kar = (a, b, t) => a + (b - a) * t;
// Saat 0-24: gokyuzu, gunes, sis ve isikli yuzeyler birlikte degisir
export function gokKur(sahne, ren) {
  const U = { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, c: { value: new THREE.Color() }, d: { value: new THREE.Color() }, g: { value: new THREE.Vector3(0, 1, 0) }, w: { value: 1 }, y: { value: 0 }, kp: { value: 0 }, sm: { value: 0 } };
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: U,
    vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 v;uniform vec3 a,b,c,d,g;uniform float w,y,kp,sm;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){vec3 r=normalize(v);float Y=r.y;float y2=dot(normalize(r.xz+1e-5),normalize(g.xz+1e-5))*.5+.5;
    vec3 u=mix(c,b,mix(.55,1.,(1.-y2)*w+(1.-w)*.0));vec3 s=mix(u,b,smoothstep(0.,.22,Y));s=mix(s,a,smoothstep(.12,.75,Y));
    float bl=0.;vec2 q=r.xz/(Y+.18)*1.6;for(int i=0;i<4;i++){bl+=n(q*pow(2.,float(i))*vec2(1.,2.4))/pow(2.,float(i)+1.);}s=mix(s,mix(vec3(1.),c*1.1,w)*(1.-.7*y),smoothstep(.56-.34*kp,.86-.3*kp,bl)*(.32+.5*kp)*smoothstep(.03,.25,Y));{float gk=dot(c,vec3(.3,.6,.1))*mix(.82,.7,w);vec3 bt=vec3(gk)*vec3(.95,.98,1.03)*(.62+.5*smoothstep(.2,.8,bl))*mix(1.,.86,smoothstep(0.,.9,Y));s=mix(s,bt,smoothstep(.35,1.,kp)*.97);s+=sm*vec3(.55,.6,.75)*smoothstep(.3,.8,bl);}
    float sd=max(dot(r,g),0.);s+=(vec3(1.,.75,.5)*pow(sd,6.)*.18*w*(1.-y)+vec3(1.,.95,.85)*(pow(sd,900.)*6.+pow(sd,24.)*.12)*(1.-w))*(1.-smoothstep(.45,.95,kp));
    if(y>.01&&Y>.05){vec2 t=r.xz/(Y+.4)*170.,i=floor(t);s+=(1.-kp)*y*step(.9965,h(i))*smoothstep(.45,.05,length(fract(t)-.5))*smoothstep(.05,.3,Y)*.9;}
    s=mix(d,s,smoothstep(-.04,.0,Y));gl_FragColor=vec4(s,1.);}` });
  const geo = new THREE.SphereGeometry(1, 48, 32), gok = new THREE.Mesh(geo, m), s2 = new THREE.Scene(), g2 = new THREE.Mesh(geo, m); for (const k of [gok, g2]) { k.scale.setScalar(2400); k.frustumCulled = false; k.renderOrder = -1; } s2.add(g2); sahne.add(gok);
  const pm = new THREE.PMREMGenerator(ren); let rt = null, son = null; sahne.fog = new THREE.FogExp2('#fff', .0008);
  const eks = new THREE.Matrix4(), sx = new THREE.Vector3(), sy = new THREE.Vector3(), pk = new THREE.Vector3(), SIF = new THREE.Vector3(), UST = new THREE.Vector3(0, 1, 0), gun = new THREE.DirectionalLight('#fff', 1), yon = new THREE.Vector3(); gun.castShadow = true; gun.shadow.mapSize.set(4096, 4096); gun.shadow.bias = -.0004; gun.shadow.normalBias = .075;
  Object.assign(gun.shadow.camera, { left: -75, right: 75, top: 75, bottom: -75, near: 1, far: 420 }); sahne.add(gun, gun.target);
  const D = { ort(k, sm) { U.kp.value = k; U.sm.value = sm; if (Math.abs(k - (D.kpS ?? 0)) > .07) { D.kpS = k; son = null; } }, gun, gok, n: 1, derin: 0, pozlama: 1,
    // Yukaridan bakarken golge alani genisler
    alan(k) { const c = gun.shadow.camera, r = 75 * k; if (Math.abs(c.right - r) < 6) return; c.left = c.bottom = -r; c.right = c.top = r; c.far = 420 + 260 * (k - 1); c.updateProjectionMatrix(); this.k = k; },
    takip(p, kilit) { if (kilit) { // Golge haritasi piksel piksel kayar, kenarlar kaynamaz
      const t = gun.shadow.camera.right * 2 / gun.shadow.mapSize.x; eks.lookAt(yon, SIF, UST); sx.setFromMatrixColumn(eks, 0); sy.setFromMatrixColumn(eks, 1); const a = p.dot(sx), b = p.dot(sy); p = pk.copy(p).addScaledVector(sx, Math.round(a / t) * t - a).addScaledVector(sy, Math.round(b / t) * t - b); } gun.target.position.copy(p); gun.position.copy(p).addScaledVector(yon, 210 * (1 + ((this.k || 1) - 1) * .6)); gok.position.copy(p); },
    saat(h, zorla) { h = (h % 24 + 24) % 24; const n = D.n = h > 12 ? yum(18.9, 20, h) : 1 - yum(5.6, 6.8, h), alt = h > 12 ? yum(16.6, 18.6, h) * (1 - yum(19.2, 20, h)) : yum(5.7, 6.4, h) * (1 - yum(7, 8.6, h)), derin = D.derin = h > 12 ? yum(20.4, 22.5, h) : 1 - yum(4, 5.6, h);
      const aci = Math.PI * Math.max(0, Math.min(1, ((h < 1 ? h + 24 : h) - 6) / 14)); yon.set(Math.cos(aci), Math.max(.1, Math.sin(aci) * .95), .42).normalize(); U.g.value.copy(yon);
      for (const [u, k] of [['a', 'ust'], ['b', 'orta'], ['c', 'ufuk'], ['d', 'yer']]) { const r = U[u].value.lerpColors(G[k], A[k], n); if (ALTIN[k]) r.lerp(ALTIN[k], alt * (k === 'orta' ? .55 : .9)); r.lerp(GC, derin * (k === 'yer' ? .3 : .62)); } U.w.value = Math.max(n, alt * .5); U.y.value = derin;
      gun.color.lerpColors(G.gunRenk, A.gunRenk, n).lerp(ALTIN.gunRenk, alt * .85); gun.intensity = kar(kar(4, 3.1, alt), .55, n) * (1 - derin * .72); gun.shadow.radius = kar(2.2, 7, n);
      sahne.fog.color.lerpColors(G.sis, A.sis, n).lerp(ALTIN.sis, alt * .6).lerp(GC, derin * .6); sahne.fog.density = kar(.0007, .00085, n); D.pozlama = kar(kar(.74, 1.18, alt), 1.32, n); D.guc = kar(kar(1.15, 1.3, alt), .62, n) + derin * .45;
      if (zorla || son === null || Math.abs(h - son) > .12) { const es = [U.a, U.b].map(u => u.value.clone()); for (const u of [U.a, U.b]) { const c = u.value, l = c.r * .25 + c.g * .65 + c.b * .1; c.lerp(new THREE.Color(l * 1.04, l, l * .97), (1 - n) * (.5 + alt * .3)); } const y = pm.fromScene(s2, 0, .1, 5000); U.a.value.copy(es[0]); U.b.value.copy(es[1]); sahne.environment = y.texture; rt?.dispose(); rt = y; son = h; gunUygula(n); } }
  }; return D;
}
