# Otopark ceplerinin icinden gecen kaldirim ve cim parcalarini keser (D.tip ile gorunen yuzey ayni olsun).  python3 araclar/otopark_kes.py
import json,re
from shapely.geometry import Polygon,MultiPolygon
from shapely.ops import unary_union
f='public/veri/harita.json';H=json.load(open(f));P=json.loads(re.search(r'const PARK = (\[.*?\]);',open('src/begum.js').read()).group(1).replace(' ',''))
rk=[]
for a,b in P:
    L=((b[0]-a[0])**2+(b[1]-a[1])**2)**.5;x=-(b[1]-a[1])/L*7.4;z=(b[0]-a[0])/L*7.4;rk.append(Polygon([(a[0]+x,a[1]+z),(b[0]+x,b[1]+z),(b[0]-x,b[1]-z),(a[0]-x,a[1]-z)]))
K=unary_union(rk+[Polygon(q[0],q[1:]).buffer(0) for q in H['otopark']]).buffer(.02)
for ad in ('kaldirim','cim'):
    y=[];n=0
    for q in H[ad]:
        g=Polygon(q[0],q[1:]).buffer(0)
        if not g.intersects(K): y.append(q);continue
        n+=1;d=g.difference(K);l=[d] if d.geom_type=='Polygon' else [p for p in getattr(d,'geoms',[]) if p.geom_type=='Polygon']
        for p in l:
            p=p.simplify(.02)
            if p.area<1.2 or p.buffer(-.25).is_empty: continue
            y.append([[[round(a,2),round(b,2)] for a,b in list(r.coords)[:-1]] for r in [p.exterior,*p.interiors]])
    print(ad,len(H[ad]),'->',len(y),'kesilen',n);H[ad]=y
json.dump(H,open(f,'w'),separators=(',',':'),ensure_ascii=False)
