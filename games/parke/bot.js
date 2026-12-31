// Parke botu. Ötekinin seçimini bilmez: açık bilgiden (zemin, eller, sıra) olası hamleleri tartar, düşünme işini karelere böler.
// 1: açgözlü ve dalgın. 2: rakibin en iyi görünen hamlesini bekler, ona göre seçer. 3: hamle çiftlerini tartıp karışık oynar.
(function (root) {
  const S = root.ParkeSim || require('./sim.js');
  const KD = [0, 0.15, 0.5, 0.65, 0.2]; // kol sayısına göre karonun işe yararlığı
  // boş bir karenin istediği kollar: kesin, serbest
  function istek(L, g, i) { let v = 0, b = 0; for (let y = 0; y < 4; y++) { const j = L.kom[i][y]; if (j < 0 || g[j] < 0) b |= 1 << y; else if ((g[j] >> ((y + 2) & 3)) & 1) v |= 1 << y; } return [v, b]; }
  // elde bu kareye uyan en güçlü karo (kuru odada en az çivili); 0: yok
  function eniyi(L, g, i, el) { const [v, b] = istek(L, g, i); let en = 0; for (const t of el) { if (t < 0) continue; const c = S.civi(t); if (L.catlak[i] && c > 3) continue; const p = L.kuru ? 6 - c : c; if (p <= en) continue; for (let r = 0; r < 4; r++) if ((S.don(t & 15, r) & ~b & 15) === v) { en = p; break; } } return en; }
  // 0'ın gözünden: tek karosu eksik bölmeler sıradaki turun kavgasıdır
  function tehdit(L, g, d, el, kalanTur, yasak, sn) { // yasak(k, kare): k oraya gelecek tur karo koyamaz; sn: sandıkların gelecek turki kareleri
    const en = (c, k) => (yasak && yasak(k, c) ? 0 : eniyi(L, g, c, el[k]));
    if (kalanTur <= 0) return 0; const top = [], yer = new Map(); let v = 0; for (const [q, ek] of S.bolmeler(L, g, d)) { if (ek.length === 1) { const p = yer.get(ek[0]) || [0, 0]; p[0] += S.degeri(L, q, 0, sn); p[1] += S.degeri(L, q, 1, sn); yer.set(ek[0], p); } else if (ek.length === 2) for (const k of [0, 1]) if (ek.every((c) => en(c, k))) v += (k ? -1 : 1) * 0.08 * S.degeri(L, q, k, sn); }
    for (const [c, p] of yer) { const a = en(c, 0), b = en(c, 1); if (a || b) top.push([p[0], p[1], a, b, L.sicak[c]]); }
    if (!top.length) return v; top.sort((x, y) => y[0] + y[1] - x[0] - x[1]); if (top.length > 5) top.length = 5; return v + ESC * kavga(top) + (kalanTur > 1 && top.length > 1 ? SON * top.slice(1).reduce((q, x) => q + (x[2] > x[3] ? x[0] : x[2] < x[3] ? -x[1] : 0), 0) : 0);
  }
  const ESC = 0.85, SON = 0.12, CIV = 0.4, AGR = 0.5, KAR = 0.8, ISI = 0.1, SIR = 0.5; // ölçerek ayarlandı (tests/parke-denge.js)
  // Sıcak kareler için bir turluk küçük oyun: herkes birine gider ya da hiçbirine gitmez
  const Kr = new Float64Array(6), Kc = new Float64Array(6), Kp = new Float64Array(6), Kq = new Float64Array(6), Ks = new Float64Array(6), Kt = new Float64Array(6), Km = new Float64Array(36);
  function kavga(T) {
    const n = T.length, N = n + 1; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { let x = 0; if (i < n && T[i][2]) x += i !== j || !T[j][3] ? T[i][0] : !T[i][4] && T[i][2] > T[i][3] ? T[i][0] : 0; if (j < n && T[j][3]) x -= i !== j || !T[i][2] ? T[j][1] : !T[j][4] && T[j][3] > T[j][2] ? T[j][1] : 0; if (i === j && i < n && T[i][2] && T[i][3]) x += T[i][2] > T[i][3] ? 0.25 : T[i][2] < T[i][3] ? -0.25 : 0; Km[i * 6 + j] = x; }
    if (n === 1) { const c = T[0]; if (!c[3]) return c[0]; if (!c[2]) return -c[1]; }
    Kr.fill(0); Kc.fill(0); Ks.fill(0); Kt.fill(0); let top = 0, w = 0; for (let z = 1; z <= 40; z++) { let a = 0, b = 0; for (let i = 0; i < N; i++) { a += Kr[i]; b += Kc[i]; } for (let i = 0; i < N; i++) { Kp[i] = a > 0 ? Kr[i] / a : 1 / N; Kq[i] = b > 0 ? Kc[i] / b : 1 / N; } let v = 0; for (let i = 0; i < N; i++) { let q = 0; for (let j = 0; j < N; j++) q += Km[i * 6 + j] * Kq[j]; Ks[i] = q; v += q * Kp[i]; } for (let j = 0; j < N; j++) { let q = 0; for (let i = 0; i < N; i++) q += Km[i * 6 + j] * Kp[i]; Kc[j] = Math.max(0, Kc[j] + v - q); } for (let i = 0; i < N; i++) Kr[i] = Math.max(0, Kr[i] + Ks[i] - v); if (z > 8) { top += v * z; w += z; } } return top / w;
  }
  function karma(P, tur = 180) { // pişmanlık eşlemesi: iki tarafın karışık dengesi
    const n = P.length, m = P[0].length, a = new Float64Array(n), b = new Float64Array(m), sa = new Float64Array(n), sb = new Float64Array(m), pa = new Float64Array(n), pb = new Float64Array(m), ua = new Float64Array(n), ub = new Float64Array(m), nr = (r, p) => { let t = 0; for (const x of r) t += x; for (let i = 0; i < r.length; i++) p[i] = t > 0 ? r[i] / t : 1 / r.length; };
    for (let z = 1; z <= tur; z++) { nr(a, pa); nr(b, pb); ua.fill(0); ub.fill(0); for (let i = 0; i < n; i++) { const R = P[i], x = pa[i]; let t = 0; for (let j = 0; j < m; j++) { t += R[j] * pb[j]; ub[j] -= R[j] * x; } ua[i] = t; } let v = 0; for (let i = 0; i < n; i++) v += ua[i] * pa[i]; for (let i = 0; i < n; i++) { a[i] = Math.max(0, a[i] + ua[i] - v); sa[i] += pa[i] * z; } for (let j = 0; j < m; j++) { b[j] = Math.max(0, b[j] + ub[j] + v); sb[j] += pb[j] * z; } }
    const top = (x) => { let t = 0; for (const q of x) t += q; return Array.from(x, (q) => q / t); }; return [top(sa), top(sb)];
  }
  class Bot {
    constructor(L, k, sev, toh) { Object.assign(this, { L, k, sev, t: (toh >>> 0) || 1, tur: -1, bek: 0, kod: -1, is: null }); }
    r() { this.t = (Math.imul(this.t, 1664525) + 1013904223) >>> 0; return this.t / 4294967296; }
    cek(p) { let z = this.r(); for (let i = 0; i < p.length; i++) { z -= p[i]; if (z <= 0) return i; } return p.length - 1; }
    sec(s) { const g = this.dusun(s); let r; do r = g.next(); while (!r.done); return r.value; }
    *dusun(s) { // seçim kodu; her yield bir ekran karesi
      const L = this.L, k = this.k, v = S.gorunen(L, s, k), kal = L.tur - s.tur; if (L.los) { v.el = v.el.slice(); v.el[1 - k] = this.sanal; } const M = S.hamleler(L, v, k), R = S.hamleler(L, v, 1 - k); if (!M.length) return 0; const kalEl = (h, e) => (h ? e.filter((_, i) => i !== h[0]) : e);
      const sn0 = S.sanlar(s), snd = s.sn.map((_, z) => S.sandikYeri(L, s, z)), p = (a, b, tam) => { const g = s.g.slice(), d = s.d.slice(), sk = [0, 0], x = k ? b : a, y = k ? a : b; S.koy(L, g, d, sk, s.tur, x, y, sn0); const q = sk[0] - sk[1] + (tam ? tehdit(L, g, d, [kalEl(x, v.el[0]), kalEl(y, v.el[1])], kal, yasak(x, y), snd) : 0); return k ? -q : q; }, cv = (h) => (L.kuru ? 6 - h[4] : h[4]);
      const ozel = L.tutkal || L.oda || snd.length, yasak = (x, y) => (ozel ? (o, c) => { if (snd.includes(c)) return true; if (L.oda) { const h = o ? y : x; if (h && L.oda[c] && L.oda[h[2]] === L.oda[c]) return true; } const ken = o ? y : x; return L.tutkal && ken && L.kom[c].includes(ken[2]); } : null); this.yasak = yasak;
      const sirala = (l, f) => l.map((m) => [f(m), m]).sort((a, b) => b[0] - a[0]).map((q) => q[1]); let h;
      if (this.sev <= 1) h = sirala(M, (m) => p(m, null) + this.r() * (this.sev < 1 ? 3 : 1.4))[0];
      else if (this.sev <= 2) { const b = R.length ? sirala(R, (m) => -p(null, m) + cv(m) * 0.1 + this.r() * 0.6)[0] : null; yield; h = sirala(M, (m) => p(m, b, 1) + this.r() * 0.7 - cv(m) * 0.1)[0]; }
      else {
        const sec = (l, f, a, b) => { const x = sirala(l, (m) => f(m, 1)).slice(0, a), y = sirala(l.filter((m) => !x.includes(m)), (m) => f(m, 0) + cv(m) * 0.1).slice(0, b); return x.concat(y); }, A = sec(M, (m, t) => p(m, null, t), 15, 6); yield; const B = R.length ? sec(R, (m, t) => -p(null, m, t), 15, 6) : [null]; yield;
        const P = []; for (const a of A) { P.push(B.map((b) => p(a, b, 1) - (cv(a) - (b ? cv(b) : 3)) * CIV * Math.min(1, kal / 3))); if (P.length % 3 === 0) yield; } const [pa, pb] = karma(P); this.P = P; this.A = A; this.B = B; this.pa = pa; this.pb = pb; 
        // rakip yarı yarıya dengeli, yarı yarıya göründüğü gibi (açgözlü) oynar sayılır; buna iyi yanıtlar arasından çekilir
        const say = B.map((b) => (b ? -p(null, b) * 1 + cv(b) * 0.1 : 0)), us = say.map((x) => Math.exp((x - Math.max(...say)) * 2.2)), ut = us.reduce((x, y) => x + y, 0), q = pb.map((x, j) => (1 - KAR) * x + KAR * us[j] / ut), eu = (this.degerle = (h) => B.reduce((x, b, j) => x + q[j] * (p(h, b, 1) - (cv(h) - (b ? cv(b) : 3)) * CIV * Math.min(1, kal / 3)), 0), P).map((r) => r.reduce((x, y, j) => x + y * q[j], 0)), en = Math.max(...eu), w = eu.map((x) => Math.exp((x - en) / ISI)), wt = w.reduce((x, y) => x + y, 0); h = A[this.cek(w.map((x) => x / wt))];
      } return S.paket(h[0], h[1], h[2], this.siradan(s, v, h));
    }
    siradan(s, v, h) { // hangi karoyu istesin: çivisi, kolları, açık bölmelere uyması
      const L = this.L, k = this.k, d = (t) => (L.kuru ? 6 - S.civi(t) : S.civi(t)) * AGR + KD[S.sayi1(t & 15)], kay = this.sev <= 1 ? 2.2 : this.sev <= 2 ? 0.8 : 0.25, w = (() => { if (this.sev < 3 || !SIR) return () => 0; const g = s.g.slice(), dd = s.d.slice(), kal = v.el[k].filter((_, i) => i !== h[0]); S.koy(L, g, dd, [0, 0], s.tur, k ? null : h, k ? h : null, S.sanlar(s)); const sn = s.sn.map((_, z) => S.sandikYeri(L, s, z)); return (t) => { const e = [v.el[0], v.el[1]]; e[k] = kal.concat(t); return (k ? -1 : 1) * SIR * tehdit(L, g, dd, e, L.tur - s.tur, this.yasak(k ? null : h, k ? h : null), sn); }; })(), q = s.sira.map((t, i) => [d(t) + w(t) + this.r() * kay, i]).sort((a, b) => b[0] - a[0]); return q[0][1];
    }
    girdi(s) { // kabuğa verilen girdi: önce hazır, seçim ancak iki taraf da hazır olunca
      if (s.fz === 0) return S.TOHUM | (((this.r() * 134217000) | 1) << 4);
      if (s.fz === 1) { if (this.tur !== s.tur) { this.tur = s.tur; this.bek = 0; this.kod = -1; this.is = null; this.sanal = [5, 3, 7].map((m, i) => m | ((1 + ((this.r() * 5) | 0)) << 4)); this.sure = this.hizli ? 0 : 170 + ((this.r() * 330) | 0); } this.bek++; if (this.kod < 0) { if (this.hizli) this.kod = this.sec(s); else if (this.bek > 20) { this.is = this.is || this.dusun(s); const r = this.is.next(); if (r.done) this.kod = r.value; } } return this.kod >= 0 && this.bek >= this.sure && !s.haz[this.k] ? S.HAZIR : 0; }
      if (s.fz === 2) { if (this.kod < 0) this.kod = this.sec(s); return s.sec[this.k] < 0 ? S.KOD | (this.kod << 4) : 0; } return 0;
    }
  }
  const X = { Bot, karma, tehdit, eniyi, istek }; root.ParkeBot = X; if (typeof module !== 'undefined') module.exports = X;
})(typeof window !== 'undefined' ? window : globalThis);
