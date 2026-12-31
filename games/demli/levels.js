// Harfler sim.js içinde. sure ve sabir saniye, ara siparişler arası saniye, para yıldız eşikleri.
(function (root) {
  const L = [
    // Mahalle
    { yer: 0, name: 'Dükkânı aç', tarif: ['cay', 'simit'], sure: 150, ara: 15, sabir: 70, para: [160, 340, 540], ip: 'Kaşarı tahtada doğra, simitle tabağa koy. Demliğe çay at, bardağı demliğe götür.', m: [
      'oTKkogCdo',
      'o.......x',
      'v.1.o.2.s',
      'i...o...o',
      'o.......o',
      'ooopooooo'] },
    { yer: 0, name: 'Çoban', tarif: ['salata', 'simit'], sure: 180, ara: 16, sabir: 70, para: [110, 230, 360], ip: 'Kirli tabaklar geri gelir. Aynı lavaboda ikiniz yıkarsanız iki kat hızlı biter.', m: [
      'oDLSokkoo',
      'o.......x',
      'p.1.o.2.s',
      'o...o...o',
      'v.......i',
      'oooTKoooo'] },
    { yer: 0, name: 'Menemen', tarif: ['menemen', 'cay'], sure: 180, ara: 17, sabir: 80, para: [90, 180, 280], ip: 'Tava dolunca kendi pişer. Duman çıkınca hemen tabağa al, yoksa yanar.', m: [
      'ooDBYoaao',
      'k.......x',
      'k.1.oo..s',
      'o...oo2.o',
      'p.......o',
      'ogCdooovi'] },
    { yer: 0, name: 'Çorba günü', tarif: ['mercimek', 'domatesli'], sure: 200, ara: 20, sabir: 95, para: [100, 210, 330], ip: 'Tezgâh ikinizi ayırıyor. Malzemeyi üstünden uzatın.', m: [
      'oMHSDoottoo',
      'o....o....x',
      'k..1.o.2..s',
      'k....o....o',
      'o....o....p',
      'oovoiooooo#'] },
    // Vapur
    { yer: 1, name: 'Kabataş', tarif: ['tost', 'cay'], sure: 180, ara: 14, sabir: 70, para: [60, 130, 200], ip: 'Bant malzemeyi karşı salona taşır.', m: [
      'oEKkok~ommoo',
      'o....>>>...x',
      'o.1..o~o.2.s',
      'v....<<<...o',
      'i....o~o...p',
      'oooCooo~ogdo'] },
    { yer: 1, name: 'İki güverte', tarif: ['salata', 'cay'], sure: 200, ara: 18, sabir: 85, para: [100, 220, 340], kay: { x0: 6, x1: 11, dy: 3, dur: 7, git: 3 }, ip: 'Karşı güverte kayıyor. Tezgâhlar yan yana gelince uzat.', m: [
      'oDLSoo~~~~~~',
      'k....oooogoo',
      'k.1..o..2..s',
      'o....o.....d',
      'C....o.....x',
      'v....ooopooo',
      'oioooo~~~~~~'] },
    { yer: 1, name: 'Lodos', tarif: ['menemen', 'salata'], buz: 1, sure: 200, ara: 18, sabir: 85, para: [90, 190, 300], ip: 'Güverte ıslak, ayaklar kayar. Atılırken dikkat.', m: [
      'oDBYoLSooo',
      'k........a',
      'k..oo....a',
      'o.1oo..2.x',
      'v........s',
      'oiooopoooo'] },
    { yer: 1, name: 'Son vapur', tarif: ['kofte', 'tost'], sure: 210, ara: 19, sabir: 90, para: [90, 180, 290], kay: { x0: 6, x1: 12, dy: 3, dur: 6, git: 3 }, ip: 'Köfte: kıymayı tahtada yoğur, tavada pişir, ekmek ve domatesle ver.', m: [
      'oIKDEo~~~~~~~',
      'k....ooaamooo',
      'k.1..o...2..x',
      'o....o......s',
      'o....o......o',
      'v....ooopoooo',
      'oioooo~~~~~~~'] },
    // Çarşı
    { yer: 2, name: 'Tramvay geçer', tarif: ['simit', 'tost', 'cay'], tram: { ara: 16 }, sure: 190, ara: 14, sabir: 70, para: [110, 240, 370], ip: 'Çan çalınca raydan çekil. Tramvay elindekini de alır.', m: [
      'oTKEokkoCoo',
      'o.........v',
      'o...1.....i',
      '-----------',
      'o.....2...x',
      'p.........s',
      'ooogdommooo'] },
    { yer: 2, name: 'Boncuk', tarif: ['kofte', 'salata'], sure: 200, ara: 18, sabir: 85, para: [120, 260, 400], ip: 'Boncuk açıktaki kıymayı ve kaşarı kaçırır. Yanına koşan onu ürkütür.', m: [
      'oIDLSEokkoo',
      'o.........a',
      'o..1.ooo..a',
      'c....ooo..x',
      'v.......2.s',
      'oioooopoooo'] },
    { yer: 2, name: 'Bedesten', tarif: ['kahvalti', 'cay'], sure: 210, ara: 18, sabir: 90, para: [130, 270, 430], ip: 'Fırlatarak da yollanır: malzeme elindeyken E’ye bas.', m: [
      'oDLKkko~oooggo',
      'o.....>>>....d',
      'o.1...o~o..2.C',
      'o.....>>>....x',
      'T.....o~o....s',
      'v.....<<<....o',
      'oiooooo~oopooo'] },
    { yer: 2, name: 'Cuma kalabalığı', tarif: ['kofte', 'tost', 'cay'], tram: { ara: 18 }, sure: 210, ara: 16, sabir: 85, para: [130, 270, 420], ip: 'Hem tramvay hem Boncuk var. Kıymayı tezgâhta bırakma.', m: [
      'oIKDEookkoCo',
      'o..........v',
      'c....1.....i',
      '------------',
      'o.....2....x',
      'p..........s',
      'oogdoaaommoo'] },
    // Yayla
    { yer: 3, name: 'Kar yağdı', tarif: ['mercimek', 'domatesli', 'cay'], buz: 1, sure: 210, ara: 19, sabir: 95, para: [110, 220, 350], ip: 'Zemin buz. Durmak için ters yöne bas.', m: [
      'oMHSDokkooo',
      'o.........t',
      'v..1.o..2.t',
      'i....o....x',
      'o.........s',
      'oopogCdoooo'] },
    { yer: 3, name: 'Ağıl kapısı', tarif: ['menemen', 'simit'], kapi: 12, sure: 210, ara: 18, sabir: 90, para: [130, 260, 410], ip: 'Kapılar sırayla açılır. Kapalıyken tezgâhtan uzatın.', m: [
      'oDBYookoaaoo',
      'o....q.....x',
      'k.1..o...2.s',
      'k....o.....o',
      'v....Q.....p',
      'oiooooTKoooo'] },
    { yer: 3, name: 'Dere', tarif: ['salata', 'mercimek'], sure: 210, ara: 19, sabir: 95, para: [100, 210, 330], ip: 'Köprü bantları yavaş. Doğranmış malzemeyi derenin üstünden fırlat, partnerin boş elle yakalar.', m: [
      'oDLSkk~~~ottoo',
      'o....o~~~o...x',
      'M.1..>>>>>.2.s',
      'H....o~~~o...o',
      'v....<<<<<...i',
      'oooooo~~~oopoo'] },
    { yer: 3, name: 'Tipi', tarif: ['kofte', 'mercimek'], buz: 1, kapi: 14, sure: 220, ara: 21, sabir: 100, para: [70, 150, 240], ip: 'Buz ve kapılar birlikte. Kapı üstüne kapanmaz.', m: [
      'oIDEokkMHSoo',
      'o....q.....t',
      'o.1..o...2.t',
      'v....o.....x',
      'i....Q.....s',
      'oopoooaaoooo'] },
    // Gece
    { yer: 4, name: 'Elektrik gitti', tarif: ['tost', 'salata', 'cay'], karart: { ara: 20, sure: 10 }, sure: 210, ara: 16, sabir: 85, para: [140, 290, 450], ip: 'Işık gidince yalnız çevreniz ve ocaklar görünür.', m: [
      'oDLSEKokkoo',
      'o.........m',
      'v..1.oo...m',
      'i....oo.2.x',
      'C.........s',
      'odogopooooo'] },
    { yer: 4, name: 'Kulaktan', tarif: ['menemen', 'simit', 'cay'], fisilti: 1, sure: 220, ara: 17, sabir: 90, para: [170, 370, 570], ip: 'Siparişlerin yarısını sen, yarısını partnerin görür. Söyleyin.', m: [
      'oDBYoTKkkoo',
      'o.........a',
      'o.1..oo...a',
      'v....oo.2.x',
      'i.........s',
      'oopoogCdooo'] },
    { yer: 4, name: 'Boncuk karanlıkta', tarif: ['kofte', 'tost'], karart: { ara: 16, sure: 11 }, fisilti: 1, sure: 220, ara: 18, sabir: 90, para: [160, 330, 510], ip: 'Karanlıkta gözleri parlayan Boncuk.', m: [
      'oIDEKokkooo',
      'o.........a',
      'c..1.oo...a',
      'v....oo.2.m',
      'i.........x',
      'oooopoooso#'] },
    { yer: 4, name: 'Şafak vapuru', tarif: ['kahvalti', 'mercimek', 'cay'], fisilti: 1, kay: { x0: 7, x1: 12, dy: 3, dur: 6, git: 3 }, sure: 240, ara: 21, sabir: 110, para: [120, 250, 390], ip: 'Son vardiya. Siparişi söyle, güverte yanaşınca uzat.', m: [
      'oDLKSHo~~~~~~',
      'k.....oottdoo',
      'k.1...o..2..C',
      'T.....o.....x',
      'M.....o.....s',
      'v.....ooogpoo',
      'oiooooo~~~~~~'] },
    { yer: 0, name: 'Sabaha kadar', tarif: ['cay', 'simit', 'salata', 'menemen', 'kofte'], sonsuz: 1, sure: 0, ara: 19, sabir: 90, tabak: 5, para: [190, 390, 610], ip: 'Süre yok. Siparişler sıklaşır, üçüncü kaçan siparişte dükkân kapanır.', m: [
      'oDBYLSTKIEoo',
      'k..........a',
      'k..1.ooo...a',
      'k....ooo.2.x',
      'v..........s',
      'oiooopogCdoo'] },
  ];
  root.DEMLI_LEVELS = L; if (typeof module !== 'undefined') module.exports = L;
})(typeof window !== 'undefined' ? window : globalThis);
