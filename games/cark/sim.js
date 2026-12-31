// Çark Takımı: iki yanlı saatçi tezgâhı. 0 numara ön yüzde, 1 numara arka yüzde çalışır. Miller iki yüze de çıkar; herkes yalnız kendi yüzüne, yalnız kendi çekmecesinden çark takar.
// Ölçü: diş sayısı N olan çarkın yarıçapı N birimdir. İki çark miller arası uzaklık tam N1 + N2 ise kavrar; dişleri değiyor ama tam değilse sıkışır.
// Bölüm tanımı: m miller [x, y, yüz (1 ön, 2 arka, 3 ikisi)] (0 numara kurma mili), hz kurma milinin hızı (önden bakınca sağa +),
//   g göstergeler [mil, resim, pay, payda, bayrak (1 yön serbest, 2 kesik kesik), fişi kimde], c çarklar [sahibi (2 ortak), diş/boy, üst kat ya da 0, gerçek diş sayısı],
//   s perçinli çarklar [mil, yüz, boy, üst kat, diş], b bilezikler [mil, yüz]: o yüzde çark bir kat yukarıda durur, k kollar [mil, mil, yüz]: ikisi hep aynı hızda ve aynı yöne döner; h halatlar [mil, mil, yüz, makara, makara]: aynı yöne döner, küçük makara hızlı,
//   t tırnaklar [mil, izin verilen yön, yüz], o direkler [x, y, yarıçap, yüz], y yayın çevirebildiği çark sayısı (0: sınırsız)
// Mantık durumu q: her çark için 0 çekmecede, 1 + mil * 2 + yüz takılı.
(function (root) {
  const DEG = 3.2, MILPAY = 6, YINE = 7, KAC = 18; // dişler bu kadar yakında değer; mil ile çark arasında gereken boşluk
  const obeb = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a || 1; };
  function build(d) {
    const n = d.m.length, D = new Float64Array(n * n), P = [], nc = d.c.length, kat = [new Int8Array(n), new Int8Array(n)], yer = [new Int16Array(n), new Int16Array(n)], sb = [new Int16Array(n).fill(-1), new Int16Array(n).fill(-1)];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = d.m[i][0] - d.m[j][0], y = d.m[i][1] - d.m[j][1], u = Math.sqrt(x * x + y * y), k = Math.round(u / 4) * 4; D[i * n + j] = Math.abs(u - k) < 0.06 ? k : u; }
    for (const [k, b, u, t] of d.c) P.push({ k, n: b, u: u || 0, t: t || b }); (d.s || []).forEach(([m, f, b, u, t], i) => { P.push({ k: f, n: b, u: u || 0, t: t || b, sabit: 1, m }); sb[f][m] = nc + i; }); for (const [m, f] of d.b || []) kat[f][m] = 1;
    const L = { def: d, n, D, P, nc, kat, sb, yer, cek: [0, 1].map((k) => P.map((_, i) => i).filter((i) => i < nc && (P[i].k === k || P[i].k === 2))), pay: new Array(n), payda: new Array(n), var: new Uint8Array(n), ks: new Uint8Array(n), ata: new Int16Array(n), ke: [], cak: [], sik: null, yuk: 0, ok: 0, tam: false, yon: null };
    L.yon = [0, 1].map((k) => komsular(L, k)); return L;
  }
  const varmi = (L, i, f) => (L.def.m[i][2] >> f & 1) === 1;
  function komsular(L, k) { // yön tuşu hangi mile götürür; -1: çekmeceye
    const m = L.def.m, o = [], s = k ? -1 : 1; for (let i = 0; i < L.n; i++) { const r = [i, i, i, -1]; if (varmi(L, i, k)) for (let d = 0; d < 4; d++) { let en = 1e9; for (let j = 0; j < L.n; j++) { if (j === i || !varmi(L, j, k)) continue; const x = (m[j][0] - m[i][0]) * s, y = m[j][1] - m[i][1], ile = d === 0 ? -x : d === 1 ? x : d === 2 ? -y : y, yan = Math.abs(d < 2 ? y : x); if (ile <= 3 || ile < yan * 0.45) continue; const p = ile + yan * 1.7; if (p < en) { en = p; r[d] = j; } } } o.push(r); } return o;
  }
  const buyuk = (p) => Math.max(p.n, p.u);
  function sigar(L, f, i, g) { // [0] olur, [1] bu yüzde mil yok, [2] perçinli çark var, [3, j] komşu mile çarpar, [4, j] direğe çarpar
    if (!varmi(L, i, f)) return [1]; if (L.sb[f][i] >= 0) return [2]; const r = buyuk(L.P[g]); for (let j = 0; j < L.n; j++) if (j !== i && varmi(L, j, f) && L.D[i * L.n + j] - r < MILPAY) return [3, j];
    const o = L.def.o || [], m = L.def.m[i]; for (let j = 0; j < o.length; j++) if (o[j][3] === f) { const x = o[j][0] - m[0], y = o[j][1] - m[1]; if (Math.sqrt(x * x + y * y) < r + o[j][2] + 2) return [4, j]; } return [0];
  }
  // Aynı yüzdeki iki çark: 0 değmez, -1 sıkışır, 1 alt katlar kavrar, 2 a'nın altı b'nin üstüyle, 3 a'nın üstü b'nin altıyla, 4 üstler
  function iliski(L, f, i, a, j, b) {
    const d = L.D[i * L.n + j], A = L.P[a], B = L.P[b], x = L.kat[f][i], y = L.kat[f][j]; let r = 0;
    for (let p = 0; p < 2; p++) { const na = p ? A.u : A.n; if (!na) continue; for (let q = 0; q < 2; q++) { const nb = q ? B.u : B.n; if (!nb || x + p !== y + q) continue; const b0 = d - na - nb; if (b0 === 0) { if (r) return -1; r = 1 + p * 2 + q; } else if (b0 < DEG) return -1; } } return r;
  }
  // İki çark neden sıkışıyor: { na, nb, D, t } t: 'bin' toplam aradan büyük, 'uc' toplam küçük ama dişler değiyor, 'cift' iki kat birden kavrıyor
  function carpma(L, f, i, a, j, b) {
    const D = L.D[i * L.n + j], A = L.P[a], B = L.P[b]; let o = null; for (const p of [0, 1]) for (const q of [0, 1]) { const na = p ? A.u : A.n, nb = q ? B.u : B.n, x = D - na - nb; if (na && nb && L.kat[f][i] + p === L.kat[f][j] + q && x !== 0 && x < DEG && (!o || na + nb > o.na + o.nb)) o = { na, nb, D, t: x < 0 ? 'bin' : 'uc' }; } return o || { na: A.n, nb: B.n, D, t: 'cift' };
  }
  const araYaz = (D) => (Number.isInteger(D) ? String(D) : D.toFixed(1).replace('.', ',')), carpYaz = (k) => (k.t === 'cift' ? 'iki kat birden' : `${k.na}+${k.nb} ${k.t === 'bin' ? '>' : '<'} ${araYaz(k.D)}`);
  // Takımı çözer: kurma milinden başlayıp hızları dağıtır. L.var dönen miller, L.pay/L.payda hız (önden bakınca sağa +), L.ks kesik, L.sik neden durduğu
  // sik: [1, yüz, mil, mil] çarklar çarpışıyor, [2, mil] mile iki ayrı hız geliyor, [3, mil] tırnak bırakmıyor, [4] yay yetmiyor
  function coz(L, q) {
    const { n, nc, yer, P, ke, cak, pay, payda, ks, ata, def } = L, V = L.var; ke.length = cak.length = 0; for (const f of [0, 1]) yer[f].set(L.sb[f]); for (let g = 0; g < nc; g++) if (q[g]) yer[q[g] - 1 & 1][q[g] - 1 >> 1] = g;
    for (let f = 0; f < 2; f++) for (let i = 0; i < n; i++) { const a = yer[f][i]; if (a >= 0) for (let j = i + 1; j < n; j++) { const b = yer[f][j]; if (b < 0) continue; const r = iliski(L, f, i, a, j, b); if (r < 0) cak.push([f, i, j]); else if (r) { const A = P[a], B = P[b], au = r > 2, bu = r === 2 || r === 4; ke.push([f, i, j, au ? A.u : A.n, bu ? B.u : B.n, !au && A.t < A.n ? A.t : 0, !bu && B.t < B.n ? B.t : 0]); } } }
    for (const [i, j, f] of def.k || []) ke.push([f, i, j, 0, 0, 0, 0]); for (const [i, j, f, a, b] of def.h || []) ke.push([f, i, j, -a, b, 0, 0]); // kol; halat (eksi boy: yön değişmez)
    V.fill(0); ks.fill(0); ata.fill(-1); V[0] = 1; pay[0] = def.hz; payda[0] = 1; const s = [0];
    for (let h = 0; h < s.length; h++) { const i = s[h]; for (let e = 0; e < ke.length; e++) { const E = ke[e], sol = E[1] === i; if (!sol && E[2] !== i) continue; const j = sol ? E[2] : E[1]; if (V[j]) continue; const v = ilet(E, sol, pay[i], payda[i]); if (!v) continue; V[j] = 1; pay[j] = v[0]; payda[j] = v[1]; ks[j] = ks[i] || (sol ? E[5] : E[6]) ? 1 : 0; ata[j] = e; s.push(j); } }
    let k = null; for (const c of cak) if (V[c[1]] || V[c[2]]) { k = [1, ...c]; break; }
    if (!k) for (let e = 0; e < ke.length && !k; e++) { const [, i, j, , , x, y] = ke[e], E = ke[e]; if (!V[i] || !V[j] || ata[i] === e || ata[j] === e) continue; if (x && y) k = [2, j]; else if (x) k = [2, j]; else if (y) k = [2, i]; else { const v = ilet(E, true, pay[i], payda[i]); if (v[0] !== pay[j] || v[1] !== payda[j] || ks[i] !== ks[j]) k = [2, j]; } }
    if (!k) for (const [m, y] of def.t || []) if (V[m] && pay[m] * y < 0) { k = [3, m]; break; }
    let yk = 0; for (let f = 0; f < 2; f++) for (let i = 0; i < n; i++) if (V[i] && yer[f][i] >= 0) yk++; L.yuk = yk; if (!k && def.y && yk > def.y) k = [4]; L.sik = k;
    let ok = 0; if (!k) def.g.forEach((g, a) => { const m = g[0]; if (V[m] && (g[4] & 1 ? Math.abs(pay[m]) === Math.abs(g[2]) : pay[m] === g[2]) && payda[m] === g[3] && (g[4] >> 1 & 1) === ks[m]) ok |= 1 << a; }); L.ok = ok; L.tam = ok === (1 << def.g.length) - 1; return L;
  }
  function ilet(E, sol, p, r) { // i -> j geçen hız; eksik dişli çark yalnız iter, itilemez
    if (!E[3]) return [p, r]; const a = sol ? E[3] : E[4], b = sol ? E[4] : E[3], ea = sol ? E[5] : E[6], eb = sol ? E[6] : E[5]; if (eb) return null; let x = -p * (ea || a), y = r * b; if (y < 0) { x = -x; y = -y; } const o = obeb(x, y); return [x / o, y / o];
  }
  // ----- bölünen bilgi: bir ekranın gösterebileceği her şey yalnız buradan geçer. rol: hangi yüz, acik: aynı klavye, iki fiş de iki yüz de ortada. Hızlar o yüzden bakınca sağa + -----
  function bilgi(L, s, rol, acik) {
    coz(L, s.q); const y = rol ? -1 : 1, gor = (i) => varmi(L, i, rol), k = L.sik; let sik = null;
    if (k) { sik = { t: k[0] }; if (k[0] === 1) { sik.bende = k[1] === rol; if (sik.bende) { sik.i = k[2]; sik.j = k[3]; } } else if (k[0] < 4 && gor(k[1])) sik.i = k[1]; }
    return {
      yer: Array.from(L.yer[rol]), sik, yuk: L.yuk, cak: L.cak.filter((c) => c[0] === rol).map((c) => [c[1], c[2]]),
      cek: L.cek[rol].map((g) => (!s.q[g] ? 0 : (s.q[g] - 1 & 1) === rol ? 1 : 2)),
      mil: L.def.m.map((_, i) => (gor(i) ? { d: L.var[i], p: L.var[i] ? L.pay[i] * y : 0, r: L.var[i] ? L.payda[i] : 1, ks: L.ks[i] } : null)),
      ke: L.ke.filter((e) => e[0] === rol).map((e) => e.slice(1)), ata: L.def.m.map((_, i) => { const e = L.ata[i]; return e < 0 || L.ke[e][0] !== rol ? -1 : L.ke[e][1] === i ? L.ke[e][2] : L.ke[e][1]; }),
      gos: L.def.g.map(([m, r, p, u, b, kim], a) => { const bil = acik || kim === rol, g = gor(m); return !bil && !g ? null : { m, r, gor: g, bil, p: bil ? p * y : null, u: bil ? u : null, b: bil ? b : null, ok: bil && (g || acik || s.son) ? !!(L.ok >> a & 1) : null }; }),
      kol: (L.def.k || []).filter((a) => a[2] === rol).map((a) => [a[0], a[1]]), hal: (L.def.h || []).filter((a) => a[2] === rol).map((a) => [a[0], a[1], a[3], a[4]]), tir: (L.def.t || []).filter((a) => a[2] === rol).map((a) => [a[0], a[1] * y]), dir: (L.def.o || []).filter((a) => a[3] === rol),
      os: s.im[1 - rol] < L.n && gor(s.im[1 - rol]) ? s.im[1 - rol] : -1,
    };
  }
  // ----- oyun durumu: h her hamleden önceki q'lar art arda, el elde tutulan çark, im imleç (n'den küçük: mil, sonrası: çekmece gözü), sm son durulan mil, n geri alınabilen hamle, ham yapılan bütün hamleler (geri alınanlar da sayılır), ol son olay [sayaç, tür, çark, hedef, engel] -----
  const ilkMil = (L, k) => (varmi(L, 0, k) ? 0 : L.def.m.findIndex((_, i) => varmi(L, i, k)));
  const init = (L) => ({ f: 0, q: L.def.c.map(() => 0), h: '', n: 0, ham: 0, son: 0, el: [-1, -1], im: [L.n, L.n], sm: [ilkMil(L, 0), ilkMil(L, 1)], pb: [0, 0], tu: [0, 0], ol: [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0]] });
  const clone = (s) => ({ ...s, q: s.q.slice(), el: s.el.slice(), im: s.im.slice(), sm: s.sm.slice(), pb: s.pb.slice(), tu: s.tu.slice(), ol: [s.ol[0].slice(), s.ol[1].slice()] });
  const ANA = (q) => String.fromCharCode(...q.map((v) => 48 + v)), COZ = (h) => Array.from(h, (c) => c.charCodeAt(0) - 48);
  const olay = (s, k, t, g = -1, h = -1, e = -1) => { s.ol[k] = [s.ol[k][0] + 1, t, g, h, e]; };
  const tutar = (L, q, k, g) => g >= 0 && g < L.nc && (L.P[g].k === k || (L.P[g].k === 2 && (!q[g] || (q[g] - 1 & 1) === k)));
  // Bir çarkı bir mile (t < n) ya da çekmeceye (t = n) koyar. Olay türleri: 1 takıldı, 2 çekmeceye döndü, 3 ele alındı, 4 bırakıldı, 5 imleç, 6 bütün takım söküldü, 7 geri almada elindeki çark yerine döndü, 8 öteki aldı, 9 geri alındı, 10 bitti, 11-14 sığmadı (sigar)
  function tasi(L, s, k, g, t) {
    if (!tutar(L, s.q, k, g)) { olay(s, k, 8, g, t); s.el[k] = -1; return 0; } const y = t < L.n ? 1 + t * 2 + k : 0; if (t < L.n) { s.im[k] = s.sm[k] = t; } if (s.q[g] === y) { s.el[k] = -1; olay(s, k, 4, g, t); return 0; }
    if (y) { const r = sigar(L, k, t, g); if (r[0]) { olay(s, k, 10 + r[0], g, t, r.length > 1 ? r[1] : -1); return 0; } } s.h += ANA(s.q); s.n++; s.ham++; if (y) for (let i = 0; i < L.nc; i++) if (s.q[i] === y) s.q[i] = 0; s.q[g] = y; s.el[k] = -1; olay(s, k, y ? 1 : 2, g, t);
    if (coz(L, s.q).tam) { s.son = s.f; s.el = [-1, -1]; olay(s, k, 10, g, t); } return 1;
  }
  const takili = (L, q, k, m) => { for (let g = 0; g < L.nc; g++) if (q[g] === 1 + m * 2 + k) return g; return -1; };
  function sok(L, s, k) { if (!s.q.some(Boolean)) return; s.h += ANA(s.q); s.n++; s.ham++; s.q = s.q.map(() => 0); olay(s, k, 6); } // hepsini sök: tek hamle, Z ile geri gelir
  function bas(L, s, k, c) { // imlecin olduğu yerde E: elde çark varsa koy, yoksa oradakini al
    const e = s.el[k]; if (c < L.n) { s.im[k] = c; if (varmi(L, c, k)) s.sm[k] = c; if (e >= 0) tasi(L, s, k, e, c); else { const g = takili(L, s.q, k, c); if (g >= 0) { s.el[k] = g; olay(s, k, 3, g, c); } else olay(s, k, 5, -1, c); } return; }
    if (e >= 0) { s.im[k] = L.n + L.cek[k].indexOf(e); tasi(L, s, k, e, L.n); return; } al(L, s, k, L.cek[k][c - L.n]);
  }
  function al(L, s, k, g) { if (!tutar(L, s.q, k, g)) { olay(s, k, 8, g); return; } s.el[k] = g; olay(s, k, 3, g); s.im[k] = s.q[g] ? s.q[g] - 1 >> 1 : s.sm[k]; }
  function yuru(L, s, k, d) {
    const n = L.n, c = s.im[k], Z = L.cek[k].length; if (c < n) { const j = L.yon[k][c][d]; if (j >= 0) { s.im[k] = j; s.sm[k] = j; } else { const m = L.def.m, x = k ? 160 - m[c][0] : m[c][0]; s.im[k] = n + Math.max(0, Math.min(Z - 1, Math.floor(x / 160 * Z))); } }
    else if (d === 2) s.im[k] = s.sm[k]; else if (d < 2) s.im[k] = n + (c - n + (d ? 1 : Z - 1)) % Z; olay(s, k, 5, -1, s.im[k]);
  }
  // Girdi: 1 sol, 2 sağ, 4 yukarı, 8 aşağı (basılı tutulunca yineler), 16 geri al, 32 al/koy, 64 levha ile çekmece arası; fare: 128 * (1 + a * (n + 2) + b):
  //   a çark ise b hedef mil, n çekmece, n + 1 ele al; a = çark sayısı ise b tıklanan mil ya da n: elindekini çekmeceye bırak, n + 1: hepsini sök. Hepsi basış anında bir kez işler.
  function step(L, s, inp) {
    s.f++; if (s.son) return; let geri = 0;
    // geri alma yalnız basış anında, basış başına bir hamle: sayfa takılınca kabuk basılı tuşu tek karede 30 adım görebilir, yineleme olsaydı bir dokunuş iki hamle silerdi
    for (const k of [0, 1]) if (inp[k] & 16 && !(s.pb[k] & 16) && s.h && !geri) { geri = 1; const u = L.nc; const es = s.q; s.q = COZ(s.h.slice(-u)); s.h = s.h.slice(0, -u); s.n--; olay(s, k, 9); for (const j of [0, 1]) { const g = s.el[j]; if (g >= 0 && (s.q[g] !== es[g] || !tutar(L, s.q, j, g))) { s.el[j] = -1; olay(s, j, 7, g); } } } // yalnız geri alınan çarkı tutan el boşalır
    for (const k of [0, 1]) {
      const b = inp[k] | 0, e = s.pb[k], y = b & 111 & ~e, fa = b >> 7; s.tu[k] = b & 15 && !(y & 15) ? (s.tu[k] >= KAC + YINE ? KAC + 1 : s.tu[k] + 1) : 0; s.pb[k] = b; let r = y & 15; if (!r && s.tu[k] === KAC + YINE) r = b & 15;
      if (r) yuru(L, s, k, r & 1 ? 0 : r & 2 ? 1 : r & 4 ? 2 : 3); if (y & 64) { s.im[k] = s.im[k] < L.n ? L.n + Math.max(0, L.cek[k].indexOf(s.el[k])) : s.sm[k]; olay(s, k, 5, -1, s.im[k]); } if (y & 32) { bas(L, s, k, s.im[k]); if (s.son) return; }
      if (fa && fa !== e >> 7) { const a = Math.floor((fa - 1) / (L.n + 2)), c = (fa - 1) % (L.n + 2); if (a < L.nc) { if (c <= L.n) tasi(L, s, k, a, c); else al(L, s, k, a); } else if (a === L.nc) { if (c < L.n) { if (varmi(L, c, k)) bas(L, s, k, c); } else if (c === L.n) { if (s.el[k] >= 0) tasi(L, s, k, s.el[k], L.n); } else sok(L, s, k); } if (s.son) return; }
    }
  }
  const api = { DEG, MILPAY, build, varmi, sigar, iliski, carpma, araYaz, carpYaz, coz, bilgi, init, clone, step, tasi, tutar, takili, buyuk, obeb, ANA, COZ }; root.CarkSim = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
