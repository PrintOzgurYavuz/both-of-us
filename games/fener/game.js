(function () {
  const S = window.FenerSim, LV = window.FENER_LEVELS, V = window.FenerView, say = (n) => (n & 1) + (n >> 1 & 1) + (n >> 2 & 1);
  const lam = (on) => `<svg viewBox="0 0 30 40"><path d="M9 13h12l3 21H6z" fill="${on ? '#e9a63a' : '#cfc3a2'}" stroke="#2c2019" stroke-width="1.700"/><path d="M8 13l7-8 7 8z" fill="#8f2f1f" stroke="#2c2019" stroke-width="1.700"/><path d="M4 35h22v3H4z" fill="#2c2019"/>${on ? '<path d="M15 18c4 5 3 10 0 11-3-1-4-6 0-11z" fill="#fff3cc"/>' : ''}</svg>`;
  // Menü kartındaki hatırlatma. [ilk anlatıldığı gece, rol, bu gecede geçiyor mu, cümle]. Yalnız o rolün bildiği yazılır, oyunun durumuna bakılmaz: gizli bir şey sızamaz.
  const es = (D) => D.is.some((q) => q.es || q.t === 'yuva' || q.t === 'kafes'), var_ = () => true, KURAL = [
    [1, 0, (D) => !D.kesik, 'Fareyi basılı tut, ışık oraya gider. Kayığı yalnız ışık üstündeyken görürsün, düdük çalarsa yeri kısa süre görünür.'],
    [1, 0, (D) => D.kesik, 'Kayığı yalnız ışık üstündeyken görürsün, düdük çalarsa yeri kısa süre görünür.'],
    [1, 0, (D) => !D.kit && !D.kesik, 'Işık yandıkça yağ azalır. Boşluk kepengi kapatır, yağ toplanır.'],
    [1, 0, es, 'Neyin arandığı senin defterinde yazar. Nerede olduğunu ya da nasıl göründüğünü kayıkçı bilir.'],
    [2, 0, (D) => (D.cicek || []).length, 'Işığı çiçeğin üstünde tutunca açılır, bir süre çevresini aydınlatır. Işığın giremediği yeri böyle aydınlatırsın.'],
    [1, 1, var_, 'Kayaları ancak ışıkta görürsün. Karanlıkta yalnız dibindeki köpük seçilir.'],
    [1, 1, var_, 'Boşluk düdük çalar, fenerci yerini kısa süre görür.'],
    [1, 1, var_, 'İşe ışıkta ve yavaşken yanaşılır. Su, kürek bırakınca boşalır.'],
    [1, 1, es, 'Bir işaret yanlışsa önce oradan açıl, sonra yeniden yanaş.'],
    [2, 1, (D) => (D.cicek || []).length, 'Açık çiçeğin halkasında ışıktaymış gibi görürsün.'],
    [5, 1, (D) => (D.karalti || []).length, 'Karaltı karanlıkta yaklaşır, ışıktan kaçar. Yönünü hemen söyle.'],
    [5, 0, (D) => (D.karalti || []).length, 'Karaltı ışıktan kaçar. Kayıkçının söylediği yöne ışık tut.'],
  ], CEZA = (D) => (D.sert ? 'Yanlış işaret kayığa su aldırır, sesleri susturur ve o işi baştan başlatır.' : 'Yanlış işaret kayığa su aldırır, sesleri susturur. İlkinde biten adımlar durur, arkasından bir daha yanılırsanız o iş baştan başlar.');
  const bilgi = (i, rol) => { const D = LV[i], c = es(D) ? [CEZA(D)] : [], tek = (r, z) => [D.ucu[r], ...z, ...KURAL.filter(([g, q, f]) => q === r && g <= i + 1 && f(D)).map((q) => q[3])]; return rol === 0 || rol === 1 ? tek(rol, c) : tek(0, []).map((x) => 'Fenerci: ' + x).concat(tek(1, []).map((x) => 'Kayıkçı: ' + x), c); };
  GAMES.push({
    id: 'fener', tur: 'hareket', name: 'Deniz Feneri', line: 'Biri ışığı tutar, öteki karanlıkta kürek çeker.', local: false, restart: 'menu', sonBekle: 2200,
    desc: 'Fenerci haritayı görür ama kayığı ancak ışık değince seçer. Kayıkçı çanları, solukları, suyun yönünü bilir ama kayaları ancak ışıkta görür. Hangi çanın arandığı birinin defterinde, nerede çaldığı ötekinin kulağında: yanlışı kayığa su alır. Işık yol gösterir, çiçek açar, karaltıyı kovar; bazı geceler de değmemesi gereken bir yere değer. Pusula yönleriyle konuşun, kulaklık takın.',
    roles: [['Fenerci', 'haritanın başında'], ['Kayıkçı', 'denizde']],
    keys: [['Fenerci', ''], ['Fare basılı', 'ışığı oraya götür'], ['← →, ↑ ↓', 'çevir, uzat ya da kısalt'], ['Boşluk', 'kepengi kapat, yağ toplansın'], ['Sağ fare, X', 'haritaya çiz, sil'], ['Kayıkçı', ''], ['← →, ↑ ↓', 'dön, kürek çek, siya et'], ['Boşluk', 'düdük: yerini fenerciye gösterir'], ['H', 'gecenin ipucunu aç, kapa'], ['1 2 3 4', 'tepki gönder']],
    stages: LV.map((l) => l.ad), extra: {}, music: () => null, badge: (r) => '★'.repeat(say(r.s)) + '☆'.repeat(3 - say(r.s)), better: (a, b) => ({ s: (a ? a.s : 0) | b.s, t: a ? Math.min(a.t, b.t) : b.t }),
    begin(i) {
      const L = S.build(LV[i]), D = LV[i];
      return { L, init: () => S.init(L), clone: S.clone, step: (s, u) => S.step(L, s, u), hash: (s) => fnv(JSON.stringify(s)),
        over: (s) => (s.son ? { s: 1 | (s.olum ? 0 : 2) | (s.t <= D.sure * 60 ? 4 : 0), t: s.t / 60, o: s.olum } : null),
        card: (r) => ({ title: i === LV.length - 1 ? 'Nöbet bitti' : 'Sabah oldu', html: `<p class="fn-gun">${D.gun}, ${i + 1}. gece</p><p class="fn-son">${D.son}</p><div class="fn-lam"><div>${lam(1)}<span>${V.saat(r.t)}<br>sürdü</span></div><div>${lam(r.s & 2)}<span>${r.o ? `${r.o} kez<br>baştan` : 'Hiç<br>batmadan'}</span></div><div>${lam(r.s & 4)}<span>${V.saat(D.sure)}<br>altında</span></div></div>` }) };
    },
    bilgi,
    view(box, hud, sess, i, audio, o) { return new V.Gorunum(box, hud, sess, i, audio, o); },
    poster(cv) { V.kapak(cv); },
  });
})();
