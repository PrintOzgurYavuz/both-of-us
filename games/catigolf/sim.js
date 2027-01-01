// Çatı Golfü: yandan görünen çatılarda aynı anda oynanan golf. Yalnız + - * / ve Math.sqrt: iki bilgisayarda aynı sonuç.
// Girdi bitleri: 0-9 vuruş hızı x (512 eklenmiş), 10-19 hız y, 20 nişan alıyor, 21 vur, 22 mandal, 23 hangi çarşaf.
// Dünya 1440 x 810, +y aşağı. Top yarıçapı 10. Hız birimi: nokta / kare; girdideki tamsayı 42'ye bölünür.
(function (root) {
  const W = 1440, H = 810, R = 10, G = 0.26, VB = 42, VMAX = 12;
  const DUD = 15, DER = 30;                       // delik yarı genişliği, derinliği
  const ENCOK = 9;                                // en çok vuruş
  const SURE = 900, ILK = 200, BAK = 110, SON = 170; // vuruş süresi; tur başı bekleme; tur sonu
  const SEP = 130, INIS = 24, ASILI = 324;        // sepetin dönüşü, çarşafın inişi ve toplam süresi
  // malzeme: e sekme, mu yuvarlanma direnci (bu eğime kadar tutar), te sekerken yana kalan hız
  const MAL = {
    k: { e: 0.36, mu: 0.24, te: 0.9 },  // kiremit
    s: { e: 0.55, mu: 0.05, te: 0.97 }, // sac
    u: { e: 0.3, mu: 0.1, te: 0.94 },   // kurşun
    b: { e: 0.5, mu: 0.17, te: 0.93 },  // beton, karo
    a: { e: 0.52, mu: 0.15, te: 0.94 }, // ahşap
    c: { e: 0.5, mu: 0.05, te: 0.97 },  // cam
    h: { e: 0.08, mu: 0.5, te: 0.6 },   // halı, kilim
    t: { e: 0.45, mu: 0.25, te: 0.9 },  // tuğla, sıva
    d: { e: 0.94, mu: 0.05, te: 1 },    // çanak
    i: { e: 0.9, mu: 0.03, te: 1 },     // gerili ip
    o: { e: 0.25, mu: 0.4, te: 0.9 },   // halatlı kalas
  };
  const paket = (vx, vy, nis, vur, man, hng) => (Math.max(0, Math.min(1023, Math.round(vx * VB) + 512))) | (Math.max(0, Math.min(1023, Math.round(vy * VB) + 512)) << 10) | (nis ? 1 << 20 : 0) | (vur ? 1 << 21 : 0) | (man ? 1 << 22 : 0) | (hng ? 1 << 23 : 0);
  const coz = (u) => { let x = ((u & 1023) - 512) / VB, y = (((u >> 10) & 1023) - 512) / VB; const v = Math.sqrt(x * x + y * y); if (v > VMAX) { x *= VMAX / v; y *= VMAX / v; } return [x, y]; };

  // ---------- kurulum ----------
  // yükseklik: x'teki en üst çatı yüzeyi (kutular hariç). -1: orada çatı yok
  function yer(d, x) { let en = 1e9; for (const b of d.ev) { const p = b.p; for (let i = 0; i + 1 < p.length; i++) { const a = p[i], c = p[i + 1]; if (c[0] > a[0] && x >= a[0] && x <= c[0]) { const y = a[1] + ((c[1] - a[1]) * (x - a[0])) / (c[0] - a[0]); if (y < en) en = y; } } } return en < 1e8 ? en : -1; }
  function build(d) {
    const L = { def: d, ev: d.ev, kutu: d.kutu || [], ip: d.tel || [], canak: d.canak || [], don: d.don || [], baca: d.cek || [], su: d.su || [], boru: d.boru || [], guv: d.guv || [], per: d.per || [], kal: d.kal || [], asa: d.asa || [], harf: d.harf || [], cam: d.cam || [], kedi: d.kedi || [], pr: d.pr || [], ruz: d.ruz || null, islak: d.islak || 0, tee: d.tee, del: d.del, sep: d.sep, cz: d.cz || [], yuz: [], dyn: [], tork: [] };
    for (let c = 0; c < d.del.length; c++) L.yuz.push(zemin(L, d, c));
    L.oyn = L.don.length + L.kal.length + L.asa.length + L.harf.length + L.cam.length > 0;
    return L;
  }
  // yarım tur yay: t -1..1, tam daire gerekmeden (1-t²)/(1+t²) ile
  function zemin(L, d, c) {
    const S = [], ek = (x0, y0, x1, y1, m, tek) => S.push([x0, y0, x1, y1, m, tek ? 1 : 0]), [cx] = d.del[c]; let cy = d.del[c][1];
    if (cy === undefined) cy = yer(d, cx); const hx0 = cx - DUD, hx1 = cx + DUD;
    for (const b of d.ev) {
      const p = b.p, n = p.length;
      ek(p[0][0], H + 80, p[0][0], p[0][1], 't'); ek(p[n - 1][0], p[n - 1][1], p[n - 1][0], H + 80, 't');
      for (let i = 0; i + 1 < n; i++) {
        const a = p[i], q = p[i + 1], m = a[2] || b.m || 'k', at = (x) => a[1] + ((q[1] - a[1]) * (x - a[0])) / (q[0] - a[0]);
        if (q[0] > a[0] && hx0 < q[0] && hx1 > a[0]) { const u = at(Math.max(a[0], Math.min(q[0], cx))); if (Math.abs(u - cy) < 6) {
          if (hx0 > a[0]) { ek(a[0], a[1], hx0, at(hx0), m); ek(hx0, at(hx0), hx0, cy + DER, 't'); } if (hx1 < q[0]) { ek(hx1, cy + DER, hx1, at(hx1), 't'); ek(hx1, at(hx1), q[0], q[1], m); } ek(hx0, cy + DER, hx1, cy + DER, 't'); continue; } }
        ek(a[0], a[1], q[0], q[1], m);
      }
    }
    for (const k of L.kutu) { const y = k.y === undefined ? yer(d, k.x + k.w / 2) : k.y, y0 = y - k.h, m = k.m || 't'; if (k.ac) { ek(k.x, y, k.x, y0, m); ek(k.x + k.w, y0, k.x + k.w, y, m); ek(k.x, y - 8, k.x + k.w, y - 8, m); } else { ek(k.x, yer(d, k.x) > 0 && k.y === undefined ? yer(d, k.x) : y, k.x, y0, m); ek(k.x, y0, k.x + k.w, y0, m); ek(k.x + k.w, y0, k.x + k.w, yer(d, k.x + k.w) > 0 && k.y === undefined ? yer(d, k.x + k.w) : y, m); if (k.alt) ek(k.x, y, k.x + k.w, y, m); } }
    for (const q of L.cz) for (let i = 0; i + 1 < q.length; i++) ek(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], q[i][2] || 't');
    for (const q of L.ip) for (let i = 0; i + 1 < q.length; i++) ek(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], 'i', 1);
    for (const q of L.canak) { const P = yay(q, q[3], q[4]); for (let i = 0; i + 1 < P.length; i++) ek(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], 'd'); }
    const K = []; for (let i = 0; i * 48 < W + 200; i++) K.push([]); S.forEach((s, j) => { const a = Math.floor((Math.min(s[0], s[2]) - 16 + 100) / 48), b = Math.floor((Math.max(s[0], s[2]) + 16 + 100) / 48); for (let i = Math.max(0, a); i <= Math.min(K.length - 1, b); i++) K[i].push(S[j]); });
    return { S, K, cx, cy, hx0, hx1 };
  }
  // çanak: [x, y, yarı boy, yön x, yön y]; yön çanağın baktığı taraf. Beş parça, hafif içbükey
  function yay(q, ux, uy) { const n = Math.sqrt(ux * ux + uy * uy); ux /= n; uy /= n; const P = []; for (let i = -3; i <= 3; i++) { const a = (i / 3) * q[2], b = (i * i / 9) * q[2] * 0.36; P.push([q[0] - uy * a + ux * b, q[1] + ux * a + uy * b]); } return P; }

  const top = (x, y) => ({ x, y, vx: 0, vy: 0, d: 1, n: 0, ax: x, ay: y, m: 0, t: 0, i: 0, vs: 0, vr: 0, it: 0, bk: 0, hr: 0, mv: -1, h: 0, px: 0, py: 0, sx: x, sy: y });
  // d duruyor, n/ax/ay durma sayacı, m hali (0 çatıda, 1 delikte, 2 boruda, 3 sepette, 4 toplandı), vs vuruş, vr az önce çarpıldı, it rakip itti, bk bekleme, mv üstünde durduğu oynak, px/py görünen nişan
  function init(L) { const s = { f: 0, fz: 0, ft: ILK, tur: 0, by: [0, 0], top: [0, 0], ts: [], son: 0, kaz: -1, b: [top(0, 0), top(0, 0)], md: [1, 1], pr: [], kt: [], gv: [], cm: [], kd: [], pb: [0, 0], sc: [0, 0], ol: [0, []] }; turBasla(L, s); return s; }
  function turBasla(L, s) {
    s.tur++; s.fz = 0; s.ft = s.tur === 1 ? ILK : BAK; s.sc = [0, 0]; s.md = [1, 1]; s.pr = L.pr.map(() => [0, 0]); s.kt = L.kal.map((k) => [k[4] || 0, 0]); s.gv = L.guv.map(() => 0); s.cm = L.cam.map(() => 1); s.kd = L.kedi.map(() => 0);
    for (let k = 0; k < 2; k++) { const on = (k + s.tur + (L.def.no || 1) + 1) % 2, x = L.tee[0] + on * 27; s.b[k] = top(x, L.tee[1] === undefined ? yer(L.def, x) - R : L.tee[1] - R); } olay(s, 1);
  }
  const delik = (L, s) => (s.tur - 1) % L.yuz.length;
  const kt = (b) => ({ x: b.x, y: b.y, vx: b.vx, vy: b.vy, d: b.d, n: b.n, ax: b.ax, ay: b.ay, m: b.m, t: b.t, i: b.i, vs: b.vs, vr: b.vr, it: b.it, bk: b.bk, hr: b.hr, mv: b.mv, h: b.h, px: b.px, py: b.py, sx: b.sx, sy: b.sy });
  function clone(s) { return { f: s.f, fz: s.fz, ft: s.ft, tur: s.tur, by: s.by.slice(), top: s.top.slice(), ts: s.ts.map((q) => q.slice()), son: s.son, kaz: s.kaz, b: [kt(s.b[0]), kt(s.b[1])], md: s.md.slice(), pr: s.pr.map((q) => q.slice()), kt: s.kt.map((q) => q.slice()), gv: s.gv.slice(), cm: s.cm.slice(), kd: s.kd.slice(), pb: s.pb.slice(), sc: s.sc.slice(), ol: s.ol && [s.ol[0], s.ol[1].map((q) => q.slice())] }; }
  // olaylar (son sekizi durur): [no, x, y, güç, kim, kare]. 1 tur başı, 2 vuruş, 3 sekme, 4 top topa, 5 delik, 6 düştü, 7 sepetten çıktı, 8 çarşaf indi, 9 çarşafa çarptı, 10 boruya girdi, 11 borudan çıktı, 12 güvercin, 13 cam, 14 suya girdi, 15 pervane, 16 kedi, 17 süre doldu, 18 tur bitti, 19 maç bitti, 20 kenardan döndü, 21 hak bitti
  function olay(s, ne, x = 0, y = 0, g = 0, k = -1) { if (!s.ol) return; s.ol[0]++; s.ol[1].push([ne, Math.round(x), Math.round(y), Math.round(g * 10) / 10, k, s.f]); if (s.ol[1].length > 8) s.ol[1].shift(); }

  // ---------- zamana bağlı nesneler ----------
  const yumus = (t) => t * t * (3 - 2 * t);
  // asansör: [x, w, y0, y1, yarı dönem, faz, bekleme]; iki uçta bekler
  function asaYer(q, f) { const T = q[4], B = q[6] || 0, P = 2 * (T + B), u = (((f + q[5]) % P) + P) % P; let t = u < T ? u / T : u < T + B ? 1 : u < 2 * T + B ? 1 - (u - T - B) / T : 0; return q[2] + (q[3] - q[2]) * yumus(t); }
  // dönen çanak: [x, y, yarı boy, [[yön x, yön y]...], süre]; yönler arasında yavaşça döner
  function donYon(q, f) { const n = q[3].length, T = q[4], u = f % (T * n), i = Math.floor(u / T), t = Math.max(0, Math.min(1, (u - i * T - T * 0.62) / (T * 0.38))), a = q[3][i], b = q[3][(i + 1) % n], e = yumus(t), x = a[0] + (b[0] - a[0]) * e, y = a[1] + (b[1] - a[1]) * e, l = Math.sqrt(x * x + y * y); return [x / l, y / l]; }
  // harf: [x, y, w, h, dönem, açık başlangıç, açık bitiş]; yanıkken katı
  const harfAcik = (q, f) => { const u = f % q[4]; return q[5] < q[6] ? u >= q[5] && u < q[6] : u >= q[5] || u < q[6]; };
  // rüzgâr: her değer T kare sürer, sona doğru ötekine kayar
  function ruzgar(L, f) { const z = L.ruz; if (!z) return 0; const n = z.v.length, i = Math.floor(f / z.T) % n, u = (f % z.T) / z.T, t = u < 0.75 ? 0 : yumus((u - 0.75) * 4); return z.v[i] + (z.v[(i + 1) % n] - z.v[i]) * t; }
  // baca çekişi: [x0, x1, yüst, yalt, hız, dönem, açık, yana kayış]; dönem yoksa hep açık
  const cekAcik = (q, f) => !q[5] || f % q[5] < q[6];
  function oynaklar(L, s) {
    const D = L.dyn; D.length = 0; const f = s.f;
    for (let i = 0; i < L.asa.length; i++) { const q = L.asa[i], y = asaYer(q, f), v = y - asaYer(q, f - 1); D.push([q[0], y, q[0] + q[1], y, 'a', 0, v, v, i], [q[0], y + 12, q[0] + q[1], y + 12, 'a', 0, v, v, i]); }
    for (let i = 0; i < L.kal.length; i++) { const q = L.kal[i], t = s.kt[i]; D.push([q[0] - q[2], q[1] - t[0], q[0] + q[2], q[1] + t[0], 'o', 0, -t[1], t[1], 10 + i]); }
    for (let i = 0; i < L.harf.length; i++) { const q = L.harf[i]; if (harfAcik(q, f)) { const a = q[0], b = q[1], c = a + q[2], e = b + q[3]; D.push([a, b, c, b, 's', 0, 0, 0, 20 + i], [a, b, a, e, 's', 0, 0, 0, 20 + i], [c, b, c, e, 's', 0, 0, 0, 20 + i], [a, e, c, e, 's', 0, 0, 0, 20 + i]); } }
    for (let i = 0; i < L.cam.length; i++) if (s.cm[i]) { const q = L.cam[i]; D.push([q[0], q[1], q[2], q[3], 'c', 0, 0, 0, 30 + i]); }
    for (let i = 0; i < L.don.length; i++) { const q = L.don[i], u = donYon(q, f), P = yay(q, u[0], u[1]); for (let j = 0; j + 1 < P.length; j++) D.push([P[j][0], P[j][1], P[j + 1][0], P[j + 1][1], 'd', 0, 0, 0, 40 + i]); }
  }

  // ---------- top ----------
  let TX = 0, TY = 0, TM = null, TV = -1; // son basılan zemin: normal, malzeme, oynak
  function carp(L, s, b, q, dyn) {
    const x0 = q[0], y0 = q[1], ex = q[2] - x0, ey = q[3] - y0, l2 = ex * ex + ey * ey; let u = l2 ? ((b.x - x0) * ex + (b.y - y0) * ey) / l2 : 0; u = u < 0 ? 0 : u > 1 ? 1 : u;
    let nx = b.x - x0 - ex * u, ny = b.y - y0 - ey * u; const d2 = nx * nx + ny * ny; if (d2 >= R * R || d2 < 1e-9) return;
    const d = Math.sqrt(d2); nx /= d; ny /= d; if (q[4] === 'i' && (ny > -0.3 || b.vy < -0.5)) return; // ip yalnız üstten tutar
    const M = MAL[q[4]], wy = dyn ? q[6] + (q[7] - q[6]) * u : 0; b.x += nx * (R - d); b.y += ny * (R - d);
    const vn = b.vx * nx + (b.vy - wy) * ny; if (ny < -0.25) { TX = nx; TY = ny; TM = M; TV = dyn ? q[8] : -1; }
    if (vn >= 0) return;
    if (dyn) { const k = q[8]; if (k >= 30 && k < 40 && vn < -4.2) { s.cm[k - 30] = 0; b.vx *= 0.72; b.vy *= 0.72; for (const o of s.b) o.d = o.mv === k ? 0 : o.d; olay(s, 13, b.x, b.y, -vn); q[2] = q[0]; q[3] = q[1] - 999; return; } if (k >= 10 && k < 20 && ny < 0) { const z = L.kal[k - 10]; L.tork[k - 10] += ((b.x - z[0]) / z[2]) * (vn < -1.2 ? -vn * 0.5 : 0); } }
    const e = vn > -1.1 ? 0 : M.e, j = -(1 + e) * vn; b.vx += nx * j; b.vy += ny * j;
    if (e) { const tx = -ny, ty = nx, vt = b.vx * tx + b.vy * ty, k = vt * (M.te - 1); b.vx += tx * k; b.vy += ty * k; olay(s, 3, b.x - nx * R, b.y - ny * R, -vn, 'ksubacht dio'.indexOf(q[4])); }
  }
  // bir karelik top hareketi
  function yuru(L, Y, s, b, k) {
    const f = s.f, gx0 = b.x, gy0 = b.y; b.vy += G; let su = 0;
    if (L.ruz && b.h) b.vx += ruzgar(L, f); // rüzgâr yalnız havadaki topu iter
    for (const q of L.baca) if (b.x > q[0] && b.x < q[1] && b.y > q[2] && b.y < q[3] && cekAcik(q, f)) { b.vy += (-q[4] - b.vy) * 0.075; b.vx = b.vx * 0.985 + (q[7] || 0); }
    for (const q of L.su) if (b.x > q[0] && b.x < q[1] && b.y > q[2] - R && b.y < q[3] + R) { const dal = Math.min(1, (b.y + R - q[2]) / (2 * R)); if (b.vy > 2 && b.y - b.vy + R < q[2]) olay(s, 14, b.x, q[2], b.vy); b.vy -= G * 1.7 * dal; const c = 1 - 0.09 * dal; b.vx *= c; b.vy *= c; su = 1; }
    const v = Math.sqrt(b.vx * b.vx + b.vy * b.vy), n = v > 1 ? Math.ceil(v / 5) : 1; TM = null; TV = -1; const D = L.dyn;
    for (let a = 0; a < n; a++) {
      const ox = b.x; b.x += b.vx / n; b.y += b.vy / n; const c = Y.K[Math.floor((b.x + 100) / 48)];
      if (c) for (let i = 0; i < c.length; i++) { const q = c[i]; if (q[1] < b.y - R && q[3] < b.y - R) continue; if (q[1] > b.y + R && q[3] > b.y + R) continue; carp(L, s, b, q, 0); }
      for (let i = 0; i < D.length; i++) carp(L, s, b, D[i], 1);
      for (let i = 0; i < L.pr.length; i++) { const p = s.pr[i], q = L.pr[i]; if (p[0] > INIS && p[0] < ASILI - INIS && b.y > q[1] - 4 && b.y < q[1] + q[2] + 4 && (ox - q[0]) * (b.x - q[0]) <= 0 && ox !== q[0]) { b.x = q[0] + (ox < q[0] ? -1.5 : 1.5); const g = Math.abs(b.vx); b.vx *= -0.12; b.vy *= 0.6; if (g > 0.5) olay(s, 9, q[0], b.y, g, i); } }
      for (let i = 0; i < L.per.length; i++) { const q = L.per[i], x = b.x - q[0], y = b.y - q[1], m = q[2] + R, d2 = x * x + y * y; if (d2 < m * m && d2 > 0.01) { const d = Math.sqrt(d2), nx = x / d, ny = y / d, vn = b.vx * nx + b.vy * ny; b.x = q[0] + nx * m; b.y = q[1] + ny * m; if (vn < 0) { b.vx -= 1.6 * vn * nx; b.vy -= 1.6 * vn * ny; } const tx = -ny * q[3], ty = nx * q[3], vt = b.vx * tx + b.vy * ty, j = (q[4] - vt) * 0.75; if (j > 0) { b.vx += tx * j; b.vy += ty * j; } if (b.vx * nx + b.vy * ny < 1.5) { b.vx += nx * 1.5; b.vy += ny * 1.5; } if (b.vy > 1 && nx * nx > 0.3) { const z = yer(L.def, b.x); if (z > 0 && z - b.y < 2.2 * R) { const h = q[4] * 0.7; b.vx = nx < 0 ? -h : h; b.vy = -1; } } olay(s, 15, b.x, b.y, 5, i); } }
      if (b.x > Y.hx0 && b.x < Y.hx1 && b.y > Y.cy + 6 && b.y < Y.cy + DER + 4) { b.m = 1; b.t = f; b.vx = b.vy = 0; b.x = Y.cx; b.y = Y.cy + DER - R; olay(s, 5, Y.cx, Y.cy, v, k); return; }
    }
    for (let i = 0; i < L.guv.length; i++) { const q = L.guv[i]; if (!s.gv[i] && b.x > q[0] - R && b.x < q[1] + R && b.y > q[2] - 26 - R && b.y < q[2] + 2) { s.gv[i] = q[3] || 480; b.vx *= 0.22; b.vy *= 0.4; olay(s, 12, b.x, q[2], 1, i); } }
    for (let i = 0; i < L.boru.length; i++) { const q = L.boru[i], x = b.x - q[0], y = b.y - q[1]; if (x * x + y * y < q[2] * q[2]) { b.m = 2; b.i = i; b.t = q[7]; b.ay = v; b.vx = b.vy = 0; b.x = q[0]; b.y = q[1]; b.mv = -1; olay(s, 10, b.x, b.y, 1, k); return; } }
    if (TM && !su) { // yuvarlanma: eğim malzemenin tuttuğundan azsa top sonunda durur
      const mu = TM.mu * (L.islak && TM !== MAL.h ? L.islak : 1), tx = -TY, ty = TX, vt = b.vx * tx + b.vy * ty, fr = mu * G * -TY; if (Math.abs(vt) <= fr) { const k0 = (b.x - gx0) * tx + (b.y - gy0) * ty; if (Math.abs(k0) < 0.4) { b.x -= tx * k0; b.y -= ty * k0; } /* tutunan top yokuşta milim milim kaymaz */ b.vx -= tx * vt; b.vy -= ty * vt; if (Math.abs(TX) < mu * -TY + 0.02) { b.vx = 0; b.vy = TV >= 0 && TV < 20 ? b.vy : 0; } } else { const j = vt > 0 ? -fr : fr; b.vx += tx * j; b.vy += ty * j; }
    } else if (su) { b.vx *= 0.985; if (Math.abs(b.vy) < 0.08 && Math.abs(b.vx) < 0.06) b.vx = 0; }
    b.h = TM || su ? 0 : 1; if (++b.hr > 720) { b.vx *= 0.95; if (b.hr > 1000) { b.hr = 0; b.m = 3; b.t = SEP; b.x = b.sx; b.y = b.sy; b.vx = b.vy = 0; b.mv = -1; return; } } // sonsuz gidip gelme olmasın: on iki saniyede ağırlaşır, sonra sepet alır
    // durdu mu: kısa süre aynı yerde kaldıysa
    if (TV >= 0 && TV < 10) b.ay += L.asa[TV] ? asaYer(L.asa[TV], f) - asaYer(L.asa[TV], f - 1) : 0;
    const gx = b.x - b.ax, gy = b.y - b.ay; if (gx * gx + gy * gy > 0.7) { b.ax = b.x; b.ay = b.y; b.n = 0; } else if (++b.n > 14 && (TM || su)) { b.d = 1; b.n = 0; b.hr = 0; b.vx = b.vy = 0; b.mv = TV; b.bk = 0; if (TV < 0) { b.sx = b.x; b.sy = b.y; } }
    if (b.y > H + 40 || b.x < -60 || b.x > W + 60) dus(L, s, b, k);
  }
  // sokağa düşen: kendi düştüyse vurduğu yere döner ve bir vuruş yazılır; rakip ittiyse vuruş yazılmaz ama gerideki makaraya döner
  function dus(L, s, b, k) {
    const fx = b.x; let x = b.sx, y = b.sy; if (b.it) { const cx = L.yuz[delik(L, s)].cx; for (const q of L.sep) if (q <= b.sx - 20 && Math.abs(q - cx) > 34) { x = q; y = yer(L.def, q) - R; } } else b.vs++;
    b.m = 3; b.t = SEP; b.x = x; b.y = y; b.vx = b.vy = 0; b.mv = -1; olay(s, 6, fx, H, b.it, k);
  }
  // dönüş yerinde rakip duruyorsa yanındaki boş yere konur: çatısı olan, duvara gömülmeyen, deliğin üstü olmayan. Orası darsa en yakın gerideki makara
  function yanKoy(L, Y, b, o) {
    for (const x of [22, -22, 44, -44, 66, -66].map((u) => o.x + u).concat(L.sep.filter((q) => q < o.x - 21).reverse(), L.sep.filter((q) => q > o.x + 21))) {
      const z = yer(L.def, x), su = L.su.some((q) => x > q[0] + R && x < q[1] - R && o.y > q[2] - 2 * R && o.y < q[3]), y = su ? o.y : z - R; if (!su && (z < 0 || Math.abs(y - o.y) > 30 && !L.sep.includes(x)) || Math.abs(x - Y.cx) < DUD + R) continue;
      if (Y.S.every((q) => { const ex = q[2] - q[0], ey = q[3] - q[1], l2 = ex * ex + ey * ey; let t = l2 ? ((x - q[0]) * ex + (y - q[1]) * ey) / l2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const dx = x - q[0] - ex * t, dy = y - q[1] - ey * t; return dx * dx + dy * dy > 0.64 * R * R; })) { b.x = x; b.y = y; return; }
    }
  }
  function toptop(s) {
    const a = s.b[0], b = s.b[1]; if (a.m || b.m || !a.vs || !b.vs || (a.d && b.d)) return; let x = b.x - a.x, y = b.y - a.y; const d2 = x * x + y * y; if (d2 >= 4 * R * R) return;
    let d = Math.sqrt(d2); if (d < 0.01) { x = 1; y = 0; d = 1; } const nx = x / d, ny = y / d, o = R - d / 2, yv = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
    if (yv <= 0.6 && (a.d || b.d)) { const q = a.d ? b : a, yn = a.d ? 1 : -1; q.x += yn * nx * 2 * o; q.y += yn * ny * 2 * o; if (yv > 0) { q.vx += yn * yv * nx; q.vy += yn * yv * ny; } if (q.n > 14) { q.d = 1; q.n = 0; q.hr = 0; q.vx = q.vy = 0; q.bk = 0; q.mv = -1; q.sx = q.x; q.sy = q.y; } return; } // duran topa yaslanan top: yavaşsa o da durur
    a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o;
    const vn = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (vn <= 0.02) return; const j = vn * (vn > 0.7 ? 0.94 : 0.5); if (a.d && !b.d) { a.vr = 24; a.it = 1; } if (b.d && !a.d) { b.vr = 24; b.it = 1; } if (!a.d && !b.d) { a.it = b.it = 1; }
    a.d = b.d = 0; if (vn > 0.6) a.n = b.n = 0; a.mv = b.mv = -1; a.vx -= j * nx; a.vy -= j * ny; b.vx += j * nx; b.vy += j * ny; if (vn > 0.6) olay(s, 4, (a.x + b.x) / 2, (a.y + b.y) / 2, vn);
  }
  const durgun = (b) => b.m === 0 && (b.d || b.vr > 0 || (b.n > 3 && b.vx * b.vx + b.vy * b.vy < 0.5));
  // vuruş: girdideki hız; sudan çıkan top yarı yolda
  function vur(L, s, b, k, vx, vy) {
    for (const q of L.su) if (b.x > q[0] && b.x < q[1] && b.y > q[2] - R * 1.5 && b.y < q[3] + R) { vx *= 0.8; vy *= 0.8; }
    const o = s.b[1 - k]; if (o.m === 0 && o.d && o.vs && b.vs && o.y < b.y - 4 && Math.abs(o.x - b.x) < 2 * R && b.y - o.y < 2 * R + 2) { o.d = 0; o.n = 0; o.it = 1; o.vr = 24; o.mv = -1; } // üstünde duran top boşta kalır
    b.vx = vx; b.vy = vy; b.d = 0; b.n = 0; b.ax = -99; b.mv = -1; b.vs++; b.it = 0; b.vr = 0; b.bk = 0; b.hr = 0; b.px = b.py = 0; olay(s, 2, b.x, b.y, Math.sqrt(vx * vx + vy * vy), k);
  }

  const kusta = (q, b) => b.m === 0 && b.x > q[0] - 30 && b.x < q[1] + 30 && b.y > q[2] - 60 && b.y < q[2] + 2;
  // dünyanın bir karesi: toplar, kalas, çarşaf, güvercin. Bot ve nişan öngörüsü de bunu kullanır
  function dunya(L, s) {
    const Y = L.yuz[delik(L, s)]; if (L.oyn) oynaklar(L, s); const nk = L.kal.length; for (let i = 0; i < nk; i++) L.tork[i] = 0;
    for (let k = 0; k < 2; k++) {
      const b = s.b[k]; if (b.vr > 0) b.vr--;
      if (b.m === 0) {
        if (b.d) { // duran top: altındaki oynak onu taşır ya da uyandırır
          if (b.mv >= 0) { const i = b.mv; if (i < 10) { b.y += asaYer(L.asa[i], s.f) - asaYer(L.asa[i], s.f - 1); } else if (i < 20) { const q = L.kal[i - 10], t = s.kt[i - 10]; L.tork[i - 10] += (b.x - q[0]) / q[2] * 0.12; if (Math.abs(t[1]) > 0.045) { b.d = 0; b.n = 0; yuru(L, Y, s, b, k); } } else if (i < 30 && !harfAcik(L.harf[i - 20], s.f)) { b.d = 0; b.n = 0; b.mv = -1; } else if (i < 40 && !s.cm[i - 30]) { b.d = 0; b.n = 0; b.mv = -1; } }
          for (let i = 0; i < L.kedi.length; i++) { const q = L.kedi[i]; if (b.vs && b.x > q[0] && b.x < q[1] && Math.abs(b.y + R - yer(L.def, b.x)) < 6) { if (++s.kd[i] > q[4]) { s.kd[i] = 0; b.d = 0; b.n = 0; b.ax = -99; b.mv = -1; b.vx = q[2]; b.vy = q[3]; b.it = 1; olay(s, 16, b.x, b.y, 1, i); } } }
        } else { yuru(L, Y, s, b, k); if (b.m === 0 && TV >= 10 && TV < 20) { const q = L.kal[TV - 10]; L.tork[TV - 10] += (b.x - q[0]) / q[2] * 0.12; } }
      } else if (b.m === 2) { if (--b.t <= 0) { const q = L.boru[b.i]; b.m = 0; b.x = q[3]; b.y = q[4]; b.vx = q[5] * (0.55 + 0.13 * b.ay); b.vy = q[6]; b.d = 0; b.n = 0; b.ax = -99; olay(s, 11, b.x, b.y, 1, k); } } else if (b.m === 3) { if (--b.t <= 0) { const o = s.b[1 - k]; if (o.m === 0 && o.vs && Math.abs(o.x - b.x) < 21 && Math.abs(o.y - b.y) < 21) yanKoy(L, Y, b, o); b.m = 0; b.vx = b.vy = 0; b.d = 1; b.n = 0; b.hr = 0; b.it = 0; b.bk = 0; b.mv = -1; b.sx = b.x; b.sy = b.y; olay(s, 7, b.x, b.y, 1, k); } }
    }
    toptop(s);
    for (let i = 0; i < nk; i++) { const q = L.kal[i], t = s.kt[i]; t[1] = (t[1] + L.tork[i]) * 0.985; t[0] += t[1]; if (t[0] > q[3]) { t[0] = q[3]; t[1] = t[1] > 1 ? -t[1] * 0.2 : 0; } if (t[0] < -q[3]) { t[0] = -q[3]; t[1] = t[1] < -1 ? -t[1] * 0.2 : 0; } }
    for (const p of s.pr) if (p[0] && ++p[0] >= ASILI) p[0] = 0;
    for (let i = 0; i < s.gv.length; i++) if (s.gv[i] && (s.gv[i] > 60 || !kusta(L.guv[i], s.b[0]) && !kusta(L.guv[i], s.b[1]))) s.gv[i]--; // kuşlar top yanlarındayken dönmez
    s.f++;
  }

  function step(L, s, u) {
    if (s.son) { s.f++; return; }
    for (let k = 0; k < 2; k++) {
      const b = s.b[k], g = u[k] | 0, vr = g & (1 << 21), md = g & (1 << 22), es = s.pb[k]; s.pb[k] = g & (3 << 21);
      if (s.fz < 2 && (g & (1 << 20)) && b.m === 0) { const [x, y] = coz(g); b.px = x; b.py = y; } else if (!(g & (1 << 21))) { b.px = b.py = 0; }
      if (s.fz !== 1) continue;
      if (vr && !(es & (1 << 21)) && durgun(b) && b.vs < ENCOK) { const [x, y] = coz(g); if (x * x + y * y > 0.5) vur(L, s, b, k, x, y); }
      if (md && !(es & (1 << 22)) && s.md[k] && s.pr.length) { const i = Math.min(s.pr.length - 1, (g >> 23) & 1); if (!s.pr[i][0]) { s.pr[i] = [1, k]; s.md[k] = 0; olay(s, 8, L.pr[i][0], L.pr[i][1], 1, k); } }
      if (b.m === 0 && b.d) { if (++b.bk > SURE) { b.bk = 0; b.vs++; olay(s, 17, b.x, b.y, 1, k); } if (b.vs >= ENCOK) { b.m = 4; olay(s, 21, b.x, b.y, 0, k); } }
    }
    dunya(L, s);
    if (s.fz === 0) { if (--s.ft <= 0) { s.fz = 1; s.ft = 0; for (const b of s.b) b.bk = 0; } } else if (s.fz === 1) turBitti(L, s); else if (--s.ft <= 0) ilerle(L, s);
  }
  // yaşıyor mu: rakip n vuruşta soktuysa, ondan az vuruşla sokma yolu kaldı mı
  const umut = (b, n) => b.m !== 1 && b.m !== 4 && (b.m === 0 && b.d ? b.vs + 1 < n : b.m === 3 ? b.vs + 1 < n : b.vs < n);
  function turBitti(L, s) {
    const [a, b] = s.b; let w = -2; const ia = a.m === 1, ib = b.m === 1;
    if (ia && ib) w = a.vs !== b.vs ? (a.vs < b.vs ? 0 : 1) : a.t !== b.t ? (a.t < b.t ? 0 : 1) : s.tur % 2; else if (ia && !umut(b, a.vs)) w = 0; else if (ib && !umut(a, b.vs)) w = 1; else if (a.m === 4 && b.m === 4) w = -1;
    if (w === -2) return; if (w >= 0) s.by[w]++; for (let k = 0; k < 2; k++) s.top[k] += s.b[k].vs; s.ts.push([a.vs, b.vs, ia ? 1 : 0, ib ? 1 : 0, w]); s.fz = 2; s.ft = SON; olay(s, 18, 0, 0, 0, w);
  }
  function ilerle(L, s) {
    const e = s.by[0] >= 2 ? 0 : s.by[1] >= 2 ? 1 : -1; if (e < 0 && s.tur < 5) { turBasla(L, s); return; }
    s.son = 1; s.kaz = e >= 0 ? e : s.by[0] !== s.by[1] ? (s.by[0] > s.by[1] ? 0 : 1) : s.top[0] !== s.top[1] ? (s.top[0] < s.top[1] ? 0 : 1) : -1; olay(s, 19, 0, 0, 0, s.kaz);
  }
  // tek top denemesi: rakip yok sayılır. Durduğunda ya da düştüğünde biter. { x, y, m, t, vs, yol }
  function dene(L, s0, k, vx, vy, kare = 420, yol = null) {
    const s = clone(s0); s.ol = null; const o = s.b[1 - k]; o.m = 4; const b = s.b[k]; vur(L, s, b, k, vx, vy); const v0 = b.vs; let t = 0, en = b.y;
    while (t < kare && !(b.m === 0 && b.d) && b.m !== 1 && b.m !== 3) { dunya(L, s); t++; if (yol) yol.push([b.x, b.y, b.m]); }
    return { x: b.x, y: b.y, m: b.m, t, dus: b.vs > v0 ? 1 : 0, i: b.i, s, mv: b.mv };
  }

  const api = { W, H, R, G, VB, VMAX, DUD, DER, ENCOK, SURE, INIS, ASILI, SEP, SON, ILK, MAL, build, init, clone, step, dunya, dene, vur, yer, yay, delik, durgun, kusta, umut, paket, coz, asaYer, donYon, harfAcik, ruzgar, cekAcik, turBasla, zemin };
  root.CatiSim = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
