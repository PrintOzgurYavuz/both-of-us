// 14 gölet. ev: ocakların yeri, evr: ev yarıçapı, adet: kişi başı çaydanlık, tur: tur sayısı, kar: avuç.
// ince [x, y, r, dayanım], delik [x, y, r], ilik [x, y, rx, _, ry], cam [x0, x1], tas [x, y, r, tür], cit [x0, x1, y, yön],
// egim: aşağı çekiş, ruz: atış sırasına göre yan rüzgâr, gez: ocağın atış atış yeri, kaz [x, faz, hız], cark: dönen buzun yarıçapı, agir: güğüm atışı
(function (root) {
  const LV = [
    { ad: 'Köy Göleti', yer: 0, ip: 'Ocağa rakibinden yakın duran her çaydanlık bir bardak çay getirir.' },
    { ad: 'Çit Boyu', yer: 1, ev: [[1250, 320]], cit: [[380, 1500, 96, 1], [380, 1500, 544, -1]], tas: [[930, 320, 46, 'yalak']], ip: 'Yalak ortayı kapatıyor. Çitten sektir ya da falsoyla dolan.' },
    { ad: 'İnce Buz', yer: 0, ince: [[960, 228, 78, 3], [960, 412, 78, 3], [1330, 320, 46, 3]], ip: 'Her geçiş buzu çatlatır, sonuncu suya düşer. Arada dar bir sağlam yol var.' },
    { ad: 'Yokuş Başı', yer: 1, egim: 0.0036, egx: 760, ip: 'Göl önce aşağı, tümsekten sonra yukarı yatık. Yavaş çaydanlık daha çok sapar.' },
    { ad: 'Ilıca', yer: 2, ilik: [[860, 190, 190, 0, 130], [1270, 470, 250, 0, 150]], ip: 'Evin yarısı ılık. Orada çaydanlık çabuk durur, kar da tutmaz.' },
    { ad: 'Balıkçı Delikleri', yer: 0, delik: [[1345, 255, 32], [1165, 405, 32], [900, 400, 34]], ip: 'İki delik evin içinde. Rakibini deliğe it, kendin aralarına yanaş.' },
    { ad: 'İki Ocak', yer: 1, ev: [[1110, 170], [1310, 470]], evr: 125, ip: 'İki ocak ayrı ayrı sayılır. Hangisini bırakacaksın?' },
    { ad: 'Kaz Geçidi', yer: 2, kaz: [[660, 0, 1.5], [660, 60, 1.5], [660, 120, 1.5], [900, 560, 1.1], [900, 620, 1.1]], ip: 'Kaza çarpan yavaşlar, yolundan çıkar. Aralığı bekle, sonra bırak.' },
    { ad: 'Tipi', yer: 3, ruz: [0.0006, -0.0024, -0.0016, 0.0006, 0.0026, 0.0016, -0.0024, 0.0026], ip: 'Rüzgâr her atışta değişir, atılan karı da sürükler. Sıradaki esinti sol üstte yazar.' },
    { ad: 'Gezen Fener', yer: 3, gez: [[1300, 170], [1240, 190], [1190, 240], [1160, 310], [1170, 385], [1210, 445], [1270, 475], [1330, 470], [1330, 470]], ip: 'Ev her atıştan sonra bir adım yürür. Son durağa göre sayılır.' },
    { ad: 'Yıkık Köprü', yer: 1, tas: [[740, 192, 42, 'ayak'], [740, 448, 42, 'ayak']], cam: [[640, 840]], ip: 'Köprü ayaklarının arası cam gibi kaygan. Üç gözden birini seç.' },
    { ad: 'Güğüm', yer: 2, adet: 3, tur: 4, agir: 1, ip: 'İkinci atışlar güğümle. Ağırdır, önüne geleni sürükler.' },
    { ad: 'Değirmen Çarkı', yer: 3, cark: 250, cm: [1185, 320], tas: [[960, 150, 34, 'kazik'], [960, 490, 34, 'kazik']], ip: 'Çark her atıştan sonra altıda bir döner. Göbeği ocakta değil: yakın olan uzağa gidebilir.' },
    { ad: 'Büyük Ayaz', yer: 3, agir: 2, ruz: [0.0014, -0.0016, 0, 0.0018, -0.0018, 0.001], ince: [[1000, 205, 70, 4], [1000, 435, 70, 4]], delik: [[1385, 320, 36]], ip: 'Rüzgâr, ince buz ve güğüm bir arada.' },
  ];
  root.BUZ_LEVELS = LV; if (typeof module !== 'undefined') module.exports = LV;
})(typeof window !== 'undefined' ? window : globalThis);
