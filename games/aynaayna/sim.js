// Ayna Ayna: aynacı tezgâhında ışık. 0 numara pirinç (yuvarlak ayak), 1 numara kalay (köşeli ayak) parçaları oynatır. Sıra yok, süre yok, her hamle geri alınır.
// Bölüm tanımı: w h, x: takoz kareleri, l: lambalar [kare, yön, renk], y: yuvalar [kare, istenen renk], g: gözler [kare, renk (0 hepsi)],
//   p: perdeler [kare, göz], s: sabit parçalar [kare, tür, açı ya da renk], b: kayışlar [çeken, çekilen, +1/-1],
//   gz: bölünen bilgi { y: her yuvanın, g: her gözün kimden saklandığı (-1: ikisi de bilir) },
//   t: oynayan parçalar { k sahibi, t tür, c [kareler] (tek kare: ayaklı, döner; çok kare: raylı, kayar), o açı ya da renk, d baştaki değer, m mandalın gözü }
// Renk bitleri: 1 kırmızı, 2 yeşil, 4 mavi. Yön: 0 sol, 1 sağ, 2 yukarı, 3 aşağı. Açı: 0 —, 1 \, 2 |, 3 / (saat yönü +1). Tür: a ayna, y yarım sırlı, c renkli cam, p prizma.
(function (root) {
  const DX = [-1, 1, 0, 0], DY = [0, 0, -1, 1], TERS = [1, 0, 3, 2], SOLA = [3, 2, 0, 1], SAGA = [2, 3, 1, 0], BEK = 9;
  const YAN = [[-1, -1, 3, 2], [2, 3, 0, 1], [1, 0, -1, -1], [3, 2, 1, 0]]; // YAN[açı][yön]: yansıyan yön, -1: ışık aynanın kenarından geçer
  const BOS = 0, TAKOZ = 1, YUVA = 2, GOZ = 3, PERDE = 4, AYNA = 5, YARIM = 6, CAM = 7, PRIZMA = 8, KOD = { a: AYNA, y: YARIM, c: CAM, p: PRIZMA };
  function build(d) {
    const { w, h } = d, n = w * h, kom = [], T0 = new Uint8Array(n), D0 = new Uint8Array(n);
    for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const x = i % w + DX[j], y = ((i / w) | 0) + DY[j]; kom.push(x < 0 || y < 0 || x >= w || y >= h ? -1 : y * w + x); }
    for (const c of d.x || []) T0[c] = TAKOZ; for (const l of d.l) T0[l[0]] = TAKOZ;
    d.y.forEach((a, i) => { T0[a[0]] = YUVA; D0[a[0]] = i; }); (d.g || []).forEach((a, i) => { T0[a[0]] = GOZ; D0[a[0]] = i; }); (d.p || []).forEach((a) => { T0[a[0]] = PERDE; D0[a[0]] = a[1]; }); (d.s || []).forEach((a) => { T0[a[0]] = KOD[a[1]]; D0[a[0]] = a[2]; });
    const t = d.t, kay = t.map((_, i) => (d.b || []).filter((b) => b[0] === i)), ray = t.map((p) => p.c.length > 1);
    return { def: d, w, h, n, kom, T0, D0, t, kay, ray, mod: t.map((p) => (p.c.length > 1 ? p.c.length : 4)), par: [0, 1].map((k) => t.map((_, i) => i).filter((i) => t[i].k === k)), np: t.length, nh: d.y.length, ng: (d.g || []).length,
      T: new Uint8Array(n), D: new Uint8Array(n), M: new Uint8Array(n * 4), yig: new Int32Array(n * 64 + 64), hr: new Uint8Array(d.y.length), gr: new Uint8Array((d.g || []).length), ac: 0 }; // son satır karalama alanı, durum değil
  }
  const ilk = (L) => L.t.map((p) => p.d);
  // Işığı izler. Sonuç L.hr (yuvalara düşen renk), L.gr (gözlere düşen renk), L.ac (açık gözler), L.M (kareye giriş yönüne göre renk). Bütün perdeler kapalı başlar, açılan perde ışığı artırır; sonuç hep tektir.
  function isik(L, q) {
    const { T, D, M, kom, yig, hr, gr, def } = L; T.set(L.T0); D.set(L.D0); for (let i = 0; i < L.np; i++) { const p = L.t[i], r = L.ray[i], c = p.c[r ? q[i] : 0]; T[c] = KOD[p.t]; D[c] = r ? p.o : q[i]; }
    let ac = 0; for (;;) {
      M.fill(0); hr.fill(0); gr.fill(0); let n = 0; const it = (c, d, m) => { const e = kom[c * 4 + d]; if (e < 0 || !m) return; const k = e * 4 + d, y = m & ~M[k]; if (!y) return; M[k] |= y; yig[n++] = k * 8 + y; };
      for (const l of def.l) it(l[0], l[1], l[2]);
      while (n) {
        const v = yig[--n], m = v & 7, k = v >> 3, d = k & 3, c = k >> 2, a = D[c];
        switch (T[c]) {
          case BOS: it(c, d, m); break; case TAKOZ: break; case YUVA: hr[a] |= m; break; case GOZ: gr[a] |= m; it(c, d, m); break; case PERDE: if (ac >> a & 1) it(c, d, m); break;
          case AYNA: { const y = YAN[a][d]; it(c, y < 0 ? d : y, m); break; } case YARIM: { const y = YAN[a][d]; it(c, d, m); if (y >= 0) it(c, y, m); break; }
          case CAM: it(c, d, m & a); break; case PRIZMA: it(c, SOLA[d], m & 1); it(c, d, m & 2); it(c, SAGA[d], m & 4); break;
        }
      }
      let y = 0; for (let i = 0; i < L.ng; i++) { const z = def.g[i][1]; if (z ? (gr[i] & z) === z : gr[i]) y |= 1 << i; } if (y === ac) break; ac = y;
    }
    L.ac = ac; return L;
  }
  const tamam = (L) => { for (let i = 0; i < L.nh; i++) if (L.hr[i] !== L.def.y[i][1]) return false; return true; };
  const bitti = (L, q) => tamam(isik(L, q));
  // Bir hamle; ac: o anki açık gözler. Dönen: 0 ray bitti, 1 döndü, 2 kaydı, 3 mandal kapalı, 4 yol dolu, 5 kayışın ucundaki mandal kapalı
  function hamle(L, q, i, s, ac) {
    const p = L.t[i]; if (p.m >= 0 && !(ac >> p.m & 1)) return 3;
    if (L.ray[i]) { const y = q[i] + s; if (y < 0 || y >= p.c.length) return 0; for (let j = 0; j < L.np; j++) if (j !== i && L.t[j].c[L.ray[j] ? q[j] : 0] === p.c[y]) return 4; q[i] = y; return 2; }
    for (const b of L.kay[i]) { const r = L.t[b[1]]; if (r.m >= 0 && !(ac >> r.m & 1)) return 5; } q[i] = (q[i] + s + 4) & 3; for (const b of L.kay[i]) q[b[1]] = (q[b[1]] + s * b[2] + 4) & 3; return 1;
  }
  const ANA = (q) => q.join(''), COZ = (s) => Array.from(s, Number);
  // ----- bölünen bilgi: bir ekranın gösterebileceği her şey yalnız buradan geçer. rol -1: aynı klavye, hepsi açık. Saklanan yuva bir kez dolunca, saklanan göz bir kez yanınca iki ekranda da açılır (s.bil) -----
  const acilan = (L) => { let b = L.ac << 8; for (let i = 0; i < L.nh; i++) if (L.hr[i] === L.def.y[i][1]) b |= 1 << i; return b; };
  function bilgi(L, s, rol) { // y: [istenen renk, yalnız bende mi], istenen -1: bilinmiyor. g: aynısı, değer gözün damgası. m, p: parçanın ve kepengin bağlı olduğu göz, -1 bağ yok, -2 bilinmiyor
    const z = L.def.gz || {}, bak = (kim, bit) => (kim === undefined || kim < 0 || rol < 0 || s.bil >> bit & 1 ? 0 : kim === rol ? 2 : 1), g = (L.def.g || []).map((_, i) => { const v = bak(z.g && z.g[i], 8 + i); return [v === 2 ? -1 : i, v === 1]; }), bag = (e) => (e < 0 ? -1 : g[e][0] < 0 ? -2 : e);
    return { y: L.def.y.map(([, m], i) => { const v = bak(z.y && z.y[i], i); return [v === 2 ? -1 : m, v === 1]; }), g, m: L.t.map((p) => bag(p.m)), p: (L.def.p || []).map((p) => bag(p[1])) };
  }
  // ----- oyun durumu: q parça değerleri, h her hamleden önceki q'lar art arda, bil iki ekrana da açılmış bilgi, se seçili parçalar, ol son olay [sayaç, tür, kim, parça, yön] -----
  const init = (L) => ({ f: 0, q: ilk(L), h: '', n: 0, son: 0, bil: acilan(isik(L, ilk(L))), se: [L.par[0][0], L.par[1][0]], cd: [0, 0], pb: [0, 0], tu: [0, 0], sr: [0, 0], gb: 0, gu: 0, ol: [0, 0, 0, 0, 0] });
  const clone = (s) => ({ ...s, q: s.q.slice(), se: s.se.slice(), cd: s.cd.slice(), pb: s.pb.slice(), tu: s.tu.slice(), sr: s.sr.slice(), ol: s.ol.slice() });
  // Girdi: 1 sola çevir/kaydır, 2 sağa, 4 önceki parça, 8 sonraki parça, 16 geri al; fare: 32 * (1 + parça * 3 + iş), iş 0 seç, 1 sola, 2 sağa. Hepsi basış anında bir kez işler, 1 ve 2 basılı tutulunca yineler.
  function step(L, s, inp) {
    s.f++; if (s.son) return; if (s.gb) s.gb--;
    for (const k of [0, 1]) {
      const b = inp[k] | 0, e = s.pb[k], y = b & 15 & ~e, fa = b >> 5; if (s.cd[k]) s.cd[k]--; s.tu[k] = b & 3 && !(y & 3) ? Math.min(99, s.tu[k] + 1) : 0; const P = L.par[k];
      if (y & 12) { const j = P.indexOf(s.se[k]), z = P[(j + (y & 8 ? 1 : P.length - 1)) % P.length]; s.se[k] = z; s.sr[k] = 0; s.ol = [s.ol[0] + 1, 8, k, z, 0]; } if (y & 3) s.sr[k] = y & 1 ? -1 : 1;
      if (fa && fa !== e >> 5) { const i = ((fa - 1) / 3) | 0, is = (fa - 1) % 3; if (P.includes(i)) { if (s.se[k] !== i) { s.se[k] = i; s.ol = [s.ol[0] + 1, 8, k, i, 0]; } if (is) s.sr[k] = is === 1 ? -1 : 1; } } s.pb[k] = b;
    }
    if ((inp[0] | inp[1]) & 16) { if (!s.gb && s.h) { const u = L.np; s.q = COZ(s.h.slice(-u)); s.h = s.h.slice(0, -u); s.n--; s.gb = s.gu ? 8 : 26; s.gu = 1; s.cd = [BEK, BEK]; s.sr = [0, 0]; s.ol = [s.ol[0] + 1, 9, 0, 0, 0]; } return; } s.gb = s.gu = 0;
    for (const k of [0, 1]) {
      if (s.cd[k]) continue; let r = s.sr[k]; s.sr[k] = 0; if (!r && s.tu[k] > 20 && s.pb[k] & 3) r = s.pb[k] & 1 ? -1 : 1; if (!r) continue;
      const i = s.se[k], once = ANA(s.q), a = hamle(L, s.q, i, r, isik(L, s.q).ac); s.cd[k] = BEK; s.ol = [s.ol[0] + 1, a === 1 || a === 2 ? a : a === 0 ? 7 : a, k, i, r]; if (a !== 1 && a !== 2) { s.cd[k] = 14; continue; } s.h += once; s.n++;
      const tam = bitti(L, s.q); s.bil |= acilan(L); if (tam) { s.son = s.f; s.ol = [s.ol[0] + 1, 10, k, i, r]; return; }
    }
  }
  const api = { DX, DY, TERS, SOLA, SAGA, YAN, BEK, KOD, build, bilgi, ilk, isik, tamam, bitti, hamle, init, clone, step, ANA, COZ }; root.AynaSim = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
