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
g='bina';BW,BL,DU=14.6,24.8,2.95;hx,hz=BW/2,BL/2
def duvar(ax,az,bx,bz,aciklik):
    L=math.hypot(bx-ax,bz-az);ux,uz=(bx-ax)/L,(bz-az)/L;ac=math.atan2(-uz,ux);nx,nz=uz,-ux
    Q=lambda d,y,o=0:(ax+ux*d+nx*o,y,az+uz*d+nz*o);p=0
    def par(a,b,y0,y1):
        if b-a>.01 and y1-y0>.01: yuzey('siding',[Q(a,y0),Q(b,y0),Q(b,y1),Q(a,y1)],g)
    for d,w,y0,y1,tur in sorted(aciklik):
        a,b=d-w/2,d+w/2;par(p,a,.35,DU);par(a,b,.35,y0);par(a,b,y1,DU);p=b;m=(y0+y1)/2;xx,yy,zz=Q(d,m)
        for A,B in ((Q(a,y0),Q(b,y0)),(Q(b,y0),Q(b,y1)),(Q(b,y1),Q(a,y1)),(Q(a,y1),Q(a,y0))): yuzey('pvc',[A,B,(B[0]-nx*.12,B[1],B[2]-nz*.12),(A[0]-nx*.12,A[1],A[2]-nz*.12)],g)
        yuzey('cam' if tur!='kapi2' else 'kapi',[Q(a,y0,-.1),Q(b,y0,-.1),Q(b,y1,-.1),Q(a,y1,-.1)],g)
        for y in (y0,y1): kutu('pvc',*Q(d,y,.015),w+.14,.08,.07,ac,grup=g)
        for e in (a,b): kutu('pvc',*Q(e,m,.015),.08,y1-y0+.08,.07,ac,grup=g)
        n=max(1,round(w/1.1))
        for i in range(1,n): kutu('pvc',*Q(a+w*i/n,m,-.06),.06,y1-y0,.05,ac,grup=g)
        if tur=='demir':
            for i in range(1,int(w/.13)): boru('demir',Q(a+i*.13,y0+.03,.03),Q(a+i*.13,y1-.03,.03),.007,5,g)
            for y in (y0+.18,y1-.18): boru('demir',Q(a,y,.03),Q(b,y,.03),.008,5,g)
        if tur.startswith('kapi'): boru('demir',Q(b-.12,y0+.85,.0),Q(b-.12,y0+1.25,.0),.014,6,g)
    par(p,L,.35,DU);m=L/2;kutu('tas',*Q(m,.175,.02),L+.04,.35,.06,ac,grup=g)
    kutu('oluk',*Q(m,DU+.03,.46),L+.9,.1,.1,ac,grup=g)
D=lambda d,w=1.0:(d,w,1.55,2.35,'demir')
duvar(-hx,hz,hx,hz,[D(2.0),D(4.6),D(9.6),D(12.4)])                                           # guney (340. Sokak)
duvar(hx,hz,hx,-hz,[(2.6,1.0,.36,2.45,'kapi2'),(6.2,2.2,.9,2.4,'cam'),(10.4,3.3,.4,2.5,'cam'),(14.6,3.3,.4,2.5,'cam'),(18.2,1.8,.36,2.5,'kapi'),(21.6,2.6,.4,2.5,'cam')])  # dogu (saha)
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
# --- birlestir, metre olcekli kutu UV, disa aktar
for (gr,mal),l in G.items():
    me=bpy.data.meshes.new(f'{gr}_{mal}');bm=bmesh.new()
    for b in l:
        t=bpy.data.meshes.new('t');b.to_mesh(t);bm.from_mesh(t);bpy.data.meshes.remove(t);b.free()
    if mal not in('tel','cam','siding','kiremit') : bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    uv=bm.loops.layers.uv.new('UV')
    for f in bm.faces:
        n=f.normal
        for lp in f.loops:
            c=lp.vert.co
            if abs(n.z)>.93: u,v=c.x,c.y
            else:
                h=Vector((-n.y,n.x,0)).normalized();up=n.cross(h);u,v=c.dot(h),c.dot(up)*(1 if up.z>0 else -1)
            lp[uv].uv=(u,v)
        f.smooth=gr in('kale','top') or mal in('celik','demir')
    bm.to_mesh(me);bm.free();me.materials.append(MT[mal]);o=bpy.data.objects.new(f'{gr}_{mal}',me);bpy.context.scene.collection.objects.link(o)
    if mal in('celik','demir','direk','oluk') or gr=='top':
        me.set_sharp_from_angle(angle=math.radians(50)) if hasattr(me,'set_sharp_from_angle') else None
C=sys.argv[-1];bpy.ops.export_scene.gltf(filepath=C,export_format='GLB',export_yup=True,export_apply=True)
print({o.name:len(o.data.polygons) for o in bpy.data.objects})
bpy.ops.wm.save_as_mainfile(filepath='/home/claude/is/saha/saha.blend')
