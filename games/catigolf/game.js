(function () {
  const S = window.CatiSim, LV = window.CATI_LEVELS, V = window.CatiView, Bot = window.CatiBot.Bot, TK = window.CatiCizim.TK, AL = window.CATI_ALAN || [];
  const GUC = (i) => (i < 4 ? 1 : i < 11 ? 2 : 3); // botun gücü çatıyla artar
  let botlu = false;
  function bilgi(i, rol) {
    const d = LV[i], tek = rol >= 0 || botlu;
    return [
      d.ip, 'İkiniz aynı anda oynarsınız, sıra yok. Topun durunca yine vur. Az vuruşta sokan bayrağı alır, vuruşlar eşitse önce sokan. İki bayrak çatıyı alır.',
      'Toplar çarpışır. Rakibin ittiği top sokağa düşerse vuruş yazılmaz ama geriden başlar. Kendi düşürdüğün bir vuruş yazdırır, vurduğun yere döner.',
      ...(d.pr && d.pr.length ? ['Her bayrakta bir mandalın var. Çekince çarşaf iner, beş saniye topları keser.'] : []),
      'Vuruş için on beş saniyen var, geçerse bir vuruş yazılır. En çok dokuz vuruş.',
      ...(tek ? ['Fare: bas, geriye çek, bırak. Basılı tutmak zorsa bir kez tıkla, yönü ayarla, yine tıkla. X vazgeçer. Sağ tık mandal.', 'Tuşlar: sağ sol yön, yukarı aşağı güç, boşluk vur, E mandal.'] : ['Nar: A D yön, W S güç, Boşluk vur, E mandal.', 'Çivit: oklar yön ve güç, Enter vur, nokta mandal. Fare ikinize de açık: toptan geriye çek.']),
    ];
  }
  GAMES.push({
    bilgi, id: 'catigolf', tur: 'duello', name: 'Çatı Golfü', line: 'İki şemsiye, iki top, İstanbul çatıları.', local: true, solo: 'Bota karşı oyna', sonBekle: 1700,
    desc: 'Çatıdan çatıya golf, ama sıra yok: ikiniz aynı anda vurursunuz. Topun durunca yine senin. Az vuruşta sokan bayrağı alır, eşitlikte önce sokan. Toplar çarpışır, rakibinin topunu sokağa itebilirsin; komşu sepetle geri yollar. Mandalı çekersen çarşaf iner, rakibinin topunu keser. İki bayrak çatıyı alır. On sekiz çatı, gün doğumundan gece yarısına.',
    roles: [['Nar', 'A D W S, boşluk'], ['Çivit', 'oklar, enter']],
    keys: [['Fare', 'bas, geriye çek, bırak'], ['Tek tık', 'basılı tutmadan nişan, ikinci tık vurur'], ['Sağ sol, A D', 'yön'], ['Yukarı aşağı, W S', 'güç'], ['Boşluk, Enter', 'vur'], ['E, sağ tık', 'mandalı çek, çarşaf insin'], ['X', 'nişandan vazgeç'], ['1 2 3 4', 'tepki gönder']],
    localKeys: [['A D, W S', 'Nar: yön, güç'], ['Boşluk, E', 'Nar: vur, mandal'], ['Ok tuşları', 'Çivit: yön, güç'], ['Enter, nokta', 'Çivit: vur, mandal'], ['Fare', 'hangi topa yakınsan onu çek bırak'], ['R, R', 'baştan başla']],
    rSor: true, stages: LV.map((l) => l.ad), music: (i) => (i < 8 ? 'sabah' : i < 14 ? 'aksam' : 'gece'), badge: (r) => (r.k || r.y ? `${r.k} - ${r.y}` : r.b ? 'botu yendin' : ''),
    better: (a, b) => { const q = { k: 0, y: 0, b: 0, ...a }; if (b.bot) { if (b.ben) q.b = 1; } else if (b.ben) q.k++; else if (!b.esit) q.y++; return q; },
    begin(i, local, yalniz) {
      botlu = !!(local && yalniz); const L = S.build(LV[i]), g = botlu ? GUC(i) : 0, bot = g ? new Bot(L, 1, g, (Math.random() * 1e9) | 0, AL[i]) : null; // bot yalnız yerelde
      return { L, bot: g, init: () => S.init(L), clone: S.clone, step: (s, u) => S.step(L, s, bot ? [u[0], bot.girdi(s)] : u), hash: (s) => fnv(JSON.stringify(s)),
        over: (s, rol) => (s.son ? { kaz: s.kaz, by: s.by.slice(), top: s.top.slice(), ts: s.ts.map((q) => q.slice()), ben: rol < 0 ? s.kaz === 0 : s.kaz === rol, esit: s.kaz < 0, bot: g > 0, save: !local || g > 0 } : null),
        card: (r, rol, ad) => {
          const n = [0, 1].map((k) => ad[k] || (g ? ['Sen', 'Bot'][k] : TK[k].ad)), hc = 'padding:7px 0;text-align:center', fl = (x) => `<svg width="17" height="17" viewBox="0 0 17 17" style="vertical-align:-3px;margin-left:5px"><path d="M2 1h13L8.5 15z" fill="${x}" stroke="#6b3f12" stroke-width="1.4"/></svg>`;
          const html = `<table style="width:100%;border-collapse:collapse;font-size:17px;border-top:3px solid #17477c"><tr style="color:#5d5a4b;font-size:14px"><td></td>${r.ts.map((_, k) => `<td style="${hc}">${k + 1}. bayrak</td>`).join('')}<td style="${hc}">alınan</td></tr>${[0, 1].map((k) => `<tr style="border-top:2px solid #e3d8bd"><td style="font-weight:800;color:${TK[k].koyu}">${n[k]}</td>${r.ts.map((q) => `<td style="${hc};white-space:nowrap${q[4] === k ? ';font-weight:800' : ''}">${q[2 + k] ? q[k] : '·'}${q[4] === k ? fl('#f2b632') : ''}</td>`).join('')}<td style="${hc};font-weight:800;font-size:27px">${r.by[k]}</td></tr>`).join('')}</table><p style="font-size:15px;color:#5d5a4b;margin:0">Sayılar vuruş. Nokta: top deliğe girmedi.</p>`;
          return { title: r.esit ? 'Berabere' : g ? (r.kaz ? 'Bot kazandı' : 'Kazandın') : rol >= 0 && r.ben ? 'Kazandın' : `${n[r.kaz]} kazandı`, html };
        } };
    },
    view(box, hud, sess, i, audio, o) { return new V.Gorunum(box, hud, sess.L, i, audio, { ...o, bot: sess.bot }); },
    poster(cv) {
      cv.width = 960; cv.height = 540; const sus = { play() {}, tone() {}, hiss() {}, loop() {}, quiet() {} }, L = S.build(LV[9]), v = new V.Gorunum({}, {}, L, 9, sus, { role: 0, local: true }); v.resize(1800, 1013, 1); v.levhalar = () => {};
      const s = S.init(L), w = s.b; s.fz = 1; s.b.forEach((b) => { b.vs = 1; }); Object.assign(w[0], { x: 900, y: 318, d: 0, vx: 7, vy: 1 }); Object.assign(w[1], { x: 590, y: S.yer(L.def, 590) - S.R });
      v.frame(s, s, 1, 1e-4, {}); for (let i = 0; i < 16; i++) v.iz[0].push([900 - (16 - i) * 9, 318 + (16 - i) * (16 - i) * 0.16 - (16 - i) * 1.2, (16 - i) * 0.02]); v.frame(s, s, 1, 1e-4, {}); cv.getContext('2d').drawImage(v.cv, 640, 270, 960, 540, 0, 0, 960, 540);
    },
  });
})();
