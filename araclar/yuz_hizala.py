"""Uretilen kurgusal yuz gorselini (onden, yandan) kafa modelinin olculerine burusturur: yuz_hizala.py on.jpg yan.jpg cikti.jpg"""
import sys, cv2, numpy as np
from scipy.interpolate import RBFInterpolator
def bur(im, src, dst):
    h, w = im.shape[:2]; kose = [(-200,-200),(1224,-200),(-200,1224),(1224,1224)]; A = np.polyfit([d[0] for d in dst],[s[0] for s in src],1); B = np.polyfit([d[1] for d in dst],[s[1] for s in src],1)
    s = np.array(list(src)+[(np.polyval(A,x),np.polyval(B,y)) for x,y in kose], float); d = np.array(list(dst)+kose, float)
    f = RBFInterpolator(d, s, kernel='thin_plate_spline', smoothing=4); gx, gy = np.meshgrid(np.arange(0,1024,8), np.arange(0,1024,8)); m = f(np.c_[gx.ravel(),gy.ravel()]).reshape(gx.shape+(2,)).astype('float32')
    m = cv2.resize(m, (1024,1024), interpolation=cv2.INTER_CUBIC); T = np.arange(1024)/8.; mx, my = np.meshgrid(T.astype('float32'), T.astype('float32')); m2 = cv2.remap(f(np.c_[gx.ravel(),gy.ravel()]).reshape(gx.shape+(2,)).astype('float32'), mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    return cv2.remap(im, m2[...,0], m2[...,1], cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE)
on, yan = cv2.imread(sys.argv[1]), cv2.imread(sys.argv[2])
O = [((437,581),(413,498)),((665,579),(610,498)),((487,588),(448,503)),((612,588),(575,503)),((382,578),(377,495)),((714,578),(648,495)),((437,562),(413,484)),((665,560),(610,484)),((437,600),(413,513)),((665,599),(610,513)),((551,752),(512,628)),((482,722),(462,612)),((622,722),(562,612)),((448,815),(432,712)),((655,812),(592,712)),((551,797),(512,690)),((551,822),(512,710)),((551,857),(512,746)),((551,1012),(512,862)),((425,522),(418,450)),((680,520),(606,450)),((551,322),(512,284)),((240,610),(243,500)),((868,610),(781,500)),((290,750),(280,628)),((815,745),(744,628)),((325,815),(330,712)),((780,815),(694,712)),((551,110),(512,105)),((551,640),(512,545))]
Y = [((38,715),(14,605)),((158,590),(111,497)),((160,825),(106,712)),((92,815),(54,702)),((108,930),(81,790)),((200,1000),(156,850)),((495,650),(401,545)),((505,548),(396,466)),((460,757),(381,622)),((432,640),(364,540)),((562,620),(443,520)),((130,530),(76,442)),((155,320),(106,285)),((700,840),(606,612)),((395,870),(300,760)),((815,480),(711,405)),((480,125),(376,100)),((305,1010),(272,868))]
a = bur(on, *zip(*O)); b = bur(yan, *zip(*Y))
# Arka plani disari tasmayacak bicimde en yakin yuz/sac rengiyle doldur
def doldur(im):
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); bg = ((hsv[...,1] < 34) & (hsv[...,2] > 80) & (hsv[...,2] < 185)).astype('uint8'); bg = cv2.morphologyEx(bg, cv2.MORPH_OPEN, np.ones((5,5),'uint8')); k, l, s, _ = cv2.connectedComponentsWithStats(bg); m = np.zeros_like(bg)
    for i in range(1, k):
        if s[i,4] > 15000: m[l == i] = 1
    m = cv2.dilate(m, np.ones((17,17),'uint8')); d, lab = cv2.distanceTransformWithLabels(m, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); ys, xs = np.where(m == 0); L = lab[ys, xs]; t = np.zeros((lab.max()+1, 3), 'uint8'); t[L] = im[ys, xs]; o = im.copy(); o[m == 1] = t[lab[m == 1]]; y = cv2.GaussianBlur(o, (0,0), 9); o[m == 1] = y[m == 1]; return o
a, b = doldur(a), doldur(b)
# Iki gorunumun ten rengini esitle (yanak)
ca, cb = a[560:600, 345:390].reshape(-1,3).mean(0), b[560:600, 200:250].reshape(-1,3).mean(0); b = np.clip(b*(ca/cb), 0, 255).astype('uint8')
# Dusuk frekansli isik farkini yumusat
def duzle(im): L = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype('float32')+8; G = cv2.GaussianBlur(L, (0,0), 120); return np.clip(im*((G[300:700,300:700].mean()/G)**.3)[...,None], 0, 255).astype('uint8')
a, b = duzle(a), duzle(b); al = a[330:430, 420:600].reshape(-1,3).mean(0); bo = b[880:930, 330:480].reshape(-1,3).mean(0); print('alin', al[::-1], 'boyun', bo[::-1])
cv2.imwrite(sys.argv[3], np.hstack([a, b]), [1, 86])
