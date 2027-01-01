// Santral, dil: adlar, ekler, söz bankası. Bütün metin buradan geçer; ekler ünlü uyumuna göre kurulur.
(function (root) {
  const UNLU = 'aeıioöuü', KALIN = 'aıou', SERT = 'fstkçşhp';
  const kucuk = (t) => t.replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase();
  const buyuk = (t) => { const h = t.charAt(0); return (h === 'i' ? 'İ' : h === 'ı' ? 'I' : h.toUpperCase()) + t.slice(1); };
  const sonUnlu = (t) => { const k = kucuk(t); for (let i = k.length - 1; i >= 0; i--) if (UNLU.includes(k[i])) return k[i]; return 'e'; };
  // Özel ada ek: d = i (belirtme), e (yönelme), in (tamlayan), de (bulunma), den (ayrılma)
  function ek(ad, d) {
    const u = sonUnlu(ad), son = kucuk(ad).slice(-1), acik = UNLU.includes(son), a = KALIN.includes(u) ? 'a' : 'e', t = SERT.includes(son) ? 't' : 'd', i = { a: 'ı', ı: 'ı', e: 'i', i: 'i', o: 'u', u: 'u', ö: 'ü', ü: 'ü' }[u];
    return ad + '’' + { i: (acik ? 'y' : '') + i, e: (acik ? 'y' : '') + a, in: (acik ? 'n' : '') + i + 'n', de: t + a, den: t + a + 'n' }[d];
  }
  const da = (ad) => ad + (KALIN.includes(sonUnlu(ad)) ? ' da' : ' de');

  const KISI = ['Fırıncı Halit', 'Terzi Nermin', 'Eczacı Refik', 'Öğretmen Suna', 'Ebe Hacer', 'Kahveci İdris', 'Değirmenci Yakup', 'Balıkçı Tahir', 'Bekçi Rıza', 'Kemancı Leman', 'Doktor Vedat', 'Postacı Selim'];
  const ESKI = ['Nalbant Rasim', 'Faytoncu Naim', 'Kalaycı Hurşit', 'Bohçacı Zehra', 'Sandalcı Nuri', 'Yorgancı Mediha', 'Hattat Şakir', 'Şekerci Behice'];

  const SELAM = ['Santral, iyi geceler.', 'Alo, santral mı?', 'Santral, orada mısınız?', 'İyi geceler, uyandırmadım ya?', 'Alo, sesim geliyor mu?', 'Santral, beni duyuyor musunuz?', 'Alo? Sonunda açtınız.', 'İyi nöbetler, kolay gelsin.', 'Geç vakit, kusura bakmayın.', 'Santral, kimse yok mu?', 'Alo, uyumuyorsunuz ya?', 'Santral, bir ricam var.', 'Alo, hat boş mu?', 'Santral, iki kez çaldırdım.', 'İyi geceler, biraz acelem var.', 'Alo, orada ışık yanıyor mu?', 'Santral, buyurun demediniz.'];
  const LAF = ['Uyku tutmadı bu gece.', 'Saat geç, biliyorum.', 'Köpekler de sustu.', 'Lambanın fitili bitmek üzere.', 'Demin de aradım, açan olmadı.', 'Sesiniz uzaktan geliyor.', 'Bir gürültü duydum, rüzgârdır.', 'Uzun sürmez, söz.', 'Siz iki kişisiniz, değil mi?', 'Duvar saati durdu, saati soracaktım.', 'Rüyamda da sizi arıyordum.', 'Kimseyi telaşlandırmak istemem.', 'Hatta birinin gülüşü var sanki.', 'Sokak lambası yine söndü.', 'Çayı ocakta unuttum.', 'Elim titriyor, soğuktandır.', 'Bunu gündüz konuşmak olmazdı.'];
  const YAGIS = 'Yağmur dinecek gibi değil.'; // yalnız yağmurlu gecelerde
  const ISTE = [(w) => `${ek(w, 'i')} bağlar mısınız?`, (w) => `Bana ${ek(w, 'i')} verin lütfen.`, (w) => `${ek(w, 'e')} söyleyeceğim var, bağlayın.`, (w) => `${ek(w, 'i')} arıyorum, uyanıktır.`, (w) => `Bir dakika ${ek(w, 'i')} istiyorum.`, (w) => `Hattı ${ek(w, 'e')} verin, bekliyorum.`, (w) => `${ek(w, 'in')} sesini duymam gerek, bağlayın.`];
  // Dünkü cümle: aynı cümlenin bir sözcüğü değişen üç hâli
  const CUMLE = [
    ['Bahçe kapısı ', ['kendi kendine', 'yavaş yavaş', 'gıcırdamadan'], ' açıldı.'],
    ['Merdivenin bir basamağı ', ['eksik', 'fazla', 'yeni'], ' gibi geldi.'],
    ['Duvardaki saat ', ['on ikiyi', 'on biri', 'yarımı'], ' vurdu, saydım.'],
    ['Kedi gözünü ', ['kapıya', 'duvara', 'tavana'], ' dikmiş, bakıyor.'],
    ['Aynanın üstünü ', ['örttüm', 'kapattım', 'sildim'], ', siz de öyle yapın.'],
    ['Annem ', ['mutfakta', 'avluda', 'sofada'], ' biriyle konuşuyor.'],
    ['Dışarıda biri ', ['adımı', 'adınızı', 'adını'], ' söyledi.'],
    ['Ekmeği ', ['üç', 'dört', 'beş'], ' kişilik kestim, neden bilmem.'],
    ['Pencereye ', ['kum', 'yağmur', 'toprak'], ' vuruyor gibi bir ses var.'],
    ['Lambayı kıstım ama oda ', ['kararmadı', 'küçülmedi', 'soğumadı'], '.'],
    ['Kuyudan ', ['taş', 'ip', 'kova'], ' sesi geliyor.'],
    ['Kapının önünde ', ['ıslak', 'küçük', 'çıplak'], ' ayak izleri var.'],
    ['Paltom ', ['askıda', 'sandalyede', 'yerde'], ' duruyor, içi dolu gibi.'],
    ['Radyo kapalıyken de ', ['çalıyor', 'konuşuyor', 'cızırdıyor'], '.'],
    ['Karşı evin ışığı ', ['iki', 'üç', 'dört'], ' kez yandı söndü.'],
    ['Babamın ', ['şapkası', 'bastonu', 'gözlüğü'], ' yerinde yok.'],
  ];
  // Son gece: eski nöbet kâğıtlarının kapanış sözleri
  const NOTCUM = [
    ['Lambayı ', ['açık', 'kısık', 'yanar'], ' bırakın.'], ['Çay ', ['dolapta', 'ocakta', 'rafta'], ', bardaklar temiz.'], ['Kapıyı ', ['iki', 'üç', 'dört'], ' kez kilitleyin.'], ['Anahtar ', ['saksının', 'paspasın', 'taşın'], ' altında.'],
    ['Birbirinizin ', ['sesini', 'adını', 'yüzünü'], ' unutmayın.'], ['Perdeyi ', ['aralamayın', 'indirmeyin', 'çekmeyin'], ', dışarısı görünsün.'], ['Yağmur ', ['dinerse', 'durursa', 'başlarsa'], ' camı silin.'], ['Sabah olunca ', ['hemen', 'birlikte', 'sessizce'], ' çıkın.'],
  ];
  const cum = (b, i, k) => b[i][0] + b[i][1][k] + b[i][2];

  // Gece 6: soru kartları ve ev özellikleri. Tablo sırası bununla aynı
  const SORU = ['Köprünün ötesinde misin?', 'Evin iki katlı mı?', 'Evin bahçeli mi?', 'Avluda kuyu var mı?', 'Evde kedi var mı?'];
  const OZEL = ['öte yaka', 'iki katlı', 'bahçeli', 'kuyulu', 'kedili'];
  const SES = ['su sesi', 'saat tıkırtısı', 'tahta gıcırtısı'];

  // Gece 7: masa eşyası. [ad, etiket 0, etiket 1, yüklem 0, yüklem 1]
  const ESYA = [['fincan', 'dik', 'devrik', 'dik duruyor', 'devrilmiş'], ['saat', 'çalışıyor', 'durmuş', 'çalışıyor', 'durmuş'], ['çerçeve', 'ayakta', 'yüzükoyun', 'ayakta duruyor', 'yüzükoyun yatıyor'], ['çiçek', 'diri', 'solmuş', 'diri duruyor', 'solmuş'], ['mum', 'yanıyor', 'sönmüş', 'yanıyor', 'sönmüş'], ['çekmece', 'kapalı', 'aralık', 'kapalı', 'aralık kalmış']];
  const MASA = ['Pano masasındaki', 'Defter masasındaki'];
  const esyaSoz = (m, e, v) => `${MASA[m]} ${ESYA[e][0]} ${ESYA[e][3 + v]}.`;

  // Gece 9: [olay, olaydan önce söylenen, olaydan sonra söylenen]
  const OLAY = [
    ['Köprü yapıldı', 'Köprü daha yok, karşıya sandalla geçiyoruz.', 'Köprüden geçerken rüzgâr şapkamı aldı.'],
    ['Sinema açıldı', 'Kasabaya sinema gelecekmiş, inanan yok.', 'Sinemadan yeni çıktık, film yarım kaldı.'],
    ['Saat kulesi yıkıldı', 'Kulenin saati az önce vurdu, duydunuz mu?', 'Kuleden kalan taşlarla duvar ördüler.'],
    ['Elektrik geldi', 'Gaz lambasının camı çatladı, elektrik gelse de kurtulsak.', 'Elektrik yine kesildi, alışmıştık şuna.'],
    ['Demiryolu söküldü', 'Trenin düdüğü duyuldu, demek saat on oldu.', 'Rayları söktüler, istasyonda ot bitti.'],
    ['Tahta pazar yandı', 'Tahta pazardan kumaş aldım, dükkânlar geç vakte dek açıktı.', 'Yangından sonra tahta pazarın yeri boş kaldı.'],
    ['Okul açıldı', 'Okulun çatısı daha kapanmadı, çocuklar evde.', 'Okulun zili bizim sokaktan duyuluyor.'],
    ['Meydandaki çınar devrildi', 'Bütün akşam meydandaki çınarın altında oturduk.', 'Çınar devrileli meydan çok aydınlık.'],
    ['Hamam kapandı', 'Hamamdan yeni geldim, saçım ıslak.', 'Hamam kapandı kapanalı kimseyi göremiyorum.'],
  ];

  // Karar anında şeritten geçen son söz
  const SON = {
    dogruBag: ['Sağ olun. İyi nöbetler.', 'Çalıyor. Çok teşekkür ederim.', 'Açtı. Sağ olun, iyi geceler.', 'Sesini duydum. Allah razı olsun.'],
    dogruKes: ['Peki. Yarın yine ararım.', 'Sesinizi öğrendim artık.', 'Neresinden anladınız?', 'Ben beklerim. Burada herkes bekler.', 'İkinizden hangisi anladı?', 'Bir dahaki sefere öyle demem.'],
    yanlisBag: ['Kapıyı açtı. İçerisi sıcakmış.', 'Sesimi tanıdı. Teşekkür ederim.', 'Buradayım artık. Hattı kapatabilirsiniz.', 'Bana yer gösterdi. Oturuyorum.'],
    yanlisKes: ['Alo? Santral? Orada kimse…', 'Kapatmayın, arkamda biri var sa…', 'Alo? Neden sustunuz?', 'Hat gitti galiba. Alo? Al…'],
    kapali: ['Peki. İyi geceler.', 'Anladım.', 'Demek öyle. Olsun.', 'Tamam, bekliyorum.'],
    yanlisHat: ['Burası onun evi değil. Bu telefonu kim açtı?', 'Karşımda biri soluyor. Yanlış yer bu.', 'Kim o? Neden konuşmuyorsunuz?'],
  };

  const api = { ek, da, buyuk, kucuk, sonUnlu, KISI, ESKI, SELAM, LAF, YAGIS, ISTE, CUMLE, NOTCUM, cum, SORU, OZEL, SES, ESYA, MASA, esyaSoz, OLAY, SON };
  root.SantralDil = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
