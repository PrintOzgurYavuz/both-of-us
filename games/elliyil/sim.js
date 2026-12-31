// Elli Yıl: aynı avlu, iki zaman. 0 numaralı oyuncu 1976'da, 1 numaralı oyuncu 2026'da. Sıra yok, süre yok; her hamle geri alınabilir.
// Harita: # duvar, . zemin, ~ su, y 1976'da duvar 2026'da yıkık, d 1976'da açık 2026'da örülmüş, @ saat taşı,
//   p 1976 basamağı -> P 2026 kapısı, q 2026 basamağı -> Q 1976 kapısı. a b başlangıç, x y çıkış, t taşlar, f fidanlar ayrı listelerdedir.
// Mantık durumu q = [oyuncu0, oyuncu1, dolan su maskesi, (taş geçmiş, taş bugün)..., (fidan yeri, ağaç yönü)...]
//   taş bugün: 255 yok (duvarın içinde), 100+c: 2026'da c suyuna batmış. İkisi de 255: 1976'da suya battı. Ağaç yönü 0 ayakta, 1-4 o yöne devrik.
(function (root) {
  const YOK = 255, DX = [-1, 1, 0, 0], DY = [0, 0, -1, 1], BEK = 9;
  function build(d) {
    const { w, h } = d, m = d.m.replace(/\s/g, ''), n = w * h, z = [[], []], su = [], kom = [], bul = (k) => { const o = []; for (let i = 0; i < n; i++) if (m[i] === k) o.push(i); return o; };
    for (let i = 0; i < n; i++) { const k = m[i]; z[0].push(k === '#' || k === 'y' ? 1 : k === '~' ? 2 : 0); z[1].push(k === '#' || k === 'd' ? 1 : k === '~' ? 2 : 0); su.push(-1); kom.push([0, 1, 2, 3].map((j) => { const x = i % w + DX[j], y = ((i / w) | 0) + DY[j]; return x < 0 || y < 0 || x >= w || y >= h ? -1 : y * w + x; })); }
    bul('~').forEach((c, i) => { su[c] = i; }); const bas = [bul('p'), bul('q')], kapi = [bul('Q'), bul('P')], kap = [[], []]; for (let i = 0; i < n; i++) { kap[0].push(m[i] === 'Q'); kap[1].push(m[i] === 'P'); }
    return { def: d, w, h, m, n, z, su, kom, bas, kapi, kap, saat: Array.from({ length: n }, (_, i) => m[i] === '@'), T: d.t || [], F: d.f || [], nt: (d.t || []).length, nf: (d.f || []).length };
  }
  const ilk = (L) => { const q = [L.def.a, L.def.b, 0]; for (const c of L.T) q.push(c, L.z[1][c] === 1 ? YOK : c); for (const c of L.F) q.push(c, 0); return q; };
  const fi = (L, i) => 3 + L.nt * 2 + i * 2;
  function dolu(L, q, t, c) { if (q[2] >> L.su[c] & 1) return true; if (t) for (let i = 0; i < L.nt; i++) if (q[4 + i * 2] === 100 + c) return true; return false; } // su doldu mu
  const tasta = (L, q, t, c) => { for (let i = 0; i < L.nt; i++) if (q[3 + i * 2 + t] === c) return i; return -1; };
  const fidanda = (L, q, c) => { for (let i = 0; i < L.nf; i++) if (q[fi(L, i)] === c) return i; return -1; };
  function kutuk(L, q, c, haric = -1) { for (let i = 0; i < L.nf; i++) { if (i === haric) continue; const y = q[fi(L, i) + 1]; if (y) { const a = L.kom[q[fi(L, i)]][y - 1]; if (a === c || L.kom[a][y - 1] === c) return true; } } return false; }
  function acik(L, q, t) { for (const c of L.bas[1 - t]) { const s = 1 - t; if (q[s] === c || tasta(L, q, s, c) >= 0) return true; const f = fidanda(L, q, c); if (f >= 0 && (s === 0 || q[fi(L, f) + 1] === 0)) return true; } return false; } // t zamanındaki kapılar: öteki zamandaki basamak açar
  // Bir hamle. Dönen: 0 olmadı, 1 yürüdü, 2 taş itti, 3 taş suya battı, 4 fidan itti, 5 ağaç devirdi, 6 saat taşı çalıştı, 7 zaman izin vermedi (paradoks)
  function hamle(L, q, k, d) {
    const c = q[k], n = L.kom[c][d]; if (n < 0 || L.z[k][n] === 1) return 0; if (L.kap[k][n] && !acik(L, q, k)) return 0;
    const ti = tasta(L, q, k, n), fd = fidanda(L, q, n), m = L.kom[n][d];
    if (k === 0) {
      if (ti < 0 && fd < 0) { if (L.z[0][n] === 2 && !dolu(L, q, 0, n)) return 0; q[0] = n; return 1; }
      if (m < 0 || L.z[0][m] === 1 || (L.kap[0][m] && !acik(L, q, 0)) || tasta(L, q, 0, m) >= 0 || fidanda(L, q, m) >= 0) return 0; const su = L.z[0][m] === 2 && !dolu(L, q, 0, m);
      if (ti >= 0) {
        const j = 4 + ti * 2, eski = q[j]; if (eski >= 100 && eski !== YOK && q[1] === eski - 100 && !(q[2] >> L.su[eski - 100] & 1) && !(su && m === eski - 100) && !kutuk(L, q, q[1])) return 7; // 2026'daki oyuncunun altındaki dolgu yok olamaz
        if (su) { q[2] |= 1 << L.su[m]; q[j - 1] = q[j] = YOK; q[0] = n; return 3; }
        if (L.z[1][m] === 1) { q[j - 1] = m; q[j] = YOK; q[0] = n; return 2; }
        if (q[1] === m) return 7; const o = tasta(L, q, 1, m); if ((o >= 0 && o !== ti) || kutuk(L, q, m)) return 7; q[j - 1] = m; q[j] = m; q[0] = n; return 2;
      }
      if (su) return 0; const j = fi(L, fd); if (L.z[1][m] !== 1 && (q[1] === m || tasta(L, q, 1, m) >= 0 || kutuk(L, q, m, fd))) return 7;
      if (q[j + 1] && L.z[1][q[1]] === 2 && !dolu(L, q, 1, q[1]) && !kutuk(L, q, q[1], fd)) return 7; // üstünde durulan kütük yok olamaz
      q[j] = m; q[j + 1] = 0; q[0] = n; return 4;
    }
    if (fd >= 0 && q[fi(L, fd) + 1] === 0) { // ağacı devir: iki kareye uzanır
      if (m < 0) return 0; const r = L.kom[m][d]; if (r < 0) return 0; for (const e of [m, r]) if (L.z[1][e] === 1 || L.kap[1][e] || tasta(L, q, 1, e) >= 0 || (fidanda(L, q, e) >= 0) || kutuk(L, q, e)) return 0; q[fi(L, fd) + 1] = d + 1; return 5;
    }
    if (ti < 0) { if (L.z[1][n] === 2 && !dolu(L, q, 1, n) && !kutuk(L, q, n)) return 0; q[1] = n; return 1; }
    if (m < 0 || L.z[1][m] === 1 || (L.kap[1][m] && !acik(L, q, 1)) || tasta(L, q, 1, m) >= 0 || fidanda(L, q, m) >= 0 || kutuk(L, q, m)) return 0; const j = 4 + ti * 2;
    if (L.z[1][m] === 2 && !dolu(L, q, 1, m)) { q[j] = 100 + m; q[1] = n; return 3; }
    if (L.saat[m] && q[j - 1] !== m) { if (q[0] === m || tasta(L, q, 0, m) >= 0 || fidanda(L, q, m) >= 0) return 7; q[j - 1] = m; q[j] = m; q[1] = n; return 6; }
    q[j] = m; q[1] = n; return 2;
  }
  const bitti = (L, q) => q[0] === L.def.x && q[1] === L.def.y;
  const ANA = (q) => String.fromCharCode(...q), COZ = (s) => Array.from(s, (c) => c.charCodeAt(0));
  // ----- oyun durumu: h geçmişi tutar (her hamleden önceki mantık durumu, art arda) -----
  const init = (L) => ({ f: 0, q: ilk(L), h: '', n: 0, son: 0, cd: [0, 0], gb: 0, gu: 0, pb: [0, 0], sr: [-1, -1], tu: [0, 0], yon: [3, 3], ol: [0, 0, 0, 0] });
  const clone = (s) => ({ ...s, q: s.q.slice(), cd: s.cd.slice(), pb: s.pb.slice(), sr: s.sr.slice(), tu: s.tu.slice(), yon: s.yon.slice(), ol: s.ol.slice() });
  const YB = [1, 2, 4, 8];
  function step(L, s, inp) {
    s.f++; if (s.son) return; if (s.gb) s.gb--; for (const k of [0, 1]) { if (s.cd[k]) s.cd[k]--; const y = inp[k] & 15 & ~s.pb[k]; for (let d = 0; d < 4; d++) if (y & YB[d]) s.sr[k] = d; s.tu[k] = y ? 0 : s.tu[k] < 99 ? s.tu[k] + 1 : 99; s.pb[k] = inp[k] & 15; } const u = L.nt * 2 + L.nf * 2 + 3;
    if ((inp[0] | inp[1]) & 16) { if (!s.gb && s.h) { s.q = COZ(s.h.slice(-u)); s.h = s.h.slice(0, -u); s.n--; s.gb = s.gu ? 8 : 26; s.gu = 1; s.cd = [BEK, BEK]; s.sr = [-1, -1]; s.ol = [s.ol[0] + 1, 9, 0, 0]; } return; } s.gb = s.gu = 0;
    for (const k of [0, 1]) { const b = inp[k] | 0; if (s.cd[k] || (s.sr[k] < 0 && (!(b & 15) || s.tu[k] < 17))) continue; let d = s.sr[k]; s.sr[k] = -1; if (d < 0) { d = 0; while (!(b & YB[d])) d++; } // hızlı basış sıraya girer, kaybolmaz
      const once = ANA(s.q), r = hamle(L, s.q, k, d); s.yon[k] = d; if (!r) { s.cd[k] = BEK; s.ol = [s.ol[0] + 1, 0, k, d]; continue; } s.cd[k] = r === 7 ? 24 : r === 5 ? 20 : BEK; if (r !== 7) { s.h += once; s.n++; } s.ol = [s.ol[0] + 1, r, k, d]; if (bitti(L, s.q)) { s.son = s.f; s.ol = [s.ol[0] + 1, 10, k, d]; return; } }
  }
  const api = { YOK, BEK, build, ilk, hamle, bitti, init, clone, step, ANA, COZ, dolu, tasta, fidanda, kutuk, acik, fi }; root.ElliYilSim = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
