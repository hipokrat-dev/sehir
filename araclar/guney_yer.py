# Guneydeki bos arsalara sanayi sitesi, AVM ve benzinligi haritaya isler (bir kez).  python3 araclar/guney_yer.py
# Kucuk Sanayi gercekte haritanin iki uc km dogusundadir; oyunda arabayla gidilebilsin diye cevre yolunun icine alindi
import json,math
from shapely.geometry import Polygon,LineString,Point,box
from shapely.ops import unary_union
f='public/veri/harita.json';H=json.load(open(f));assert not H.get('guney')
R=lambda v:round(v,2);oku=lambda l:[Polygon(q[0],q[1:]).buffer(0) for q in l];U=lambda l:unary_union(l)
yaz=lambda p:[[[R(a),R(b)] for a,b in list(r.coords)[:-1]] for r in [p.exterior,*p.interiors]]
def parcala(g,en=1.2): return [p.simplify(.02) for p in (getattr(g,'geoms',[g]) if not g.is_empty else []) if p.geom_type=='Polygon' and p.area>en and not p.buffer(-.15).is_empty]
# Cevre yolu ve bulvara dugum ekle
def dugum(ad,x,z,nid,tid=None):
    en=None
    for m in H['merkez']:
        if m['ad']!=ad or tid and m['id']!=tid: continue
        for i in range(1,len(m['g'])):
            s=LineString([m['g'][i-1],m['g'][i]]);d=s.distance(Point(x,z))
            if en is None or d<en[0]: q=s.interpolate(s.project(Point(x,z)));en=(d,m,i,[R(q.x),R(q.y)])
    d,m,i,q=en;print(ad,'dugum',q,'uzaklik',round(d,2));m['g'].insert(i,q);m['n'].insert(i,nid);return q
N=930000000000;yol=[];mer=[]
def yolek(ad,g,n,en,t='residential'): mer.append({'id':990000100+len(mer),'t':t,'ad':ad,'en':en,'tek':False,'g':[[R(a),R(b)] for a,b in g],'n':n});yol.append(LineString(g).buffer(en/2,cap_style=2,join_style=1))
a=dugum('Çevre Yolu',-150,350,N+1);b=dugum('Çevre Yolu',-24,350,N+2);c=dugum('Çevre Yolu',84,350,N+3);e=dugum('Çevre Yolu',198,350,N+4)
yolek('Sanayi Caddesi',[a,(-150,300)],[N+1,N+11],8.6);yolek('Sanayi Caddesi',[(-150,300),(-87,300),(-24,300)],[N+11,N+12,N+13],8.6);yolek('Sanayi Caddesi',[(-24,300),b],[N+13,N+2],8.6)
yolek('AVM Yolu',[c,(84,318)],[N+3,N+21],7.6);yolek('AVM Yolu',[(84,318),(140,318),(198,318)],[N+21,N+22,N+23],7.6);yolek('AVM Yolu',[(198,318),e],[N+23,N+4],7.6)
yol+= [Point(x,z).buffer(5.2) for x,z in [(-150,300),(-24,300),(84,318),(198,318)]]
# Agiz genislikleri
yol+= [Polygon([(q[0]-7.5,q[1]-4),(q[0]+7.5,q[1]-4),(q[0]+4,q[1]-9),(q[0]-4,q[1]-9)]) for q in (a,b,c,e)]
# Benzinlik giris ve cikisi: bulvarin dogu kolundan
blv=[m for m in H['merkez'] if m['id']==233456741][0];bl=LineString(blv['g']);bx=lambda z:bl.intersection(LineString([(0,z),(120,z)])).x
print('bulvar x',[(z,round(bx(z),1)) for z in (262,268,283,298,304)])
gir=Polygon([(bx(303),303),(66,297),(66,290),(bx(294),294)]);cik=Polygon([(66,276),(bx(270),272),(bx(261),262),(66,269)]);yol+=[gir,cik]
Y0=U(oku(H['yol']));Yy=U(yol);Y=U([Y0,Yy]).buffer(0)
OT=U([box(-163,271.5,-11,296),box(-139,304,-35,327.5),box(60,262,97,304),box(66,321.5,206,339),box(98,254,100.5,256)]).difference(Y.buffer(-.01)).buffer(0)
KL=U([box(100,254,212,314.6),box(-163,268.5,-11,271.5)]).difference(U([Y,OT])).buffer(0)
YENI=U([Yy,OT,KL]).difference(Y0.buffer(-.01))
for ad in ('kaldirim','cim','park'):
    y=[]
    for q in oku(H[ad]):
        if not q.intersects(YENI): y.append(yaz(q)) if q.geom_type=='Polygon' else y.extend(yaz(p) for p in q.geoms);continue
        y+=[yaz(p) for p in parcala(q.difference(YENI.buffer(.01)))]
    H[ad]=y
H['yol']=[yaz(p) for p in parcala(Y,3)];H['otopark']+=[yaz(p) for p in parcala(OT,2)];H['kaldirim']+=[yaz(p) for p in parcala(KL,2)];H['merkez']+=mer
# Yaya hatlari
H['hat']+=[{'g':[[-159,291],[-120,291],[-87,291],[-50,291],[-15,291]],'n':[N+31,N+32,N+33,N+34,N+35]},{'g':[[103,311.5],[140,311.5],[170,311.5],[208,311.5]],'n':[N+41,N+42,N+43,N+44]}]
A=YENI.buffer(2.5);n=len(H['agac']);H['agac']=[q for q in H['agac'] if not A.contains(Point(q[0],q[1]))]
print('agac',n,len(H['agac']),'bina',[b['id'] for b in H['bina'] if Polygon(b['g']).buffer(0).intersects(YENI)]);H['guney']=1
json.dump(H,open(f,'w'),separators=(',',':'),ensure_ascii=False)
