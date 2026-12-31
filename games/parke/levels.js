// 14 oda. harita: ParkeSim.build başındaki imler. gobek / arma: köşe noktaları [x, y] (sol üst 0, 0). sandik: gezdiği kareler (kare no), ilk ikisinden başlar.
(function (root) {
  const LV = [
    { ad: 'Giriş Sofası', harita: ['......', '.r-7.7', '......', 'r.L-J.', '..-...'], ip: 'Bir bölmenin son karosunu koyan, o bölmeyi alır.' },
    { ad: 'Göbekli Oda', harita: ['.|...-', '.L.r-.', '.r..7.', '....Je', 'd-J...', '....||'], gobek: [[0, 0], [6, 2], [0, 4], [6, 6], [3, 3]], ip: 'Pirinç göbekler beş puan.' },
    { ad: 'Soba Başı', harita: ['.|e-.|.', '-+sss..', '..soosJ', 'd.soos-', '-+sss..', '.||.J||'], soba: 1, ip: 'Soba kenarı üçer puan. Ama orada çivi tutmaz: çakışan iki karo da kırılır.' },
    { ad: 'İki Kilim', harita: ['.|.a-.', '.hh...', '.+-..J', 'r.....', '...hh.', 'r-..|.'], ip: 'Kilim tek parça bölmedir. Kenarına gelen kordon altında kaybolur.' },
    { ad: 'Cumba', harita: ['##.e.##', '#-.|..#', 'L-.b.-.', '......+', '.|r.7..', '.|..||.'], ip: 'Dar uçta bölmeler küçük ve erken kapanır, ortada büyük ve geç.' },
    { ad: 'Çatlak Zemin', harita: ['.c.||.', '-c..c.', '-.cda-', '-a+c..', '.c..c-', '..|ec.'], ip: 'Çatlağa dört ve beş çivi çakılmaz.' },
    { ad: 'Kuru Tahta', harita: ['.|...#', '.e.r-.', '......', '.-J...', '#...|.'], kuru: 1, ip: 'Kuru tahta çok çividen yarılır: burada çivisi az olan kalır.' },
    { ad: 'Armalı Oda', harita: ['a.|...', '....--', '.rd.a.', '....J.', '+-+...', '...|.d'], arma: [[[0, 1], [6, 4], [4, 0], [2, 6], [2, 3]], [[6, 1], [0, 5], [2, 0], [5, 6], [4, 3]]], ip: 'Kendi arman sekiz puan, onunki sana bir.' },
    { ad: 'Taze Tutkal', harita: ['.|..-.', '..r.-.', '-....-', '..aJ..', '.-...|', 'd-.||.'], tutkal: 1, ip: 'Koyduğun karonun yanına ertesi tur sen koyamazsın, o koyabilir.' },
    { ad: 'Mum Işığı', harita: ['....b', '-.r..', '.....', '..J.-', '.r...', '.|.|.'], los: 1, ip: 'Onun elini göremezsin. Sıradan ne aldığını aklında tut.' },
    { ad: 'Taşınan Sandık', harita: ['7|...||', '...-...', '-J..J..', 'r7..a+a', '...r...', 'r-.+.-7'], sandik: [[7, 8, 9, 10, 11, 12, 13], [34, 33, 32, 31, 30, 29, 28]], sanKose: 5, ip: 'Sandığın o an değdiği köşe beş puan. Sandık her tur bir kare yürür.' },
    { ad: 'İki Oda', harita: ['.|.#.--', '-..#.r-', '..-#L..', '..abr..', 'J..#..-', '..|#.|.'], oda: ['1110222', '1110222', '1110222', '1112222', '1110222', '1110222'], ip: 'Aynı odaya üst üste iki karo koyamazsın.' },
    { ad: 'Ortak Kordon', harita: ['..|...', 'r.L-7.', '....|.', '.|...+', '.L-7..', '...||.'], ip: 'İki pirinç kordon odayı büyük bölmelere ayırıyor. Böl ya da sonunu bekle.' },
    { ad: 'Büyük Salon', harita: ['.|.7.-.', '.b.dc-.', 'd..hh.-', '-c.hh..', '...c.b.', 'e-.dJ|.'], gobek: [[1, 1], [6, 5]], sandik: [[28, 29, 30, 31, 32, 33, 34]], sanKose: 5, ip: 'Kilim, çatlak, göbek ve sandık bir arada.' },
  ];
  root.PARKE_LEVELS = LV; if (typeof module !== 'undefined') module.exports = LV;
})(typeof window !== 'undefined' ? window : globalThis);
