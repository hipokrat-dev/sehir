// Oyuncunun dolabi: kiyafetler renk ve desenle cizilir, marka yoktur
import * as THREE from 'three';
const C = h => new THREE.Color(h), u = h => ({ value: C(h) });
export const GIYIM = { gA: u('#0077a0'), gB: u('#292c33'), gF: u('#c2f338'), gW: u('#e7e7e7'), gP: u('#2b2f36'), gQ: u('#c2f338'), gS: u('#e7e7e7'), gT: { value: 0 }, gL: { value: 0 }, gK: { value: 0 } };
// kod, ad, aciklama, fiyat (0: dolapta hazir), ust tipi, pantolon tipi, uzun kol, renkler: ana, ikinci, vurgu, acik, pantolon, serit, ayakkabi
export const KIYAFET = [
  ['spor', 'Spor takım', 'Koşu ve halı saha için', 0, 0, 0, 0, '#0072a0', '#292c33', '#c2f338', '#e7e7e7', '#2b2f36', '#c2f338', '#e7e7e7'],
  ['tisort', 'Tişört ve kot', 'Rahat, günlük', 0, 1, 1, 0, '#d9d4c8', '#b9b3a4', '#3a3a3a', '#ffffff', '#2f4a6b', '#c98a3e', '#f2f0ea'],
  ['pijama', 'Pijama', 'Evde ve uyurken', 0, 6, 3, 1, '#7f9cc0', '#f1f3f6', '#4a6284', '#ffffff', '#7f9cc0', '#f1f3f6', '#8a6a52'],
  ['gomlek', 'Çizgili gömlek', 'Düzgün bir görünüm', 0, 2, 2, 1, '#e9eef4', '#5f86b0', '#c9ced6', '#ffffff', '#3b3f48', '#1a1c20', '#4a2f1e'],
  ['kareli', 'Kareli gömlek ve kot', 'Hafta sonu', 180, 3, 1, 1, '#a3322c', '#1d2026', '#e8dcc8', '#ffffff', '#24354f', '#c98a3e', '#7a4f2e'],
  ['kapson', 'Kapüşonlu', 'Serin havada', 220, 5, 0, 1, '#6d7278', '#4d5156', '#f0f0f0', '#ffffff', '#1f2226', '#6d7278', '#ffffff'],
  ['takim', 'Takım elbise', 'Davet ve düğün için', 520, 4, 2, 1, '#1f2a44', '#16203a', '#8c2230', '#ffffff', '#1f2a44', '#101318', '#15120f'],
  ['yaz', 'Yaz kombini', 'Canlı renkler', 140, 1, 2, 0, '#f0a83a', '#d98f22', '#ffffff', '#ffffff', '#d8ccb2', '#8a6a48', '#ffffff']];
export const kiyafet = kod => KIYAFET.find(k => k[0] === kod) || KIYAFET[0];
export const giy = kod => { const k = kiyafet(kod); GIYIM.gT.value = k[4]; GIYIM.gL.value = k[5]; GIYIM.gK.value = k[6]; ['gA', 'gB', 'gF', 'gW', 'gP', 'gQ', 'gS'].forEach((a, i) => GIYIM[a].value.set(k[7 + i])); return k; };
export const GU = 'uniform vec3 gA,gB,gF,gW,gP,gQ,gS;uniform float gT,gL,gK;\n';
// Ust: 0 spor, 1 tisort, 2 cizgili gomlek, 3 kareli, 4 ceket, 5 kapson, 6 pijama
export const UST = `float ug=atan(yp.x,yp.z)*.17;float kd=length(yp.xz-vec2(0.,.01));vec3 c=gA;bool onde=yp.z>0.;float govde=step(ax,.21);
if(gT<.5){float e=yp.y-(1.335+.42*max(0.,.2-ax)*step(0.,yp.z)+.3*max(0.,.2-ax)*step(yp.z,0.));float om=smoothstep(-.0015,.0015,e);float se=smoothstep(.0125,.0105,abs(e+.006));float yan=smoothstep(.78,.86,abs(n.x))*step(ax,.24)*step(yp.y,1.33);c=mix(gA,gB,max(om,yan));c=mix(c,gF,se);}
else if(gT<1.5){c=mix(gA,gB,smoothstep(.108,.104,kd)*step(1.44,yp.y));c*=.96+.04*smoothstep(.3,.7,fract(yp.y*9.+sin(yp.x*22.)*.3));}
else if(gT<2.5||gT>5.5){float s=gT>5.5?smoothstep(.44,.5,abs(fract(ug*34.)-.5)*2.-.12):smoothstep(.2,.12,abs(fract(ug*70.)-.5));c=mix(gA,gB,s*(gT>5.5?.9:.8));}
else if(gT<3.5){float a=step(.5,fract(ug*17.)),b=step(.5,fract(yp.y*14.));c=mix(gA,gB,(a+b)*.42);c=mix(c,gF,max(smoothstep(.06,.03,abs(fract(ug*17.)-.25)),smoothstep(.06,.03,abs(fract(yp.y*14.)-.25)))*.55);}
else if(gT<4.5){float v=(yp.y-1.13)*.33;float ic=onde?step(ax,v)*step(1.13,yp.y):0.;float yk=onde?step(ax,v+.034)*step(1.13,yp.y)*(1.-ic):0.;c=mix(gA,gB*.8,yk);c=mix(c,gW,ic);c=mix(c,gF,ic*step(ax,.017+.012*smoothstep(1.42,1.16,yp.y)));if(onde&&length(vec2(yp.x-.012,yp.y-1.09))<.009)c=vec3(.01);if(onde&&length(vec2(yp.x-.012,yp.y-1.01))<.009)c=vec3(.01);if(onde&&abs(yp.x-.105)<.032&&abs(yp.y-1.335)<.007)c=gW;}
else{c=gA;float cep=onde?step(ax,.13-.25*max(0.,yp.y-1.04))*step(yp.y,1.12)*step(.985,yp.y):0.;c=mix(c,gB,cep*.55);c=mix(c,gB,smoothstep(.115,.11,kd)*step(1.42,yp.y));if(onde&&abs(ax-.034)<.004&&yp.y>1.3&&yp.y<1.46)c=gF;c=mix(c,gB,step(yp.y,.985));}
if((gT>1.5&&gT<3.5||gT>5.5)&&onde){float pl=smoothstep(.02,.018,ax);c=mix(c,mix(gA,gW,.35),pl*.75);if(length(vec2(yp.x,fract(yp.y*11.)/11.-.045))<.0062)c=gF*.8;c=mix(c,mix(gA,gW,.5),smoothstep(.112,.108,kd)*step(1.445,yp.y));}`;
// Alt: 0 esofman, 1 kot, 2 kumas, 3 pijama
export const ALT = `float d=ax-.09;float yn2=smoothstep(.9,.94,abs(n.x))*step(0.,yp.x*n.x);vec3 c=gP;
if(gL<.5){c=mix(gP*1.15,gQ,yn2*step(.16,yp.y));c=mix(c,gP*.7,smoothstep(.15,.146,yp.y));}
else if(gL<1.5){float du=fract(sin(dot(floor(yp.xy*420.),vec2(12.9,78.2)))*43758.5);c=gP*(.86+.2*du);c=mix(c,gP*1.55,.35*smoothstep(.09,.0,abs(d))*smoothstep(.3,.55,yp.y)*smoothstep(.95,.7,yp.y)*step(0.,yp.z));c=mix(c,gQ,smoothstep(.0035,.002,abs(yp.z))*step(.05,yp.y)*.7*yn2);c=mix(c,vec3(.09,.045,.02),step(1.035,yp.y));if(yp.z>0.&&ax<.022&&yp.y>1.035&&yp.y<1.07)c=vec3(.6,.55,.4);}
else if(gL<2.5){c=mix(gP,gP*1.35,smoothstep(.004,.001,abs(d+.02))*step(0.,yp.z));c=mix(c,gQ,step(1.035,yp.y));if(yp.z>0.&&ax<.02&&yp.y>1.035)c=vec3(.55);}
else{float s=smoothstep(.44,.5,abs(fract(atan(yp.x-sign(yp.x)*.11,yp.z)*4.5)-.5)*2.-.12);c=mix(gP,gQ,s*.9);}`;
