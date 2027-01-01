// Santral, kural: iki masa, ortak karar. Durum küçük; bilmece tohumdan kurulur. Bir masanın gördüğü her şey gor() içinden geçer.
(function (root) {
  const U = root.SantralUret || require('./uret.js'), D = root.SantralDil || require('./dil.js'), SZ = root.SANTRAL_SOZ || require('./levels.js'), { KISI, ek } = D;
  const PAY = 120, TOREN = 230, KISA = 110; // mühürden sonra vazgeçme payı; karar töreni (kare)
  const karis = (a, b) => { let h = Math.imul((a ^ 0x9e3779b9) >>> 0, 2654435761) ^ Math.imul(b + 0x7f4a7c15, 1597334677); h ^= h >>> 15; return (h >>> 0) % 1000003; };
  const build = (def, i) => ({ def, g: i });
  const init = (L, tek) => ({ f: 0, faz: 0, hz: [0, 0], sd: 0, iz: 0, sk: 0, yn: 0, kr: [], d: [], sc: -1, ac: [], fis: 0, kol: 0, mu: [0, 0], mt: 0, ilk: -1, on: [0, 0], h: 0, t: 0, sn: null, zil: [], sor: [], tur: 0, adm: 0, din: [], hed: 0, kes: [], son: 0, kal: 0, fin: -1, ol: [0, 0, 0], pb: [0, 0], tek: tek ? 1 : 0 });
  const clone = (s) => JSON.parse(JSON.stringify(s));
  const veri = (L, s) => U.kur(L.g, s.sd);
  const adet = (L, P) => (L.g === 4 ? U.TURAZ : L.g === 10 ? P.tur.length : P.cag.length);
  // iz: önceki gecelerden karanlık evler; yn: bu gece yanılınan evler; sk: şu an karanlık olanların hepsi
  // d: çağrı başına 0 bekliyor, 1 doğru, 2 yanlış, 3 karar verildi ama sonucu kapalı (son nöbet); kr: kapalı kararlar
  const kac = (s) => s.d.reduce((a, x) => a + (x ? 1 : 0), 0);
  function yanan(L, s, P) { const y = []; for (let i = 0; i < P.cag.length && y.length < L.def.ayni; i++) if (!s.d[i]) y.push(i); return L.g === 0 && !s.d[0] ? [0] : y; }
  const serKim = (L, s, P, i) => P.cag[i].ev; // şeridi gören masa
  const defKim = (L, s) => (L.g === 11 && s.faz !== 0 && (s.faz === 4 || kac(s) - (s.faz === 2 && s.sc >= 0 ? 1 : 0) >= 2) ? 0 : 1); // numaraları bilen masa
  const izlar = (L, s, P) => { if (P.cag.length === 0) return []; const dolu = P.cag.map((c) => c.lam), R = []; for (let p = 0; p < 12; p++) if (s.iz >> p & 1 && !dolu.includes(P.no[p])) R.push(p); return R; };
  const olay = (s, ne, k) => { s.ol = [s.ol[0] + 1, ne, k]; };
  const boz = (s) => { s.mu = [0, 0]; s.mt = 0; s.ilk = -1; };
  const temiz = (s) => { s.sc = -1; s.fis = 0; s.kol = 0; s.hed = 0; boz(s); };
  function hazirMi(L, s, P) { // karar mühürlenebilir mi
    if (s.faz === 4) return s.kol === 1 || s.fis > 0; if (s.faz !== 1) return false;
    if (L.g === 4) return s.din.some((d) => d[0] === s.adm); if (L.g === 10) return s.kes.length > 0;
    return s.sc >= 0 && s.sc < 100 && (s.kol === 1 || s.fis > 0);
  }
  const sahip = (P, s, i) => P.tur[s.tur].sahip[i];
  // olaylar: 1 lamba seç, 2 fiş, 3 fişi çek, 4 kol, 5 mühür, 6 mühür kalktı, 7 doğru, 8 yanlış, 9 sönük tık, 10 zil, 11 soru, 12 dinle, 13 işaret, 14 gece başladı, 15 hazır, 16 gece bitti, 17 tel, 18 iz şeridi, 19 kayboldu (tur arası), 20 karar yazıldı, sonucu kapalı
  function bas(L, s, k, id, v) {
    if (id === 200) { if (s.faz === 0 && !s.hz[k]) { s.hz[k] = 1; s.iz |= v & 4095; if (s.tek) s.hz = [1, 1]; olay(s, 15, k); if (s.hz[0] && s.hz[1]) { s.sd = karis(s.sd, s.f); s.faz = 1; s.sk = s.iz; const P = veri(L, s); s.d = Array(adet(L, P)).fill(0); s.ac = P.cag.map(() => 0); s.sor = L.g === 5 ? P.cag.map(() => []) : []; olay(s, 14, k); } } return; }
    if (s.faz !== 1 && s.faz !== 4) return; const P = veri(L, s);
    if (id === 1) { // lamba seç
      if (s.faz === 4) return; if (v >= 100) { if (s.sc !== v && P.cag.length && izlar(L, s, P).includes(v - 100) && k === 0) { temiz(s); s.sc = v; olay(s, 18, k); } return; }
      if (v === s.sc || !yanan(L, s, P).includes(v) || serKim(L, s, P, v) !== k) return; temiz(s); s.sc = v; if (!s.ac[v]) s.ac[v] = s.f; olay(s, 1, k); return;
    }
    if (id === 2 && k === 0) { // fiş
      if (L.g === 10 || v > 12 || v === s.fis || (L.g !== 4 && s.faz === 1 && (s.sc < 0 || s.sc >= 100))) return; if (L.g === 4 && v && P.no2y[v] === undefined) { olay(s, 9, k); return; } s.fis = v; boz(s); olay(s, v ? 2 : 3, k); return;
    }
    if (id === 3 && k === 1) { if (L.g === 4 || L.g === 10 || v > 1 || v === s.kol || (s.faz === 1 && (s.sc < 0 || s.sc >= 100))) return; s.kol = v; boz(s); olay(s, 4, k); return; }
    if (id === 4) { // mühür
      if (s.mu[k]) { if (s.tek) s.mu = [0, 0]; else s.mu[k] = 0; s.mt = 0; olay(s, 6, k); return; } if (!hazirMi(L, s, P)) { olay(s, 9, k); return; }
      if (s.ilk < 0) s.ilk = k; s.mu[k] = 1; if (s.tek) s.mu = [1, 1]; olay(s, 5, k); return;
    }
    if (id === 5 && k === 1 && L.g === 3 && s.faz === 1) { if (v < 1 || v > 12 || s.zil.length >= P.zil || s.zil.includes(v)) return; s.zil.push(v); olay(s, 10, k); return; }
    if (id === 6 && k === 0 && L.g === 5) { if (s.sc < 0 || s.sc >= 100 || v > 4 || s.sor[s.sc].includes(v) || !soruHak(P, s).var) { olay(s, 9, k); return; } s.sor[s.sc].push(v); boz(s); olay(s, 11, k); return; }
    if (id === 7 && k === 0 && L.g === 4) { if (!s.fis || s.din.some((d) => d[0] === s.adm || d[1] === s.fis)) { olay(s, 9, k); return; } s.din.push([s.adm, s.fis, P.U[P.no2y[s.fis]][P.yol[s.tur][s.adm]]]); olay(s, 12, k); return; }
    if (id === 8 && k === 1 && L.g === 4) { if (v && P.no2y[v] === undefined) return; s.hed = s.hed === v ? 0 : v; boz(s); olay(s, 13, k); return; }
    if (id === 9 && L.g === 10) { const t = P.tur[s.tur]; if (v >= t.tel.length || t.sahip[v] !== k) return; const i = s.kes.indexOf(v); if (i >= 0) s.kes.splice(i, 1); else { if (s.kes.filter((x) => t.sahip[x] === k).length >= t.hak[k]) { olay(s, 9, k); return; } s.kes.push(v); } boz(s); olay(s, 17, k); }
  }
  function soruHak(P, s) { const n = s.sc >= 0 && s.sc < 100 ? s.sor[s.sc].length : 0, cagri = Math.max(0, U.SORHAK - n), ek = P.ek - s.sor.reduce((a, q) => a + Math.max(0, q.length - U.SORHAK), 0); return { cagri, ek, var: cagri > 0 || ek > 0 }; }
  function karar(L, s) {
    const P = veri(L, s); if (s.ilk >= 0) s.on[s.ilk]++; let ok, tip, hane, bit = 0, ne = '', vk = 0; const i = L.g === 4 || L.g === 10 ? s.tur : s.sc;
    if (s.faz === 4) { s.fin = s.kol ? 0 : s.fis; s.faz = 2; s.t = TOREN; s.sn = [99, 1, s.kol ? 'dogruKes' : 'dogruBag', -1, s.fin]; olay(s, s.kol ? 4 : 2, 0); boz(s); return; }
    if (L.g === 11) { s.kr[i] = s.kol ? 0 : s.fis; s.d[i] = 3; s.sn = [i, 2, 'kapali', -1, s.kr[i], '', 0]; s.faz = 2; s.t = KISA; boz(s); olay(s, 20, 0); return; } // kurallar ters: ilk sonuç sahteyi ele verirdi
    if (L.g === 4) {
      const y = P.yol[s.tur][s.adm], no = P.y2no[y]; hane = P.yk[y]; if (s.hed) { ok = s.hed === no; vk = s.hed; if (!ok) hane = P.kim[s.hed]; } bit = s.hed && ok ? 1 : 0; const sonAd = s.adm + 1 >= U.ADIM;
      if (!s.hed && !sonAd) { s.adm++; s.fis = 0; boz(s); s.sn = [i, 2, 'izle', -1, 0]; olay(s, 19, 0); return; } if (!s.hed) { ok = false; bit = 1; } else if (!ok && sonAd) bit = 1; tip = ok ? 'dogruKes' : 'yanlisKes'; ne = bit ? 'tur' : 'bos';
    } else if (L.g === 10) { ok = U.kesikOlur(P.tur[s.tur], s.kes); tip = ok ? 'dogruKes' : 'yanlisBag'; hane = P.yk[P.tur[s.tur].hedef]; bit = 1; } else { const c = P.cag[i]; vk = s.kol ? 0 : s.fis; ok = vk === c.dog; tip = ok ? (c.dog ? 'dogruBag' : 'dogruKes') : !c.dog ? 'yanlisBag' : vk ? 'yanlisHat' : 'yanlisKes'; hane = c.hane; bit = 1; }
    if (!ok) { s.h++; s.sk |= 1 << hane; s.yn |= 1 << hane; } s.sn = [i, ok ? 1 : 0, tip, ok ? -1 : hane, vk, ne, L.g === 4 ? s.adm : 0]; if (bit) s.d[i] = ok ? 1 : 2; s.faz = 2; s.t = TOREN; boz(s); olay(s, ok ? 7 : 8, 0);
  }
  function surdur(L, s) { // tören bitti
    const P = veri(L, s); if (s.fin >= 0) { s.son = s.f; s.faz = 3; olay(s, 16, 0); return; } if (s.h > 1) { s.son = s.f; s.kal = 1; s.faz = 3; olay(s, 16, 0); return; }
    const bit = kac(s) >= s.d.length; if (bit && s.d.includes(3)) { // son nöbet: dört karar birlikte açılır
      let ilk = -1; s.d = s.d.map((_, i) => { const c = P.cag[i]; if (s.kr[i] === c.dog) return 1; s.h++; s.sk |= 1 << c.hane; s.yn |= 1 << c.hane; if (ilk < 0) ilk = c.hane; return 2; }); s.sc = -1; s.fis = s.kol = 0; s.sn = [-1, s.h ? 0 : 1, 'toplu', ilk, 0, '', 0]; s.t = TOREN + 90; olay(s, s.h ? 8 : 7, 0); return; } s.faz = 1;
    if (L.g === 4) { const yeni = s.d[s.tur]; s.fis = 0; s.hed = 0; if (yeni) { s.tur++; s.adm = 0; s.din = []; } else s.adm++; boz(s); } else if (L.g === 10) { s.tur++; s.kes = []; boz(s); } else temiz(s);
    if (bit) { if (L.g === 11) { s.faz = 4; s.fis = 0; s.kol = 0; olay(s, 14, 0); return; } s.son = s.f; s.faz = 3; olay(s, 16, 0); }
  }
  function step(L, s, inp) {
    s.f++; for (const k of [0, 1]) { const b = inp[k] | 0, e = s.pb[k]; s.pb[k] = b; if (!b || b === e || s.son) continue; bas(L, s, k, b & 255, b >> 8 & 0xffff); }
    if ((s.faz === 1 || s.faz === 4) && s.mu[0] && s.mu[1]) { if (++s.mt >= PAY) karar(L, s); } if (s.faz === 2 && --s.t <= 0) surdur(L, s);
  }

  // ---- Bir masanın gördüğü ----
  const say2 = (n) => ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş'][n];
  function serit(L, s, P, i) { // seçili çağrının şeridi
    const c = P.cag[i], S = c.ser.map((x) => x.slice()); if (L.g === 5) { /* yanıtlar: 1 evet, 0 hayır, 2 ne evet ne hayır */ const v = U.vurus(P, i, s.sor[i]); s.sor[i].forEach((k, j) => { S.push(['q', D.SORU[k]], ['t', v[j]]); }); } return S;
  }
  function kapanis(L, s) { const [i, , tip] = s.sn, A = D.SON[tip] || ['']; if (tip === 'toplu') return []; if (L.g === 5) return tip === 'dogruBag' ? [['f', 'ahize yavaşça yerine kondu']] : tip === 'dogruKes' ? [['t', 0], ['f', 'birinin gülmemeye çalışması']] : [['f', 'uzun bir soluk, sonra kapı sesi']]; return [['s', A[(s.sd + i * 5 + s.h) % A.length]]]; }
  const IZS = (p) => SZ.IZ[p % SZ.IZ.length](ek(KISI[p], 'in')).map((x) => ['s', x]);
  function finalSer(s, rol) { /* on üçün sözü iki masaya bölünür */ const [a, b] = s.on, ne = a === b ? 'Bu gece mührü ikiniz de aynı sayıda önce bastınız. Bunu her zaman yapan pek az çift gördüm.' : `Bu gece mührü ${say2(Math.max(a, b)) || Math.max(a, b)} kez önce ${a > b ? 'pano' : 'defter'} masası bastı. Öteki masa hep biraz bekledi.`; return rol ? [['s', 'Defter masası, siz de dinleyin.'], ['n'], ['s', ne], ['n'], ['s', 'Ya da beni uykusu kaçan birine bağlayın. O da konuşacak birini arıyordur.']] : [['s', 'Santral. Geç oldu, biliyorum.'], ['n'], ['s', 'Ben bu tellerden geçen bütün sözlerim. Bakır unutmuyor.'], ['n'], ['s', 'Kapatabilirsiniz, alışığım.']]; }
  function gor(L, s, rol) {
    const g = { gece: L.g, faz: s.faz, rol, kagit: L.def.kagit[rol].slice(), hz: s.hz.slice(), hata: s.h, lam: [], ser: null, defter: null, belge: [], fis: s.fis, kol: s.kol, mu: s.mu.slice(), hazir: false, durum: '', sonuc: null, sk: s.sk, iz: s.iz, kalan: 0, sc: -1, telA: null };
    if (s.faz === 0) return g; const P = veri(L, s), n = s.d.length, dk = defKim(L, s); g.hazir = hazirMi(L, s, P); g.kalan = n - kac(s); g.toplam = n; const sk = s.faz === 4 ? 0 : s.sc >= 100 ? 0 : s.sc >= 0 ? serKim(L, s, P, s.sc) : -1; g.dinleyen = sk;
    // lambalar ve şerit
    if (s.faz === 4 || s.fin >= 0) { g.lam = [{ i: 99, n: 13, dur: 'acik' }]; g.ser = finalSer(s, rol); g.ac = 0; g.sc = 99; } else {
      const y = yanan(L, s, P); for (const i of y) if (serKim(L, s, P, i) === rol) g.lam.push({ i, n: P.cag[i].gizli ? 0 : P.cag[i].lam, dur: s.sc === i ? 'acik' : s.ac[i] ? 'dinlendi' : 'yanar' });
      if (rol === 0) for (const p of izlar(L, s, P)) g.lam.push({ i: 100 + p, n: P.no[p], dur: 'iz' });
      if (sk === rol) { g.sc = s.sc; if (s.sc >= 100) g.ser = IZS(s.sc - 100); else { g.ser = serit(L, s, P, s.sc); g.ac = s.ac[s.sc]; if (s.faz === 2) g.ser.push(['c'], ...kapanis(L, s)); } }
    }
    // belgeler
    const B = rol ? P.B : P.A; g.belge = B.map((b) => b);
    if (L.g === 8) { if (rol) g.eski = P.eskiHat.map((e) => ({ ad: D.ESKI[e.w], n: e.n, y: e.y })); } else if (dk === rol || P.def) g.defter = P.no.map((no, p) => ({ no, p, ad: KISI[p] })).filter((x) => !P.def || P.def[x.p] === rol);
    if (L.g === 1 && rol === 0 && s.sc >= 0 && s.sc < 100) g.belge = g.belge.map((b) => (b.t === 'gosterge' ? { ...b, yon: P.am[s.sc], sat: [`Bu lambada yükselteç ${U.YAKA[P.am[s.sc]]} yakasında açık.`] } : b));
    if (L.g === 3) { if (rol) g.zil = { kalan: P.zil - s.zil.length, no: s.zil.slice() }; else g.calan = s.zil.map((z) => P.sg[z]); }
    if (L.g === 5 && rol === 0) { g.hak = soruHak(P, s); g.soru = D.SORU.map((q, k) => ({ q, sorulan: s.sc >= 0 && s.sc < 100 && s.sor[s.sc].includes(k) })); }
    if (L.g === 6) { g.masa = P.hal[Math.min(kac(s) - (s.faz === 2 ? 1 : 0), P.hal.length - 1)][rol]; }
    if (L.g === 4) { g.av = { tur: Math.min(s.tur, s.d.length - 1), adm: s.adm, dinlendi: s.din.some((d) => d[0] === s.adm), hed: rol ? s.hed : 0, hedVar: !!s.hed, d: s.d.slice() }; g.nolar = P.dugum.map((y) => P.y2no[y]); if (rol === 0) { g.telA = P.telA; g.telO = P.tel.length - P.telA.length; g.din = s.din.map((d) => d.slice()); } }
    if (L.g === 10) { /* bitince son düzen masada kalır */
      const tn = Math.min(s.tur, P.tur.length - 1), t = P.tur[tn], no = (y) => (y === 13 ? 13 : P.y2no[y]), be = (k) => t.tel.map((e, i) => ({ i, a: no(e[0]), b: no(e[1]), ya: e[0], yb: e[1], k: s.kes.includes(i) ? 1 : 0 })).filter((e) => t.sahip[e.i] === k);
      g.kes = { tur: tn, d: s.d.slice(), hak: t.hak[rol], tel: be(rol).map((e) => (rol ? e : { i: e.i, a: e.a, b: e.b, k: e.k })) }; if (rol === 0) { g.hedef = no(t.hedef); g.nolar = t.N.map(no); g.telA = g.kes.tel; } else { g.dok = no(t.dok); g.belge = [{ ...P.B[0], ev: t.N.map((y) => ({ p: P.yk[y], y, ad: KISI[P.yk[y]], no: no(y) })), kes: 1, kesTel: be(1).map((e) => [e.ya, e.yb]) }]; }
    }
    // son karar: gerekçe ikisine de açık
    if (s.sn && s.fin < 0) {
      const [i, ok, tip, hane, vk, ne, adm] = s.sn, q = { ok, tip, ev: hane, taze: s.faz === 2 ? 1 : 0 };
      if (L.g === 4) { q.neden = tip === 'izle' ? 'Bir ev ilerledi. Yeniden dinleyin.' : ok ? `${vk} numarada yakalandı.` : ne === 'tur' ? `Bu turda yakalanmadı. Yolu: ${P.yol[i].slice(0, U.ADIM).map((y) => P.y2no[y]).join(', ')}.` : `${vk} numarada değildi. Hâlâ telde.`; } else if (L.g === 10) q.neden = ok ? 'On üç yalnız kaldı, doktorun yolu açık.' : `On üç eve ulaştı ya da doktorun yolu kapandı. Doğrusu: ${P.tur[i].coz.flat().map((e) => { const nn = P.tur[i].tel[e].map((y) => (y === 13 ? 13 : P.y2no[y])); return `${nn[0]} ile ${nn[1]}`; }).join(', ')} arası.`; else q.neden = neden(L, s, P, i, tip);
      q.baslik = tip === 'izle' ? 'Bekleniyor' : tip === 'kapali' ? 'Karar yazıldı' : tip === 'toplu' ? (ok ? 'Dört karar da doğru' : `Dört karardan ${['', 'biri', 'ikisi', 'üçü', 'dördü de'][s.h]} yanlış`) : ok ? (tip === 'dogruBag' ? 'Doğru bağlandı' : L.g === 4 ? 'Yakalandı' : 'Doğru kesildi') : `${ek(KISI[hane], 'in')} penceresi söndü`; g.sonuc = q;
    }
    g.durum = durum(L, s, P, rol, g); return g;
  }
  const kisi = (L, c) => (L.g === 8 ? c.ad : KISI[c.kim]);
  function neden(L, s, P, i, tip) { // gece içinde yalnız o çağrıyı anlatır; gecenin kuralı bitiş kartında (P.acik)
    if (tip === 'kapali') return 'Dört kararın doğrusu birlikte açılacak.';
    if (tip === 'toplu') return s.h ? `${P.acik} Yanılınan çağrılar: ${P.cag.filter((_, j) => s.d[j] === 2).map((c) => kisi(L, c)).join(', ')}.` : P.acik;
    const c = P.cag[i]; if (L.g === 5) return U.vurusNeden(P, i, s.sor[i]); if (tip === 'yanlisHat') return c.hat || (L.g === 3 || L.g === 8 ? c.neden : `Arayan insandı ama ${ek(KISI[c.ist], 'in')} numarası ${c.dog} idi.`); return c.neden;
  }
  // Bitiş kartı: yanılınan çağrıların gerekçesi, sonra gecenin kuralı
  function dokum(L, s) { const P = veri(L, s), R = []; if (L.g !== 4 && L.g !== 10) P.cag.forEach((c, i) => { if (s.d[i] === 2) R.push(L.g === 5 ? U.vurusNeden(P, i, s.sor[i]) : c.neden.includes(kisi(L, c)) ? c.neden : `${kisi(L, c)}: ${c.neden}`); }); if (P.acik) R.push(P.acik); return R; }
  const liste = (m) => { const A = dizi12.filter((p) => m >> p & 1).map((p) => KISI[p]), son = ek(A.pop(), 'in'); return A.length ? A.join(', ') + ' ve ' + son : son; }, dizi12 = Array.from({ length: 12 }, (_, i) => i), adetBit = (m) => dizi12.filter((p) => m >> p & 1).length;
  // Karttaki ışık sözleri. r: bitiş özeti; yandi: bu gece hatasız geçildiği için yeniden yanan evler
  function kartSoz(r, yandi = 0) {
    const kara = r.sk & ~yandi, yeni = kara & r.yn, eski = kara & ~r.yn, S = [], ev = (m, s) => { if (m) S.push(`${liste(m)} ${adetBit(m) > 1 ? 'evlerinde' : 'evinde'} ışık ${s}.`); };
    ev(yandi, 'yeniden yandı'); ev(yeni, 'yanmıyor'); if (yeni & ~r.iz && !r.kal) S.push('Bu geceyi hatasız geçerseniz yeniden yanar.'); ev(eski, 'önceki gecelerden beri yanmıyor'); if (!kara) S.push('Bütün pencereler yanıyor.');
    const e = adetBit(r.yn); return { kara, son: S.join(' '), kal: r.kal ? `${e < 2 ? `Yanlışların ${r.h === 2 ? 'ikisi' : 'hepsi'} de aynı eve çıktı.` : `Bu gece ${say2(e)} evin hattında yanıldınız.`} Gündüzcü gelene kadar yerinizden kalkmadınız ama lambalara da bakmadınız.` : '' };
  }
  // Tarayıcıda saklanan kayıt: { gece: karanlık evler }. Hatasız gece kendi kaydını siler, yanlış ev eklenir. Döner: [yeni kayıt, yeniden yanan evler]
  function izGuncel(z, g, h, yn) { const es = z[g] || 0, y = { ...z }; if (h) { y[g] = es | yn; return [y, 0]; } delete y[g]; return [y, es & ~Object.values(y).reduce((a, m) => a | m, 0) & 4095]; }
  function durum(L, s, P, rol, g) { // alttaki tek satır: şimdi ne eksik
    if (s.faz === 2) return ''; if (s.faz === 3) return s.kal ? 'Nöbet devredilemedi.' : 'Nöbet bitti.'; const ben = s.mu[rol], o = s.mu[1 - rol];
    if (ben && o) return 'İki mühür de basıldı. Vazgeçersen şimdi kaldır.'; if (ben) return 'Mührün basılı. Karşı masa bekleniyor.'; if (o) return 'Karşı masa mührünü bastı. Karar uygunsa sen de bas.';
    if (s.faz === 4) return rol ? 'On üç arıyor. Kolu sen tutuyorsun. Doğrusu yok, karar ikinizin.' : 'On üç arıyor. Fişi sen tutuyorsun. Doğrusu yok, karar ikinizin.';
    if (L.g === 4) return !g.av.dinlendi ? (rol ? 'Karşı masa bir numara dinleyecek. Hangisi en çok şey söyler?' : s.fis ? 'Fiş takılı. Dinle düğmesine bas.' : 'Dinlemek için bir numaraya fiş tak.') : rol ? (s.hed ? `${s.hed} numara kesilecek. Eminseniz mühürleyin.` : 'Bir ev seçersen kesilir. Seçmezsen bir adım ilerler. Mühürle.') : 'Uzaklığı söyle. Karşı masa evi seçince mühürleyin.';
    if (L.g === 10) return rol ? 'Sendeki telleri kes. Hangi eve ulaşmasın, karşı masa bilir.' : 'Sendeki kordonları sök. Doktorun kaç numarada olduğunu karşı masa bilir.';
    const c = s.sc; if (c >= 100) return g.ser ? 'Bu hat bu gece sırada değil. Kapatan olmamış.' : 'Karşı masa başka bir hattı dinliyor.';
    if (c < 0) { const var_ = g.lam.some((l) => l.i < 100); return var_ ? (rol ? 'Sende lamba yanıyor. Tıkla, dinle.' : 'Lamba yanıyor. Tıkla, dinle.') : rol ? 'Karşı masada lamba yanıyor. Ne duyduğunu sor.' : 'Bu çağrı defter masasına geldi. Ne duyduğunu sor.'; }
    if (s.kol) return rol ? 'Kol indi, hat kesilecek. Eminseniz mühürleyin.' : 'Karşı masa hattı kesmek istiyor. Uygunsa mührünü bas.'; if (s.fis) return rol ? `Fiş ${s.fis} numarada. Uygunsa mühürle, değilse kolu indir.` : 'Fiş takılı. Karşı masayla anlaştıysanız mühürle.';
    if (L.g === 5) return rol ? 'Karşı masa soru soracak. Hangi soru evleri ikiye böler?' : g.hak.cagri === 3 ? 'Üç soru sor. Hangileri olacağını karşı masayla seç.' : g.hak.cagri ? `Bu çağrıda ${say2(g.hak.cagri)} soru daha var. Karşı masayla seç.` : g.hak.ek ? 'Üç soru soruldu. Ev belli değilse ek soru da var.' : 'Üç soru soruldu. Kararı karşı masayla ver.';
    return rol === g.dinleyen ? (rol ? 'Oku, karşı masadan numarayı iste. İnsan değilse kolu indir.' : 'Duyduğunu anlat. Numara gelince fişi tak.') : rol ? 'Karşı masa dinliyor: kim, hangi lambadan, kimi istiyor?' : 'Karşı masa dinliyor: kim, kimi istiyor?';
  }
  const api = { build, init, clone, step, gor, veri, yanan, kac, adet, izlar, karis, PAY, TOREN, KISA, serKim, defKim, soruHak, dokum, kartSoz, izGuncel }; root.SantralSim = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
