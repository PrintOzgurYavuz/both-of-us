(function () {
  const S = window.CitPitSim, LV = window.CITPIT_LEVELS, say = (n) => n.toString(2).replace(/0/g, '').length, RB = ['#f2a93b', '#d9568b', '#5b8fe8'];
  const bnc = (on, k) => `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="${on ? RB[k] : 'rgba(30,20,34,.5)'}" stroke="${on ? '#2b2030' : 'rgba(255,240,225,.55)'}" stroke-width="1.6"/>${on ? '<circle cx="9" cy="8.500" r="2.600" fill="#fff" opacity=".8"/>' : ''}</svg>`;
  const pul = (on) => `<svg viewBox="0 0 24 24"><path d="M12 2.2l2.9 6.3 6.9.8-5.1 4.700 1.400 6.800L12 17.400l-6.100 3.400 1.400-6.800L2.200 9.300l6.900-.8z" fill="${on ? '#ffc93f' : 'rgba(120,110,90,.28)'}" stroke="${on ? '#a8651d' : 'none'}" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
  const sn = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`, hak = (i) => LV[i].olum || 0;
  const KAPAK = { ad: 'Omuz Ver', yer: 0, ucu: 'Birbirinizin başına çıkabilirsiniz. Yüksüğü alıp iliğe birlikte girin.', cit: [3, 15], pit: [5, 15], cik: [28, 12], yuk: [23, 9], kat: [[13, 13, 18, 3], [21, 10, 5, 1]], asansor: [{ x0: 10, y0: 16, x1: 10, y1: 13, w: 3, ch: 1 }], kol: [{ x: 15, y: 12, ch: 1 }], bon: [[4, 12], [25, 7], [30, 10]] }; // yalnız kapak resminin sahnesi
  GAMES.push({
    id: 'citpit', tur: 'hareket', name: 'Çıt ile Pıt', line: 'İki düğme, bir ilik. Tek başına kimse geçemez.', local: true,
    desc: 'Dikiş kutusunda iki kişilik bulmaca. Birbirinizin başına çıkın, ağır makaraları birlikte itin, yüksüğü alıp iliği açın. Neredeyse her bölümde kural değişir: aynı ipe dikilirsiniz, biriniz kabarır, biriniz tavanda yürür, bazen de tuşlarınız birbirine karışır.',
    roles: [['Çıt', 'yuvarlak, kırmızı düğme'], ['Pıt', 'köşeli, yeşil düğme']],
    keys: [['← →  /  A D', 'yürü, makara it'], ['↑ W Boşluk', 'zıpla'], ['↓ S E', 'kolu çevir, yüksüğü at, ipi çek'], ['1 2 3 4', 'tepki gönder'], ['R', 'bölümü baştan al']],
    localKeys: [['Çıt: W A D, S', 'zıpla, yürü; kol, yüksük, ip'], ['Pıt: ↑ ← →, ↓', 'zıpla, yürü; kol, yüksük, ip'], ['R', 'bölümü baştan al']],
    stages: LV.map((l) => l.ad), restart: true, music: (i) => ['sabah', 'aksam', 'ocak', 'gece', 'aksam'][LV[i].yer],
    badge: (r) => '★'.repeat(say(r.s)) + '☆'.repeat(3 - say(r.s)),
    better: (a, b) => ({ s: (a ? a.s : 0) | b.s, t: a ? Math.min(a.t, b.t) : b.t }),
    begin(i) {
      const L = S.build(LV[i]);
      return { init: () => S.init(L), clone: S.clone, step: (s, inp) => S.step(L, s, inp), hash: (s) => fnv(JSON.stringify(s)), L,
        over: (s) => (s.win ? { s: 1 | (s.bon === 7 ? 2 : 0) | (s.olum <= hak(i) ? 4 : 0), t: s.f / 60, b: s.bon, o: s.olum } : null),
        card: (r) => ({ title: i === LV.length - 1 ? 'Son düğme de iliklendi!' : 'İliklendi!', html: `<div class="pips">${[0, 1, 2].map((k) => pul(r.s >> k & 1)).join('')}</div><p>${LV[i].ad}, ${sn(r.t)}<br>Boncuklar: ${say(r.b)}/3${r.s & 4 ? ', hiç sökülmeden geçtiniz' : `, ${r.o} kez söküldünüz`}</p>` }) };
    },
    view(box, hud, sess, i, audio, o) {
      const cv = document.createElement('canvas'), c = cv.getContext('2d'), v = new CitPitView(sess.L, i, audio, o); box.append(cv);
      hud.innerHTML = '<div class="tt name"></div><div class="tt pips"></div><div class="tt tip"></div>'; const [nm, pp, tip] = hud.children; nm.textContent = `${i + 1}. ${LV[i].ad}`; tip.textContent = LV[i].ucu; let son = -1, sc = 1;
      return {
        resize(w, h, dpr) { const k = Math.min(w / 1280, h / 720), cw = Math.round(1280 * k), ch = Math.round(720 * k); sc = Math.min(2.5, k * dpr); cv.width = 1280 * sc; cv.height = 720 * sc; cv.style.width = cw + 'px'; cv.style.height = ch + 'px'; v.paint(sc); const x = (w - cw) / 2, y = (h - ch) / 2; nm.style.cssText = `left:${x + 18}px;top:${y + 9 * k}px${LV[i].yer === 4 ? ';color:#3b2430;text-shadow:none' : ''}`; pp.style.cssText = `left:50%;transform:translateX(-50%) scale(${Math.max(0.55, k * 0.72)});transform-origin:top;top:${y + 4 * k}px`; },
        events: (a, b) => v.events(a, b), correct: (a, b, w) => v.correct(a, b, w), emote: (w, n) => v.emote(w, n),
        frame(a, b, al, dt, info) { c.setTransform(sc, 0, 0, sc, 0, 0); v.draw(c, a, b, al, dt, info); if (b.bon !== son) { son = b.bon; pp.innerHTML = [0, 1, 2].map((k) => bnc(b.bon >> k & 1, k)).join(''); } tip.style.opacity = b.f < 60 * 14 ? 1 : 0; },
        destroy() {},
      };
    },
    poster(cv) { // gerçek oyun sahnesi
      const L = S.build(KAPAK), s = S.init(L), v = new CitPitView(L, 0, { play() {}, loop() {} }, { local: true }), c = cv.getContext('2d'); cv.width = 960; cv.height = 540; v.t = 2;
      s.p[1].x = 20.2 * 40; s.p[1].y = 13 * 40 - 32; s.p[1].g = 1; s.p[0].x = 20.1 * 40; s.p[0].y = 13 * 40 - 64; s.p[0].g = 1; s.p[0].on = 11; s.p[1].f = 1; v.paint(1.6); c.setTransform(1.6, 0, 0, 1.6, -1010, -370); v.draw(c, s, s, 1, 0.016, {}); return true;
    },
  });
})();
