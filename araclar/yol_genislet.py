# Dar sokaklari genisletir: asfalt, kaldirim, cim, yaya hatlari ve agaclar birlikte kayar. Yolun gectigi yer degismez (bir kez).  python3 araclar/yol_genislet.py
import json,math
from shapely.geometry import Polygon,LineString,Point,box
from shapely.ops import unary_union
f='public/veri/harita.json';H=json.load(open(f));assert not H.get('genis')
U=lambda l:unary_union([Polygon(q[0],q[1:]).buffer(0) for q in l]);SINIR=box(-800,-820,330,260);SITE=box(-354,-134,-181,29)
def yeni(m):
    t,e,k=m['t'],m['en'],m['tek'];o=LineString(m['g'])
    if t=='secondary' or o.intersection(SITE).length>.3*o.length: return e
    if k and t=='residential' and e>5: return e
    if k: return 5.4 if e<5.2 else e
    if t=='service': return 6.2
    return {3.4:6.8}.get(e,8.6)
Y=U(H['yol']);B=unary_union([Polygon(b['g']).buffer(0) for b in H['bina']]);S=U(H['su']);OT=U(H['otopark']);kal=U(H['kaldirim'])
deg=[(LineString(m['g']),m['en']/2,yeni(m)/2,m) for m in H['merkez']];deg=[d for d in deg if d[2]>d[1]+.05]
G=unary_union([d[0].buffer(d[2]) for d in deg]).difference(B.buffer(1.3)).difference(SITE)
Y2=Y.union(G);Y2=Y2.union(Y2.buffer(1.2).buffer(-1.2).intersection(G.difference(Y).buffer(1.2))).buffer(-.35).buffer(.35).union(Y).difference(B).intersection(SINIR)
dY=Y2.difference(Y);dY=unary_union([p for p in getattr(dY,'geoms',[dY]) if p.area>.4])
Y2=Y.union(dY).buffer(.02).buffer(-.02)
halka=dY.buffer(2.3).difference(Y2).intersection(kal.buffer(2.4)).difference(B).difference(S).difference(OT)
def halka_(r):
    o=[]
    for a,b in list(r.coords)[:-1]:
        q=[round(a,2),round(b,2)]
        if not o or math.hypot(q[0]-o[-1][0],q[1]-o[-1][1])>.03: o.append(q)
    while len(o)>2 and math.hypot(o[0][0]-o[-1][0],o[0][1]-o[-1][1])<=.03: o.pop()
    return o
def E(g,al=1.0):
    c=[];g=g.simplify(.05)
    for p in getattr(g,'geoms',[g]):
        if p.geom_type!='Polygon' or p.area<al or p.buffer(-.15).is_empty: continue
        r=[halka_(p.exterior)]+[h for h in map(halka_,p.interiors) if len(h)>2 and Polygon(h).area>.4]
        q=Polygon(r[0],r[1:])
        if not q.is_valid:
            q=q.buffer(0)
            c+=[[halka_(k.exterior)]+[h for h in map(halka_,k.interiors) if len(h)>2 and Polygon(h).area>.4] for k in getattr(q,'geoms',[q]) if k.area>al]
        else: c.append(r)
    return c
once=[H['cim'],H['park']]
for ad in('cim','park'):
    y=[];K=Y2.union(halka)
    for q in H[ad]:
        g=Polygon(q[0],q[1:]).buffer(0)
        y+= [q] if not g.intersects(dY.buffer(2.4)) else E(g.difference(K))
    print(ad,len(H[ad]),len(y));H[ad]=y
H['kaldirim']=E(kal.union(halka).difference(Y2));H['yol']=E(Y2)
def kay(p,pay):
    P=Point(p);en=None
    for o,h0,h1,m in deg:
        d=o.distance(P)
        if d<h0+3.6 and d>h0*.75 and (en is None or d-h0<en[0]): en=(d-h0,o,h0,h1,d)
    if not en: return p
    _,o,h0,h1,d=en;q=o.interpolate(o.project(P));k=max(d,min(d+h1-h0,h1+3.6),h1+pay)/(d or 1);n=[round(q.x+(p[0]-q.x)*k,2),round(q.y+(p[1]-q.y)*k,2)]
    return p if B.buffer(.4).contains(Point(n)) or Y2.contains(Point(n)) else n
n=0
for h in H['hat']:
    g=[kay(p,1) for p in h['g']];n+=sum(a!=b for a,b in zip(g,h['g']));h['g']=g
A=[kay(a[:2],.7)+a[2:] for a in H['agac']];print('hat nokta',n,'agac',sum(a!=b for a,b in zip(A,H['agac'])));H['agac']=A
for *_,h1,m in deg: m['en']=round(h1*2,2)
ic=lambda Z,L:sum(Z.contains(Point(a[:2])) for a in L);print('yoldaki agac',ic(Y,H['agac']),ic(Y2,H['agac']));H['genis']=1;print('asfalt',round(Y.area),'->',round(Y2.area),'yol',len(deg),'boyut',len(json.dumps(H)))
json.dump(H,open(f,'w'),separators=(',',':'),ensure_ascii=False)
