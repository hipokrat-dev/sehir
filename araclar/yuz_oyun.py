"""Hizalanmis yuz dokusunu el boyamasi oyun karakteri dokusuna cevirir: yuz_oyun.py yuz.jpg cikti.jpg"""
import sys, cv2, numpy as np
a = cv2.imread(sys.argv[1]); b = a.copy()
for _ in range(3): b = cv2.bilateralFilter(b, 13, 34, 11)
b = cv2.pyrMeanShiftFiltering(b, 12, 26, maxLevel=2)
for _ in range(2): b = cv2.bilateralFilter(b, 9, 26, 7)
L = cv2.cvtColor(b, cv2.COLOR_BGR2LAB).astype('float32')
# Teni tek tona yaklastir, kil bolgelerini tek koyu renkte topla
h, w = L.shape[:2]; y, x = np.mgrid[0:h, 0:w]; l = L[...,0]
ten = cv2.GaussianBlur(((l > 112) & (L[...,1] > 132)).astype('float32'), (0,0), 3)
kil = cv2.GaussianBlur((l < 88).astype('float32'), (0,0), 2.2)
hedef = np.array([176, 143, 151], 'float32'); L = L + (hedef - L)*(ten*np.array([.0,.0,.0]).max()+ten*.52)[...,None]
kr = np.array([48, 132, 135], 'float32'); L = L + (kr - L)*(kil*.55)[...,None]
o = cv2.cvtColor(np.clip(L, 0, 255).astype('uint8'), cv2.COLOR_LAB2BGR)
# Yanaklara hafif renk, dudaga net ton
def leke(cx, cy, rx, ry, renk, k):
    global o; m = np.exp(-(((x-cx)/rx)**2+((y-cy)/ry)**2)*1.4)[...,None]*k*ten[...,None]; o = (o*(1-m)+np.array(renk)*m).astype('uint8')
for cx in (372, 652): leke(cx, 590, 62, 46, (112,128,222), .3)
leke(512, 600, 40, 30, (118,134,218), .22); leke(1024+215, 590, 70, 50, (112,128,222), .26)
leke(512, 728, 74, 17, (104,96,190), .5)
# Oyun gozu: parlak ak, iri iris, isik noktasi, koyu ust kapak
S = 4; g = cv2.resize(o[440:560, 340:690], None, fx=S, fy=S, interpolation=cv2.INTER_CUBIC)
for ex in (413, 610):
    c = (int((ex-340)*S), int((499-440)*S)); t = 1 if ex > 512 else -1
    m = np.zeros(g.shape[:2], 'uint8'); cv2.ellipse(m, c, (36*S, 17*S), 4*t, 0, 360, 255, -1, cv2.LINE_AA); al = (cv2.GaussianBlur(m, (0,0), 4)/255.)[...,None]
    e = g.copy(); e[:] = (228,232,236); cv2.circle(e, c, 16*S, (38,58,92), -1, cv2.LINE_AA); cv2.circle(e, (c[0], c[1]+3*S), 11*S, (62,98,150), -1, cv2.LINE_AA); e = cv2.GaussianBlur(e, (0,0), 5); cv2.circle(e, c, 16*S, (22,32,50), 2*S, cv2.LINE_AA); cv2.circle(e, c, 7*S, (12,14,20), -1, cv2.LINE_AA); cv2.circle(e, (c[0]+5*S, c[1]-6*S), 4*S, (255,255,255), -1, cv2.LINE_AA)
    yy = np.arange(g.shape[0])[:, None]; e = (e*np.clip(.62+(yy-(c[1]-17*S))/(20.*S), .62, 1)[..., None]).astype('uint8'); g = (g*(1-al)+e*al).astype('uint8')
    cv2.ellipse(g, c, (37*S, 18*S), 4*t, 190, 350, (26,28,34), 3*S, cv2.LINE_AA)
o[440:560, 340:690] = cv2.resize(g, (350,120), interpolation=cv2.INTER_AREA)
cv2.imwrite(sys.argv[2], o, [1, 88])
