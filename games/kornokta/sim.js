// Kör Nokta: belirlenimci simülasyon. Birim: karo. Trigonometri yerine 1024 adımlık yön tablosu.
// Oyuncu 0 (içerideki): 1 sola, 2 sağa, 4 ileri, 8 geri, 16 E, 32 koş, 64 çömel; bit 8-17 yön.
// Oyuncu 1 (monitör): 1 ekranı kapat; bit 8-15 komut, bit 16-17 sıra (aynı komut yinelenebilsin).
(function (root) {
  const N = 1024, C = new Float64Array(N), S = new Float64Array(N); { let c = 1, s = 0; const a = 0.9999811752826011, b = 0.006135884649154475; for (let i = 0; i < N; i++) { C[i] = c; S[i] = s; const x = c * a - s * b, y = s * a + c * b, l = Math.sqrt(x * x + y * y); c = x / l; s = y / l; } }
  const DT = 1 / 60, R = 0.27, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), hyp = (x, y) => Math.sqrt(x * x + y * y);
  const K = { KAPI: 1, HOP: 60, TUS: 120, SIL: 130 }; // komut numaraları

  function build(def) {
    const P = def.plan, cw = P[0].length, ch = P.length, W = cw * 4 + 1, H = ch * 4 + 1, g = new Uint8Array(W * H).fill(1), oda = new Int16Array(W * H).fill(-1), harf = [...new Set(P.join(''))].sort((a, b) => (a === 'O') - (b === 'O') || (a < b ? -1 : 1));
    const at = (x, y) => (x < 0 || y < 0 || x >= cw || y >= ch ? null : P[y][x]), id = (x, y) => y * W + x, mid = ([x, y]) => [x * 4 + 2.5, y * 4 + 2.5];
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const a = at((x - 1) >> 2, (y - 1) >> 2), b = at(x >> 2, (y - 1) >> 2), c = at((x - 1) >> 2, y >> 2), d = at(x >> 2, y >> 2); if (a === b && a === c && a === d) { g[id(x, y)] = 0; oda[id(x, y)] = harf.indexOf(a); } }
    const doors = [];
    for (const t of def.kapi.split(/\s+/)) {
      const [A, B] = t, e = []; for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) for (const [dx, dy] of [[1, 0], [0, 1]]) { const p = at(x, y), q = at(x + dx, y + dy); if ((p === A && q === B) || (p === B && q === A)) e.push(dx ? [x * 4 + 4, y * 4 + 2, 1] : [x * 4 + 2, y * 4 + 4, 0]); }
      if (!e.length) throw new Error(`${def.name}: ${t} komşu değil`); const [x, y, v] = e[e.length >> 1], i = id(x, y), tip = t[2] === '-' ? 0 : t[2] === '!' ? 2 : 1; g[i] = 0; oda[i] = harf.indexOf(A);
      if (tip) doors.push({ x, y, v, tip, a: harf.indexOf(A), b: harf.indexOf(B) }); else { for (const q of [-1, 1]) { const j = v ? id(x, y + q) : id(x + q, y); g[j] = 0; oda[j] = harf.indexOf(A); } }
    }
    const kap = new Int16Array(W * H).fill(-1); doors.forEach((d, i) => { kap[id(d.x, d.y)] = i; });
    // eşyalar oda ortasında, pano ve jeneratör duvar dibinde
    const isler = []; [...'rms'].forEach((k) => { if (def.esya[k]) isler.push({ k, x: mid(def.esya[k])[0], y: mid(def.esya[k])[1] }); });
    const duvar = ([cx, cy], ex) => { const [x, y] = mid([cx, cy]); for (const [dx, dy] of ex || [[0, -1], [-1, 0], [1, 0], [0, 1]]) if (g[id(Math.floor(x + dx * 2), Math.floor(y + dy * 2))] === 1) return { x: x + dx * 1.15, y: y + dy * 1.15, dx, dy }; return { x, y, dx: 0, dy: -1 }; };
    const pano = duvar(def.pano), jen = (def.jen || []).map((p) => duvar(p)), notlar = (def.not || []).map((p, i) => ({ ...duvar(p, [[-1, 0], [0, 1], [1, 0], [0, -1]]), n: i, d: +def.kod[i] })), cikis = mid(def.cikis);
    // mobilya: oda köşelerinde, geçişi kapatmaz
    const mob = []; for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) for (const [i, [dx, dy]] of [[-1, -1], [1, -1], [-1, 1], [1, 1]].entries()) { const h = (x * 73 + y * 151 + i * 37 + P.length * 11 + cw * 5) % 11, X = x * 4 + 2 + dx, Y = y * 4 + 2 + dy; if (h > 3 || at(x, y) === 'O' || [def.cikis, def.bas].some(([a, b]) => a === x && b === y)) continue; let kapiYakin = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (kap[id(X + a, Y + b)] >= 0) kapiYakin = 1; const duvarda = g[id(X + dx, Y)] === 1 && g[id(X, Y + dy)] === 1; if (!duvarda || kapiYakin || [pano, ...jen, ...notlar].some((q) => hyp(q.x - X - 0.5, q.y - Y - 0.5) < 1.3)) continue; g[id(X, Y)] = 2; mob.push({ x: X, y: Y, t: h, dx, dy }); }
    let kapida = null; const om = []; for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) if (P[y][x] === 'O') om.push([x, y]); // monitör odasına en yakın dış karo
    for (const [x, y] of om) for (const [dx, dy] of [[-1, 0], [0, -1], [1, 0], [0, 1]]) { const q = at(x + dx, y + dy); if (!kapida && q && q !== 'O') kapida = [Math.floor(mid([x, y])[0] + dx * 3), Math.floor(mid([x, y])[1] + dy * 3)]; }
    const merkez = harf.map((h) => { const l = []; for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) if (P[y][x] === h) l.push([x, y]); return l; });
    return { def, W, H, g, oda, harf, doors, kap, isler, pano, jen, notlar, cikis, mob, kapida, merkez, id, mid };
  }

  function init(L) {
    const [x, y] = L.mid(L.def.bas), m = L.def.misafir;
    return { f: 0, r: 7919 + L.W * 31 + L.H, son: 0, neden: 0, p: { x, y, yaw: L.def.cikis[0] > L.def.bas[0] ? 0 : 512, el: '', ne: 100, ses: 0, mv: 0, e: 0, adim: 0, dur: 0 },
      m: m ? { x: L.mid(m)[0], y: L.mid(m)[1], fx: 1, fy: 0, md: 0, t: 60, tx: 0, ty: 0, nx: -1, ny: -1, vur: 0, k: -1, kok: 0, mv: 0, adim: 0 } : null,
      k: L.doors.map((d) => ({ o: 0, l: d.tip === 2 ? 1 : 0, kir: 0 })), i: L.isler.map((q) => ({ x: q.x, y: q.y, d: 0 })), j: L.jen.map(() => 0), tak: '', kod: '', hop: 0, hopo: -1, guc: 100, kara: 0, sonk: 0, acik: 0, ek: 0, goz: 0, olay: 0, ot: 0, ziy: 0 };
  }
  const clone = (s) => ({ ...s, p: { ...s.p }, m: s.m ? { ...s.m } : null, k: s.k.map((q) => ({ ...q })), i: s.i.map((q) => ({ ...q })), j: s.j.slice() });

  // hedeften uzaklık alanı; kilitli kapı pahalı ama geçilebilir (Misafir kırar)
  const kuyruk = new Int32Array(8192), D = new Float64Array(4096);
  function alan(L, s, x, y, duy) {
    const { W, H, g, kap } = L; D.fill(1e9, 0, W * H); const kova = [[]]; const i0 = Math.floor(y) * W + Math.floor(x); D[i0] = 0; kova[0].push(i0);
    for (let c = 0; c < kova.length; c++) for (let q = 0; kova[c] && q < kova[c].length; q++) { const i = kova[c][q]; if (D[i] !== c) continue; for (const d of [1, -1, W, -W]) { const j = i + d; if (g[j]) continue; const k = kap[j], n = c + (k >= 0 && !s.k[k].kir ? (s.k[k].l ? (duy ? 4 : 9) : duy && s.k[k].o < 0.5 ? 3 : 1) : 1); if (k >= 0 && L.doors[k].tip === 2 && s.k[k].l && !duy) continue; if (n < D[j]) { D[j] = n; (kova[n] = kova[n] || []).push(j); } } }
    return D;
  }
  const rs = (s, n) => { s.r = (Math.imul(s.r, 1103515245) + 12345) >>> 0; return Math.floor(s.r / 65536) % n; };
  const bos = (L, s, x, y) => { const i = Math.floor(y) * L.W + Math.floor(x); if (L.g[i]) return false; const k = L.kap[i]; return !(k >= 0 && s.k[k].o < 0.7 && !s.k[k].kir); };
  function yuru(L, s, b, dx, dy) { const t = (x, y) => bos(L, s, x - R, y - R) && bos(L, s, x + R, y - R) && bos(L, s, x - R, y + R) && bos(L, s, x + R, y + R); if (t(b.x + dx, b.y)) b.x += dx; if (t(b.x, b.y + dy)) b.y += dy; }
  function ses(L, s, x, y, guc, kim) { // gürültü: Misafir yol boyunca duyar
    const m = s.m; if (!m || m.md === 4) return; const u = alan(L, s, x, y, 1)[Math.floor(m.y) * L.W + Math.floor(m.x)]; if (u > guc) return;
    if (kim && (u <= 4.5 || (m.md === 2 && u <= guc))) { if (m.md !== 2) { s.olay = 1; s.ot = s.f; } m.md = 2; m.t = 70; m.tx = Math.floor(x); m.ty = Math.floor(y); m.nx = -1; } else if (m.md !== 2) { m.md = 1; m.t = 200; m.tx = Math.floor(x); m.ty = Math.floor(y); m.nx = -1; }
  }

  function komut(L, s, c) {
    if (s.kara) return; const d = c - K.KAPI;
    if (d >= 0 && d < L.doors.length) { const q = s.k[d]; if (L.doors[d].tip !== 1 || q.kir) return; if (q.l) q.l = 0; else { const dd = L.doors[d]; for (const b of [s.p, s.m]) if (b && hyp(b.x - dd.x - 0.5, b.y - dd.y - 0.5) < 0.85) return; q.l = 1; } s.olay = 2; s.ot = s.f; return; }
    const h = c - K.HOP; if (h >= 0 && h < L.harf.length) { if (s.hop > 0 || s.guc < 20 || L.harf[h] === 'O') return; const q = L.merkez[h], [x, y] = L.mid(q[q.length >> 1]); s.hop = 60 * 12; s.hopo = h; s.guc -= 20; s.olay = 3; s.ot = s.f; ses(L, s, x, y, 26, 0); return; }
    if (c === K.SIL) { s.kod = ''; return; }
    const t = c - K.TUS; if (t >= 0 && t < 10 && L.def.kod && !s.ek) { s.kod += t; if (s.kod.length === L.def.kod.length) { const v = L.doors.findIndex((q) => q.tip === 2); if (s.kod === L.def.kod) { s.ek = 1; s.k[v].l = 0; s.olay = 4; } else { s.kod = ''; s.olay = 5; ses(L, s, L.doors[v].x + 0.5, L.doors[v].y + 0.5, 60, 0); } s.ot = s.f; } }
  }

  function step(L, s, inp) {
    s.f++; if (s.son) return; const p = s.p, a = inp[0], b = inp[1], m = s.m;
    // monitör
    s.goz = b & 1; if ((b >> 8) !== s.sonk) { s.sonk = b >> 8; const c = (b >> 8) & 255; if (c) komut(L, s, c); }
    if (s.hop > 0) s.hop--; let kl = 0; s.k.forEach((q, i) => { if (q.l && L.doors[i].tip === 1) kl++; }); const gk = L.def.guc || 1;
    if (s.kara > 0) s.kara--; else { s.guc = clamp(s.guc + (kl ? -kl * 4.2 : 6 * gk) * DT, 0, 100); if (s.guc <= 0) { s.kara = 300; s.k.forEach((q, i) => { if (L.doors[i].tip === 1) q.l = 0; }); s.olay = 6; s.ot = s.f; } }
    // içerideki
    p.yaw = (a >> 8) & 1023; const dx = ((a >> 1) & 1) - (a & 1), dy = ((a >> 2) & 1) - ((a >> 3) & 1), hr = dx || dy, kos = (a & 32) && hr && p.ne > 0 && !(a & 64), com = a & 64;
    p.com = com ? 1 : 0; const v = hr ? (kos ? 3.7 : com ? 1.15 : 2.15) : 0; if (kos) p.ne = Math.max(0, p.ne - 22 * DT); else p.ne = Math.min(100, p.ne + (hr ? 10 : 18) * DT);
    if (hr) { const l = dx && dy ? 0.7071067811865476 : 1, fx = C[p.yaw], fy = S[p.yaw]; yuru(L, s, p, (fx * dy - fy * dx) * l * v * DT, (fy * dy + fx * dx) * l * v * DT); p.dur = 0; } else p.dur++;
    p.mv = hr ? (kos ? 3 : com ? 1 : 2) : 0; p.adim += v * DT;
    if (p.mv && s.f % 6 === 0) ses(L, s, p.x, p.y, p.mv === 3 ? 11 : p.mv === 2 ? 4.5 : 1.2, 1);
    // eşya, pano, jeneratör
    const e = (a >> 4) & 1, bas = e && !p.e; p.e = e; p.is = 0;
    const jn = L.jen.findIndex((q, i) => s.j[i] < 1 && hyp(q.x - p.x, q.y - p.y) < 1.35); if (e && jn >= 0) { p.is = 1; s.j[jn] = Math.min(1, s.j[jn] + DT / 6); if (s.f % 30 === 0) ses(L, s, p.x, p.y, 13, 0); if (s.j[jn] >= 1) { s.olay = 7; s.ot = s.f; } }
    if (bas) {
      const n = s.i.findIndex((q, i) => q.d === 0 && hyp(q.x - p.x, q.y - p.y) < 1.15);
      if (p.el && hyp(L.pano.x - p.x, L.pano.y - p.y) < 1.4) { const t = L.isler.findIndex((q) => q.k === p.el); if (L.def.sira[s.tak.length] === p.el) { s.tak += p.el; s.i[t].d = 2; s.olay = 8; ses(L, s, p.x, p.y, 7, 0); } else { s.i[t].d = 0; s.i[t].x = L.isler[t].x; s.i[t].y = L.isler[t].y; s.olay = 9; ses(L, s, p.x, p.y, 40, 0); } p.el = ''; s.ot = s.f; }
      else if (n >= 0) { if (p.el) { const t = L.isler.findIndex((q) => q.k === p.el); s.i[t].d = 0; s.i[t].x = s.i[n].x; s.i[t].y = s.i[n].y; } p.el = L.isler[n].k; s.i[n].d = 1; s.olay = 10; s.ot = s.f; }
    }
    if (!s.acik && s.tak.length === L.def.sira.length && s.j.every((q) => q >= 1)) { s.acik = 1; s.olay = 11; s.ot = s.f; ses(L, s, L.cikis[0], L.cikis[1], 30, 0); }
    if (s.acik && hyp(L.cikis[0] - p.x, L.cikis[1] - p.y) < 0.9) { s.son = 1; return; }
    if (m) misafir(L, s, m, p);
    // kapılar yaklaşana açılır
    s.k.forEach((q, i) => { const d = L.doors[i]; let y = 0; if (!q.l) for (const b2 of [p, m]) if (b2 && hyp(b2.x - d.x - 0.5, b2.y - d.y - 0.5) < 1.35) y = 1; if (q.l && q.o > 0) for (const b2 of [p, m]) if (b2 && Math.abs(b2.x - d.x - 0.5) < 0.5 + R && Math.abs(b2.y - d.y - 0.5) < 0.5 + R) y = 1; /* eşikte biri varken kapanmaz */ if (y && q.o === 0 && !q.kir) { if (hyp(p.x - d.x - 0.5, p.y - d.y - 0.5) < 1.4 && !p.com) ses(L, s, d.x + 0.5, d.y + 0.5, 5, 0); s.olay = 12; s.ot = s.f; s.sk = i; } q.o = q.kir ? 1 : clamp(q.o + (y ? 3.4 : -2.2) * DT, 0, 1); });
  }

  function misafir(L, s, m, p) {
    const H = L.def.hiz || 1, d = hyp(m.x - p.x, m.y - p.y); m.mv = 0;
    if (m.kok > 0) m.kok--;
    if (m.md !== 4 && d < 0.8) { // kıpırdamayanı bulamaz: durur, koklar, geçer
      if (p.dur < 20 || (m.md === 2 && p.dur < 50)) { s.son = 2; s.neden = 1; return; }
      if (!m.kok) { m.kok = 600; m.md = 3; m.t = 190; m.nx = -1; s.olay = 16; s.ot = s.f; }
    }
    if (m.md === 4) { // monitör odasının kapısında
      m.t--; if (m.t < 240 && !s.goz) s.ziy++; if (s.ziy > 40) { s.son = 2; s.neden = 2; return; } if (m.t <= 0) { m.md = 0; m.t = 30; s.ziy = 0; } return;
    }
    if (m.md === 2 && --m.t <= 0) { m.md = 3; m.t = 170; m.nx = -1; } // iz kayboldu: dinler
    if (m.md === 3) { if (d < 1.7 && p.mv) { m.md = 2; m.t = 60; m.tx = Math.floor(p.x); m.ty = Math.floor(p.y); } if (--m.t <= 0) { m.md = 0; m.t = 20; } if (s.f % 60 < 30) { const q = m.fx; m.fx = q * 0.9996 - m.fy * 0.028; m.fy = m.fy * 0.9996 + q * 0.028; } return; }
    if (m.md === 0) { if (m.t > 0) { m.t--; if (m.t > 0) return; } if (m.nx < 0 && m.t === 0) { // yeni gezinti: üçte bir oyuncunun olduğu yöne
      m.t = -1; if (L.def.ziyaret && rs(s, 6) === 0) { [m.tx, m.ty] = L.kapida; m.k = -9; } else { m.k = -1; const n = rs(s, 3) === 0 ? L.oda[Math.floor(p.y) * L.W + Math.floor(p.x)] : rs(s, L.harf.length), q = L.merkez[L.harf[n] === 'O' || n < 0 ? 0 : n], [x, y] = L.mid(q[rs(s, q.length)]); m.tx = Math.floor(x); m.ty = Math.floor(y); } } }
    const cx = Math.floor(m.x), cy = Math.floor(m.y);
    if (cx === m.tx && cy === m.ty && hyp(m.x - cx - 0.5, m.y - cy - 0.5) < 0.12) { m.nx = -1; if (m.md === 0) { if (m.k === -9) { m.md = 4; m.t = 420; s.ziy = 0; s.olay = 13; s.ot = s.f; m.k = -1; } else m.t = 50 + rs(s, 90); } else if (m.md === 1) { m.md = 3; m.t = 200; } return; }
    if (m.nx < 0 || (cx === m.nx && cy === m.ny && hyp(m.x - cx - 0.5, m.y - cy - 0.5) < 0.09)) {
      const A = alan(L, s, m.tx + 0.5, m.ty + 0.5, 0); let b = A[cy * L.W + cx], n = -1; if (b >= 1e9) { m.md = 0; m.t = 20; m.nx = -1; return; }
      for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = A[(cy + y) * L.W + cx + x]; if (q < b) { b = q; n = 1; m.nx = cx + x; m.ny = cy + y; } } if (n < 0) { m.nx = cx; m.ny = cy; }
    }
    const k = L.kap[m.ny * L.W + m.nx]; if (k >= 0 && s.k[k].l && !s.k[k].kir) { if (L.doors[k].tip === 2) { m.vur = 0; m.md = 3; m.t = 200; m.nx = -1; return; } m.vur++; if (m.vur % 50 === 1) { s.olay = 14; s.ot = s.f; s.sk = k; } if (m.vur > 300) { s.k[k].kir = 1; s.k[k].l = 0; m.vur = 0; s.olay = 15; s.ot = s.f; } return; } m.vur = 0;
    let gx = m.nx + 0.5 - m.x, gy = m.ny + 0.5 - m.y; const l = hyp(gx, gy) || 1; gx /= l; gy /= l; m.fx += (gx - m.fx) * 0.14; m.fy += (gy - m.fy) * 0.14; if (l < 1.1 && k >= 0 && s.k[k].o < 0.7 && !s.k[k].kir) return;
    const v = [1.35, 2.2, 3.05][m.md] * H, a = Math.min(l, v * DT); m.x += gx * a; m.y += gy * a; m.mv = 1; m.adim += v * DT;
  }
  const api = { build, init, clone, step, alan, K, C, S, N, hyp }; root.KNSim = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
