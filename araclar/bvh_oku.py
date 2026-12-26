import numpy as np
def rot(ax,a):
    c,s=np.cos(a),np.sin(a);o=np.zeros(a.shape);i=np.ones(a.shape)
    m={'X':[[i,o,o],[o,c,-s],[o,s,c]],'Y':[[c,o,s],[o,i,o],[-s,o,c]],'Z':[[c,-s,o],[s,c,o],[o,o,i]]}[ax]
    return np.moveaxis(np.array(m),[0,1],[-2,-1])
def oku(p,atla=4):
    L=open(p).read().split('MOTION');J=[];st=[];son=None
    for l in L[0].split('\n'):
        w=l.split()
        if not w: continue
        if w[0] in('ROOT','JOINT'): J.append(dict(ad=w[1],ata=st[-1] if st else -1,of=None,ch=[]));son=len(J)-1
        elif w[0]=='End': son=None;st.append(None);uc=J[[x for x in st if x is not None][-1]]
        elif w[0]=='{':
            if son is not None: st.append(son);son=None
        elif w[0]=='}': st.pop()
        elif w[0]=='OFFSET':
            v=np.array([float(x) for x in w[1:]])
            if st[-1] is None: uc['uc']=v
            else: J[st[-1]]['of']=v
        elif w[0]=='CHANNELS': J[st[-1]]['ch']=w[2:]
    M=L[1].strip().split('\n');n=int(M[0].split()[1]);D=np.array([[float(x) for x in l.split()] for l in M[2:2+n]])[::atla];k=0;R=[];P=[]
    for j in J:
        m=np.broadcast_to(np.eye(3),(len(D),3,3));t=np.broadcast_to(j['of'],(len(D),3)).copy()
        for c in j['ch']:
            v=D[:,k];k+=1
            if 'pos' in c: 
                if j['ata']<0: t[:,'XYZ'.index(c[0])]=v
            else: m=m@rot(c[0],np.radians(v))
        a=j['ata']
        if a<0: R.append(m);P.append(t)
        else: R.append(R[a]@m);P.append(P[a]+np.einsum('nij,nj->ni',R[a],t))
    return J,np.array(R).swapaxes(0,1),np.array(P).swapaxes(0,1)   # kare,eklem ; 30 kare/sn (atla=4)
