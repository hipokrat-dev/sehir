# Şehir: Özlüce

Bursa Nilüfer'de Özlüce Bulvarı ile Ayvalıdere arasının, tarayıcıda gezilebilen 3B modeli. Yürüyüş, koşu, araba, scooter, bisiklet, kaykay, trafik, yayalar, akan gün, dere kıyısı, kapalı tur, adres arama ve yol tarifi, taksi, drone ve içine girilen 170'ten fazla dükkân vardır.

## Çalıştırma
    npm install
    npm run dev      # geliştirme
    npm run build    # yayın dosyaları: dist/

## Kumanda
W A S D ya da oklar: yürü, sür. Shift: koş. E: mekâna gir, otur, ye, iç; araca bin, in. F: yakındaki araca bin (araca tıklamak da olur). R: araç çağır. N: adres yaz, seni götürsün. G: drone; boşluk yükselir, Shift alçalır, E bulunduğu yere indirir, Esc geri çağırır. Boşluk: fren, kaykayda zıpla. Masada hareket tuşu: kalk. Menüde 1-9 ve Enter. Fare: etrafa bak. Telefonda ekrandaki düğmeler kullanılır.

Adrese eklenebilenler: `?saat=aksam|gunduz|0-24` ve `?kalite=0|1|2`.

## Gerçek ve temsilî olanlar
Yollar, bina izleri, kat yükseklikleri (haritada varsa) ve mekân adları harita verisindendir. Cepheler, park eden araçlar, trafik ışığı süreleri ve insanlar temsilîdir. Harita verisinde olmayan dükkânların yerleri Google Haritalar'a bakılarak yaklaşık girildi. Cephe tipleri sokak görünümünde görülen bina türlerinden esinlenir; hiçbir fotoğraf ya da doku kopyalanmadı. Kat sayısı bilinmeyen 203 binada komşulara göre tahmindir. Dükkân içleri ve menüler temsilîdir. Kapı numarası aramasının sonucu, bilinen komşu numaralardan tahmindir.

## Dosyalar
`src/dukkanlar.js`: haritaya eklenen dükkânlar ve adresler. `src/mekanlar.js`: iç mekân tanımları, renkler, menüler. `src/mekan.js`: iç mekân ve garson. `src/tur.js`: tur durakları. `src/gok.js`: saat ve ışık. `src/dere.js`: dere kıyısı. `src/bina.js`: cepheler ve vitrinler. `src/ara.js`: adres arama. `src/yolbul.js`, `src/nav.js`: yol bulma, taksi. `src/drone.js`: drone.

## Kaynaklar
- Harita: © OpenStreetMap katkıcıları, ODbL. `araclar/harita_yap.py` ile `public/veri/harita.json` üretilir.
- İnsan modelleri: MakeHuman temel ağı (CC0). `araclar/insan_yap.py` ile üretilir.
- Diğer bütün modeller ve dokular kodla çizilir. Mekân adları düz yazıdır, logo kullanılmaz.
