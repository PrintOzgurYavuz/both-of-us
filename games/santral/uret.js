// Santral, üretim: her gecenin bilmecesi tohumdan kurulur. Hiçbir üreteç hata atmaz: tutmayan tohum yerine türetilmiş tohum denenir, o da olmazsa denenmiş yedek kullanılır.
(function (root) {
  const D = root.SantralDil || require('./dil.js'), { KISI, ESKI, ek } = D, dizi = (n) => Array.from({ length: n }, (_, i) => i);
  function Zar(sd) { // tohumlu zar: yalnız tamsayı işlem
    let x = (sd ^ 0x5bd1e995) >>> 0; const n = (k) => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; let y = x ^ (x >>> 15); y = Math.imul(y, 0x2c1b3c6d) >>> 0; y = (y ^ (y >>> 13)) >>> 0; return y % k; };
    for (let i = 0; i < 3; i++) n(2);
    const sec = (a) => a[n(a.length)], kar = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = n(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    return { n, sec, kar, torba(a) { let q = []; return () => { if (!q.length) q = kar(a); return q.pop(); }; } };
  }
  // ---- Harita: tel sırasıyla on iki yer; ilk altısı batı yakası ----
  const YER = [[10, 84], [12, 60], [10, 34], [23, 14], [34, 37], [32, 65], [67, 62], [64, 34], [76, 13], [90, 32], [89, 60], [80, 86]], ON3 = [49, 6];
  const TEL = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11]], CAPRAZ = [[0, 5], [1, 5], [1, 4], [2, 4], [4, 7], [3, 8], [6, 10], [6, 11], [7, 9], [7, 10], [0, 11]];
  const dogu = (y) => (y > 5 ? 1 : 0), YAKA = ['batı', 'doğu'];

  function taban(r) { const no = r.kar(dizi(12)).map((n) => n + 1), kim = []; no.forEach((n, p) => { kim[n] = p; }); return { no, kim }; }
  // Şerit: ['s', söz] | ['n'] soluk | ['p'] parazit
  function soyle(r, T, ad, orta, ister, o = {}) {
    const S = [['s', T.selam()], ['s', `Ben ${ad}.`]]; orta.forEach((t) => S.push(['s', t])); S.push(['s', T.iste()(ister)]); const A = [];
    const yer = r.kar([0, 1, 2, 3].filter((q) => q < S.length - 1)).slice(0, 2); // soluk yalnız cümle arasında
    S.forEach((x, i) => { A.push(x); if (o.soluk && yer.includes(i)) A.push(['n']); });
    if (o.parazit !== 0) for (let k = 0; k < (o.parazit || 1); k++) { // parazit cümlenin ortasını böler
      const aday = A.map((x, i) => i).filter((i) => A[i][0] === 's' && A[i][1].split(' ').length > 2 && i > 0); if (!aday.length) break; const i = r.sec(aday), w = A[i][1].split(' '), b = 1 + r.n(w.length - 1); A.splice(i, 1, ['s', w.slice(0, b).join(' ')], ['p'], ['s', w.slice(b).join(' ')]);
    }
    return A;
  }
  const torbalar = (r, yagis) => ({ selam: r.torba(D.SELAM), iste: r.torba(D.ISTE), laf: r.torba(yagis ? [...D.LAF, D.YAGIS] : D.LAF) });
  const cagri = (o) => ({ ev: 0, ...o }); // ev: şeridi hangi masa görür; neden: arayan kimdi; hat: doğru numara neden o. P.acik: gecenin kuralı, yalnız bitiş kartında
  const hatta = (P, w) => `${ek(KISI[w], 'in')} numarası ${P.no[w]}.`;

  const G = [];
  // 1. Numaralar Değişti: insan bulunduğu evden arar; nerede bulunduğunun yarısı pano şişinde, yarısı defterde
  G[0] = (r) => {
    const P = taban(r), T = torbalar(r, 1), q = r.kar(dizi(12)), [g1, g2, g3, h1, h2, h3, sok, uz, dec, n1, n2, n3] = q, yer = dizi(12); yer[g1] = h1; yer[g2] = h2; yer[g3] = h3;
    const nerede = (p) => P.no[yer[p]], C = [], ekle = (p, lam, w, neden) => { const x = !neden; C.push(cagri({ lam, kim: p, ist: w, dog: x ? nerede(w) : 0, hane: x ? p : w, neden: neden || (yer[p] !== p ? `${KISI[p]} bu gece ${ek(KISI[yer[p]], 'in')} evindeydi, oradan aradı. İnsandı.` : `${KISI[p]} kendi evindeydi, kendi hattından aradı. İnsandı.`), hat: `Arayan insandı ama ${KISI[w]} bu gece ${yer[w] !== w ? ek(KISI[yer[w]], 'in') : 'kendi'} evindeydi, hat ${nerede(w)}.`, ser: soyle(r, T, KISI[p], [T.laf()], KISI[w], { soluk: 1 }) })); };
    ekle(n1, P.no[n1], h1);
    const kalan = r.kar([
      () => ekle(n2, P.no[n2], g1), () => ekle(g2, P.no[h2], r.n(2) ? g3 : n3),
      () => { const g = r.n(2) ? g1 : g3; ekle(g, P.no[g], r.sec([n1, n2, h3]), `${KISI[g]} bu gece ${ek(KISI[yer[g]], 'in')} evindeydi. Kendi evinden arayan o değildi.`); },
      r.n(3) ? (r.n(2) ? () => ekle(sok, P.no[sok], n3, `${P.no[sok]} numaranın hattı sökülmüştü. Sökük hattan insan arayamaz.`) : () => ekle(uz, P.no[uz], h2, `${KISI[uz]} kasabada değildi.`)) : () => ekle(dec, P.no[dec], g3),
    ]); kalan.forEach((f) => f());
    if (new Set(C.map((c) => c.lam)).size < C.length || C.some((c) => c.ist === c.kim)) return null;
    const s0 = 18 * 60 + 40 + r.n(20), dk = (m) => `${Math.floor(m / 60)}.${String(m % 60).padStart(2, '0')}`; let t = s0; const an = () => { t += 11 + r.n(28); return dk(t); }, v2 = r.sec([n1, n2, n3].filter((x) => x !== dec));
    const X = r.kar([[`${KISI[g1]}: “Bu gece ${ek(KISI[h1], 'in')} evinde kalacağım.”`], [`${KISI[g2]}: “Bu gece ${ek(KISI[h2], 'in')} evinde kalacağım.”`], [`${KISI[dec]}: “Bu gece ${ek(KISI[r.sec([h1, h2, v2])], 'in')} evinde kalacağım.”`]]);
    const S = X.flat(); S.splice(S.findIndex((x) => x.startsWith(KISI[dec])) + 1 + r.n(S.length - S.findIndex((x) => x.startsWith(KISI[dec]))), 0, `${KISI[dec]}: “Vazgeçtim, bu gece kendi evimdeyim.”`);
    P.A = [{ t: 'not', ad: 'Akşam şeritleri', sat: S.map((x) => `${an()}  ${x}`) }];
    P.B = [{ t: 'not', ad: 'Gündüzcünün notu', sat: r.kar([`${KISI[g3]} bu gece ${ek(KISI[h3], 'in')} evinde kalıyor.`, `${ek(KISI[sok], 'in')} hattı dün söküldü.`, `${KISI[uz]} iki gündür kasabada değil.`, `${KISI[r.sec([n1, n2, n3])]} evinde, nezle olmuş.`]) }];
    P.cag = C; return P;
  };

  const haritaDoc = (P, yerler, o = {}) => ({ t: 'harita', ad: 'Harita', ev: yerler.map(([p, y]) => ({ p, y, ad: KISI[p], no: o.no ? P.no[p] : 0 })), tel: o.tel || [], yol: o.yol || 0, on3: o.on3 || 0 });
  // 2. Soluk: yükselteç bir yakada soluğu ters çevirir. Yaka haritada; yükselteç her lambada yer değiştirir, ibresi panoda
  G[1] = (r) => {
    const P = taban(r), T = torbalar(r), q = r.kar(dizi(12)), yer = []; q.forEach((p, i) => { yer[p] = i; }); const W = r.kar(q.slice(0, 6)), E = r.kar(q.slice(6));
    const in5 = r.kar([1, 1, 0, 0, r.n(2)]), tur = in5.map((h) => { const y = r.n(2), am = r.n(2); return [y, y === am ? 1 - h : h, am]; }), ters = tur.filter(([y, , am]) => y === am).length; // yükselteçli çağrı
    if (ters < 2 || ters > 3 || new Set(tur.map((t) => t[0])).size < 2 || new Set(tur.map((t) => t[2])).size < 2 || new Set(tur.map((t) => t[1])).size < 2) return null; const ar = tur.map(([y]) => (y ? E : W).pop()), ist = r.kar(q.filter((p) => !ar.includes(p)));
    P.cag = tur.map(([y, sol, am], i) => { const p = ar[i], w = ist[i], ins = !!in5[i]; return cagri({ lam: P.no[p], kim: p, ist: w, dog: ins ? P.no[w] : 0, hane: ins ? p : w, ser: soyle(r, T, KISI[p], [T.laf(), T.laf()].slice(0, 1 + r.n(2)), KISI[w], { soluk: sol, parazit: 1 + r.n(2) }), neden: `${KISI[p]} ${YAKA[y]} yakasında, yükselteç ${y === am ? 'o yakada açıktı' : 'karşı yakada açıktı'}. ${sol ? 'Soluk vardı' : 'Soluk yoktu'}: ${ins ? 'insandı' : 'insan değildi'}.` }); });
    P.am = tur.map((t) => t[2]); P.A = [{ t: 'gosterge', ad: 'Yükselteç', yon: -1, sat: ['İbre, seçtiğin lambayla birlikte oynar.'] }]; P.B = [haritaDoc(P, q.map((p, i) => [p, i]), { yol: 1 })]; return P;
  };

  // 3. Dünkü Cümle: iki kişi ikişer kez arar, biri tek. Dünkü sözü kelimesi kelimesine söyleyen odur. Dünkü şeritler iki masaya bölünmüştür;
  // birinin bir sözcüğü yırtıktır, o sözü söyleyenin kim olduğunu ancak ikiz arayanın insan çıkması gösterir (en çok biri kendisidir)
  G[2] = (r) => {
    const P = taban(r), T = torbalar(r), q = r.kar(dizi(12)), [a, b, c, ...kal] = q, b8 = r.kar(dizi(D.CUMLE.length)).slice(0, 10), L = {}; b8.forEach((i, k) => { const v = r.kar([0, 1, 2]), n = k < 2 ? 2 : 1; L[i] = { var: v.slice(0, n), bos: v.slice(n) }; });
    const ciftI = r.kar([1, 1, 0]), kisi = [a, a, b, b, c], ins = []; // çiftlerde en çok bir insan
    for (const k of [0, 1]) { const x = ciftI[k] ? r.n(2) : 2; ins.push(x === 0, x === 1); } ins.push(!!r.n(2)); const say = ins.filter(Boolean).length, ikiz = [0, 1].filter((k) => ins[2 * k] !== ins[2 * k + 1]); if (say < 2 || say > 3 || !ikiz.length) return null;
    const yk = r.sec(ikiz), yo = ins[2 * yk] ? 2 * yk + 1 : 2 * yk, lamlar = r.kar([a, b, c, ...kal.slice(0, 4)]), ilk = r.kar(b8), ist = r.kar(kal.slice(4)), S = [[], []]; // S: masalardaki dünkü şeritler
    const om = r.kar([0, 1, r.n(2)]); let z = 0; const C = dizi(5).map((i) => {
      const p = kisi[i], h = ins[i], x = ilk[2 * i], y = ilk[2 * i + 1], sv = h ? r.sec(L[x].bos) : r.sec(L[x].var), s1 = D.cum(D.CUMLE, x, sv), s2 = D.cum(D.CUMLE, y, r.sec(L[y].bos)), w = ist[i < 2 ? 0 : i < 4 ? 1 : 2]; if (!h) { L[x].var = L[x].var.filter((v) => v !== sv); S[om[z++]].push(i === yo ? `${D.CUMLE[x][0]}(yırtık)${D.CUMLE[x][2]}` : s1); }
      return cagri({ lam: P.no[lamlar[i]], kim: p, ist: w, dog: h ? P.no[w] : 0, hane: h ? p : w, yirtik: i === yo ? 1 : 0, ser: soyle(r, T, KISI[p], r.n(2) ? [s1, s2] : [s2, s1], KISI[w], { soluk: 1 }), neden: h ? 'Sözleri dünküne benziyordu ama aynısı değildi. İnsandı.' : i === yo ? `“${s1}” Yırtık şeritteki söz buydu: öteki ${KISI[p]} insandı, ikisi birden olamaz.` : `“${s1}” Bu cümle dün gece de söylendi, kelimesi kelimesine.` });
    });
    const art = r.kar(b8.flatMap((i) => L[i].var.map((v) => D.cum(D.CUMLE, i, v)))); art.forEach((t) => S[S[0].length < 5 ? 0 : 1].push(t)); P.cag = r.kar(C);
    const dun = (m) => [{ t: 'not', ad: 'Dünkü şeritler', sat: r.kar(S[m]).map((x) => `“${x}”`) }]; P.A = dun(0); P.B = dun(1); return P;
  };

  // 4. Fırtına: tel sırasında komşu üç çift hat birbirine karışmış; arayanlardan biri o
  const ESLEME = []; { const kur = (i, M) => { if (M.length === 3) { ESLEME.push(M); return; } for (let j = i; j < 11; j++) kur(j + 2, [...M, j]); }; kur(0, []); }
  // sg(M, yer): hattın öbür ucu
  const karsi = (M, y) => (M.includes(y) ? y + 1 : M.includes(y - 1) ? y - 1 : y);
  function firtinaCoz(ca, ziller) { // ca: [lamba yeri, iddia yeri, aranan yeri]; ziller: [yer, yanan yer]
    const W = []; for (const M of ESLEME) { if (!ziller.every(([a, b]) => karsi(M, a) === b)) continue; const ters = ca.map((c, i) => (karsi(M, c[0]) !== c[1] ? i : -1)).filter((i) => i >= 0); if (ters.length === 1) W.push([M, ters[0]]); } return W;
  }
  const firtinaKarar = (ca, [M, f]) => ca.map((c, i) => (i === f ? -1 : karsi(M, c[2]))).join();
  function firtinaZil(ca) { return (W, zil) => { let en = null; for (let y = 0; y < 12; y++) { const g = {}; for (const w of W) { const k = karsi(w[0], y); (g[k] = g[k] || new Set()).add(firtinaKarar(ca, w)); } const p = Math.max(...Object.values(g).map((x) => x.size)); if (!en || p < en[0]) en = [p, y]; } return en[1]; }; }
  G[3] = (r) => {
    const P = taban(r), T = torbalar(r, 1), q = r.kar(dizi(12)), yer = []; q.forEach((p, i) => { yer[p] = i; }); const M = r.sec(ESLEME), S = r.kar(dizi(12)), ar = S.slice(0, 5), f = r.n(5), ist = S.slice(5, 10);
    const ca = ar.map((y, i) => [karsi(M, y), y, ist[i]]); { const y = r.n(12); if (y === karsi(M, ca[f][1]) || ca.some((c, i) => i !== f && c[0] === y)) return null; ca[f][0] = y; } if (new Set(ca.map((c) => c[0])).size < 5) return null;
    if (ar.filter((y, i) => i !== f && karsi(M, y) !== y).length < 2) return null;
    let W = firtinaCoz(ca, []); const say = (w) => new Set(w.map((x) => firtinaKarar(ca, x))).size; if (say(W) < 4) return null; const sec = firtinaZil(ca), Z = [];
    for (let k = 0; k < 2 && say(W) > 1; k++) { const y = sec(W, Z); Z.push([y, karsi(M, y)]); W = firtinaCoz(ca, Z); } if (say(W) !== 1) return null;
    { let bos = 0; for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) for (let c = b + 1; c < 5; c++) if (say(firtinaCoz(ca, [a, b, c].map((i) => [ca[i][2], karsi(M, ca[i][2])]))) > 1) bos++; if (bos > 2) return null; } // aranan hatların hangi üçü çaldırılırsa çaldırılsın çoğu kez çözülsün
    P.sg = {}; dizi(12).forEach((y) => { P.sg[P.no[q[y]]] = P.no[q[karsi(M, y)]]; }); P.zil = 3; /* en iyi iki zil yeter, üçüncüsü pay */
    P.cag = ca.map(([ly, cy, wy], i) => { const p = q[cy], w = q[wy], h = i !== f; return cagri({ lam: P.no[q[ly]], kim: p, ist: w, dog: h ? P.sg[P.no[w]] : 0, hane: h ? p : w, ser: soyle(r, T, KISI[p], [T.laf()], KISI[w], { soluk: 1, parazit: 2 }), neden: h ? (karsi(M, wy) !== wy ? `${hatta(P, w)} Fırtına onu ${P.sg[P.no[w]]} numarayla karıştırmıştı.` : `${hatta(P, w)} Bu hat karışmamıştı.`) : `${KISI[p]} o lambadan arayamazdı: ${ly === cy ? 'kendi hattı karışmıştı' : 'iki hat karışmış olamaz'}.` }); });
    P.A = []; P.B = [haritaDoc(P, q.map((p, i) => [p, i]), { yol: 1 })]; return P;
  };

  // ---- Bölünmüş çizge (5 ve 11) ----
  const uzaklik = (E, a) => { const u = { [a]: 0 }, s = [a]; for (let i = 0; i < s.length; i++) for (const [x, y] of E) { const k = x === s[i] ? y : y === s[i] ? x : -1; if (k >= 0 && u[k] === undefined) { u[k] = u[s[i]] + 1; s.push(k); } } return u; };
  const komsu = (E, a) => E.filter((e) => e.includes(a)).map(([x, y]) => (x === a ? y : x));
  const TURAZ = 3, ADIM = 5;
  const isit = (E, a) => { const u = uzaklik(E, a); u[a] = 1; return u; }; // dinleyen, bulunduğu ev ile komşu evi ayıramaz
  function avBot(N, E, yol) { // en iyi dinleyen ikili kaçıncı adımda yakalar
    const U = {}; N.forEach((n) => { U[n] = isit(E, n); }); let B = N.map((n) => [-1, n]); const din = [];
    for (let k = 0; k < ADIM; k++) {
      let en = null; for (const j of N) { if (din.includes(j)) continue; const g = {}; B.forEach(([, c]) => { (g[U[j][c]] = g[U[j][c]] || new Set()).add(c); }); const v = Object.values(g).reduce((a, x) => a + x.size * x.size, 0); if (!en || v < en[0]) en = [v, j]; }
      din.push(en[1]); const d = U[en[1]][yol[k]]; B = B.filter(([, c]) => U[en[1]][c] === d); if (new Set(B.map((b) => b[1])).size === 1) return k + 1;
      const Y = new Map(); for (const [p, c] of B) for (const n of komsu(E, c)) if (n !== p) Y.set(c + ',' + n, [c, n]); B = [...Y.values()];
    } return 0;
  }
  G[4] = (r) => {
    const P = taban(r), at = r.kar(dizi(12)).slice(0, 3), N = dizi(12).filter((y) => !at.includes(y)), aday = [...TEL, ...CAPRAZ].filter((e) => e.every((y) => N.includes(y))), E = r.kar(aday).slice(0, 12); if (E.length < 11) return null;
    if (N.some((y) => komsu(E, y).length < 2 || komsu(E, y).length > 4) || Object.keys(uzaklik(E, N[0])).length < 9) return null; const EA = E.slice(0, 5), EB = E.slice(5), q = r.kar(dizi(12)); if (new Set(EA.flat()).size < 7) return null;
    const yol = dizi(TURAZ).map(() => { const Y = [r.sec(N)]; let p = -1; for (let i = 0; i < ADIM; i++) { const k = komsu(E, Y[i]).filter((n) => n !== p); p = Y[i]; Y.push(r.sec(k)); } return Y; }); const kac = yol.map((y) => avBot(N, E, y)); if (kac.some((k) => k < 2 || k > 4)) return null;
    P.dugum = N; P.no2y = {}; P.y2no = {}; N.forEach((y) => { P.no2y[P.no[q[y]]] = y; P.y2no[y] = P.no[q[y]]; }); P.yk = q; P.tel = E; P.kac = kac; P.yol = yol; P.U = {}; N.forEach((n) => { P.U[n] = isit(E, n); });
    P.telA = EA.map(([a, b]) => [P.y2no[a], P.y2no[b]]); P.cag = []; P.A = []; P.B = [haritaDoc(P, N.map((y) => [q[y], y]), { no: 1, tel: EB })]; return P;
  };

  // 6. Sesi Olmayan: evet hayır vuruşları; o, üçüncü soruda şaşar. Kalan evlerin yanıtı karışıksa üç vuruş verir: hiçbir evin yanıtı değildir
  const SORHAK = 3, uyan = (P, ses, S) => P.oz.map((o, p) => p).filter((p) => P.oz[p][5] === ses && S.every(([k, c]) => P.oz[p][k] === c));
  function vurus(P, i, sorular) { // sorulan soruların yanıtları (1 evet, 0 hayır, 2 ne evet ne hayır)
    const c = P.cag[i], S = []; sorular.forEach((k, j) => { let v = P.oz[c.kim][k]; if (!c.dog && j === 2) { const u = uyan(P, c.ses, S), e = u.filter((p) => P.oz[p][k] === 1).length; v = e === 0 ? 1 : e === u.length ? 0 : 2; } S.push([k, v]); }); return S.map((x) => x[1]);
  }
  function soruPlan(P, ses) { // iki soruda tek eve inen, üçüncüyle doğrulanan plan
    for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) if (new Set(uyan(P, ses, []).map((p) => P.oz[p][a] * 2 + P.oz[p][b])).size === 4) return [a, b, [0, 1, 2, 3, 4].find((k) => k !== a && k !== b)]; return null;
  }
  G[5] = (r) => {
    const P = taban(r), q = r.kar(dizi(12)), ses = r.kar([0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2]), yer = []; q.forEach((p, i) => { yer[p] = i; }); P.oz = dizi(12).map((p) => [dogu(yer[p]), r.n(2), r.n(2), r.n(2), r.n(2), ses[p]]);
    for (const s of [0, 1, 2]) { const u = uyan(P, s, []); if (new Set(u.map((p) => P.oz[p].join())).size < 4 || !soruPlan(P, s)) return null; } for (let k = 0; k < 5; k++) { const t = P.oz.reduce((a, o) => a + o[k], 0); if (t < 4 || t > 8) return null; }
    const S = r.kar([0, 1, 2, r.n(3)]), sah = r.kar([1, 1, 0, 0]), ev = []; P.cag = S.map((s, i) => { const p = r.sec(uyan(P, s, []).filter((x) => !ev.includes(x))); ev.push(p); return cagri({ lam: P.no[p], gizli: 1, kim: p, ses: s, dog: sah[i] ? 0 : P.no[p], hane: p, ser: [['k'], ['f', D.SES[s]], ['k']], neden: '' }); });
    P.ek = 2; P.A = []; P.B = [{ t: 'tablo', ad: 'Ev kayıtları', bas: [...D.OZEL, 'evde duyulan'], sat: r.kar(dizi(12)).map((p) => [KISI[p], ...P.oz[p].slice(0, 5), D.SES[P.oz[p][5]]]) }]; return P;
  };
  function vurusNeden(P, i, sor) { // gerekçe, sorulan soruların gösterdiğiyle çelişmesin
    const c = P.cag[i], v = vurus(P, i, sor), u = uyan(P, c.ses, sor.map((k, j) => [k, v[j]])); if (c.dog) return `Arayan ${ek(KISI[c.kim], 'in')} evindeydi, ${c.dog} numara.${u.length > 1 ? ' Yanıtlara başka ev de uyuyordu, bir soru daha ayırırdı.' : ''}`;
    return sor.length < SORHAK ? 'Arayan bir evde değildi. Üç soru sorulsaydı yanıtlar hiçbir eve uymayacaktı.' : v.includes(2) ? 'Üç vuruş hiçbir evin yanıtı değildir. Arayan bir evde değildi.' : 'Yanıtların hepsini tutan bir ev yoktu. Arayan bir evde değildi.';
  }

  // 7. Masanızı Bilen: insan masaların eski hâlini, o şimdiki hâlini anlatır; çağrıların bir kısmı defter masasına gelir
  G[6] = (r) => {
    const P = taban(r), T = torbalar(r), q = r.kar(dizi(12)), eski = [0, 1].map(() => dizi(6).map(() => r.n(2))), simdi = [0, 1].map((m) => { const d = r.kar([1, 1, 1, 0, 0, 0]); return eski[m].map((v, e) => (d[e] ? 1 - v : v)); });
    const hal = [simdi], don = []; for (let k = 0; k < 5; k++) { const m = k % 2 ? 1 : 0, e = r.n(6), y = hal[k].map((a) => a.slice()); y[m][e] = 1 - y[m][e]; don.push([m, e]); hal.push(y); }
    const ins = r.kar([1, 0, r.n(2), 1, 0]), ev = r.kar([0, 1, 0, 1, r.n(2)]), C = []; if (ev[0]) ev.reverse(); if (ev[0]) return null; const cift = new Set();
    for (let k = 0; k < 5; k++) { // iki sözden yalnız birinin eşyası değişmiş: hangisi olduğunu tek masa bilemez
      const H = hal[k], de = [0, 1].map((m) => dizi(6).filter((e) => H[m][e] !== eski[m][e])), ay = [0, 1].map((m) => dizi(6).filter((e) => H[m][e] === eski[m][e])), z = k < 2 ? k : r.n(2); if (!de[z].length || !ay[1 - z].length) return null;
      const e1 = r.sec(de[z]), e2 = r.sec(ay[1 - z]), K = ins[k] ? eski : H, s1 = D.esyaSoz(z, e1, K[z][e1]), s2 = D.esyaSoz(1 - z, e2, K[1 - z][e2]), p = q[k], w = q[5 + k]; if (cift.has(z + '' + e1)) return null; cift.add(z + '' + e1);
      C.push(cagri({ ev: ev[k], lam: P.no[p], kim: p, ist: w, dog: ins[k] ? P.no[w] : 0, hane: ins[k] ? p : w, ser: soyle(r, T, KISI[p], r.n(2) ? [s1, s2] : [s2, s1], KISI[w], { soluk: 1 }), neden: `${D.MASA[z]} ${D.ESYA[e1][0]} fotoğrafta ${D.ESYA[e1][1 + eski[z][e1]]}, çağrı sırasında ${D.ESYA[e1][1 + H[z][e1]]}. Arayan ${ins[k] ? 'eskisini' : 'şimdikini'} anlattı.` }));
    }
    P.eski = eski; P.hal = hal; P.cag = C; { const bos = r.kar([0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1]), D7 = Array(12).fill(-1); C.forEach((c) => { D7[c.ist] = 1 - c.ev; }); const sy = [0, 1].map((m) => D7.filter((x) => x === m).length); for (let p = 0; p < 12; p++) if (D7[p] < 0) { let m = bos.pop(); if (sy[m] >= 6) m = 1 - m; D7[p] = m; sy[m]++; } P.def = D7; /* numara hep dinlemeyen masada */ } P.A = [{ t: 'foto', ad: 'Eski fotoğraf: defter masası', masa: 1, h: eski[1] }]; P.B = [{ t: 'foto', ad: 'Eski fotoğraf: pano masası', masa: 0, h: eski[0] }]; return P;
  };

  // 8. İki Yalancı: altı arayan, iki yalancı. Çağrıların yarısı panoya, yarısı deftere gelir; her masada ayrıca öteki masanın arayanlarından iki fiş durur
  const SOZ = [(x) => `${x} gerçekten kendisi.`, (x) => `${x} kendisi değil.`, (x, y) => `${x} ile ${y}: en az biri kendisi değil.`, (x, y) => `${D.da(x)} ${D.da(y)} kendisi.`, (x, y) => `${x} ile ${y}: yalnız biri kendisi.`];
  const sozD = ([t, x, y], L) => { const a = L.includes(x), b = L.includes(y); return [!a, a, a || b, !a && !b, a !== b][t]; }, IKI = []; for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) IKI.push([i, j]);
  const yalanUyar = (S, L) => S.every(([k, s]) => sozD(s, L) !== L.includes(k));
  G[7] = (r) => {
    const P = taban(r), T = torbalar(r), q = r.kar(dizi(12)), L = r.sec(IKI), ev = r.kar([0, 0, 0, 1, 1, 1]), S = [[], []], gece = [];
    const soz = (k) => { for (let d = 0; d < 30; d++) { const o = r.kar(dizi(6).filter((x) => x !== k)), c = [r.sec([0, 1, 2, 2, 3, 4, 4]), Math.min(o[0], o[1]), Math.max(o[0], o[1])]; if (c[0] < 2) c[2] = c[1] = o[0]; if (sozD(c, L) === !L.includes(k)) return c; } return null; };
    for (let k = 0; k < 6; k++) { gece[k] = soz(k); if (!gece[k]) return null; S[ev[k]].push([k, gece[k]]); } const fis = [0, 1].map((m) => r.kar(dizi(6).filter((k) => ev[k] !== m)).slice(0, 2).map((k) => [k, soz(k)])); if (fis.flat().some(([, s]) => !s)) return null; fis.forEach((F, m) => S[m].push(...F));
    if (new Set([...S[0], ...S[1]].map((x) => x.join())).size < 10) return null; const say = (X) => IKI.filter((l) => yalanUyar(X, l)).length; if (say([...S[0], ...S[1]]) !== 1 || say(S[0]) < 3 || say(S[1]) < 3) return null;
    const ad = (k) => KISI[q[k]], met = ([t, x, y]) => SOZ[t](ad(x), ad(y)), ist = r.kar(q.slice(6)); P.def = Array(12).fill(-1); ist.forEach((w, k) => { P.def[w] = 1 - ev[k]; }); r.kar([0, 0, 0, 1, 1, 1]).forEach((m, k) => { P.def[q[k]] = m; }); // aranan numara hep dinlemeyen masada
    P.yal = L; P.soz = S; P.cag = dizi(6).map((k) => { const h = !L.includes(k), w = ist[k]; return cagri({ ev: ev[k], lam: P.no[q[k]], kim: q[k], ist: w, dog: h ? P.no[w] : 0, hane: h ? q[k] : w, ser: soyle(r, T, ad(k), [met(gece[k])], KISI[w], { soluk: 1 }), neden: `${ad(k)} ${h ? 'doğru' : 'yalan'} söylüyordu.` }); });
    P.acik = `Yalancılar ${ad(L[0])} ile ${ad(L[1])} adını kullananlardı.`; const fd = (m) => [{ t: 'not', ad: m ? 'Akşam fişleri' : 'Gündüz fişleri', sat: fis[m].map(([k, s]) => `${ad(k)}: “${met(s)}”`) }]; P.A = fd(0); P.B = fd(1); return P;
  };

  // 9. Eski Çağrı: arayan geçmişten. Olaylar yılı, yıl da numarayı verir; olayları çelişen odur
  G[8] = (r) => {
    const P = taban(r), T = torbalar(r), O = r.kar(dizi(D.OLAY.length)).slice(0, 8), yil = {}; { let y = 1903 + r.n(4); for (const o of O) { yil[o] = y; y += 3 + r.n(4); } } const mas = r.kar([0, 0, 0, 0, 1, 1, 1, 1]), kimde = {}; O.forEach((o, i) => { kimde[o] = mas[i]; });
    const q = r.kar(dizi(8)), ar = q.slice(0, 4), is = r.kar(dizi(8)).slice(0, 5), H = {}, Y0 = yil[O[0]], Y1 = yil[O[7]], sah = r.kar([1, 0, 0, r.n(2)]), C = [];
    const nerede = (w, y) => H[w].n[y < H[w].y[0] ? 0 : y < H[w].y[1] ? 1 : 2]; for (const w of is) { const a = Y0 + 3 + r.n(9), b = a + 8 + r.n(9); if (b >= Y1 - 1) return null; let n = null; for (let d = 0; d < 40 && !n; d++) { n = r.kar(dizi(12)).slice(0, 3).map((x) => x + 1); H[w] = { n, y: [a, b] }; for (let y = Y0; y <= Y1 && n; y++) for (const v of is) if (v !== w && H[v] && nerede(v, y) === nerede(w, y)) { n = null; break; } } if (!n) return null; } // aynı yıl bir numara iki kişide olmaz
    const don = (w, lo, hi) => { const [a, b] = H[w].y, s = []; if (lo < a) s.push(0); if (hi > a && lo < b) s.push(1); if (hi > b) s.push(2); return s; }; // lo ile hi arasına değen dönemler
    for (let k = 0; k < 4; k++) {
      const w = is.find((x) => x !== ar[k] && !C.some((c) => c.w === x)); if (w === undefined) return null; let ok = null;
      for (let d = 0; d < 60 && !ok; d++) {
        if (sah[k]) { const x = r.kar(O), e1 = x[0], e2 = x.find((o) => kimde[o] !== kimde[e1] && yil[o] < yil[e1]); if (e2 === undefined) continue; const e3 = x.find((o) => o !== e1 && o !== e2), F = [[e1, 1], [e2, 0], [e3, yil[e3] < yil[e1] ? 1 : 0]]; ok = { F, lo: yil[e1], hi: yil[e2], e1, e2 }; } else {
          const y = Y0 + 1 + r.n(Y1 - Y0 - 1); if (O.some((o) => yil[o] === y) || H[w].y.some((v) => v === y)) continue; const on = O.filter((o) => yil[o] < y), so = O.filter((o) => yil[o] > y); if (!on.length || !so.length) continue; const e1 = on[on.length - 1 - (on.length > 1 ? r.n(2) : 0)], e2 = so[so.length > 1 ? r.n(2) : 0]; if (kimde[e1] === kimde[e2]) continue;
          const e3 = r.sec(O.filter((o) => o !== e1 && o !== e2)), F = [[e1, 1], [e2, 0], [e3, yil[e3] < y ? 1 : 0]], bak = (g) => { const f = F.filter(([o]) => g < 0 || kimde[o] === g); return don(w, Math.max(0, ...f.filter((x) => x[1]).map(([o]) => yil[o])), Math.min(9999, ...f.filter((x) => !x[1]).map(([o]) => yil[o]))); };
          const tam = bak(-1); if (tam.length !== 1 || bak(0).length < 2 || bak(1).length < 2) continue; ok = { F, y, lo: yil[e1], hi: yil[e2], don: tam[0] };
        }
      }
      if (!ok) return null; C.push({ w, ...ok });
    }
    P.eskiHat = is.map((w) => ({ w, ...H[w] })); const lam = []; // arayan defterde kayıtlıysa lambası o yılki numarasıdır; kayıtlı değilse o yıl kimsenin olmayan bir numara
    for (let k = 0; k < 4; k++) { const p = ar[k], y = C[k].y; let A = is.includes(p) ? (sah[k] ? H[p].n : [nerede(p, y)]) : dizi(12).map((x) => x + 1).filter((n) => sah[k] || !is.some((w) => nerede(w, y) === n)); A = A.filter((n) => !lam.includes(n)); if (!A.length) return null; lam.push(r.sec(A)); }
    const hn = r.kar(dizi(12)); P.yil = yil; P.kimde = kimde;
    P.cag = C.map((c, k) => cagri({ lam: lam[k], kim: -1, ad: ESKI[ar[k]], w: c.w, ist: -1, dog: sah[k] ? 0 : H[c.w].n[c.don], hane: hn[k], ser: soyle(r, T, ESKI[ar[k]], r.kar(c.F).map(([o, s]) => D.OLAY[o][1 + s]), ESKI[c.w], { soluk: 1, parazit: 2 }), neden: sah[k] ? `${D.OLAY[c.e2][0]}: ${c.hi}. ${D.OLAY[c.e1][0]}: ${c.lo}. İkisini birden yaşayan bir gece yok.` : `Arayan ${c.lo} ile ${c.hi} arasında bir geceden arıyordu. O gece ${ek(ESKI[c.w], 'in')} numarası ${H[c.w].n[c.don]} idi.`, yil: c.y || 0 }));
    const takvim = (g) => O.filter((o) => kimde[o] === g).map((o) => `${yil[o]}  ${D.OLAY[o][0]}.`); P.A = [{ t: 'not', ad: 'Duvar takvimi', sat: takvim(0) }]; P.B = [{ t: 'not', ad: 'Belediye yıllığı', sat: takvim(1) }]; return P;
  };

  // 10. Açığı Neydi: kural dünkü altı örnekten çıkarılır (şeritteki bir işaret ile evin bir özelliği)
  const KURAL = []; for (const i of [0, 1, 2]) for (const j of [0, 1, 2]) for (const k of [0, 1]) KURAL.push([i, j, k]); // o: işaret ile özellik aynıysa (k=1) ya da farklıysa (k=0)
  const oMu = ([i, j, k], a, b) => (a[i] === b[j] ? 1 : 0) === k;
  G[9] = (r) => {
    const P = taban(r), T = torbalar(r), q = r.kar(dizi(12)), oz = dizi(12).map(() => [r.n(2), r.n(2), r.n(2)]), K = r.sec(KURAL), dun = r.kar(dizi(12)).slice(0, 6).map((p) => ({ p, a: [r.n(2), r.n(2), r.n(2)] })); for (let k = 0; k < 3; k++) { const t = oz.reduce((a, o) => a + o[k], 0); if (t < 4 || t > 8) return null; }
    dun.forEach((d) => { d.o = oMu(K, d.a, oz[d.p]); }); if (KURAL.filter((c) => dun.every((d) => oMu(c, d.a, oz[d.p]) === d.o)).length !== 1) return null; const say = dun.filter((d) => d.o).length; if (say < 2 || say > 4) return null;
    const ar = q.slice(0, 6), is = r.kar(q.slice(6)), C = ar.map((p, i) => { const a = [r.n(2), r.n(2), r.n(2)], x = oMu(K, a, oz[p]); return { p, a, x, w: is[i] }; }), sx = C.filter((c) => c.x).length; if (sx < 2 || sx > 4 || C.filter((c) => c.a[0] === (c.x ? 1 : 0)).length < 2) return null; /* eski soluk kuralı bu gece yanıltır */
    if (new Set(C.map((c) => c.a[K[0]] * 2 + (oz[c.p][K[1]]))).size < 3) return null;
    P.kural = K; P.dun = dun; P.oz = oz; P.cag = C.map(({ p, a, x, w }) => { const S = soyle(r, T, KISI[p], [T.laf()], KISI[w], { soluk: a[0], parazit: a[1] ? 1 + r.n(2) : 0 }); if (a[2]) S.push(['s', r.sec(['Bir de şey', 'Bakın, eğer', 'Sakın ona', 'Yalnız siz'])], ['y']); return cagri({ lam: P.no[p], kim: p, ist: w, dog: x ? 0 : P.no[w], hane: x ? w : p, ser: S, neden: x ? `Arayan ${KISI[p]} değildi.` : `${KISI[p]} insandı.` }); });
    P.acik = `Açığı ${ISARET[K[0]]} ile evin ${OZ3[K[1]]} olmasıydı: ${K[2] ? 'ikisi birden varsa ya da ikisi birden yoksa' : 'ikisinden yalnız biri varsa'} oydu.`;
    P.A = [{ t: 'isaret', ad: 'Dünkü şeritler', bas: ISARET, sat: dun.map((d, i) => [`${i + 1}. çağrı`, ...d.a]) }]; P.B = [{ t: 'tablo', ad: 'Ev kayıtları', bas: OZ3, sat: r.kar(dizi(12)).map((p) => [KISI[p], ...oz[p]]) }, { t: 'not', ad: 'Dünkü kararlar', sat: dun.map((d, i) => `${i + 1}. çağrı  ${KISI[d.p]}: ${d.o ? 'oydu' : 'insandı'}.`) }]; return P;
  };
  const ISARET = ['soluk', 'parazit', 'yarım kalan söz'], OZ3 = ['iki katlı', 'bahçeli', 'kuyulu'];

  // 11. On Üçüncü Hat: 13 ile bir ev arasında yol kalmayacak, doktor o eve ulaşacak
  function kesikler(t, en = 1e9) { // hakkı aşmayan bütün kesikler; en: bu kadarı bulununca bırak
    const { tel, sahip, hak } = t, M = Array(14).fill(0); tel.forEach(([a, b]) => { M[a] |= 1 << b; M[b] |= 1 << a; });
    const olur = (K) => { const m = M.slice(); for (const i of K) { const [a, b] = tel[i]; m[a] &= ~(1 << b); m[b] &= ~(1 << a); } let g = 1 << t.hedef, s = g; while (s) { let y = 0; for (let k = 0; k < 14; k++) if (s >> k & 1) y |= m[k]; s = y & ~g; g |= s; } return !(g >> 13 & 1) && !!(g >> t.dok & 1); };
    const alt = (X, k) => { const R = [], g = (i, q) => { R.push(q); if (q.length < k) for (let j = i; j < X.length; j++) g(j + 1, [...q, X[j]]); }; g(0, []); return R.sort((a, b) => b.length - a.length); }, D2 = [0, 1].map((m) => alt(dizi(tel.length).filter((i) => sahip[i] === m), hak[m])), R = [];
    for (const a of D2[0]) for (const b of D2[1]) if (olur([...a, ...b])) { R.push([a, b]); if (R.length >= en) return R; } return R;
  }
  const kesikOlur = (t, K) => { const u = uzaklik(t.tel.filter((_, i) => !K.includes(i)), t.hedef); return u[13] === undefined && u[t.dok] !== undefined; };
  function kesitler(E, N, hedef, dok, n) { // 13'ü hedeften ayıran, doktoru bırakan en çok n telli bütün kesitler (tel sahibi gözetilmez)
    const D3 = N.filter((y) => y !== hedef && y !== dok), R = new Map(); for (let m = 0; m < 1 << D3.length; m++) { const A = new Set([hedef, dok, ...D3.filter((_, i) => m >> i & 1)]), K = []; E.forEach(([a, b], i) => { if (A.has(a) !== A.has(b)) K.push(i); }); if (K.length <= n && !R.has(K.join()) && kesikOlur({ tel: E, hedef, dok }, K)) R.set(K.join(), K); } return [...R.values()];
  }
  G[10] = (r) => {
    const P = taban(r), q = r.kar(dizi(12)), yd = q.indexOf(10), tur = []; P.yk = q; P.y2no = q.map((p) => P.no[p]);
    const ters = r.n(2); for (const hak of [[1, 1], ters ? [1, 2] : [2, 1], ters ? [2, 1] : [1, 2]]) {
      let ok = null; for (let d = 0; d < 400 && !ok; d++) {
        const uc = tur.length, kac = uc ? 8 : 7, uclar = r.kar([3, 4, 7, 8]).slice(0, uc ? 4 : 3), N = [...new Set([yd, ...uclar, ...r.kar(dizi(12))])].slice(0, kac), aday = [...TEL, ...CAPRAZ].filter((e) => e[0] + ',' + e[1] !== '3,8' && e.every((y) => N.includes(y))), on3 = uclar.slice(); // 13'ün teli toplam haktan çok
        const E = [...r.kar(aday).slice(0, [7, 8, 9][uc]), ...on3.map((y) => [13, y])]; if (E.length < [9, 11, 12][uc]) continue; /* en az */ const hedef = r.sec(N.filter((y) => y !== yd && !on3.includes(y) && !tur.some((t) => t.hedef === y))); if (hedef === undefined || Object.keys(uzaklik(E, 13)).length < N.length + 1) continue;
        const top = hak[0] + hak[1], KS = kesitler(E, N, hedef, yd, top); if (!KS.length || KS.some((K) => K.length < top)) continue; const on = (i) => E[i][0] === 13, he = (i) => E[i].includes(hedef), KU = KS.filter((K) => !K.every(on) && !K.every(he)); if (!KU.length) continue; let pay = null, K = null; for (let e = 0; e < 8 && !pay; e++) { K = r.kar(r.sec(KU)); pay = [K.slice(0, hak[0]), K.slice(hak[0])]; if (pay.some((X) => X.every(on))) pay = null; } // yalnız 13'ün ya da yalnız hedefin telleri yetmez; her masa 13'e değmeyen bir tel keser
        if (!pay) continue; const kalan = r.kar(E.map((_, i) => i).filter((i) => !K.includes(i))), sahip = []; pay.forEach((X, m) => X.forEach((i) => { sahip[i] = m; })); let bir = (E.length >> 1) - hak[0]; kalan.forEach((i) => { sahip[i] = bir-- > 0 ? 0 : 1; });
        const t = { N, tel: E, sahip, hedef, dok: yd, hak }; if (new Set(sahip.slice(-on3.length)).size < 2) continue; const c = kesikler(t, 2); if (c.length !== 1) continue; t.coz = c[0]; ok = t;
      } if (!ok) return null; tur.push(ok);
    }
    P.tur = tur; P.cag = []; P.A = []; P.B = [haritaDoc(P, [], { no: 1, on3: 1 })]; return P;
  };

  // 12. Son Nöbet: iki kâğıttan biri sahte. İkinci yarıda şerit defter masasına, numaralar panoya geçer
  G[11] = (r) => {
    const P = taban(r), T = torbalar(r), q = r.kar(dizi(12)), yer = []; q.forEach((p, i) => { yer[p] = i; }); const sahte = r.n(2), pol = r.n(2), ars = [[], []], kag = [[], []];
    // m masasının kâğıdı öteki masadaki arşivle sınanır
    const V = dizi(8).map(() => r.kar([0, 1, 2])), soz = (i, k) => D.cum(D.NOTCUM, i, V[i][k]); // V[i]: [pano arşivindeki, defter arşivindeki, hiçbirinde olmayan hâli]
    for (const m of [0, 1]) { const B = r.kar(dizi(8)), od = B.slice(0, 6); ars[1 - m] = r.kar(od).map((i) => soz(i, 1 - m)); kag[m] = r.kar(od.slice(0, 3).map((i, k) => soz(i, sahte === m && k === 0 ? 1 - m : 2))); }
    const kural = (p) => `${p ? 'Doğu' : 'Batı'} yakasında soluğu duyulan, ${p ? 'batı' : 'doğu'} yakasında duyulmayan odur.`, W = r.kar(q.slice(0, 6)), E = r.kar(q.slice(6)), tur = r.kar([[0, 0], [0, 1], [1, 0], [1, 1]]), ar = tur.map(([y]) => (y ? E : W).pop()), is = r.kar([...W, ...E]);
    P.sahte = sahte; P.pol = pol; P.kagit = [0, 1].map((m) => ({ kural: kural(m === sahte ? 1 - pol : pol), soz: kag[m] }));
    P.cag = tur.map(([y, sol], i) => { const p = ar[i], w = is[i], o = (pol ? y === sol : y !== sol); return cagri({ ev: i < 2 ? 0 : 1, lam: P.no[p], kim: p, ist: w, dog: o ? 0 : P.no[w], hane: o ? w : p, ser: soyle(r, T, KISI[p], [T.laf()], KISI[w], { soluk: sol }), neden: `${KISI[p]} ${YAKA[y]} yakasında, ${sol ? 'soluğu duyuluyordu' : 'soluğu duyulmuyordu'}: ${o ? 'insan değildi' : 'insandı'}.` }); }); P.acik = `Sahte kâğıt ${sahte ? 'defter' : 'pano'} masasındaydı.`;
    const kg = (m) => ({ t: 'not', ad: 'Sendeki nöbet kâğıdı', kagit: 1, sat: [P.kagit[m].kural, ...P.kagit[m].soz] }), ar2 = (m) => ({ t: 'not', ad: 'Eski kâğıtlar', sat: ars[m].map((x) => `“${x}”`) });
    P.A = [kg(0), ar2(0)]; P.B = [kg(1), ar2(1), haritaDoc(P, q.map((p, i) => [p, i]), { yol: 1 })]; return P;
  };

  // Tohumdan bilmece: hep aynı sonuç, hep bir sonuç
  const bellek = new Map(); let deneme = 0;
  function kur(g, sd) { const ad = g + ':' + sd; let P = bellek.get(ad); if (P) return P; for (let d = 0; d < 4000 && !P; d++) { deneme = d + 1; P = G[g](Zar(Math.imul(sd + 1, 7919) + Math.imul(d, 104729))); } for (let d = 0; !P; d++) P = G[g](Zar(d)); /* yedek: her gecede ilk tohumlardan biri tutar (testte denenir) */ P.g = g; P.deneme = deneme; if (bellek.size > 8) bellek.delete(bellek.keys().next().value); bellek.set(ad, P); return P; }
  const api = { Zar, kur, YER, ON3, TEL, dogu, YAKA, karsi, ESLEME, uzaklik, komsu, avBot, vurus, vurusNeden, SORHAK, uyan, soruPlan, kesikler, kesikOlur, TURAZ, ADIM, ISARET, OZ3, IKI, KURAL, G };
  root.SantralUret = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
