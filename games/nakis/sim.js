// Nakış: iki iplik aynı kumaşı kaplar. Yol dizileri hücre numarası tutar; ilk hücre düğüm, son hücre düğme.
// Girdi: 1 sol, 2 sağ, 4 yukarı, 8 aşağı, 16 kendi ipini sök; bit 8-15 fare hedefi (hücre+1).
(function (root) {
  const YON = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  // bölüm: {w,h,m:'.#+' haritası, a:[baş,son], b:[baş,son], d:{hücre:'a'|'b'}, k:[[kalpA,kalpB]], g:[[anahtarHücre, kilitHücre, kilitinSahibi]], s: sisli}
  function build(def) { const n = def.w * def.h, m = def.m; return { def, w: def.w, h: def.h, n, dolu: (i) => m[i] !== '#', kopru: (i) => m[i] === '+', uc: [def.a, def.b], boya: def.d || {}, kalp: def.k || [], kilit: def.g || [], top: [...m].reduce((q, c) => q + (c === '.' ? 1 : c === '+' ? 2 : 0), 0) }; }
  const init = (L) => ({ f: 0, son: 0, y: [[L.uc[0][0]], [L.uc[1][0]]], bk: [0, 0], dr: [-1, -1], bul: L.kalp.map(() => 0), sk: 0, kim: 0, ne: 0 });
  const clone = (s) => ({ ...s, y: [s.y[0].slice(), s.y[1].slice()], bk: s.bk.slice(), dr: s.dr.slice(), bul: s.bul.slice() });
  const say = (s, c) => (s.y[0].includes(c) ? 1 : 0) + (s.y[1].includes(c) ? 1 : 0) + (s.y[0].indexOf(c) !== s.y[0].lastIndexOf(c) || s.y[1].indexOf(c) !== s.y[1].lastIndexOf(c) ? 1 : 0);
  const olay = (s, k, ne) => { s.sk++; s.kim = k; s.ne = ne; };
  function komsu(L, c, d) { const x = c % L.w + YON[d][0], y = Math.floor(c / L.w) + YON[d][1]; return x < 0 || y < 0 || x >= L.w || y >= L.h ? -1 : y * L.w + x; }
  // k ipi d yönüne gidebilir mi? Gidebilirse eklenecek hücreler, yoksa hata nedeni
  function dene(L, s, k, d) {
    const y = s.y[k], u = y[y.length - 1], v = komsu(L, u, d); if (v < 0 || !L.dolu(v)) return 0; if (u === L.uc[k][1]) return 0;
    for (let i = 0; i < L.kalp.length; i++) if (L.kalp[i][k] === u && !s.bul[i]) return 4;
    let w = v; if (L.kopru(v)) { w = komsu(L, v, d); if (w < 0 || !L.dolu(w) || L.kopru(w)) return 0; for (const p of s.y) for (let i = 0; i < p.length; i++) if (p[i] === v) { const q = p[i - 1] - p[i]; if ((q === 1 || q === -1) === (d < 2)) return 1; } }
    if (s.y[0].includes(w) || s.y[1].includes(w)) return 1; if (w === L.uc[1 - k][0] || w === L.uc[1 - k][1]) return 1;
    if (L.boya[w] && L.boya[w] !== 'ab'[k]) return 2; for (const [kc, gc, sa] of L.kilit) if (gc === w && (sa !== k || !s.y[1 - k].includes(kc))) return 3;
    for (const p of L.kalp) if (p[1 - k] === w) return 2;
    return w === v ? [v] : [v, w];
  }
  function kisalt(L, s, k, n) { // ipi n hücreye indir, bağlı kilit ve kalpleri de çöz
    if (s.y[k].length <= n) return; s.y[k].length = Math.max(1, n); let d = 1; while (d) { d = 0;
      L.kalp.forEach((p, i) => { if (!s.bul[i]) return; if (!s.y[0].includes(p[0]) || !s.y[1].includes(p[1])) { s.bul[i] = 0; for (const q of [0, 1]) { const j = s.y[q].indexOf(p[q]); if (j >= 0 && s.y[q].length > j + 1) { s.y[q].length = j + 1; d = 1; } } } });
      for (const [kc, gc, sa] of L.kilit) { const j = s.y[sa].indexOf(gc); if (j >= 0 && !s.y[1 - sa].includes(kc)) { s.y[sa].length = j; if (L.kopru(s.y[sa][j - 1])) s.y[sa].length--; d = 1; } } }
  }
  const geri = (L, y) => { const n = y.length; return n > 2 && L.kopru(y[n - 2]) ? n - 2 : n - 1; };
  function adim(L, s, k, d) {
    const y = s.y[k], n = geri(L, y); if (n >= 1 && y.length > 1) { const u = y[y.length - 1], v = komsu(L, u, d); if (v === y[y.length - 2]) { kisalt(L, s, k, n); olay(s, k, 2); return 1; } }
    const r = dene(L, s, k, d); if (typeof r === 'number') { if (r) olay(s, k, 10 + r); return 0; }
    y.push(...r); olay(s, k, 1); L.kalp.forEach((p, i) => { if (!s.bul[i] && s.y[0][s.y[0].length - 1] === p[0] && s.y[1][s.y[1].length - 1] === p[1]) { s.bul[i] = 1; olay(s, k, 3); } });
    for (const [kc] of L.kilit) if (r.includes(kc)) olay(s, k, 4); if (y[y.length - 1] === L.uc[k][1]) olay(s, k, 5); return 1;
  }
  function step(L, s, inp) {
    s.f++; if (s.son) return;
    for (const k of [0, 1]) {
      const b = inp[k]; if (s.bk[k] > 0) s.bk[k]--; if (b & 16) { if (s.y[k].length > 1) { kisalt(L, s, k, 1); olay(s, k, 6); } continue; }
      let d = -1; for (let i = 0; i < 4; i++) if (b & (1 << i)) { if (d < 0 || i !== s.dr[k]) d = i; }
      const h = ((b >> 8) & 255) - 1;
      if (h >= 0 && h < L.n && s.bk[k] <= 0) { // fare: kendi ipimin üstündeyse oraya kadar sök, değilse hedefe doğru ilerle
        const y = s.y[k], j = y.indexOf(h), u = y[y.length - 1]; if (j >= 0 && j < y.length - 1 && !L.kopru(h)) { kisalt(L, s, k, j + 1); olay(s, k, 2); s.bk[k] = 2; }
        else if (j < 0) { const dx = h % L.w - u % L.w, dy = Math.floor(h / L.w) - Math.floor(u / L.w), a = Math.abs(dx) >= Math.abs(dy) ? [dx, 0] : [0, dy], c = a[0] ? [0, dy] : [dx, 0]; let ok = 0; for (const [p, q] of [a, c]) { if (!p && !q) continue; const e = p ? (p < 0 ? 0 : 1) : (q < 0 ? 2 : 3); if (typeof dene(L, s, k, e) !== 'number') { adim(L, s, k, e); ok = 1; break; } } if (!ok && Math.abs(dx) + Math.abs(dy) === 1) adim(L, s, k, dx ? (dx < 0 ? 0 : 1) : (dy < 0 ? 2 : 3)); s.bk[k] = ok ? 3 : 24; }
      } else if (d >= 0) { if (d !== s.dr[k] || s.bk[k] <= 0) { adim(L, s, k, d); s.bk[k] = d !== s.dr[k] ? 14 : 7; } }
      s.dr[k] = d;
    }
    if (s.y[0].length + s.y[1].length === L.top && s.y[0][s.y[0].length - 1] === L.uc[0][1] && s.y[1][s.y[1].length - 1] === L.uc[1][1]) { s.son = s.f; }
  }
  const api = { build, init, clone, step, adim, dene, komsu, kisalt, YON }; root.NakisSim = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
