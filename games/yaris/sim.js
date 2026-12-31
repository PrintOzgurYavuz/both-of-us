// Son Viraj: belirlenimci araç fiziği. Yalnızca + - * / ve karekök kullanır; her tarayıcıda aynı sonucu verir.
// Girdi bitleri: 1 sol, 2 sağ, 4 gaz, 8 fren, 16 el freni (kayma), 32 nitro. Araç 0-1 oyuncular, 2+ rakipler.
(function (root) {
  const DT = 1 / 60, SP = 4, START = 210;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function build(def) {
    const P = def.pts, n = P.length, raw = [];
    const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    for (let i = 0; i < n; i++) { const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], d = P[(i + 2) % n]; for (let k = 0; k < 60; k++) raw.push([0, 1, 2].map((q) => cr(a[q], b[q], c[q], d[q], k / 60))); }
    let len = 0; const cum = [0];
    for (let i = 0; i < raw.length; i++) { const a = raw[i], b = raw[(i + 1) % raw.length]; len += Math.sqrt((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2); cum.push(len); }
    const N = Math.round(len / SP), s = [];
    for (let i = 0, j = 0; i < N; i++) { const q = (i * len) / N; while (cum[j + 1] < q) j++; const t = (q - cum[j]) / (cum[j + 1] - cum[j]), a = raw[j], b = raw[(j + 1) % raw.length]; s.push({ x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, y: a[2] + (b[2] - a[2]) * t }); }
    for (let k = 0; k < 6; k++) { const y = s.map((p, i) => (s[(i + N - 1) % N].y + p.y * 2 + s[(i + 1) % N].y) / 4); s.forEach((p, i) => { p.y = y[i]; }); }
    s.forEach((p, i) => { const a = s[(i + N - 1) % N], b = s[(i + 1) % N], dx = b.x - a.x, dz = b.z - a.z, l = Math.sqrt(dx * dx + dz * dz); p.tx = dx / l; p.tz = dz / l; p.sl = (b.y - a.y) / l; });
    s.forEach((p, i) => { const a = s[(i + N - 2) % N], b = s[(i + 2) % N]; p.k = (a.tx * b.tz - a.tz * b.tx) / (4 * SP); }); // + sağa viraj
    const G = 21 * (def.grip || 1), vm = s.map((p) => Math.min(62, Math.sqrt(G / Math.max(0.0005, Math.abs(p.k)))));
    for (let r = 0; r < 2; r++) for (let i = N - 1; i >= 0; i--) vm[i] = Math.min(vm[i], Math.sqrt(vm[(i + 1) % N] ** 2 + 2 * 17 * SP));
    // yarış çizgisi: virajın içine doğru yumuşak kayma
    let line = s.map((p) => clamp(p.k * 420, -1, 1) * (def.half - 2.6));
    for (let r = 0; r < 14; r++) line = line.map((v, i) => (line[(i + N - 1) % N] + v * 2 + line[(i + 1) % N]) / 4);
    // hız şeritleri: en düz yerlerde
    const pads = []; for (let i = 20; i < N - 10 && pads.length < 5; i++) { let f = 1; for (let k = 0; k < 14; k++) if (Math.abs(s[(i + k) % N].k) > 0.004) f = 0; if (f && (!pads.length || i - pads[pads.length - 1].i > N / 6)) pads.push({ i, d: (pads.length % 3 - 1) * 3.4 }); }
    return { def, s, N, len: N * SP, half: def.half, wall: def.half + 4.5, laps: def.laps, vm, line, pads, grip: def.grip || 1 };
  }

  function init(L, solo = 0, rivals = 4) { // solo: ikinci aracı da rakip sürer
    const cars = [];
    for (let c = 0; c < 2 + rivals; c++) {
      const slot = c < 2 ? rivals + c : c - 2, i = (L.N - 5 - slot * 2 + L.N) % L.N, p = L.s[i], d = slot % 2 ? 3 : -3; // oyuncular arkadan başlar
      cars.push({ x: p.x - p.tz * d, z: p.z + p.tx * d, fx: p.tx, fz: p.tz, vx: 0, vz: 0, st: 0, i, d, lap: -1, mx: -1, dr: 0, ch: 0, ni: c < 2 ? 40 : 0, bo: 0, off: 0, hit: 0, sl: 0, slip: 0, end: 0, best: 0, ls: 0, wrong: 0, rs: 0, w: 0, no: 0 });
    }
    return { f: 0, done: 0, cd: 0, solo, cars };
  }
  const clone = (s) => ({ f: s.f, done: s.done, cd: s.cd, solo: s.solo, cars: s.cars.map((c) => ({ ...c })) });
  const prog = (L, c) => c.lap * L.N + c.i;

  function ai(L, s, c, n) { // rakip sürücü: çizgiyi izler, virajdan önce yavaşlar, öndekine göre şerit değiştirir
    const v = Math.sqrt(c.vx * c.vx + c.vz * c.vz), look = 3 + Math.floor(v / 5), t = (c.i + look) % L.N, p = L.s[t];
    let want = L.line[t] * 0.8 + ((n * 37) % 5 - 2) * 0.9;
    for (const o of s.cars) { if (o === c) continue; const g = prog(L, o) - prog(L, c); if (g > 0 && g < 5 && Math.abs(o.d - c.d) < 2.6) want = o.d > 0 ? o.d - 4 : o.d + 4; }
    want = clamp(want, -L.half + 1.6, L.half - 1.6);
    const dx = p.x - p.tz * want - c.x, dz = p.z + p.tx * want - c.z, l = Math.sqrt(dx * dx + dz * dz) || 1, side = (c.fx * dz - c.fz * dx) / l;
    // oyunculara göre hafif denge: çok öndeyse biraz ağırdan al, gerideyse biraz bastır
    const lead = s.solo ? prog(L, s.cars[0]) : Math.max(prog(L, s.cars[0]), prog(L, s.cars[1])), gap = (prog(L, c) - lead) / 40, k = (1.03 - n * 0.022) * (1 - clamp(gap, -1.5, 1.5) * 0.05), vt = L.vm[(c.i + 2) % L.N] * k;
    c.w = c.w * 0.7 + clamp(side * 3.4, -1, 1) * 0.3;
    return { steer: c.w, gas: v < vt ? 1 : 0, brake: v > vt + 3 ? 1 : 0, hand: 0, nitro: 0 };
  }

  function step(L, s, inp) {
    s.f++; const go = s.f > START;
    s.cars.forEach((c, n) => {
      const human = n < 2 - s.solo, b = human ? inp[n] : 0;
      let u = human && !c.end ? { steer: ((b >> 1) & 1) - (b & 1), gas: (b >> 2) & 1, brake: (b >> 3) & 1, hand: (b >> 4) & 1, nitro: (b >> 5) & 1 } : ai(L, s, c, human ? 6 : n < 2 ? 1 : n - 2);
      if (!go) u = { steer: u.steer, gas: 0, brake: 1, hand: 0, nitro: 0 };
      const rx = -c.fz, rz = c.fx; let vf = c.vx * c.fx + c.vz * c.fz, vl = c.vx * rx + c.vz * rz; const v = Math.abs(vf);
      c.st += clamp(u.steer - c.st, -(u.steer * c.st < 0 ? 0.16 : 0.085), u.steer * c.st < 0 ? 0.16 : 0.085);

      // hava koridoru: öndekinin arkasında hız kazandırır ve nitro doldurur
      let slip = 0;
      if (vf > 28) for (const o of s.cars) { if (o === c) continue; const dx = o.x - c.x, dz = o.z - c.z, a = dx * c.fx + dz * c.fz, q = dx * rx + dz * rz; if (a > 4 && a < 24 && Math.abs(q) < 2.2) slip = 1; }
      c.slip = c.slip + (slip - c.slip) * 0.06;

      // kayma: el freni + direksiyonla başlar, gaz ve açı sürdükçe devam eder
      if (!c.dr && u.hand && vf > 13 && Math.abs(c.st) > 0.25) c.dr = c.st > 0 ? 1 : -1;
      if (c.dr) { const a = Math.abs(vl) / Math.max(6, v); if (vf < 9 || c.off || (!u.hand && a < 0.1)) { if (c.ch > 26) { c.bo = Math.max(c.bo, Math.min(66, c.ch * 0.7)); } c.ch = 0; c.dr = 0; } else { c.ch = Math.min(100, c.ch + a * 2.1); if (human) c.ni = Math.min(100, c.ni + a * 0.42); } }
      if (human && c.slip > 0.5) c.ni = Math.min(100, c.ni + 0.09);

      const nit = u.nitro && c.ni > 0 && go; if (nit) c.ni = Math.max(0, c.ni - 0.62); c.no = nit ? 1 : 0;
      const boost = c.bo > 0 || nit; if (c.bo > 0) c.bo--;
      const top = 62 * (boost ? 1.2 : 1) * (1 + c.slip * 0.055), p = L.s[c.i], along = c.fx * p.tx + c.fz * p.tz;
      let acc = 0;
      if (u.gas) { const r = clamp(vf / top, 0, 1.3); acc += (boost ? 25 : 17.5) * (1 - r * r) * (vf < 14 ? 0.72 + vf * 0.02 : 1); }
      if (u.brake) acc -= vf > 1 ? 30 : go ? (vf > -9 ? 9 : 0) : 0; else if (!u.gas) acc -= vf * 0.16;
      if (u.hand) acc -= vf * 0.22;
      acc -= p.sl * along * 7; if (c.off) acc -= vf * 0.85 + (vf > 12 ? 7 : 0);
      if (!go) { acc = 0; vf = 0; vl = 0; }
      vf += acc * DT; if (u.brake && !u.gas && vf < 0.4 && vf > -0.4 && !go) vf = 0;

      // dönme: düşük hızda yarıçap, yüksek hızda tutunma sınırlar
      const g = 25 * L.grip * (c.off ? 0.62 : 1), cap = Math.min(v / 7.5, g / Math.max(9, v)), dir = vf < 0 ? -1 : 1;
      let yaw = c.dr ? c.dr * cap * (1.02 + c.dr * c.st * 0.62) : c.st * cap * dir; if (u.hand && !c.dr) yaw *= 1.15; if (u.brake && vf > 10) yaw *= 1.1;
      const a = yaw * DT, sn = a - (a * a * a) / 6, cs = 1 - (a * a) / 2 + (a * a * a * a) / 24;
      // hız vektörü dünyada kalır, araç döner: yanal hız buradan doğar
      const wx = c.fx * vf + rx * vl, wz = c.fz * vf + rz * vl, nx = c.fx * cs + rx * sn, nz = c.fz * cs + rz * sn, l = Math.sqrt(nx * nx + nz * nz);
      c.fx = nx / l; c.fz = nz / l; const qx = -c.fz, qz = c.fx; vf = wx * c.fx + wz * c.fz; vl = wx * qx + wz * qz;
      const grip = (c.dr ? 1.75 : u.hand ? 3 : 8.5) * (c.off ? 0.55 : 1) * L.grip, lost = vl * grip * DT; vl -= lost;
      vf += Math.abs(lost) * (c.dr ? 0.62 : 0.3) * (vf > 0 ? 1 : 0); // kaymanın enerjisi kısmen ileri hıza döner
      c.vx = c.fx * vf + qx * vl; c.vz = c.fz * vf + qz * vl; c.sl = vl;
      c.x += c.vx * DT; c.z += c.vz * DT; if (c.hit > 0) c.hit--;

      place(L, c, s);
      // duvar
      if (Math.abs(c.d) > L.wall - 1) {
        const q = L.s[c.i], sg = c.d > 0 ? 1 : -1, ox = -q.tz * sg, oz = q.tx * sg, over = Math.abs(c.d) - (L.wall - 1); c.x -= ox * over; c.z -= oz * over;
        const vn = c.vx * ox + c.vz * oz; if (vn > 0) { c.vx -= ox * vn * 1.35; c.vz -= oz * vn * 1.35; const k = 1 - Math.min(0.32, vn * 0.02); c.vx *= k; c.vz *= k; if (vn > 4) c.hit = 14; const al = c.fx * ox + c.fz * oz; if (al > 0) { const hx = c.fx - ox * al * 0.22, hz = c.fz - oz * al * 0.22, m = Math.sqrt(hx * hx + hz * hz); c.fx = hx / m; c.fz = hz / m; } c.dr = 0; c.ch = 0; }
        c.d = sg * (L.wall - 1);
      }
      c.off = Math.abs(c.d) > L.half + 0.4 ? 1 : 0;
      for (const q of L.pads) if (c.i >= q.i && c.i < q.i + 2 && Math.abs(c.d - q.d) < 2.2 && go) c.bo = Math.max(c.bo, 48);
      // ters yön ve takılma: R gerekmeden piste döndür
      const q = L.s[c.i], fw = c.fx * q.tx + c.fz * q.tz; c.wrong = fw < -0.3 && v > 4 ? Math.min(200, c.wrong + 1) : 0;
      c.rs = go && Math.sqrt(c.vx * c.vx + c.vz * c.vz) < 2.5 && (u.gas || !human) ? c.rs + 1 : 0;
      if (c.rs > 110 || c.wrong > 150) { c.x = q.x; c.z = q.z; c.fx = q.tx; c.fz = q.tz; c.vx = q.tx * 8; c.vz = q.tz * 8; c.rs = c.wrong = 0; c.d = 0; c.st = 0; c.dr = 0; }
    });
    // araç çarpışmaları
    for (let i = 0; i < s.cars.length; i++) for (let j = i + 1; j < s.cars.length; j++) {
      const a = s.cars[i], b = s.cars[j]; for (const u of [-1.05, 1.05]) for (const w of [-1.05, 1.05]) {
        const dx = b.x + b.fx * w - a.x - a.fx * u, dz = b.z + b.fz * w - a.z - a.fz * u, q = dx * dx + dz * dz; if (q > 4 || q < 0.0001) continue;
        const l = Math.sqrt(q), nx = dx / l, nz = dz / l, o = (2 - l) / 2; a.x -= nx * o; a.z -= nz * o; b.x += nx * o; b.z += nz * o;
        const rv = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz; if (rv < 0) { const k = rv * 0.62; a.vx += nx * k; a.vz += nz * k; b.vx -= nx * k; b.vz -= nz * k; if (rv < -4) { a.hit = 12; b.hit = 12; } }
      }
    }
    if (s.cars[0].end && (s.solo || s.cars[1].end)) s.done = 1;
    else if (s.cars[0].end || s.cars[1].end) { if (++s.cd > 60 * 30) s.done = 1; }
  }
  function place(L, c, s) { // pistteki yer; yalnız yakın örneklere bakar, kestirme olmaz
    let bi = c.i, bd = 1e9;
    for (let k = -4; k <= 6; k++) { const i = (c.i + k + L.N) % L.N, p = L.s[i], q = (c.x - p.x) ** 2 + (c.z - p.z) ** 2; if (q < bd) { bd = q; bi = i; } }
    const dif = bi - c.i; if (dif < -L.N / 2) { c.lap++; if (c.lap > c.mx) { c.mx = c.lap; if (c.lap > 0 && !c.end) { const t = s.f - c.ls; if (!c.best || t < c.best) c.best = t; if (c.lap >= L.laps) c.end = s.f - START; } c.ls = s.f; } } else if (dif > L.N / 2) c.lap--;
    c.i = bi; const p = L.s[bi]; c.d = (c.x - p.x) * -p.tz + (c.z - p.z) * p.tx;
  }
  const order = (L, s) => s.cars.map((c, i) => i).sort((a, b) => { const A = s.cars[a], B = s.cars[b]; if (A.end || B.end) return (A.end || 1e9) - (B.end || 1e9) || a - b; return prog(L, B) - prog(L, A) || a - b; });
  const api = { DT, SP, START, build, init, clone, step, order, prog, ai };
  root.YarisSim = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
