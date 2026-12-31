// Yarım Resim: iki kalem tek deftere çizer. Kalem hareketi girdinin içinde gider; çizgiler değişmez dizilerde tutulur (kopyalamak bedava).
// Girdi: 1 kalem basılı, bit 1-3 komut (1 geri al, 2 hazır, 3 temizle), bit 4-6 renk, 7-8 kalınlık, 9-18 x, 19-28 y.
(function (root) {
  const CIZ = 60 * 80, AC = 60 * 40, BAS = 60 * 5;
  const DA = []; { let c = 1, s = 0; const a = 0.9659258262890683, b = 0.25881904510252074; for (let i = 0; i < 24; i++) { DA.push([c, s]); const x = c * a - s * b; s = s * a + c * b; c = x; } }
  // şekil parçaları (0-100 kare içinde): L çizgi, O elips [cx,cy,rx,ry], Y yay [cx,cy,rx,ry,başlangıç,bitiş] (24'te bir tur)
  const parca = (p) => (p[0] === 'L' ? p[1] : p[0] === 'O' ? [...DA, DA[0]].map(([c, s]) => [p[1] + c * p[3], p[2] + s * p[4]]) : Array.from({ length: p[6] - p[5] + 1 }, (_, i) => DA[(p[5] + i + 48) % 24]).map(([c, s]) => [p[1] + c * p[3], p[2] + s * p[4]]));
  const init = (B) => ({ f: 0, tur: 0, faz: 0, t: BAS, c: [[], []], hz: [0, 0], dn: [0, 0], km: [0, 0], son: 0, puan: [], arsiv: [] });
  const clone = (s) => ({ ...s, c: [s.c[0], s.c[1]], hz: s.hz.slice(), dn: s.dn.slice(), km: s.km.slice(), puan: s.puan.slice(), arsiv: s.arsiv.slice() });
  const cizer = (B, s, k) => B.tip === 'yarim' || (s.tur & 1) === k; // tarifte çizen her tur değişir
  const nokta = (v) => [(v >> 9) & 1023, (v >> 19) & 1023];
  // çizginin sözcükleri: 0 = yeni çizgi başı işareti, ardından noktalar
  function geri(c) { let i = c.length - 1; while (i > 0 && c[i] !== 0) i--; return c.slice(0, Math.max(0, i)); }
  function benzer(B, tur, c) { // 0-100: çizim kutusuna göre hizalanır, iki yönlü ortalama uzaklık
    const h = []; for (const p of B.turlar[tur].s) { const q = parca(p); for (let i = 1; i < q.length; i++) { const dx = q[i][0] - q[i - 1][0], dy = q[i][1] - q[i - 1][1], n = Math.max(1, Math.ceil(Math.sqrt(dx * dx + dy * dy) / 2.5)); for (let j = 0; j < n; j++) h.push([q[i - 1][0] + (dx * j) / n, q[i - 1][1] + (dy * j) / n]); } }
    let d = [], o = null, kal = 0, boy = 0; for (const v of c) { if (!v) { o = null; continue; } const [x, y] = nokta(v), p = [x / 10.23, y / 10.23]; if (o) { const dx = p[0] - o[0], dy = p[1] - o[1], u = Math.sqrt(dx * dx + dy * dy); boy += u; let a = 1.5 - kal; while (a <= u) { d.push([o[0] + (dx * a) / u, o[1] + (dy * a) / u]); a += 1.5; } kal = u - (a - 1.5); } else { d.push(p); kal = 0; } o = p; } // eşit aralıklı örnek: yavaş çizilen yer ağır basmaz
    if (d.length < 20) return 0; if (d.length > 700) { const a = d.length / 700; d = Array.from({ length: 700 }, (_, i) => d[Math.floor(i * a)]); }
    const kutu = (l) => l.reduce((q, [x, y]) => [Math.min(q[0], x), Math.min(q[1], y), Math.max(q[2], x), Math.max(q[3], y)], [1e9, 1e9, -1e9, -1e9]), a = kutu(h), b = kutu(d), ow = Math.max(b[2] - b[0], 8), oh = Math.max(b[3] - b[1], 8), kx = (a[2] - a[0]) / ow, ky = (a[3] - a[1]) / oh, orta = Math.sqrt(kx * ky), sx = orta * 0.45 + kx * 0.55, sy = orta * 0.45 + ky * 0.55, murekkep = (boy * orta) / (h.length * 2.2); d = d.map(([x, y]) => [(x - (b[0] + b[2]) / 2) * sx + (a[0] + a[2]) / 2, (y - (b[1] + b[3]) / 2) * sy + (a[1] + a[3]) / 2]);
    const yak = (P, Q) => { let t = 0; for (const p of P) { let m = 1e9; for (const q of Q) { const u = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2; if (u < m) m = u; } t += Math.min(22, Math.sqrt(m)); } return t / P.length; };
    const uzak = (P, Q) => { let n = 0; for (const p of P) { let m = 1e9; for (const q of Q) { const u = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2; if (u < m) m = u; } if (m > 49) n++; } return n / P.length; }; // şekilden uzağa düşen pay
    const u = yak(h, d) * 0.55 + yak(d, h) * 0.45, ceza = Math.max(0, uzak(d, h) - 0.12) * 90 + Math.max(0, uzak(h, d) - 0.12) * 60 + Math.max(0, murekkep - 2.6) * 14; return Math.max(0, Math.min(100, Math.round(108 - u * 10 - ceza)));
  }
  function step(B, s, inp) {
    s.f++; if (s.son) return; if (s.t > 0) s.t--;
    if (s.faz === 0) { if (s.t <= 0) { s.faz = 1; s.t = CIZ; s.hz = [0, 0]; } }
    for (const k of [0, 1]) {
      const v = inp[k], km = (v >> 1) & 7, dn = v & 1; const yeni = km && km !== s.km[k]; s.km[k] = km;
      if (s.faz === 1 && cizer(B, s, k)) {
        if (yeni && km !== 2) s.dn[k] = 0; // çizerken geri alınırsa yeni çizgi başlar
        if (yeni && km === 1) s.c[k] = geri(s.c[k]); else if (yeni && km === 3) s.c[k] = []; else if (yeni && km === 2) s.hz[k] = s.hz[k] ? 0 : 1;
        if (dn && !s.hz[k] && s.c[k].length < 5400) { const c = s.c[k], n = v & ~15; if (!s.dn[k]) s.c[k] = c.concat([0, n | 1]); else { const [a, b] = nokta(c[c.length - 1] || 0), [x, y] = nokta(n), d = (a - x) * (a - x) + (b - y) * (b - y); if (d > 30) s.c[k] = c.concat([n | 1]); } }
        s.dn[k] = dn && !s.hz[k] ? 1 : 0;
      } else { if (yeni && km === 2 && s.faz === 2) s.hz[k] = 1; s.dn[k] = 0; }
    }
    if (s.faz === 1) { const h = [0, 1].every((k) => !cizer(B, s, k) || s.hz[k]); if (h || s.t <= 0) { s.faz = 2; s.t = AC; s.hz = [0, 0]; s.arsiv.push([s.c[0], s.c[1]]); if (B.tip === 'tarif') s.puan.push(benzer(B, s.tur, s.c[s.tur & 1])); } }
    else if (s.faz === 2 && ((s.hz[0] && s.hz[1] && AC - s.t > 90) || s.t <= 0)) { if (s.tur + 1 >= B.turlar.length) s.son = 1; else { s.tur++; s.faz = 0; s.t = BAS; s.c = [[], []]; s.hz = [0, 0]; } }
  }
  const api = { init, clone, step, cizer, nokta, parca, benzer, CIZ, AC, BAS }; root.ResimSim = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
