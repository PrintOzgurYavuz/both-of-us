// Kiracılar kuralı. Bina altı yol taşır; kiracı yayar, tepki verir, istemez ya da ister. Gün ilk şikâyette durur.
// Yapı (def): plan 'DMDAD' (D daire sütunu, M merdiven, A aydınlık), d [[kat, sütun, en]], kal keçeli döşeme (dairenin altı), ince [[a, b]] ince duvar, pen aydınlığa penceresi olanlar,
//   boru [[daire...]], gun daire başına dilim maskesi, sol / sag balkonlu katlar, dam çatıdan geçiş, asan asansör, duk [{ f, e }] dükkân, dis [[yol, dilim, [daireler]]] dışarıdan gelen,
//   cif iki kişilik daireler, kece keçe serilebilecek döşemeler, sart sözleşme maddesi hakkı, dedi tepkileri Kapıcı bilir, giz bilinmeyenler, ters: yolun bilgisini öteki rol tutar, z dilim sayısı
// Kiracı (def.k): p kişi, s anahtarı taşıyan, e [[yol, dilim]], r [[gelen yol, yaydığı yol]], n [[ister mi, yol, dilim, kim]], yok evde olmadığı dilimler
(function (root) {
  const SES = 0, KOKU = 1, SU = 2, GUNES = 3, ADIM = 4, KEDI = 5, TIP = 6, YOK = 31, BAS = 56, ADM = 52, SONU = 74; // bir dilimin girişi, bir halkanın süresi, çıkışı (kare)
  function build(def, yerel) {
    const L = { def, yerel: !!yerel, n: def.d.length, m: def.k.length, z: def.z || 4, kat: 0 }, n = L.n, D = def.d, P = def.plan, bosl = () => D.map(() => []);
    L.sut = []; P.split('').forEach((c, i) => { if (c === 'D') L.sut.push(i); }); L.kat = Math.max(...D.map((d) => d[0])) + 1;
    const en = (d) => d[2] || 1, kapsar = (d, c) => c >= d[1] && c < d[1] + en(d);
    L.alt = D.map((d) => D.map((_, j) => j).filter((j) => D[j][0] === d[0] - 1 && D[j][1] < d[1] + en(d) && d[1] < D[j][1] + en(D[j]))); L.kal = D.map((_, i) => (def.kal || []).includes(i));
    L.yan = bosl(); for (const [a, b] of def.ince || []) { L.yan[a].push(b); L.yan[b].push(a); }
    L.pen = D.map((_, i) => (def.pen || []).includes(i)); L.ayd = D.map((d) => { for (let c = d[1]; c < d[1] + en(d); c++) { const p = L.sut[c]; if (P[p - 1] === 'A') return p - 1; if (P[p + 1] === 'A') return p + 1; } return -1; });
    L.merd = D.map((d) => { for (let c = d[1]; c < d[1] + en(d); c++) { const p = L.sut[c]; if (P[p - 1] === 'M') return p - 1; if (P[p + 1] === 'M') return p + 1; } return -1; });
    L.kok = D.map((d, i) => (L.pen[i] ? D.map((_, j) => j).filter((j) => L.pen[j] && L.ayd[j] === L.ayd[i] && D[j][0] > d[0]) : []));
    L.boru = bosl(); for (const b of def.boru || []) b.forEach((i) => { L.boru[i] = b.filter((j) => D[j][0] > D[i][0]); });
    L.mer = D.map((d, i) => D.map((_, j) => j).filter((j) => L.merd[j] === L.merd[i] && L.merd[i] >= 0 && D[j][0] < d[0]).sort((a, b) => D[b][0] - D[a][0]));
    const sc = L.sut.length - 1, sol = (def.sol || []).map((k) => D.findIndex((d) => d[0] === k && d[1] === 0)), sag = (def.sag || []).map((k) => D.findIndex((d) => d[0] === k && kapsar(d, sc))); L.balk = D.map((_, i) => (sol.includes(i) ? 1 : 0) | (sag.includes(i) ? 2 : 0));
    const bag = D.map((_, i) => i), kok = (i) => (bag[i] === i ? i : kok(bag[i])), birle = (a, b) => { bag[kok(a)] = kok(b); };
    for (const l of [sol, sag]) for (const a of l) for (const b of l) if (D[a][0] === D[b][0] + 1) birle(a, b); if (def.dam) { const u = (l) => l.find((i) => D[i][0] === L.kat - 1); if (u(sol) >= 0 && u(sag) >= 0) birle(u(sol), u(sag)); }
    L.kedi = D.map((_, i) => (L.balk[i] ? D.map((_, j) => j).filter((j) => j !== i && L.balk[j] && kok(j) === kok(i)) : []));
    L.gun = D.map((_, i) => (def.gun || [])[i] || 0); L.ust = D.map((_, i) => i).filter((i) => D[i][0] === L.kat - 1);
    L.duk = D.map(() => null); for (const u of def.duk || []) L.duk[u.f] = u; L.kap = D.map((_, i) => (L.duk[i] ? 0 : (def.cif || []).includes(i) ? 2 : 1));
    L.e = []; def.k.forEach((k, t) => { (k.e || []).forEach((e, j) => L.e.push([t, 0, j])); (k.r || []).forEach((r, j) => L.e.push([t, 1, j])); }); // sözleşmeyle yasaklanabilen huylar
    L.es = new Map(); return L;
  }
  const yasak = (L, sa, t, tur, j) => sa >= 0 && L.e[sa][0] === t && L.e[sa][1] === tur && L.e[sa][2] === j;
  const evde = (L, t, z) => !((L.def.k[t].yok || 0) >> z & 1);
  // Bir dilim. y kiracı -> daire, ke keçe serilen döşeme, sa yasaklanan huy. gel[t * TIP + yol]: o yolla kimden geldi (kiracı biti, 1024 yapıdan). iz verilirse olay ağacını da yazar.
  function dilim(L, y, ke, sa, z, gel, iz) {
    const { def, n, m } = L, K = def.k, otur = [], ev = new Uint8Array(m * TIP), yankı = new Uint8Array(n), Q = []; for (let i = 0; i < n; i++) otur.push([]); gel.fill(0);
    for (let t = 0; t < m; t++) if (y[t] >= 0 && evde(L, t, z)) otur[y[t]].push(t);
    const yay = (t, f, tip, par, der, kim, ne) => { const e = { t, f, tip, par, der, kim, ne, var: [], kes: [] }; e.no = iz ? iz.push(e) - 1 : 0; Q.push(e); };
    const var_ = (e, g, yol) => { if (iz) e.var.push([g, yol]); const o = otur[g];
      for (let a = 0; a < o.length; a++) { const t = o[a]; if (t === e.t) continue; gel[t * TIP + e.tip] |= e.kim < 0 ? 1024 : 1 << e.kim; const r = K[t].r; if (r) for (let j = 0; j < r.length; j++) if (r[j][0] === e.tip && !ev[t * TIP + r[j][1]] && !yasak(L, sa, t, 1, j)) { ev[t * TIP + r[j][1]] = 1; yay(t, g, r[j][1], e.no, e.der + 1, t, 1); } }
      if (!o.length && e.tip === SES && !yankı[g] && !L.duk[g]) { yankı[g] = 1; yay(-1, g, SES, e.no, e.der + 1, e.kim, 2); } };
    for (let t = 0; t < m; t++) if (y[t] >= 0 && K[t].e && evde(L, t, z)) for (let j = 0; j < K[t].e.length; j++) { const [tip, d] = K[t].e[j]; if (d === z && !ev[t * TIP + tip] && !yasak(L, sa, t, 0, j)) { ev[t * TIP + tip] = 1; yay(t, y[t], tip, -1, 0, t, 0); } }
    for (const u of def.duk || []) for (const [tip, d] of u.e) if (d === z) yay(-1, u.f, tip, -1, 0, -1, 3);
    for (const [tip, d, fl] of def.dis || []) if (d === z) { const e = { t: -1, f: -1, tip, par: -1, der: 0, kim: -1, ne: 4, var: [], kes: [] }; e.no = iz ? iz.push(e) - 1 : 0; for (const g of fl) var_(e, g, 9); }
    if (def.gun) { const e = { t: -1, f: -1, tip: GUNES, par: -1, der: 0, kim: -1, ne: 5, var: [], kes: [] }; e.no = iz ? iz.push(e) - 1 : 0; for (let g = 0; g < n; g++) if (L.gun[g] >> z & 1) var_(e, g, 8); }
    for (let q = 0; q < Q.length; q++) { const e = Q[q], f = e.f;
      if (e.tip === SES) { if (L.kal[f] || ke === f) { if (iz && L.alt[f].length) e.kes.push([f, 0]); } else for (const g of L.alt[f]) var_(e, g, 0); for (const g of L.yan[f]) var_(e, g, 1); }
      else if (e.tip === KOKU) for (const g of L.kok[f]) var_(e, g, 2);
      else if (e.tip === SU) for (const g of L.boru[f]) var_(e, g, 3);
      else if (e.tip === ADIM) { if (def.asan && def.d[f][0] > 1) { const e2 = e; for (const g of L.ust) if (g !== f) { const o = { ...e2, tip: SES, var: e.var, no: e.no }; var_(o, g, 7); } } else for (const g of L.mer[f]) var_(e, g, 4); }
      else if (e.tip === KEDI) for (const g of L.kedi[f]) var_(e, g, 5);
      if (e.t >= 0 && otur[f].length > 1 && (e.tip === SES || e.tip === KOKU || e.tip === KEDI)) var_(e, f, 6);
    }
  }
  const bozuk = (L, t, nd, z, gel) => nd[2] >> z & 1 && evde(L, t, z) && !!(nd[3] === undefined ? gel[t * TIP + nd[1]] : gel[t * TIP + nd[1]] & 1 << nd[3]) !== !!nd[0]; // dilim maskesi bu dilimi kapsıyor ve istek tutmuyor
  function sikayet(L, z, gel) { const o = []; L.def.k.forEach((k, t) => (k.n || []).forEach((nd, j) => { if (bozuk(L, t, nd, z, gel)) o.push([t, j]); })); return o; }
  // Bütün gün; ilk şikâyette durur. Sonuç saklanır: aynı yerleşim bir kez hesaplanır
  function gun(L, y, ke, sa) {
    const a = y.join() + '|' + ke + '|' + sa; let r = L.es.get(a); if (r) return r; if (L.es.size > 60) L.es.clear(); r = { dil: [], dur: -1, sure: 0 }; const gel = new Uint16Array(L.m * TIP);
    for (let z = 0; z < L.z && r.dur < 0; z++) { const iz = []; dilim(L, y, ke, sa, z, gel, iz); let sik = sikayet(L, z, gel), der = iz.reduce((x, e) => Math.max(x, e.var.length || e.kes.length || e.t >= 0 ? e.der + 1 : 0), 0); if (sik.length) { // kapı bir kez çalar: en erken ulaşan rahatsızlık, yoksa gün boyu beklenip gelmeyen
        const ne = sik.map(([t, j]) => { const nd = L.def.k[t].n[j]; if (nd[0]) return 99; let d = 98; for (const e of iz) if (e.t !== t && (nd[3] === undefined || e.kim === nd[3]) && (e.tip === nd[1] || (e.tip === ADIM && nd[1] === SES)) && e.var.some((v) => v[0] === y[t] && (e.tip === nd[1]) !== (v[1] === 7))) d = Math.min(d, e.der); return d; }), en = Math.min(...ne); sik = [sik[ne.indexOf(en)]]; der = Math.min(der, en + 1); }
      const s = BAS + der * ADM + SONU; r.dil.push({ z, iz, sik, der, bas: r.sure, sure: s }); r.sure += s; if (sik.length) r.dur = z; }
    L.es.set(a, r); return r;
  }
  const dene = (L, y, ke = -1, sa = -1) => { const gel = new Uint16Array(L.m * TIP); for (let z = 0; z < L.z; z++) { dilim(L, y, ke, sa, z, gel, null); for (let t = 0; t < L.m; t++) for (const nd of L.def.k[t].n || []) if (bozuk(L, t, nd, z, gel)) return z; } return -1; };
  // Bir kiracı bir daireye sığar mı: iki kişilik daire ya da evde oldukları saatler hiç çakışmayan iki kişi
  function engel(L, y, t, f) { const o = []; for (let u = 0; u < L.m; u++) if (u !== t && y[u] === f) o.push(u); if (o.length < L.kap[f]) return []; const top = (1 << L.z) - 1, ev = (u) => top & ~(L.def.k[u].yok || 0); return o.filter((u) => ev(u) & ev(t)); }

  // ----- oyun durumu -----
  // ev evre (0 yerleştirme, 1 gün, 2 sorun, 3 bitti), g gün saati, sn son sorunlu günün yerleşimi, hz hazır, x kiracı başına "olmaz" maskesi, bil öğrenilen gizli bitleri, el elde tutulan, im bakılan daire, n hamle, dn deneme, ol son olay [sayaç, tür, a, b]
  const init = (L) => ({ f: 0, y: L.def.k.map(() => -1), x: L.def.k.map(() => 0), ke: -1, sa: -1, h: '', n: 0, dn: 0, ev: 0, g: 0, hiz: [0, 0], hz: [0, 0], bil: 0, el: [-1, -1], im: [-1, -1], son: 0, sn: '', pb: [0, 0], ol: [[0, 0, 0, 0], [0, 0, 0, 0]] });
  const clone = (s) => ({ ...s, y: s.y.slice(), x: s.x.slice(), hiz: s.hiz.slice(), hz: s.hz.slice(), el: s.el.slice(), im: s.im.slice(), pb: s.pb.slice(), ol: [s.ol[0].slice(), s.ol[1].slice()] });
  const olay = (s, k, t, a = -1, b = -1) => { s.ol[k] = [s.ol[k][0] + 1, t, a, b]; };
  const C = (v) => String.fromCharCode(50 + v), kayit = (s) => s.y.map(C).join('') + C(s.ke) + C(s.sa), U = (L) => L.m + 2;
  const yaz = (L, s) => { s.h = (s.h + kayit(s)).slice(-U(L) * 60); s.n++; s.hz = [0, 0]; if (s.ev === 2) s.ev = 0; };
  // Olay türleri: 1 yerleşti, 2 çıktı, 3 yer değiştirdi, 4 işaret, 5 keçe, 6 madde, 7 hazır, 8 vazgeçti, 9 geri alındı, 10 gün başladı, 11 dolu (ötekinin kiracısı), 12 dükkân, 13 kapıda bekleyen var, 14 bitti, 15 sorun, 16 geri alınacak yok, 17 bina boşaltıldı
  function tasi(L, s, k, t, f) {
    if (t >= L.m || L.def.k[t].s !== k) return; if (f === YOK) { if (s.y[t] < 0) return; yaz(L, s); s.y[t] = -1; olay(s, k, 2, t); return; } if (f >= L.n || s.y[t] === f) return; if (!L.kap[f]) { olay(s, k, 12, t, f); return; }
    const o = engel(L, s.y, t, f), eski = s.y[t], son = s.y.slice(); son[t] = f; let d = -1;
    if (o.length) { const b = o.filter((u) => L.def.k[u].s === k); if (!b.length || o.length > (L.kap[f] > 1 ? 2 : 1)) { olay(s, k, 11, t, f); return; } d = b[0]; son[d] = -1; if (engel(L, son, t, f).length) { olay(s, k, 11, t, f); return; } if (eski >= 0 && !engel(L, son, d, eski).length) son[d] = eski; }
    yaz(L, s); s.y = son; olay(s, k, d >= 0 ? 3 : 1, t, f);
  }
  function emir(L, s, k, v) {
    const op = v & 15, a = v >> 4 & 31, b = v >> 9 & 31; if (s.ev === 3) return; if (op === 7) { s.el[k] = a < L.m ? a : -1; s.im[k] = b < L.n ? b : -1; return; }
    if (s.ev === 1) { if (op === 8) s.hiz[k] = a ? 1 : 0; return; }
    if (op === 1) tasi(L, s, k, a, b);
    else if (op === 2) { if (a < L.m && b < L.n) { s.x[a] ^= 1 << b; olay(s, k, 4, a, b); } }
    else if (op === 3) { if (k === 0 || L.yerel) { const q = (L.def.kece || []).includes(b) && s.ke !== b ? b : -1; if (L.def.kece && q !== s.ke) { yaz(L, s); s.ke = q; olay(s, k, 5, -1, q); } } }
    else if (op === 4) { if (k === 1 || L.yerel) { const q = a < L.e.length && s.sa !== a ? a : -1; if (L.def.sart && q !== s.sa) { yaz(L, s); s.sa = q; olay(s, k, 6, q); } } }
    else if (op === 6) { if (!s.h) { olay(s, k, 16); return; } const u = U(L), r = s.h.slice(-u); s.h = s.h.slice(0, -u); for (let t = 0; t < L.m; t++) s.y[t] = r.charCodeAt(t) - 50; s.ke = r.charCodeAt(L.m) - 50; s.sa = r.charCodeAt(L.m + 1) - 50; s.hz = [0, 0]; if (s.ev === 2) s.ev = 0; olay(s, k, 9); }
    else if (op === 5) { if (s.y.some((f) => f < 0)) { olay(s, k, 13); return; } if (L.yerel) s.hz = [1, 1]; else s.hz[k] ^= 1; olay(s, k, s.hz[k] ? 7 : 8); if (s.hz[0] && s.hz[1]) { s.ev = 1; s.g = 0; s.dn++; s.hz = [0, 0]; s.hiz = [0, 0]; olay(s, k, 10); } }
    else if (op === 9 && a === 1) { if (s.y.some((f) => f >= 0)) { yaz(L, s); s.y = s.y.map(() => -1); olay(s, k, 17); } } // bina boşalır; deneme sayısı ve son günün notu kalır, geri alınır
    else if (op === 9) { if (s.y.some((f, t) => f >= 0 && L.def.k[t].s === k)) { yaz(L, s); s.y = s.y.map((f, t) => (L.def.k[t].s === k ? -1 : f)); olay(s, k, 2, -1); } }
    else if (op === 10 && s.ev === 2) s.ev = 0;
  }
  // Girdi: 0 ya da bir emir; basıldığı anda bir kez işler
  function step(L, s, inp) {
    s.f++; for (const k of [0, 1]) { const v = inp[k] | 0; if (v && v !== s.pb[k]) emir(L, s, k, v); s.pb[k] = v; }
    if (s.ev === 1) { const r = gun(L, s.y, s.ke, s.sa); s.g += s.hiz[0] || s.hiz[1] ? 4 : 1; if (s.g >= r.sure) { s.g = r.sure; ogren(L, s, r); if (r.dur < 0) { s.ev = 3; s.son = s.f; olay(s, 0, 14); } else { s.ev = 2; s.sn = kayit(s); olay(s, 0, 15, r.dur); } } }
  }
  // Bilinmeyenler: ['k', daire] döşeme, ['i', a, b] duvar, ['p', daire] pencere Kapıcının; ['n', kiracı, no] istek, ['e', kiracı, no] huy Emlakçının. Gün sınadıkça öğrenilir
  function ogren(L, s, r) {
    (L.def.giz || []).forEach((g, b) => { for (const d of r.dil) { const ses = (f) => d.iz.some((e) => e.tip === SES && e.f === f), koku = (ok) => d.iz.some((e) => e.tip === KOKU && e.f >= 0 && ok(e.f));
      if (g[0] === 'k' ? ses(g[1]) : g[0] === 'i' ? ses(g[1]) || ses(g[2]) : g[0] === 'p' ? koku((f) => f === g[1] ? L.def.d.some((_, j) => L.pen[j] && L.ayd[j] === L.ayd[f] && L.def.d[j][0] > L.def.d[f][0]) : L.pen[f] && L.ayd[f] === L.ayd[g[1]] && L.def.d[f][0] < L.def.d[g[1]][0]) : g[0] === 'n' ? d.sik.some((x) => x[0] === g[1] && x[1] === g[2]) : L.def.k[g[1]].e[g[2]][1] === d.z && evde(L, g[1], d.z)) s.bil |= 1 << b; } });
  }
  // ----- bölünen bilgi: bir ekranın gösterebileceği her gizli şey yalnız buradan geçer. rol 0 Kapıcı (yapı, yollar), 1 Emlakçı (kişiler, tepkiler), -1 aynı klavye -----
  function bilgi(L, s, rol) {
    const d = L.def, ters = d.ters || [], tut = (yol, r) => rol < 0 || (ters.includes(yol) ? 1 - r : r) === rol, bilinmez = (...a) => { const i = (d.giz || []).findIndex((g) => g.join() === a.join()); return i >= 0 && !(s.bil >> i & 1); }, son = s.ev === 3, yp = rol < 1, ks = rol !== 0; // yp yapıyı görür, ks kişileri görür
    const ses = tut(SES, 0), koku = tut(KOKU, 0), su = tut(SU, 0), gunes = tut(GUNES, 0), kedi = tut(KEDI, 0), adim = tut(ADIM, 0), kalT = new Set(), inT = [], penT = new Set(); for (const g of d.giz || []) if (bilinmez(...g)) { if (g[0] === 'k') kalT.add(g[1]); if (g[0] === 'i') inT.push([g[1], g[2]]); if (g[0] === 'p') penT.add(g[1]); }
    return { yp, ks, yol: [ses, koku, su, gunes, adim, kedi],
      kal: ses ? L.kal.map((v, i) => (kalT.has(i) ? -1 : v ? 1 : 0)) : null, ince: ses ? (d.ince || []).filter(([a, b]) => !inT.some((x) => x[0] === a && x[1] === b)) : null, inceB: ses ? inT : null, pen: koku ? L.pen.map((v, i) => (penT.has(i) ? -1 : v ? 1 : 0)) : null, boru: su ? d.boru || [] : null, gun: gunes && d.gun ? L.gun : null, balk: L.balk, dam: kedi ? !!d.dam : null, asan: !!d.asan,
      dis: yp ? d.dis || [] : null, duk: (d.duk || []).map((u) => ({ f: u.f, ad: u.ad, e: yp ? u.e : null })), kece: yp ? d.kece || null : null, ke: s.ke, sart: ks ? !!d.sart : false, sa: ks ? s.sa : -1,
      k: d.k.map((k, t) => (ks ? { e: (k.e || []).map((e, j) => (bilinmez('e', t, j) ? null : e)), r: k.r || [], n: (k.n || []).map((e, j) => (bilinmez('n', t, j) ? null : e)), yok: k.yok || 0 } : null)).map((k, t) => { const r = d.k[t].r || []; if (!d.dedi || rol < 0) return k; return ks ? { ...k, r: [] } : { e: [], r, n: [], yok: 0 }; }) }; // dedi: tepkileri Kapıcı bilir
  }
  // Günün bir rolde görünen yanı. Kapıcı: yolda ne var, nereden nereye; şikâyet hangi dairede. Emlakçı: kim ne yaptı, kim neden şikâyetçi
  function gunBilgi(L, s, rol) {
    const r = gun(L, s.y, s.ke, s.sa), yp = rol < 1, ks = rol !== 0, ters = L.def.ters || [];
    return { sure: r.sure, dur: r.dur, dil: r.dil.map((d) => { const zin = new Set(), sinir = Math.max(1, d.der), gorur = (e) => rol < 0 || (ters.includes(e.tip) ? 1 : 0) === rol; // zin: şikâyete giden halkalar
      const sik = d.sik.map(([t, j]) => { const nd = L.def.k[t].n[j], f = s.y[t], gelen = []; let acik = false; // gelen: o saatte bu kapıya gerçekten ulaşanlar; acik: rahatsızlığın kendisi bu rolde görünüyor
        d.iz.forEach((e) => { if (e.der >= sinir || (e.t === t && e.t >= 0)) return; for (const [g, yol] of e.var) if (g === f) { const tip = yol === 7 ? SES : e.tip; if (gorur(e)) gelen.push({ tip, yol, f: e.f }); if (!nd[0] && tip === nd[1] && (nd[3] === undefined || e.kim === nd[3])) { if (gorur(e)) acik = true; for (let x = e; x; x = d.iz[x.par]) zin.add(x.no); } } });
        return { f, t, n: ks ? nd : null, yolu: ks ? (ters.includes(nd[1]) ? 1 : 0) : -1, acik: yp || ters.length ? acik : false, gelen: yp || ters.length ? gelen : null }; });
      return { z: d.z, bas: d.bas, sure: d.sure, der: d.der,
        yol: yp || ters.length ? d.iz.filter((e) => (e.var.length || e.kes.length) && e.der < sinir && gorur(e)).map((e) => ({ tip: e.tip, f: e.f, der: e.der, var: e.var, kes: e.kes, ne: e.ne === 1 ? 0 : e.ne, zin: zin.has(e.no) })) : null,
        is: ks ? d.iz.filter((e) => e.t >= 0 && e.der < sinir).map((e) => ({ t: e.t, tip: e.tip, der: e.der, tepki: e.ne === 1, neden: e.ne === 1 ? d.iz[e.par].tip : -1 })) : null,
        sik }; }) };
  }
  // Son sorunlu günün yerleşimi; not yerleştirme sürerken de buradan yazılır
  const sonGun = (L, s) => (s.sn ? { y: s.y.map((_, t) => s.sn.charCodeAt(t) - 50), ke: s.sn.charCodeAt(L.m) - 50, sa: s.sn.charCodeAt(L.m + 1) - 50, dn: s.dn } : null);
  const api = { sonGun, SES, KOKU, SU, GUNES, ADIM, KEDI, TIP, YOK, BAS, ADM, SONU, build, dilim, sikayet, bozuk, gun, dene, engel, evde, init, clone, step, bilgi, gunBilgi, kayit }; root.KiraciSim = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
