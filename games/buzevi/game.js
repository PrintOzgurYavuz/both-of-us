(function () {
  const S = window.BuzSim, LV = window.BUZ_LEVELS, V = window.BuzView, Bot = window.BuzBot.Bot, TK = window.BuzCizim.TK;
  // menü kartındaki kurallar: önce göletin kendi kuralı, sonra her gölette aynı olanlar
  let botlu = false; // son açılan maç bota karşı mı (kabuk iki yerel oyunda da -1 yollar)
  function bilgi(i, rol) {
    const d = LV[i], L = S.build(d), tek = rol >= 0 || botlu, oz = [d.ip];
    if (L.ince.length) oz.push('Buzun üstündeki sayı kalan geçiş' + (L.agir >= 0 ? ', güğüm iki sayılır.' : '.'));
    if (L.gez) oz.push('Noktalı yol gideceği yeri gösterir.');
    if (L.cam.length) oz.push('Kaygan yerde çaydanlık daha uzağa gider.');
    if (L.kaz) oz.push('Atmak için on beş saniyen var.');
    if (d.agir === 2) oz.push('Güğüm üçüncü atışta.');
    if (L.tur !== 3 || L.adet !== 4) oz.push(`${L.tur} tur, turda ${L.adet} çaydanlık.`);
    return [
      oz.join(' '),
      'Puan: rakibin en yakınından daha yakın duran her çaydanlık bir bardak, son turda iki. Turu alan sonrakinde önce atar.',
      'Atış: yön, falso, basılı tutup bırakınca güç. Bardaktaki kırmızı çizgi evin yeri. Sert atışta el titrer, turun son atışında titremez.',
      'Süpürme: kendininkini uzağa götürür, yön verirsen yana çeker. Rakibininkini ancak eve girince süpürürsün. Nefesin sınırlı.',
      `Kar: rakip atarken yoluna at, yavaşlar. Her tur ${L.kar} avuç.`,
      'Siper: evin hemen önünde duran çaydanlık donar, o tur sökülmez.',
      ...(tek ? ['Tuşlar: W S yön, A D falso, Boşluk at ve süpür, E kar. Fare: imleç yön, teker falso, sol tık at, süpür, kar at, sağ tık rakibinkini süpür.']
        : ['Bakır: W S yön, A D falso, Boşluk at ve süpür, E kar.', 'Kalay: yukarı aşağı yön, sağ sol falso, Enter at ve süpür, nokta kar.']),
    ];
  }
  GAMES.push({
    bilgi,
    id: 'buzevi', tur: 'duello', name: 'Buz Evi', line: 'Donmuş göl, bakır çaydanlıklar, son atış.', local: true, solo: 'Bota karşı oyna', sonBekle: 1500,
    desc: 'Alacakaranlıkta donmuş köy göletinde çaydanlık kaydırma. Sırayla atarsınız ama kayarken ikiniz de iş başındasınız: atan önünü süpürüp uzatır, yana çeker; rakip yoluna kar atıp yavaşlatır, eve gireni süpürüp dışarı çıkarır. Tur sonunda ocağa rakibinin en yakınından daha yakın duran her çaydanlık bir bardak çaydır, son turda iki. Evin önünde duran çaydanlık buz tutar, tur bitene dek sökülmez: arkası iyi bir siperdir, oraya falsoyla dolanılır. Sert atışta el titrer, turun son atışında titremez. On dört göletin her birinde buz başka türlü davranır.',
    roles: [['Bakır', 'W A S D'], ['Kalay', 'ok tuşları']],
    keys: [['W S, yukarı aşağı ok', 'yönü çevir; kayarken yana çek'], ['A D, sağ sol ok', 'falso ver'], ['Boşluk, Enter', 'basılı tut, bırak: at; kayarken süpür'], ['Rakip atarken', 'eldiveni yürüt'], ['E, nokta', 'eldivenin yerine kar at'], ['Fare', 'imleç yön, teker ya da sağ tık falso, sol tık at ve süpür'], ['Rakip atarken fare', 'sol tık kar at, sağ tık süpür'], ['1 2 3 4', 'tepki gönder']],
    localKeys: [['W S, A D', 'Bakır: yön, falso, eldiven'], ['Boşluk, E', 'at ve süpür, kar at'], ['Ok tuşları', 'Kalay: yön, falso, eldiven'], ['Enter, nokta', 'at ve süpür, kar at'], ['Fare', 'bota karşı: imleç yön, teker falso, sol tık at, süpür, kar at'], ['R, R', 'baştan başla']],
    rSor: true, stages: LV.map((l) => l.ad), music: (i) => ['aksam', 'aksam', 'ocak', 'gece'][LV[i].yer], badge: (r) => (r.k || r.y ? `${r.k} - ${r.y}` : r.b ? 'botu yendin' : ''),
    better: (a, b) => { const q = { k: 0, y: 0, b: 0, ...a }; if (b.bot) { if (b.ben) q.b = 1; } else if (b.ben) q.k++; else q.y++; return q; },
    begin(i, local, yalniz) {
      botlu = !!(local && yalniz);
      const L = S.build(LV[i]), sv = local && yalniz ? (i < 2 ? 1 : i < 6 ? 1.5 : i < 11 ? 2 : 3) : 0, bot = sv ? new Bot(L, 1, sv, (Math.random() * 1e9) | 0) : null; // bot yalnız yerelde
      return { L, bot: sv, init: () => S.init(L), clone: S.clone, step: (s, u) => S.step(L, s, bot ? [u[0], bot.girdi(s)] : u), hash: (s) => fnv(JSON.stringify(s)),
        over: (s, rol) => (s.son ? { kaz: s.kaz, sk: s.sk.slice(), ts: s.ts.map((q) => q.slice()), yk: s.yk.slice(), alt: s.tur > L.tur, ben: rol < 0 ? s.kaz === 0 : s.kaz === rol, bot: sv > 0, save: !local || sv > 0 } : null),
        card: (r, rol, ad) => {
          const n = [0, 1].map((k) => ad[k] || (sv ? ['Sen', 'Bot'][k] : TK[k].ad)), esit = r.sk[0] === r.sk[1], hc = 'padding:5px 0;text-align:center';
          const html = `<table style="width:100%;border-collapse:collapse;font-size:17px"><tr style="color:#6d7168;font-size:14px"><td></td>${r.ts.map((_, k) => `<td style="${hc}">${k >= L.tur ? 'altın' : k === L.tur - 1 ? 'son tur, iki kat' : k + 1 + '. tur'}</td>`).join('')}<td style="${hc}">bardak</td></tr>${[0, 1].map((k) => `<tr style="border-top:2px solid #e3d8bd"><td style="font-weight:700;color:${TK[k].koyu};padding:7px 0">${n[k]}</td>${r.ts.map((q) => `<td style="${hc}">${q[k] || '·'}</td>`).join('')}<td style="${hc};font-weight:800;font-size:27px">${r.sk[k]}</td></tr>`).join('')}</table>${esit ? '<p style="font-size:16px;color:#4f5149">Bardaklar eşit. Maç boyunca ocağa en çok yaklaşan kazandı.</p>' : ''}`;
          return { title: sv ? (r.kaz ? 'Bot kazandı' : 'Kazandın') : rol >= 0 && r.ben ? 'Kazandın' : `${n[r.kaz]} kazandı`, html };
        } };
    },
    view(box, hud, sess, i, audio, o) { return new V.Gorunum(box, hud, sess.L, i, audio, { ...o, bot: sess.bot }); },
    poster(cv) {
      cv.width = 960; cv.height = 540; const sus = { play() {}, tone() {}, hiss() {}, loop() {}, quiet() {} }, L = S.build({ ...LV[0], ad: 'kapak' }), v = new V.Gorunum({}, {}, L, 0, sus, { role: 0, local: true }), s = S.init(L); v.resize(960, 540, 1); v.levha = () => {}; v.eldiven = () => {};
      s.fz = 2; s.ft = 0; s.at = 5; s.at0 = 4; s.kim = 0; s.k = [[0, 0, 1300, 268, 0.1], [1, 1, 1206, 372, 0.62], [2, 0, 1352, 408, 0.86], [3, 1, 1290, 336, 0.3]].map(([n, t, x, y, a]) => ({ n, t, m: 0, x, y, vx: 0, vy: 0, w: 0, a, ic: 0 })); s.k.push({ n: 4, t: 0, m: 0, x: 1040, y: 330, vx: 3, vy: 0.4, w: 2, a: 0.93, ic: 0 }); s.su = [1, 0]; s.sh = [4, -1]; s.kar = [[985, 430, 1, 3]]; s.el[1] = [1390, 200, 0, 0]; s.uc = [[1165, 330, 11, 1]];
      const kisi = () => { Object.assign(v.kisi[0], { x: 1052, y: 262 + (330 - 52) * 0.84 }); Object.assign(v.kisi[1], { x: 1436, y: 292, ne: 0.2, poz1: 'kar' }); v.par = []; }; v.kamera = () => [1130, 420]; v.k = 1.72; v.t = 2.06; for (let i = 0; i < 60; i++) { const p = S.clone(s); p.k[4].x -= (59 - i) * 9; v.izBirak(p.k.map((q) => ({ ...q, v: q.vx })), p); } for (let i = 0; i < 14; i++) { kisi(); v.frame(s, s, 1, 0.03, {}); } kisi(); v.frame(s, s, 1, 1e-4, {}); cv.getContext('2d').drawImage(v.cv, 0, 0);
    },
  });
})();
