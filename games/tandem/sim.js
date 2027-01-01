// Tandem: saf ve belirlenimci kurallar. Trigonometri yerine kısa çok terimliler (açılar 1,1 radyanı geçmez); rastgelelik yok.
// Yer yol koordinatında tutulur: u yol boyu (m), d ortadan sağa (m), th yola göre yön (sağa artı), fi yatma (sağa artı).
// Oyuncu 0 = öndeki: 1 sola, 2 sağa yat, 4 ayağa kalk, 8 gidon sola, 16 gidon sağa, 32 ön fren, 64 zil.
// Oyuncu 1 = arkadaki: 1 sola, 2 sağa yat, 4 ayağa kalk, 8 vites küçült, 16 vites büyüt, 32 arka fren, 64 pedala bas, 128 el işi (yükü tut, zinciri tak, mektubu ver, ekmek at).
// Rolün ekranında ne görünebilir: yalnız gor(L, s, rol). Çizim ve botlar başka yerden bilgi almaz.
(function (root) {
  const DT = 1 / 60, G = 9.8, TEK = 0.95, ADIM = 0.5; // TEK: tekerin ortaya uzaklığı
  const sn = (x) => { const q = x * x; return x * (1 - q / 6 + q * q / 120); }, cs = (x) => { const q = x * x; return 1 - q / 2 + q * q / 24; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), yak = (v, h, r) => (v < h ? Math.min(h, v + r * DT) : Math.max(h, v - r * DT)), abs = Math.abs, sm = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const kar = (x, y) => { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const pur = (u, k) => { const i = Math.floor(u), f = u - i, a = kar(i, k), b = kar(i + 1, k); return a + (b - a) * f * f * (3 - 2 * f) - 0.5; };
  // mu tutuş, ru pürüz, dr sürtünme
  const ZEMIN = { asfalt: { mu: 0.9, ru: 0.1, dr: 0 }, parke: { mu: 0.75, ru: 0.5, dr: 0.04 }, cakil: { mu: 0.5, ru: 1, dr: 0.16 }, toprak: { mu: 0.62, ru: 0.5, dr: 0.1 }, tahta: { mu: 0.62, ru: 0.32, dr: 0.05 }, su: { mu: 0.55, ru: 0.6, dr: 0.42 }, cim: { mu: 0.5, ru: 1.4, dr: 0.8 } }, ZAD = Object.keys(ZEMIN);
  const VITES = [0, 1.8, 2.4, 3.3, 4.4, 5.6, 6.9], TORK = 6.6, FM = 0.3, KMAX = 0.36, GOV = 1.15, SON = 2.4; const devir = (c) => 1 - sm((c - 58) / 38), direnc = (v) => (v < 2.8 ? 1.2 * (2.8 - v) / 2 : -0.6 * Math.min(1, (v - 2.8) / 1.5)); // VITES: bir pedal turunda gidilen yol (m), GOV: bir gövdenin devirme gücü, SON: sönüm, devir: bacak ancak bu hızda güç verir, direnc: ağırken devrilme kendi büyür, 2,8 m/s üstünde hafifçe toparlar
  const KALK = 0.17, ISARET = ['horoz', 'balık', 'çan', 'anahtar', 'makas', 'yaprak', 'ay', 'kayık'], BENZER = 8, CIT = 27; /* CIT: sapakta çit ile ceza aynı noktada (m) */ // 8-15: ikişer ikişer benzeyen, adı yazılmayan damgalar
  const NEDEN = { yan: 'Devrildik: ters yana yatan olmadı', esti: 'Rüzgâr yıktı, iki gövde birden yetişmedi', sallandi: 'Köprünün savruluşuna karşı yatılmadı', savrul: 'Viraj dışına savrulduk, içe yatılmadı', yukyan: 'Yük bir yana kaydı, bisikleti çekti', yavas: 'Ağır giderken denge kaçtı', yel: 'Geçen aracın rüzgârı itti', akinti: 'Akıntı yana itti, karşı yatılmadı', yol: 'Yoldan çıktık', takla: 'Ön fren tek başına sıkıldı, arka teker havalandı', kay: 'Ön teker kaydı', cukur: 'Ön teker çukura düştü', kasis: 'Tümseğe oturarak girildi', kasis2: 'Arka teker tümseğe vurdu', ray: 'Teker raya sıkıştı', insan: 'Birine çarptık', varil: 'Fıçı tekere girdi', dalsiz: 'Burası çıkmaz', kapi: 'Yanlış kapı', gec: 'Kapı geride kaldı', kamyon: 'Kamyon sıkıştırdı', tramvay: 'Tramvay çarptı', kopek: 'Köpek paçayı kaptı', tren: 'Tren geçiyordu', suru: 'Sürünün içine girdik', surut: 'Sürü üstümüze geldi: yanlış yanda bekledik', derin: 'Burası derinmiş' };
  const BILGI = { dalsiz: 1, kapi: 1, gec: 1, kamyon: 1, tramvay: 1, kopek: 1, tren: 1, suru: 1, surut: 1, derin: 1 }; // bunlarda gizli düzen yeniden karılır

  // ---------- Yol ----------
  // def.yol: [{ b: uzunluk, r: yarıçap (artı sağ, 0 düz), e: eğim, w: genişlik, z: zemin, is: [{ t, x: parça başından uzaklık, ... }] }]
  function build(def) {
    let T = 0; const P = def.yol.map((p) => { const q = { r: 0, e: 0, w: 4.4, z: 'parke', ...p, u0: T }; T += p.b; q.u1 = T; return q; }), n = Math.ceil(T / ADIM) + 1, ham = [new Float64Array(n), new Float64Array(n), new Float64Array(n)], zm = new Uint8Array(n), ex = new Float64Array(n);
    let k = 0; for (let i = 0; i < n; i++) { while (k < P.length - 1 && i * ADIM >= P[k].u1) k++; const p = P[k]; ham[0][i] = p.r ? 1 / p.r : 0; ham[1][i] = p.e; ham[2][i] = p.w; zm[i] = ZAD.indexOf(p.z); ex[i] = p.kopru ? 0.22 : 0.9; }
    const duz = (a, m) => { const o = new Float64Array(n); for (let i = 0; i < n; i++) { let t = 0, c = 0; for (let j = -m; j <= m; j++) { t += a[clamp(i + j, 0, n - 1)]; c++; } o[i] = t / c; } return o; };
    const L = { def, T, n, P, kap: duz(ham[0], 8), eg: duz(ham[1], 10), w: duz(ham[2], 5), zm, ex, X: new Float64Array(n), Y: new Float64Array(n), Z: new Float64Array(n), HX: new Float64Array(n), HY: new Float64Array(n), islak: def.islak ? 0.76 : 1, gorus: def.gorus || 26, geri: 24 };
    { let hx = 0, hy = 1, x = 0, y = 0, z = 0; for (let i = 0; i < n; i++) { L.X[i] = x; L.Y[i] = y; L.Z[i] = z; L.HX[i] = hx; L.HY[i] = hy; const a = L.kap[i] * ADIM, c = cs(a), s = sn(a), nx = hx * c + hy * s, ny = hy * c - hx * s, l = Math.sqrt(nx * nx + ny * ny); hx = nx / l; hy = ny / l; x += hx * ADIM; y += hy * ADIM; z += L.eg[i] * ADIM; } }
    const is = []; for (const p of P) for (const q of p.is || []) is.push({ ...q, u: p.u0 + q.x }); is.sort((a, b) => a.u - b.u); const sec = (...t) => is.filter((q) => t.includes(q.t));
    L.kayit = [2].concat(sec('kayit').map((q) => q.u)); L.sapak = sec('sapak').map((q, i) => ({ n: 3, K: 7, kural: 'isaret', w: 3, ...q, i, u1: q.u + 54 }));
    L.sokak = sec('sokak').map((q, i) => { const o = { m: 5, ara: 6.6, hedef: 1, kural: ['isaret'], ...q, i }; o.son = o.u + 6 + (o.m - 1) * o.ara + 4.5; o.ku = Array.from({ length: o.m }, (_, j) => o.u + 6 + j * o.ara); return o; });
    L.tum = sec('kasis', 'cukur'); L.yaprak = sec('yaprak'); L.ruzgar = sec('ruzgar').map((q, i) => ({ g: 1.4, ...q, i, u1: q.u + q.b })); L.tren = sec('tren').map((q, i) => ({ ...q, i })); L.direk = sec('direk').map((q, i) => ({ ...q, i })); L.ray = sec('ray').map((q, i) => ({ ...q, i, u1: q.u + q.b }));
    L.insan = sec('insan').map((q, i) => ({ T: 5, o: 0, a: 1.7, ...q, i })); L.dogan = sec('kopek', 'kamyon', 'tramvay', 'koyun', 'varil').map((q, i) => ({ ...q, i })); L.sal = P.filter((p) => p.sal); L.dekor = sec('dekor'); L.is = is; L.bit = L.sokak.length ? L.sokak[L.sokak.length - 1].son : T - 14;
    // uzun aralara kayıt taşı eklenir: iki taş arası 66 metreyi geçerse, ortaya en yakın güvenli yere
    const dolu = (u) => L.sapak.some((q) => u > q.u - 6 && u < q.u1 + 1) || L.sokak.some((q) => u > q.u - 12 && u < q.son + 1) || L.ruzgar.some((q) => u > q.u - 9 && u < q.u1) || L.sal.some((q) => u > q.u0 - 9 && u < q.u1) || L.tren.some((q) => u > q.u - 9 && u < q.u + 4) || L.tum.some((q) => u > q.u - 10 && u < q.u + 3) || L.yaprak.some((q) => u > q.u - 10 && u < q.u + q.b + 1) || L.dogan.some((q) => u > q.u - 1 && u < q.u + 24) || L.direk.some((q) => u > q.u - 7 && u < q.u + 1) || L.insan.some((q) => u > q.u - 7 && u < q.u + 3);
    const son = L.sokak.length ? L.sokak[L.sokak.length - 1].u : T; for (let i = 0; i < L.kayit.length; i++) { const a = L.kayit[i], b = i + 1 < L.kayit.length ? L.kayit[i + 1] : son; if (b - a < 66) continue; let en = -1; for (let u = Math.floor(a) + 22; u < b - 20; u++) if (!dolu(u) && (en < 0 || abs(u - (a + b) / 2) < abs(en - (a + b) / 2))) en = u; if (en > 0) { L.kayit.splice(i + 1, 0, en); i--; } }
    L.onb = { tz: -1, c: null }; return L;
  }
  const ix = (L, u) => clamp(Math.floor(u / ADIM), 0, L.n - 1);
  const al = (L, a, u) => { const x = clamp(u / ADIM, 0, L.n - 1.001), i = Math.floor(x); return a[i] + (a[i + 1] - a[i]) * (x - i); };
  const dal = (q, k, u) => (k - (q.n - 1) / 2) * q.K * sm((u - q.u) / 18) * sm((q.u1 - u) / 18);
  const sapakta = (L, u) => { for (const q of L.sapak) if (u > q.u && u < q.u1) return q; return null; };
  // [yolun kenarından dışarı taşma, dal, dalın ortası, genişlik]
  function serit(L, u, d) { const q = sapakta(L, u), w = al(L, L.w, u); if (!q) return [abs(d) - w / 2, 0, 0, w]; let en = null; const a = sm((u - q.u) / 14) * sm((q.u1 - u) / 14), g = w + (q.w - w) * a; for (let k = 0; k < q.n; k++) { const o = dal(q, k, u), x = abs(d - o) - g / 2; if (!en || x < en[0]) en = [x, k, o, g]; } return en; }
  const zemin = (L, u, d) => { if (serit(L, u, d)[0] > 0) return ZEMIN.cim; return ZEMIN[ZAD[L.zm[ix(L, u)]]]; };
  const yaprakta = (L, u, d) => { for (const q of L.yaprak) if (u > q.u && u < q.u + q.b && d > q.d - q.g / 2 && d < q.d + q.g / 2) return 1; return 0; };
  // dünya noktası: view için
  function nokta(L, u, d) { const x = clamp(u / ADIM, 0, L.n - 1.001), i = Math.floor(x), f = x - i, hx = L.HX[i] + (L.HX[i + 1] - L.HX[i]) * f, hy = L.HY[i] + (L.HY[i + 1] - L.HY[i]) * f, e = u - clamp(u, 0, (L.n - 1.001) * ADIM); return [L.X[i] + (L.X[i + 1] - L.X[i]) * f + hy * d + hx * e, L.Y[i] + (L.Y[i + 1] - L.Y[i]) * f - hx * d + hy * e, L.Z[i] + (L.Z[i + 1] - L.Z[i]) * f, hx, hy]; }

  // ---------- Gizli düzen: s.tz tohumundan. Tabelalar, kapılar, adresler, yanlar, tren saatleri ----------
  // Kapı k: çift sayılar solda, tek sayılar sağda; k >> 1 sokaktaki sırası
  function uyan(K, D) { // kurala uyan kapılar
    const o = []; for (let k = 0; k < D.length; k++) { const q = D[k]; let v = false; const ref = K.a >= 0 ? D.findIndex((e) => e.isa === K.a) : -1;
      if (K.a < 0 || (K.a >= 0 && ref < 0)) v = false; else if (K.t === 'isaret') v = q.isa === K.a; else if (K.t === 'sonra') v = (k & 1) === (ref & 1) && (k >> 1) === (ref >> 1) + K.n; else if (K.t === 'karsi') v = k === (ref ^ 1); else if (K.t === 'capraz') v = (k & 1) !== (ref & 1) && (k >> 1) === (ref >> 1) + K.n;
      else if (K.t === 'isik') v = q.isa === K.a && q.isik === K.v; else if (K.t === 'no') v = (q.no & 1) === K.tek && q.no > K.alt && q.no < K.ust; else if (K.t === 'bayrak') v = q.isa === K.a && q.by === K.v; if (v) o.push(k); } return o;
  }
  function duzen(L, tz) {
    if (L.onb.tz === tz) return L.onb.c; let sy = 0; const R = (n) => Math.floor(kar(tz * 31 + 7, ++sy * 17 + 3) * n), sec = (l) => l.splice(R(l.length), 1)[0], c = { sapak: [], sokak: [], ruzgar: [], direk: [], yan: [], tur: [], tren: [] };
    for (const q of L.sapak) { const hv = Array.from({ length: 8 }, (_, i) => i + (q.kural === 'benzer' ? BENZER : 0)); let isa = Array.from({ length: q.n }, () => sec(hv)), dog = R(q.n); if (q.kural === 'benzer') { const a = isa[dog]; isa[(dog + 1) % q.n] = a ^ 1; if (q.n > 2 && isa[(dog + 2) % q.n] === (a ^ 1)) isa[(dog + 2) % q.n] = (a ^ 2); } const o = { isa, dog, kural: { t: q.kural, a: isa[dog] } }; if (q.kural === 'degil') o.kural = { t: 'degil', l: isa.filter((_, k) => k !== dog) }; if (q.kural === 'yani') { const y = dog === 0 ? 1 : dog === q.n - 1 ? -1 : R(2) ? 1 : -1; o.kural = { t: 'yani', a: isa[dog + y], y: -y }; } c.sapak.push(o); }
    for (const q of L.sokak) { let o = null; for (let dn = 0; !o; dn++) { const kolay = dn >= 600; // kural bu düzende tutmuyorsa sokak yine kurulur: tarif tek tabelaya iner
      const N = q.m * 2, hv = [0, 1, 2, 3, 4, 5, 6, 7], cift = !kolay && (q.kural.includes('isik') || q.kural.includes('bayrak')), bz = q.kural.includes('benzer'), D = [], nl = Array.from({ length: 40 }, (_, i) => i + 5); let hb = bz ? hv.map((x) => x + BENZER) : hv.slice();
      for (let k = 0; k < N; k++) hb.push(-1); hb.length = Math.max(8, N); for (let k = 0; k < N; k++) D.push({ isa: sec(hb), no: sec(nl), isik: R(2), by: R(2) }); /* sekizden çok kapıda kalanlar tabelasız */ if (cift) for (let k = 0; k < N; k++) D[k].isa = [0, 1, 2, 3, 4][R(Math.max(2, Math.ceil(N / 3)))];
      const sir = Array.from({ length: q.m }, (_, i) => i), he = []; for (let i = 0; i < q.hedef; i++) he.push(sec(sir)); he.sort((a, b) => a - b); const H = he.map((x) => x * 2 + R(2)), Kl = []; let ok = 1;
      H.forEach((k, i) => { const t = kolay ? 'isaret' : q.kural[i % q.kural.length]; let K = null; for (let e = 0; e < 14 && !K; e++) { const y = R(N); let A = null;
        if (t === 'isaret' || t === 'benzer') A = { t: 'isaret', a: D[k].isa }; else if (t === 'karsi') A = { t, a: D[k ^ 1].isa }; else if (t === 'sonra' || t === 'capraz') { const f = (k >> 1) - (y >> 1); if (f > 0 && ((y & 1) === (k & 1)) === (t === 'sonra')) A = { t, a: D[y].isa, n: f }; } else if (t === 'isik') A = { t, a: D[k].isa, v: D[k].isik }; else if (t === 'bayrak') A = { t, a: D[k].isa, v: D[k].by }; else if (t === 'no') A = { t, tek: D[k].no & 1, alt: D[k].no - 1 - R(6), ust: D[k].no + 1 + R(6) }; if (A && t === 'no' && D.some((z, j) => j !== k && (z.no & 1) === A.tek && z.no >= A.alt && z.no <= A.ust)) A = null; // uçlar dahil sayılsa da tek kapı
        if (A) { if (A.a !== undefined && t !== 'isik' && t !== 'bayrak' && D.filter((z) => z.isa === A.a).length > 1) A = null; else { const l = uyan(A, D); if (l.length === 1 && l[0] === k) K = A; } } } if (!K) ok = 0; Kl.push(K); });
      if (ok) o = { D, H, K: Kl }; } c.sokak.push(o); }
    let son = -1, ust = 0; const yan = () => { let y = R(2) ? 1 : -1; if (y === son && ++ust > 1) { y = -y; } if (y !== son) ust = 0; son = y; return y; }; L.ruzgar.forEach((q) => c.ruzgar.push(q.y || yan())); L.direk.forEach(() => c.direk.push(yan())); L.dogan.forEach((q) => { c.yan.push(q.y || yan()); c.tur.push(q.tur === undefined ? R(2) : q.tur); });
    for (const q of L.tren) { const l = []; let t = 4 + R(6); while (t < 1500) { l.push(t); t += R(5) < 3 ? 13 + R(4) : 6 + R(3); } c.tren.push(l); void q; }
    L.onb.tz = tz; L.onb.c = c; return c;
  }

  // ---------- Durum ----------
  function init(L) {
    const s = { f: 0, t: 0, hz: 0, son: 0, bk: 0, ne: '', du: 0, ya: 0, ck: 0, tz: 1,
      u: 0, d: 0, th: 0, v: 0, fi: 0, om: 0, yt: 0, kv: 0, kp: 0, gu: 0, b0: 0, b1: 0, k0: 0, k1: 0, n0: 1, n1: 1, z0: 99, z1: 99, fo: 0, fa: 0, pi: 0, ks: 0, dur: 1, bas: 0, kd: -99, kz: 0, kt: 0,
      p: 0.05, vt: 2, vd: 0, ri: 0.5, pg: 0, pb: 0, pn: 0, zn: 0, zk: 0, tak: 0, ters: 0, ag: 0, isk: 1, q: 0, qv: 0, el: 0, on: 0, bu: 0, zf: 999, dg: 0, tes: 0, sap: 0, gk: 0,
      e: L.def.yuk.par.map(() => 100), y: L.insan.map(() => 0), id: L.insan.map(() => 0), m: [], sy: new Array(16).fill(0), sa: 0 }; yerles(L, s); return s;
  }
  function yerles(L, s) { // kayıt noktasına ayakta
    const u = L.kayit[s.ck]; Object.assign(s, { u, d: 0, th: 0, v: 0, fi: 0, om: 0, yt: 0, kv: 0, kp: 0, gu: 0, b0: 0, b1: 0, k0: 0, k1: 0, n0: 1, n1: 1, fo: 0, fa: 0, pi: 0, ks: 0, dur: 1, bas: 0, kd: -99, kz: 0, kt: 0, p: 0.05, vt: L.eg[ix(L, u + 3)] > 0.05 ? 1 : 2, vd: 0, ri: 0.5, pg: 0, pb: 0, pn: 0, zn: 0, zk: 0, tak: 0, ters: 0, ag: 0, isk: 1, q: 0, qv: 0, el: 0, zf: 999, tes: 0, sap: -1, gk: 0, bk: 0, m: [], z0: 99, z1: 99 });
    s.dg = 0; while (s.dg < L.dogan.length && L.dogan[s.dg].u < u - 0.5) s.dg++;
  }
  const clone = (s) => { const z = Object.assign({}, s); z.e = s.e.slice(); z.y = s.y.slice(); z.id = s.id.slice(); z.sy = s.sy.slice(); z.m = s.m.map((q) => Object.assign({}, q)); return z; };
  // ses ve parçacık sayaçları: 0 sarsıntı, 1 zil, 2 vites, 3 zincir attı, 4 ters basış, 5 iyi basış, 6 teslim, 7 yanlış, 8 düşüş, 9 kayıt, 10 köpek havladı, 11 korna, 12 yük çarptı, 13 ekmek, 14 zincir takıldı, 15 tren
  const ses = (s, k, g) => { s.sy[k]++; if (g !== undefined) s.sa = g; };
  const kort = (L) => L.def.yuk.par.reduce((t, q) => t + q.k, 0) / L.def.yuk.par.length, bedel = (L, s, x) => { const o = kort(L); for (let i = 0; i < s.e.length; i++) s.e[i] = Math.max(0, s.e[i] - x * (0.5 + 0.5 * L.def.yuk.par[i].k / o)); }; // her düşüş ve yanılma yükün ortalamasından aynı payı alır
  const hasar = (L, s, x) => { for (let i = 0; i < s.e.length; i++) s.e[i] = Math.max(0, s.e[i] - x * L.def.yuk.par[i].k); };
  function dus(L, s, ne) { if (s.bk) return; s.bk = 105; s.ne = ne; if (BILGI[ne]) { s.ya++; s.bk = 100; bedel(L, s, 9); ses(s, 7); } else { s.du++; bedel(L, s, 10); ses(s, 8); } }
  const puan = (s) => { let t = 0; for (const x of s.e) t += x; return t / s.e.length; }, derece = (p, sn, sure) => (p >= 80 ? (sn > sure ? 2 : 3) : p >= 55 ? 2 : 1); // üçüncü yıldız yolun posta saatini de ister (def.sure, saniye)

  function sarsinti(L, s, siddet, kalk, on) { // teker bir şeye girdi; on: ön teker
    const J = siddet * (0.45 + 0.12 * s.v) * (1 - 0.82 * kalk); s.v *= 1 - 0.1 * Math.min(1, J); s.om += (kar(Math.floor(s.u * 7), 5) < 0.5 ? -1 : 1) * J * 0.55; ses(s, 0, J); if (!on) { hasar(L, s, Math.max(0, J - 0.2) * 9); s.qv += (kar(Math.floor(s.u * 5), 9) - 0.5) * J * 2; } return J;
  }

  function salla(L, s) { for (const p of L.sal) if (s.u > p.u0 && s.u < p.u1) { const x = (s.t / 60 / p.sal[1]) % 1, tr = x < 0.5 ? 4 * x - 1 : 3 - 4 * x; return p.sal[0] * tr * (1.5 - 0.5 * tr * tr) * sm((s.u - p.u0) / 4) * sm((p.u1 - s.u) / 4); } return 0; } // asma köprünün yana savruluşu

  function step(L, s, u) {
    s.f++; const a0 = u[0] | 0, a1 = u[1] | 0; if (s.hz !== 3) { if (a0) s.hz |= 1; if (a1) s.hz |= 2; if (s.hz === 3) s.tz = 1 + ((Math.imul(s.f, 40503) >>> 4) % 9973); return; }
    if (s.son) { s.son++; return; } s.t++; s.zf++; const C = duzen(L, s.tz);
    if (s.bk) { s.v = Math.max(0, s.v - 5 * DT); if (--s.bk === 0) { if (BILGI[s.ne]) s.tz = 1 + ((s.tz * 131 + s.t) % 9973); yerles(L, s); } else s.on = a0; return; }

    if (a0 & 128) { s.dur = 1; s.v = s.fi = s.om = s.yt = s.kp = s.gu = s.th = s.pi = s.ks = s.bas = 0; } // bağlantı koptu, dönüldü: ayaklar yerde beklenir, bedeli yok

    // ---- gövdeler
    const el = (a1 & 128) && (s.n1 > 0 || s.dur) ? 1 : 0, mes = a1 & 128 ? 1 : 0; /* mes: el yorulmuş olsa da E basılıyken meşgul */ s.b0 = yak(s.b0, (a0 >> 1 & 1) - (a0 & 1), 5.5); s.b1 = yak(s.b1, ((a1 >> 1 & 1) - (a1 & 1)) * (mes ? 0.55 : 1), 5.5);
    if ((a0 & 4) && !(s.on & 4) && s.n0 > 0) s.n0 = Math.max(0.001, s.n0 - KALK); if ((a1 & 4) && !(s.bu & 4) && s.n1 > 0) s.n1 = Math.max(0.001, s.n1 - KALK); const i0 = (a0 & 4) && s.n0 > 0 ? 1 : 0, i1 = (a1 & 4) && s.n1 > 0 ? 1 : 0; // her kalkışın bedeli var: titretmek nefesi bitirir
    s.k0 = yak(s.k0, i0, i0 ? 5 : 6); s.k1 = yak(s.k1, i1, i1 ? 5 : 6);
    const nef = (n, k, a) => { if (n <= 0) { if ((a & 128) && !s.dur) return n; /* E bırakılmadan kol dinlenmez */ n = Math.min(0, n + DT * 0.9); if (n === 0) n = 0.02; return n; } n += k > 0.3 ? -DT * 0.24 : DT * 0.13; if (n <= 0.02 && (a & 4)) return -1; return clamp(n, 0.02, 1); }; s.n0 = nef(s.n0, s.k0, a0); s.n1 = nef(s.n1, s.k1, a1); // tükenen bir saniye kalkamaz
    s.z0 = s.k0 > 0.55 ? 0 : s.z0 + 1; s.z1 = s.k1 > 0.55 ? 0 : s.z1 + 1;
    s.fo = yak(s.fo, a0 >> 5 & 1, a0 & 32 ? 3 : 7); s.fa = yak(s.fa, (a1 >> 5 & 1) && !mes ? 1 : 0, a1 & 32 ? 3.5 : 7); { const h = (a0 >> 4 & 1) - (a0 >> 3 & 1); s.gu = yak(s.gu, h, h && h * s.gu >= 0 ? 2.8 : 5); }
    if ((a0 & 64) && !(s.on & 64) && s.zf > 20) { s.zf = 0; ses(s, 1); }

    // ---- yer
    const yer = serit(L, s.u, s.d), tasma = yer[0], egim = al(L, L.eg, s.u), yp = yaprakta(L, s.u, s.d), Z = tasma > 0 ? ZEMIN.cim : ZEMIN[ZAD[L.zm[ix(L, s.u)]]], mu = yp ? 0.2 : Z.mu * L.islak;

    // ---- aktarma
    if (s.vd) s.vd--; const vb = a1 & ~s.bu, vEn = L.def.vites || 6; if (!s.vd && (vb & 24) && !el) { const y = s.vt + (vb & 16 ? 1 : -1); if (y >= 1 && y <= vEn) { if ((a1 & 64) && s.v > 0.6) s.zn += 0.34; s.vt = y; s.vd = 14; ses(s, 2); } }
    s.zn = Math.max(0, s.zn - DT * 0.16); if (s.zn > 1 && !s.zk) { s.zk = 1; s.zn = 0; s.tak = 0; ses(s, 3); } s.ters = Math.max(0, s.ters - DT * 3); if (s.ag) s.ag--;
    const dev = VITES[s.vt], bas = (a1 & 64) && !s.zk && !s.vd && s.fa < 0.3 ? 1 : 0; let ap = 0; const dv = s.v / dev * 60; // dakikada pedal
    // ---- el işi: önce kapı, sonra zincir, ekmek, yük
    s.el = 0; let kapida = -1; const sk = sokakta(L, s.u);
    if (sk && s.dur && s.tes < sk.hedef) { kapida = kapi(sk, s); if (s.tes && kapida === C.sokak[sk.i].H[s.tes - 1]) kapida = -1; if (el && kapida >= 0) { s.el = 1; s.gk++; if (s.gk > 26) { s.gk = -40; const o = C.sokak[sk.i]; if (o.H[s.tes] === kapida) { s.tes++; ses(s, 6); if (sk.i === L.sokak.length - 1 && s.tes >= sk.hedef) { s.son = 1; return; } } else { dus(L, s, 'kapi'); return; } } } else if (s.gk > 0) s.gk = 0; else if (s.gk < 0) s.gk++; }
    if (el && !s.el && s.zk) { s.el = 2; if (!(a1 & 64)) s.tak += DT; if (s.tak > 1.1) { s.zk = 0; s.tak = 0; ses(s, 14); } }
    if (el && !s.el) s.el = 3; if (el && s.el === 3 && !s.dur) { s.n1 = Math.max(0, s.n1 - DT * 0.3); if (s.n1 <= 0.02) s.n1 = -0.9; } // boşa tutan el yorulur, bir süre açılır

    if (s.dur) { // ayaklar yerde
      s.fi = yak(s.fi, 0, 1.5); s.yt = 0; s.om = 0; s.kp = 0; s.v = 0; s.pi = 0; s.ks = 0; s.p = 0.05; const gerek = egim * G + 0.2; s.isk = Math.max(0, s.isk - DT * 0.1);
      if (s.fo > 0.9 && s.fa > 0.9 && s.u > L.kayit[s.ck]) { s.u -= 0.75 * DT; s.d += s.gu * 0.5 * DT; s.th = yak(s.th, 0, 0.6); s.dur = 2; } else s.dur = 1; // ikisi birden freni tutup ayakla geri iter
      if ((bas && !(s.fa > 0.05) && !(s.fo > 0.05)) || (egim < -0.03 && s.fo < 0.05 && s.fa < 0.05 && s.dur === 1 && (a1 & 64))) { if (TORK / dev * 0.41 < gerek) { s.ag = 40; } else { s.dur = 0; s.bas = 80; s.v = 0.55; s.kz = s.u - s.kd < 3 ? Math.min(6, s.kz + 1) : 0; s.kd = s.u; s.kt = 0; s.om += (kar(Math.floor(s.u * 9), 21) < 0.5 ? -0.4 : 0.4) * Math.max(0, s.kz - 2); } /* üç metre gitmeden üçüncü kez kalkan (kz) her seferinde daha çok savrulur: dur kalk ile denge atlanmaz */ }
      if (s.dur) { if (++s.kt > 150) s.kz = 0; olaylar(L, s, C, a0, a1); s.on = a0; s.bu = a1; return; }
    }

    // ---- pedal: teker döndükçe pedal döner. Sağ ayak inerken (p 0-0,5) basılır, çıkarken bırakılır
    const p0 = s.p; s.p += (bas ? Math.max(s.v, 0.8) : s.v) / dev * DT; if (s.p >= 1) s.p -= 1; const iyi = s.p < 0.5, kotu = s.p > 0.58 && s.p < 0.92, sek = iyi ? 4 * (s.p * 2) * (1 - s.p * 2) : 0, ayak = 0.5 * (s.k0 + s.k1);
    if (iyi) { s.pn++; if (bas) s.pg++; } if (kotu && bas) s.pb++;
    if (p0 < 0.92 && s.p >= 0.92) { const n = Math.max(1, s.pn), g = s.pg / n, b = s.pb / n; if (s.pg + s.pb > 3) { const q = b > 0.2 ? 0.1 : g > 0.55 ? 1 : g > 0.3 ? 0.65 : 0.3; s.ri += (q - s.ri) * 0.4; if (q === 1) ses(s, 5); } else s.ri += (0.5 - s.ri) * 0.15; s.pn = s.pg = s.pb = 0; }
    if (bas && dv < 150) { const guc = TORK / dev * (1 + 0.22 * s.ri) * (1 + 0.4 * ayak) * devir(dv) * (s.n1 < 0.15 ? 0.6 : 1); if (iyi) { ap = guc * sek; s.om += DT * sek * (1 - s.ri) * 0.9 * Math.max(0.2, 1.3 - s.v * 0.2); } else if (kotu) { /* ters basış */ ap = -guc * 0.4; if (s.ters === 0) { ses(s, 4); s.om -= 0.1; } s.ters = 1; s.zn += DT * 1.3; s.om -= DT * 1.7; } }
    if (dv > 112) s.om += DT * (dv - 112) * 0.03 * (iyi ? 1 : -1); // fazla hızlı dönen pedal savurur
    if (bas && iyi && s.n1 > 0) s.n1 = Math.max(0.02, s.n1 - DT * (dv < 42 ? (42 - dv) * 0.02 * (s.bas ? 0 : 1) : dv > 88 ? (dv - 88) * 0.02 : 0)); // ağır ya da boşa dönen vites nefesi yer

    // ---- boylamasına
    const tut = mu * G; let fr1 = 4.6 * s.fo, fr2 = 2.4 * s.fa; { const k = fr1 / (tut * 0.66); if (k > 1) { s.ks += DT * Math.min(5, 1.9 * (k - 1) + 0.25); fr1 = tut * 0.6; } else s.ks = Math.max(0, s.ks - DT * 2.5); } const kilit = fr2 / (tut * 0.46); if (kilit > 1) { fr2 = tut * 0.36; s.om += DT * (kar(s.t >> 4, 77) - 0.5) * 5 * Math.min(1, s.v / 3); }
    s.pi = Math.max(0, s.pi + DT * (s.v > 1.6 ? 0.95 * (fr1 - 2.7 - 1.75 * s.fa + 0.7 * egim * G * 0.2) : -3)); if (s.fo < 0.4) s.pi = Math.max(0, s.pi - DT * 2.4);
    const dr = 0.14 + Z.dr + 0.021 * s.v * s.v + (tasma > 0 ? 0.6 : 0); s.v += DT * (ap - egim * G - Math.min(s.v / DT, dr + fr1 + fr2)); if (s.v < 0) s.v = 0; if (s.v > 9.5) s.v = 9.5;
    s.isk = yak(s.isk, Math.min(1, dv / 58), dv / 58 > s.isk ? 0.9 : 0.16); // dinamo

    // ---- denge
    // yt: gidonla verilen dönüş yatması. fi: devrilme, gidon onu düzeltmez; karşılığı yalnız gövdelerdir. Kuvvetler "gövde" birimiyle: 1 = bir kişinin yatması.
    let W = 0, gc = 0; for (const q of L.ruzgar) if (s.u > q.u && s.u < q.u1) { if (q.su) gc = 2; W += C.ruzgar[q.i] * q.g * sm((s.u - q.u) / 1.5) * sm((q.u1 - s.u) / 1.5) * (q.su ? 1 : L.def.yuk.yel || 1); } for (const m of s.m) if (m.t === 'kamyon' || m.t === 'tramvay') { const x = (s.u - m.u - 0.5) / 5; if (abs(x) < 1) { const g = (m.d > s.d ? -2 : 2) * (1 - x * x) * (1 - x * x); W += g; if (abs(g) > 0.4) gc = 1; } } const asma = salla(L, s), yk = L.def.yuk, den = L.def.den === undefined ? 1 : L.def.den, dz = Math.min(1, den);
    const vv = Math.max(s.v * s.v, 0.09), hz = sm((s.v - 0.7) / 2.1), ay = s.bas ? Math.max(s.kz > 2 ? 0.9 : 0, 0.3 + 0.7 * (1 - s.bas / 80)) : 1; /* kalkışta ilk bir buçuk saniye kollanır */ if (s.bas) s.bas--; s.yt += (s.gu * Math.min(FM, 0.8 * vv * KMAX / G + 0.03) - s.yt) * 5 * DT;
    let kc = clamp(G / vv * (s.yt + 0.3 * s.fi), -KMAX, KMAX) * hz + s.gu * 0.26 * (1 - hz); if (s.ks > 0.3) kc *= 0.6; const al2 = tut * 0.8; if (vv * abs(kc) > al2) { const f = vv * abs(kc) / al2; kc /= f; if (yp || f > 1.3) s.om += DT * (s.fi > 0 ? 1 : -1) * 1.6 * Math.min(1, f - 1); } s.kp += clamp(kc - s.kp, -2.4 * DT, 2.4 * DT);
    const cv = vv * s.kp / G, sav = cv > 0 ? -Math.min(2, Math.max(0, cv - 0.11) * 13 * dz) : Math.min(2, Math.max(0, -cv - 0.11) * 13 * dz), yy = yk.agir === undefined ? 1.1 : yk.agir, bom = 1.6 * den * pur(s.u * 0.115, 5) * Math.min(1, s.v / 2);
    const F1 = W + asma + sav + yy * s.q * dz + bom, puruz = Z.ru * (0.35 + 0.16 * s.v) * (1 - 0.55 * ayak) * den; if (abs(s.fi) < 0.35) s.kv = gc === 1 ? 6 : gc ? 7 : W ? 1 : asma ? 2 : abs(sav) > 0.5 ? 3 : abs(s.q) > 0.6 ? 4 : s.v < 1.6 ? 5 : 0; // kv: devrilirse nedeni
    s.om += DT * (ay * (direnc(s.v) * (0.5 + 0.5 * dz) * (1 + 0.25 * ayak) * (yk.uzun || 1) * s.fi + GOV * (s.b0 + s.b1 + F1)) + Math.max(0, 0.8 - ay) * GOV * (W + asma) - SON * s.om + /* kalkıştaki koruma rüzgârı ve köprüyü kısmaz */ puruz * (pur(s.u * 1.3, 3) * 2.6 + pur(s.u * 0.45, 4) * 1.6)); s.fi += s.om * DT;

    // ---- yük: dengesiz yatışta kayar
    { const F = G * (s.fi + s.yt - vv * s.kp / G + s.om * 0.12), sr = yk.sr === undefined ? 2.4 : yk.sr; if (yk.sivi) { s.qv += DT * (F * 0.9 - s.q * 4 - s.qv * 0.7); } else { const f = abs(s.qv) > 0.02 ? (s.qv > 0 ? -sr : sr) : clamp(-F, -sr, sr); s.qv += DT * ((F + f) * 0.8); if (abs(s.qv) < 0.02 && abs(F) < sr) s.qv = 0; s.qv *= 0.985; }
      if (yk.canli && s.t % 240 < 26) s.qv += DT * 3.6 * (kar(Math.floor(s.t / 240), 41) < 0.5 ? -1 : 1); if (s.el === 3) { s.qv *= 0.8; s.q = yak(s.q, 0, 0.85); } s.q += s.qv * DT * 1.6; if (abs(s.q) > 1) { const g = abs(s.qv); s.q = s.q > 0 ? 1 : -1; if (g > 0.25) { hasar(L, s, 2 + g * 3); ses(s, 12); } s.qv = 0; } if (yk.ari && s.ri < 0.35 && s.v > 1) hasar(L, s, DT * 1.2); }

    // ---- yol
    const kr = al(L, L.kap, s.u), ct = cs(s.th), uh = s.v * ct / Math.max(0.35, 1 - s.d * kr), u0 = s.u, d0 = s.d; s.u += uh * DT; s.d += s.v * sn(s.th) * DT; s.th = clamp(s.th + (s.v * s.kp - kr * uh) * DT, -1.1, 1.1);
    for (const q of L.tum) { for (const on of [1, 0]) { const o = on ? TEK : -TEK, dd = s.d + sn(s.th) * o; if (u0 + o < q.u && s.u + o >= q.u && (q.t === 'kasis' || abs(dd - q.d) < q.g / 2)) { const J = sarsinti(L, s, q.h || (q.t === 'kasis' ? 1.75 : 1.15), (on ? s.z0 : s.z1) < 14 ? 1 : 0, on); if (J > 1.0) { dus(L, s, q.t === 'cukur' ? 'cukur' : on ? 'kasis' : 'kasis2'); return; } } } }
    for (const q of L.ray) if (s.u > q.u && s.u < q.u1) for (const x of [q.d, q.d + 1]) if ((d0 - x) * (s.d - x) < 0 && abs(s.th) < 0.12 && s.v > 0.8) { dus(L, s, 'ray'); return; }
    if (s.pi > 1) { dus(L, s, 'takla'); return; } if (s.ks > 1) { dus(L, s, 'kay'); return; } if (abs(s.fi) > 0.8) { dus(L, s, devNe(s)); return; }
    if (s.v < 0.42 && (!s.bas || (s.bas < 66 && s.v < 0.32 && s.fo + s.fa > 0.6))) { s.bas = 0; if (abs(s.fi) > 0.45) { dus(L, s, devNe(s)); return; } s.dur = 1; s.v = 0; }
    if (serit(L, s.u, s.d)[0] > L.ex[ix(L, s.u)]) { dus(L, s, 'yol'); return; }
    if (!L.sokak.length && s.u > L.bit) { s.son = 1; return; } olaylar(L, s, C, a0, a1); s.on = a0; s.bu = a1;
  }
  const devNe = (s) => ['yan', 'esti', 'sallandi', 'savrul', 'yukyan', 'yavas', 'yel', 'akinti'][s.kv];
  const sokakta = (L, u) => { for (const q of L.sokak) if (u > q.u && u < q.son) return q; return null; };
  const kapi = (q, s) => { for (let j = 0; j < q.m; j++) if (abs(s.u - q.ku[j]) < 2.5) return s.d < -0.3 ? j * 2 : s.d > 0.3 ? j * 2 + 1 : -1; return -1; };

  function olaylar(L, s, C, a0, a1) { // sapak, sokak, kayıt, canlılar
    const zil = s.zf === 0; for (let i = s.ck + 1; i < L.kayit.length; i++) if (s.u > L.kayit[i]) { s.ck = i; ses(s, 9); }
    for (const q of L.sapak) if (s.u > q.u + CIT && s.u < q.u + 34 && s.sap < q.i) { if (serit(L, s.u, s.d)[1] !== C.sapak[q.i].dog) { dus(L, s, 'dalsiz'); return; } s.sap = q.i; ses(s, 6); }
    for (const q of L.sokak) if (s.u > q.u && s.u < q.son && s.tes < q.hedef) { if (s.u > Math.min(q.son - 0.2, q.ku[C.sokak[q.i].H[s.tes] >> 1] + 5.2)) { dus(L, s, 'gec'); return; } } else if (s.u > q.son && s.tes && s.u < q.son + 2) s.tes = 0;
    for (const q of L.direk) if (abs(s.u - q.u) < 0.35) { if (abs(s.d) < 0.3) { dus(L, s, 'yol'); return; } if ((s.d > 0 ? 1 : -1) !== C.direk[q.i]) { dus(L, s, 'derin'); return; } }
    for (const q of L.tren) if (abs(s.u - q.u) < 2.3) { const t = s.t / 60, l = C.tren[q.i]; for (const x of l) if (t > x - 0.25 && t < x + 2.2) { dus(L, s, 'tren'); return; } }
    for (const q of L.insan) { const i = q.i, uz = q.u - s.u; if (uz > 30 || uz < -4) continue; if (zil && uz > 0 && uz < 9) s.id[i] = 250; if (s.id[i]) s.id[i]--; else s.y[i] += DT; if (s.v > 0.6 && abs(uz) < 1.15 && abs(insanD(q, s.y[i]) - s.d) < 0.62) { dus(L, s, 'insan'); return; } }
    // ---- doğanlar
    while (s.dg < L.dogan.length && s.u > L.dogan[s.dg].u) { const q = L.dogan[s.dg], y = C.yan[q.i], w = al(L, L.w, s.u); s.dg++;
      if (q.t === 'kopek') { s.m.push({ t: 'kopek', i: q.i, u: s.u - 15, d: y * 1.5, st: 0, tm: 0, tu: C.tur[q.i] }); ses(s, 10); } else if (q.t === 'kamyon') { s.m.push({ t: 'kamyon', i: q.i, u: s.u - 27, d: y * w * 0.24, st: 0, tm: 0 }); ses(s, 11); } else if (q.t === 'tramvay') { s.m.push({ t: 'tramvay', i: q.i, u: s.u - 30, d: y * q.d, st: 0, tm: 0 }); ses(s, 11); } else if (q.t === 'koyun') s.m.push({ t: 'koyun', i: q.i, u: s.u + 22, d: 0, st: 0, tm: 0, y }); else if (q.t === 'varil') s.m.push({ t: 'varil', i: q.i, u: s.u + 26, d: (Math.floor(kar(s.tz, q.i * 3 + 91) * 3) - 1) * w * 0.27, st: 0, tm: 0 }); }
    for (let n = s.m.length - 1; n >= 0; n--) { const m = s.m[n], du = s.u - m.u, dd = abs(s.d - m.d), et = (a1 & 128) && !(s.bu & 128); let sil = 0;
      if (m.t === 'kopek') { if (m.tm) m.tm--; if (m.st === 1) { m.u += 0.6 * DT; if (du > 17) sil = 1; } else { m.u += Math.max(3.4, s.v + 1.9) * (m.st === 2 ? 1.35 : 1) * DT; m.d = yak(m.d, s.d + (m.d > s.d ? 0.4 : -0.4), 1.2); if (zil && !m.tm) { if (m.tu) m.st = 2; else if (du < 5.6) { m.st = 1; ses(s, 10); } else m.tm = 200; } if (et && m.tu && du < 6.5) { m.st = 1; ses(s, 13); } if (du < 1.25) { dus(L, s, 'kopek'); return; } } }
      else if (m.t === 'kamyon' || m.t === 'tramvay') { m.u += (m.t === 'kamyon' ? Math.max(6.6, s.v + 4) : Math.max(6, s.v + 4.2)) * DT; if (abs(du) < (m.t === 'kamyon' ? 2.9 : 4.2) && dd < (m.t === 'kamyon' ? 1.28 : 1.45)) { dus(L, s, m.t); return; } if (du < -32) sil = 1; }
      else if (m.t === 'varil') { m.u -= 4.2 * DT; if (abs(du) < 0.9 && dd < 0.62) { dus(L, s, 'varil'); return; } if (du > 14) sil = 1; }
      else if (m.t === 'koyun') { m.u += (m.st ? 0.25 : 0.45) * DT; if (m.tm) { m.tm--; if (!m.tm) { m.st = m.st === 1 ? 2 : 0; m.tm = m.st === 2 ? 420 : 0; if (!m.st) m.y = -m.y; } } if (zil && !m.st && du < 0 && du > -12) { const yan = s.d * m.y; if (yan < -0.4) { m.st = 1; m.tm = 70; } else if (yan > 0.4) { m.st = 3; m.tm = 0; } } /* çekileceği yanda bekleyenin üstüne gelir, ortada durana bakakalır */ if (m.st === 3) m.u -= 4.5 * DT; m.d = yak(m.d, m.st === 2 ? m.y * al(L, L.w, m.u) * 0.27 : m.st === 3 ? s.d : 0, 1.6); if (abs(du) < 1.9 && (abs(m.d) < 0.9 || dd < 1.35)) { dus(L, s, m.st === 3 ? 'surut' : 'suru'); return; } if (du > 16) sil = 1; }
      if (sil) s.m.splice(n, 1); }
  }
  const insanD = (q, y) => { const x = ((y / q.T + q.o) % 1 + 1) % 1; return (q.d || 0) + q.a * (x < 0.5 ? 4 * x - 1 : 3 - 4 * x); };

  // ---------- Kim ne görür ----------
  // rol 0 öndeki: ilerideki yol, işaretler, engeller. rol 1 arkadaki: geride kalan yol, yük, zincir, tarif ve saat.
  function gor(L, s, r) {
    const C = duzen(L, s.tz), b = { u: s.u, d: s.d, th: s.th, fi: s.fi + s.yt, dn: s.fi, om: s.om, v: s.v, kp: s.kp, gu: s.gu, b0: s.b0, b1: s.b1, k0: s.k0, k1: s.k1, p: s.p, dur: s.dur, bk: s.bk, ks: s.ks, pi: s.pi }, o = { rol: r, t: s.t, hz: s.hz, son: s.son, bk: s.bk, ne: s.ne, ck: s.ck, b, du: s.du, ya: s.ya, zf: s.zf, tes: s.tes, sal: salla(L, s) };
    const sk = sokakta(L, s.u);
    if (!r) {
      const R = o.gorus = L.def.gece ? 4 + 18 * s.isk : L.gorus, ic = (u, p) => u > s.u - (p || 3) && u < s.u + R; o.nefes = s.n0; o.fo = s.fo; o.isk = s.isk;
      o.tum = L.tum.filter((q) => ic(q.u)).map((q) => ({ t: q.t, u: q.u, d: q.d || 0, g: q.g || 0 })); o.yaprak = L.yaprak.filter((q) => ic(q.u, q.b + 3)).map((q) => ({ u: q.u, b: q.b, d: q.d, g: q.g }));
      o.sapak = L.sapak.filter((q) => ic(q.u, 56)).map((q) => ({ u: q.u, n: q.n, i: q.i, isa: q.kural === 'ters' || q.u + 6 > s.u + R ? null : C.sapak[q.i].isa.slice(), ters: q.kural === 'ters' ? 1 : 0, ar: q.kural === 'ters' ? C.sapak[q.i].isa[C.sapak[q.i].dog] : -1, kapali: s.u > q.u + CIT ? serit(L, s.u, s.d)[1] !== C.sapak[q.i].dog : false }));
      o.kapi = []; for (const q of L.sokak) for (let j = 0; j < q.m; j++) if (ic(q.ku[j], s.dur ? 2 * q.ara + 1 : 3)) for (const y of [0, 1]) { const D = C.sokak[q.i].D[j * 2 + y]; o.kapi.push({ k: j * 2 + y, u: q.ku[j], y: y ? 1 : -1, isa: D.isa, no: D.no, isik: D.isik, by: D.by, n: q.kural.includes('no') ? 1 : 0, sk: q.i }); }
      o.dur = sk && s.dur ? kapi(sk, s) : -1; o.ruzgar = L.ruzgar.filter((q) => q.u1 > s.u && q.u < s.u + Math.min(R, 17)).map((q) => ({ u: q.u, u1: q.u1, y: C.ruzgar[q.i], su: q.su || 0 })); o.direk = L.direk.filter((q) => ic(q.u)).map((q) => ({ u: q.u, i: q.i })); o.ray = L.ray.filter((q) => q.u1 > s.u - 4 && q.u < s.u + R).map((q) => ({ u: q.u, u1: q.u1, d: q.d }));
      o.tren = L.tren.filter((q) => ic(q.u, 6)).map((q) => { let x = null; const t = s.t / 60; for (const z of C.tren[q.i]) if (t > z - 0.9 && t < z + 3.2) x = [t - z, C.tren[q.i].indexOf(z) & 1]; return { u: q.u, i: q.i, gecen: x }; });
      o.insan = L.insan.filter((q) => ic(q.u)).map((q) => ({ i: q.i, u: q.u, d: insanD(q, s.y[q.i]), y: ((s.y[q.i] / q.T + q.o) % 1 + 1) % 1 < 0.5 ? 1 : -1, dur: s.id[q.i] ? 1 : 0, tip: q.tip || 0 })); o.m = s.m.filter((q) => q.u > s.u - 2.5 && q.u < s.u + R).map((q) => ({ t: q.t, i: q.i, u: q.u, d: q.d, st: q.t === 'kopek' ? 0 : q.st, tu: q.t === 'kopek' ? 0 : q.tu || 0 }));
    } else {
      o.nefes = s.n1; o.fa = s.fa; o.vt = s.vt; o.vd = s.vd; o.ri = s.ri; o.zn = s.zn; o.zk = s.zk; o.tak = s.tak; o.ters = s.ters; o.ag = s.ag; o.dv = s.v / VITES[s.vt] * 60; o.q = s.q; o.qv = s.qv; o.e = s.e.slice(); o.el = s.el; o.gk = s.gk; o.egim = al(L, L.eg, s.u); o.isk = L.def.gece ? s.isk : 1;
      o.m = s.m.filter((q) => q.u < s.u + 1 && q.t !== 'varil' && q.t !== 'koyun').map((q) => ({ t: q.t, i: q.i, u: q.u, d: q.d, st: q.st, tm: q.tm, tu: q.tu || 0 })); o.coban = s.m.filter((q) => q.t === 'koyun').map((q) => ({ y: q.y, st: q.st }))[0] || null; o.kapida = sk && s.dur && s.tes < sk.hedef ? 1 : 0;
      // tarif: sıradaki işler, uzaklığıyla
      const T = o.tarif = [], uz = (u) => Math.max(0, Math.ceil((u - s.u) / 5) * 5); for (const q of L.sapak) if (q.u1 > s.u && s.sap < q.i) T.push({ t: 'sapak', u: q.u, uz: uz(q.u), n: q.n, k: q.kural === 'ters' ? { t: 'ters', l: s.u > q.u - 11 ? C.sapak[q.i].isa.slice() : null } : C.sapak[q.i].kural }); for (const q of L.sokak) if (q.son > s.u) T.push({ t: 'sokak', u: q.u, uz: uz(q.u), k: C.sokak[q.i].K.slice(), tes: s.u > q.u ? s.tes : 0 });
      for (const q of L.tren) if (q.u > s.u - 2) { const t = s.t / 60; T.push({ t: 'tren', u: q.u, uz: uz(q.u), l: C.tren[q.i].filter((x) => x > t - 2.5).slice(0, 5).map((x) => x - t) }); } if (L.direk.length && L.direk[L.direk.length - 1].u > s.u) T.push({ t: 'direk', u: L.direk[0].u, uz: uz(L.direk[0].u), l: L.direk.map((q) => C.direk[q.i]), n: L.direk.filter((q) => q.u < s.u).length });
      if (L.def.sis) { for (const p of L.P) if (p.u1 > s.u && p.u0 < s.u + 90 && p.r) T.push({ t: 'viraj', u: p.u0, uz: uz(p.u0), y: p.r > 0 ? 1 : -1, sert: abs(p.r) < 18 ? 1 : 0, ic: p.u0 < s.u ? 1 : 0 }); for (const q of L.tum) if (q.u > s.u && q.u < s.u + 60 && q.t === 'kasis') T.push({ t: 'kasis', u: q.u, uz: uz(q.u) }); }
      for (const p of L.P) if (abs(p.e) > 0.035 && p.u1 > s.u && p.u0 < s.u + 80) T.push({ t: 'egim', u: p.u0, uz: uz(p.u0), e: p.e, b: Math.round(p.b), ic: p.u0 < s.u ? 1 : 0 }); T.sort((x, y) => x.u - y.u);
    }
    return o;
  }
  const over = (L, s) => (s.son > 40 ? { s: derece(puan(s), s.t / 60, L.def.sure), p: Math.round(puan(s)), t: s.t / 60, d: s.du, y: s.ya, e: s.e.map(Math.round) } : null);
  const api = { DT, VITES, ZEMIN, ZAD, ISARET, BENZER, NEDEN, BILGI, TEK, build, init, clone, step, dus, gor, over, puan, derece, duzen, uyan, serit, dal, sapakta, sokakta, kapi, nokta, al, ix, zemin, yaprakta, insanD, kar, pur, clamp, sm, sn, cs, yerles };
  root.TandemSim = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
