// Buz Evi çizim takımı: bakır ve kalaylı çaydanlık (torna gibi dilim dilim), köylüler, kazlar, köy, buz. Hepsi kodla.
(function (root) {
  const TAU = Math.PI * 2, KY = 0.84, Y0 = 262, py = (y) => Y0 + y * KY;
  const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16)), kar = (a, b, t) => { const p = hex(a), q = hex(b); return `rgb(${p.map((v, i) => Math.round(lerp(v, q[i], t))).join()})`; };
  const rampa = (l, t) => { t = cl(t) * (l.length - 1); const i = Math.min(l.length - 2, Math.floor(t)); return kar(l[i], l[i + 1], t - i); };
  const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  // iki tarafın renkleri: bakır + kök boya kırmızısı, kalay + çivit mavisi
  const TK = [{ ad: 'Bakır', iyelik: 'Bakır’ın', da: 'Bakır’da', ip: '#c2402b', koyu: '#7d2418', acik: '#f0a26b', maden: ['#3a160d', '#8a3f1e', '#c9733a', '#f0a865', '#ffe6bf'], kaban: '#a03d2b' },
    { ad: 'Kalay', iyelik: 'Kalay’ın', da: 'Kalay’da', ip: '#2d5fa6', koyu: '#1c3a68', acik: '#a9c6e8', maden: ['#1e2932', '#566672', '#94a5b0', '#d3dee3', '#ffffff'], kaban: '#31527f' }];
  const yaz = (c, s, x, y, px, col, o = {}) => { c.font = `${o.k || 800} ${px}px "Bricolage Grotesque", sans-serif`; c.textAlign = o.a || 'center'; c.textBaseline = 'middle'; if (o.kon) { c.lineJoin = 'round'; c.lineWidth = o.kw || px * 0.24; c.strokeStyle = o.kon; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); return c.measureText(s).width; };
  const cok = (c, l) => { c.beginPath(); l.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.closePath(); };
  const elips = (c, x, y, a, b = a * KY, r = 0) => { c.beginPath(); c.ellipse(x, y, Math.max(0.01, a), Math.max(0.01, b), r, 0, TAU); };
  // dalgalı kapalı çizgi: elle kesilmiş gibi
  const yumru = (c, x, y, a, b, n, oy, sd) => { c.beginPath(); for (let i = 0; i <= n; i++) { const q = (i % n) / n * TAU, r = 1 + (rnd(sd + (i % n)) - 0.5) * oy; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(q) * a * r, y + Math.sin(q) * b * r); } c.closePath(); };

  // ---------- çaydanlık ----------
  const PROF = [[0, 0.72], [0.06, 0.8], [0.3, 0.97], [0.5, 1], [0.72, 0.93], [0.92, 0.72], [1.02, 0.54], [1.06, 0.52], [1.07, 0.6], [1.12, 0.6], [1.26, 0.45], [1.36, 0.24], [1.4, 0.12], [1.44, 0.11], [1.47, 0.17], [1.56, 0.17], [1.62, 0.08]];
  const PROG = [[0, 0.8], [0.08, 0.88], [0.4, 1], [0.7, 0.96], [1.05, 0.68], [1.3, 0.46], [1.62, 0.44], [1.8, 0.58], [1.86, 0.6], [1.88, 0.55], [2.0, 0.4], [2.08, 0.14], [2.14, 0.17], [2.22, 0.15], [2.28, 0.06]];
  const pr = (P, z) => { for (let i = 1; i < P.length; i++) if (z <= P[i][0]) return lerp(P[i - 1][1], P[i][1], (z - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return P[P.length - 1][1]; };
  const ZK = 0.56; // yüksekliğin ekrandaki kısalması
  function caydanlikCiz(c, R, t, agir, aci) {
    const P = agir ? PROG : PROF, M = TK[t].maden, top = P[P.length - 1][0], dx = Math.cos(aci), dy = Math.sin(aci), X = (r, z) => dx * r * R, Yy = (r, z) => (dy * r * KY - z * ZK) * R;
    const emzik = () => { const n = 15, z0 = agir ? 0.7 : 0.42, z1 = agir ? 1.72 : 1.12, r1 = agir ? 1.28 : 1.5; for (let k = 0; k < 2; k++) for (let i = 0; i <= n; i++) { const q = i / n, r = lerp(0.82, r1, q), z = lerp(z0, z1, q * q * 0.7 + q * 0.3), w = lerp(0.23, 0.115, Math.sqrt(q)) * R; const x = X(r), y = Yy(r, z); if (!k) { c.fillStyle = M[0]; c.beginPath(); c.arc(x, y, w + R * 0.045, 0, TAU); c.fill(); } else { const g = c.createLinearGradient(x - w, y - w, x + w, y + w); g.addColorStop(0, M[3]); g.addColorStop(0.45, M[2]); g.addColorStop(1, M[1]); c.fillStyle = g; c.beginPath(); c.arc(x, y, w, 0, TAU); c.fill(); if (i === n) { c.fillStyle = '#1c0f0a'; elips(c, x, y - w * 0.12, w * 0.6, w * 0.5); c.fill(); } } } };
    const kulp = () => { const L = agir ? [[0.45, 1.72], [1.0, 1.85], [1.36, 1.45], [1.28, 0.9], [0.95, 0.5]] : [[0.62, 0.98], [1.06, 1.34], [1.46, 1.1], [1.4, 0.62], [0.96, 0.3]]; const ciz = (w, col) => { c.strokeStyle = col; c.lineWidth = w * R; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(X(-L[0][0]), Yy(-L[0][0], L[0][1])); c.bezierCurveTo(X(-L[1][0]), Yy(-L[1][0], L[1][1]), X(-L[2][0]) , Yy(-L[2][0], L[2][1]), X(-L[3][0]), Yy(-L[3][0], L[3][1])); c.lineTo(X(-L[4][0]), Yy(-L[4][0], L[4][1])); c.stroke(); }; ciz(0.27, M[0]); ciz(0.18, M[1]); ciz(0.07, M[3]); c.setLineDash([R * 0.09, R * 0.07]); c.lineCap = 'butt'; ciz(0.21, TK[t].ip); c.setLineDash([]); };
    if (dy < 0) emzik(); else kulp();
    // gövde: alttan üste ince elipsler, her birine madeni yansıma
    c.fillStyle = M[0]; elips(c, 0, 0, P[0][1] * R + R * 0.05); c.fill();
    for (let z = 0, dz = 0.03; z <= top; z += dz) {
      const r = pr(P, z), dr = (pr(P, Math.min(top, z + 0.03)) - pr(P, Math.max(0, z - 0.03))) / 0.06, nz = -dr / Math.sqrt(1 + dr * dr), nh = 1 / Math.sqrt(1 + dr * dr), y = -z * ZK * R, g = c.createLinearGradient(-r * R, 0, r * R, 0);
      const kus = z > 0.4 && z < 0.55, oy = agir && z > 1.42 && z < 1.54, topuz = z > top - 0.17;
      for (let i = 0; i <= 10; i++) { const u = i / 5 - 1, f = Math.sqrt(Math.max(0, 1 - u * u)), lig = -0.62 * u * nh + 0.32 * f * nh + 0.62 * nz, band = 0.13 * Math.sin(u * 7 + z * 3) + 0.1 * Math.sin(u * 15 - z * 5), v = 0.29 + lig * 0.56 + band + (u > 0.8 ? (u - 0.8) * 1.5 : 0); const col = kus || oy ? rampa([TK[t].koyu, TK[t].ip, TK[t].ip, TK[t].acik], v * 0.9) : topuz ? rampa(['#1d1512', '#3c2a20', '#7a5638', '#c79a66'], v) : rampa(M, v); g.addColorStop(i / 10, col); }
      c.fillStyle = g; elips(c, 0, y, r * R); c.fill();
    }
    // kazıma süsler dönüşü gösterir
    const sus = (z, n, ciz) => { const r = pr(P, z); for (let i = 0; i < n; i++) { const a = aci + (i / n) * TAU, s = Math.sin(a); if (s < 0.02) continue; ciz(Math.cos(a) * r * R, (s * r * KY - z * ZK) * R, Math.abs(s)); } };
    sus(0.475, 9, (x, y, s) => { c.fillStyle = '#fbeeda'; c.beginPath(); c.moveTo(x, y - R * 0.075); c.lineTo(x + R * 0.075 * s, y); c.lineTo(x, y + R * 0.075); c.lineTo(x - R * 0.075 * s, y); c.fill(); });
    sus(0.76, 14, (x, y, s) => { c.fillStyle = 'rgba(30,12,6,.55)'; c.beginPath(); c.ellipse(x, y, R * 0.045 * s + 0.2, R * 0.045, 0, 0, TAU); c.fill(); });
    c.strokeStyle = 'rgba(30,12,6,.35)'; c.lineWidth = R * 0.025; for (const z of [0.84, 0.66, 0.3]) { c.beginPath(); c.ellipse(0, -z * ZK * R, pr(P, z) * R, pr(P, z) * R * KY, 0, 0.05, Math.PI - 0.05); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-R * 0.42, -R * 0.62 - (agir ? R * 0.1 : 0), R * 0.13, R * 0.055, -0.7, 0, TAU); c.fill();
    if (dy < 0) kulp(); else emzik();
  }
  const sak = new Map();
  const N = 56, bos = tuval(1, 1).getContext('2d'), isit = (R, t, agir, sc, i) => caydanlik(bos, 0, 0, R, t, agir, (i / N) * TAU, sc, { golge: 0 }); // dönüş karelerini önceden hazırlar
  function caydanlik(c, x, y, R, t, agir, aci, sc, o = {}) {
    const i = ((Math.round((aci / TAU) * N) % N) + N) % N, q = Math.max(8, Math.round(R * sc)), an = `${t}${agir ? 1 : 0}|${i}|${q}`; let s = sak.get(an);
    if (!s) { if (sak.size > 700) sak.clear(); s = tuval(q * 3.5, q * 3.7); const k = s.getContext('2d'); k.translate(q * 1.75, q * 2.45); caydanlikCiz(k, q, t, agir, (i / N) * TAU); sak.set(an, s); }
    if (o.golge !== 0) { c.fillStyle = 'rgba(12,30,46,.34)'; elips(c, x + R * 0.2, y + R * 0.2, R * 1.16, R * 0.92); c.fill(); c.fillStyle = 'rgba(10,24,38,.4)'; elips(c, x + R * 0.04, y + R * 0.05, R * 0.95, R * 0.8); c.fill(); }
    const b = R / q; c.drawImage(s, x - q * 1.75 * b, y - q * 2.45 * b, s.width * b, s.height * b);
  }

  // ---------- köylüler ----------
  function supurge(c, x0, y0, x1, y1, yelpaze = 1) { // sap ve çalı demeti; (x1,y1) yere değen uç
    const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0); c.save(); c.translate(x0, y0); c.rotate(a); c.strokeStyle = '#5b3a22'; c.lineWidth = 4.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-10, 0); c.lineTo(L - 20, 0); c.stroke(); c.strokeStyle = '#8c6238'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-8, -1); c.lineTo(L - 22, -1); c.stroke();
    for (let i = -5; i <= 5; i++) { c.strokeStyle = i % 2 ? '#6e4d2a' : '#a77c45'; c.lineWidth = 2; c.beginPath(); c.moveTo(L - 24, i * 0.5); c.quadraticCurveTo(L - 10, i * 1.5 * yelpaze, L + 3 - Math.abs(i) * 0.7, i * 2.5 * yelpaze); c.stroke(); } c.strokeStyle = '#d9c08a'; c.lineWidth = 3; c.beginPath(); c.moveTo(L - 19, -4); c.lineTo(L - 19, 4); c.stroke(); c.restore();
  }
  function insan(c, o) { // o: x y t yon poz f(adım evresi) uc[x,y] (süpürge ucu, dünya)
    const T = TK[o.t], f = o.f || 0, cok1 = o.poz === 'egil' || o.poz === 'firlat', kos = o.poz === 'kos' || o.poz === 'supur', sal = kos ? Math.sin(f) : 0, zp = kos ? Math.abs(Math.cos(f)) * 3 : Math.sin(f * 0.4) * 0.8, B = o.b || 1;
    c.save(); c.translate(o.x, o.y); c.scale(B * o.yon, B); c.fillStyle = 'rgba(12,30,46,.3)'; elips(c, 4, 1, 22, 8); c.fill();
    const kal = cok1 ? -20 : -32 - zp, egi = cok1 ? 0.75 : o.poz === 'supur' ? 0.42 : kos ? 0.16 : 0.02; c.lineCap = c.lineJoin = 'round';
    const bacak = (x, ay, r) => { c.strokeStyle = r; c.lineWidth = 9; c.beginPath(); c.moveTo(x, kal + 4); c.lineTo(ay[0], ay[1]); c.lineTo(ay[2], ay[3]); c.stroke(); c.strokeStyle = '#231a18'; c.lineWidth = 9.5; c.beginPath(); c.moveTo(ay[2], ay[3]); c.lineTo(ay[2] + 5, ay[3] + 1); c.stroke(); };
    if (cok1) { bacak(-4, o.poz === 'firlat' ? [-22, -10, -40, -3] : [-15, -10, -20, -3], '#3a3330'); bacak(4, [15, -20, 14, -3], '#48403b'); } else { bacak(-4, [-4 + sal * 9, -17, -4 + sal * 15 - (sal < 0 ? 5 : 0), -3 - Math.max(0, -sal) * 5], '#3a3330'); bacak(4, [5 - sal * 9, -17, 4 - sal * 15, -3 - Math.max(0, sal) * 5], '#48403b'); }
    c.translate(0, kal); c.rotate(egi);
    c.fillStyle = T.kaban; c.beginPath(); c.moveTo(-11, -34); c.quadraticCurveTo(-17, -14, -19, 9); c.quadraticCurveTo(0, 15, 19, 9); c.quadraticCurveTo(17, -14, 11, -34); c.quadraticCurveTo(0, -40, -11, -34); c.fill();
    c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.moveTo(4, -36); c.quadraticCurveTo(10, -10, 7, 12); c.quadraticCurveTo(14, 12, 19, 9); c.quadraticCurveTo(17, -14, 11, -34); c.fill();
    c.strokeStyle = '#cdb692'; c.lineWidth = 4; c.beginPath(); c.moveTo(-18, 9); c.quadraticCurveTo(0, 15, 18, 9); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(5, -34); c.quadraticCurveTo(9, -10, 7, 10); c.stroke(); c.strokeStyle = '#d9a441'; c.lineWidth = 4; c.beginPath(); c.moveTo(-16, -9); c.quadraticCurveTo(0, -4, 16, -9); c.stroke(); // kürk kenar, kuşak
    c.save(); c.translate(1, -45); c.rotate(-egi * 0.7); c.fillStyle = '#e2b28c'; c.beginPath(); c.arc(1, 0, 10.5, 0, TAU); c.fill(); c.fillStyle = '#d99a74'; c.beginPath(); c.arc(11.5, 1.5, 3, 0, TAU); c.fill(); c.fillStyle = '#2b1d18'; c.beginPath(); c.arc(6.5, -1.5, 1.5, 0, TAU); c.fill(); c.strokeStyle = o.t ? '#6b5a50' : '#33231c'; c.lineWidth = 3; c.beginPath(); c.moveTo(4, 5); c.quadraticCurveTo(8, 3.5, 12, 6); c.stroke();
    if (o.t) { c.fillStyle = '#6f6a63'; c.beginPath(); c.moveTo(-12, 0); c.quadraticCurveTo(-14, -15, -5, -18); c.quadraticCurveTo(3, -21, 10, -16); c.quadraticCurveTo(14, -11, 12, -4); c.quadraticCurveTo(0, -8, -4, -2); c.lineTo(-6, 7); c.quadraticCurveTo(-12, 9, -12, 0); c.fill(); c.strokeStyle = '#8f8a80'; c.lineWidth = 1.4; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-9 + (i % 5) * 4.6, -14 + (i / 5 | 0) * 5, 2, 0.4, 3); c.stroke(); } } // kuzu postu kalpak
    else { c.fillStyle = '#4b3527'; c.beginPath(); c.moveTo(-12, -4); c.quadraticCurveTo(-15, -14, -4, -16); c.quadraticCurveTo(10, -18, 13, -8); c.lineTo(12, -5); c.closePath(); c.fill(); c.strokeStyle = '#33231a'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(4, -5.5); c.quadraticCurveTo(12, -7, 18, -3.5); c.stroke(); c.strokeStyle = '#6a4d39'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-9, -11); c.quadraticCurveTo(0, -15, 10, -11); c.stroke(); } // kasket
    c.restore();
    c.strokeStyle = T.ip; c.lineWidth = 7.5; c.beginPath(); c.moveTo(-8, -35); c.quadraticCurveTo(2, -30, 10, -36); c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(-7, -34); c.quadraticCurveTo(-13, -26, -15 - Math.sin(f) * 3, -17); c.stroke(); c.strokeStyle = T.acik; c.lineWidth = 1.6; c.setLineDash([2, 4]); c.beginPath(); c.moveTo(-8, -35); c.quadraticCurveTo(2, -30, 10, -36); c.stroke(); c.setLineDash([]); // atkı
    // kollar: gövdeden çıkıp yere göre hesaplanan ele
    const R1 = (x, y) => { const X = (x - o.x) / B * o.yon, Y = (y - o.y) / B - kal; return [X * Math.cos(-egi) - Y * Math.sin(-egi), X * Math.sin(-egi) + Y * Math.cos(-egi)]; }, kol = (x, y, ex, ey, r) => { c.strokeStyle = r; c.lineWidth = 8.5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + ex) / 2 - 2, (y + ey) / 2 + 6, ex, ey); c.stroke(); c.fillStyle = T.koyu; c.beginPath(); c.arc(ex, ey, 5, 0, TAU); c.fill(); };
    if (o.uc && !cok1) { const [ux, uy] = R1(o.uc[0], o.uc[1]), hx = lerp(6, ux, 0.32), hy = lerp(-34, uy, 0.32); supurge(c, lerp(6, ux, 0.06), lerp(-40, uy, 0.06), ux, uy); kol(-7, -29, hx - 3, hy - 4, kar(T.kaban, '#000000', 0.18)); kol(8, -29, lerp(6, ux, 0.5), lerp(-36, uy, 0.5), T.kaban); }
    else if (o.poz === 'kar') { const q = o.at || 0, a = lerp(-2.5, -0.2, q); kol(-7, -29, -12, -14, kar(T.kaban, '#000000', 0.18)); kol(8, -30, 8 + Math.cos(a) * 24, -30 + Math.sin(a) * 24, T.kaban); }
    else if (cok1) { kol(-6, -29, 10, -12, kar(T.kaban, '#000000', 0.18)); const e = R1(o.x + o.yon * (o.poz === 'firlat' ? 46 : 27) * B, o.y - 17 * B); kol(8, -30, e[0], e[1], T.kaban); }
    else { kol(-7, -29, -12, -10, kar(T.kaban, '#000000', 0.18)); kol(8, -29, 13, -9, T.kaban); }
    c.restore();
  }
  function kaz(c, x, y, yon, f, uc) { // uc: 0 yürür, 0..1 havalanır
    c.save(); const h = uc ? Math.sin(uc * Math.PI) * 60 : 0; c.fillStyle = `rgba(12,30,46,${uc ? 0.14 : 0.28})`; elips(c, x, y + 2, 18, 8); c.fill(); c.translate(x, y - h); c.lineCap = 'round'; const sal = Math.sin(f) * 0.09; c.rotate(sal);
    if (!uc) { c.strokeStyle = '#e0812f'; c.lineWidth = 3; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 5, -8); c.lineTo(s * 5 + Math.sin(f + s) * 3, 0); c.lineTo(s * 5 + Math.sin(f + s) * 3 + 4, 1); c.stroke(); } }
    c.fillStyle = '#8d9aa0'; elips(c, 1, -15, 17, 13); c.fill(); c.fillStyle = '#f4f1e6'; elips(c, -1, -17, 16.5, 12); c.fill(); c.fillStyle = '#c5cbca'; c.beginPath(); c.ellipse(uc ? 0 : 3, -18, uc ? 24 : 9, uc ? 6 + Math.abs(Math.sin(f * 5)) * 10 : 8, 0.1, 0, TAU); c.fill();
    c.strokeStyle = '#f4f1e6'; c.lineWidth = 7.5; const by = yon > 0 ? 5 : -7; c.beginPath(); c.moveTo(-2, -20 + by * 0.4); c.quadraticCurveTo(-8, -34 + by, -3, -42 + by); c.stroke(); c.fillStyle = '#f4f1e6'; c.beginPath(); c.arc(-3, -43 + by, 5.6, 0, TAU); c.fill(); c.fillStyle = '#e8862f'; c.beginPath(); c.moveTo(-6, -43 + by); c.lineTo(-4, yon > 0 ? -33 + by : -47 + by); c.lineTo(1, -42 + by); c.fill(); c.fillStyle = '#1c1b1b'; c.beginPath(); c.arc(-5, -45 + by, 1.2, 0, TAU); c.arc(0, -45 + by, 1.2, 0, TAU); c.fill(); c.restore();
  }
  // ince belli bardak; dolu 0..1
  function bardak(c, x, y, h, dolu = 1, buhar = 0) {
    const w = h * 0.34, p = (q) => { const z = [[0, 0.78], [0.12, 0.86], [0.28, 0.8], [0.52, 0.56], [0.78, 0.82], [1, 0.98]]; for (let i = 1; i < z.length; i++) if (q <= z[i][0]) { const k = (q - z[i - 1][0]) / (z[i][0] - z[i - 1][0]); return lerp(z[i - 1][1], z[i][1], k * k * (3 - 2 * k)) * w; } return w; };
    const yol = (a, b) => { c.beginPath(); for (let i = 0; i <= 14; i++) { const q = lerp(a, b, i / 14); c[i ? 'lineTo' : 'moveTo'](x - p(q), y - q * h); } for (let i = 14; i >= 0; i--) { const q = lerp(a, b, i / 14); c.lineTo(x + p(q), y - q * h); } c.closePath(); };
    c.fillStyle = '#efe6d3'; elips(c, x, y + h * 0.02, w * 1.45, w * 0.42); c.fill(); c.strokeStyle = '#b63a28'; c.lineWidth = h * 0.028; elips(c, x, y + h * 0.02, w * 1.2, w * 0.33); c.stroke();
    yol(0, 1); c.fillStyle = 'rgba(235,245,248,.4)'; c.fill(); if (dolu > 0.01) { yol(0.04, 0.04 + 0.84 * dolu); const g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, '#7d1f0c'); g.addColorStop(0.35, '#d1521c'); g.addColorStop(0.6, '#b8390f'); g.addColorStop(1, '#6a180a'); c.fillStyle = g; c.fill(); c.fillStyle = '#e8803a'; elips(c, x, y - (0.04 + 0.84 * dolu) * h, p(0.04 + 0.84 * dolu), w * 0.2); c.fill(); }
    yol(0, 1); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = Math.max(1, h * 0.03); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.moveTo(x - w * 0.5, y - h * 0.9); c.quadraticCurveTo(x - w * 0.25, y - h * 0.5, x - w * 0.52, y - h * 0.16); c.stroke();
  }
  // emaye levha: beyaz mine, lacivert kenar, birkaç atık
  const lev = new Map();
  function emaye(c, x, y, w, h, kenar = '#1f3f6b', sd = 1) { // gölge pahalı: her levha bir kez çizilip saklanır
    const q = c.getTransform().a, W = Math.ceil(w), an = `${W}|${h}|${kenar}|${sd}|${q.toFixed(3)}`; let s = lev.get(an); if (!s) { if (lev.size > 90) lev.clear(); s = tuval((W + 32) * q, (h + 32) * q); const k = s.getContext('2d'); k.scale(q, q); emayeCiz(k, 16, 16, W, h, kenar, sd); lev.set(an, s); } c.drawImage(s, x - 16, y - 16, W + 32, h + 32);
  }
  function emayeCiz(c, x, y, w, h, kenar, sd) {
    c.save(); c.shadowColor = 'rgba(8,16,26,.45)'; c.shadowBlur = 10; c.shadowOffsetY = 4; c.fillStyle = kenar; c.beginPath(); c.roundRect(x, y, w, h, 11); c.fill(); c.restore(); c.fillStyle = '#f4efe2'; c.beginPath(); c.roundRect(x + 4, y + 4, w - 8, h - 8, 8); c.fill(); c.strokeStyle = 'rgba(31,63,107,.28)'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(x + 8, y + 8, w - 16, h - 16, 5); c.stroke();
    c.save(); c.beginPath(); c.roundRect(x, y, w, h, 11); c.clip(); for (let i = 0; i < 2; i++) { const u = rnd(sd + i * 3.1), a = i ? x + w - 14 - u * 40 : x + 14 + u * 40, b = u < 0.5 ? y + 3 : y + h - 3; c.fillStyle = '#6b5a4c'; yumru(c, a, b, 6 + u * 5, 3.4, 8, 0.6, sd + i); c.fill(); c.fillStyle = '#2f2925'; yumru(c, a, b, 4 + u * 4, 2.2, 7, 0.6, sd + i + 4); c.fill(); } c.restore();
  }
  const tus = (c, s, x, y, h = 26) => { c.font = `800 ${h * 0.62}px "Bricolage Grotesque", sans-serif`; const w = Math.max(h, c.measureText(s).width + h * 0.6); c.fillStyle = '#1f3f6b'; c.beginPath(); c.roundRect(x, y - h / 2, w, h, 6); c.fill(); yaz(c, s, x + w / 2, y + 1, h * 0.62, '#f8f2e4'); return w; };

  root.BuzCizim = { TAU, KY, Y0, py, rnd, cl, lerp, kar, rampa, tuval, TK, yaz, cok, elips, yumru, caydanlik, isit, N, supurge, insan, kaz, bardak, emaye, tus, ZK };
})(typeof window !== 'undefined' ? window : globalThis);
