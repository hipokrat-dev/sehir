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

## Begümkent ve köprüler
Begümkent Sitesi'nin blok yerleri, havuzu, tenis kortu ve parkı uydu görüntüsüne; giriş kemeri ve cephe renkleri sokak görünümüne bakılarak kendi modellerimizle kuruldu. Güvenlikle konuşunca bariyer açılır. Havuzda ve derede yüzülür: suya yürümek yeter, kıyıya yürüyünce çıkılır. Ayvalıdere'nin iki yaya köprüsü 30 m x 3,5 m, beyaz çelik kirişli ve ahşap döşemelidir (kaynak: Bursa Büyükşehir Belediyesi haberleri). Köprü süslemesi ve ölçülerin ayrıntısı yaklaşıktır.

## Halı saha
Begümkent'in batısındaki Saraylar Halı Saha. Yeri ve ölçüsü harita verisinden; şeritli çim, tel kafes, projektörler, kulüp binası ve dama zemin uydu ve sokak görüntülerine bakılarak Blender'da modellendi (`araclar/saha_yap.py`). Brandalardaki yazılar temsilîdir. `src/futbol/fizik.js`: top fiziği (yerçekimi, hıza bağlı hava direnci, falso, sekme, yuvarlanma, direk, ağ, tel). `src/futbol/mac.js`: bire bir maç motoru (müdahale, çalım, faul, penaltı, kaleci). `src/futbol/mod.js`: ekran, kamera, çevrimiçi maç. `src/futbol/bag.js`: iki tarayıcı arasında WebRTC.
Kumanda: W A S D koş, Shift depar, Boşluk şut ya da topa gir, E plase ya da kayarak gir, Q çalım, F aşırtma, 1-7 şut türü (normal, sert, iç falso, dış falso, düşen, titreyen, aşırtma), vuruştan sonra yön tuşu topa eğim verir, V kamera, Esc çık.

## Girişli yayın
`site/`: PHP giriş sistemi, yönetim paneli ve maç daveti. Veriler sunucuda, yayın klasörünün dışındaki `ozluce_veri` içinde tutulur. `araclar/yayinla.sh` derler ve `yayin` dalına koyar; sunucu bu daldan çekilir.

## Yol ve dükkân doğruluğu
Yollar OpenStreetMap verisidir; Google Haritalar ekran görüntüsüyle üst üste konup karşılaştırıldı. Dükkân kapıları, harita noktasına en yakın bina cephesine yerleştirilir.

## Dosyalar
`src/begum.js`: Begümkent ve yaya köprüleri.
`src/dukkanlar.js`: haritaya eklenen dükkânlar ve adresler. `src/mekanlar.js`: iç mekân tanımları, renkler, menüler. `src/mekan.js`: iç mekân ve garson. `src/tur.js`: tur durakları. `src/gok.js`: saat ve ışık. `src/dere.js`: dere kıyısı. `src/bina.js`: cepheler ve vitrinler. `src/ara.js`: adres arama. `src/yolbul.js`, `src/nav.js`: yol bulma, taksi. `src/drone.js`: drone.

## Kaynaklar
- Harita: © OpenStreetMap katkıcıları, ODbL. `araclar/harita_yap.py` ile `public/veri/harita.json` üretilir.
- İnsan modelleri: MakeHuman temel ağı (CC0). `araclar/insan_yap.py` ile üretilir.
- Oyuncunun yüzü: Higgsfield ile üretilmiş, oyun karakteri tarzında kurgusal bir yüz. `araclar/yuz_hizala.py` ile modele hizalanır (`public/model/yuz.jpg`).
- Diğer bütün modeller ve dokular kodla çizilir. Mekân adları düz yazıdır, logo kullanılmaz.

## Uygulama olarak yükleme (PWA)
`site/uygulama.json`, `site/kur.js`, `site/calis.js`, simgeler `araclar/simge_yap.py`. Telefon arayüzü `src/telefon.js`, tam ekran `src/tamekran.js`.
