(function () {
  const S = window.GolgeSim, LV = window.GOLGE_LEVELS, V = window.GolgeView, H = window.GolgeSahne, Z = window.GolgeCizim;
  // Bitiş kartı ve kapak: aynı oda, köşesinden
  function pano(cv, i, kapak) {
    const L = S.build(LV[i]), W = cv.width, Hh = cv.height, r = W / 1600, K = new H.Kose(L, i, Math.min(0.6, r * 0.9)), c = cv.getContext('2d'), M = Z.MEVSIM[LV[i].mev], T = Z.tuval(1600 * r, 234 * r), m = T.getContext('2d'); m.setTransform(r, 0, 0, r, 0, -666 * r); V.masa(m, M, i, 0, 1600, 900); const ciz = (t) => {
      K.canli(0, t); K.canli(1, t); c.setTransform(r, 0, 0, r, 0, 0); c.fillStyle = '#160a05'; c.fillRect(0, 0, 1600, 900); K.ciz(c, 1, 2); V.masaKoy(c, T, 0, 1600, 1, 2); if (!kapak) return; for (const w of [0, 1]) { const [x, y, s] = V.lambaYeri(2, w, [0, 0, 0]); Z.lamba(c, w ? x - 60 : x + 60, y + 10, s * 1.5, t + w * 3, { r: w }); } V.esyalar(c, L, L.hd[0].p, 2); }; ciz(1.6); return { ciz, birak: () => K.birak() };
  }
  const css = document.createElement('style'); css.textContent = '#card .box:has(.go-kart){width:min(94vw,560px)}.go-kart{display:grid;gap:12px}.go-kart canvas{width:100%;border-radius:8px;display:block;background:#160a05}.go-kart div{display:grid;grid-template-columns:1fr 1fr;gap:18px}.go-kart p{margin:0;font:italic 500 18px/1.35 Georgia,serif;color:#3a2114}.go-kart p b{display:block;font:700 14px "Bricolage Grotesque",system-ui,sans-serif;color:#9a5a1e}.go-kart p+p b{color:#3c6f73}'; document.head.append(css);
  let canli = null; const oynat = () => { const cv = document.querySelector('.go-kart canvas'); if (!cv) { if (canli) { canli.p.birak(); canli = null; } return; } if (!canli || canli.cv !== cv) { if (canli) canli.p.birak(); canli = { cv, p: pano(cv, +cv.dataset.i), t0: performance.now() }; } canli.p.ciz(1 + ((performance.now() - canli.t0) / 1000) % 30); requestAnimationFrame(oynat); };
  const temiz = (t) => String(t || '').replace(/[<>&]/g, '');
  GAMES.push({
    id: 'golge', tur: 'sakin', name: 'Gölge Oyunu', line: 'Bir masa eşya, iki lamba, iki duvarda iki ayrı resim.', local: true, restart: 'menu', rSor: true, sonBekle: 9200,
    desc: 'Elektrik kesik, masada iki gaz lambası var. Aynı eşyaların gölgesi iki duvara birden düşer: biriniz Ada duvarını görür, ötekiniz Kıyı duvarını. Herkes yalnız kendi duvarındaki kömür çizgisini ve kendi eşyalarını bilir, ama oynattığınız her eşya iki resmi birden değiştirir. İki duvar aynı anda tutunca resimler canlanır. Süre ve ceza yok. Sesli arama açıkken oynayın.',
    roles: [['Ada duvarı', 'pirinç ayaklı eşyalar'], ['Kıyı duvarı', 'demir ayaklı eşyalar']],
    keys: [['Fare', 'ayağından sürükle: gezdir. Gövdesinden: çevir, kaldır. Gölgesinden: taşı. Tekerlek: yatır'], ['← →', 'yana'], ['↑ ↓', 'duvara, lambana doğru'], ['A D', 'çevir'], ['W S', 'kaldır, indir'], ['Q E', 'yatır'], ['Boşluk', 'sıradaki eşya'], ['Shift', 'ince ayar'], ['Z', 'geri al'], ['1 2 3 4', 'tepki gönder']],
    localKeys: [['Fare', 'iki tarafın eşyasını da tutar'], ['Ada', 'W A S D gezdir. Q basılıyken çevir, kaldır. Z X yatır, E sıradaki, C geri al'], ['Kıyı', 'Oklar gezdir. Sağ Shift basılıyken çevir, kaldır. M\'nin sağındaki iki tuş yatırır, Enter sıradaki, silme tuşu geri alır']],
    stages: LV.map((l) => l.ad), extra: {}, music: (i) => ['aksam', 'ocak', 'gece', 'sabah'][LV[i].mev], badge: (r) => (r ? 'canlandı' : ''), better: (a) => a || { ok: 1 },
    begin(i) {
      const L = S.build(LV[i]); return { L, init: () => S.init(L), clone: S.clone, hash: (s) => fnv(JSON.stringify(s)), step: (s, u) => S.step(L, s, u), over: (s) => (s.son ? { ok: 1 } : null),
        card: (r, rol, ad) => { requestAnimationFrame(() => { canli = null; oynat(); }); const kim = (k, t) => (ad && ad[k] ? `${t}, ${temiz(ad[k])}` : t); return { title: `${LV[i].A} ve ${LV[i].B}`, html: `<div class="go-kart"><canvas width="1000" height="390" data-i="${i}"></canvas><div><p><b>${kim(0, 'Ada')}</b>${LV[i].soz[0]}</p><p><b>${kim(1, 'Kıyı')}</b>${LV[i].soz[1]}</p></div></div>` }; } };
    },
    bilgi: (i, rol) => [LV[i].ipucu, rol < 0 ? '' : 'Ötekinin duvarını göremezsin. Eşyayı oynatırken ona ne değiştiğini sor.', 'Lambana yaklaşan eşya duvarında büyür. Çizgiye tam oturması gerekmez, ucundan kaçan ince pay sayılmaz.', 'İki duvar birlikte bir an durunca resim tutar.', 'Ayaklar üst üste gelirse aynı yere bir daha tıkla ya da eşyanın adına bas.'].filter(Boolean),
    view(box, hud, sess, i, au, o) { return new V.Gorunum(box, hud, sess, i, au, o); },
    poster(cv) { cv.width = 640; cv.height = 360; pano(cv, 0, 1).birak(); },
  });
})();
