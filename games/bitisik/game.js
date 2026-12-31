(function () {
  const S = window.BitisikSim, LV = window.BITISIK_LEVELS, V = window.BitisikView, YAN = 1 << 26, kacis = (t) => t.replace(/</g, '&lt;');
  const css = document.createElement('style'); css.textContent = '.bt-gec{position:absolute;left:14px;bottom:14px;pointer-events:auto;background:#fbf3e1;color:#1d2321;font-weight:700;border-radius:12px;padding:10px 16px}.bt-mek{background:#fffaf0;border:1px solid #dccfae;border-radius:10px;padding:16px 18px;font-size:19px;line-height:1.5;font-weight:500}.bt-mek+.bt-mek{margin-top:-4px}'; document.head.append(css);
  GAMES.push({
    id: 'bitisik', tur: 'zeka', name: 'Bitişik Daire', line: 'Aynı duvarın iki yanı. Kilitler konuşarak açılır.', local: false, solo: 'Tek başına dene', sonBekle: 1500,
    desc: 'Konuşma ve bulmaca oyunu, sesli arama açıkken oynayın. Aranızda bir duvar var, düzeneğin yarısı sende, yarısı onda. Kimse ötekinin gördüğünü göremez. Her denemede bilmece baştan üretilir, ezber işe yaramaz. Her gece duvarın içinden iki eski komşunun mektubu çıkar. Yanınızda kâğıt kalem olsun.',
    roles: [['Saatçinin dairesi', 'sol'], ['Piyanolu daire', 'sağ']], keys: [['Fare', 'düğmeler ve kollar'], ['Oklar, W A S D', 'fareyi yürüt'], ['Boşluk', '“Şimdi” düğmesi'], ['Duvara tıkla', 'ötekine vur'], ['1 2 3 4', 'tepki gönder']],
    stages: LV.map((l) => l.ad), extra: {}, music: (i) => ['aksam', 'gece'][i & 1], badge: (r) => '★'.repeat(r.s) + '☆'.repeat(3 - r.s), better: (a, b) => (a && a.s >= b.s ? a : { s: b.s }),
    begin(i, local) {
      const L = S.build(LV[i]); return { L, init: () => S.init(L, local), clone: S.clone, hash: (s) => fnv(JSON.stringify(s)), step: (s, u) => S.step(L, s, local ? (u[0] & YAN ? [0, u[0] & ~YAN] : [u[0], 0]) : u),
        over: (s) => (s.son ? { s: s.hata ? (s.hata < 3 ? 2 : 1) : 3, h: s.hata } : null),
        card(r, rol, ad) { const hep = local || i === LV.length - 1, m = LV[i].m, ben = rol === 1 ? 1 : 0, k = (q) => `<p class="bt-mek">${kacis(m[q])}</p>`; return { title: i === LV.length - 1 ? 'Duvar yok artık' : 'Duvardan mektup çıktı', html: `${hep ? k(0) + k(1) : k(ben)}<p>${r.h ? `${r.h} sigorta yandı.` : 'Hiç sigorta yakmadınız.'}${hep ? '' : ' Onda başka bir mektup var, birbirinize okuyun.'}</p>` }; } };
    },
    view(box, hud, sess, i, audio, o) { return new V.Gorunum(box, hud, sess.L, i, audio, o); },
    poster(cv) { cv.width = 960; cv.height = 540; const c = cv.getContext('2d'), L = S.build(LV[0]), s = S.init(L); s.f = 40; S.step(L, s, [201, 201]); for (const y of [0, 1]) { const b = document.createElement('div'), v = new V.Gorunum(b, b, L, 0, { play() {}, tone() {}, hiss() {}, unlock() {} }, { role: y }); v.off.forEach((f) => f()); v.off = []; v.resize(960, 540, 1); v.kap = 1; v.ustluk = () => {}; v.bas = v.ayrac = () => {}; v.k = 0.62; v.ox = y ? 729 - 640 * 0.62 : 231 - 640 * 0.62; v.oy = 270 - 352 * 0.62; v.arka = null; v.frame(s, s, 1, 1e-4, { names: ['', ''] }); c.save(); c.beginPath(); c.rect(y ? 492 : 0, 0, 480, 540); c.clip(); c.drawImage(v.cv, 0, 0); c.restore(); } const g = c.createLinearGradient(462, 0, 498, 0); g.addColorStop(0, '#6d4b3a'); g.addColorStop(0.5, '#c59b78'); g.addColorStop(1, '#6d4b3a'); c.fillStyle = g; c.fillRect(462, 0, 36, 540); c.strokeStyle = 'rgba(60,30,20,.6)'; c.lineWidth = 2; for (let y = 0; y < 30; y++) { c.strokeRect(462 + (y % 2 ? -18 : 0), y * 18, 36, 18); } },
  });
})();
