(function () {
  const S = window.ParkeSim, LV = window.PARKE_LEVELS, V = window.ParkeView, Bot = window.ParkeBot.Bot, Z = window.ParkeCizim, TK = Z.TK, ODA = window.ParkeSahne.ODA;
  // menü kartındaki kısa kural; önce odanın kendi kuralı. Yalnız herkese açık bilgi yazılır
  const KAPAK = [[123167, 86985, -1, 121899, 136509, 53427, 92837, 2214, 3114, 4012, 172823, 1708, 141275, 169567, 187468, -1, 76095, 190683, 3878, 202009, 1571, 2474, 3369, 22678, 60445, 44374, 2858, 26780, 73046, 39231], [2, 2, 0, 0, 1, 2, 1, 2, 0, 0, 0, 0, 2, 2, 2, 0, 0, 0, 0, 2, 2, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 2, 2, 1, 1, 1], 15]; // kapak resmindeki zemin
  function bilgi(i) {
    const d = LV[i]; return [d.ip, `Aynı yere inerseniz çivisi ${d.kuru ? 'az' : 'çok'} olan karo kalır, eşitse ikisi de kırılır.`, `Bölmenin son karosunu koyan alır: köşe başına bir puan, en çok ${S.TAVAN}.${d.gobek || d.arma || d.soba || d.sanKose ? ' Sayılı köşe ayrıca.' : ''}`, 'Sıradan aynı karoyu isterseniz geride olan alır, eşitse kimse.'];
  }
  GAMES.push({
    bilgi, id: 'parke', tur: 'duello', name: 'Parke', line: 'İki usta, tek zemin. Karolar aynı anda iner.', local: true, solo: 'Bota karşı oyna', sonBekle: 3200, rSor: true,
    desc: 'Eski bir konağın döşemesini onaran iki usta. İkiniz aynı anda, gizlice birer karo seçersiniz; sonra karolar birlikte iner. Kordonlar uç uca gelip zemini bölmelere ayırır, bölmenin son karosunu koyan bölmeyi alır. Aynı yere inerseniz çivisi çok olan kalır, öteki kırılır. İkinizin eli de açık: onun nereye geleceğini oku. On dört odanın her birinde kural başka.',
    roles: [['Gül', 'gül ağacı, kızıl'], ['Limon', 'limon ağacı, altın']],
    keys: [['Sol tık', 'karo seç, yerine koy, sıradan ayır'], ['Yere yeniden tıkla, teker', 'karoyu çevir'], ['W A S D, oklar', 'yer değiştir'], ['Boşluk', 'çevir'], ['E, Q', 'eldeki karo, sıradaki karo'], ['Enter', 'hazır, geri al'], ['1 2 3 4', 'tepki gönder']],
    localKeys: [['Sırayla', 'biri seçerken öteki arkasını döner'], ['Boşluk, Enter', 'perdeyi aç'], ['Fare', 'karo, yer, sıradan karo'], ['Yön, Boşluk', 'yer değiştir, çevir'], ['E, Q', 'eldeki karo, sıradaki karo'], ['Enter', 'hazır'], ['R, R', 'baştan başla']],
    stages: LV.map((l) => l.ad), music: (i) => ODA[i].muzik, badge: (r) => (r.k || r.y ? `${r.k} - ${r.y}` : r.b ? 'botu yendin' : ''),
    better: (a, b) => { const q = { k: 0, y: 0, b: 0, ...a }; if (b.bot) { if (b.ben) q.b = 1; } else if (b.kaz !== 2) { if (b.ben) q.k++; else q.y++; } return q; },
    begin(i, local, yalniz) {
      const botlu = !!(local && yalniz), L = S.build(LV[i]), sv = botlu ? (i < 3 ? 1 : i < 8 ? 2 : 3) : 0, bot = sv ? new Bot(L, 1, sv, (Math.random() * 1e9) | 0) : null; // bot yalnız yerelde
      return { L, bot: sv, init: () => S.init(L), clone: S.clone, step: (s, u) => S.step(L, s, bot ? [u[0], bot.girdi(s)] : u), hash: (s) => fnv(JSON.stringify(s)),
        over: (s, rol) => (s.son ? { kaz: s.kaz, sk: s.sk.slice(), bol: s.bol.slice(), kir: s.kir.slice(), cak: s.cak, ben: s.kaz === (rol < 0 ? 0 : rol), bot: sv > 0, save: !local || sv > 0 } : null),
        card: (r, rol, ad) => {
          const n = [0, 1].map((k) => (sv ? ['Sen', 'Bot'][k] : ad[k] || TK[k].ad)), hc = 'padding:3px 0;text-align:center', im = V.resim(), renk = ['#8c2f25', '#8a5a12'];
          const html = `${im ? `<img alt="Biten zemin" src="${im}" style="display:block;margin:0 auto;max-width:100%;max-height:26vh;border:6px solid #4a2c18;box-shadow:0 0 0 2px #c99b45">` : ''}<table style="width:100%;border-collapse:collapse;font-size:17px"><tr style="color:#6d5a44;font-size:14px"><td></td><td style="${hc}">bölme</td><td style="${hc}">kırık karo</td><td style="${hc}">puan</td></tr>${[0, 1].map((k) => `<tr style="border-top:2px solid #e3d3b2"><td style="font-weight:700;color:${renk[k]}">${n[k]}</td><td style="${hc}">${r.bol[k]}</td><td style="${hc}">${r.kir[k]}</td><td style="${hc};font-weight:800;font-size:24px;line-height:1.1">${r.sk[k]}</td></tr>`).join('')}</table>${r.sk[0] === r.sk[1] ? `<p style="font-size:16px;color:#4f4335">${r.kaz === 2 ? 'Puanlar da kırıklar da eşit.' : 'Puanlar eşit. Karosu az kırılan kazandı.'}</p>` : ''}`;
          return { title: r.kaz === 2 ? 'Berabere' : sv ? (r.kaz ? 'Bot kazandı' : 'Kazandın') : !local && r.ben ? 'Kazandın' : `${n[r.kaz]} kazandı`, html };
        } };
    },
    view(box, hud, sess, i, audio, o) { return new V.Gorunum(box, hud, sess.L, i, audio, { ...o, bot: sess.bot }); },
    poster(cv) { // gerçek bir maçın 13. turu, yakından: son boş kareye iki karo birden iniyor
      cv.width = 960; cv.height = 540; const sus = { play() {}, tone() {}, hiss() {}, loop() {}, quiet() {} }, L = S.build(LV[0]), v = new V.Gorunum({}, {}, L, 0, sus, { role: 0, local: true, bot: 1 }), s = S.init(L), [g, d, bosluk] = KAPAK; if (g.length === L.n) { s.g = g.slice(); s.d = d.slice(); } s.fz = 4; s.tur = 13; s.sn = [];
      for (const f of ['kisi', 'eller', 'ustluk', 'siraCiz', 'sozler', 'tasSec', 'sicaklar', 'hava']) v[f] = () => {}; v.resize(1600, 900, 1.5); v.frame(s, s, 1, 1e-4, {}); const c = cv.getContext('2d'), h = v.Y.c, [X, Y] = v.orta(bosluk), w = h * 5.5, sx = X - w * 0.5, sy = Y - w * 0.5625 * 0.63, k = 960 / w; c.imageSmoothingQuality = 'high'; c.drawImage(v.cv, sx * v.sc, sy * v.sc, w * v.sc, w * 0.5625 * v.sc, 0, 0, 960, 540); c.save(); c.scale(k, k); c.translate(-sx, -sy);
      const b = h * 1.42, iki = [[-0.9, -0.74, -0.13, 0, [11, 5, 23]], [0.9, -0.74, 0.13, 1, [14, 2, 8]]], kare = (f) => { for (const [x, y, a, o, m] of iki) { c.save(); f(X + x * h, Y + y * h, a, o, m); c.restore(); } };
      c.filter = 'blur(7px)'; c.fillStyle = 'rgba(8,2,0,.62)'; kare((x, y, a) => { c.translate(x + h * 0.5, y + h * 1.05); c.rotate(a); c.fillRect(-b / 2, -b / 2, b, b); }); c.filter = 'none'; // havadan düşen uzun gölge
      const n = c.createRadialGradient(X, Y, 4, X, Y, h * 0.95); n.addColorStop(0, 'rgba(255,226,150,.95)'); n.addColorStop(0.45, 'rgba(255,190,92,.55)'); n.addColorStop(1, 'rgba(255,170,60,0)'); c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = n; c.fillRect(X - h, Y - h, h * 2, h * 2); c.fillStyle = 'rgba(255,214,130,.4)'; c.fillRect(X - h / 2, Y - h / 2, h, h); c.restore(); c.strokeStyle = '#fff0c0'; c.lineWidth = 5; c.strokeRect(X - h / 2 + 3, Y - h / 2 + 3, h - 6, h - 6);
      kare((x, y, a, o, m) => { c.translate(x, y); c.rotate(a); c.fillStyle = '#2a1408'; c.fillRect(-b / 2 + 3, -b / 2 + 8, b, b); c.drawImage(Z.karo(m[0], m[1], m[2], b * k, v.oda.ham, v.oda.kord, Array(4).fill(o + 1)), -b / 2, -b / 2, b, b); const p = c.createLinearGradient(-b / 2, -b / 2, b / 2, b / 2); p.addColorStop(0, 'rgba(255,240,205,.3)'); p.addColorStop(0.6, 'rgba(255,240,205,0)'); c.fillStyle = p; c.fillRect(-b / 2, -b / 2, b, b); c.strokeStyle = TK[o].koyu; c.lineWidth = 13; c.strokeRect(-b / 2, -b / 2, b, b); c.strokeStyle = o ? '#ffc94f' : '#e0503a'; c.lineWidth = 8; c.strokeRect(-b / 2, -b / 2, b, b); }); c.restore();
    },
  });
})();
