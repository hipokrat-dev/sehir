# Harita sonunu cevre yoluyla kapatir: disariya giden yollar halka yola baglanir, baglanamayanlar donus cebiyle biter (bir kez).  python3 araclar/dongu_yer.py
import json,math
from shapely.geometry import Polygon,LineString,Point,box
from shapely.ops import unary_union,substring
f='public/veri/harita.json';H=json.load(open(f));assert not H.get('dongu')
ESKI=box(-800,-820,330,260);SN=[-960,-960,470,400];R2=lambda v:round(v,2)
U=lambda l:unary_union([Polygon(q[0],q[1:]).buffer(0) for q in l]);B=unary_union([Polygon(b['g']).buffer(0) for b in H['bina']])
# Halka: yuvarlak koseli
halkaP=box(-925+95,-925+95,435-95,350-95).buffer(95,quad_segs=10);hk=LineString(halkaP.exterior.coords);print('halka',round(hk.length),'bina uzakligi',round(hk.distance(B),1))
ana={'secondary','tertiary','tertiary_link','secondary_link','residential'}
say={}
for m in H['merkez']:
    if m['t'] in ana:
        for n in m['n']: say[n]=say.get(n,0)+1
bag=[];cep=[];yid=900000000000
def don(p,q): L=math.hypot(p[0]-q[0],p[1]-q[1]) or 1;return ((p[0]-q[0])/L,(p[1]-q[1])/L)
ic=Polygon(hk.coords);cep_g=[]
yeniM=[]
for m in H['merkez']:
    l=LineString(m['g'])
    if ic.contains(l): yeniM.append(m);continue
    k=l.intersection(ic)
    if k.is_empty: continue
    if k.geom_type!='LineString': k=max([q for q in k.geoms if q.geom_type=='LineString'],key=lambda q:q.length,default=None)
    if k is None or k.length<4: continue
    kim={(p[0],p[1]):n for p,n in zip(m['g'],m['n'])};g=[];n=[]
    for i,c in enumerate(k.coords):
        if c in kim: g.append([c[0],c[1]]);n.append(kim[c])
        elif i in (0,len(k.coords)-1):
            yid+=1;g.append([R2(c[0]),R2(c[1])]);n.append(yid)
            if m['t']!='service': bag.append((g[-1],yid,m))
    m['g'],m['n']=g,n;yeniM.append(m)
print('merkez',len(H['merkez']),'->',len(yeniM));H['merkez']=yeniM
say={}
for m in H['merkez']:
    if m['t'] in ana:
        for n in m['n']: say[n]=say.get(n,0)+1
bagli={n for _,n,_ in bag}
for m in H['merkez']:
    if m['t'] not in ana: continue
    for uc in (0,-1):
        g=m['g'];p=g[uc]
        if ESKI.contains(Point(p)) or m['n'][uc] in bagli or say[m['n'][uc]]>1: continue
        u=don(g[uc],g[1] if uc==0 else g[-2]);e=LineString([p,(p[0]+u[0]*420,p[1]+u[1]*420)]);x=e.intersection(hk)
        if x.is_empty: cep.append((m,uc));continue
        q=min([x] if x.geom_type=='Point' else list(x.geoms),key=lambda q:e.project(q));k=LineString([p,(q.x,q.y)])
        dik=abs(sum(a*b for a,b in zip(u,don((q.x,q.y),hk.interpolate((hk.project(q)+3)%hk.length).coords[0]))))
        if k.length>(420 if m['t']!='residential' else 170) or k.buffer(m['en']/2+2).intersects(B) or dik>.86 or (m['t']=='residential' and any(k.crosses(LineString(o['g'])) for o in H['merkez'] if o is not m and o['t'] in ana)): cep.append((m,uc));continue
        yid+=1;yp=[R2(q.x),R2(q.y)]
        if uc==0: m['g']=[yp]+g;m['n']=[yid]+m['n']
        else: m['g']=g+[yp];m['n']=m['n']+[yid]
        bag.append((yp,yid,m))
print('halkaya baglanan',len(bag),'donus cebi',len(cep))
# Halkayi baglanti dugumleriyle yaz
nk=[(hk.project(Point(p)),R2(p[0]),R2(p[1]),n) for p,n,_ in bag]
for i,c in enumerate(list(hk.coords)[:-1]): nk.append((hk.project(Point(c)) if i else 0,R2(c[0]),R2(c[1]),910000000000+i))
uz=0
while uz<hk.length:
    q=hk.interpolate(uz)
    if all(abs(k[0]-uz)>25 for k in nk): nk.append((uz,R2(q.x),R2(q.y),920000000000+int(uz)))
    uz+=60
nk.sort();nk=[k for i,k in enumerate(nk) if not(i and k[3]>=910000000000 and k[0]-nk[i-1][0]<1.5)]
hal={'id':990000001,'t':'tertiary','ad':'Çevre Yolu','en':8.6,'tek':False,'g':[[k[1],k[2]] for k in nk]+[[nk[0][1],nk[0][2]]],'n':[k[3] for k in nk]+[nk[0][3]]};H['merkez'].append(hal);print('halka nokta',len(hal['g']))
# Yuzeyler
dis=box(*[SN[0],SN[1],SN[2],SN[3]]).difference(ESKI.buffer(-.6));Y=[]
for m in H['merkez']:
    l=LineString(m['g']).intersection(ic.buffer(.1))
    if not l.is_empty and not ESKI.contains(l): Y.append(l.buffer(m['en']/2))
for m,uc in cep:
    p=Point(m['g'][uc]);c=ic.contains(p)
    if c: Y.append(p.buffer(9.5))
    else: print('disarida kalan uc',m['id'],m['ad'],m['g'][uc])
Y=unary_union(Y).buffer(5).buffer(-5).intersection(dis).difference(B.buffer(.6))
eski=U(H['yol']);Y2=eski.union(Y).buffer(.05).buffer(-.05);S=U(H['su']);kal=U(H['kaldirim']);C=U(H['cim']);PA=U(H['park']);OT=U(H['otopark'])
kor=Y.buffer(2.3);kaln=kal.union(kor.difference(Y2)).difference(B).difference(OT).difference(Y2);kaln=kaln.intersection(ESKI.union(kor).union(kal))
su=[]
def halka_(r):
    o=[]
    for a,b in list(r.coords)[:-1]:
        q=[R2(a),R2(b)]
        if not o or math.hypot(q[0]-o[-1][0],q[1]-o[-1][1])>.03: o.append(q)
    return o
def E(g,al=1.0):
    c=[]
    for p in getattr(g.simplify(.05),'geoms',[g.simplify(.05)]):
        if p.geom_type!='Polygon' or p.area<al or p.buffer(-.15).is_empty: continue
        r=[halka_(p.exterior)]+[h for h in map(halka_,p.interiors) if len(h)>2 and Polygon(h).area>.4]
        q=Polygon(r[0],r[1:])
        if not q.is_valid: c+=[[halka_(k.exterior)]+[h for h in map(halka_,k.interiors) if len(h)>2] for k in getattr(q.buffer(0),'geoms',[q.buffer(0)]) if k.area>al]
        else: c.append(r)
    return c
Kd=Y.union(kor)
def kes(ad):
    y=[]
    for q in H[ad]:
        g=Polygon(q[0],q[1:]).buffer(0)
        y+=[q] if not g.intersects(Kd) else E(g.difference(Kd))
    print(ad,len(H[ad]),len(y));H[ad]=y
kop=S.intersection(Kd);print('su gecisi',[[round(v) for v in p.bounds] for p in getattr(kop,'geoms',[kop]) if p.area>20])
for ad in ('cim','park','su'): kes(ad)
H['yol']=E(Y2);H['kaldirim']=E(kaln)
# Dis kusaga agac: halka boyunca sira, arada kumeler
import random;random.seed(29);yas=Y2.buffer(4.2).union(B.buffer(4)).union(S.buffer(3)).union(U(H['otopark']));A=[]
def dik(x,z,ara):
    p=Point(x,z)
    if yas.contains(p) or any(abs(a[0]-x)<ara and abs(a[1]-z)<ara for a in A): return
    A.append([R2(x),R2(z)])
for o in (-9.5,9.5):
    l=hk.parallel_offset(abs(o),'left' if o<0 else 'right');l=max(getattr(l,'geoms',[l]),key=lambda q:q.length);s=0
    while s<l.length: q=l.interpolate(s);dik(q.x+random.uniform(-.8,.8),q.y+random.uniform(-.8,.8),5);s+=19+random.uniform(-3,4)
for _ in range(95):
    while True:
        x,z=random.uniform(SN[0]+6,SN[2]-6),random.uniform(SN[1]+6,SN[3]-6)
        if not ESKI.buffer(8).contains(Point(x,z)): break
    for _ in range(random.randint(1,3)): dik(x+random.gauss(0,7),z+random.gauss(0,7),4.5)
ek=len(H['agac'][0])-2;print('agac',len(H['agac']),'+',len(A),H['agac'][0]);H['agac']+= [a+H['agac'][i%300][2:] for i,a in enumerate(A)]
# Kopru korkulugu icin: suyun ustunden gecen yol kenarlari
H['menfez']=[]
for p in getattr(kop,'geoms',[kop]):
    if p.geom_type=='Polygon' and p.area>20:
        k=Kd.boundary.intersection(S.buffer(2))
        for l in getattr(k,'geoms',[k]):
            if l.geom_type=='LineString' and l.distance(p)<1 and l.length>3: H['menfez'].append([[R2(a),R2(b)] for a,b in l.simplify(.3).coords])
        break
H['sinir']=SN;H['dongu']=1;json.dump(H,open(f,'w'),separators=(',',':'),ensure_ascii=False);print('boyut',len(json.dumps(H,ensure_ascii=False)))
