(function () {
  const S = window.TandemSim, LV = window.TANDEM_LEVELS, V = window.TandemView, var_ = (D, t) => D.yol.some((p) => (p.is || []).some((q) => q.t === t)), sure = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  const HAL = (e) => (e > 80 ? ['sağlam', '#2f5d57'] : e > 55 ? ['örselendi', '#c08a2a'] : e > 0 ? ['hasarlı', '#a8382a'] : ['dağıldı', '#a8382a']), not = (p) => (p >= 80 ? 'Eksiksiz teslim' : p >= 55 ? 'Yolda biraz örselendi' : 'Mektup vardı, yük pek varmadı');
  // Menü kartı: yalnız o rolün işi. [rol, geçtiği yol, cümle]; oyunun durumuna bakılmaz, gizli bir şey sızamaz.
  const KURAL = [
    [0, () => 1, 'Gidon yalnız döndürür, dengeyi gövdeler tutar. Bisiklet hangi yana devriliyorsa ikiniz ters yana yatın.'],
    [0, () => 1, 'Ön fren güçlüdür. Arka fren olmadan sertçe sıkılırsa arka teker havalanır.'],
    [0, (D) => var_(D, 'kasis'), 'Tümsekte önce ön, sonra arka teker geçer. İkiniz de ayakta olmalısınız. Her kalkış nefes ister, boşuna kalkmayın.'],
    [0, (D) => var_(D, 'sokak'), 'Aranan kapının hizasında, onun yanında durun. Zarfı arkadaki verir.'],
    [0, (D) => var_(D, 'yaprak'), 'Yaprak üstünde teker tutmaz. Freni önce bırak.'],
    [0, (D) => var_(D, 'ray'), 'Rayı dar açıyla geçen teker sıkışır.'],
    [0, (D) => var_(D, 'ruzgar'), 'Rüzgârın ya da akıntının önünde tek gövde yetmez. Yanını erken söyle, birlikte yatın.'],
    [0, (D) => var_(D, 'koyun'), 'Zilden önce yan seçilir. Sürünün çekileceği yanda beklerseniz üstünüze gelir.'],
    [0, (D) => var_(D, 'insan'), 'Zili duyan durur, yarı yolda kalan beklemez.'],
    [1, () => 1, 'Sağ ayak inerken bas, çıkarken bırak. Düzgün ritim daha çok iter, bozuk ritim sarsar ve zinciri gerer.'],
    [1, () => 1, 'Arkayı dikiz aynasından görürsün: ekranın solu, bisikletin de soludur. Söylerken çevirme.'],
    [1, () => 1, 'Vitesi basmadığın anda değiştir. Yokuştan önce küçült, düzde büyüt: ağır da boşa da dönse nefesin gider.'],
    [1, () => 1, 'Yük kayınca E ile tut, düzelince bırak: boşuna tutan el yorulur. E basılıyken fren sıkamazsın.'],
    [1, (D) => var_(D, 'sapak') || var_(D, 'sokak'), 'Damganın adını, adı yoksa neye benzediğini anlat. Yanlışta damgalar yer değiştirir.'],
    [1, (D) => var_(D, 'kamyon') || var_(D, 'tramvay'), 'Geçen aracın rüzgârı sizi dışarı iter. Yaklaşırken yanını söyle, geçerken ondan yana yatın.'],
    [1, (D) => var_(D, 'tren'), 'Kırmızı aralık trenin geçtiği saniyelerdir. Kalkış birkaç saniye sürer.'],
  ];
  const bilgi = (i, rol) => { const D = LV[i], tek = (r) => [D.ucu[r], ...KURAL.filter((q) => q[0] === r && q[1](D)).map((q) => q[2])]; return rol === 0 || rol === 1 ? tek(rol) : tek(0).map((x) => 'Öndeki: ' + x).concat(tek(1).map((x) => 'Arkadaki: ' + x)); };
  GAMES.push({
    id: 'tandem', tur: 'hareket', name: 'Tandem', line: 'Biri yolu görür, öteki yolu bilir. Bisiklet tek.', local: false, restart: 'menu', sonBekle: 2600,
    desc: 'Eski bir postanenin dolabından on altı gecikmiş mektup çıktı. Öndeki gidonu, ön freni ve zili tutar, önündeki yolu görür. Arkadaki pedalı, vitesi ve arka freni tutar; arkadan geleni, yükü ve tarifi görür. Denge ikinizin: gövdeler birlikte yatar, tümsekte birlikte kalkılır. Yük sağlam varsın.',
    roles: [['Öndeki', 'gidonda, yolu görür'], ['Arkadaki', 'pedalda, tarifi bilir']],
    keys: [['Öndeki', ''], ['A D', 'sola, sağa yat'], ['W ya da Boşluk', 'ayağa kalk'], ['← →', 'gidon'], ['↓, ↑', 'ön fren, zil'], ['Arkadaki', ''], ['A D, W', 'yat, ayağa kalk'], ['↑', 'pedala bas, sağ ayak inerken'], ['← →, ↓', 'vites, arka fren'], ['E', 'yükü tut, zarfı ver, zinciri tak'], ['T', 'pedal tıkını kıs, kapat'], ['H', 'ipucunu aç, kapa'], ['1 2 3 4', 'tepki gönder']],
    stages: LV.map((l) => l.ad), extra: {}, music: (i) => ({ gece: 'gece', sis: 'gece', safak: 'sabah', cadde: 'aksam', koy: 'aksam', yagmur: 'aksam', firtina: 'gece' }[LV[i].hava] || 'sabah'), badge: (r) => '★'.repeat(r.s) + '☆'.repeat(3 - r.s), better: (a, b) => (!a || b.s > a.s || (b.s === a.s && (b.p > a.p || (b.p === a.p && b.t < a.t))) ? { s: b.s, p: b.p, t: b.t } : a),
    begin(i) {
      const L = S.build(LV[i]), D = LV[i];
      return { L, init: () => S.init(L), clone: S.clone, step: (s, u) => S.step(L, s, u), hash: (s) => fnv(JSON.stringify(s)), over: (s) => S.over(L, s),
        card: (r) => ({ title: i === LV.length - 1 ? 'Dolap boşaldı' : 'Mektup yerine ulaştı', html: `<p class="td-son">${D.son}</p><div class="td-esya">${D.yuk.par.map((q, n) => { const [a, b] = HAL(r.e[n]); return `<div><span>${q.ad}</span><i style="--n:${r.e[n]}%;--r:${b}"></i><b style="color:${b}">${a}</b></div>`; }).join('')}</div><p class="td-not">${not(r.p)}. ${sure(r.t)} sürdü, ${r.d ? r.d + ' kez düştünüz' : 'hiç düşmediniz'}${r.y ? `, ${r.y} kez yanıldınız` : ''}.${r.p >= 80 && r.s < 3 ? ` Üçüncü yıldız için ${sure(D.sure)} içinde varmalıydınız.` : ''}</p>` }) };
    },
    bilgi, view(box, hud, sess, i, au, o) { return new V.Gorunum(box, hud, sess, i, au, o); }, poster(cv) { V.kapak(cv); },
  });
})();
