# Şehir: Özlüce

Bursa Nilüfer'de Özlüce Bulvarı ile Ayvalıdere arasının, tarayıcıda gezilebilen 3B modeli. Yürüyüş, koşu, araba, scooter, bisiklet, kaykay, trafik, yayalar, akan gün, dere kıyısı, kapalı tur ve içine girilen beş mekân vardır.

## Çalıştırma
    npm install
    npm run dev      # geliştirme
    npm run build    # yayın dosyaları: dist/

## Kumanda
W A S D ya da oklar: yürü, sür. Shift: koş. E: araca bin, in; mekâna gir, otur, ye, iç. Boşluk: fren, kaykayda zıpla. Masada hareket tuşu: kalk. Menüde 1-9 ve Enter. Fare: etrafa bak. Telefonda ekrandaki düğmeler kullanılır.

Adrese eklenebilenler: `?saat=aksam|gunduz|0-24` ve `?kalite=0|1|2`.

## Gerçek ve temsilî olanlar
Yollar, bina izleri, kat yükseklikleri (haritada varsa) ve mekân adları harita verisindendir. Cepheler, park eden araçlar, trafik ışığı süreleri ve insanlar temsilîdir. Beş mekânın içi ve menüsü de temsilîdir: Özlüce şubelerinin gerçek menüsü ve iç görünümü doğrulanamadı, oyunda da böyle yazar. Durak, Orhan Aspava ve Pablo haritada kayıtlı değildir; yerleri adreslerine göre yaklaşıktır.

## Dosyalar
`src/mekanlar.js`: mekân kapıları, renkler, menüler. `src/mekan.js`: iç mekân ve garson. `src/tur.js`: tur durakları. `src/gok.js`: saat ve ışık. `src/dere.js`: dere kıyısı.

## Kaynaklar
- Harita: © OpenStreetMap katkıcıları, ODbL. `araclar/harita_yap.py` ile `public/veri/harita.json` üretilir.
- İnsan modelleri: MakeHuman temel ağı (CC0). `araclar/insan_yap.py` ile üretilir.
- Diğer bütün modeller ve dokular kodla çizilir. Mekân adları düz yazıdır, logo kullanılmaz.
