// Oyuncunun beden bicimi: kilo ve kas, iskelet pozundan bagimsiz olarak dinlenme durusunda koseleri iter
const G = `uniform float bYag;uniform float bKas;
float bG(float a,float b){float q=a/b;return exp(-q*q);}
vec3 beden(vec3 p,vec3 n){float ax=abs(p.x),sx=sign(p.x);vec2 a=vec2(ax-.191,p.y-1.417);float t=dot(a,vec2(.685,-.728)),q=dot(a,vec2(.728,.685)),kol=smoothstep(.03,.1,t)*smoothstep(.14,.1,abs(q))*step(.95,p.y),gv=1.-kol,on=smoothstep(-.03,.09,p.z);vec3 d=vec3(0.);
float gb=bG(p.y-1.11,.2)*gv;d.x+=bYag*gb*.05*sx*smoothstep(.02,.15,ax);d.z+=bYag*gb*(on*.135*(1.-smoothstep(.07,.23,ax)*.75)-(1.-on)*.025);d.y-=bYag*gb*on*.018;
float gg=bG(p.y-1.33,.09)*gv;d.z+=bYag*gg*on*.03;d.x+=bYag*gg*.018*sx*smoothstep(.04,.16,ax);
float bc=smoothstep(.42,.66,p.y)*smoothstep(1.02,.9,p.y);vec2 r=vec2(ax-mix(.111,.154,clamp((.945-p.y)/.431,0.,1.)),p.z-.01);r/=max(length(r),.001);d.xz+=bYag*bc*.034*vec2(r.x*sx,r.y);d.xz+=bKas*bc*.018*vec2(r.x*sx,r.y);
d+=n*bYag*kol*smoothstep(.4,.2,t)*.02;d+=n*bYag*.012*(bG(p.y-1.6,.035)+bG(p.y-1.535,.035))*step(1.48,p.y);
float om=bG(length(vec2(ax-.2,p.y-1.4)),.075);d+=n*bKas*om*.03;d+=n*bKas*kol*(bG(t-.14,.08)*.028+bG(t-.3,.07)*.014);
float gs=bG(p.y-1.36,.06)*gv*on*smoothstep(.0,.05,ax)*(1.-smoothstep(.13,.2,ax));d.z+=bKas*gs*.04;d.x+=bKas*gv*bG(p.y-1.3,.09)*.03*sx*smoothstep(.07,.15,ax);d.x-=bKas*gv*bG(p.y-1.07,.07)*.008*sx*smoothstep(.05,.14,ax);return d;}
`;
export function bedenKur(g) { const U = { y: { value: 0 }, k: { value: 0 } }; g.traverse(o => { if (!o.isSkinnedMesh || !['ten', 'ust', 'alt'].includes(o.material.name)) return; const m = o.material, e = m.onBeforeCompile, c = m.customProgramCacheKey(); m.onBeforeCompile = (s, r) => { e?.call(m, s, r); s.uniforms.bYag = U.y; s.uniforms.bKas = U.k; s.vertexShader = G + s.vertexShader.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
{float bz=bG(position.y-1.11,.2)*smoothstep(-.03,.09,position.z)*(1.-smoothstep(.17,.24,abs(position.x)));objectNormal=normalize(objectNormal+vec3(0.,bYag*.135*bz*2.*(position.y-1.11)/.04,0.)*max(0.,objectNormal.z));}`).replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed+=beden(position,normal);'); }; m.customProgramCacheKey = () => c + 'beden'; m.needsUpdate = true; }); return U; }
