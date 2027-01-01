(function () {
  const S = window.SantralSim, LV = window.SANTRAL_LEVELS, SZ = window.SANTRAL_SOZ, V = window.SantralView, D = window.SantralDil, YAN = 1 << 26;
  const css = document.createElement('style'); css.textContent = '.sn-gec{position:absolute;right:14px;bottom:14px;pointer-events:auto;background:#e9dcbb;color:#2a211b;font-weight:700;border-radius:6px;padding:10px 16px}.sn-res{display:block;width:100%;height:clamp(64px,13vh,106px);object-fit:cover;object-position:50% 78%;border-radius:4px}.sn-rap{font-family:Georgia,serif;font-size:18px;line-height:1.4;font-weight:600;margin:0}#card .box:has(.sn-res){width:min(92vw,560px);gap:12px}.sn-ic{display:grid;gap:10px;max-height:calc(100vh - 392px);min-height:90px;overflow:auto;scrollbar-width:thin}.sn-alt{font-size:16px;opacity:.8;margin:0}.sn-dok{font-size:16px;line-height:1.4;margin:0;padding-left:12px;border-left:3px solid #b4493d}'; document.head.append(css);
  const p = (t, c = 'sn-rap') => `<p class="${c}">${t}</p>`;
  GAMES.push({
    id: 'santral', tur: 'gerilim', name: 'Santral', line: 'Gece nöbeti. Arayanların hepsi insan değil.', local: false, solo: 'Tek başına dene', sonBekle: 1700, restart: 'menu',
    desc: 'Kırkpencere kasabasının telefon santralinde iki kişilik gece nöbeti, sesli arama açıkken oynayın. Biriniz panonun başında: lambalar, konuşma şeridi, fiş. Ötekiniz defterin başında: numaralar, harita, kayıtlar, kesme kolu. Arayanlardan bazıları insan değil. Kimi bağlayıp kimi keseceğinizi ancak iki masa birleşince anlarsınız, karar ikinizin mührüyle geçer. Yanlış karar bir evin ışığını söndürür. Süre yok. Numaralar ve çağrılar her gece baştan kurulur. Yanınızda kâğıt kalem olsun.',
    roles: [['Pano masası', 'lambalar ve fiş'], ['Defter masası', 'kayıtlar ve kol']], keys: [['Fare', 'lamba seç, fişi tak ya da sürükle, kolu indir'], ['Boşluk', 'mühür bas, kaldır'], ['Oklar, W A S D', 'klavyeyle gez'], ['E, Enter', 'seç'], ['Q', 'sonraki belge'], ['1 2 3 4', 'tepki gönder']],
    stages: LV.map((l) => l.ad), extra: {}, music: () => null, badge: (r) => (r ? (r.h ? '1 ışık söndü' : 'hepsi yanıyor') : ''), better: (a, b) => (a && a.h <= b.h ? a : { h: b.h }),
    begin(i, local) {
      const L = S.build(LV[i], i); return { L, init: () => S.init(L, local), clone: S.clone, hash: (s) => fnv(JSON.stringify(s)), step: (s, u) => S.step(L, s, local ? (u[0] & YAN ? [0, u[0] & ~YAN] : [u[0], 0]) : u),
        over: (s) => (s.son ? { h: s.h, sk: s.sk, iz: s.iz, yn: s.yn, dok: S.dokum(L, s), fin: s.fin, kim: s.fin > 0 ? D.KISI[S.veri(L, s).kim[s.fin]] : '', kal: !!s.kal, save: !s.kal, mu: s.on } : null),
        card(r) {
          const K = S.kartSoz(r, r.kal || r.h ? 0 : V.yanan(i)), son = K.son, res = '<canvas class="sn-res" width="732" height="212"></canvas>', dok = r.dok.map((t) => p(t, 'sn-dok')).join(''); setTimeout(() => { const cv = document.querySelector('#card .sn-res'); if (cv) V.kartCiz(cv, K.kara, i === 11 && !r.kal); }, 30); // kart önce açılır, resim sonra gelir
          if (r.kal) return { title: 'Nöbet devredilemedi', html: `${res}<div class="sn-ic">${p(K.kal)}${dok}${p(`${son} Aynı gece yeni numaralarla yeniden kurulur.`, 'sn-alt')}</div>` };
          if (i === 11 && r.fin >= 0) { const f = r.fin ? SZ.FINAL.bagla(r.kim, D.ek(r.kim, 'in')) : SZ.FINAL.kes; return { title: r.fin ? 'Hat açık kaldı' : 'Hat kapandı', html: `${res}<div class="sn-ic">${f.map((t) => p(t)).join('')}${dok}${p(son, 'sn-alt')}</div>` }; }
          return { title: 'Nöbet bitti', html: `${res}<div class="sn-ic">${p(LV[i].son)}${dok}${p(son, 'sn-alt')}</div>` };
        } };
    },
    bilgi: (i, rol) => (rol < 0 ? [...LV[i].kagit[0], ...LV[i].kagit[1]] : LV[i].kagit[rol]).concat('Fiş, kol ya da işaret değişince iki mühür de kalkar. İkiniz de basınca kısa bir vazgeçme payı kalır.', 'İki yanlışta nöbet baştan alınır.'),
    view(box, hud, sess, i, audio, o) { return new V.Gorunum(box, hud, sess.L, i, audio, o); },
    poster(cv) { V.kapak(cv); },
  });
})();
