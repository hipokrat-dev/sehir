import * as THREE from 'three';
export const SAAT = {
  aksam: { gece: 1, ust: '#142c62', orta: '#43659f', ufuk: '#e0a884', yer: '#2a2a30', gunYon: [-.86, .1, .3], gunRenk: '#ffb48a', gun: .55, gokGuc: .62, pozlama: 1.32, sis: '#7d8fb0', sisYog: .00085 },
  gunduz: { gece: 0, ust: '#4a7fc0', orta: '#8db8e0', ufuk: '#cfe0ee', yer: '#8d8a84', gunYon: [-.52, .62, .5], gunRenk: '#fff1dc', gun: 4.0, gokGuc: 1.15, pozlama: .74, sis: '#bcd0e4', sisYog: .0007 }
};
export function gokKur(sahne, ren, k) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color(k.ust) }, b: { value: new THREE.Color(k.orta) }, c: { value: new THREE.Color(k.ufuk) }, d: { value: new THREE.Color(k.yer) }, g: { value: new THREE.Vector3(...k.gunYon).normalize() }, w: { value: k.gece } },
    vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 v;uniform vec3 a,b,c,d,g;uniform float w;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){vec3 r=normalize(v);float y=r.y;float y2=dot(normalize(r.xz+1e-5),normalize(g.xz))*.5+.5;
    vec3 u=mix(c,b,mix(.55,1.,(1.-y2)*w+(1.-w)*.0));vec3 s=mix(u,b,smoothstep(0.,.22,y));s=mix(s,a,smoothstep(.12,.75,y));
    float bl=0.;vec2 q=r.xz/(y+.18)*1.6;for(int i=0;i<4;i++){bl+=n(q*pow(2.,float(i))*vec2(1.,2.4))/pow(2.,float(i)+1.);}s=mix(s,mix(vec3(1.),c*1.1,w),smoothstep(.56,.86,bl)*.32*smoothstep(.03,.25,y));
    float sd=max(dot(r,g),0.);s+=vec3(1.,.75,.5)*pow(sd,6.)*.18*w+vec3(1.,.95,.85)*(pow(sd,900.)*6.+pow(sd,24.)*.12)*(1.-w);
    s=mix(d,s,smoothstep(-.04,.0,y));gl_FragColor=vec4(s,1.);}` });
  const gok = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), m); gok.scale.setScalar(2400); gok.frustumCulled = false; gok.renderOrder = -1;
  const s2 = new THREE.Scene(); s2.add(gok); const pm = new THREE.PMREMGenerator(ren); sahne.environment = pm.fromScene(s2, 0, .1, 5000).texture; sahne.environmentIntensity = k.gokGuc; sahne.add(gok);
  sahne.fog = new THREE.FogExp2(k.sis, k.sisYog);
  const gun = new THREE.DirectionalLight(k.gunRenk, k.gun); const y = new THREE.Vector3(...k.gunYon).normalize(); gun.castShadow = true; gun.shadow.mapSize.set(4096, 4096); gun.shadow.bias = -.0004; gun.shadow.normalBias = .04; gun.shadow.radius = k.gece ? 7 : 2.2;
  Object.assign(gun.shadow.camera, { left: -75, right: 75, top: 75, bottom: -75, near: 1, far: 420 }); sahne.add(gun, gun.target);
  return { gun, takip(p) { gun.target.position.copy(p); gun.position.copy(p).addScaledVector(y, 210); gok.position.copy(p); } };
}
