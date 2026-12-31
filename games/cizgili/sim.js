// Çizgili Kareli: iki defter kâğıdından uçak. Girdi bitleri: 1 burnu sola çevir, 2 sağa çevir, 4 üfle (hızlan), 8 mürekkep at.
// Yalnız + - * / ve Math.sqrt kullanılır; iki bilgisayarda da aynı sonucu verir. Dünya sağdan sola sarılır.
(function (root) {
  const W = 1600, H = 900, TAB = 846, TAV = 34, R = 17, C6 = 0.99813514, S6 = 0.06104188; // 0.0611 radyan
  const PUAN = { duello: 7, kalem: 5, balon: 20, mektup: 4, tac: 1500 };
  const kar = (a, b) => { let h = Math.imul((a ^ (b + 0x9e3779b9)) | 0, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return (h ^ (h >>> 16)) >>> 0; };
  const zar = (s, n) => { s.r = kar(s.r, s.f + 7); return s.r % n; };
  const sx = (d) => (d > W / 2 ? d - W : d < -W / 2 ? d + W : d); // en kısa yatay fark
  const sar = (x) => (x < 0 ? x + W : x >= W ? x - W : x);
  const ay = (L) => (L || []).concat((L || []).filter((k) => k[0] + (k[2] || 0) / 2 !== W / 2).map((k) => [W - k[0] - (k[2] || 0), ...k.slice(1)]));
  function build(d) {
    const kat = ay(d.kat), cars = ay(d.cars), yel = (d.yel || []).slice(); if (d.yel && !d.tekyel) for (const y of d.yel) if (y[0] + y[2] / 2 !== W / 2) yel.push([W - y[0] - y[2], y[1], y[2], y[3], -y[4], y[5]]);
    const bulut = (d.bulut || []).concat((d.bulut || []).filter((b) => b[0] !== W / 2).map((b) => [W - b[0], b[1], b[2]])); return { def: d, mod: d.mod || 'duello', kat, cars, yel, bulut, kapi: d.kapi || [], hedef: PUAN[d.mod || 'duello'], yer: [[230, 330], [1370, 330]] };
  }
  const ucak = (L, k) => ({ x: L.yer[k][0], y: L.yer[k][1], dx: k ? -1 : 1, dy: 0, v: 4.2, wx: 0, wy: 0, nf: 60, mk: L.mod === 'kalem' ? 1 : 3, dol: 0, bek: 0, sers: 0, olu: 0, kor: 90, guc: -1, gs: 0, kal: 0, pb: 0, tas: 0, kt: 0 });
  function init(L, bot) {
    const s = { f: 0, r: 12345, bas: 150, son: 0, kaz: -1, sk: [0, 0], u: [ucak(L, 0), ucak(L, 1)], m: [], es: null, et: 300, bal: [], obj: null, kal: [], kus: [], ol: [0, 0, 0, 0, 0], bot: bot ? 1 : 0, n: 0 };
    if (L.mod === 'balon') for (let i = 0; i < 6; i++) s.bal.push(yeniBalon(s, i)); if (L.mod === 'mektup' || L.mod === 'tac') s.obj = { x: W / 2, y: 260, k: -1, b: 0 }; if (L.def.kus) for (let i = 0; i < 5; i++) s.kus.push([-100 - (i > 2 ? i - 3 : i) * 90 - (i > 2 ? 60 : 0), 250 + (i > 2 ? 60 : 0), 1]);
    return s;
  }
  const yeniBalon = (s, i) => [120 + (kar(s.r + i * 31, s.f + i) % 1360), TAB - 20 + (kar(s.f, i + 3) % 160), i % 4, 1 + (kar(i, s.f) % 60) / 100];
  const clone = (s) => ({ ...s, sk: s.sk.slice(), u: s.u.map((u) => ({ ...u })), m: s.m.map((m) => ({ ...m })), es: s.es && s.es.slice(), bal: s.bal.map((b) => b.slice()), obj: s.obj && { ...s.obj }, kal: s.kal.map((k) => k.slice()), kus: s.kus.map((k) => k.slice()), ol: s.ol.slice() });
  // olaylar: 1 atış, 2 vuruldu, 3 çarptı, 4 leke, 5 eşya aldı, 6 balon, 7 mektup/taç aldı, 8 sayı, 9 kalkan, 10 kapı, 11 kalem aldı, 12 bitti, 13 boş
  const olay = (s, ne, k, x, y) => { s.ol = [s.ol[0] + 1, ne, k, x, y]; };
  const don = (u, y, c = C6, q = S6) => { const a = u.dx * c - u.dy * q * y, b = u.dx * q * y + u.dy * c, n = Math.sqrt(a * a + b * b); u.dx = a / n; u.dy = b / n; };
  function carp(k, x, y, r) { const px = x < k[0] ? k[0] : x > k[0] + k[2] ? k[0] + k[2] : x, py = y < k[1] ? k[1] : y > k[1] + k[3] ? k[1] + k[3] : y, a = x - px, b = y - py, d = a * a + b * b; if (d >= r * r) return null; if (d > 0.0001) { const n = Math.sqrt(d); return [a / n, b / n, r - n]; } const s = [x - k[0], k[0] + k[2] - x, y - k[1], k[1] + k[3] - y], m = Math.min(...s), i = s.indexOf(m); return [[-1, 0], [1, 0], [0, -1], [0, 1]][i].concat(m + r); }
  function sek(s, u, k, nx, ny, d) { u.x = sar(u.x + nx * d); u.y += ny * d; const p = u.dx * nx + u.dy * ny; if (p >= 0) return; u.dx -= 2 * p * nx; u.dy -= 2 * p * ny; u.v = u.v * 0.62 > 2.2 ? u.v * 0.62 : 2.2; if (u.sers < 1) olay(s, 3, k, u.x, u.y); u.sers = p < -0.45 ? 22 : 8; }
  const gucu = (L, y) => (L.def.ters && y < H / 2 ? -1 : 1); // baş aşağı meydan: üst yarıda yer çekimi yukarı
  function dus(L, s, k, kim) { // k vuruldu
    const u = s.u[k]; if (u.kal) { u.kal = 0; u.kor = 45; olay(s, 9, k, u.x, u.y); return; } u.olu = 105; u.sers = 0; u.guc = -1; u.gs = 0; olay(s, 2, k, u.x, u.y);
    if (L.mod === 'kalem' && u.mk) { s.kal.push([u.x, u.y, 0, 1]); u.mk = 0; } if (s.obj && s.obj.k === k) { s.obj.k = -1; s.obj.b = 40; s.obj.x = u.x; s.obj.y = u.y; } if (L.mod === 'duello' || L.mod === 'kalem') sayi(L, s, kim, 1);
  }
  function sayi(L, s, k, n) { s.sk[k] += n; if (s.sk[k] >= L.hedef && !s.son) { s.son = s.f; s.kaz = k; s.bas = 0; olay(s, 12, k, 0, 0); } }
  function at(L, s, k) {
    const u = s.u[k], at1 = (a, r, t) => { const d = { dx: u.dx, dy: u.dy }; if (a) don(d, a > 0 ? 1 : -1, 0.9689124, 0.2474040); const h = (L.mod === 'kalem' ? 9.5 : 8) + u.v * 0.45; s.m.push({ x: sar(u.x + d.dx * 26), y: u.y + d.dy * 26, vx: d.dx * h, vy: d.dy * h, k, t, r, j: L.def.sek ? 4 : 0, n: s.n++ % 997, a: 0 }); };
    if (u.bek || u.kor > 60 || u.sers > 4) return; if (!u.mk) { olay(s, 13, k, u.x, u.y); u.bek = 14; return; } u.bek = 13; if (L.mod === 'kalem') { u.mk = 0; at1(0, 9, 62); } else { u.mk--; const g = u.gs > 0 ? u.guc : -1; if (g === 0) { at1(0, 8, 74); at1(1, 8, 74); at1(-1, 8, 74); } else at1(0, g === 1 ? 24 : 8, g === 3 ? 170 : L.def.sek ? 150 : 74); if (g === 3) s.m[s.m.length - 1].a = 1; if (g >= 0 && g !== 4) { u.gs--; if (!u.gs) u.guc = -1; } } olay(s, 1, k, u.x, u.y);
  }
  function step(L, s, inp) {
    s.f++; if (s.son) return; if (s.bas) { s.bas--; for (const k of [0, 1]) s.u[k].pb = inp[k] | 0; return; } if (s.bot) inp = [inp[0], bot(L, s, 1, s.bot)];
    const fv = L.def.firtina ? [0.05, 0, -0.05, 0][((s.f / 420) | 0) % 4] : 0;
    for (const k of [0, 1]) {
      const u = s.u[k], b = inp[k] | 0; if (u.bek) u.bek--; if (u.kor) u.kor--; if (u.kt) u.kt--;
      if (u.olu) { u.olu--; u.dy += 0.03; u.y += 2.5; u.x = sar(u.x + u.dx * 1.2); if (u.y > TAB) u.y = TAB; if (!u.olu) { const n = ucak(L, k), o = s.u[1 - k]; if (Math.abs(sx(o.x - n.x)) < 260) { n.x = W - n.x; n.dx = -n.dx; } n.pb = b; Object.assign(u, n); } continue; }
      if (u.sers) u.sers--; else { if (b & 1) don(u, -1); if (b & 2) don(u, 1); }
      const g = gucu(L, u.y); let hz = u.guc === 4 && u.gs > 0; if (hz && !--u.gs) { u.guc = -1; hz = false; }
      if ((b & 4) && (u.nf > 0 || hz) && !u.sers) { u.v += 0.17; if (!hz) u.nf--; } else if (u.nf < 60 && s.f % 3 === 0) u.nf++;
      u.v += 0.075 * u.dy * g + (4.1 - u.v) * 0.016; const ust = u.tas ? 6 : 8.6; if (u.v > ust) u.v = ust; if (u.v < 1.6) u.v = 1.6;
      if (u.v < 2.6) don(u, (u.dx >= 0 ? 1 : -1) * g * (u.dy * g > 0.9 ? 0 : 1), 0.99955003, 0.0299955);
      let ax = fv, aay = 0; for (const y of L.yel) if (u.x > y[0] && u.x < y[0] + y[2] && u.y > y[1] && u.y < y[1] + y[3]) { ax += y[4]; aay += y[5]; }
      if (L.def.girdap) { const a = 800 - u.x, c = 430 - u.y, d = Math.sqrt(a * a + c * c) + 40; if (d < 420) { ax += a / d * 0.16 + c / d * 0.1; aay += c / d * 0.16 - a / d * 0.1; } } u.wx = (u.wx + ax) * 0.95; u.wy = (u.wy + aay) * 0.95; u.x = sar(u.x + u.dx * u.v + u.wx); u.y += u.dy * u.v + u.wy;
      if (u.y > TAB - R) sek(s, u, k, 0, -1, u.y - TAB + R); if (u.y < TAV + R) sek(s, u, k, 0, 1, TAV + R - u.y); for (const q of L.kat) { const c = carp(q, u.x, u.y, R); if (c) sek(s, u, k, c[0], c[1], c[2]); }
      if (L.kapi.length && !u.kt) L.kapi.forEach((q, i) => { const a = sx(u.x - q[0]), c = u.y - q[1]; if (!u.kt && a * a + c * c < 1500) { const o = L.kapi[i ^ 1]; u.x = sar(o[0] + u.dx * 46); u.y = o[1] + u.dy * 46; u.kt = 40; olay(s, 10, k, u.x, u.y); } });
      if (!u.mk || L.mod !== 'kalem') if (L.mod !== 'kalem' && u.mk < 3 && ++u.dol >= 55) { u.mk++; u.dol = 0; }
      if ((b & 8) && !(u.pb & 8)) at(L, s, k); u.pb = b;
      if (s.es && !u.olu) { const a = sx(u.x - s.es[0]), c = u.y - s.es[1]; if (a * a + c * c < 1700) { const t = s.es[2]; if (t === 2) u.kal = 1; else { u.guc = t; u.gs = [3, 3, 0, 1, 300][t]; u.mk = 3; } s.es = null; s.et = 420; olay(s, 5, k, u.x, u.y); } }
    }
    const [p, q] = s.u; if (!p.olu && !q.olu) { const a = sx(p.x - q.x), c = p.y - q.y, d = a * a + c * c; if (d < 1100 && d > 0.01) { const n = Math.sqrt(d), e = (33.2 - n) / 2; sek(s, p, 0, a / n, c / n, e); sek(s, q, 1, -a / n, -c / n, e); } }
    if (L.mod === 'duello' && !s.es && --s.et <= 0) { const y = L.def.esya || [[800, 200], [800, 640], [400, 480], [1200, 480]], n = y[zar(s, y.length)]; s.es = [n[0], n[1], zar(s, 5)]; }
    if (L.def.kus) for (const b of s.kus) { b[0] += b[2] * 3.1; if (b[0] > W + 500) { b[2] = -1; b[1] = 180 + kar(s.f, 5) % 420; } if (b[0] < -500) { b[2] = 1; b[1] = 180 + kar(s.f, 9) % 420; } for (const k of [0, 1]) { const u = s.u[k], a = u.x - b[0], c = u.y - b[1], d = a * a + c * c; if (!u.olu && d < 1500 && d > 0.01) { const n = Math.sqrt(d); sek(s, u, k, a / n, c / n, 39 - n); u.sers = 26; } } }
    if (s.bal.length) s.bal.forEach((b, i) => { b[1] -= b[3]; if (b[1] < -40) s.bal[i] = yeniBalon(s, i + s.f); });
    const patla = (i, k) => { const b = s.bal[i]; olay(s, 6, k, b[0], b[1]); s.bal[i] = yeniBalon(s, i + s.f); sayi(L, s, k, 1); };
    if (s.bal.length) for (const k of [0, 1]) for (let i = 0; i < s.bal.length; i++) { const u = s.u[k], b = s.bal[i], a = sx(u.x - b[0]), c = u.y - b[1]; if (!u.olu && !s.son && a * a + c * c < 2000) patla(i, k); }
    // mürekkep damlaları
    const kalan = []; for (const m of s.m) {
      m.t--; let yok = m.t <= 0; if (m.a) { const o = s.u[1 - m.k]; if (!o.olu) { const a = sx(o.x - m.x), c = o.y - m.y, d = Math.sqrt(a * a + c * c) + 1; m.vx += a / d * 0.42; m.vy += c / d * 0.42; const h = Math.sqrt(m.vx * m.vx + m.vy * m.vy); if (h > 6.6) { m.vx *= 6.6 / h; m.vy *= 6.6 / h; } } } else if (L.mod !== 'kalem') m.vy += 0.035 * gucu(L, m.y);
      if (L.def.girdap) { const a = 800 - m.x, c = 430 - m.y, d = Math.sqrt(a * a + c * c) + 40; if (d < 420) { m.vx += a / d * 0.3; m.vy += c / d * 0.3; } if (d < 74) yok = true; }
      const ax = m.x, by = m.y; let vurdu = null; for (let i = 0; i < 2 && !yok && !vurdu; i++) { m.x = sar(m.x + m.vx / 2); m.y += m.vy / 2; for (const q of L.kat) if ((vurdu = carp(q, m.x, m.y, m.r > 12 ? 12 : m.r))) break; if (!vurdu && m.y > TAB) vurdu = [0, -1, m.y - TAB]; if (!vurdu && m.y < TAV) vurdu = [0, 1, TAV - m.y]; }
      if (vurdu && m.j > 0) { m.j--; m.x += vurdu[0] * vurdu[2]; m.y += vurdu[1] * vurdu[2]; const p1 = m.vx * vurdu[0] + m.vy * vurdu[1]; if (p1 < 0) { m.vx -= 2 * p1 * vurdu[0]; m.vy -= 2 * p1 * vurdu[1]; } vurdu = null; }
      if (vurdu) { yok = true; if (L.mod !== 'kalem') olay(s, 4, m.k, m.x, m.y); } for (const q of L.cars) if (!yok && carp(q, m.x, m.y, m.r)) { yok = true; olay(s, 4, m.k, m.x, m.y); }
      if (!yok && L.kapi.length && !m.kp) L.kapi.forEach((q, i) => { const a = sx(m.x - q[0]), c = m.y - q[1]; if (!m.kp && a * a + c * c < 1200) { const o = L.kapi[i ^ 1]; m.x = o[0]; m.y = o[1]; m.kp = 1; } });
      if (!yok) for (let k = 0; k < 2 && !yok; k++) { const u = s.u[k]; if (u.olu || u.kor || (k === m.k && !(L.def.sek && m.j < 4))) continue; const a = sx(u.x - m.x), c = u.y - m.y, d = m.r + 15; if (a * a + c * c < d * d) { yok = true; dus(L, s, k, 1 - k); } }
      if (!yok && s.bal.length) for (let i = 0; i < s.bal.length; i++) { const b = s.bal[i], a = sx(m.x - b[0]), c = m.y - b[1]; if (a * a + c * c < 1300 && !s.son) { patla(i, m.k); yok = true; break; } }
      if (yok && L.mod === 'kalem') { s.kal.push([ax, by > TAB - 10 ? TAB - 10 : by < TAV + 10 ? TAV + 10 : by, 0, vurdu ? 0 : 1]); } if (!yok) kalan.push(m); if (s.son) break;
    } s.m = s.son ? [] : kalan;
    for (const e of s.kal) if (e[3]) { e[2] += 0.12; if (e[2] > 5) e[2] = 5; e[1] += e[2]; if (e[1] > TAB - 10) { e[1] = TAB - 10; e[3] = 0; } for (const q of L.kat) if (carp(q, e[0], e[1], 8)) { e[1] -= e[2]; e[3] = 0; } }
    if (L.mod === 'kalem') s.kal = s.kal.filter((e) => { for (const k of [0, 1]) { const u = s.u[k], a = sx(u.x - e[0]), c = u.y - e[1]; if (!u.olu && !u.mk && !u.bek && a * a + c * c < 2300) { u.mk = 1; olay(s, 11, k, e[0], e[1]); return false; } } return true; });
    const o = s.obj; if (o && !s.son) {
      if (o.b) o.b--; for (const k of [0, 1]) { const u = s.u[k]; if (o.k < 0 && !o.b && !u.olu) { const a = sx(u.x - o.x), c = u.y - o.y; if (a * a + c * c < 1900) { o.k = k; olay(s, 7, k, o.x, o.y); } } } for (const k of [0, 1]) s.u[k].tas = o.k === k ? 1 : 0;
      if (o.k >= 0) { const u = s.u[o.k]; o.x = u.x; o.y = u.y; if (L.mod === 'tac') sayi(L, s, o.k, 1); else { const h = kutu(o.k), a = sx(u.x - h[0]), c = u.y - h[1]; if (a * a + c * c < 3600) { const k = o.k; olay(s, 8, k, u.x, u.y); s.obj = { x: W / 2, y: 260, k: -1, b: 60 }; u.tas = 0; sayi(L, s, k, 1); } } }
      else if (o.y < 700 && !(o.x === W / 2 && o.y === 260)) o.y += 0.8;
    }
  }
  const kutu = (k) => (k ? [1500, 760] : [100, 760]); // mektup kutuları: herkes kendi tarafına taşır
  // Bot: hedefe döner, engelden kaçar, önünü keserek atar. sv 1 kolay .. 3 zor
  const BOT = [null, { kt: 14, sal: 0.34, on: 0, dus: 0, nk: 0.96, kac: 0, at: 46 }, { kt: 7, sal: 0.16, on: 0.6, dus: 0.008, nk: 0.975, kac: 18, at: 22 }, { kt: 3, sal: 0.12, on: 0.6, dus: 0.008, nk: 0.96, kac: 18, at: 12 }];
  function bot(L, s, k, sv = 2) {
    const B = BOT[sv];
    const u = s.u[k], o = s.u[1 - k]; if (u.olu) return 0; const kt = B.kt, f = s.f - s.f % kt, sal = ((kar(f, k + 3) % 200) / 100 - 1) * B.sal; let hx, hy, ates = 0, d = Math.sqrt(sx(o.x - u.x) * sx(o.x - u.x) + (o.y - u.y) * (o.y - u.y)) + 1; const hiz = 8 + u.v * 0.45, t = Math.min(50, d / hiz);
    const on1 = B.on; hx = sx(o.x - u.x) + o.dx * o.v * t * on1; hy = o.y - u.y + o.dy * o.v * t * on1 - (L.mod === 'kalem' ? 0 : B.dus * t * t * gucu(L, u.y)); const n0 = Math.sqrt(hx * hx + hy * hy) + 1, nk = (u.dx * hx + u.dy * hy) / n0; if (!o.olu && !o.kor && d < (L.mod === 'kalem' ? 420 : 560) && nk > B.nk) ates = 1;
    const git = (x, y) => { hx = sx(x - u.x); hy = y - u.y; }; if (L.mod === 'balon') { let e = 1e9; for (const b of s.bal) { const a = sx(b[0] - u.x), c = b[1] - u.y, m = a * a + c * c; if (m < e && b[1] < TAB - 30) { e = m; git(b[0], b[1] - 12); const w = Math.sqrt(m) + 1; if ((u.dx * a + u.dy * c) / w > 0.985 && w < 430) ates = 1; } } }
    if (s.obj) { if (s.obj.k < 0) git(s.obj.x, s.obj.y); else if (s.obj.k === k) { if (L.mod === 'mektup') git(...kutu(k)); else git(u.x - sx(o.x - u.x), 420 + ((kar((s.f / 90) | 0, 4) % 300) - 150)); } } if (L.mod === 'kalem' && !u.mk) { let e = 1e9; for (const q of s.kal) { const a = sx(q[0] - u.x), c = q[1] - u.y, m = a * a + c * c; if (m < e) { e = m; git(q[0], q[1]); } } if (e === 1e9) git(u.x - sx(o.x - u.x), 300); }
    if (s.es && (u.gs < 1 || s.es[2] === 2)) { const a = sx(s.es[0] - u.x), c = s.es[1] - u.y; if (a * a + c * c < 160000 && d > 260) git(s.es[0], s.es[1]); } if (o.olu && L.mod === 'duello' && !s.es) git(u.x + u.dx * 200, 420);
    if (sv === 1 && kar((s.f / 100) | 0, k + 11) % 5 < 2) { git(u.x + u.dx * 200, 300 + kar((s.f / 100) | 0, k) % 300); ates = 0; } // acemi arada dalıp gider
    let y = 0; const n = Math.sqrt(hx * hx + hy * hy) + 1, x1 = (u.dx * hy - u.dy * hx) / n + sal, ic = (u.dx * hx + u.dy * hy) / n; if (ic < -0.2) y = x1 >= 0 ? 1 : -1; else if (x1 > 0.07) y = 1; else if (x1 < -0.07) y = -1;
    if (sv > 1) for (const m of s.m) if (m.k !== k) { const a = sx(u.x - m.x), c = u.y - m.y, vx = m.vx - u.dx * u.v, vy = m.vy - u.dy * u.v, q = (a * vx + c * vy) / (vx * vx + vy * vy + 0.01); if (q > 0 && q < B.kac) { const p = vx * q - a, r = vy * q - c; if (p * p + r * r < 1500) { y = u.dx * r - u.dy * p > 0 ? -1 : 1; break; } } } // gelen damladan kaç
    if (d < 300 && (s.f + k * 170) % 420 < 45) y = 0; // birbirini kovalama dairesini boz
    const dolu = (a, e) => { if (e > TAB - 40 || e < TAV + 40) return 1; for (const q of L.kat) if (carp(q, sar(a), e, 32)) return 1; return 0; }, bak = (c, q, uz) => { const a = u.dx * c - u.dy * q, b = u.dx * q + u.dy * c; for (let i = 1; i <= 3; i++) if (dolu(u.x + a * uz * i / 3, u.y + b * uz * i / 3)) return i; return 9; };
    const on = bak(1, 0, 70 + u.v * 16); if (on < 9) { const so = bak(0.6, -0.8, 130), sa = bak(0.6, 0.8, 130); if (so === sa) { if (y === 0) y = u.y > H / 2 ? (u.dx > 0 ? -1 : 1) : (u.dx > 0 ? 1 : -1); } else y = so > sa ? -1 : 1; }
    let b = y < 0 ? 1 : y > 0 ? 2 : 0; if ((u.v < 3.4 && u.nf > 12) || (n > 500 && u.nf > 35 && ic > 0.8) || (s.obj && s.obj.k === k && u.nf > 5)) b |= 4; if (ates && s.f % B.at === 0) b |= 8; return b;
  }
  const api = { BOT, W, H, TAB, TAV, R, PUAN, build, init, clone, step, bot, kutu, sx, sar, carp, gucu }; root.CizgiliSim = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
