// 16 meydan. Ölçüler 1600x900. kat: engel, cars: çarşaf (yalnız mürekkebi durdurur), yel: [x,y,w,h,itişX,itişY]; hepsi ortadan aynalanır.
(function (root) {
  const LV = [
    { ad: 'Boş Ders', yer: 0, ip: 'Dalınca hızlanır, tırmanınca yavaşlarsın. Yedi kez lekeleyen kazanır.' },
    { ad: 'Vantilatör', yer: 0, yel: [[200, 90, 150, 760, 0, -0.2], [725, 90, 150, 760, 0, 0.17]], ip: 'Yan akımlar yukarı, ortadaki aşağı iter. Bedava yükseklik var.' },
    { ad: 'Kitaplık', yer: 0, kat: [[330, 250, 300, 34], [120, 540, 250, 34], [760, 420, 80, 270]], esya: [[800, 200], [800, 780], [480, 420], [1120, 420]], ip: 'Kitaplar mürekkebi keser. Arkasından dolan.' },
    { ad: 'Balon Günü', yer: 0, mod: 'balon', ip: 'Yirmi balon patlatan kazanır. Rakibi vurursan zaman kazanırsın.' },
    { ad: 'Bulutlar', yer: 1, bulut: [[330, 300, 120], [560, 610, 130], [800, 260, 110]], ip: 'Bulutun içindeyken rakibin seni göremez.' },
    { ad: 'Çamaşır Günü', yer: 1, cars: [[270, 230, 70, 230], [530, 440, 70, 250], [765, 180, 70, 240]], ip: 'Uçaklar çarşaftan geçer, mürekkep geçemez.' },
    { ad: 'Güvercinler', yer: 1, kus: 1, kat: [[720, 560, 160, 290]], esya: [[800, 200], [800, 470], [400, 480], [1200, 480]], ip: 'Sürüye çarpan sersemler. Sürüyü rakibine sürdür.' },
    { ad: 'Posta', yer: 1, mod: 'mektup', kat: [[640, 520, 320, 34]], ip: 'Ortadaki mektubu kendi kutuna götür. Dört mektup yeter.' },
    { ad: 'Seken Mürekkep', yer: 2, sek: 1, kat: [[400, 330, 120, 120], [740, 560, 120, 120]], esya: [[800, 200], [800, 470], [260, 600], [1340, 600]], ip: 'Damlalar dört kez seker. Kendi damlan da seni vurur.' },
    { ad: 'Tek Kalem', yer: 2, mod: 'kalem', kat: [[260, 590, 260, 30], [690, 330, 220, 30]], ip: 'Birer kaleminiz var. Attıysan git, geri al.' },
    { ad: 'Çekmeceler', yer: 2, kapi: [[400, 260], [1200, 640]], kat: [[770, 270, 60, 360]], esya: [[800, 160], [800, 760], [400, 600], [1200, 300]], ip: 'Bir çekmeceye giren ötekinden çıkar. Mürekkep de.' },
    { ad: 'Taç', yer: 2, mod: 'tac', kat: [[300, 420, 200, 30], [700, 620, 200, 30]], ip: 'Kâğıt tacı toplam yirmi beş saniye taşıyan kazanır.' },
    { ad: 'Fırtına', yer: 3, firtina: 1, ip: 'Rüzgâr yedi saniyede bir yön değiştirir. Bayrağa bak.' },
    { ad: 'Baş Aşağı', yer: 3, ters: 1, ip: 'Üst yarıda yer çekimi yukarı çeker. Oraya dalmak tırmanmaktır.' },
    { ad: 'Girdap', yer: 3, girdap: 1, esya: [[800, 130], [800, 760], [260, 430], [1340, 430]], ip: 'Ortası her şeyi yutar, damlaları da. Kenarından hız al.' },
    { ad: 'Son Zil', yer: 3, firtina: 1, sek: 1, bulut: [[300, 560, 110], [800, 300, 120]], kat: [[520, 420, 60, 60]], yel: [[90, 90, 120, 760, 0, -0.17]], esya: [[800, 560], [800, 760], [300, 240], [1300, 240]], ip: 'Fırtına, bulut ve seken mürekkep bir arada.' },
  ];
  root.CIZGILI_LEVELS = LV; if (typeof module !== 'undefined') module.exports = LV;
})(typeof window !== 'undefined' ? window : globalThis);
