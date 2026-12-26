# Oto tamircinin avlusunu haritaya isler (bir kez).  python3 araclar/tamir_yer.py
import json
from shapely.geometry import Polygon
from shapely.ops import unary_union
f='public/veri/harita.json';H=json.load(open(f));assert not H.get('tamir')
yol=unary_union([Polygon(q[0],q[1:]).buffer(0) for q in H['yol']])
A=unary_union([Polygon([(-73,41),(-46.5,41),(-46.5,63),(-73,63)]),Polygon([(-68,34),(-52,34.6),(-53,42),(-67,42)])]).difference(yol.buffer(-.05)).difference(unary_union([Polygon(q[0],q[1:]).buffer(0) for q in H['otopark']])).buffer(0);A=max(getattr(A,'geoms',[A]),key=lambda p:p.area)
print(A.area,A.bounds,[b['id'] for b in H['bina'] if Polygon(b['g']).intersects(A)])
for ad in ('kaldirim','cim','park'):
    y=[]
    for q in H[ad]:
        g=Polygon(q[0],q[1:]).buffer(0)
        if not g.intersects(A): y.append(q);continue
        d=g.difference(A.buffer(.01));l=[d] if d.geom_type=='Polygon' else [p for p in getattr(d,'geoms',[]) if p.geom_type=='Polygon']
        for p in l:
            p=p.simplify(.02)
            if p.area<1.2 or p.buffer(-.2).is_empty: continue
            y.append([[[round(a,2),round(b,2)] for a,b in list(r.coords)[:-1]] for r in [p.exterior,*p.interiors]])
    H[ad]=y
n=len(H['agac']);H['agac']=[a for a in H['agac'] if not (-75<a[0]<-44 and 39<a[1]<65)];print('agac',n,len(H['agac']))
H['otopark'].append([[[round(a,2),round(b,2)] for a,b in list(A.exterior.coords)[:-1]]]);H['tamir']=1
json.dump(H,open(f,'w'),separators=(',',':'),ensure_ascii=False)
