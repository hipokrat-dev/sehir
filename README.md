# Şehir: Özlüce

Bursa Nilüfer'de Özlüce Bulvarı ile Ayvalıdere arasının, tarayıcıda gezilebilen 3B modeli. Şu anki aşama: **yürüme, araba ve scooter sürüşü, trafik ışıkları, yayalar**.

## Çalıştırma
    npm install
    npm run dev      # geliştirme
    npm run build    # yayın dosyaları: dist/

## Kumanda
W A S D ya da oklar: yürü, sür. Shift: koş. E: bin, in. Boşluk: fren. Fare: etrafa bak. Telefonda ekrandaki düğmeler kullanılır.

Adrese eklenebilenler: `?saat=aksam|gunduz` ve `?kalite=0|1|2`.

## Gerçek ve temsilî olanlar
Yollar, bina izleri, kat yükseklikleri (haritada varsa) ve mekân adları harita verisindendir. Cepheler, park eden araçlar, trafik ışığı süreleri ve insanlar temsilîdir.

## Kaynaklar
- Harita: © OpenStreetMap katkıcıları, ODbL. `araclar/harita_yap.py` ile `public/veri/harita.json` üretilir.
- İnsan modelleri: MakeHuman temel ağı (CC0). `araclar/insan_yap.py` ile üretilir.
- Diğer bütün modeller ve dokular kodla çizilir. Mekân adları düz yazıdır, logo kullanılmaz.
