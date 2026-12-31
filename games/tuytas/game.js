(function () {
  const S = window.TuyTasSim, LV = window.TUYTAS_LEVELS;
  const star = (on) => `<svg viewBox="0 0 24 24"><path d="M12 2.2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.4l-6.1 3.4 1.4-6.8L2.2 9.3l6.9-.8z" fill="${on ? '#ffc93f' : 'rgba(120,110,90,.28)'}" stroke="${on ? '#a8651d' : 'none'}" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
  const count = (n) => (n & 1) + (n >> 1 & 1) + (n >> 2 & 1);
  const KAPAK = { name: 'Sal', sky: 1, tip: 'Biri salı yürütür, öteki geçer. Sonra sıra değişir.', tuy: [5, 12], tas: [6, 12], exit: [29, 12], solid: [[1, 13, 7, 3], [24, 13, 7, 3]], thorn: [[8, 15, 16, 1]], lifts: [{ x0: 8, y0: 13, x1: 21, y1: 13, w: 3, ch: 1, v: 2.4 }], plates: [{ x: 3, y: 12, ch: 1 }, { x: 26, y: 12, ch: 1, heavy: 1 }], stars: [[15, 11], [12, 10], [18, 10]] }; // yalnız kapak resminin sahnesi
  GAMES.push({
    id: 'tuytas', tur: 'hareket', name: 'Tüy ile Taş', line: 'Biri uçar, biri batar. Eve birlikte dönülür.', local: true,
    desc: 'İki kişilik bulmaca platformu. Tüy hafiftir: yükseğe zıplar, süzülür, suda yüzer, rüzgâra biner. Taş ağırdır: kasa iter, suyun dibinde yürür, ağır plakalara basar, çatlak zemini kırar ve Tüy\'ü havaya fırlatır. Bölüm, ikiniz de yuvadaki fenerin altında durunca biter.',
    roles: [['Tüy', 'hafif, süzülür'], ['Taş', 'ağır, iter']],
    keys: [['← →  /  A D', 'yürü'], ['↑ W Boşluk', 'zıpla, Tüy için basılı tut: süzül'], ['↓ S E', 'Taş: sırtındaki Tüy\'ü fırlat'], ['1 2 3 4', 'tepki gönder'], ['R', 'bölümü baştan al']],
    localKeys: [['Tüy: W A D, S', 'zıpla, yürü, buluttan in'], ['Taş: ↑ ← →, ↓', 'zıpla, yürü, fırlat'], ['R', 'bölümü baştan al']],
    stages: LV.map((l) => l.name), restart: true, music: (i) => ['sabah', 'sabah', 'aksam', 'aksam', 'gece'][LV[i].sky || 0],
    badge: (r) => '★'.repeat(count(r.s)) + '☆'.repeat(3 - count(r.s)),
    better: (a, b) => ({ s: (a ? a.s : 0) | b.s, t: a ? Math.min(a.t, b.t) : b.t }),
    begin(i) {
      const L = S.build(LV[i]);
      return { init: () => S.init(L), clone: S.clone, step: (s, inp) => S.step(L, s, inp), hash: (s) => fnv(JSON.stringify(s)), L,
        over: (s) => (s.win ? { s: s.stars, t: s.f / 60 } : null),
        card: (r) => ({ title: i === LV.length - 1 ? 'Eve vardınız!' : 'Fener yandı!', html: `<div class="pips">${[0, 1, 2].map((k) => star(r.s >> k & 1)).join('')}</div><p>${LV[i].name}, ${Math.floor(r.t / 60)}:${String(Math.floor(r.t % 60)).padStart(2, '0')}</p>` }) };
    },
    view(box, hud, sess, i, audio) {
      const cv = document.createElement('canvas'), c = cv.getContext('2d'), v = new TuyTasView(sess.L, i, audio); box.append(cv);
      hud.innerHTML = `<div class="tt name"></div><div class="tt pips"></div><div class="tt tip"></div>`;
      const [nm, pp, tip] = hud.children; nm.textContent = `${i + 1}. ${LV[i].name}`; tip.textContent = LV[i].tip; let shown = -1, sc = 1;
      return {
        resize(w, h, dpr) {
          const k = Math.min(w / 1280, h / 720), cw = Math.round(1280 * k), chh = Math.round(720 * k); sc = Math.min(2.5, k * dpr);
          cv.width = 1280 * sc; cv.height = 720 * sc; cv.style.width = cw + 'px'; cv.style.height = chh + 'px'; v.paint(sc);
          const x = (w - cw) / 2, y = (h - chh) / 2; nm.style.cssText = `left:${x + 18}px;top:${y + 9 * k}px`; pp.style.cssText = `left:50%;transform:translateX(-50%) scale(${Math.max(0.6, k * 0.8)});transform-origin:top;top:${y + 4 * k}px`;
        },
        events: (a, b) => v.events(a, b), correct: (a, b, w) => v.correct(a, b, w), emote: (w, n) => v.emote(w, n),
        frame(a, b, al, dt, info) {
          c.setTransform(sc, 0, 0, sc, 0, 0); v.draw(c, a, b, al, dt, info);
          if (b.stars !== shown) { shown = b.stars; pp.innerHTML = [0, 1, 2].map((k) => star(shown >> k & 1)).join(''); }
          tip.style.opacity = b.f < 60 * 14 ? 1 : 0;
        },
        destroy() {},
      };
    },
    poster(cv) { // gerçek oyun sahnesi
      const L = S.build(KAPAK), s = S.init(L), v = new TuyTasView(L, 4, { play() {}, loop() {} }), c = cv.getContext('2d'); cv.width = 960; cv.height = 540;
      s.tas.x = 13.4 * 40; s.tas.y = 13 * 40 - 34; s.tas.g = 1; s.ch = 2; s.lifts[0].t = 0.36; s.tuy.x = 13.5 * 40; s.tuy.y = s.tas.y - 30; s.ride = 1; s.tuy.g = 1; s.stars = 2; v.paint(0.75); c.setTransform(0.75, 0, 0, 0.75, 0, 0); v.draw(c, s, s, 1, 0.016, {}); return true;
    },
  });
})();
