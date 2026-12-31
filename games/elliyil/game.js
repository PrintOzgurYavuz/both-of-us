(function () {
  const S = window.ElliYilSim, LV = window.ELLIYIL_LEVELS, V = window.ElliYilView;
  GAMES.push({
    id: 'elliyil', tur: 'zeka', name: 'Elli Yıl', line: 'Aynı avlu. Biriniz 1976\'da, öteki 2026\'da.', local: true, sonBekle: 1700, restart: true,
    desc: 'Acelesi olmayan, konuşa konuşa çözülen bir zekâ oyunu. Nermin\'in 1976\'da ittiği taş, Deniz\'in 2026\'daki avlusunda da yer değiştirir; onun diktiği fidan ötekinin önünde koca ağaçtır. Deniz\'in yaptığı ise geçmişi değiştirmez, tek istisna saat taşıdır. İkiniz de kendi paspasınıza aynı anda varınca avlu çözülür. Süre yok, her hamle geri alınır.',
    roles: [['Nermin', '1976'], ['Deniz', '2026']], keys: [['W A S D ya da oklar', 'yürü, it, ağaç devir'], ['Z', 'son hamleyi geri al'], ['R', 'avluyu baştan al'], ['1 2 3 4', 'tepki gönder']], localKeys: [['W A S D', 'Nermin, 1976'], ['Oklar', 'Deniz, 2026'], ['Z', 'son hamleyi geri al'], ['R', 'baştan al']],
    stages: LV.map((l) => l.ad), extra: { KeyZ: 16, Backspace: 16 }, music: (i) => (i < 10 ? 'sabah' : i < 20 ? 'aksam' : 'gece'), badge: (r) => (r ? `${r.n} hamle` : ''), better: (a, b) => (a && a.n <= b.n ? a : { n: b.n }),
    begin(i) { const L = S.build(LV[i]); return { L, init: () => S.init(L), clone: S.clone, step: (s, u) => S.step(L, s, u), hash: (s) => fnv(JSON.stringify(s)), over: (s) => (s.son ? { n: s.n } : null), card: (r) => ({ title: r.n <= LV[i].en ? 'En kısa yoldan' : 'Avlu çözüldü', html: `<p style="font-size:19px">${LV[i].son || LV[i].not}</p><p style="font-size:16px;opacity:.75">${r.n} hamle. En kısa yol ${LV[i].en}.</p>` }) }; },
    view(box, hud, sess, i, audio, o) { return new V.Gorunum(box, hud, sess.L, i, audio, o); },
    poster(cv) { cv.width = 960; cv.height = 540; const D = { w: 5, h: 4, m: '#y.#. ..~~. ..~~. .d...', a: 11, b: 14, x: 4, y: 4, t: [6], f: [10], en: 0, ad: '', not: '' }, b = document.createElement('div'), L = S.build(D), v = new V.Gorunum(b, b, L, 0, { play() {}, tone() {}, hiss() {} }, { role: 0, local: true }); v.ust = () => {}; v.resize(960, 540, 1); v.k = 0.62; v.ox = -16; v.oy = 12; const s = S.init(L); s.q[1] = 14; s.yon = [1, 0]; v.frame(s, s, 1, 1e-4, { names: [' ', ' '] }); cv.getContext('2d').drawImage(v.cv, 0, 0); },
  });
})();
