# CMU Graphics Lab Motion Capture Database kayitlarini (BVH cevirisi: B. Hahne) oyunun iskeletine aktarir.
# Kullanim: python3 araclar/hareket_yap.py <bvh klasoru>  ->  public/veri/hareket.json . Kaynak: mocap.cs.cmu.edu (NSF EIA-0196217)
import sys,json,struct,base64,numpy as np;sys.path.insert(0,'araclar');from bvh_oku import oku
f=open('public/model/adam1.glb','rb').read();n=struct.unpack('<I',f[12:16])[0];N=[x for x in json.loads(f[20:20+n])['nodes'] if x.get('name')!='govde'];AD=[x['name'] for x in N];T={x['name']:np.array(x.get('translation',[0,0,0]),float) for x in N};ATA={}
for x in N:
    for c in x.get('children') or []: ATA[AD[c]]=x['name']
ES=dict(kalca='Hips',bel='LowerBack',gogus='Spine1',boyun='Neck1',kafa='Head')
for t,s in (('L','Left'),('R','Right')): ES.update({'ustkol'+t:s+'Arm','altkol'+t:s+'ForeArm','ustbacak'+t:s+'UpLeg','altbacak'+t:s+'Leg','ayak'+t:s+'Foot'})
KEM=[a for a in AD if a in ES];UC={'ustkol':'altkol','altkol':'el','ustbacak':'altbacak','altbacak':'ayak'}
def hiz(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
def eks(e,a):
    e=np.array(e,float);e/=np.linalg.norm(e);K=np.array([[0,-e[2],e[1]],[e[2],0,-e[0]],[-e[1],e[0],0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def quat(M):
    q=np.empty(M.shape[:-2]+(4,));w=np.sqrt(np.maximum(0,1+M[...,0,0]+M[...,1,1]+M[...,2,2]))/2;q[...,3]=w
    for i,(a,b) in enumerate(((1,2),(2,0),(0,1))): q[...,i]=np.sqrt(np.maximum(0,1+M[...,i,i]-M[...,a,a]-M[...,b,b]))/2*np.where(M[...,b,a]-M[...,a,b]<0,-1,1)
    return q/np.linalg.norm(q,axis=-1,keepdims=True)
BACAK=np.linalg.norm(T['altbacakL'])+np.linalg.norm(T['ayakL'])
def al(s):
    J,R,P=oku(f'{sys.argv[1]}/{s}.bvh',atla=2 if s[:2]=='14' and s[2:3]!='_' else 4);I={j['ad']:i for i,j in enumerate(J)};ol=BACAK/(np.linalg.norm(J[I['LeftLeg']]['of'])+np.linalg.norm(J[I['LeftFoot']]['of']));W={}
    for a in KEM:
        A=np.eye(3);k=a[:-1]
        if k in UC: A=hiz(T[UC[k]+a[-1]],J[I[{'ustkol':'%sForeArm','altkol':'%sHand','ustbacak':'%sLeg','altbacak':'%sFoot'}[k]%('Left' if a[-1]=='L' else 'Right')]]['of'])
        W[a]=R[:,I[ES[a]]]@A
    return W,P[:,I['Hips']]*ol
def fk(W,kok):
    G={}
    for a in AD:
        if a=='kalca': G[a]=kok.copy();continue
        u=ATA[a]; G[a]=G[u]+np.einsum('nij,j->ni',W.get(u,W[ {'omuzL':'gogus','omuzR':'gogus'}.get(u,'gogus') ]),T[a])
    return G
def kes(d,a,b): W,P=d;return {k:v[a:b].copy() for k,v in W.items()},P[a:b].copy()
def don(d,M): W,P=d;return {k:M@v for k,v in W.items()},np.einsum('...ij,nj->ni',M,P-P[0])+[0,1,0]*P[0] if M.ndim==2 else P
def yon(d,i=0,ist=0.):   # bakis yonunu i karesinde ist acisina getirir (0: +z)
    z=d[0]['kalca'][i][:,2];return don(d,eks([0,1,0],ist-np.arctan2(z[0],z[2])))
def ayna(d):
    S=np.diag([-1.,1,1]);W,P=d;t=lambda a:a[:-1]+('R' if a[-1]=='L' else 'L') if a[-1] in 'LR' else a;return {a:S@W[t(a)]@S for a in W},P*[-1,1,1]
def yere(d,sabit=True):  # ayaklari zemine oturtur
    W,P=d;G=fk(W,P);tab={'ayakL':.075,'ayakR':.075};alt=np.min([G[a][:,1]+np.minimum(0,np.einsum('nij,j->ni',W[a],[0,0,.13])[:,1])-h for a,h in tab.items()],axis=0)
    P=P.copy();P[:,1]-=np.percentile(alt,8) if sabit else np.minimum(alt,0);return W,P
def duzelt(d,g=1):
    W,P=d;return d
def dongu(d,a0,a1,n0,n1):   # en iyi dongu: baslangic ve sure aranir, sonu basina karistirilir
    W,P=d;X=np.concatenate([W[k].reshape(len(P),-1) for k in KEM],1);en=None
    for s in range(a0,a1):
        for n in range(n0,n1):
            if s+n+3<len(P):
                e=sum(np.abs(X[s+i]-X[s+n+i]).mean() for i in (-1,0,1) if s+i>=0)
                if en is None or e<en[0]: en=(e,s,n)
    e,s,n=en;W2={};
    for k in KEM:
        M=W[k][s:s+n].copy();q=quat(M)
        for i in range(n):   # fark son yarida eritilir
            w=i/n; D=W[k][s]@W[k][s+n].T
            ax=np.array([D[2,1]-D[1,2],D[0,2]-D[2,0],D[1,0]-D[0,1]]);an=np.arccos(np.clip((np.trace(D)-1)/2,-1,1))
            if an>1e-4: M[i]=eks(ax,an*w)@M[i]
        W2[k]=M
    yol=np.linalg.norm((P[s+n]-P[s])[[0,2]]);P2=P[s:s+n].copy();P2[:,1]+=(P[s,1]-P[s+n,1])*np.arange(n)/n;return (W2,P2),yol,(s,n,round(e,4))
def ortala(d):
    W,P=d;P=P.copy();t=np.arange(len(P));
    for i in (0,2): P[:,i]-=np.polyval(np.polyfit(t,P[:,i],1),t) if len(P)>2 else P[:,i]
    return W,P
def solbas(d):  # sol topuk basisi (sol ayak en onde) ilk kare olsun
    W,P=d;G=fk(W,P);k=int(np.argmax(G['ayakL'][:,2]-G['ayakR'][:,2]));return {a:np.roll(v,-k,0) for a,v in W.items()},np.roll(P,-k,0)
C={}
def yaz(ad,d,sn=None,**ek):
    W,P=d;q=[]
    for a in KEM:
        u=ATA.get(a);u=ATA.get(u) if u and u.startswith('omuz') else u;M=W[a] if u is None else np.swapaxes(W[u],-1,-2)@W[a];Q=quat(M)
        for i in range(1,len(Q)):
            if Q[i]@Q[i-1]<0: Q[i]*=-1
        q.append(Q)
    q=np.stack(q,1);B=np.round(q*32767).astype('<i2').tobytes();C[ad]=dict(n=len(P),sn=round(sn or len(P)/30,3),q=base64.b64encode(B).decode(),k=[[round(float(v),3) for v in p] for p in P],**ek);print(ad,len(P),'kare',C[ad]['sn'],'sn',ek,'kalca y',P[:,1].min().round(2),P[:,1].max().round(2))
def yuruyus(ad,s,a0,a1,n0,n1):
    d=al(s);v=d[1][min(a1+n0,len(d[1])-1)]-d[1][a0];d=don(d,eks([0,1,0],-np.arctan2(v[0],v[2])));d,yol,b=dongu(yere(d),a0,a1,n0,n1);yaz(ad,solbas(ortala(d)),adim=round(float(yol/2),3),hiz=round(float(yol/(b[1]/30)),2));print('   ',b)
if __name__=='__main__' and sys.argv[2:]!=['ek']:
    yuruyus('yuru','35_01',5,45,28,40);yuruyus('kos','09_01',1,14,18,24);yuruyus('depar','16_46',1,11,18,24)
    d=yon(yere(al('140_06')),470);yaz('hazir',ortala(kes(d,386,560)))
    d=al('78_29');v=d[1][40]-d[1][4];d=yon(d,20);v=d[1][30]-d[1][10];print('kayma yonu',v.round(2));d,yol,b=dongu(yere(d),2,20,14,24);yaz('yan',ortala(d),adim=round(float(yol),3),yonx=float(np.sign(v[0])));print('   ',b)
    # sut: vurus karesi sag ayagin en hizli ani
    def vurus(ad,s,a,b,on,ar):
        d=al(s);G=fk(*d);h=np.linalg.norm(np.diff(G['ayakR'],axis=0),axis=1);t=a+int(np.argmax(h[a:b]));v=G['ayakR'][t+1]-G['ayakR'][t-1];d=don(d,eks([0,1,0],-np.arctan2(v[0],v[2])));d=yere(d,False);yaz(ad,ortala(kes(d,t-on,t+ar)),vur=on);print('    vurus karesi',t)
    vurus('sut','11_01',98,118,14,24);vurus('pas','10_01',145,165,12,20)
    # ucus: one atlayip uzanma. Uzuvlar gercek kayittan, govdenin yonu duzeltilir: bas +x, gogus +z (yana ucus) ya da bas +z, gogus yere (dusus)
    def govde(d,yan):
        W,P=d;G=fk(W,P);e=G['boyun']-G['kalca'];e/=np.linalg.norm(e,axis=1,keepdims=True);z=W['kalca'][:,:,2];z=z-(z*e).sum(1,keepdims=True)*e;z/=np.linalg.norm(z,axis=1,keepdims=True);el=np.arcsin(np.clip(e[:,1],-1,1));el=np.convolve(np.pad(el,2,'edge'),np.ones(5)/5,'valid');M=[]
        for i,a in enumerate(el):
            a=max(a,-.12);F=np.stack([np.cross(e[i],z[i]),e[i],z[i]],1);E=np.array([np.cos(a),np.sin(a),0]) if yan else np.array([0,np.sin(a),np.cos(a)]);Z=np.array([0,0,1.]) if yan else np.array([0,-np.cos(a),np.sin(a)]);M.append(np.stack([np.cross(E,Z),E,Z],1)@F.T)
        M=np.array(M);W={k:M@v for k,v in W.items()};G=fk(W,P);alt=np.min([G[a][:,1] for a in G],0);P=P.copy();return W,P,alt
    W,P,alt=govde(kes(al('90_16'),84,128),True)
    for i in range(len(P)):   # yere inerken bacaklar toplanir
        w=np.clip((i-20)/13,0,1)*.72;R=W['kalca'][i]
        for t in 'LR':
            d=-W['ustbacak'+t][i][:,1];d=R.T@d;an=np.arctan2(d[0],-d[1]);Mr=R@eks([0,0,1],-an*w)@R.T
            for k in ('ustbacak','altbacak','ayak'): W[k+t][i]=Mr@W[k+t][i]
    yaz('uc',ortala((W,P)))
    # yerden kalkis: yan yatistan
    d=al('140_03');W,P=d;G=fk(W,P);b=G['boyun'][132]-G['kalca'][132];z=W['kalca'][132][:,2];d=don(d,eks([0,1,0],-np.arctan2(*(lambda q:(q[0],q[2]))(W['kalca'][430][:,2]))));G=fk(*d);print('kalkis bas yonu',(G['boyun'][132]-G['kalca'][132]).round(2),'ust taraf sol mu',(d[0]['kalca'][132][:,0]).round(2));W,P=d;G=fk(W,P);alt=np.min([G[a][:,1] for a in G],0);P=P.copy();P[:,1]+=np.maximum(0,.08-alt);yaz('kalk',ortala(kes((W,P),132,432)))
    d=yon(yere(al('118_05')),55);yaz('sicra',ortala(kes(d,46,100)))
    d=yon(yere(al('143_18')),100);yaz('otur',ortala(kes(d,28,112)));
    W,P,alt=govde(kes(al('90_16'),94,126),False);P[:,1]=np.linspace(.93,.17,len(P))**1.0;G=fk(W,P);alt=np.min([G[a][:,1] for a in G],0);P[:,1]+=np.maximum(0,.09-alt)*.6;yaz('dus',ortala((W,P)))
    d=yon(yere(al('02_01')),20) if 0 else None
    json.dump(dict(kemik=KEM,klip=C),open('public/veri/hareket.json','w'),separators=(',',':'))
# Ziplama ve comelme: var olan dosyaya eklenir.  python3 araclar/hareket_yap.py <bvh klasoru> ek
def alt_(d): W,P=d;G=fk(W,P);return np.min([G[a][:,1]+np.minimum(0,np.einsum('nij,j->ni',W[a],[0,0,.13])[:,1])-.075 for a in ('ayakL','ayakR')],axis=0)
def havasiz(d):  # ucus yuksekligini cikarir: yuksekligi oyun fizigi verir
    a=np.maximum(0,alt_(d));W,P=d;P=P.copy();P[:,1]-=a;return (W,P),a
def cokert(d,dy,on=0.):  # kalcayi dy kadar indirir, ayaklar yerinde kalir (iki kemikli ters kinematik)
    W,P=d;G=fk(W,P);W={k:v.copy() for k,v in W.items()};P=P.copy();P[:,1]-=dy;P[:,2]+=on;G2=fk(W,P);l1=np.linalg.norm(T['altbacakL']);l2=np.linalg.norm(T['ayakL'])
    for t in 'LR':
        for i in range(len(P)):
            h=G2['ustbacak'+t][i];a=G['ayak'+t][i];dz=G['altbacak'+t][i];v=a-h;u=min(np.linalg.norm(v),l1+l2-.004);e=v/np.linalg.norm(v);b=dz-(G['ustbacak'+t][i]+G['ayak'+t][i])/2;b=b+np.array([0,0,.05]);b-=e*(b@e);b/=np.linalg.norm(b);x=(l1*l1-l2*l2+u*u)/(2*u);k=h+e*x+b*np.sqrt(max(0,l1*l1-x*x));a2=h+e*u
            W['ustbacak'+t][i]=hiz(dz-G['ustbacak'+t][i],k-h)@W['ustbacak'+t][i];W['altbacak'+t][i]=hiz(a-dz,a2-k)@W['altbacak'+t][i]
    return W,P
def ek():
    global C;J=json.load(open('public/veri/hareket.json'));C=J['klip']
    d=yon(yere(al('118_05')),55);d=kes(d,46,100);d,a=havasiz(d);h=np.where(a>.03)[0];yaz('zip',ortala(d),kalk=int(h[0]),inis=int(h[-1]));print('   yukseklik',a.max().round(2))
    d=al('75_01');v=d[1][44]-d[1][26];d=don(d,eks([0,1,0],-np.arctan2(v[0],v[2])));d=kes(yere(d),24,50);d,a=havasiz(d);h=np.where(a>.03)[0];print('   kosarak',h,a.round(2));yaz('kzip',ortala(d),kalk=int(h[0]),inis=int(h[-1]))
    d=al('77_14');v=d[1][230]-d[1][150];d=don(d,eks([0,1,0],-np.arctan2(v[0],v[2])));d,yol,b=dongu(yere(d),140,205,26,60);d=solbas(ortala(d));d=cokert(d,.13);W,P=d;W['kafa']=np.array([eks([1,0,0],-.18)@m for m in W['kafa']]);yaz('comyuru',(W,P),adim=round(float(yol/2),3),hiz=round(float(yol/(b[1]/30)),2));print('   ',b)
    json.dump(dict(kemik=KEM,klip=C),open('public/veri/hareket.json','w'),separators=(',',':'))
if __name__=='__main__' and sys.argv[2:]==['ek']: ek()
