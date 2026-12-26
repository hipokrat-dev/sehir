# Hali saha tesisi: kafes, kaleler, projektorler, kulup binasi, oturma takimlari ve top. Blender (bpy) ile modellenir, GLB olur.
# Yerel eksen (oyun): x en, y yukari, z boy. Blender'da z yukari oldugundan nokta (x,y,z)->(x,-z,y).
import bpy,bmesh,math,sys,random
from mathutils import Vector,Matrix
random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True)
EN,BOY=29.09,49.31;HX,HZ=EN/2,BOY/2
def M(ad,renk,p=.6,m=0.):
    a=bpy.data.materials.new(ad);a.use_nodes=True;b=a.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*[((c/255)/12.92 if c/255<=.04045 else ((c/255+.055)/1.055)**2.4) for c in renk],1);b.inputs['Roughness'].default_value=p;b.inputs['Metallic'].default_value=m;return a
MT={k:M(k,*v) for k,v in dict(celik=((29,62,48),.45,.35),tel=((38,70,54),.6),beton=((176,172,163),.92),hali=((140,48,36),.95),direk=((243,243,240),.35),ag=((235,235,232),.8),siding=((226,221,208),.7),kiremit=((92,66,53),.9),koyu=((58,45,40),.6),cam=((52,68,78),.08,.4),demir=((38,40,42),.5,.5),ahsap=((122,74,48),.7),pvc=((240,240,237),.4),led=((250,248,240),.3),kasa=((52,55,58),.5,.4),kirmizi=((196,44,38),.45),yesil=((120,176,58),.45),turuncu=((224,104,40),.45),kapi=((236,234,228),.45),reklam=((255,255,255),.6),oluk=((86,58,44),.5),tas=((150,146,138),.9)).items()}
G={}
def ekle(mal,bm,grup):
    G.setdefault((grup,mal),[]).append(bm)
def P(x,y,z): return Vector((x,-z,y))
def kutu(mal,x,y,z,w,h,d,ac=0,eg=None,grup='tesis',pah=0):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=(w,d,h),verts=bm.verts)
    if pah: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=pah,segments=2,affect='EDGES',profile=.5)
    R=Matrix.Rotation(ac,4,'Z')@(Matrix.Rotation(eg[1],4,eg[0]) if eg else Matrix());bm.transform(Matrix.Translation(P(x,y,z))@R);ekle(mal,bm,grup)
def boru(mal,a,b,r,n=8,grup='tesis',kapak=True):
    a,b=P(*a),P(*b);d=b-a;bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=kapak,segments=n,radius1=r,radius2=r,depth=d.length);bm.transform(Matrix.Translation((a+b)/2)@d.to_track_quat('Z','Y').to_matrix().to_4x4());ekle(mal,bm,grup)
def egri(mal,pts,r,n=8,grup='tesis'):
    for i in range(len(pts)-1): boru(mal,pts[i],pts[i+1],r,n,grup)
    for p in pts[1:-1]:
        bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=n,v_segments=6,radius=r*1.01);bm.transform(Matrix.Translation(P(*p)));ekle(mal,bm,grup)
def yuzey(mal,pts,grup='tesis'):
    bm=bmesh.new();bm.faces.new([bm.verts.new(P(*p)) for p in pts]);ekle(mal,bm,grup)
# --- Kafes: 6 m, 3.1 m arayla direk, ustte iceri kivrik kisa kol; alt beton duvar ve kirmizi hali serit
H=6.0;KAP=(-HX,20.6)   # bati tarafinda guney kapisi
def kenar(ax,az,bx,bz,ic):
    L=math.hypot(bx-ax,bz-az);n=round(L/3.08);ux,uz=(bx-ax)/L,(bz-az)/L;ac=math.atan2(-uz,ux)
    kap=[]
    if ic==(1,0): kap=[(KAP[1]-az)/uz-.75,(KAP[1]-az)/uz+.75];kap.sort()
    dir_=[i*L/n for i in range(n+1)]
    if kap: dir_=[d for d in dir_ if not kap[0]-.5<d<kap[1]+.5]+kap;dir_.sort()
    for d in dir_:
        x,z=ax+ux*d,az+uz*d;boru('celik',(x,-.02,z),(x,H-.02,z),.045,10);kutu('celik',x,.31,z,.17,.014,.17,ac);boru('celik',(x,H-.05,z),(x-ic[0]*.42,H+.36,z-ic[1]*.42),.024,8);boru('celik',(x,H-.5,z),(x-ic[0]*.25,H+.18,z-ic[1]*.25),.014,6)
    for y in (.36,2.1,4.05,H):
        par=[(0,L)] if not kap or y>2.3 else [(0,kap[0]),(kap[1],L)]
        for p,q in par: boru('celik',(ax+ux*p,y,az+uz*p),(ax+ux*q,y,az+uz*q),.028 if y<H else .036,8)
    boru('celik',(ax-ic[0]*.42,H+.36,az-ic[1]*.42),(bx-ic[0]*.42,H+.36,bz-ic[1]*.42),.018,6)
    for p,q in ([(0,L)] if not kap else [(0,kap[0]),(kap[1],L)]):
        m=(p+q)/2;x,z=ax+ux*m,az+uz*m;kutu('beton',x-ic[0]*.06,.1,z-ic[1]*.06,q-p+.12,.42,.22,ac,pah=.012);kutu('hali',x+ic[0]*.13,.205,z+ic[1]*.13,q-p,.21,.16,ac,pah=.02)
        yuzey('tel',[(ax+ux*p,.3,az+uz*p),(ax+ux*q,.3,az+uz*q),(ax+ux*q,2.1,az+uz*q),(ax+ux*p,2.1,az+uz*p)],'tel')
    yuzey('tel',[(ax,2.1,az),(bx,2.1,bz),(bx,H,bz),(ax,H,az)],'tel');yuzey('tel',[(ax,H,az),(bx,H,bz),(bx-ic[0]*.42,H+.36,bz-ic[1]*.42),(ax-ic[0]*.42,H+.36,az-ic[1]*.42)],'tel')
kenar(-HX,-HZ,-HX,HZ,(1,0));kenar(HX,-HZ,HX,HZ,(-1,0));kenar(-HX,-HZ,HX,-HZ,(0,1));kenar(-HX,HZ,HX,HZ,(0,-1))
# Kapi: acik duran tel kanat, basamak
x,z=KAP;kutu('beton',x-.05,.05,z,.5,.18,1.5);kutu('beton',x-.5,-.0,z,.45,.1,1.5)
def kanat(x0,z0,ac,w=1.42,h=1.72,y0=.3):
    c,s=math.cos(ac),math.sin(ac);Q=lambda u,y:(x0+c*u,y,z0+s*u);egri('celik',[Q(0,y0),Q(w,y0),Q(w,y0+h),Q(0,y0+h),Q(0,y0)],.02);boru('celik',Q(0,y0+h/2),Q(w,y0+h/2),.014);yuzey('tel',[Q(0,y0),Q(w,y0),Q(w,y0+h),Q(0,y0+h)],'tel');boru('demir',Q(w-.06,y0+.95),(Q(w-.06,0)[0]-.07*s,y0+.95,Q(w-.06,0)[2]+.07*c),.012)
kanat(x-.03,z+.74,math.pi*.93)
# --- Projektor direkleri: uzun kenarlarda ucer; kafes ustunde ikili/uclu LED, bakim merdiveni
ISIK=[]
for q in (-1,1):
    for zz in (-17.2,0.,17.2):
        X=q*(HX+.14);boru('celik',(X,0,zz),(X,7.5,zz),.07,12);boru('celik',(X+q*.34,0,zz),(X+q*.34,7.1,zz),.035,8)
        for k in range(23): boru('celik',(X,.35+k*.3,zz),(X+q*.34,.35+k*.3,zz),.012,5)
        boru('celik',(X,7.3,zz-1.15),(X,7.3,zz+1.15),.035,8);boru('celik',(X,6.6,zz),(X,7.3,zz-.8),.018,6);boru('celik',(X,6.6,zz),(X,7.3,zz+.8),.018,6)
        for dz in (-.85,0,.85):
            eg=('Y',q*.72);kutu('kasa',X-q*.08,7.56,zz+dz,.5,.09,.62,eg=eg,pah=.015)
            for f in range(6): kutu('kasa',X-q*.08+q*.0,7.62,zz+dz-.25+f*.1,.4,.07,.012,eg=eg)
            kutu('led',X-q*.115,7.52,zz+dz,.42,.012,.54,eg=eg);boru('demir',(X,7.3,zz+dz-.3),(X-q*.05,7.55,zz+dz-.33),.012,5);boru('demir',(X,7.3,zz+dz+.3),(X-q*.05,7.55,zz+dz+.33),.012,5)
        kutu('kasa',X+q*.12,1.5,zz+.12,.16,.3,.22,pah=.01)
# --- Kaleler: 5 x 2.2, govde borusu, arka destek, taban
def kale(s):
    z=s*23.45;W,Y,D=2.55,2.25,.98;r=.05
    egri('direk',[(-W,0,z),(-W,Y,z),(W,Y,z),(W,0,z)],r,16,'kale')
    for q in (-1,1):
        X=q*W;egri('direk',[(X,Y,z),(X,Y-.02,z+s*.36),(X,Y*.86,z+s*D*.75),(X,.04,z+s*D),(X,.04,z)],.024,10,'kale');kutu('demir',X,.012,z,.2,.024,.2,grup='kale')
    boru('direk',(-W,.04,z+s*D),(W,.04,z+s*D),.024,10,'kale');boru('direk',(-W,Y*.86,z+s*D*.75),(W,Y*.86,z+s*D*.75),.016,8,'kale')
kale(1);kale(-1)
# --- Kulup binasi (kendi yerel kokunde; oyun yerine koyar): 15.3 x 25.4, kirma cati, beyaz siding, demirli pencere
MT['buzlu']=M('buzlu',(196,208,212),.55)
g='bina';BW,BL,DU=14.6,24.8,2.95;hx,hz=BW/2,BL/2
def duvar(ax,az,bx,bz,aciklik):
    L=math.hypot(bx-ax,bz-az);ux,uz=(bx-ax)/L,(bz-az)/L;ac=math.atan2(-uz,ux);nx,nz=-uz,ux
    Q=lambda d,y,o=0:(ax+ux*d+nx*o,y,az+uz*d+nz*o);p=0
    def par(a,b,y0,y1):
        if b-a>.01 and y1-y0>.01:
            yuzey('siding',[Q(a,y0),Q(b,y0),Q(b,y1),Q(a,y1)],g);yuzey('icduvar',[Q(b,max(y0,.36) if y0>.3 else y0,-.14),Q(a,max(y0,.36) if y0>.3 else y0,-.14),Q(a,y1,-.14),Q(b,y1,-.14)],'ic')
    for d,w,y0,y1,tur in sorted(aciklik):
        a,b=d-w/2,d+w/2;par(p,a,.35,DU);par(a,b,.35,y0);par(a,b,y1,DU);p=b;m=(y0+y1)/2;xx,yy,zz=Q(d,m)
        for A,B in ((Q(a,y0),Q(b,y0)),(Q(b,y0),Q(b,y1)),(Q(b,y1),Q(a,y1)),(Q(a,y1),Q(a,y0))): yuzey('pvc',[A,B,(B[0]-nx*.14,B[1],B[2]-nz*.14),(A[0]-nx*.14,A[1],A[2]-nz*.14)],g)
        if tur!='giris': yuzey('kapi' if tur=='kapi2' else 'cam' if tur=='cam' else 'buzlu',[Q(a,y0,-.1),Q(b,y0,-.1),Q(b,y1,-.1),Q(a,y1,-.1)],g)
        for y in (y0,y1): kutu('pvc',*Q(d,y,.015),w+.14,.08,.07,ac,grup=g)
        for e in (a,b): kutu('pvc',*Q(e,m,.015),.08,y1-y0+.08,.07,ac,grup=g)
        n=max(1,round(w/1.1))
        for i in range(1,n if tur!='giris' else 0): kutu('pvc',*Q(a+w*i/n,m,-.06),.06,y1-y0,.05,ac,grup=g)
        if tur=='demir':
            for i in range(1,int(w/.13)): boru('demir',Q(a+i*.13,y0+.03,.03),Q(a+i*.13,y1-.03,.03),.007,5,g)
            for y in (y0+.18,y1-.18): boru('demir',Q(a,y,.03),Q(b,y,.03),.008,5,g)
        if tur.startswith('kapi'): boru('demir',Q(b-.12,y0+.85,.0),Q(b-.12,y0+1.25,.0),.014,6,g)
    par(p,L,.35,DU);m=L/2;gr=[(d-w/2,d+w/2) for d,w,_,_,t in aciklik if t=='giris'];p0=-.02
    for q0,q1 in gr+[(L+.02,L+.02)]: kutu('tas',*Q((p0+q0)/2,.175,.02),q0-p0,.35,.06,ac,grup=g);yuzey('icduvar',[Q(q0,.08,-.14),Q(max(0,p0),.08,-.14),Q(max(0,p0),.37,-.14),Q(q0,.37,-.14)],'ic');p0=q1
    kutu('oluk',*Q(m,DU+.03,.46),L+.9,.1,.1,ac,grup=g)
D=lambda d,w=1.0:(d,w,1.55,2.35,'demir')
duvar(-hx,hz,hx,hz,[D(2.0),D(4.6),D(9.6),D(12.4)])                                           # guney (340. Sokak)
duvar(hx,hz,hx,-hz,[(2.6,1.0,.36,2.45,'kapi2'),(6.2,2.2,.9,2.4,'buzlu'),(11.6,2.4,.4,2.5,'cam'),(14.6,3.3,.4,2.5,'cam'),(18.2,1.84,.1,2.42,'giris'),(21.6,2.6,.4,2.5,'cam')])  # dogu (saha)
duvar(hx,-hz,-hx,-hz,[(3,2.6,.4,2.5,'cam'),(7.3,2.6,.4,2.5,'cam'),(11.6,2.6,.4,2.5,'cam')])
duvar(-hx,-hz,-hx,hz,[(4,2.6,.4,2.5,'cam'),(9,2.6,.4,2.5,'cam'),D(15),D(18.5),D(22)])
# cati: kirma, sacak .5
s_=.5;tepe=5.15;X0,Z0=hx+s_,hz+s_;mz=hz-hx*.92;e=DU+.02
A=[(-X0,e,-Z0),(X0,e,-Z0),(X0,e,Z0),(-X0,e,Z0)];R0,R1=(0,tepe,-mz),(0,tepe,mz)
yuzey('kiremit',[A[1],A[0],R0],g);yuzey('kiremit',[A[2],A[1],R0,R1],g);yuzey('kiremit',[A[3],A[2],R1],g);yuzey('kiremit',[A[0],A[3],R1,R0],g);yuzey('pvc',[A[0],A[1],A[2],A[3]],g)
for a,b in ((R0,R1),(A[0],R0),(A[1],R0),(A[2],R1),(A[3],R1)): boru('oluk',a,b,.055,8,g)
cy=lambda x,z:0
# guneye bakan ucgen catı penceresi
egim=(tepe-e)/(Z0-mz);zf=hz-1.6;yf=e+egim*(Z0-zf);tp=yf+1.55;gen=1.55;gz=Z0-(tp-e)/egim
yuzey('cam',[(-gen,yf+.05,zf),(gen,yf+.05,zf),(0,tp,zf)],g)
for q in (-1,1):
    zi=Z0-(yf+.05-e)/egim;yuzey('kiremit',[(q*(gen+.3),yf-.12,zf+.35),(0,tp+.14,zf+.35),(0,tp+.14,gz),(q*(gen+.3),yf-.12,zi+.1)][::q],g);boru('pvc',(q*gen,yf+.05,zf+.05),(0,tp,zf+.05),.06,8,g)
boru('pvc',(-gen,yf+.05,zf+.05),(gen,yf+.05,zf+.05),.05,8,g);boru('koyu',(-.5,yf+.05,zf+.03),(-.5,yf+1.05,zf+.03),.025,6,g);boru('koyu',(.5,yf+.05,zf+.03),(.5,yf+1.05,zf+.03),.025,6,g)
# cati isikligi, baca, inis borulari
ex=(tepe-e)/X0
for zz in (6.8,-2.2): kutu('oluk',hx-2.4,e+ex*(X0-hx+2.4)+.07,zz,1.05,.13,.8,eg=('Y',math.atan(ex)),grup=g);kutu('cam',hx-2.4,e+ex*(X0-hx+2.4)+.14,zz,.85,.02,.6,eg=('Y',math.atan(ex)),grup=g)
kutu('beton',-3.2,4.75,-4,.6,1.5,.6,grup=g,pah=.02);kutu('koyu',-3.2,5.55,-4,.72,.08,.72,grup=g)
for x_,z_ in ((hx+.06,hz-.1),(hx+.06,-hz+.1),(-hx-.06,hz-.1)): boru('oluk',(x_,.1,z_),(x_,DU,z_),.045,8,g)
# saha cephesinde sacak alti tente direkleri yok; duvar lambalari
for zz in (9.2,1,-7): kutu('kasa',hx+.1,2.68,zz,.16,.12,.26,grup=g,pah=.02);kutu('led',hx+.12,2.61,zz,.12,.012,.2,grup=g)
# --- Piknik masasi ve bank (tek kopya; oyunda cogaltilir)
g='masa'
for k in range(5): kutu('ahsap',-.28+k*.14,.74,0,.128,.04,1.75,grup=g,pah=.006)
for q in (-1,1):
    for k in range(2): kutu('ahsap',q*(.66+k*.135),.44,0,.125,.04,1.75,grup=g,pah=.006)
    kutu('ahsap',0,.68,q*.6,.72,.09,.05,grup=g);kutu('ahsap',0,.38,q*.6,1.6,.09,.05,grup=g)
    for r_ in (-1,1): kutu('ahsap',r_*.38,.35,q*.63,.09,.82,.045,eg=('Y',r_*-.5),grup=g)
g='bank'
for k in range(3): kutu('ahsap',-.14+k*.14,.44,0,.125,.035,1.6,grup=g,pah=.006)
for k in range(2): kutu('ahsap',-.27-k*.03,.66+k*.15,0,.03,.125,1.6,grup=g,pah=.006)
for q in (-1,1): egri('demir',[(.2,0,q*.62),(.18,.42,q*.62),(-.2,.42,q*.62),(-.3,.86,q*.62)],.02,8,g);boru('demir',(-.2,.42,q*.62),(-.24,0,q*.62),.02,8,g)
# --- Yedek kulubesi / soyunma bankı icinde kullanılan plastik sandalye
g='sandalye'
kutu('kirmizi',0,.45,0,.42,.03,.42,grup=g,pah=.012);kutu('kirmizi',-.2,.68,0,.03,.34,.4,eg=('Y',-.14),grup=g,pah=.012)
for a in (-1,1):
    for b in (-1,1): boru('demir',(a*.17,.44,b*.17),(a*.21,0,b*.21),.011,6,g)
# --- Top: 32 parcali klasik; dikisler oyuklu
def top():
    f=(1+5**.5)/2;V=[Vector(p).normalized() for p in [(-1,f,0),(1,f,0),(-1,-f,0),(1,-f,0),(0,-1,f),(0,1,f),(0,-1,-f),(0,1,-f),(f,0,-1),(f,0,1),(-f,0,-1),(-f,0,1)]]
    F=[(0,11,5),(0,5,1),(0,1,7),(0,7,10),(0,10,11),(1,5,9),(5,11,4),(11,10,2),(10,7,6),(7,1,8),(3,9,4),(3,4,2),(3,2,6),(3,6,8),(3,8,9),(4,9,5),(2,4,11),(6,2,10),(8,6,7),(9,8,1)]
    r=.11;yuz=[]
    for v in range(12):
        nb=sorted({w for t in F if v in t for w in t if w!=v});n=V[v];u=(V[nb[0]]-n*n.dot(V[nb[0]])).normalized();w=n.cross(u);nb.sort(key=lambda i:math.atan2(V[i].dot(w),V[i].dot(u)));yuz.append(('top_koyu',[(V[v]*2+V[i])/3 for i in nb]))
    for t in F: yuz.append(('top_acik',[p for a,b in ((0,1),(1,2),(2,0)) for p in ((V[t[a]]*2+V[t[b]])/3,(V[t[a]]+V[t[b]]*2)/3)]))
    for mal,p in yuz:
        c=sum(p,Vector())/len(p);N=6;bm=bmesh.new();n=len(p)
        for i in range(n):
            a,b=p[i],p[(i+1)%n];g_=[[None]*(N+1) for _ in range(N+1)]
            for k in range(N+1):
                for l in range(k+1):
                    q=(c+(a-c)*((k-l)/N)+(b-c)*(l/N)).normalized();kn=k/N;R=r*(1-(.018 if k==N else .003 if k==N-1 else 0));g_[k][l]=bm.verts.new(P(*(q*R)))
            for k in range(N):
                for l in range(k+1):
                    bm.faces.new([g_[k][l],g_[k+1][l],g_[k+1][l+1]])
                    if l<k: bm.faces.new([g_[k][l],g_[k+1][l+1],g_[k][l+1]])
        bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5);ekle(mal,bm,'top')
MT['top_koyu']=M('top_koyu',(28,30,34),.38);MT['top_acik']=M('top_acik',(238,238,235),.38);top()
# --- Kulup ici: giris salonu (z -12.4..2.6). Yerlesim fotograflardaki salona gore: beyaz kolonlar, parlak karo, renkli plastik sandalyeler
for ad,v in dict(icduvar=((238,236,230),.85),karo=((214,208,198),.16),tavan=((236,236,232),.95),panel=((255,255,250),.4),masa=((236,236,232),.3),mavi=((44,92,168),.45),siyah=((24,25,27),.35),krom=((205,210,214),.18,.95),mdf=((52,34,24),.42),mdf2=((150,98,58),.45),lak=((28,96,62),.25),ten=((208,150,112),.55),lacivert=((30,44,84),.5),sari=((232,186,58),.4),mantar=((196,150,98),.95),ekran=((16,18,22),.15),altin=((206,164,66),.22,.9),lastik=((22,22,23),.75),beyazp=((240,240,236),.4),sise=((74,122,84),.1),yaprak=((58,104,52),.8),bakir=((176,102,60),.25,.85)).items(): MT[ad]=M(ad,*v)
g='ic';TB=.1;TV=2.86
yuzey('karo',[(-hx+.14,TB,hz-.14),(hx-.02,TB,hz-.14),(hx-.02,TB,-hz+.14),(-hx+.14,TB,-hz+.14)],g);yuzey('tavan',[(-hx+.1,TV,-hz+.1),(hx-.1,TV,-hz+.1),(hx-.1,TV,2.6),(-hx+.1,TV,2.6)],g)
for i in range(int(BW/.6)): kutu('beyazp',-hx+.3+i*.6,TV-.004,-4.9,.022,.012,14.8,grup=g)
for i in range(25): kutu('beyazp',0,TV-.004,-hz+.2+i*.6,BW-.3,.012,.022,grup=g)
for x in (-4.8,-1.2,2.4,5.4):
    for z in (-10.4,-7.4,-4.4,-1.4): kutu('panel',x+.0,TV-.012,z,.56,.014,.56,grup=g)
kutu('icduvar',0,(TV+TB)/2,2.66,BW-.28,TV-TB,.12,grup=g);kutu('mdf',0,TB+.05,2.585,BW-.28,.1,.02,grup=g)
for x in (-hx+.15,hx-.15): kutu('mdf',x,TB+.05,-9.6 if x>0 else -4.9,.02,.1,5.5 if x>0 else 14.8,grup=g)
kutu('mdf',hx-.15,TB+.05,-1.1,.02,.1,7.4,grup=g);kutu('mdf',0,TB+.05,-hz+.15,BW-.3,.1,.02,grup=g)
KAPI_IC=[(-5.4,'a'),(-2.6,'b'),(5.9,'c')]
for x,_ in KAPI_IC:
    kutu('mdf2',x,TB+1.03,2.575,.92,2.06,.05,grup=g,pah=.004)
    for q in (-1,1): kutu('mdf',x+q*.5,TB+1.05,2.57,.08,2.12,.09,grup=g)
    kutu('mdf',x,TB+2.12,2.57,1.08,.09,.09,grup=g);boru('krom',(x+.36,TB+1.0,2.5),(x+.24,TB+1.0,2.5),.011,8,g);boru('krom',(x+.36,TB+1.0,2.5),(x+.36,TB+1.0,2.56),.011,8,g)
    for y in (.55,1.45): kutu('mdf',x,TB+y,2.546,.62,.02,.006,grup=g)
for x,z in ((-1.4,-6.6),(4.2,-9.6)):
    kutu('icduvar',x,(TB+TV)/2,z,.52,TV-TB,.52,grup=g,pah=.012);kutu('mdf',x,TB+.06,z,.55,.12,.55,grup=g)
kutu('mdf',-1.4,(TB+TV)/2,-hz+.45,.5,TV-TB,.6,grup=g)
# Kantin tezgahi: kuzeybati kosesi
cz0,cz1=-11.9,-6.6;cx_=-4.75
kutu('mdf2',cx_,TB+.52,(cz0+cz1)/2,.5,1.04,cz1-cz0,grup=g);kutu('siyah',cx_+.03,TB+1.06,(cz0+cz1)/2,.68,.05,cz1-cz0+.08,grup=g,pah=.01);kutu('siyah',cx_+.2,TB+.06,(cz0+cz1)/2,.12,.12,cz1-cz0,grup=g)
for k in range(9): kutu('mdf',cx_+.256,TB+.56,cz0+.3+k*.585,.012,.86,.03,grup=g)
kutu('mdf2',-hx+.42,TB+.46,(cz0+cz1)/2,.52,.92,cz1-cz0,grup=g);kutu('siyah',-hx+.44,TB+.94,(cz0+cz1)/2,.58,.04,cz1-cz0,grup=g)
for y in (1.45,1.83):
    kutu('mdf2',-hx+.3,TB+y,-9.7,.28,.035,3.2,grup=g)
    for k in range(17):
        zz=-11.15+k*.175;mm=random.choice(['sise','beyazp','kirmizi','turuncu','sari','mavi']);h_=random.uniform(.12,.24)
        if random.random()<.55: boru(mm,(-hx+.3,TB+y+.02,zz),(-hx+.3,TB+y+.02+h_,zz),.034,12,g);boru(mm,(-hx+.3,TB+y+.02+h_,zz),(-hx+.3,TB+y+.06+h_,zz),.013,8,g)
        else: kutu(mm,-hx+.3,TB+y+.02+h_/2,zz,.12,h_,.12,grup=g)
# cay ocagi: iki demlikli semaver, bardaklar
kutu('krom',-hx+.46,TB+1.06,-7.5,.4,.2,.62,grup=g,pah=.01)
for zz in (-7.66,-7.34):
    boru('krom',(-hx+.46,TB+1.16,zz),(-hx+.46,TB+1.34,zz),.1,20,g);boru('bakir',(-hx+.46,TB+1.35,zz),(-hx+.46,TB+1.47,zz),.068,18,g);boru('siyah',(-hx+.46,TB+1.47,zz),(-hx+.46,TB+1.5,zz),.018,8,g);boru('krom',(-hx+.55,TB+1.24,zz),(-hx+.66,TB+1.3,zz),.013,8,g)
for i in range(5):
    for j in range(3): boru('beyazp',(cx_-.1+j*.09,TB+1.085,-7.2+i*.1),(cx_-.1+j*.09,TB+1.16,-7.2+i*.1),.026,12,g)
# buzdolabi (markasiz), su sebili
kutu('siyah',-hx+.21,TB+1.0,-5.9,.04,2.0,.72,grup=g);kutu('siyah',-hx+.5,TB+.1,-5.9,.62,.2,.72,grup=g,pah=.01);kutu('siyah',-hx+.5,TB+1.91,-5.9,.62,.18,.72,grup=g,pah=.01);kutu('ekran',-hx+.815,TB+1.01,-5.9,.012,1.62,.62,grup=g)
for q in (-1,1): kutu('siyah',-hx+.5,TB+1.0,-5.9+q*.34,.62,2.0,.04,grup=g)
kutu('panel',-hx+.5,TB+1.815,-5.9,.3,.012,.5,grup=g)
for y in range(5):
    kutu('krom',-hx+.6,TB+.3+y*.33,-5.9,.38,.012,.6,grup=g)
    for k in range(6): boru(['kirmizi','turuncu','sise','mavi','sari'][(y+k)%5],(-hx+.74,TB+.31+y*.33,-6.15+k*.1),(-hx+.74,TB+.53+y*.33,-6.15+k*.1),.03,10,g)
kutu('beyazp',-hx+.36,TB+.5,-4.8,.32,1.0,.32,grup=g,pah=.02);boru('mavi',(-hx+.36,TB+1.02,-4.8),(-hx+.36,TB+1.36,-4.8),.135,20,g)
# kupa dolabi (dogu ic duvari yaninda), top sepeti
kutu('mdf2',1.4,TB+1.0,-hz+.34,1.9,2.0,.36,grup=g);kutu('icduvar',1.4,TB+1.05,-hz+.53,1.78,1.76,.01,grup=g)
for y in (.32,.82,1.32):
    kutu('cam2' if False else 'beyazp',1.4,TB+y,-hz+.62,1.78,.02,.2,grup=g)
    for k in range(5):
        x=.72+k*.34;h_=.2+((k*7+int(y*10))%4)*.05;boru('siyah',(x,TB+y+.01,-hz+.62),(x,TB+y+.06,-hz+.62),.055,14,g);boru('altin',(x,TB+y+.06,-hz+.62),(x,TB+y+h_*.6,-hz+.62),.013,8,g)
        bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=False,segments=18,radius1=.022,radius2=.062,depth=h_*.5);bm.transform(Matrix.Translation(P(x,TB+y+h_*.8,-hz+.62)));ekle('altin',bm,g)
        for q in (-1,1): egri('altin',[(x+q*.05,TB+y+h_*.95,-hz+.62),(x+q*.095,TB+y+h_*.88,-hz+.62),(x+q*.085,TB+y+h_*.7,-hz+.62),(x+q*.035,TB+y+h_*.62,-hz+.62)],.006,6,g)
for q in (-1,1):
    for w_ in (-1,1): boru('demir',(6.5+q*.3,TB,-11.6+w_*.3),(6.5+q*.3,TB+.8,-11.6+w_*.3),.014,6,g)
for y in (.12,.45,.8):
    for a,b in (((6.2,-11.9),(6.8,-11.9)),((6.8,-11.9),(6.8,-11.3)),((6.8,-11.3),(6.2,-11.3)),((6.2,-11.3),(6.2,-11.9))): boru('demir',(a[0],TB+y,a[1]),(b[0],TB+y,b[1]),.009,5,g)
for i,(x,y,z) in enumerate(((6.36,.24,-11.74),(6.62,.24,-11.72),(6.38,.24,-11.47),(6.62,.24,-11.46),(6.5,.44,-11.6),(6.36,.58,-11.5),(6.63,.6,-11.7))):
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=20,v_segments=12,radius=.112);bm.transform(Matrix.Translation(P(x,TB+y,z)));ekle(['beyazp','sari','beyazp','turuncu','beyazp','sari','beyazp'][i],bm,g)
# yelek askisi, duvar saati, radyator, cop, saksilar, minder bank
kutu('mdf2',3.2,TB+1.66,2.575,2.2,.12,.04,grup=g)
for k in range(9):
    x=2.24+k*.24;boru('krom',(x,TB+1.66,2.55),(x,TB+1.64,2.47),.008,6,g);kutu(['kirmizi','mavi','sari'][k//3],x,TB+1.36,2.5,.2,.5,.05,eg=('Y',.03),grup=g,pah=.018)
kutu('mdf2',3.2,TB+.44,2.3,2.2,.05,.42,grup=g,pah=.01)
for x in (2.3,3.2,4.1): kutu('demir',x,TB+.21,2.3,.05,.42,.36,grup=g)
for zz in (-9.0,-3.4):
    for k in range(12): kutu('beyazp',hx-.23,TB+.38,zz-.55+k*.1,.1,.5,.075,grup=g,pah=.012)
boru('siyah',(-4.2,TB,-6.0),(-4.2,TB+.5,-6.0),.15,18,g)
for x,z,h_ in ((6.75,2.1,1.0),(-6.7,-3.6,1.1),(6.75,-4.55,.9)):
    boru('mdf',(x,TB,z),(x,TB+.36,z),.18,18,g);random.seed(int(x*10+z))
    for k in range(26):
        a=random.uniform(0,6.28);l=random.uniform(.35,.62);t=random.uniform(.2,.85);b0=Vector((x,TB+.36,z));pts=[b0,b0+Vector((math.cos(a)*l*.35*t,h_*.55,math.sin(a)*l*.35*t)),b0+Vector((math.cos(a)*l*t,h_*random.uniform(.6,1.),math.sin(a)*l*t))];n_=Vector((-math.sin(a),0,math.cos(a)))*.035
        yuzey('yaprak',[tuple(pts[0]-n_*.4),tuple(pts[0]+n_*.4),tuple(pts[1]+n_),tuple(pts[1]-n_)],g);yuzey('yaprak',[tuple(pts[1]-n_),tuple(pts[1]+n_),tuple(pts[2]+n_*.1),tuple(pts[2]-n_*.1)],g)
# masa ve plastik sandalyeler (oyunda oturulur)
MASALAR=[(-3.0,-3.6),(-3.0,-.4),(.4,-9.6),(-5.6,-.9)];SAND=[]
for i,(x,z) in enumerate(MASALAR):
    kutu('masa',x,TB+.735,z,.82,.035,.82,grup=g,pah=.012);boru('krom',(x,TB+.02,z),(x,TB+.72,z),.032,12,g);boru('krom',(x,TB,z),(x,TB+.025,z),.24,22,g)
    for k in range(4):
        a=k*math.pi/2+(.06 if k%2 else -.05);sx,sz=x+math.sin(a)*.74,z+math.cos(a)*.74;mal=['kirmizi','yesil','turuncu','kirmizi','yesil'][(i*2+k)%5];ax,az=math.sin(a),math.cos(a);SAND.append((round(sx,3),round(sz,3),round(a+math.pi,3)))
        kutu(mal,sx,TB+.45,sz,.43,.028,.42,a,grup=g,pah=.012);kutu(mal,sx+ax*.215,TB+.7,sz+az*.215,.42,.36,.026,a,eg=('X',.17),grup=g,pah=.012)
        for q in (-1,1): boru('krom',(sx+az*.18*q+ax*.2,TB+.44,sz-ax*.18*q+az*.2),(sx+az*.2*q+ax*.23,TB,sz-ax*.2*q+az*.23),.011,7,g);boru('krom',(sx+az*.18*q-ax*.17,TB+.44,sz-ax*.18*q-az*.17),(sx+az*.2*q-ax*.2,TB,sz-ax*.2*q-az*.2),.011,7,g);boru('krom',(sx+az*.19*q+ax*.205,TB+.44,sz-ax*.19*q+az*.205),(sx+az*.19*q+ax*.225,TB+.62,sz-ax*.19*q+az*.225),.01,7,g)
# televizyon (guney bolmede), ilan panosu
kutu('siyah',.6,TB+1.95,2.56,1.5,.88,.06,grup=g,pah=.01);kutu('mantar',-4.0,TB+1.5,2.585,1.0,.8,.02,grup=g)
for a,b,c,d in ((-4.0,1.91,1.06,.03),(-4.0,1.09,1.06,.03)): kutu('mdf',a,TB+b,2.575,c,d,.035,grup=g)
for x in (-4.52,-3.48): kutu('mdf',x,TB+1.5,2.575,.03,.85,.035,grup=g)
# --- Giris kapisi kanadi: mentese orijinde, x+ yonunde .9 m
g='kanat'
for y,h_ in ((.05,.1),(2.27,.09),(1.0,.05)): kutu('pvc',.455,y,0,.9,h_,.045,grup=g)
for x in (.04,.87): kutu('pvc',x,1.16,0,.075,2.31,.045,grup=g)
yuzey('cam',[(.07,.1,0),(.84,.1,0),(.84,2.24,0),(.07,2.24,0)],g)
for q in (-1,1): boru('krom',(.8,.75,q*.055),(.8,1.45,q*.055),.014,10,g);boru('krom',(.8,.8,0),(.8,.8,q*.055),.01,8,g);boru('krom',(.8,1.4,0),(.8,1.4,q*.055),.01,8,g)
# --- Langirt: oyun alani 1.20 x 0.68 m, cubuk araligi 15 cm. Uzun eksen x; zemin y=0 masanin oyun yuzeyi
g='lang';LX,LZ=.6,.34;Y0=0
kutu('lak',0,-.006,0,1.2,.012,.68,grup=g)
for q in (-1,1):
    kutu('mdf',0,-.03,q*(LZ+.02),1.36,.3,.04,grup=g,pah=.006);kutu('siyah',0,.126,q*(LZ+.02),1.38,.012,.055,grup=g,pah=.004)
    for w_ in (-1,1): kutu('mdf',q*(LX+.02),-.03,w_*.24,.04,.3,.28,grup=g,pah=.004)
    kutu('mdf',q*(LX+.02),.095,0,.04,.05,.2,grup=g);kutu('mdf',q*(LX+.02),-.1,0,.04,.16,.2,grup=g);kutu('siyah',q*(LX+.02),.126,0,.055,.012,.74,grup=g,pah=.004)
    kutu('siyah',q*(LX+.11),.0,0,.14,.18,.27,grup=g,pah=.01)
    for w_ in (-1,1):
        kutu('mdf',q*.6,-.5,w_*.31,.09,.66,.09,eg=('Y',q*.05),grup=g,pah=.012);kutu('lastik',q*.617,-.835,w_*.31,.1,.03,.1,grup=g,pah=.008);kutu('krom',q*(LX+.012),-.03,w_*(LZ+.012),.07,.31,.07,grup=g,pah=.02)
    kutu('mdf2',q*.6,-.42,0,.05,.1,.56,grup=g);kutu('mdf2',0,-.13,q*(LZ+.043),.8,.055,.006,grup=g)
kutu('mdf',0,-.17,0,1.26,.02,.72,grup=g)
for q in (-1,1):   # cizgiler ve skor boncuklari
    kutu('beyazp',q*.3,.0006,0,.006,.0008,.68,grup=g);kutu('beyazp',q*.52,.0006,.0,.006,.0008,.3,grup=g)
    for w_ in (-1,1): kutu('beyazp',q*.56,.0006,w_*.15,.08,.0008,.006,grup=g)
    boru('krom',(q*(LX+.0),.165,-.2),(q*(LX+.0),.165,.2),.004,6,g)
    for w_ in (-1,1): boru('krom',(q*LX,.13,w_*.2),(q*LX,.165,w_*.2),.005,6,g)
kutu('beyazp',0,.0006,0,.006,.0008,.68,grup=g)
bm=bmesh.new();vs=[];n_=40
for i in range(n_):
    a=i/n_*6.2832;vs.append((bm.verts.new(P(math.cos(a)*.1,.0012,math.sin(a)*.1)),bm.verts.new(P(math.cos(a)*.106,.0012,math.sin(a)*.106))))
for i in range(n_): bm.faces.new([vs[i][0],vs[i][1],vs[(i+1)%n_][1],vs[(i+1)%n_][0]])
ekle('beyazp',bm,g)
CUB=[('A',1),('A',2),('B',3),('A',5),('B',5),('A',3),('B',2),('B',1)];ARA={1:0,2:.24,3:.19,5:.118}
for i in range(8):   # yataklar
    x=-.525+i*.15
    for q in (-1,1): boru('siyah',(x,.078,q*(LZ-.004)),(x,.078,q*(LZ+.052)),.017,14,g)
for i,(tk,nn) in enumerate(CUB):   # cubuk ekseni orijinde (0,0,0), adamlar asagi bakar
    g=f'cubuk{i}';q=1 if tk=='A' else -1;boru('krom',(0,0,-.62),(0,0,.62),.0079,14,g);boru('lastik',(0,0,q*.6),(0,0,q*.735),.0165,8,g);boru('lastik',(0,0,q*.735),(0,0,q*.745),.0135,8,g);boru('siyah',(0,0,-q*.62),(0,0,-q*.632),.012,10,g)
    yv=1 if tk=='A' else -1;fm='kirmizi' if tk=='A' else 'mavi';st='beyazp' if tk=='A' else 'lacivert'
    for k in range(nn):
        z=(k-(nn-1)/2)*ARA[nn];boru('krom',(0,0,z-.02),(0,0,z+.02),.0125,14,g)
        kutu(fm,0,.012,z,.02,.044,.034,grup=g,pah=.006);kutu(fm,yv*.001,.026,z,.017,.016,.043,grup=g,pah=.006)
        for w_ in (-1,1): kutu(fm,0,.008,z+w_*.0205,.012,.034,.008,eg=('X',w_*.12),grup=g,pah=.003)
        kutu(st,0,-.019,z,.0185,.024,.03,grup=g,pah=.005);kutu('ten',0,-.036,z,.0125,.016,.024,grup=g,pah=.003)
        bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=16,v_segments=10,radius=.0125);bm.transform(Matrix.Translation(P(yv*.0015,.045,z)));ekle('ten',bm,g)
        bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=16,v_segments=8,radius=.0132);bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z<.002],context='VERTS');bm.transform(Matrix.Translation(P(yv*-.0008,.046,z)));ekle('siyah',bm,g)
        kutu(fm,0,-.05,z,.0155,.014,.023,grup=g,pah=.003);kutu('siyah',yv*.002,-.064,z,.021,.018,.0235,grup=g,pah=.004)
print('SAND',SAND)
# --- birlestir, metre olcekli kutu UV, disa aktar
for (gr,mal),l in G.items():
    me=bpy.data.meshes.new(f'{gr}_{mal}');bm=bmesh.new()
    for b in l:
        t=bpy.data.meshes.new('t');b.to_mesh(t);bm.from_mesh(t);bpy.data.meshes.remove(t);b.free()
    if mal not in('tel','cam','siding','kiremit','icduvar','karo','tavan','yaprak') : bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    uv=bm.loops.layers.uv.new('UV')
    for f in bm.faces:
        n=f.normal
        for lp in f.loops:
            c=lp.vert.co
            if abs(n.z)>.93: u,v=c.x,c.y
            else:
                h=Vector((-n.y,n.x,0)).normalized();up=n.cross(h);u,v=c.dot(h),c.dot(up)*(1 if up.z>0 else -1)
            lp[uv].uv=(u,v)
        f.smooth=gr in('kale','top') or mal in('celik','demir','krom','altin','bakir','lastik','sise') or gr.startswith('cubuk')
    bm.to_mesh(me);bm.free();me.materials.append(MT[mal]);o=bpy.data.objects.new(f'{gr}_{mal}',me);bpy.context.scene.collection.objects.link(o)
    if mal in('celik','demir','direk','oluk','krom','altin','bakir','lastik','sise') or gr=='top' or gr.startswith('cubuk'):
        me.set_sharp_from_angle(angle=math.radians(50)) if hasattr(me,'set_sharp_from_angle') else None
C=sys.argv[-1];bpy.ops.export_scene.gltf(filepath=C,export_format='GLB',export_yup=True,export_apply=True)
print({o.name:len(o.data.polygons) for o in bpy.data.objects})
bpy.ops.wm.save_as_mainfile(filepath='/home/claude/is/saha/saha.blend')
