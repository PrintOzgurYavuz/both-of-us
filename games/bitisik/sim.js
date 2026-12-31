// Bitişik Daire: ortak duvarın iki yüzü. Herkes düzeneğin yarısını görür, kilit ancak konuşarak açılır.
// Girdi: 0 boş; yoksa (değer << 8) | (düğme + 1). Yalnız değiştiği karede işlenir. 200 hazır, 201 duvara vur.
// Bilmeceler tohumdan üretilir: aynı tohum iki bilgisayarda da aynı bilmeceyi verir, her deneme yenidir.
(function (root) {
  const karis = (a, b) => { let h = Math.imul((a ^ (b + 0x9e3779b9)) | 0, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return (h ^ (h >>> 16)) >>> 0; };
  class Zar {
    constructor(t) { this.t = t >>> 0; }
    s() { this.t = (this.t + 0x6d2b79f5) >>> 0; let t = this.t; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return (t ^ (t >>> 14)) >>> 0; }
    n(k) { return this.s() % k; } sec(a) { return a[this.n(a.length)]; }
    kar(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = this.n(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  }
  const dizi = (n) => Array.from({ length: n }, (_, i) => i), perm = {};
  const permler = (n) => perm[n] || (perm[n] = n ? permler(n - 1).flatMap((p) => dizi(n).map((i) => [...p.slice(0, i), n - 1, ...p.slice(i)])) : [[]]);
  // "Kontrol et" kolu: ikisi de çekince bakılır; biri ayar değiştirince iner
  const kol = (m, k, tek, dogru) => { m.o[k] = 1 - m.o[k]; if (tek) m.o[1 - k] = m.o[k]; if (!(m.o[0] && m.o[1])) return 1; if (dogru()) return 3; m.o = [0, 0]; return -1; };

  // ---- 1. Kilim: ötekinin basacağı motifi sen görürsün ----
  const ayna = (g) => { let q = 0; for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) if (g >> (y * 5 + x) & 1) q |= 1 << (y * 5 + 4 - x); return q; };
  const fark = (a, b) => { let x = a ^ b, n = 0; while (x) { n++; x &= x - 1; } return n; };
  function motif(r) { let g = 1 << (r.n(3) + 1 + 5 * (r.n(3) + 1)), n = 1; const N = 9 + r.n(4); while (n < N) { const i = r.n(25); if (g >> i & 1) continue; const x = i % 5, y = (i - x) / 5; if ((x && g >> (i - 1) & 1) || (x < 4 && g >> (i + 1) & 1) || (y && g >> (i - 5) & 1) || (y < 4 && g >> (i + 5) & 1)) { g |= 1 << i; n++; } } return g; }
  const kilim = {
    kur(r, z) {
      const n = [8, 10, 12][z], uz = [4, 5, 6][z], t = [], hep = [];
      for (let k = 0; k < 2; k++) { const a = []; while (a.length < n) { const g = motif(r), h = ayna(g); if (fark(g, h) < 6 || hep.some((q) => fark(q, g) < 7 || fark(q, h) < 7)) continue; hep.push(g); a.push(g); if (z) a.push(h); } t.push(r.kar(a)); }
      return { n, uz, t, sira: [0, 1].map(() => r.kar(dizi(n)).slice(0, uz)), z };
    },
    ilk: (P) => ({ i: 0, yer: [dizi(P.n), dizi(P.n)] }),
    bas(P, m, k, id, v, s) {
      if (id >= P.n) return 0; if ((m.i & 1) !== k) return 9; const q = m.yer[k][id];
      if (q !== P.sira[k][m.i >> 1]) { m.i = 0; return -1; } m.i++; if (m.i === P.uz * 2) return 3;
      if (P.z === 2) { const r = new Zar(karis(s.sd, m.i + s.f)); m.yer = m.yer.map((y) => r.kar(y)); } return 2;
    },
  };

  // ---- 2. Teller: duvardan duvara geçen kabloyu birlikte izle ----
  // düğümler: delik 0..N-1, sonra o yüzün uçları: N ampul, N+1.. kollar, son: boş uç
  const teller = {
    kur(r, z) {
      const N = [8, 8, 10][z], K = z ? 2 : 3;
      for (;;) {
        const es = [], kut = []; let kotu = 0;
        for (let k = 0; k < 2; k++) { const dl = r.kar(dizi(N)), e = Array(N + 4).fill(-1); for (let i = 0; i < 4; i++) { e[N + i] = dl[i]; e[dl[i]] = N + i; } for (let i = 4; i < N; i += 2) { e[dl[i]] = dl[i + 1]; e[dl[i + 1]] = dl[i]; } es.push(e); const a = N + r.n(4), b = dl[4 + r.n(N - 4)]; kut.push([a, e[a], b, e[b]]); if (kut[k].some((q) => q < 0)) kotu = 1; }
        if (kotu) continue; const P = { N, K, es, kut, z, delik: r.kar(dizi(N)) };
        const son = (x, k) => iz(P, x, k), kolMu = (u) => u && u.d > N && u.d <= N + K, uzun = (u) => u.yol.length;
        if (!z) { const a = son([0, 0], 0), b = son([0, 0], 1); if (kolMu(a) && kolMu(b) && uzun(a) >= 3 && uzun(b) >= 3 && uzun(a) + uzun(b) >= 7) return P; continue; }
        if (kolMu(son([0, 0], 0)) || kolMu(son([0, 0], 1))) continue; let ok = [0, 0]; for (const x of [[0, 1], [1, 0], [1, 1]]) for (const k of [0, 1]) { const u = son(x, k); if (kolMu(u) && uzun(u) >= 3) ok[k] = 1; } if (ok[0] && ok[1]) return P;
      }
    },
    ilk: () => ({ x: [0, 0], y: [0, 0], kl: [0, 0] }),
    bas(P, m, k, id) {
      if (id === 10) { if (!P.z) return 0; m.x[k] ^= 1; return 1; } if (id >= P.K) return 0; m.kl[k]++; m.sn = [k, id];
      const u = iz(P, m.x, k, P.N + 1 + id); if (u.d !== P.N) return -1; if (m.y[u.k]) return 9; m.y[u.k] = 1; return m.y[0] && m.y[1] ? 3 : 2;
    },
  };
  const esi = (P, x, k, d) => { const [a, b, c, e] = P.kut[k]; if (P.z && x[k]) { if (d === a) return e; if (d === e) return a; if (d === c) return b; if (d === b) return c; } return P.es[k][d]; };
  function iz(P, x, k, d = P.N) { const yol = []; for (let n = 0; n < 40; n++) { const q = esi(P, x, k, d); yol.push([k, d, q]); if (q >= P.N) return { k, d: q, yol }; k = 1 - k; d = q; } return { k: -1, d: -1, yol }; }

  // ---- 3. Kurmalı fare: biri sağa sola yürütür, biri yukarı aşağı; herkes ötekinin duvarını görür ----
  const fare = {
    kur(r, z) {
      const W = [7, 9, 9][z], H = [5, 6, 6][z], hd = [1, 3, 3][z];
      for (;;) {
        const sag = Array(W * H).fill(1), alt = Array(W * H).fill(1), g = new Set([0]), yg = [0];
        while (yg.length) { const c = yg[yg.length - 1], x = c % W, y = (c - x) / W, a = [[x > 0, c - 1], [x < W - 1, c + 1], [y > 0, c - W], [y < H - 1, c + W]].filter(([o, q]) => o && !g.has(q)); if (!a.length) { yg.pop(); continue; } const q = r.sec(a)[1]; g.add(q); yg.push(q); if (q === c + 1) sag[c] = 0; if (q === c - 1) sag[q] = 0; if (q === c + W) alt[c] = 0; if (q === c - W) alt[q] = 0; }
        for (let n = 0; n < W; n++) { const c = r.n(W * H), x = c % W; if (r.n(2)) { if (x < W - 1) sag[c] = 0; } else if (c + W < W * H) alt[c] = 0; }
        const P = { W, H, sag, alt, bas: r.n(H) * W, h: [], kedi: [], z }; let u = P.bas; for (let i = 0; i < hd; i++) { const a = uzak(P, u), en = Math.max(...a), ad = dizi(W * H).filter((c) => a[c] >= en * (hd > 1 ? 0.55 : 0.85) && c !== P.bas && !P.h.includes(c)); u = r.sec(ad); P.h.push(u); } if (P.h.includes(undefined)) continue;
        if (z === 2) for (let k = 0; k < 2; k++) { let c = r.n(W * H), o = -1; const y = [c]; for (let n = 0; n < 5; n++) { const a = [0, 1, 2, 3].map((d) => git(P, c, d)).filter((q) => q >= 0 && q !== o && !y.includes(q)); if (!a.length) break; o = c; c = r.sec(a); y.push(c); } P.kedi.push(y); }
        if (z === 2 && (P.kedi.some((y) => y.length < 4 || y.includes(P.bas)) || !P.kedi.some((y) => P.h.some((h) => y.includes(h))))) continue;
        const c = coz(P); if (c && c.length >= [9, 22, 24][z] && c.length <= [20, 42, 52][z]) { P.cozum = c; return P; }
      }
    },
    ilk: (P) => ({ c: P.bas, h: 0, t: 0, v: null }),
    bas(P, m, k, id) {
      if (id > 1) return 0; const d = k * 2 + id, q = git(P, m.c, d); if (q < 0) { m.v = [m.c, d]; return -1; }
      const e = m.c; m.c = q; m.t++; for (const y of P.kedi) if (kediYeri(y, m.t) === q || (kediYeri(y, m.t) === e && kediYeri(y, m.t - 1) === q)) { m.y = q; m.c = P.bas; return -1; }
      if (q === P.h[m.h]) { m.h++; return m.h === P.h.length ? 3 : 2; } return 1;
    },
  };
  function git(P, c, d) { const x = c % P.W; if (d === 0) return x > 0 && !P.sag[c - 1] ? c - 1 : -1; if (d === 1) return x < P.W - 1 && !P.sag[c] ? c + 1 : -1; if (d === 2) return c >= P.W && !P.alt[c - P.W] ? c - P.W : -1; return c + P.W < P.W * P.H && !P.alt[c] ? c + P.W : -1; }
  function uzak(P, u) { const a = Array(P.W * P.H).fill(-1); a[u] = 0; const q = [u]; while (q.length) { const c = q.shift(); for (let d = 0; d < 4; d++) { const v = git(P, c, d); if (v >= 0 && a[v] < 0) { a[v] = a[c] + 1; q.push(v); } } } return a; }
  const kediYeri = (y, t) => { const n = y.length * 2 - 2, i = t % n; return y[i < y.length ? i : n - i]; };
  function coz(P) { // en kısa yol: hücre, sıradaki hedef ve kedilerin adımı birlikte aranır
    const T = P.kedi.reduce((q, y) => { const n = y.length * 2 - 2; let a = q, b = n; while (b) [a, b] = [b, a % b]; return q / a * n; }, 1), S = P.W * P.H, bak = new Map(), q = [[P.bas, 0, 0, -1, -1]]; bak.set(P.bas * 1, 1);
    for (let i = 0; i < q.length; i++) { const [c, h, t] = q[i]; for (let d = 0; d < 4; d++) { const v = git(P, c, d); if (v < 0) continue; const t2 = (t + 1) % T; if (P.kedi.some((y) => kediYeri(y, t + 1) === v || (kediYeri(y, t + 1) === c && kediYeri(y, t) === v))) continue; const h2 = v === P.h[h] ? h + 1 : h; if (h2 === P.h.length) { const yol = [d]; let j = i; while (q[j][3] >= 0) { yol.unshift(q[j][4]); j = q[j][3]; } return yol; } const a = v + S * (h2 + 4 * t2); if (bak.has(a)) continue; bak.set(a, 1); q.push([v, h2, t2, i, d]); } } return null;
  }

  // ---- 4. Terazi: tartılar ikiye bölünmüş, ağırlıkları birlikte bul ----
  const tart = (t, w) => { let f = t.n; for (const i of t.a) f += w[i]; for (const i of t.b) f -= w[i]; return f > 0 ? 1 : f < 0 ? -1 : 0; };
  const adaylar = {}; const aday = (n, u) => adaylar[n * 10 + u] || (adaylar[n * 10 + u] = (function kur(p) { return p.length === n ? [p] : dizi(u).flatMap((i) => (p.includes(i + 1) ? [] : kur([...p, i + 1]))); })([]));
  const terazi = {
    kur(r, z) {
      const n = [4, 5, 6][z], u = [9, 9, 7][z], A = aday(n, u);
      for (;;) {
        const w = r.sec(A), T = [], gor = new Set(); let kal = A.map((p) => [p, 0]), yalan = -1; const bozuk = z === 2, uy = bozuk ? 1 : 0;
        for (let g = 0; g < 60 && T.length < [5, 6, 8][z]; g++) {
          const q = r.kar(dizi(n)), a = q.slice(0, 1 + r.n(2)), b = q.slice(a.length, a.length + 1 + r.n(2)), t = { a, b, n: 0 }; let f = 0; for (const i of a) f += w[i]; for (const i of b) f -= w[i];
          if (r.n(3) === 0 && Math.abs(f) < 6 && f) t.n = -f; if (!t.n && f && r.n(3)) continue; t.y = tart(t, w); if (bozuk && yalan < 0 && T.length === 2) { t.y = t.y ? -t.y : r.n(2) ? 1 : -1; yalan = T.length; }
          const ad = JSON.stringify([a.slice().sort(), b.slice().sort()].sort()); if (gor.has(ad)) continue; const kb = kal.map(([p, h]) => [p, h + (tart(t, p) === t.y ? 0 : 1)]).filter(([, h]) => h <= uy); if (kb.length === kal.length && !bozuk) continue; gor.add(ad); kal = kb; T.push(t);
          if (T.length >= [4, 5, 6][z] && kal.filter(([, h]) => h === uy).length === 1) break;
        }
        const tam = kal.filter(([, h]) => h === uy); if (tam.length !== 1 || tam[0][0].join() !== w.join() || T.length % 2 && z !== 1) continue;
        const kar = r.kar(T), gz = [kar.filter((_, i) => !(i & 1)), kar.filter((_, i) => i & 1)]; if (gz.some((g) => A.filter((p) => g.reduce((h, t) => h + (tart(t, p) === t.y ? 0 : 1), 0) <= uy).length < 6)) continue;
        return { n, u, w, t: gz, z, esya: r.kar(dizi(8)).slice(0, n) };
      }
    },
    ilk: (P) => ({ d: Array(P.n).fill(1), o: [0, 0] }),
    bas(P, m, k, id, v, s) { if (id === 40) return kol(m, k, s.tek, () => m.d.join() === P.w.join()); const i = id >> 1; if (i >= P.n || (i < Math.ceil(P.n / 2) ? 0 : 1) !== k) return 0; m.d[i] = (m.d[i] - 1 + (id & 1 ? 1 : P.u - 1)) % P.u + 1; m.o = [0, 0]; return 1; },
  };

  // ---- 5. Lambalar: senin düğmelerin onun lambalarını değiştirir ----
  const lamba = {
    kur(r, z) {
      const n = [4, 5, 4][z], md = z === 2 ? 3 : 2, N = 2 * n;
      for (;;) {
        const M = dizi(N).map((i) => { const k = i < n ? 0 : 1, a = Array(N).fill(0), o = r.kar(dizi(n)).slice(0, 1 + r.n(z === 1 ? 2 : 3)); for (const j of o) a[(1 - k) * n + j] = 1; if (z && r.n(2)) a[k * n + r.n(n)] = 1; return a; });
        const B = M.map((a) => a.slice()); let rk = 0; for (let c = 0; c < N; c++) { const p = B.findIndex((a, i) => i >= rk && a[c]); if (p < 0) break; [B[rk], B[p]] = [B[p], B[rk]]; const t = B[rk][c] === 2 ? 2 : 1; B[rk] = B[rk].map((v) => v * t % md); for (let i = 0; i < N; i++) if (i !== rk && B[i][c]) { const q = B[i][c]; B[i] = B[i].map((v, j) => (v + (md - q) * B[rk][j]) % md); } rk++; }
        if (rk < N) continue; const x = dizi(N).map(() => r.n(md)), top = x.reduce((a, b) => a + b, 0); if (top < n + 1 || top > N + (z === 2 ? 1 : -1)) continue; if (new Set(M.map((a) => a.join())).size < N) continue;
        const b0 = dizi(N).map(() => r.n(md)), hd = b0.map((v, j) => x.reduce((q, e, i) => q + e * M[i][j], v) % md); if (hd.filter((v, i) => v !== b0[i]).length < n) continue; return { n, md, M, b0, hd, x, hak: [18, 28, 30][z], z };
      }
    },
    ilk: (P) => ({ l: P.b0.slice(), h: P.hak }),
    bas(P, m, k, id) { if (id >= P.n) return 0; const a = P.M[k * P.n + id]; m.l = m.l.map((v, j) => (v + a[j]) % P.md); m.h--; m.sn = [k, id]; if (m.l.join() === P.hd.join()) return 3; if (!m.h) { m.l = P.b0.slice(); m.h = P.hak; return -1; } return 1; },
  };

  // ---- 6. Kapıcının defteri: ipuçları bölünmüş, kim hangi katta? ----
  const tutar = (c, p) => { const a = p[c.a[0]][c.a[1]], b = c.b ? p[c.b[0]][c.b[1]] : 0; switch (c.t) { case 0: return a === b; case 1: return a !== b; case 2: return a === b + 1; case 3: return a > b; case 4: return a - b === c.n || b - a === c.n; case 5: return a !== c.n; case 6: return a === c.n; default: return a === 0 || a === c.n; } };
  const defter = {
    kur(r, z) {
      const n = [4, 5, 4][z], T = z === 2 ? 3 : 2, X = permler(n); let hep = X.flatMap((a) => X.map((b) => [a, b])); if (T === 3) hep = hep.flatMap((p) => X.map((c) => [...p, c]));
      for (;;) {
        const y = dizi(T).map(() => r.sec(X)), C = []; let kal = hep; const say = {};
        for (let g = 0; g < 200 && kal.length > 1; g++) {
          const t = r.sec([1, 1, 2, 3, 3, 4, 4, 5, 5, 0, 7, 6]); if ((t === 0 || t === 6 || t === 7) && (say[t] || 0) >= (t === 0 && T === 3 ? 2 : 1)) continue; const a = [r.n(T), r.n(n)], b = [r.n(T), r.n(n)], c = { t, a };
          if (t < 5) { if (a[0] === b[0] && (a[1] === b[1] || t < 2)) continue; c.b = b; if (t < 2 && a[0] > b[0]) { c.a = b; c.b = a; } } if (t === 4) c.n = 2 + r.n(n - 2); if (t === 5 || t === 6) c.n = r.n(n); if (t === 7) c.n = n - 1;
          if (!tutar(c, y)) continue; const kb = kal.filter((p) => tutar(c, p)); if (kb.length > kal.length * 0.8 && kb.length > 1) continue; if (kb.length === kal.length) continue; kal = kb; C.push(c); say[t] = (say[t] || 0) + 1;
        }
        if (kal.length !== 1) continue; for (let i = C.length - 1; i >= 0; i--) { const D = C.filter((_, j) => j !== i); if (D.length && hep.filter((p) => D.every((c) => tutar(c, p))).length === 1) C.splice(i, 1); }
        if (C.length < [4, 6, 6][z] || C.length > 10) continue; const gz = [C.filter((_, i) => !(i & 1)), C.filter((_, i) => i & 1)].map((q) => r.kar(q)); if (gz.some((g) => hep.filter((p) => g.every((c) => tutar(c, p))).length < 5)) continue;
        return { n, T, y, c: gz, kim: dizi(T).map(() => r.kar(dizi(5)).slice(0, n)), z };
      }
    },
    ilk: (P) => ({ y: P.y.map(() => Array(P.n).fill(-1)), o: [0, 0] }),
    bas(P, m, k, id, v, s) { if (id === 40) return kol(m, k, s.tek, () => m.y.join() === P.y.join()); const t = v & 3, i = (v >> 2) & 7, kt = (v >> 5) & 7; if (id !== 0 || t >= P.T || i >= P.n || kt > P.n || (t < 2 && t !== k)) return 0; const y = m.y[t], e = kt === P.n ? -1 : kt, o = y.indexOf(e); if (o >= 0 && e >= 0) y[o] = -1; y[i] = e; m.o = [0, 0]; return 1; },
  };

  // ---- 7. Parazit: biri çalan dalgayı görür, öteki aranan dalgayı ----
  // dalga: [sıklık 1-5, yükseklik 1-4, kayma 0-3, biçim 0-2]
  const SIN = [5, 4, 4, 3], ALT = [1, 1, 0, 0];
  const radyo = {
    kur(r, z) {
      const N = z ? 2 : 1, dal = () => [1 + r.n(5), 1 + r.n(4), r.n(4), z === 1 ? 0 : r.n(3)];
      for (;;) { const h = dizi(N).map(dal), b = dizi(N).map(dal); if (z === 1 && (h[0][0] === h[1][0] || h[0][1] + h[1][1] < 4)) continue; if (h.some((d, i) => d.filter((v, j) => v !== b[i][j]).length < (z === 1 ? 2 : 3))) continue; return { N, h, b, z }; }
    },
    // düğmenin sahibi: 1. bölümde sıklık ve kayma 0'ın; toplamda her dalga birinin; çaprazda karışık
    kimin: (P, d, i) => (P.z === 1 ? d : ((i === 0 || i === 2) ? 0 : 1) ^ d),
    ilk: (P) => ({ v: P.b.map((d) => d.slice()), o: [0, 0] }),
    bas(P, m, k, id, v, s) {
      if (id === 40) return kol(m, k, s.tek, () => { const a = m.v.map((d) => d.join()), b = P.h.map((d) => d.join()); if (P.z === 1) { a.sort(); b.sort(); } return a.join('|') === b.join('|'); });
      const y = id & 1, i = (id >> 1) & 3, d = id >> 3; if (d >= P.N || radyo.kimin(P, d, i) !== k || (P.z === 1 && i === 3)) return 0; const n = [5, 4, 4, 3][i]; m.v[d][i] = (m.v[d][i] - ALT[i] + (y ? 1 : n - 1)) % n + ALT[i]; m.o = [0, 0]; return 1;
    },
  };

  // ---- 8. Şimdi: ibreyi biri görür, düğmeye öteki basar ----
  const TUR = 3600, HEDEF = 3;
  const simdi = {
    kur(r, z) { const ib = dizi(z === 1 ? 1 : 2).map((i) => ({ a: r.n(TUR), h: (z === 2 ? [9, 12][i] : 9) * (r.n(2) ? 1 : -1), en: [240, 300, 270][z] })), p = ib.map(() => { const a = []; while (a.length < HEDEF) { const q = 300 * r.n(12) + (z === 1 ? 150 : 0); if (!a.length || Math.min((q - a[a.length - 1] + TUR) % TUR, (a[a.length - 1] - q + TUR) % TUR) >= 900) a.push(q); } return a; }); return { ib, p, z }; },
    ilk: (P, s) => ({ s: P.ib.map(() => 0), b: [0, 0], f0: s.f }),
    bas(P, m, k, id, v, s) {
      if (id) return 0; const i = P.z === 1 ? 0 : k; if (m.s[i] >= HEDEF) return 9; if (P.z === 1 && m.b[k]) return 9; if (!icinde(P, m, i, s.f)) { m.b = [0, 0]; return -1; }
      if (P.z === 1) { m.b[k] = s.f; if (s.tek) m.b[1 - k] = s.f; if (!m.b[1 - k]) return 1; m.b = [0, 0]; }
      m.s[i]++; return m.s.every((q) => q >= HEDEF) ? 3 : 2;
    },
    adim(P, m, s) { if (P.z === 1) for (const k of [0, 1]) if (m.b[k] && s.f - m.b[k] > 45) { m.b = [0, 0]; return -1; } return 0; },
  };
  const ibre = (P, m, i, f) => (((P.ib[i].a + (f - m.f0) * P.ib[i].h) % TUR) + TUR) % TUR;
  const icinde = (P, m, i, f) => { const d = (ibre(P, m, i, f) - P.p[i][m.s[i]] + TUR) % TUR; return d <= P.ib[i].en || d >= TUR - P.ib[i].en; };

  // ---- Ortak akış ----
  const TUM = { kilim, teller, fare, terazi, lamba, defter, radyo, simdi }, bellek = new Map();
  function veri(L, s) { const [t, z] = L.k[s.a], ad = t + z + ',' + s.sd; let P = bellek.get(ad); if (!P) { P = TUM[t].kur(new Zar(s.sd), z); if (bellek.size > 12) bellek.delete(bellek.keys().next().value); bellek.set(ad, P); } return P; }
  const build = (def) => ({ def, k: def.k });
  const init = (L, tek) => ({ f: 0, faz: 0, hz: [0, 0], sd: 0, a: 0, sg: 3, hata: 0, t: 0, m: null, son: 0, pb: [0, 0], ol: [0, 0, 0], tk: [null, null], tek: tek ? 1 : 0 });
  const clone = (s) => JSON.parse(JSON.stringify(s));
  const olay = (s, ne, k) => { s.ol = [s.ol[0] + 1, ne, k]; };
  const SG = (L, s) => (L.k[s.a][0] === 'simdi' ? 5 : 3);
  function yeni(L, s) { s.sd = karis(s.sd, s.f); s.sg = SG(L, s); s.faz = 1; s.m = TUM[L.k[s.a][0]].ilk(veri(L, s), s); }
  // olaylar: 1 tık, 2 doğru adım, 3 çözüldü, 4 yanlış, 5 karardı, 6 hazır, 7 başladı, 9 boş tık
  function sonuc(L, s, r, k) {
    if (!r) return; if (r > 0 && r !== 3) { olay(s, r, k); return; } if (r === 3) { s.faz = 3; s.t = 150; olay(s, 3, k); return; }
    s.sg--; s.hata++; if (s.sg) { olay(s, 4, k); return; } s.faz = 2; s.t = 210; olay(s, 5, k);
  }
  function step(L, s, inp) {
    s.f++; const M = TUM[L.k[s.a][0]];
    for (const k of [0, 1]) {
      const b = inp[k] | 0, e = s.pb[k]; s.pb[k] = b; if (!b || b === e || s.son) continue; const id = (b & 255) - 1, v = (b >> 8) & 0xffff; if (id < 0) continue;
      if (id === 201) { s.tk[k] = [s.f, v & 127, (v >> 7) & 127]; continue; }
      if (id === 200) { if (s.faz === 0 && !s.hz[k]) { s.hz[k] = 1; if (s.tek) s.hz = [1, 1]; olay(s, 6, k); if (s.hz[0] && s.hz[1]) { yeni(L, s); olay(s, 7, k); } } continue; }
      if (s.faz === 1) sonuc(L, s, M.bas(veri(L, s), s.m, k, id, v, s), k);
    }
    if (s.faz === 1 && M.adim) sonuc(L, s, M.adim(veri(L, s), s.m, s), 0);
    if (s.faz >= 2 && s.t > 0 && --s.t === 0) { if (s.faz === 3) { if (s.a + 1 === L.k.length) { s.son = s.f; return; } s.a++; } yeni(L, s); olay(s, 7, 0); }
  }
  const api = { build, init, clone, step, veri, TUM, Zar, karis, ayna, fark, iz, esi, git, kediYeri, tart, aday, tutar, permler, ibre, icinde, TUR, HEDEF, SG }; root.BitisikSim = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
