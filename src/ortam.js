// Hava yuzeyleri: butun standart malzemelere islaklik, su birikintisi ve kar eklenir. Malzeme kurulmadan once yuklenmeli
import * as THREE from 'three';
export const HAVA = { uHv: { value: new THREE.Vector4(0, 0, 0, 0) } };
// Parlama onlemi: yansima yumusakca sikistirilir (beyaz leke ve kivilcim olmaz), uzak kabartma puruzluluge katilir, lamba dibindeki asiri aydinlik kisilir
{ const C = THREE.ShaderChunk, de = (k, a, b) => { if (!C[k].includes(a)) console.warn('golgeleyici degismis', k); C[k] = C[k].replace(a, b); };
  de('lights_physical_pars_fragment', 'reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );', 'vec3 prS=irradiance*BRDF_GGX(directLight.direction,geometryViewDir,geometryNormal,material);reflectedLight.directSpecular+=prS/(1.+max(prS.r,max(prS.g,prS.b))*1.15);');
  de('lights_physical_pars_fragment', 'clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );', 'vec3 prC=ccIrradiance*BRDF_GGX_Clearcoat(directLight.direction,geometryViewDir,geometryClearcoatNormal,material);clearcoatSpecularDirect+=prC/(1.+max(prC.r,max(prC.g,prC.b))*1.15);');
  de('lights_physical_fragment', 'float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );', 'vec3 dxn=max(abs(dFdx(normal)),abs(dFdy(normal)));float geometryRoughness=max(max(dxy.x,dxy.y),dxy.z);geometryRoughness=max(geometryRoughness,min(.45,max(max(dxn.x,dxn.y),dxn.z)*.8));');
  de('lights_pars_begin', 'float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );', 'float distanceFalloff=1.0/(pow(lightDistance,decayExponent)+0.9);'); }
const KOD = `
#ifndef USE_SKINNING
if(uHv.x+uHv.y>.004){vec3 hw=cameraPosition-vViewPosition*mat3(viewMatrix);if(hw.x<2500.){float hy=(normal*mat3(viewMatrix)).y;float n1=hvN(hw.xz*.33),n2=hvN(hw.xz*1.9+7.);
float hs=uHv.x*smoothstep(.15,.7,hy),ys=step(diffuseColor.g,max(diffuseColor.r,diffuseColor.b)*1.12),bk=smoothstep(.56,.66,n1*.72+n2*.28)*smoothstep(.97,.995,hy)*ys*smoothstep(.35,1.,uHv.x)*(1.-smoothstep(30.,90.,length(vViewPosition)));
diffuseColor.rgb*=mix(1.,.62,hs*(.6+.4*ys));roughnessFactor=mix(roughnessFactor,roughnessFactor*.5,hs);
if(bk>.01){vec2 rp=vec2(hvN(hw.xz*9.+uHv.z*3.),hvN(hw.zx*9.-uHv.z*3.))-.5;vec3 su=normalize(vec3(rp.x*.09,1.,rp.y*.09));normal=normalize(mix(normal,(viewMatrix*vec4(su,0.)).xyz,bk*.92));roughnessFactor=mix(roughnessFactor,.05,bk);diffuseColor.rgb*=1.-.45*bk;}
if(uHv.y>.004){float e=1.-uHv.y*1.2,kr=smoothstep(e-.12,e+.22,n1*.55+n2*.45)*smoothstep(.42,.8,hy);kr*=hw.y<.1?.62:1.;kr=min(kr,.96);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.84,.9)*(.93+.07*n2)*(1.-.5*uHv.w),kr);roughnessFactor=mix(roughnessFactor,.82,kr);metalnessFactor*=1.-kr;}}}
#endif
`;
const BAS = 'uniform vec4 uHv;float hvH(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float hvN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hvH(i),hvH(i+vec2(1,0)),f.x),mix(hvH(i+vec2(0,1)),hvH(i+vec2(1,1)),f.x),f.y);}\n';
const ekle = s => { if (s.fragmentShader.includes('uHv')) return; s.uniforms.uHv = HAVA.uHv; s.fragmentShader = BAS + s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>' + KOD); }, YAL = function (s) { ekle(s); };
Object.defineProperty(THREE.MeshStandardMaterial.prototype, 'onBeforeCompile', { configurable: true, get() { return this._obc || YAL; }, set(f) { const m = this, w = function (s, r) { f.call(m, s, r); ekle(s); }; w.toString = () => f.toString() + '|hava'; this._obc = w; } });
