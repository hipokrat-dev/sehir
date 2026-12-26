# Oto yikamanin avlusunu haritaya isler: kaldirim ve cimi keser, otopark yuzeyi ekler (bir kez).  python3 araclar/yikama_yer.py
import json
from shapely.geometry import Polygon
from shapely.ops import unary_union
f='public/veri/harita.json';H=json.load(open(f));assert not H.get('yikama')
yol=unary_union([Polygon(q[0],q[1:]).buffer(0) for q in H['yol']])
av=Polygon([(-38,40.3),(-2,41.7),(-2,61.5),(-38,61.5)])
gir=Polygon([(-9.6,37),(-1.2,37.4),(-2.4,42.5),(-8.8,42.5)]);cik=Polygon([(-39.4,36),(-30.6,36.4),(-31.8,41.5),(-38,41.5)])
A=unary_union([av,gir,cik]).difference(yol.buffer(-.05)).buffer(0);A=max(getattr(A,'geoms',[A]),key=lambda p:p.area)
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
    print(ad,len(H[ad]),len(y));H[ad]=y
H['otopark'].append([[[round(a,2),round(b,2)] for a,b in list(A.exterior.coords)[:-1]]]);H['yikama']=1
json.dump(H,open(f,'w'),separators=(',',':'),ensure_ascii=False)
