// Urunlerin oyun ici fiyati (gercek fiyat degildir), enerjisi ve beslenme cinsi: hizli | duzgun | tatli | icecek
const T = { kupa: [30, 10, 'icecek'], uzun: [28, 11, 'icecek'], cay: [8, 6, 'icecek'], ayran: [14, 13, 'icecek'], sise: [10, 8, 'icecek'],
  sandvic: [48, 34, 'duzgun'], durum: [62, 46, 'hizli'], lahmacun: [44, 34, 'duzgun'], corba: [34, 30, 'duzgun'], iskender: [95, 60, 'duzgun'], salata: [46, 32, 'duzgun'],
  burger: [78, 54, 'hizli'], patates: [36, 24, 'hizli'], halka: [38, 24, 'hizli'], pizza: [84, 56, 'hizli'],
  dilim: [46, 22, 'tatli'], cheesecake: [48, 22, 'tatli'], kase: [40, 24, 'tatli'], kurabiye: [30, 18, 'tatli'], kruvasan: [34, 22, 'tatli'], makaron: [40, 16, 'tatli'], ekler: [38, 20, 'tatli'], simit: [12, 20, 'duzgun'],
  evtabak: [70, 50, 'duzgun'], elma: [16, 16, 'duzgun'], paket: [24, 0, ''], kutu: [30, 0, ''], kagit: [0, 0, ''] };
const AD = { 'Menemen': [54, 40, 'duzgun'], 'Izgara Tavuk ve Salata': [82, 56, 'duzgun'], 'Sebzeli Pilav': [0, 48, 'duzgun'], 'Meyveli Yoğurt': [38, 26, 'duzgun'], 'Kuru Fasulye ve Pilav': [68, 54, 'duzgun'], 'Izgara Köfte Tabağı': [88, 58, 'duzgun'], 'Zeytinyağlı Tabak': [62, 44, 'duzgun'], 'Ev Çorbası': [32, 30, 'duzgun'], 'Makarna': [58, 42, 'duzgun'], 'Meyveli Kase': [44, 26, 'duzgun'], 'Serpme Kahvaltı': [85, 55, 'duzgun'], 'Kola': [18, 16, 'icecek', 1], 'Su': [6, 8, 'icecek'], 'Süt': [18, 16, 'duzgun'], 'Ekmek': [10, 20, 'duzgun'], 'Çikolata': [16, 14, 'tatli'], 'Hazır Noodle': [26, 24, 'hizli'], 'Pirinç Üçgeni': [22, 20, 'duzgun'], 'Oyuncak Top': [24, 0, ''], 'Çikolata Tabağı': [44, 20, 'tatli'], 'Atıştırma Sepeti': [66, 44, 'hizli'], 'Döner Tabağı': [88, 56, 'hizli'], 'Sıcak Çikolata': [36, 12, 'tatli'] };
// Sivi mi: icecekler enerjiyi hemen, yiyecekler sindirildikce verir
export const sivi = u => ['kupa', 'uzun', 'cay', 'ayran', 'sise'].includes(u.tip) && besin(u).enerji > 0;
export const saglikli = u => besin(u).cins === 'duzgun';
export const besin = u => { if (u.fiyat != null) return { fiyat: u.fiyat, enerji: 0, cins: '' }; const [f, e, c, s] = AD[u.ad] || T[u.tip] || [20, 0, '']; const dis = !AD[u.ad] && ['sise'].includes(u.tip) && !/su|süt|kahve|limon|ayran/i.test(u.ad); return { fiyat: u.ikram ? 0 : f, enerji: dis ? 0 : e, cins: dis ? '' : c, sekerli: !!s || /limonata|kola|frappe|çikolata/i.test(u.ad) }; };
export const toplam = l => l.reduce((t, u) => t + besin(u).fiyat, 0);
