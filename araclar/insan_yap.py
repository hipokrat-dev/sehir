"""MakeHuman CC0 temel aginden giyinik, iskeletli, hafif insan modelleri (GLB) uretir.
Kullanim: python3 insan_yap.py <makehuman/data> <cikti klasoru>"""
import sys, json, struct, re, numpy as np, scipy.sparse as sp
D, O = sys.argv[1], sys.argv[2]
V, F, G, g = [], [], [], ''
for l in open(D+'/3dobjs/base.obj'):
    if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
    elif l.startswith('g '): g = l.split()[1]
    elif l.startswith('f '): F.append([int(x.split('/')[0])-1 for x in l.split()[1:]]); G.append(g)
V = np.array(V); G = np.array(G)
def hedef(p):
    T = np.zeros_like(V)
    for l in open(f'{D}/targets/macrodetails/{p}.target'):
        if l[0] == '#' or not l.strip(): continue
        a = l.split(); T[int(a[0])] = [float(x) for x in a[1:4]]
    return T
W = json.load(open(D+'/rigs/default_weights.mhw'))['weights']; R = json.load(open(D+'/rigs/default.mhskel'))
# 163 kemik -> 19 kemik
K = ['kalca','bel','gogus','boyun','kafa']+[k+s for s in 'LR' for k in ('omuz','ustkol','altkol','el','ustbacak','altbacak','ayak')]
UST = {'kalca':None,'bel':'kalca','gogus':'bel','boyun':'gogus','kafa':'boyun'}
for s in 'LR': UST.update({'omuz'+s:'gogus','ustkol'+s:'omuz'+s,'altkol'+s:'ustkol'+s,'el'+s:'altkol'+s,'ustbacak'+s:'kalca','altbacak'+s:'ustbacak'+s,'ayak'+s:'altbacak'+s})
KOK = {'kalca':'spine05','bel':'spine04','gogus':'spine02','boyun':'neck01','kafa':'head'}
for s in 'LR': KOK.update({'omuz'+s:'clavicle.'+s,'ustkol'+s:'upperarm01.'+s,'altkol'+s:'lowerarm01.'+s,'el'+s:'wrist.'+s,'ustbacak'+s:'upperleg01.'+s,'altbacak'+s:'lowerleg01.'+s,'ayak'+s:'foot.'+s})
def esle(b):
    s = b[-1] if b[-2:] in ('.L','.R') else ''
    if b in ('root','spine05'): return 'kalca'
    if b.startswith('pelvis'): return 'kalca'
    if b in ('spine04','spine03'): return 'bel'
    if b.startswith(('spine','breast')): return 'gogus'
    if b.startswith('neck'): return 'boyun'
    if b.startswith(('clavicle','shoulder')): return 'omuz'+s
    if b.startswith('upperarm'): return 'ustkol'+s
    if b.startswith('lowerarm'): return 'altkol'+s
    if b.startswith(('wrist','finger','metacarpal')): return 'el'+s
    if b.startswith('upperleg'): return 'ustbacak'+s
    if b.startswith('lowerleg'): return 'altbacak'+s
    if b.startswith(('foot','toe')): return 'ayak'+s
    return 'kafa'
A = np.zeros((len(V), len(K)))
for b, l in W.items():
    if l: a = np.array(l); np.add.at(A, (a[:,0].astype(int), K.index(esle(b))), a[:,1])
A[A.sum(1) == 0, 4] = 1
A /= A.sum(1, keepdims=True); bas = A.argmax(1)
tri = lambda M: np.array([t for f in M for t in ([f[0],f[1],f[2]],[f[0],f[2],f[3]])] if len(M) and len(M[0]) == 4 else M)
def normal(P, T):
    n = np.cross(P[T[:,1]]-P[T[:,0]], P[T[:,2]]-P[T[:,0]]); N = np.zeros_like(P)
    for i in range(3): np.add.at(N, T[:,i], n)
    return N/np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
def yumusat(P, FF, kez, lam=.5, hiza=None):
    e = np.array([(a,b) for f in FF for a,b in zip(f, list(f[1:])+[f[0]])]); n = len(P)
    M = sp.coo_matrix((np.ones(len(e)*2), (np.r_[e[:,0],e[:,1]], np.r_[e[:,1],e[:,0]])), (n,n)).tocsr(); M.data[:] = 1
    d = np.asarray(M.sum(1)).ravel(); M = sp.diags(1/np.maximum(d,1))@M; w = d > 0; from collections import Counter; ke = Counter(tuple(sorted(q)) for q in e.tolist()); kn = np.unique([q for q, c in ke.items() if c == 1]); sab = P[kn].copy() if len(kn) else None
    if len(kn):  # kenar cizgisini (yaka, kol agzi, paca) kendi uzerinde duzelt
        ye = {int(v): i for i, v in enumerate(kn)}; kb = np.array([[ye[a], ye[b]] for (a, b), c in ke.items() if c == 1]); m2 = sp.coo_matrix((np.ones(len(kb)*2), (np.r_[kb[:,0],kb[:,1]], np.r_[kb[:,1],kb[:,0]])), (len(kn),)*2).tocsr(); m2 = sp.diags(1/np.maximum(np.asarray(m2.sum(1)).ravel(), 1))@m2
        for _ in range(26): sab = sab+.5*(m2@sab-sab)
        if hiza: sab = hiza(kn, sab)
    for _ in range(kez): Q = M@P; P = P.copy(); P[w] += lam*(Q[w]-P[w]); P[kn] = sab if len(kn) else P[kn]
    return P
def yap(ad, cins, kilo, sac, ust, alt, hafif=0):
    P = V.copy()
    P += hedef(f'caucasian-{cins}-young')
    for k, w in kilo.items(): P += w*hedef(f'universal-{cins}-young-averagemuscle-{k}weight')
    P *= .1
    gov = [f for f, gg in zip(F, G) if gg == 'body']; vb = np.unique(gov); taban = P[vb,1].min(); P[:,1] -= taban
    boy = P[vb,1].max(); P *= (1.77 if cins == 'male' else 1.65)/boy
    ek = {k: P[R['joints'][R['bones'][KOK[k]]['head']]].mean(0) for k in K}
    T = tri(gov); Nn = normal(P, T); y = P[:,1]; par = []
    hip, diz, bilek, omz = ek['ustbacakL'][1], ek['altbacakL'][1], ek['ayakL'][1], ek['ustkolL'][1]
    bel_y = ek['bel'][1]+.035
    ad_i = lambda *n: np.isin(bas, [K.index(q) for q in n])
    kol = ad_i('ustkolL','ustkolR'); on = ad_i('altkolL','altkolR'); govde = ad_i('kalca','bel','gogus','omuzL','omuzR')
    kolt = lambda s: np.linalg.norm(P-ek['ustkol'+s], axis=1)/np.linalg.norm(ek['altkol'+s]-ek['ustkol'+s])
    kt = np.where(P[:,0] > 0, kolt('L'), kolt('R'))
    boyun = (y > ek['boyun'][1]+.005) & (np.hypot(P[:,0], P[:,2]-ek['boyun'][2]) < .1)
    if ust == 'kisa': mu = (govde & (y > bel_y-.135) & ~boyun) | (kol & (kt < .62))
    else: mu = (govde & (y > bel_y-.135) & ~boyun) | kol | (on & (np.where(P[:,0]>0, np.linalg.norm(P-ek['elL'],axis=1), np.linalg.norm(P-ek['elR'],axis=1)) > .02))
    bacak = ad_i('ustbacakL','ustbacakR','altbacakL','altbacakR','kalca','bel')
    ma = bacak & (y < bel_y+.02) & (y > (bilek-.012 if alt == 'uzun' else diz+.07))
    my = ad_i('ayakL','ayakR') | (y < bilek+.055)
    kabuk = lambda m: [f for f in gov if all(m[f])]; 
    def ekle(isim, FF, Q):
        if FF: par.append((isim, Q, tri(FF)))
    gizli = np.zeros(len(P), bool)
    for m in (mu, ma, my):
        ic = m.copy()
        for _ in range(1):
            d = np.zeros(len(P), bool)
            for f in gov:
                if not all(ic[f]): d[f] = True
            ic &= ~d
        gizli |= ic
    ekle('ten', [f for f in gov if not all(gizli[f])], P)
    def h_ust(i, s):
        s = s.copy(); kolda = (kt[i] < 1.3) & (np.abs(P[i,0]) > abs(ek['ustkolL'][0])*1.02) & (P[i,1] > bel_y+.05)
        if ust == 'kisa':
            for q in 'LR':
                a, b = ek['ustkol'+q], ek['altkol'+q]; e = (b-a)/np.linalg.norm(b-a); m = kolda & ((P[i,0] > 0) == (q == 'L')); s[m] += ((.6*np.linalg.norm(b-a)-(s[m]-a)@e)[:,None])*e
        alt_ = ~kolda & (P[i,1] < bel_y); s[alt_,1] = bel_y-.13; return s
    def duz(ys): 
        def f(i, s): s = s.copy(); d = np.abs(P[i,1][:,None]-np.array(ys)); s[:,1] = np.array(ys)[d.argmin(1)]; return s
        return f
    Q = yumusat(P, kabuk(mu), 26, .5, h_ust); ekle('ust', kabuk(mu), Q+Nn*np.where(kol|on, .017, np.interp(y, [bel_y-.13, bel_y+.05], [.041, .026]))[:,None])
    Q = yumusat(P, kabuk(ma), 14, .5, duz([bilek-.01, bel_y+.015])); sis = np.interp(y, [bilek, diz, hip, bel_y], [.027, .023, .02, .017]); ekle('alt', kabuk(ma), Q+Nn*sis[:,None])
    Q = yumusat(P, kabuk(my), 130, .6, duz([bilek+.05])); Q = Q+normal(Q, tri(kabuk(my)))*.03; Q[:,1] = np.maximum(Q[:,1], 0); tb = P[:,1] < .02; Q[tb,1] = 0; ekle('ayakkabi', kabuk(my), Q)
    gzm = P[np.unique([f for f, gg in zip(F, G) if gg in ('helper-l-eye','helper-r-eye')])]; gz = gzm[:,1].mean(); onz = gzm[:,2].max()
    tepe = P[vb,1].max(); mk = ek['kafa']
    kafa = ad_i('kafa'); sinir = np.interp(P[:,2], [mk[2]-.06, mk[2]+.03, onz], [gz-.075, gz+.01, gz+.062])
    ms = kafa & (y > sinir) & ~((np.abs(P[:,0]) > .068) & (y < gz+.02) & (y > gz-.06) & (P[:,2] > mk[2]-.03))
    Q = yumusat(P, kabuk(ms), 6); kal = np.interp(y, [gz-.05, gz+.05, tepe], [.006, .014, .022]) if sac == 'kisa' else np.interp(y, [gz, tepe], [.014, .022])
    tut = np.sin(P[:,0]*150+np.sin(P[:,2]*60)*2)*np.sin(P[:,2]*75+P[:,1]*40); ekle('sac', kabuk(ms), Q+Nn*(kal*(1+.42*tut))[:,None])
    if sac != 'kisa':
        hh = [f for f, gg in zip(F, G) if gg == 'helper-hair']; vv = np.unique(hh); alt_s = omz-.02
        m = np.zeros(len(P), bool); m[vv] = (P[vv,1] > alt_s) & ~((P[vv,2] > mk[2]+.045) & (P[vv,1] < gz+.06)); Q = P.copy()
        ekle('sac', [f for f in hh if all(m[f])], Q)
        A[vv] = 0; A[vv, 4] = 1
    gozf = [f for f, gg in zip(F, G) if gg in ('helper-l-eye','helper-r-eye')]; ekle('goz', gozf, P); A[np.unique(gozf)] = 0; A[np.unique(gozf),4] = 1
    # GLB
    buf, bv, ac = b'', [], []
    def koy(a, ct, tp, hed=None, mm=False):
        nonlocal buf
        while len(buf) % 4: buf += b'\0'
        b = a.tobytes(); v = {'buffer':0,'byteOffset':len(buf),'byteLength':len(b)}
        if hed: v['target'] = hed
        bv.append(v); buf += b; x = {'bufferView':len(bv)-1,'componentType':ct,'count':len(a),'type':tp}
        if mm: x['min'] = a.min(0).tolist(); x['max'] = a.max(0).tolist()
        ac.append(x); return len(ac)-1
    ren = {'ten':[.72,.48,.35],'ust':[.25,.35,.5],'alt':[.08,.1,.16],'ayakkabi':[.75,.75,.75],'sac':[.06,.04,.028],'goz':[.85,.85,.85]}
    mats = [{'name':k,'doubleSided':k in ('ust','alt','sac'),'pbrMetallicRoughness':{'baseColorFactor':v+[1],'metallicFactor':0,'roughnessFactor':.55 if k == 'ten' else .85}} for k,v in ren.items()]
    prim = []
    for isim, Q, TT in par:
        A_ = A
        if hafif and len(TT) > 300:
            import fast_simplification as fs; from scipy.spatial import cKDTree
            u0, i0 = np.unique(TT, return_inverse=True); q2, t2 = fs.simplify(Q[u0].astype('f4'), i0.reshape(-1,3).astype('i4'), 1-hafif); A_ = A[u0][cKDTree(Q[u0]).query(q2)[1]]; Q, TT = q2.astype(float), t2
        u, inv = np.unique(TT, return_inverse=True); t = inv.reshape(-1,3); p = Q[u].astype('f4'); n = normal(Q, TT)[u].astype('f4')
        w = A_[u]; o = np.argsort(-w, 1)[:,:4]; ww = np.take_along_axis(w, o, 1); ww /= ww.sum(1, keepdims=True)
        prim.append({'attributes':{'POSITION':koy(p,5126,'VEC3',34962,True),'NORMAL':koy(n,5126,'VEC3',34962),'JOINTS_0':koy(o.astype('u1'),5121,'VEC4',34962),'WEIGHTS_0':koy(ww.astype('f4'),5126,'VEC4',34962)},'indices':koy(t.ravel().astype('u2'),5123,'SCALAR',34963),'material':list(ren).index(isim)})
    ibm = np.tile(np.eye(4,dtype='f4'), (len(K),1,1))
    for i,k in enumerate(K): ibm[i,3,:3] = -ek[k]
    ib = koy(ibm.reshape(-1,16), 5126, 'MAT4')
    nodes = [{'name':k,'translation':(ek[k]-(ek[UST[k]] if UST[k] else 0)).tolist()} for k in K]
    for i,k in enumerate(K):
        c = [j for j,q in enumerate(K) if UST[q] == k]
        if c: nodes[i]['children'] = c
    nodes += [{'name':'govde','mesh':0,'skin':0}]
    J = {'asset':{'version':'2.0','generator':'sehir insan_yap (MakeHuman CC0)'},'scene':0,'scenes':[{'nodes':[0,len(K)]}],'nodes':nodes,'meshes':[{'primitives':prim}],'skins':[{'joints':list(range(len(K))),'inverseBindMatrices':ib,'skeleton':0}],'materials':mats,'accessors':ac,'bufferViews':bv,'buffers':[{'byteLength':len(buf)}]}
    j = json.dumps(J).encode(); j += b' '*(-len(j)%4); buf += b'\0'*(-len(buf)%4)
    open(f'{O}/{ad}.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(j)+len(buf))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(buf),b'BIN\0')+buf)
    print(ad, len(buf)//1024, 'KB', sum(len(t) for _,_,t in par), 'ucgen')
A0 = A.copy()
for a in [('adam1','male',{'average':1},'kisa','kisa','uzun'),('adam2','male',{'average':.45,'max':.55},'kisa','uzun','uzun'),('kadin1','female',{'average':1},'uzun','kisa','uzun'),('kadin2','female',{'average':.7,'max':.3},'uzun','uzun','uzun')]:
    A = A0.copy(); yap(*a); A = A0.copy(); yap(a[0]+'_h', *a[1:], hafif=.2)
