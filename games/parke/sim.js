// Parke kuralları. İki usta aynı anda ve gizlice birer karo seçer, karolar birlikte iner. Belirlenimci, tamsayı.
// Karo: kordon kolları (bit 0 yukarı, 1 sağ, 2 aşağı, 3 sol) | çivi << 4 | damar << 7. Yerdeki karo: aynısı | koyan << 12 (0 eski, 1, 2) | tur << 14; boş kare -1.
// Kordon karonun ortasından geçer; zemini bölmelere ayırır. Bölme, köşe noktalarından (düğüm) oluşur. Bölmenin son karosunu koyan bölmeyi alır.
// Girdi: HAZIR, GERI, KOD | seçim << 4, TOHUM | sayı << 4. Seçim, iki taraf da hazır olmadan ne duruma ne ağa yazılır.
(function (root) {
  const DAG = 46, DUS = 48, KAP = 30, AL = 64, YAVAS = 60 * 75, CIRAK = 60 * 60, HAZIR = 1, GERI = 2, KOD = 4, TOHUM = 8, D4 = [0, 1, 2, 3];
  const don = (m, r) => ((m << r) | (m >> (4 - r))) & 15, kol = (t) => t & 15, civi = (t) => (t >> 4) & 7, damar = (t) => (t >> 7) & 31, koyan = (t) => (t >> 12) & 3, konus = (t) => t >> 14, sayi1 = (m) => (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1) + ((m >> 3) & 1);
  const paket = (el, yon, yer, al) => el | (yon << 2) | (yer << 4) | (al << 10), ac = (k) => ({ el: k & 3, yon: (k >> 2) & 3, yer: (k >> 4) & 63, al: (k >> 10) & 3 });
  const TORBA = [[1, 1], [5, 5], [3, 8], [7, 8], [15, 3]], TAVAN = 9; // [kollar, adet]; bir bölme en çok TAVAN puan getirir

  // Harita: . boş, # dışarısı, o eşya, h halı, s sıcak, c çatlak, | - L 7 r J + eski karo (T T T: a yukarısız, b sağsız, d aşağısız, e solsuz), rakam 1 2: iki oda
  const ESKI = { '|': 5, '-': 10, L: 3, r: 6, 7: 12, J: 9, '+': 15, a: 14, b: 13, d: 11, e: 7 };
  function build(d) {
    const h = d.harita.length, w = d.harita[0].length, n = w * h, nw = w + 1, nn = nw * (h + 1), L = { def: d, w, h, n, nw, nn, tur: d.tur || 16, kuru: d.kuru || 0,  los: d.los || 0, tutkal: d.tutkal || 0, sandik: d.sandik || [], sanKose: d.sanKose || 0, oda: null };
    L.tip = d.harita.join('').split(''); L.eng = L.tip.map((c) => (c === '#' || c === 'o' ? 1 : 0)); L.hali = L.tip.map((c) => (c === 'h' ? 1 : 0)); L.sicak = L.tip.map((c) => (c === 's' ? 1 : 0)); L.catlak = L.tip.map((c) => (c === 'c' ? 1 : 0)); L.bas = L.tip.map((c, i) => (c in ESKI ? ESKI[c] | (2 << 4) | (((i * 7) & 31) << 7) : -1));
    if (d.oda) { L.oda = d.oda.join('').split('').map(Number); }
    const ic = (x, y) => x >= 0 && y >= 0 && x < w && y < h && !L.eng[y * w + x]; L.kom = []; for (let i = 0; i < n; i++) { const x = i % w, y = (i / w) | 0; L.kom.push([[x, y - 1], [x + 1, y], [x, y + 1], [x - 1, y]].map(([a, b]) => (ic(a, b) ? b * w + a : -1))); }
    // düğüm: karelerin köşesi. nc: çevresindeki kareler; nk: komşu düğümler ve aradaki kolu taşıyan kareler
    L.nc = []; L.nk = []; for (let i = 0; i < nn; i++) {
      const x = i % nw, y = (i / nw) | 0; L.nc.push([[x - 1, y - 1], [x, y - 1], [x - 1, y], [x, y]].filter(([a, b]) => ic(a, b)).map(([a, b]) => b * w + a)); const l = [], ek = (j, hs) => { const q = hs.filter(([a, b]) => ic(a, b)).map(([a, b, k]) => [b * w + a, k]); if (q.length) l.push([j, q]); };
      if (x < w) ek(i + 1, [[x, y - 1, 2], [x, y, 0]]); if (x > 0) ek(i - 1, [[x - 1, y - 1, 2], [x - 1, y, 0]]); if (y < h) ek(i + nw, [[x - 1, y, 1], [x, y, 3]]); if (y > 0) ek(i - nw, [[x - 1, y - 1, 1], [x, y - 1, 3]]); L.nk.push(l);
    }
    L.kose = L.tip.map((_, i) => { const a = ((i / w) | 0) * nw + (i % w); return [a, a + 1, a + nw, a + nw + 1]; }); // karenin dört köşesi
    // düğüm değeri: herkese 1; göbek 5; soba kenarı 3; arma yalnız sahibine 8. Sandığın değdiği köşe o tur sanKose eder (degeri)
    L.dv = [0, 1].map((k) => L.nc.map((c, i) => { if (!c.length) return 0; const x = i % nw, y = (i / nw) | 0, var_ = (l) => (l || []).some(([a, b]) => a === x && b === y); if (var_(d.gobek)) return 5; if (d.arma && var_(d.arma[k])) return 8; return d.soba && [[x - 1, y - 1], [x, y - 1], [x - 1, y], [x, y]].some(([a, b]) => a >= 0 && b >= 0 && a < w && b < h && L.tip[b * w + a] === 'o') ? 3 : 1; })); L.top = L.dv[0].reduce((a, b) => a + b, 0);
    return L;
  }
  const init = (L) => ({ f: 0, fz: 0, ft: 0, tur: 1, g: L.bas.slice(), d: new Array(L.nn).fill(0), sk: [0, 0], bol: [0, 0], el: [[], []], sira: [], torba: [], toh: 0, tg: [0, 0], haz: [0, 0], sec: [-1, -1], on: [0, 0], ara: 0, ac: null, kap: [], sn: L.sandik.map((q) => [q[0], 0, 1]), oda: [0, 0], kir: [0, 0], cak: 0, ol: [0, []], son: 0, kaz: -1 });
  function clone(s) { const c = { ...s }; c.g = s.g.slice(); c.d = s.d.slice(); c.sk = s.sk.slice(); c.bol = s.bol.slice(); c.el = [s.el[0].slice(), s.el[1].slice()]; c.sira = s.sira.slice(); c.torba = s.torba.slice(); c.tg = s.tg.slice(); c.haz = s.haz.slice(); c.sec = s.sec.slice(); c.on = s.on.slice(); c.ac = s.ac && { ...s.ac }; c.kap = s.kap.slice(); c.sn = s.sn.map((q) => q.slice()); c.oda = s.oda.slice(); c.kir = s.kir.slice(); c.ol = [s.ol[0], s.ol[1].slice()]; return c; } // ac, kap, ol içindeki diziler yazıldıktan sonra değişmez
  const olay = (s, ...q) => { s.ol[0]++; s.ol[1].push(q); if (s.ol[1].length > 12) s.ol[1].shift(); };
  const ras = (s, n) => { s.toh = (Math.imul(s.toh, 1103515245) + 12345) >>> 0; return (s.toh >>> 8) % n; };
  function cek(L, s) { if (!s.torba.length) { let v = ras(s, 5); for (const [m, a] of L.def.torba || TORBA) for (let i = 0; i < a; i++, v++) s.torba.push(m | (((v * 2) % 5) + 1) << 4 | (ras(s, 32) << 7)); } const i = ras(s, s.torba.length), t = s.torba[i]; s.torba[i] = s.torba[s.torba.length - 1]; s.torba.pop(); return t; }

  // ---------- okuma ----------
  // Bu tur bu kareye karo konabilir mi (karonun kendisinden bağımsız). Dönen: '' olur, yoksa neden olmadığı
  function engel(L, s, i, k) {
    if (i < 0 || i >= L.n || L.eng[i]) return 'duvar'; if (L.hali[i]) return 'hali'; if (s.g[i] >= 0) return 'dolu'; if (s.sn.some((q, z) => L.sandik[z][q[1]] === i)) return 'sandik'; if (L.oda && s.oda[k] && s.oda[k] === L.oda[i]) return 'oda';
    let b = 0; for (const j of L.kom[i]) if (j >= 0 && s.g[j] >= 0) { b = 1; if (L.tutkal && s.tur > 1 && konus(s.g[j]) === s.tur - 1 && koyan(s.g[j]) === k + 1) return 'tutkal'; } return b ? '' : 'uzak';
  }
  const uyar = (L, g, i, m) => { for (const y of D4) { const j = L.kom[i][y]; if (j >= 0 && g[j] >= 0 && ((m >> y) & 1) !== ((g[j] >> ((y + 2) & 3)) & 1)) return false; } return true; };
  const agir = (L, i, t) => L.catlak[i] === 1 && civi(t) > 3;
  function neden(L, s, k, el, yon, i) { const e = engel(L, s, i, k); if (e) return e; const t = s.el[k][el]; if (t === undefined || t < 0) return 'yok'; if (agir(L, i, t)) return 'agir'; return uyar(L, s.g, i, don(kol(t), yon)) ? '' : 'uymaz'; }
  const gecerli = (L, s, k, kod) => { if (kod < 0) return false; const q = ac(kod); return !neden(L, s, k, q.el, q.yon, q.yer); };
  const yerler = (L, s, k) => { const l = []; for (let i = 0; i < L.n; i++) if (!engel(L, s, i, k)) l.push(i); return l; };
  // Farklı bütün yerleştirmeler: [el, yön, yer, kollar, çivi]
  function hamleler(L, s, k) { const Y = yerler(L, s, k), l = [], gor = new Set(); s.el[k].forEach((t, e) => { if (t < 0) return; for (const i of Y) { if (agir(L, i, t)) continue; for (const r of D4) { const m = don(kol(t), r), a = (i << 7) | (civi(t) << 4) | m; if (gor.has(a) || !uyar(L, s.g, i, m)) continue; gor.add(a); l.push([e, r, i, m, civi(t)]); } } }); return l; }
  // Açık bölmeler: [[düğümler], [eksik kareler]]. yalniz: yalnız kapanmış olanlar
  function bolmeler(L, g, d, yalniz) {
    const gor = new Uint8Array(L.nn), l = []; for (let i = 0; i < L.nn; i++) {
      if (gor[i] || d[i] || !L.nc[i].length) continue; const q = [i], ek = []; gor[i] = 1;
      for (let a = 0; a < q.length; a++) { for (const c of L.nc[q[a]]) if (g[c] < 0 && !L.hali[c] && !ek.includes(c)) ek.push(c); for (const [j, hs] of L.nk[q[a]]) { if (gor[j]) continue; for (const [c, y] of hs) if (L.hali[c] || (g[c] >= 0 && !((g[c] >> y) & 1))) { gor[j] = 1; q.push(j); break; } } }
      if (!yalniz || !ek.length) l.push([q, ek]);
    } return l;
  }
  // sn: sandıkların o turki kareleri
  const degeri = (L, q, k, sn) => { let v = 0; for (const n of q) { const x = L.dv[k][n]; v += L.sanKose > x && sn && sn.some((c) => L.kose[c].includes(n)) ? L.sanKose : x; } return Math.min(TAVAN, q.length) + v - q.length; }, sanlar = (s) => s.sn.map((q) => q[0]); // sınır yalnız köşe sayısınadır, özel köşelerin fazlası üstüne biner
  // Aynı kareye inen iki karodan hangisi kalır: 0, 1; -1 ikisi de kırılır
  const kalan = (L, i, a, b) => (a === b || L.sicak[i] ? -1 : (a > b) !== !!L.kuru ? 0 : 1);
  // İki yerleştirmeyi uygular. h: [el, yön, yer, kollar, çivi, damar] ya da null. Dönen: { kon: [kondu mu], cak: 0 yok 1 biri 2 ikisi kırıldı, kap: [[sahip, düğümler, değer]] }
  function koy(L, g, d, sk, tur, h0, h1, sn) {
    const h = [h0, h1], kon = [h0 ? 1 : 0, h1 ? 1 : 0]; let cak = 0; if (h0 && h1 && h0[2] === h1[2]) { const k = kalan(L, h0[2], h0[4], h1[4]); cak = k < 0 ? 2 : 1; if (k !== 0) kon[0] = 0; if (k !== 1) kon[1] = 0; }
    for (const k of [0, 1]) if (kon[k]) { const q = h[k]; g[q[2]] = q[3] | (q[4] << 4) | ((q[5] || 0) << 7) | ((k + 1) << 12) | (tur << 14); }
    const kap = []; if (kon[0] || kon[1]) for (const [q] of bolmeler(L, g, d, 1)) { // ikisi birden kapattıysa çivisi üstün gelen alır, eşitse sahipsiz kalır
      const p = [0, 1].map((k) => kon[k] && q.some((n) => L.nc[n].includes(h[k][2]))); let o = 3; if (p[0] !== p[1]) o = p[0] ? 1 : 2; else if (p[0] && h[0][4] !== h[1][4]) o = (h[0][4] > h[1][4]) !== !!L.kuru ? 1 : 2; const v = o < 3 ? degeri(L, q, o - 1, sn) : 0; for (const n of q) d[n] = o; if (o < 3) sk[o - 1] += v; kap.push([o, q, v]); }
    return { kon, cak, kap };
  }
  // Çırak: süresi dolan ustanın yerine, o an en çok puan getiren ilk yerleştirme
  function cirak(L, s, k) { let en = -1, b = 0; for (const h of hamleler(L, s, k)) { const sk = [0, 0]; koy(L, s.g.slice(), s.d.slice(), sk, s.tur, k ? null : h, k ? h : null, sanlar(s)); if (sk[k] > en) { en = sk[k]; b = paket(h[0], h[1], h[2], 3); } } return b; }

  // ---------- akış ---------- fz: 0 tohum, 1 gizli seçim, 2 açılış, 3 iniş, 4 sıradan alma, 5 dağıtma, 6 bitti
  function secimKur(L, s) { s.fz = 1; s.ft = 0; s.haz = [0, 0]; s.sec = [-1, -1]; s.ara = 0; s.ac = null; s.kap = []; for (const k of [0, 1]) if (!hamleler(L, s, k).length) { s.haz[k] = 2; s.sec[k] = 0; } }
  function step(L, s, u) {
    s.f++; s.ft++; if (s.son) return; if (s.fz !== 1) for (const k of [0, 1]) s.on[k] = u[k] & 12 ? 0 : u[k] & 3;
    if (s.fz === 0) { // iki taraf birer sayı yollar, torba ikisinden karılır
      for (const k of [0, 1]) if (!s.tg[k] && u[k] & TOHUM) s.tg[k] = u[k] >>> 4 || 1; if ((s.tg[0] && s.tg[1]) || s.ft > 300) { s.toh = (Math.imul(s.tg[0] || 77, 2654435761) ^ (s.tg[1] || 91)) >>> 0; for (let i = 0; i < 5; i++) ras(s, 2); for (let i = 0; i < 3; i++) { const t = cek(L, s); s.el[0].push(t); s.el[1].push(t); } for (let i = 0; i < 3; i++) s.sira.push(cek(L, s)); olay(s, 1); s.fz = 5; s.ft = 0; } return;
    }
    if (s.fz === 5) { if (s.ft >= DAG) secimKur(L, s); return; }
    if (s.fz === 1) {
      for (const k of [0, 1]) { const b = u[k] & 12 ? 0 : u[k] & 3; if (b && b !== s.on[k]) { if (b === HAZIR && !s.haz[k]) { s.haz[k] = 1; s.toh = (Math.imul(s.toh ^ s.f, 16777619) + k) >>> 0; olay(s, 2, k); } else if (b === GERI && s.haz[k] === 1) { s.haz[k] = 0; olay(s, 3, k); } } s.on[k] = b; }
      if (s.haz[0] && s.haz[1]) { s.fz = 2; s.ft = 0; return; }
      if (s.haz[0] || s.haz[1]) { s.ara++; if (s.ara === YAVAS) olay(s, 4, s.haz[0] ? 1 : 0); if (s.ara >= YAVAS + CIRAK) { const k = s.haz[0] ? 1 : 0; s.haz[k] = 2; olay(s, 5, k); } } else s.ara = 0; return;
    }
    if (s.fz === 2) { // ikisi de hazır: seçimler ancak şimdi gönderilir. Süresi dolanın (haz 2) ekranı taslağını yollar; taslak geçersizse ya da iki saniyede gelmezse çırak seçer
      for (const k of [0, 1]) if (s.sec[k] < 0 && u[k] & KOD && !(u[k] & TOHUM)) { const q = (u[k] >> 4) & 4095; s.sec[k] = gecerli(L, s, k, q) ? q : cirak(L, s, k); } for (const k of [0, 1]) if (s.sec[k] < 0 && s.ft > (s.haz[k] === 2 ? 120 : YAVAS + CIRAK)) s.sec[k] = cirak(L, s, k); if (s.sec[0] >= 0 && s.sec[1] >= 0) coz(L, s); return;
    }
    if (s.fz === 3) {
      if (s.ft === DUS) { const A = s.ac, r = koy(L, s.g, s.d, s.sk, s.tur, A.h[0], A.h[1], sanlar(s)); s.ac = { ...A, ...r }; for (const k of [0, 1]) if (A.h[k]) { if (!r.kon[k]) s.kir[k]++; olay(s, 6, k, A.h[k][2], r.kon[k], A.h[k][4]); if (L.oda) s.oda[k] = L.oda[A.h[k][2]]; } if (r.cak) { s.cak++; olay(s, 7, A.h[0][2], r.cak); } s.kap = r.kap; r.kap.forEach(([o, q, v]) => { if (o < 3) s.bol[o - 1]++; olay(s, 8, o, v, q[0], q.length); }); }
      if (s.ft >= DUS + KAP + (s.kap.length ? 66 : 14)) { al(L, s); s.fz = 4; s.ft = 0; } return;
    }
    if (s.fz === 4) { if (s.ft < AL) return; s.sn.forEach((q, z) => yuru(L, s, q, L.sandik[z])); if (s.tur >= L.tur) { bitir(L, s); return; } s.tur++; secimKur(L, s); if (s.haz[0] && s.haz[1] && !L.tutkal && !L.oda && !hamleVar(L, s)) { bitir(L, s); return; } olay(s, 9); }
  }
  // hiçbir karo hiçbir yere uymuyor ve boş yer kalmadıysa oda bitmiştir
  const hamleVar = (L, s) => s.g.some((v, i) => v < 0 && !L.eng[i] && !L.hali[i]);
  function yuru(L, s, q, yol) { for (let i = 0; i < 2; i++) { const j = q[1] + q[2]; if (j >= 0 && j < yol.length) { q[1] = j; q[0] = yol[j]; return; } q[2] = -q[2]; } }
  function sandikYeri(L, s, z) { const q = s.sn[z].slice(); yuru(L, s, q, L.sandik[z]); return q[0]; }
  function coz(L, s) { const A = { h: [null, null], t: [0, 0], al: [3, 3], kon: [0, 0], cak: 0, kap: [], ne: [0, 0], ist: [3, 3], sira: s.sira.slice() }; for (const k of [0, 1]) { if (s.haz[k] === 2 && !hamleler(L, s, k).length) continue; const q = ac(s.sec[k]), t = s.el[k][q.el]; A.h[k] = [q.el, q.yon, q.yer, don(kol(t), q.yon), civi(t), damar(t)]; A.t[k] = t; A.al[k] = q.al; } s.ac = A; s.fz = 3; s.ft = 0; olay(s, 11); }
  function al(L, s) { // ne: 0 sıradan aldı, 1 kapalı yığından çekti, 2 istediğini kaptırdı, 3 eli yenilendi
    const A = { ...s.ac, ne: [0, 0] }, ist = A.al.slice(); for (const k of [0, 1]) if (!A.h[k]) ist[k] = 3; if (ist[0] === ist[1] && ist[0] < 3) { const y = s.sk[0] === s.sk[1] ? -1 : s.sk[0] < s.sk[1] ? 0 : 1; for (const k of [0, 1]) if (k !== y) { ist[k] = 3; A.ne[k] = 2; } olay(s, 12, y); }
    for (const k of [0, 1]) { const e = s.el[k] = s.el[k].slice(); if (!A.h[k]) { for (let i = 0; i < 3; i++) e[i] = cek(L, s); A.ne[k] = 3; } else if (ist[k] < 3) e[A.h[k][0]] = s.sira[ist[k]]; else { e[A.h[k][0]] = cek(L, s); if (!A.ne[k]) A.ne[k] = 1; } }
    A.ist = ist; const cik = ist.filter((q) => q < 3); if (A.al[0] === A.al[1] && A.al[0] < 3 && !cik.includes(A.al[0]) && A.h[0] && A.h[1]) cik.push(A.al[0]); A.cik = cik; for (const i of cik) s.sira[i] = cek(L, s); s.ac = A;
  }
  function bitir(L, s) { s.son = s.f; s.fz = 6; s.ft = 0; s.kaz = s.sk[0] !== s.sk[1] ? (s.sk[0] > s.sk[1] ? 0 : 1) : s.kir[0] !== s.kir[1] ? (s.kir[0] < s.kir[1] ? 0 : 1) : 2; olay(s, 13, s.kaz); }

  // Rolün görebildiği durum: açılmamış seçim, torba ve tohum hiç kimseye; loş odada ötekinin eli de yok. rol -1: ikisinin eli kapalı (aynı klavyede perde)
  function gorunen(L, s, rol) { const v = { ...s, sec: s.fz > 2 ? s.sec : [-1, -1], toh: 0, tg: [0, 0], torba: [] }; if (L.los && !s.son) v.el = s.el.map((e, k) => (k === rol ? e : e.map(() => -1))); return v; }
  const X = { build, init, clone, step, don, kol, civi, damar, koyan, konus, sayi1, paket, ac, engel, neden, uyar, yerler, hamleler, gecerli, bolmeler, degeri, sanlar, kalan, koy, cirak, sandikYeri, gorunen, cek, ESKI, TORBA, TAVAN, DAG, DUS, KAP, AL, YAVAS, CIRAK, HAZIR, GERI, KOD, TOHUM };
  root.ParkeSim = X; if (typeof module !== 'undefined') module.exports = X;
})(typeof window !== 'undefined' ? window : globalThis);
