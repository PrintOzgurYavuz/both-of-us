// Deniz Feneri: saf ve belirlenimci kurallar. Trigonometri yerine 4096 adımlık yön tablosu; rastgelelik yok.
// Oyuncu 0 = fenerci: 1 sola, 2 sağa çevir, 4 uzağa, 8 yakına, 16 kepenk (bozuk lambada: çak), 32 öteki fenere geç; 64 fareyle nişan, bit 7-15 x/4, bit 16-23 y/4.
// Oyuncu 1 = kayıkçı: 1 sola, 2 sağa dön, 4 kürek, 8 siya, 16 düdük ve el lambası (fenerci yerini kısa süre görür).
// Rolün ekranında ne görünebilir: yalnız gor(L, s, rol) ve (fenerci için) L.K. Çizim ve botlar başka yerden bilgi almaz.
(function (root) {
  const N = 4096, C = new Float64Array(N), S = new Float64Array(N);
  { let c = 1, s = 0; const a = 0.9999988234517019, b = 0.0015339801862847655; for (let i = 0; i < N; i++) { C[i] = c; S[i] = s; const x = c * a - s * b, y = s * a + c * b, l = Math.sqrt(x * x + y * y); c = x / l; s = y / l; } }
  const W = 1440, H = 900, DT = 1 / 60, RAD = N / 6.283185307179586, G = 8, GW = W / G + 1, GH = Math.ceil(H / G) + 1, AG = 16, AW = W / AG + 1, AH = Math.ceil(H / AG) + 1;
  const RMIN = 110, RMAX = 1500, KB = 8, KISIK = 0.62, CICEK_R = 112, PAR = 1.15, DUDUK = 300, IZ = 170, CAN_R = 1100, KILIT = 12, CEZA = 1.6; // KB: kayığın yarıçapı, CICEK_R: açık çiçeğin aydınlattığı yer
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), hyp = (x, y) => Math.sqrt(x * x + y * y), yon = (a) => (Math.floor(a) % N + N) % N;

  // Vuruş düzenleri: çan [1,3] = bir vuruş, ara, üç vuruş. Varil ve sürü düz sayar. Şekil ve çentik yalnız sıra numarasıdır, view çizer
  const DUZEN = [[1, 3], [2, 1], [1, 2], [3, 1], [2, 2], [1, 1]], DUZ = [[1], [2], [3], [4], [5]], HAVUZ = { cal: 6, varil: 5, sekil: 8, gedik: 5 };

  // ---------- Harita ----------
  const kar = (x, y) => { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const gur = (x, y, q) => { x /= q; y /= q; const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (kar(i, j) * (1 - u) + kar(i + 1, j) * u) * (1 - v) + (kar(i, j + 1) * (1 - u) + kar(i + 1, j + 1) * u) * v - 0.5; };
  // parça uzaklığı: [d, t, dx, dy]
  const parca = (x, y, a, b, c, d) => { const ux = c - a, uy = d - b, l = ux * ux + uy * uy, t = l ? clamp(((x - a) * ux + (y - b) * uy) / l, 0, 1) : 0; return hyp(x - a - ux * t, y - b - uy * t); };
  // [r, x,y, x,y, ...] kalın çizgilerinden yükseklik alanı: kıyı 0, içerisi artı
  function alan(l, puruz) {
    const g = new Float32Array(GW * GH).fill(-400); if (!l || !l.length) return null;
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const x = i * G, y = j * G; let m = -400;
      for (const q of l) { let d = 1e9; if (q.length === 3) d = hyp(x - q[1], y - q[2]); else for (let k = 1; k + 3 < q.length; k += 2) d = Math.min(d, parca(x, y, q[k], q[k + 1], q[k + 2], q[k + 3])); const h = q[0] - d; m = h > m + 14 ? h : m > h + 14 ? m : Math.max(h, m) + (14 - Math.abs(h - m)) * (14 - Math.abs(h - m)) / 56; }
      g[j * GW + i] = m > -60 ? m + (gur(x + 900, y + 300, 46) * 20 + gur(x, y, 19) * 9) * puruz : m;
    } return g;
  }
  const bak = (g, x, y) => { if (!g) return -400; x = clamp(x / G, 0, GW - 1.001); y = clamp(y / G, 0, GH - 1.001); const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, k = j * GW + i; return (g[k] * (1 - u) + g[k + 1] * u) * (1 - v) + (g[k + GW] * (1 - u) + g[k + GW + 1] * u) * v; };

  function build(def) {
    const L = { def, W, H, f: [def.fener].concat(def.fener2 ? [def.fener2] : []), al: null, yk: null, si: null, kagit: null };
    const ada = L.f.map(([x, y]) => [30, x, y]); // fenerin kendi adası, ışığı kesmez
    L.al = alan((def.alcak || []).concat(def.batik || [], ada), 1); L.yk = alan(def.yuksek, 1); L.si = alan(def.sig, 1);
    if (def.eski) { L.kal = alan(def.eski.alcak.concat(ada), 1); L.kyk = alan(def.eski.yuksek, 1); } else { L.kal = L.al; L.kyk = L.yk; } // fenercinin elindeki basılı harita yanlış olabilir
    L.isler = def.is.map((D) => (D.yer ? { ...D, x: D.yer[0][0], y: D.yer[0][1], aday: D.yer } : D)); L.cicek = def.cicek || []; L.zincir = (def.zincir || []).map((z, no) => ({ c: [], ...z, no })); L.bank = def.bank || []; L.anli = def.anli || []; L.sis = def.sis || []; L.grup = 1 + Math.max(...def.is.map((q) => q.g || 0));
    // akıntı ızgarası: [r, hız, x,y, x,y, ...]
    L.ax = new Float32Array(AW * AH); L.ay = new Float32Array(AW * AH);
    for (const q of def.akinti || []) for (let j = 0; j < AH; j++) for (let i = 0; i < AW; i++) {
      const x = i * AG, y = j * AG; let bd = 1e9, vx = 0, vy = 0; for (let k = 2; k + 3 < q.length; k += 2) { const d = parca(x, y, q[k], q[k + 1], q[k + 2], q[k + 3]); if (d < bd) { const l = hyp(q[k + 2] - q[k], q[k + 3] - q[k + 1]); bd = d; vx = (q[k + 2] - q[k]) / l; vy = (q[k + 3] - q[k + 1]) / l; } }
      if (bd < q[0]) { const o = bd / q[0], e = q[1] * (1 - o * o * o * o * o * o); L.ax[j * AW + i] += vx * e; L.ay[j * AW + i] += vy * e; }
    }
    // fenercinin elindeki kâğıt: sayılar ve işaretler. Çanın hangisinde çaldığı, sudakilerin yeri, uyuyan balina, yabancı ışık, akıntının o anki yönü burada yoktur
    L.K = { ad: def.ad, gun: def.gun, f: L.f, al: L.kal, yk: L.kyk, si: L.si, cicek: L.cicek, zincir: L.zincir.filter((z) => !z.batik), bank: L.bank, anli: L.anli, an: def.an || '', bas: def.bas, akinti: def.akinti || [], cark: !!def.cark, not: def.not || [], gelgit: !!def.gelgit, kesik: def.kesik || null, ikinci: def.ikinci || 0, yagEn: Math.max(def.yagEn || 0, def.yag), cicekSn: def.cicekSn || 14, eski: !!def.eski, gorsel: def.gorsel || {}, cikis: def.balina && def.balina.cikis ? def.balina.cikis.slice(0, 3) : null,
      ax: L.ax, ay: L.ay, /* çarkta yalnız doğrultu: hangi yöne aktığını kayıkçı görür */
      isler: L.isler.map((D) => ({ t: D.t, ad: D.ad, g: D.g || 0, r: D.r || 32, dayan: D.dayan || 0, ses: D.dayan ? D.ses : 0, yer: D.t === 'can' || D.es === 'varil' ? null : D.aday || [[D.x, D.y]], es: D.es || '', sira: D.sira || 1, lev: D.lev || null, der: D.der || null })) };
    return L;
  }
  // kayıkçının çizim zemini: kıyı biçimleri (yalnız ışık ya da yakınlık açar), sabit şamandıralar
  const zemin = (L) => ({ al: L.al, yk: L.yk, si: L.si, f: L.f, cicek: L.cicek, zincir: L.zincir, bank: L.bank, gorsel: L.def.gorsel || {}, ax: L.ax, ay: L.ay, def: { cark: L.def.cark }, ad: L.def.ad, ayna: !!L.def.ayna, yagmur: L.def.yagmur === undefined ? 0.5 : L.def.yagmur, isler: L.isler.map((D) => ({ t: D.t, ad: D.ad, g: D.g || 0, r: D.r || 32, dayan: D.dayan || 0, ses: D.ses || 0, es: D.es || '', sira: D.sira || 1, cok: D.aday ? 1 : 0 })) });
  // çark gecesinde su düzensiz aralıklarla ters döner: s.ck.f -1 ile 1 arasında gezer
  const cark = (L, s) => (L.def.cark && s && s.ck ? s.ck.f : 1);
  function akis(L, x, y, s) { x = clamp(x / AG, 0, AW - 1.001); y = clamp(y / AG, 0, AH - 1.001); const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, k = j * AW + i, f = (g) => (g[k] * (1 - u) + g[k + 1] * u) * (1 - v) + (g[k + AW] * (1 - u) + g[k + AW + 1] * u) * v, k2 = cark(L, s); return [f(L.ax) * k2, f(L.ay) * k2]; }
  const kati = (L, s, x, y) => Math.max(bak(L.al, x, y), bak(L.yk, x, y));
  // banklar: her birinin mirasında bir işaret var, su saati o işareti gösterirken geçilir
  const bankAcik = (s, n) => { const v = s.sv; return !v || v.m === s.bm[n] || (v.o === s.bm[n] && v.T - v.t < 90); };
  const sisler = (L, s) => L.sis.map(([x, y, r, dx, dy, p, o]) => { const k = C[yon((s.t / 60 / p + (o || 0)) * N)]; return [x + dx * k, y + dy * k, r]; });

  // ---------- Işık ----------
  // (fx,fy)den birim yönde ışının gidebildiği uzaklık: yüksek kaya keser, sis yutar
  function sisYol(sis, fx, fy, dx, dy, kor) { // ışın sisin içinde toplam 80 birim gider; yığınların kirişlerinden sürekli hesap
    const l = []; for (const q of sis) { const ax = q[0] - fx, ay = q[1] - fy, m = ax * dx + ay * dy, k = q[2] * q[2] - (ax * ax + ay * ay - m * m); if (k <= 0) continue; const e = Math.sqrt(k); if (m + e > kor) l.push([Math.max(kor, m - e), m + e]); }
    if (!l.length) return 1e9; l.sort((a, b) => a[0] - b[0]); let y = 0, u = 0; for (const [a, b] of l) { const p = Math.max(a, u); if (b <= p) continue; if (y + b - p > 80) return p + 80 - y; y += b - p; u = b; } return 1e9;
  }
  function isin(L, sis, fx, fy, dx, dy, R, kor) {
    if (sis.length) R = Math.min(R, sisYol(sis, fx, fy, dx, dy, kor)); if (L.yk) for (let d = kor; d < R; d += 10) if (bak(L.yk, fx + dx * d, fy + dy * d) > 0) return d; return R;
  }
  function huzmede(L, sis, q, x, y) { // q: {x,y,dx,dy,R,tn}
    const px = x - q.x, py = y - q.y, dot = px * q.dx + py * q.dy; if (dot <= 0) return 0; const cr = Math.abs(px * q.dy - py * q.dx); if (cr > q.tn * dot) return 0;
    const d = hyp(px, py); if (d > q.R) return 0; if (d < 40) return 1; return isin(L, sis, q.x, q.y, px / d, py / d, d - 12, 34) >= d - 12 ? 1 : 0;
  }
  const yanik = (L, s) => (L.def.kesik ? s.l.c > 0 : !s.l.k);
  function huzme(L, s) { // fenerin hüzmesi; kapalıysa null. U: nişanlanan uç, R: aydınlığın bittiği yer
    if (!yanik(L, s)) return null; const l = s.l, f = L.f[l.h], i = yon(l.a), U = l.R * (l.y > 0 ? 1 : KISIK), R = U + 26; return { x: f[0], y: f[1], dx: C[i], dy: S[i], U, R, tn: 92 / R + 0.012, tur: 0 };
  }
  function ayna(L, s) { // kayıktaki ayna, üstüne ışık düşünce burnun baktığı yere yansıtır
    if (!L.def.ayna || !s.b.is) return null; const i = yon(s.b.a); return { x: s.b.x, y: s.b.y, dx: C[i], dy: S[i], R: 330, tn: 0.24, tur: 1 };
  }
  function sahte(L, s) { // yabancı ışık kendi kendine döner; haritada yoktur
    const q = L.def.sahte; if (!q || s.g >= (q.bit === undefined ? 99 : q.bit)) return null; const i = yon((q.o + s.t / 60 / q.p) * N); return { x: q.x, y: q.y, dx: C[i], dy: S[i], R: q.R, tn: q.tn || 0.13, tur: 2 };
  }
  const cicekte = (L, s, x, y) => { for (let i = 0; i < L.cicek.length; i++) if (s.c[i] > 1 && hyp(L.cicek[i][0] - x, L.cicek[i][1] - y) < CICEK_R) return 1; return 0; };
  // bir noktayı gerçek ışık aydınlatıyor mu
  function aydin(L, s, sis, hz, ay, x, y) { return (hz && huzmede(L, sis, hz, x, y)) || (ay && huzmede(L, sis, ay, x, y)) || cicekte(L, s, x, y) ? 1 : 0; }

  // ---------- Durum ----------
  function init(L) {
    const d = L.def, s = {
      f: 0, t: 0, hz: 0, son: 0, olum: 0, bat: 0, nd: 0, g: 0,
      l: { a: d.aci * N / 360, va: 0, R: d.menzil || 500, vR: 0, k: 0, y: d.yag, h: 0, c: 0, bk: 0, e: 0 },
      b: { x: d.bas[0], y: d.bas[1], vx: 0, vy: 0, a: (d.bas[2] || 0) * N / 360, va: 0, su: 0, dk: 0, kr: 0, du: 0, is: 0, ne: 0 },
      m: [], i: L.isler.map((q) => ({ x: q.x, y: q.y, d: 0, p: 0, n: -1, bo: 0, z: q.dayan ? q.dayan * 60 : 0, m: [], w: [], a: 0, kl: 0, gk: -1 })), c: L.cicek.map(() => 0), kl: L.cicek.map(() => 0), zn: L.zincir.map(() => ({ ac: 0, w: [], l: [] })), tz: 0, yn: 0, yz: 0, yi: 0, ok: 0, jt: -1, ck: null, sv: null, bm: [],
      y: d.mavna ? { x: d.mavna[0], y: d.mavna[1], vx: 0, vy: 0, su: 0, dk: 0, b: 0 } : null,
      h: (d.karalti || []).map(([x, y]) => ({ x, y, vx: 0, vy: 0, md: 0, t: 0 })), j: (d.suru || []).map(([x, y, r]) => ({ x, y, vx: 0, vy: 0, r, d: 0, k: 0, kf: 0 })),
      w: d.balina ? { x: d.balina.x, y: d.balina.y, vx: 0, vy: 0, a: d.balina.a * N / 360, u: 0, uy: 0, du: 0, cik: 0, im: 0, ar: 0 } : null,
      kn: null,
    }; s.kn = dondur(s); return s;
  }
  function clone(s) {
    return { ...s, l: { ...s.l }, b: { ...s.b }, m: s.m.map((q) => ({ ...q })), i: s.i.map((q) => ({ ...q, m: q.m.slice(), w: q.w.slice() })), c: s.c.slice(), kl: s.kl.slice(), zn: s.zn.map((q) => ({ ac: q.ac, w: q.w.slice(), l: q.l.slice() })), ck: s.ck && { ...s.ck }, sv: s.sv && { ...s.sv }, bm: s.bm.slice(), y: s.y && { ...s.y }, h: s.h.map((q) => ({ ...q })), j: s.j.map((q) => ({ ...q })), w: s.w && { ...s.w } }; // kn hiç değişmez, yalnız yenisi konur
  }
  const dondur = (s) => { const k = clone(s); k.kn = null; return k; };
  // üst üste yanlışlar sessizliği uzatır: denemeyle bulunmaz, sormak hep daha kısa
  const kilit = (s, b) => { const v = Math.min(60, b + 8 * s.yz) * 60; s.yz++; s.yi++; s.yn++; return v; };
  // ---- Karma: tohum durumda durur, iki tarayıcıda aynı akar
  const zar = (s) => { s.tz = (Math.imul(s.tz, 1103515245) + 12345) & 0x7fffffff; return kar(s.tz, 77); };
  const sec = (s, l, n) => { l = l.slice(); const o = []; while (o.length < n && l.length) o.push(l.splice(Math.floor(zar(s) * l.length), 1)[0]); return o; }, dizi = (n) => { const o = []; for (let i = 0; i < n; i++) o.push(i); return o; };
  function karistir(L, s, k) { // aranan düzen(ler) ve adayların işaretleri
    const D = L.isler[k], q = s.i[k]; q.a = 0; q.bo = 0; q.p = 0;
    if (D.t === 'yuva') { const e = q.m[0]; q.m = sec(s, dizi(D.yer.length).filter((n) => n !== e), 1); }
    else if (D.t === 'kafes') { q.m = sec(s, dizi(4), D.yer.length); const l = sec(s, q.m, s.j.length); s.j.forEach((j, n) => { j.k = l[n % l.length]; j.kf = 0; }); }
    else if (D.es === 'demir') { q.m = D.der.slice(); q.w = sec(s, q.m, D.sira || 1); }
    else if (D.es) { q.m = sec(s, dizi(HAVUZ[D.es]), D.yer.length); q.w = sec(s, q.m, D.sira || 1); }
  }
  function basla(L, s) { // ikisi de hazır: gecenin gizli düzenleri kurulur
    s.tz = 1 + (s.f * 48271 + L.def.bas[0] * 31 + L.def.bas[1]) % 99991; zar(s); L.isler.forEach((D, k) => karistir(L, s, k)); L.zincir.forEach((z) => { if (z.sir) s.zn[z.no].w = sec(s, z.hav, z.sir); });
    if (L.def.cark) s.ck = { f: zar(s) < 0.5 ? 1 : -1, y: 0, t: 0 }; if (s.ck) { s.ck.y = s.ck.f; s.ck.t = 60 * (10 + zar(s) * 12); }
    if (L.def.gel) { const n = L.def.gel[0]; const m = sec(s, dizi(n), 2); s.sv = { m: m[0], o: -1, n: m[1], t: 480, T: 480 }; let d = -1, l = []; L.bank.forEach((q, i) => { if (q.d !== d) { d = q.d; l = sec(s, dizi(n), n); } s.bm[i] = l.pop(); }); }
    s.kn = dondur(s);
  }
  const kayit = (s, ara) => { if (!s.bat) { s.nd = 0; if (!ara) { s.yz = Math.max(0, s.yz - 1); s.yi = 0; } s.kn = dondur(s); s.kn.i.forEach((q) => { if (!q.d && q.z) q.z = Math.max(q.z, 45 * 60); }); } }; // baştan başlayanın önünde en az kırk beş saniye olur
  // yanlıştan sonra eski ilerleme kayıtta da kalmaz
  const sil = (L, s, k) => { const q = s.i[k]; s.kn.i[k] = { ...q, m: q.m.slice(), w: q.w.slice() }; if (L.isler[k].t === 'kafes') s.kn.j = s.j.map((j) => ({ ...j })); };
  function geri(L, s) { const kl = s.i.map((q) => q.kl), kc = s.kl.slice(); // batınca son kayıt noktasına
    const k = clone(s.kn), l = s.l; for (const a of ['f', 't', 'hz', 'olum', 'kn', 'm', 'tz', 'yn', 'yz', 'yi', 'ok', 'ck', 'sv']) k[a] = s[a]; k.m = []; k.l = { ...l, y: Math.max(k.l.y, L.def.yag), c: 0, bk: 0 }; k.bat = 0; k.nd = 0; k.b.vx = k.b.vy = k.b.va = 0; k.b.su = 0; k.b.dk = 90;
    k.h.forEach((q, i) => { q.x = L.def.karalti[i][0]; q.y = L.def.karalti[i][1]; q.md = 0; q.t = 0; q.vx = q.vy = 0; }); k.j.forEach((q) => { const dx = q.x - k.b.x, dy = q.y - k.b.y, d = hyp(dx, dy) || 1, g = q.r + 190; q.d = 0; if (d < g) { q.x = clamp(k.b.x + (d > 1 ? dx / d : 1) * g, 60, W - 60); q.y = clamp(k.b.y + dy / d * g, 60, H - 60); q.vx = q.vy = 0; } }); // sürü kayığın üstünde beklemez, kayığa tutulan ışığa da hemen gelmez
    if (k.w) { k.w.u = 0; k.w.im = 300; } Object.assign(s, k); L.isler.forEach((D, n) => { if (!s.i[n].d && !s.i[n].a && (D.es || D.yer) && D.g >= s.g) karistir(L, s, n); s.i[n].kl = kl[n]; if (D.es) { const m = D.t === 'coz' ? s.y : s.b; s.i[n].gk = -1; D.aday.forEach((e, z) => { if (hyp(m.x - e[0], m.y - e[1]) < (D.r || 32)) s.i[n].gk = z; }); } }); s.kl = kc; L.zincir.forEach((z) => { const q = s.zn[z.no]; if (z.sir && !q.ac) { q.l = []; q.w = sec(s, z.hav, z.sir); } }); // uyuyan balina birkaç saniye ışığa aldırmaz
  }
  const batir = (s, nd) => { if (!s.bat) { s.bat = 110; s.nd = nd; s.olum++; } };

  // ---------- Adım ----------
  function carp(L, s, q, r) { // katıya giren gövdeyi iter, dik hızı döndürür
    const h = kati(L, s, q.x, q.y); if (h <= -r) return 0; const e = 5; let nx = kati(L, s, q.x - e, q.y) - kati(L, s, q.x + e, q.y), ny = kati(L, s, q.x, q.y - e) - kati(L, s, q.x, q.y + e); const l = hyp(nx, ny); if (l < 1e-6) { nx = 0; ny = 1; } else { nx /= l; ny /= l; }
    const it = Math.min(h + r, 2.5); q.x += nx * it; q.y += ny * it; const v = q.vx * nx + q.vy * ny; if (v < 0) { q.vx -= nx * v * 1.35; q.vy -= ny * v * 1.35; return -v; } return 0;
  }
  function zincirler(L, s, q, r) { let c = 0; for (const z of L.zincir) { if (zAcik(L, s, z)) continue; const [a, b, x, y] = z.u, ux = x - a, uy = y - b, l = hyp(ux, uy), t = clamp(((q.x - a) * ux + (q.y - b) * uy) / l / l, 0, 1), dx = q.x - a - ux * t, dy = q.y - b - uy * t, d = hyp(dx, dy); if (d < r + 3 && d > 0) { const nx = dx / d, ny = dy / d, v = q.vx * nx + q.vy * ny; q.x += nx * (r + 3 - d) * 0.5; q.y += ny * (r + 3 - d) * 0.5; if (v < 0) { q.vx -= nx * v * 1.2; q.vy -= ny * v * 1.2; c = Math.max(c, -v); } } } return c; }
  function banklar(L, s, b) { // mirası tutmayan bank kayığı oturtur, geri iter
    for (let n = 0; n < L.bank.length; n++) { if (bankAcik(s, n)) continue; const [a, c, x, y] = L.bank[n].u, ux = x - a, uy = y - c, l = hyp(ux, uy), t = clamp(((b.x - a) * ux + (b.y - c) * uy) / l / l, 0, 1), dx = b.x - a - ux * t, dy = b.y - c - uy * t, d = hyp(dx, dy); if (d < 20 && d > 0) { const nx = dx / d, ny = dy / d, v = b.vx * nx + b.vy * ny; b.x += nx * (20 - d) * 0.3; b.y += ny * (20 - d) * 0.3; if (v < 0) { b.vx -= nx * v * 1.4; b.vy -= ny * v * 1.4; if (v < -14 && !b.dk) { b.su += CEZA; b.dk = 90; s.nd = 8; s.yn++; } } } }
  }
  const zAcik = (L, s, z) => (z.is !== undefined ? s.i[z.is].bo >> z.gd & 1 : s.zn[z.no].ac || (!z.kal && !z.sir && z.c.every((i) => s.c[i] > 1)));
  const sinir = (q) => { const m = 22; if (q.x < m) q.vx += (m - q.x) * 0.3; if (q.x > W - m) q.vx -= (q.x - W + m) * 0.3; if (q.y < m) q.vy += (m - q.y) * 0.3; if (q.y > H - m) q.vy -= (q.y - H + m) * 0.3; };
  const isaret = (s) => { s.m = [{ x: s.b.x, y: s.b.y, a: yon(s.b.a), f: s.f }]; };

  function step(L, s, inp) {
    if (s.son) return; s.f++; for (const k of [0, 1]) if (inp[k] & 63 || (k === 0 && inp[0] & 64)) s.hz |= 1 << k;
    if (s.hz !== 3) return; // ikisi de defteri okuyup bir tuşa basana dek deniz bekler
    if (!s.tz) basla(L, s); s.t++; lamba(L, s, inp[0]); if (s.ck) { const k = s.ck; k.f = clamp(k.f + (k.y - k.f > 0 ? 1 : -1) / 360, -1, 1); if (--k.t <= 0) { k.y = -k.y; k.t = 60 * (L.def.cark[0] + zar(s) * L.def.cark[1]); } }
    if (s.sv && --s.sv.t <= 0) { const v = s.sv, q = L.def.gel; v.o = v.m; v.m = v.n; v.n = sec(s, dizi(q[0]).filter((n) => n !== v.m && n !== v.o), 1)[0]; v.t = v.T = Math.floor(60 * (q[1] + zar(s) * q[2])); }
    if (s.bat) { if (--s.bat === 0) geri(L, s); return; }
    const sis = sisler(L, s), hz = huzme(L, s), b = s.b;
    b.is = (hz && huzmede(L, sis, hz, b.x, b.y)) || cicekte(L, s, b.x, b.y) ? 1 : 0; const an = ayna(L, s), sh = sahte(L, s);
    kayik(L, s, inp[1]); if (s.y) mavna(L, s);
    // çiçekler ışıkla açılır, süreyle kapanır; yabancı ışık kapatır
    const om = (L.def.cicekSn || 14) * 60; for (let i = 0; i < s.c.length; i++) {
      const [x, y] = L.cicek[i], an2 = L.anli.indexOf(i) >= 0, v = (hz && (!(an2 || L.def.sirali) || hyp(hz.x + hz.dx * hz.U - x, hz.y + hz.dy * hz.U - y) < 64) && huzmede(L, an2 ? [] : sis, hz, x, y)) || (an && huzmede(L, sis, an, x, y));
      if (s.kl[i] > 0) { s.kl[i]--; s.c[i] = 0; continue; }
      if (s.c[i] > 1) { s.c[i] = v && !L.def.sirali ? om : s.c[i] - 1; if (s.c[i] <= 1) s.c[i] = 0; } else { s.c[i] = v ? s.c[i] + DT / 0.8 : Math.max(0, s.c[i] - DT * 0.5); if (s.c[i] >= 1) { if (an2 && !an_(L, s, i)) { s.c[i] = 0; s.kl[i] = kilit(s, L.def.anKl || 14); } else { s.c[i] = om; sirala(L, s, i); } } }
      if (sh && !an2 && huzmede(L, sis, sh, x, y)) s.c[i] = 0;
    }
    for (const z of L.zincir) { const q = s.zn[z.no]; if (z.kal && !q.ac && z.c.every((i) => s.c[i] > 1)) { q.ac = 1; kayit(s); } if (z.sir && q.l.length) q.l = q.l.filter((i) => s.c[i] > 1); }
    for (const q of s.h) karalti(L, s, q, sis, hz, an); if (s.j.length) kapan(s, hz); for (const q of s.j) suru(L, s, q, sis, hz); if (s.w) balina(L, s, sis, hz, an);
    if (!s.bat) isler(L, s, hz);
    if (b.su >= 3) batir(s, s.nd || 1);
  }

  // çiçeğin açılabileceği an. su: akıntı dönerken durulur; sis: yığın üstünde değilken; sahte: yabancı ışık az önce geçtiyse
  function an_(L, s, i) {
    const [x, y] = L.cicek[i], k = L.def.an; if (k === 'su') return Math.abs(cark(L, s)) < 0.34; if (k === 'sis') { const kap = (t) => sisler(L, { t }).some((q) => hyp(q[0] - x, q[1] - y) <= q[2]); return !kap(s.t) && kap(s.t - 240); }
    const q = L.def.sahte, sh = sahte(L, s); if (!sh) return true; let g = 0; for (let n = 1; n <= 10; n++) { const e = yon((q.o + (s.t / 60 - n * 0.32) / q.p) * N), dx = x - q.x, dy = y - q.y, dt = dx * C[e] + dy * S[e]; if (dt > 0 && Math.abs(dx * S[e] - dy * C[e]) < q.tn * dt + 20) g = 1; } return g === 1;
  }
  function sirala(L, s, i) { // sıra kilidi (kayık zincirin başındayken, ya da işin sırası gelince dinler): çiçekler istenen sırayla açılmadıysa hepsi kapanır, sıra değişir
    for (const z of L.zincir) { const q = s.zn[z.no]; if (!z.sir || q.ac || z.hav.indexOf(i) < 0 || (z.g !== undefined ? z.g !== s.g : hyp(s.b.x - (z.u[0] + z.u[2]) / 2, s.b.y - (z.u[1] + z.u[3]) / 2) > 170)) continue; q.l.push(i); const dg = q.l[q.l.length - 1] === q.w[q.l.length - 1]; if (dg && q.l.length < z.sir) return; if (dg) { q.ac = 1; q.l = []; s.ok++; kayit(s); } else { const v = kilit(s, 9), kal = L.def.sert || s.yi !== 1 ? [] : q.l.slice(0, -1); for (const e of z.hav) if (kal.indexOf(e) < 0) { s.c[e] = 0; s.kl[e] = v; } else s.c[e] = (L.def.cicekSn || 14) * 60 + v; q.l = kal; q.w = kal.concat(sec(s, z.hav.filter((e) => kal.indexOf(e) < 0), z.sir - kal.length)); } return; }
  }

  function lamba(L, s, u) {
    const l = s.l, D = L.def, bk = u & 16, bas = bk && !l.bk; l.bk = bk ? 1 : 0;
    if (D.kesik) { if (l.c > 0) { l.c--; if (!l.c) l.k = -D.kesik[1]; } else if (l.k < 0) l.k++; else if (bas) { l.c = D.kesik[0]; } } else l.k = bk ? 1 : 0;
    if (yanik(L, s)) l.y = Math.max(0, l.y - DT); else if (!D.kit && l.y < D.yag) l.y = Math.min(D.yag, l.y + DT * 1.1); // yağ saniyeyle ölçülür; kepenk kapalıyken hazne dolar
    const e2 = u & 32; if (e2 && !l.e && L.f.length > 1 && s.g >= (D.ikinci || 0)) l.h = 1 - l.h; l.e = e2 ? 1 : 0;
    let e = ((u >> 1) & 1) - (u & 1), r = ((u >> 2) & 1) - ((u >> 3) & 1); const f = L.f[l.h];
    if (u & 64) { const dx = ((u >> 7) & 511) * 4 - f[0], dy = ((u >> 16) & 255) * 4 - f[1], d = hyp(dx, dy); if (d > 12) { const i = yon(l.a), c = (C[i] * dy - S[i] * dx) / d, k = (C[i] * dx + S[i] * dy) / d; const w = k < 0 ? (c < 0 ? -1 : 1) : clamp(c * 7, -1, 1), dh = l.y > 0 ? d : Math.min(RMAX, d / KISIK); l.va += clamp(w * 0.8 - l.va, -0.06, 0.06); l.vR += clamp(clamp((dh - l.R) * 3.2, -620, 620) - l.vR, -45, 45); } else l.va *= 0.9; }
    else { if (e) l.va = clamp(l.va + e * (l.va * e < 0 ? 4 : 1.5) * DT, -0.8, 0.8); else l.va *= 0.86; if (r) l.vR = clamp(l.vR + r * (l.vR * r < 0 ? 2600 : 900) * DT, -560, 560); else l.vR *= 0.84; }
    l.a += l.va * RAD * DT; if (l.a < 0) l.a += N; if (l.a >= N) l.a -= N; l.R += l.vR * DT; if (l.R < RMIN || l.R > RMAX) { l.R = clamp(l.R, RMIN, RMAX); l.vR = 0; }
  }

  function kayik(L, s, u) {
    const b = s.b, e = ((u >> 1) & 1) - (u & 1), g = ((u >> 2) & 1) - ((u >> 3) & 1), yuk = s.y && s.y.b ? 0.8 : 1;
    b.va += (e * 1.9 - b.va) * 0.09; b.a += b.va * RAD * DT; if (b.a < 0) b.a += N; if (b.a >= N) b.a -= N; const i = yon(b.a), cx = C[i], cy = S[i], [ax, ay] = akis(L, b.x, b.y, s);
    let rx = b.vx - ax, ry = b.vy - ay, il = rx * cx + ry * cy, yn = -rx * cy + ry * cx; // suya göre hız: ileri ve yan
    il += (g > 0 ? 56 * yuk : g < 0 ? -40 : 0) * DT - il * 0.95 * DT; yn -= yn * 2.3 * DT; b.vx = ax + il * cx - yn * cy; b.vy = ay + il * cy + yn * cx; b.kr = g || e ? b.kr + (g ? g * 1.25 : 0.6) * DT : b.kr; if (Math.abs(b.kr) > 1000) b.kr = 0;
    sinir(b); banklar(L, s, b); b.x += b.vx * DT; b.y += b.vy * DT; if (b.dk) b.dk--; b.ne = u & 15 ? 0 : Math.min(120, b.ne + 1);
    const v = Math.max(carp(L, s, b, KB), zincirler(L, s, b, KB) * 0.6); if (v > 20 && !b.dk) { b.su += v > 44 ? 1.4 : 1; b.dk = 60; s.nd = 1; }
    if (b.ne > 30 && s.i.every((q) => !q.kl) && b.su > 0 && b.su < 3) b.su = Math.max(0, b.su - 0.16 * DT); // kürek çekmeyince suyu boşaltır
    if (b.du) b.du--; else if (u & 16) { isaret(s); b.du = DUDUK; if (s.w && hyp(s.w.x - b.x, s.w.y - b.y) < 330) s.w.du = 600; } // uyanık balina düdüğü yavrusu sanır
  }

  function mavna(L, s) { // yedekteki ağır mavna: halat gerilince çeker, durunca üstüne gelir
    const m = s.y, b = s.b, [ax, ay] = akis(L, m.x, m.y, s); m.vx += (ax - m.vx) * 0.32 * DT; m.vy += (ay - m.vy) * 0.32 * DT;
    if (m.b) { const dx = b.x - m.x, dy = b.y - m.y, d = hyp(dx, dy); if (d > 52) { const f = (d - 52) * 7, nx = dx / d, ny = dy / d, v = (b.vx - m.vx) * nx + (b.vy - m.vy) * ny, k = clamp(f + v * 1.6, 0, 160) * DT; m.vx += nx * k * 0.55; m.vy += ny * k * 0.55; b.vx -= nx * k * 0.8; b.vy -= ny * k * 0.8; } if (d < 24 && d > 0) { const nx = dx / d, ny = dy / d, v = (b.vx - m.vx) * nx + (b.vy - m.vy) * ny; b.x += nx * (24 - d) * 0.4; b.y += ny * (24 - d) * 0.4; if (v < 0) { b.vx -= nx * v; b.vy -= ny * v; if (v < -30 && !b.dk) { b.su += 0.6; b.dk = 60; s.nd = 1; } } } }
    else { m.vx *= 0.96; m.vy *= 0.96; }
    sinir(m); m.x += m.vx * DT; m.y += m.vy * DT; if (m.dk) m.dk--; const v = Math.max(carp(L, s, m, 13), zincirler(L, s, m, 13)); if (v > 15 && !m.dk) { m.su++; m.dk = 70; if (m.su >= 3) batir(s, 2); }
  }

  function karalti(L, s, q, sis, hz, an) { // karanlıkta kayığa yaklaşır, ışıktan kaçar. md: 0 izler, 1 kaçar, 2 dibe iner
    const b = s.b, dx = b.x - q.x, dy = b.y - q.y, d = hyp(dx, dy) || 1, isk = aydin(L, s, sis, hz, an, q.x, q.y); let hx, hy, v;
    if (isk && q.md !== 2) { q.md = 1; q.t = 110; } if (q.t > 0) q.t--; else q.md = 0;
    if (q.md) { v = q.md === 2 ? 70 : 105; hx = -dx / d; hy = -dy / d; if (hz) { const px = q.x - hz.x, py = q.y - hz.y, k = px * hz.dy - py * hz.dx < 0 ? -1 : 1; hx = hx * 0.4 + hz.dy * k * 0.9; hy = hy * 0.4 - hz.dx * k * 0.9; } }
    else { const uz = b.is ? 135 : 0; v = d > 420 ? 60 : L.def.karaltiHiz || 44; const n = d < uz ? -1 : 1; hx = dx / d * n; hy = dy / d * n; if (n > 0 && d > 30 && aydin(L, s, sis, hz, an, q.x + hx * 46, q.y + hy * 46)) { const k = s.h.indexOf(q) % 2 ? 1 : -1, tx = hx; hx = hx * 0.2 - hy * k; hy = hy * 0.2 + tx * k; } /* aydınlığın çevresinden dolanır */ if (b.is && d < uz + 40) { hx = hx * 0.3 - dy / d * 0.9; hy = hy * 0.3 + dx / d * 0.9; } }
    const l = hyp(hx, hy) || 1; q.vx += (hx / l * v - q.vx) * 0.05; q.vy += (hy / l * v - q.vy) * 0.05; q.x += q.vx * DT; q.y += q.vy * DT; q.x = clamp(q.x, 10, W - 10); q.y = clamp(q.y, 10, H - 10);
    const h = Math.max(bak(L.al, q.x, q.y), bak(L.yk, q.x, q.y)); if (h > -10) carp(L, s, q, 10);
    if (d < 20 && !b.is && !q.md && !s.bat) { b.su += 1.5; b.dk = 60; s.nd = 3; q.md = 2; q.t = 260; b.vx += q.vx * 0.8; b.vy += q.vy * 0.8; }
  }

  function kapan(s, hz) { // ışığın peşine takılan tek sürü vardır: uca en yakını yakalanır, ışık sönene ya da uzaklaşana dek o gelir
    if (!hz) { s.jt = -1; return; } const tx = hz.x + hz.dx * hz.U, ty = hz.y + hz.dy * hz.U, u = s.j.map((h) => (h.kf ? 1e9 : hyp(h.x - tx, h.y - ty))); if (s.jt >= 0 && u[s.jt] < 260) return; s.jt = -1; let en = 200; u.forEach((d, i) => { if (d < en) { en = d; s.jt = i; } });
  }
  function suru(L, s, q, sis, hz) { // ışığa gelen yakıcı denizanası sürüsü: hüzmenin ucuna doğru sürüklenir
    const b = s.b; if (q.kf) return; let hx = 0, hy = 0; if (hz && s.j[s.jt] === q) { const dx = hz.x + hz.dx * hz.U - q.x, dy = hz.y + hz.dy * hz.U - q.y, d = hyp(dx, dy); if (d > 6) { hx = dx / d * 32; hy = dy / d * 32; } }
    const [ax, ay] = akis(L, q.x, q.y, s); q.vx += (hx + ax * 0.5 - q.vx) * 0.03; q.vy += (hy + ay * 0.5 - q.vy) * 0.03; q.x += q.vx * DT; q.y += q.vy * DT; carp(L, s, q, q.r * 0.55);
    const d = hyp(b.x - q.x, b.y - q.y); if (d < q.r) { q.d++; b.vx *= 0.985; b.vy *= 0.985; if (q.d % 50 === 20) { b.su += 0.75; b.dk = 30; s.nd = 4; } } else q.d = 0;
  }

  function govde(w) { const i = yon(w.a), c = C[i], n = S[i]; return [[w.x + c * 34, w.y + n * 34, 26], [w.x, w.y, 30], [w.x - c * 36, w.y - n * 36, 20], [w.x - c * 66, w.y - n * 66, 10]]; }
  function balina(L, s, sis, hz, an) {
    const w = s.w, b = s.b, D = L.def.balina, G2 = govde(w); if (D.uyanik && s.g >= (D.grup || 0)) w.uy = 1; if (w.du > 0) w.du--;
    if (!w.uy) { // uyur: ışık ve çarpma uyandırır
      const q = D.gez; if (q) { const k = C[yon((s.t / 60 / q[2] + (q[3] || 0)) * N)]; w.x = D.x + q[0] * k; w.y = D.y + q[1] * k; }
      let isk = 0; for (const g of G2) if ((hz && huzmede(L, sis, hz, g[0], g[1])) || (an && huzmede(L, sis, an, g[0], g[1]))) isk = 1; if (w.im > 0) { w.im--; isk = 0; } w.u = isk ? w.u + DT * 0.85 : Math.max(0, w.u - DT * 0.1);
      for (const g of G2) { const dx = b.x - g[0], dy = b.y - g[1], d = hyp(dx, dy); if (d < g[2] + KB && d > 0) { b.x = g[0] + dx / d * (g[2] + KB); b.y = g[1] + dy / d * (g[2] + KB); const v = (b.vx * dx + b.vy * dy) / d; if (v < 0) { b.vx -= dx / d * v * 1.3; b.vy -= dy / d * v * 1.3; w.u += -v / 70; } } }
      if (w.u >= 1) { w.u = 1; batir(s, 5); }
    } else if (!w.cik) { // uyanık: ışığın ucunu izler, açık denize ulaşınca gider
      let hx = 0, hy = 0; if (hz && (!D.ses || w.du > 0)) { const dx = hz.x + hz.dx * hz.U - w.x, dy = hz.y + hz.dy * hz.U - w.y, d = hyp(dx, dy); if (d < 520 && d > 10) { hx = dx / d; hy = dy / d; } }
      w.vx += (hx * 40 - w.vx) * 0.02; w.vy += (hy * 40 - w.vy) * 0.02; w.x += w.vx * DT; w.y += w.vy * DT; carp(L, s, w, 34);
      const v = hyp(w.vx, w.vy); if (v > 4) { const i = yon(w.a), c = (C[i] * w.vy - S[i] * w.vx) / v, k = C[i] * w.vx + S[i] * w.vy; w.a += (k < 0 ? (c < 0 ? -1 : 1) : c) * 0.9 * RAD * DT; if (w.a < 0) w.a += N; if (w.a >= N) w.a -= N; }
      const q = D.cikis; if (D.ara && w.ar < D.ara.length && hyp(w.x - D.ara[w.ar][0], w.y - D.ara[w.ar][1]) < D.ara[w.ar][2]) { w.ar++; kayit(s); } if (q && hyp(w.x - q[0], w.y - q[1]) < q[2]) w.cik = s.t; for (const g of G2) if (!s.bat && hyp(b.x - g[0], b.y - g[1]) < g[2] + KB) batir(s, 5);
    } else { const q = D.cikis; w.x += q[3] * DT * 34; w.y += q[4] * DT * 34; }
  }

  // son biten işten beri ilk yanlışta doğru yapılmış adımlar durur, kalanların düzeni değişir; sonrakinde iş baştan başlar (sert gecelerde hep baştan)
  function karma(L, s, k) {
    const D = L.isler[k], q = s.i[k], a = q.a, bo = q.bo, m = q.m, w = q.w, j = s.j.map((e) => [e.k, e.kf]), dur = (e, n) => bo >> n & 1; karistir(L, s, k); if (L.def.sert || s.yi !== 1 || !a) return;
    q.a = a; q.bo = bo; if (D.t === 'yuva') return; const bit = m.filter(dur);
    if (D.es !== 'demir') { const y = sec(s, dizi(D.t === 'kafes' ? 4 : HAVUZ[D.es]).filter((e) => bit.indexOf(e) < 0), m.length - bit.length); q.m = m.map((e, n) => (dur(e, n) ? e : y.pop())); }
    const kal = q.m.filter((e, n) => !dur(e, n)); if (D.t === 'kafes') { const l = sec(s, kal, s.j.length); s.j.forEach((e, n) => { if (j[n][1]) { e.k = j[n][0]; e.kf = 1; } else e.k = l.pop(); }); } else q.w = w.slice(0, a).concat(sec(s, kal, (D.sira || 1) - a));
  }
  function ceza(L, s, k) { // yanlış işaret: su, sessizlik, yeni düzen. gk: buradan uzaklaşılmadan iş yeniden başlamaz, kilit bitince ip kendiliğinden çekilmez
    const D = L.isler[k], q = s.i[k], b = s.b; const v = kilit(s, KILIT); s.nd = 7; b.dk = 60; if (D.es === 'demir') { s.y.su += 1.2; b.su += 0.5; if (s.y.su >= 3) batir(s, 2); } else b.su += D.es === 'varil' ? 1.1 : CEZA; if (D.es === 'varil') s.l.y = Math.max(0, s.l.y - 7); if (D.es === 'gedik') { b.vx = -b.vx; b.vy = -b.vy; } karma(L, s, k); q.kl = v; q.gk = q.n; sil(L, s, k);
  }
  function yuva(L, s, q, D, hz) { // karaltının ini: çarpıntısı kayıkçıya duyulur, doğru ine ışık tutulursa kaçar
    let n = -1; if (hz) D.yer.forEach(([x, y], e) => { if (hyp(hz.x + hz.dx * hz.U - x, hz.y + hz.dy * hz.U - y) < 46 && huzmede(L, [], hz, x, y)) n = e; });
    if (n !== q.n) { q.n = n; q.p = 0; } if (n < 0 || q.kl > 0) return; q.p += DT / 0.9; if (q.p < 1) return; q.p = -2; if (n === q.m[0]) { q.a++; s.ok++; if (q.a >= D.sira) return; const a = q.a; karistir(L, s, s.i.indexOf(q)); q.a = a; q.n = n; q.kl = 60; kayit(s, 1); } else { s.b.su += 1.2; s.b.dk = 60; s.nd = 3; const v = kilit(s, 5); karma(L, s, s.i.indexOf(q)); q.n = n; q.kl = v; sil(L, s, s.i.indexOf(q)); }
  }
  function kafes(L, s, q, D) { // sürü, vuruşunu tutan kafese ışıkla çekilir
    if (q.kl > 0) return; for (const j of s.j) { if (j.kf) continue; D.yer.forEach(([x, y], e) => { if (j.kf || hyp(j.x - x, j.y - y) > 30) return; if (q.m[e] === j.k && !(q.bo >> e & 1)) { j.kf = 1; j.x = x; j.y = y; j.vx = j.vy = 0; q.bo |= 1 << e; q.a++; s.ok++; if (q.a < D.sira) kayit(s, 1); } else { q.kl = kilit(s, 6); s.b.su += 1.2; s.b.dk = 60; s.nd = 4; karma(L, s, s.i.indexOf(q)); s.j.forEach((h, n) => { if (h.kf) return; h.x = L.def.suru[n][0]; h.y = L.def.suru[n][1]; h.vx = h.vy = 0; }); sil(L, s, s.i.indexOf(q)); } }); }
  }

  // işler: o anki gruptakiler açık; ışıkta, yavaşken, yakınında biraz durmak gerekir
  function isler(L, s, hz) {
    const b = s.b, [ax, ay] = akis(L, b.x, b.y, s), v = hyp(b.vx - ax, b.vy - ay); let yeni = 0;
    for (let k = 0; k < s.i.length; k++) {
      const q = s.i[k], D = L.isler[k]; if ((D.g || 0) !== s.g || q.d) continue; if (q.kl > 0) q.kl--;
      if (D.gez) { const c = yon((s.t / 60 / D.gez[2] + (D.gez[3] || 0)) * N); q.x = D.x + D.gez[0] * C[c]; q.y = D.y + D.gez[1] * S[c]; }
      if (q.z > 0 && --q.z === 0) { batir(s, 6); return; }
      if (D.t === 'balina') { if (s.w.cik) { q.d = 1; yeni = 1; } continue; }
      if (D.t === 'yuva') { yuva(L, s, q, D, hz); if (q.a >= D.sira) { q.d = 1; yeni = 1; } continue; }
      if (D.t === 'kafes') { kafes(L, s, q, D); if (q.a >= D.sira) { q.d = 1; yeni = 1; } continue; }
      const m = D.t === 'coz' ? s.y : b, r = D.r || 32; let y;
      if (D.es) { const e0 = q.n; q.n = -1; D.aday.forEach((e, n) => { if (!(q.bo >> n & 1) && hyp(m.x - e[0], m.y - e[1]) < r) q.n = n; }); if (q.n !== e0) q.p = 0; if (q.gk !== q.n) q.gk = -1; y = q.n >= 0 && q.gk < 0 && !(q.kl > 0); if (y && D.es === 'varil') q.p = 1; } else y = hyp(m.x - q.x, m.y - q.y) < r;
      if (y && b.is && v < (D.es ? 26 : 34)) q.p += DT / (D.sn || PAR); else if (D.es !== 'varil') q.p = Math.max(0, q.p - DT * (L.def.kesik ? 0.08 : 0.4));
      if (q.p < 1) continue;
      if (D.es) { q.p = 0; if (q.m[q.n] !== q.w[q.a]) { ceza(L, s, k); continue; } q.bo |= 1 << q.n; q.a++; s.ok++; if (D.es === 'varil') s.l.y = Math.min(L.def.yagEn || 60, s.l.y + (L.def.varilYag || 13)); if (q.a < q.w.length) { kayit(s, 1); continue; } }
      q.p = 1; q.d = 1; yeni = 1; if (D.t === 'bagla') s.y.b = 1; if (D.t === 'coz' && !D.tut) s.y.b = 0;
    }
    if (yeni) {
      if (s.i.every((q, k) => q.d || (L.isler[k].g || 0) !== s.g)) s.g++; const l = s.l; if (!L.def.kit) l.y = Math.max(l.y, L.def.yag); b.su = Math.max(0, b.su - 1); if (s.y) s.y.su = Math.max(0, s.y.su - 1);
      if (s.g >= L.grup) s.son = 1; kayit(s);
    }
  }
  // kayıkçının duyabileceği sesler: { tur, x, y, r: duyulduğu uzaklık, on: şu an çalıyor }
  // vuruş: düzendeki kaçıncı vuruş şu an duyuluyor (yoksa 0). 22 adımda bir vuruş, öbekler arası 30 adım daha
  const vurus = (l, u) => { let a = 0, n = 0; for (const g of l) { for (let k = 0; k < g; k++) { n++; if (u >= a && u < a + 11) return n; a += 22; } a += 30; } return 0; };
  function sesler(L, s) {
    const o = [], t = s.t; L.isler.forEach((D, i) => { const q = s.i[i]; if (q.d || (D.g || 0) !== s.g || q.kl > 0) return;
      if (D.es === 'cal' || D.es === 'varil') { const n = D.aday.length, P = 170; D.aday.forEach((e, k) => { if (q.bo >> k & 1) return; const v = vurus((D.es === 'cal' ? DUZEN : DUZ)[q.m[k]] || [1], t % (n * P) - k * P); o.push({ i: 100 + i * 10 + k, tur: D.es === 'cal' ? 'can' : 'varil', x: e[0], y: e[1], r: CAN_R, on: v > 0, k: q.m[k], v }); }); }
      else if (D.t === 'yuva') { const e = D.yer[q.m[0]] || D.yer[0], u = t % 80; o.push({ i: 45, tur: 'yuva', x: e[0], y: e[1], r: 1700, on: u < 9 || (u > 16 && u < 25), k: u < 12 ? 0 : 1 }); }
      else if (D.ses) { const e = (t + i * 67) % 300, n = Math.floor(e / 26); o.push({ i, tur: 'duduk', x: q.x, y: q.y, r: 1000, on: n < D.ses && e % 26 < 15, k: D.ses }); } });
    if (s.w && !s.w.cik) o.push({ i: 40, tur: 'soluk', x: s.w.x, y: s.w.y, r: 560, on: t % 330 < 90, k: 0 });
    s.h.forEach((q, i) => { const e = (t + i * 31) % 66; o.push({ i: 50 + i, tur: 'karalti', x: q.x, y: q.y, r: 360, on: e < 10 || (e > 17 && e < 25), k: e < 14 ? 0 : 1 }); });
    if (L.isler.some((D, k) => D.t === 'kafes' && D.g === s.g && !s.i[k].d)) s.j.forEach((q, i) => { if (q.kf) return; const P = 150, v = vurus(DUZ[q.k], t % (s.j.length * P) - i * P); o.push({ i: 70 + i, tur: 'suru', x: q.x, y: q.y, r: 900, on: v > 0, k: q.k, v }); });
    if (L.def.ayna) L.cicek.forEach((q, i) => { if (!(s.c[i] > 1)) o.push({ i: 60 + i, tur: 'cin', x: q[0], y: q[1], r: 340, on: (t + i * 41) % 140 < 12, k: 0 }); }); // kapalı çiçeğin çanağı tıngırdar, yalnız ayna gecesinde
    return o;
  }

  // ---------- Rolün gördüğü ----------
  // hüzmenin yelpazesi: her ışın yüksek kayada ya da siste biter. sk: ışını sis kestiyse 1
  function yelpaze(L, sis, q, n, pay) {
    const o = [], sk = []; for (let i = 0; i <= n; i++) {
      const t = (i / n * 2 - 1) * q.tn, l = Math.sqrt(1 + t * t), dx = (q.dx - q.dy * t) / l, dy = (q.dy + q.dx * t) / l, m = sis.length ? sisYol(sis, q.x, q.y, dx, dy, 34) : 1e9, R = Math.min(q.R, m); let d = isin(L, [], q.x, q.y, dx, dy, R, 34), k = m < q.R ? 1 : 0;
      if (d < R) { let a = d - 10, b = d; for (let e = 0; e < 4; e++) { const c = (a + b) / 2; if (bak(L.yk, q.x + dx * c, q.y + dy * c) > 0) b = c; else a = c; } d = Math.min(R, b + pay); k = 0; } o.push(q.x + dx * d, q.y + dy * d); sk.push(k);
    } q.sk = sis.length ? sk : null; return o;
  }
  const EKX = 250, EKY = 150; // kayıkçının ekranına sığan yarım genişlik, yarım yükseklik
  function gor(L, s, rol, sade) {
    const sis = sisler(L, s), hz = huzme(L, s), an = ayna(L, s), b = s.b, G = (x, y) => aydin(L, s, sis, hz, an, x, y), acik = (i) => s.c[i] > 1, uz = (q) => hyp(q.x - b.x, q.y - b.y);
    const o = { rol, f: s.f, t: s.t, hz: s.hz, g: s.g, bat: s.bat, nd: s.nd, son: s.son, olum: s.olum, z: L.zincir.map((z) => (zAcik(L, s, z) ? 1 : 0)), zl: L.zincir.map((z) => s.zn[z.no].l.length), yn: s.yn, ok: s.ok, aydin: G, q: hz, an, guc: s.l.y > 0 ? 1 : 0 };
    if (!sade) { if (hz) hz.ray = yelpaze(L, sis, hz, 72, 12); if (an) an.ray = yelpaze(L, sis, an, 24, 12); }
    if (!rol) { // fenerci: kendi lambası, haritası ve ışığın değdiği şeyler
      Object.assign(o, { l: { ...s.l }, sv: s.sv ? { ...s.sv } : null, zw: L.zincir.map((z) => (z.sir && !z.bil && !s.zn[z.no].ac ? s.zn[z.no].w.slice() : null)), c: s.c.slice(), kl: s.kl.slice(), b: G(b.x, b.y) && !s.bat ? { x: b.x, y: b.y, a: b.a, kr: b.kr } : null,
        m: s.m.filter((m) => s.f - m.f < IZ).map((m) => ({ x: m.x, y: m.y, a: m.a, yas: s.f - m.f })),
        i: s.i.map((q, k) => { const D = L.isler[k], ka = G(b.x, b.y) && !s.bat, r = { d: q.d, p: ka ? q.p : 0, z: q.z, bo: q.bo, n: ka || D.t === 'yuva' ? q.n : -1, x: 0, y: 0, var: 0, a: q.a, kl: q.kl, w: D.es && D.es !== 'demir' && (D.es !== 'sekil' || !D.lev || G(D.lev[0], D.lev[1])) ? q.w.slice() : null, m: D.es === 'demir' || D.t === 'kafes' ? q.m.slice() : null }; if (D.t === 'yuva') r.p = q.p; if (D.es === 'varil' && (D.g || 0) === s.g) r.l = D.aday.filter((e, n) => !(q.bo >> n & 1) && G(e[0], e[1])); if (D.t === 'can' && (q.d || (uz(q) < 170 && G(q.x, q.y)))) { r.x = q.x; r.y = q.y; r.var = 1; } return r; }), // dalgadaki baş kuleden seçilmez, ancak kayık yanındayken belli olur
        h: s.h.filter((q) => G(q.x, q.y)).map((q) => ({ ...q })), j: s.j.map(({ k, ...q }, i) => ({ ...q, i })).filter((q) => q.kf || G(q.x, q.y) || G(q.x + q.r * 0.6, q.y) || G(q.x - q.r * 0.6, q.y)),
        w: s.w && !s.bat && govde(s.w).some((q) => G(q[0], q[1])) ? { x: s.w.x, y: s.w.y, a: s.w.a, uy: s.w.uy, cik: s.w.cik } : null, y: s.y && (G(s.y.x, s.y.y) || (!s.y.b && !s.g)) ? { x: s.y.x, y: s.y.y, b: s.y.b, su: s.y.su } : null, bagli: s.y ? s.y.b : 0 });
      o.kat = (x, y) => (G(x, y) ? kati(L, s, x, y) : null); return o; // ışığın altında gerçek kıyı
    }
    const ek = (x, y) => Math.abs(x - b.x) < EKX && Math.abs(y - b.y) < EKY; // kayıkçı: ekranına giren ve ya ışıkta ya çok yakında olan
    const sh = sahte(L, s); if (sh && !sade) sh.ray = yelpaze(L, [], sh, 40, 12);
    Object.assign(o, { b: { ...b }, h0: s.l.h, sh, sis: sis.filter((q) => ek(clamp(b.x, q[0] - q[2] * 1.4, q[0] + q[2] * 1.4), clamp(b.y, q[1] - q[2] * 1.4, q[1] + q[2] * 1.4))), akis: akis(L, b.x, b.y, s), ck: s.ck ? { f: s.ck.f } : null, bm: L.bank.map(({ u }, n) => { const x = (u[0] + u[2]) / 2, y = (u[1] + u[3]) / 2; return s.bm.length && (hyp(x - b.x, y - b.y) < 70 || (ek(x, y) && G(x, y))) ? s.bm[n] : -1; }), zw: L.zincir.map((z) => { const q = s.zn[z.no], x = (z.u[0] + z.u[2]) / 2, y = (z.u[1] + z.u[3]) / 2; return z.sir && z.bil && !q.ac && hyp(x - b.x, y - b.y) < 130 ? q.w.slice() : null; }), kl: s.kl.map((v, i) => { const q = L.cicek[i]; return ek(q[0], q[1]) && (G(q[0], q[1]) || hyp(q[0] - b.x, q[1] - b.y) < 150) ? v : 0; }),
      c: s.c.map((v, i) => { const q = L.cicek[i]; return ek(q[0], q[1]) && (v > 0 || G(q[0], q[1]) || hyp(q[0] - b.x, q[1] - b.y) < (L.anli.length ? 150 : 46)) ? v : -1; }), m: s.m.map((m) => ({ ...m, yas: s.f - m.f })),
      i: s.i.map((q, k) => { const D = L.isler[k], ak = (D.g || 0) === s.g, gz = (e, n) => !(D.aday && ((q.bo >> n) & 1)) && ek(e[0], e[1]) && (G(e[0], e[1]) || ((D.es === 'gedik' || D.es === 'sekil' || D.es === 'varil') && hyp(e[0] - b.x, e[1] - b.y) < 70)), l = D.t === 'balina' || D.t === 'yuva' || D.t === 'kafes' ? [] : (D.aday || [[q.x, q.y]]).filter(gz); return { a: q.a, kl: q.kl, w: D.es === 'demir' && ak ? q.w.slice() : null, mk: (D.es === 'gedik' || D.es === 'sekil') && ak ? D.aday.map((e, n) => (gz(e, n) ? q.m[n] : -1)).filter((e) => e >= 0) : null, sr: D.es, d: q.d, ak, l: q.d && D.t !== 'var' && D.t !== 'coz' ? [] : l, p: ak && !q.d ? q.p : 0, cik: ak && !q.d && q.gk >= 0 && !(q.kl > 0) ? 1 : 0, yan: ak && !q.d && q.gk < 0 && (D.aday ? q.n >= 0 && !(q.kl > 0) : D.t === 'coz' ? s.y && hyp(s.y.x - q.x, s.y.y - q.y) < (D.r || 32) : D.t !== 'balina' && D.t !== 'yuva' && D.t !== 'kafes' && uz(q) < (D.r || 32)) ? 1 : 0, bo: q.bo }; }),
      h: s.h.filter((q) => uz(q) < 185).map((q) => ({ ...q, uz: uz(q) })), j: s.j.map((q, i) => ({ ...q, i })).filter((q) => ek(clamp(b.x, q.x - q.r, q.x + q.r), clamp(b.y, q.y - q.r, q.y + q.r))),
      w: null, u: s.w ? s.w.u : 0, dinler: s.w ? s.w.du : 0, y: s.y && (s.y.b || uz(s.y) < 110 || (ek(s.y.x, s.y.y) && G(s.y.x, s.y.y))) ? { ...s.y, is: G(s.y.x, s.y.y) } : null,
      ses: sesler(L, s).map((q) => { const dx = q.x - b.x, dy = q.y - b.y, d = hyp(dx, dy) || 1; return d < q.r ? { i: q.i, tur: q.tur, k: q.k, on: q.on, v: q.v || 0, dx: dx / d, dy: dy / d, yakin: 1 - d / q.r, uz: d } : null; }).filter(Boolean) });
    if (s.w && !s.w.cik) { const w = s.w, d = uz(w), is = govde(w).some((q) => ek(q[0], q[1]) && G(q[0], q[1])); if (d < 150 || is) o.w = { x: w.x, y: w.y, a: w.a, is: is ? 1 : 0, uz: d }; }
    o.kat = (x, y) => { const d = hyp(x - b.x, y - b.y); if (d > 50 && !(ek(x, y) && G(x, y))) return null; let h = kati(L, s, x, y); L.zincir.forEach((z, n) => { if (o.z[n]) return; const [a, c, e, f] = z.u; h = Math.max(h, 4 - parca(x, y, a, c, e, f)); }); return h; }; return o; // elli adımlık köpük ve ışığın altı
  }
  const api = { W, H, N, C, S, G, GW, GH, RMIN, RMAX, KB, CICEK_R, build, init, clone, step, bak, kati, akis, bankAcik, DUZEN, DUZ, an: an_, sisler, isin, huzme, huzmede, ayna, sahte, aydin, cicekte, yanik, zAcik, sesler, gor, zemin, yelpaze, cark, parca, DUDUK, IZ, govde, yon, hyp, clamp, kar, gur };
  root.FenerSim = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
