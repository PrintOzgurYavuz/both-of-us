(function () {
  const S = window.KozCiySim, LV = window.KOZCIY_LEVELS, say = (n) => n.toString(2).replace(/0/g, '').length;
  const alev = (on) => `<svg viewBox="0 0 24 24"><path d="M12 1.5c1 4 6 6.500 6.500 12.500A6.600 6.600 0 0 1 12 22a6.600 6.600 0 0 1-6.500-7.500C5.700 11.500 8 11 8.500 8c2 1 2.300 2 2.500 3 1.500-2.500 1.800-6 1-9.500z" fill="${on ? '#ff8a35' : 'rgba(30,20,34,.55)'}" stroke="${on ? '#8e2418' : 'rgba(255,240,225,.5)'}" stroke-width="1.300"/></svg>`;
  const damla = (on) => `<svg viewBox="0 0 24 24"><path d="M12 1.800c3 5 6.800 8 6.800 12.800a6.800 6.800 0 0 1-13.600 0C5.200 9.800 9 6.800 12 1.800z" fill="${on ? '#6fcdf2' : 'rgba(30,20,34,.55)'}" stroke="${on ? '#1b4f86' : 'rgba(255,240,225,.5)'}" stroke-width="1.300"/></svg>`;
  const pul = (on) => `<svg viewBox="0 0 24 24"><path d="M12 2.2l2.9 6.3 6.9.8-5.1 4.700 1.400 6.800L12 17.400l-6.100 3.400 1.400-6.800L2.200 9.300l6.900-.8z" fill="${on ? '#ffc93f' : 'rgba(120,110,90,.28)'}" stroke="${on ? '#a8651d' : 'none'}" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
  const sn = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  const KAPAK = { ad: 'Ayrı Yollar', yer: 0, ucu: 'Uzun havuzdan yalnızca sahibi geçer. Kapıları birbirinize açın.', koz: [2, 15], ciy: [4, 15], kk: [4, 7], kc: [7, 7], kat: [[1, 14, 2, 1], [5, 12, 16, 1], [28, 14, 3, 1], [23, 12, 3, 1], [28, 10, 3, 1], [1, 8, 25, 1]], su: [[6, 16, 8], [17, 8, 2]], kor: [[8, 12, 6], [12, 8, 2]], kapi: [{ x: 17, y: 13, h: 3, ch: [1] }, { x: 19, y: 9, h: 3, ch: [2] }], dugme: [{ x: 16, y: 11, ch: 1 }, { x: 21, y: 15, ch: 2 }], kiv: [[10, 10], [24, 11], [13, 6]], dam: [[9, 14], [26, 14], [18, 6]] }; // yalnız kapak resminin sahnesi
  GAMES.push({
    id: 'kozciy', tur: 'hareket', name: 'Köz ile Çiy', line: 'Biri ateş, biri su. Değince buhar olurlar.', local: true,
    desc: 'Eski bir hamamda iki kişilik bulmaca platformu. Köz kordan geçer, buzu eritir, ocağı yakar. Çiy sudan geçer, kurnayı doldurup filizleri büyütür. Birinin yolu her zaman ötekinin elindedir. Yan yanayken zıplayan, çıkan buharla iki kat yükselir.',
    roles: [['Köz', 'ateş: kordan geçer'], ['Çiy', 'su: sudan geçer']],
    keys: [['← →  /  A D', 'yürü, taşı it'], ['↑ W Boşluk', 'zıpla (yan yanayken: buhar zıplaması)'], ['↓ S E', 'kolu çevir, raftan in'], ['1 2 3 4', 'tepki gönder'], ['R', 'bölümü baştan al']],
    localKeys: [['Köz: W A D, S', 'zıpla, yürü, kolu çevir'], ['Çiy: ↑ ← →, ↓', 'zıpla, yürü, kolu çevir'], ['R', 'bölümü baştan al']],
    stages: LV.map((l) => l.ad), restart: true, music: (i) => ['ocak', 'aksam', 'sabah', 'aksam', 'gece'][LV[i].yer],
    badge: (r) => '★'.repeat(say(r.s)) + '☆'.repeat(3 - say(r.s)),
    better: (a, b) => ({ s: (a ? a.s : 0) | b.s, t: a ? Math.min(a.t, b.t) : b.t }),
    begin(i) {
      const L = S.build(LV[i]);
      return { init: () => S.init(L), clone: S.clone, step: (s, inp) => S.step(L, s, inp), hash: (s) => fnv(JSON.stringify(s)), L,
        over: (s) => (s.win ? { s: 1 | (s.tas[0] === 7 && s.tas[1] === 7 ? 2 : 0) | (s.olum ? 0 : 4), t: s.f / 60, k: s.tas[0], d: s.tas[1], o: s.olum } : null),
        card: (r) => ({ title: i === LV.length - 1 ? 'Hamam artık sizin!' : 'Geçtiniz!', html: `<div class="pips">${[0, 1, 2].map((k) => pul(r.s >> k & 1)).join('')}</div><p>${LV[i].ad}, ${sn(r.t)}<br>Taşlar: ${say(r.k) + say(r.d)}/6${r.s & 4 ? ', kimse başa dönmedi' : `, ${r.o} kez başa döndünüz`}</p>` }) };
    },
    view(box, hud, sess, i, audio) {
      const cv = document.createElement('canvas'), c = cv.getContext('2d'), v = new KozCiyView(sess.L, i, audio); box.append(cv);
      hud.innerHTML = '<div class="tt name"></div><div class="tt pips"></div><div class="tt tip"></div>'; const [nm, pp, tip] = hud.children; nm.textContent = `${i + 1}. ${LV[i].ad}`; tip.textContent = LV[i].ucu; let son = '', sc = 1;
      return {
        resize(w, h, dpr) { const k = Math.min(w / 1280, h / 720), cw = Math.round(1280 * k), ch = Math.round(720 * k); sc = Math.min(2.5, k * dpr); cv.width = 1280 * sc; cv.height = 720 * sc; cv.style.width = cw + 'px'; cv.style.height = ch + 'px'; v.paint(sc); const x = (w - cw) / 2, y = (h - ch) / 2; nm.style.cssText = `left:${x + 18}px;top:${y + 9 * k}px`; pp.style.cssText = `left:50%;transform:translateX(-50%) scale(${Math.max(0.55, k * 0.72)});transform-origin:top;top:${y + 4 * k}px`; },
        events: (a, b) => v.events(a, b), correct: (a, b, w) => v.correct(a, b, w), emote: (w, n) => v.emote(w, n),
        frame(a, b, al, dt, info) { c.setTransform(sc, 0, 0, sc, 0, 0); v.draw(c, a, b, al, dt, info); const y = b.tas.join(); if (y !== son) { son = y; pp.innerHTML = [0, 1, 2].map((k) => alev(b.tas[0] >> k & 1)).join('') + [0, 1, 2].map((k) => damla(b.tas[1] >> k & 1)).join(''); } tip.style.opacity = b.f < 60 * 14 ? 1 : 0; },
        destroy() {},
      };
    },
    poster(cv) { // gerçek oyun sahnesi
      const L = S.build(KAPAK), s = S.init(L), v = new KozCiyView(L, 3, { play() {}, loop() {}, hiss() {} }), c = cv.getContext('2d'); cv.width = 960; cv.height = 540; v.t = 2;
      s.p[0].x = 10.4 * 40; s.p[0].y = 12 * 40 - 34; s.p[0].g = 1; s.p[1].x = 11.6 * 40; s.p[1].y = 14.4 * 40 - 34; s.p[1].vy = -3; s.p[1].vx = 2; v.paint(1.5); c.setTransform(1.5, 0, 0, 1.5, -270, -500); v.draw(c, s, s, 1, 0.016, {}); return true;
    },
  });
})();
