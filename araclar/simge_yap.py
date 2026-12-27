"""Uygulama simgelerini cizer: site/simge-*.png"""
from fontTools.ttLib import TTFont
from PIL import Image,ImageDraw,ImageFont
import random
f=TTFont('public/veri/anton.woff2'); f.flavor=None; f.save('/tmp/anton.ttf')
def yap(n,oran):   # oran: harfin payi (maskeli simgede kenar bosluk kalir)
    S=1024; im=Image.new('RGB',(S,S)); d=ImageDraw.Draw(im)
    for y in range(S):
        k=min(1,max(0,(y/S-.18)/.6))**1.6; d.line([(0,y),(S,y)],fill=tuple(int(a+(b-a)*k) for a,b in zip((16,30,52),(214,120,52))))
    r=random.Random(7); x=-20
    while x<S:
        w=r.randint(90,170); t=S-250-r.randint(250,470)*.55; d.rectangle([x,t,x+w,S],fill=(13,22,36))
        for wx in range(int(x)+18,int(x)+w-24,34):
            for wy in range(int(t)+24,S-300,46):
                if r.random()<.45: d.rectangle([wx,wy,wx+14,wy+20],fill=(255,206,122))
        x+=w+r.randint(4,16)
    d.polygon([(0,S),(S,S),(S*.62,S-270),(S*.38,S-270)],fill=(28,34,42))
    for i in range(4):
        a=i/4; y=S-20-a*240; h=46*(1-a*.7); w=13*(1-a*.65); d.polygon([(S/2-w,y),(S/2+w,y),(S/2+w*.8,y-h),(S/2-w*.8,y-h)],fill=(255,214,120))
    ft=ImageFont.truetype('/tmp/anton.ttf',int(640*oran)); b=d.textbbox((0,0),'Ö',font=ft); X=S/2-(b[0]+b[2])/2; Y=S*.45-(b[1]+b[3])/2
    d.text((X+10,Y+14),'Ö',font=ft,fill=(8,14,24)); d.text((X,Y),'Ö',font=ft,fill=(255,226,166),stroke_width=10,stroke_fill=(8,14,24))
    return im.resize((n,n),Image.LANCZOS)
for n,o,a in [(180,1,'180'),(192,1,'192'),(512,1,'512'),(512,.8,'maske')]: yap(n,o).convert('P',palette=Image.ADAPTIVE,colors=128).save(f'site/simge-{a}.png',optimize=True)
