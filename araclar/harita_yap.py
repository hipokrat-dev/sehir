"""OSM ham verisini (ozluce-osm.json) metre koordinatli oyun haritasina cevirir.
x dogu, z guney (+), baslangic 28.9143 D 40.2220 K. Kaynak: OpenStreetMap katkicilari, ODbL."""
import json, math, sys
from shapely.geometry import LineString, Polygon, Point, box, MultiPolygon
from shapely.ops import unary_union
from shapely import make_valid
d = json.load(open(sys.argv[1])); LO, LA = 28.9143, 40.2220; kx = 111320*math.cos(math.radians(LA)); ky = 110574
P = lambda p: ((p[0]-LO)*kx, -(p[1]-LA)*ky); r2 = lambda v: round(v, 2)
SINIR = box(-560, -620, 330, 260)
def polis(g):
    if g.is_empty: return []
    g = [g] if g.geom_type == 'Polygon' else [q for q in getattr(g, 'geoms', []) if q.geom_type == 'Polygon']
    return [q for q in g if q.area > .5]
def yaz(q): return [[[r2(a), r2(b)] for a, b in q.exterior.coords[:-1]]]+[[[r2(a), r2(b)] for a, b in i.coords[:-1]] for i in q.interiors]
def sayi(v):
    try: return float(str(v).split()[0].replace(',', '.'))
    except Exception: return None
def yuk(t): return sayi(t.get('height')) or (sayi(t.get('building:levels')) or 0)*3.1 or None
W = {'secondary':10.2, 'tertiary':8.2, 'residential':6.6, 'unclassified':6.6, 'service':4.2, 'living_street':5, 'secondary_link':5, 'tertiary_link':5, 'primary':11, 'trunk':11}
yol, yaya, bis, cim, park, su, saha, meydan, otopark, bina, parca = [], [], [], [], [], [], [], [], [], [], []; merkez = []; ray = []
for w in d['yol']:
    t = w['t']; g = [P(p) for p in w['g']]
    if len(g) < 2: continue
    h = t.get('highway'); kapali = len(g) > 3 and g[0] == g[-1]
    if h in W:
        en = sayi(t.get('width')) or (float(t['lanes'])*3.4 if t.get('lanes', '').isdigit() and h != 'service' else W[h])
        if t.get('oneway') == 'yes' and h == 'residential': en = min(en, 5.5)
        l = LineString(g)
        if l.intersects(SINIR): yol.append(l.buffer(en/2, cap_style=1)); merkez.append({'id':w['id'], 't':h, 'ad':t.get('name'), 'en':r2(en), 'tek':t.get('oneway') == 'yes', 'g':[[r2(a), r2(b)] for a, b in g], 'n':w['n']})
    elif h in ('footway','path','pedestrian','steps'):
        if kapali and t.get('area') == 'yes': meydan.append(make_valid(Polygon(g)))
        elif t.get('footway') != 'crossing': yaya.append(LineString(g).buffer(1.5))
    elif h == 'cycleway': bis.append(LineString(g).buffer(1.3))
    elif t.get('railway') in ('light_rail','subway','rail','tram') and t.get('tunnel') != 'yes': ray.append([[r2(a), r2(b)] for a, b in g])
    elif t.get('waterway') in ('river','stream') and LineString(g).intersects(SINIR): su.append(LineString(g).buffer(7))
    if kapali:
        q = make_valid(Polygon(g))
        if not q.intersects(SINIR): continue
        if t.get('building') and t['building'] != 'no': bina.append((w['id'], q, t))
        elif t.get('building:part'): parca.append((w['id'], q, t))
        elif t.get('natural') == 'water': su.append(q)
        elif t.get('leisure') == 'park': park.append(q)
        elif t.get('leisure') in ('pitch','playground','fitness_station','track'): saha.append((q, t.get('sport') or t['leisure']))
        elif t.get('landuse') in ('grass','flowerbed','farmland','meadow') or t.get('natural') in ('scrub','grassland'): cim.append(q)
        elif t.get('amenity') == 'parking': otopark.append(q)
U = lambda a: unary_union(a) if a else Polygon()
B = U([q for _, q, _ in bina]); Y = U(yol).buffer(3).buffer(-3).intersection(SINIR); S = U(su).difference(Y)
bulvar = U([LineString(m['g']) for m in merkez if m['t'] in ('secondary','tertiary')])
kal = U(yaya+[Y.buffer(2.2)]+[bulvar.buffer(27)]+meydan).intersection(SINIR).difference(Y)
C = U(cim).difference(Y); orta = U([LineString(m['g']) for m in merkez if m['t'] == 'secondary']).buffer(7.5).buffer(-7.4)
kal = kal.difference(C).difference(U(park).difference(U(yaya).buffer(.1))).difference(S)
E = lambda g: [yaz(q) for q in polis(g.simplify(.08))]
bin_ = []
for i, q, t in bina:
    pr = [(q2, t2) for _, q2, t2 in parca if q2.intersection(q).area > .6*q2.area]
    en = max([yuk(t2) or 0 for _, t2 in pr]+[yuk(t) or 0])
    bin_ += [{'id':i, 'g':yaz(p)[0], 'h':r2(yuk(t) or en) or None, 'tur':t['building'], 'ad':t.get('name'), 'parca':[{'g':yaz(k)[0], 'h':yuk(t2), 'min':sayi(t2.get('min_height')), 'tur':t2['building:part']} for q2, t2 in pr if yuk(t2) for k in polis(q2)]} for p in polis(q)[:1]]
N = d['nokta']; nk = lambda f: [[r2(a) for a in P(n['p'])] for n in N if f(n['t']) and SINIR.contains(Point(P(n['p'])))]
duk = [{'p':[r2(a) for a in P(n['p'])], 'ad':n['t']['name'], 'tur':n['t'].get('shop') or n['t'].get('amenity') or n['t'].get('office') or n['t'].get('healthcare'), 'mutfak':n['t'].get('cuisine'), 'kat':n['t'].get('level')} for n in N if n['t'].get('name') and (n['t'].get('shop') or n['t'].get('amenity') or n['t'].get('office') or n['t'].get('healthcare')) and SINIR.contains(Point(P(n['p'])))]
o = {'kaynak':'© OpenStreetMap katkıcıları (ODbL)', 'baslangic':[LO, LA], 'yol':E(Y), 'kaldirim':E(kal), 'cim':E(C), 'park':E(U(park).difference(Y)), 'su':E(S), 'saha':[{'g':yaz(p), 'tur':s} for q, s in saha for p in polis(q)], 'otopark':E(U(otopark).difference(Y)), 'merkez':merkez, 'bina':bin_, 'agac':nk(lambda t: t.get('natural') == 'tree'), 'isik':nk(lambda t: t.get('highway') == 'traffic_signals'), 'gecit':nk(lambda t: t.get('highway') == 'crossing'), 'dukkan':duk, 'ray':ray}
json.dump(o, open(sys.argv[2], 'w'), ensure_ascii=False, separators=(',', ':'))
print({k:len(v) for k, v in o.items()}, 'yuksekligi belli', sum(1 for b in bin_ if b['h']))
q = box(20, -400, 110, -270)
for m in merkez:
    l = LineString(m['g'])
    if l.intersects(q): print(m['t'], m['ad'], m['en'], [tuple(round(v,1) for v in c) for g in ([l.intersection(q)] if l.intersection(q).geom_type=='LineString' else l.intersection(q).geoms) for c in g.coords])
print('agac', [a for a in o['agac'] if q.contains(Point(a))]); print('gecit', [a for a in o['gecit'] if q.contains(Point(a))], 'isik', [a for a in o['isik'] if q.contains(Point(a))])
print('cim', [[round(v) for v in p.bounds] for p in polis(C) if p.intersects(q)]); print('yaya', [[round(v,1) for v in p.bounds] for p in yaya if p.intersects(q)])
