// Köz ile Çiy: saf ve belirlenimci kurallar (çizim yok, rastgelelik yok, yalnızca + - * /).
// Oyuncu 0 = Köz (ateş), 1 = Çiy (su). Girdi bitleri: 1 sol, 2 sağ, 4 zıpla, 8 aşağı/kol.
(function (root) {
  const T = 40, W = 32, H = 18, PW = 26, PH = 34;
  const DUVAR = 1, KOR = 2, SU = 3, ZIFT = 4, BUZ = 5, RAF = 6;
  const HIZ = 3.6, ZIP = -10.4, BUHAR = -13.8, G = 0.5, ERI = 24;
  const px = (t) => t * T;

  function build(def) {
    const L = { def, name: def.ad, grid: new Uint8Array(W * H), grup: new Int16Array(W * H).fill(-1), grupN: 0, esik: [], don: [], tas: [def.kiv || [], def.dam || []] };
    for (const k of ['kasa', 'dugme', 'kol', 'ocak', 'kurna', 'kapi', 'asansor', 'filiz', 'buhar']) L[k] = def[k] || [];
    const doldur = (l, v) => (l || []).forEach(([x, y, w = 1, h = 1]) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < W && j < H) L.grid[j * W + i] = v; });
    doldur([[0, 0, W, 1], [0, 0, 1, H], [W - 1, 0, 1, H], [0, 16, W, 2]], DUVAR); doldur(def.kat, DUVAR); doldur(def.sil, 0);
    doldur(def.kor, KOR); doldur(def.su, SU); doldur(def.zift, ZIFT); doldur(def.raf, RAF); doldur(def.buz, BUZ); doldur(def.ince, BUZ); doldur(def.basamak, BUZ);
    const tek = new Set(); (def.ince || []).forEach(([x, y, w = 1, h = 1]) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) tek.add(j * W + i); });
    for (let k = 0; k < W * H; k++) { // bitişik buzlar birlikte erir, ince buz kare kare
      if (L.grid[k] !== BUZ || L.grup[k] >= 0) continue;
      const g = L.grupN++; L.esik[g] = tek.has(k) ? 16 : ERI; L.don[g] = tek.has(k) || (def.basamak || []).some(([x, y, w = 1, h = 1]) => k % W >= x && k % W < x + w && k >= y * W && k < (y + h) * W) ? 1 : 0; if (tek.has(k)) { L.grup[k] = g; continue; }
      const st = [k]; while (st.length) { const c = st.pop(); if (L.grid[c] !== BUZ || L.grup[c] >= 0 || tek.has(c)) continue; L.grup[c] = g; st.push(c - 1, c + 1, c - W, c + W); }
    }
    L.bas = [def.koz, def.ciy]; L.cik = [def.kk, def.kc]; L.tasN = L.tas[0].length + L.tas[1].length;
    return L;
  }
  const dogur = (L, i) => ({ x: px(L.bas[i][0]) + 7, y: px(L.bas[i][1] + 1) - PH, vx: 0, vy: 0, g: 0, f: 1, coy: 0, buf: 0, pj: 0, pa: 0, jc: 0, dead: 0, lv: 0, cv: 0, it: 0, on: -1, cis: 0, yuk: 0 });
  const init = (L) => ({
    f: 0, p: [dogur(L, 0), dogur(L, 1)], kasa: L.kasa.map(([x, y]) => ({ x: px(x), y: px(y), vy: 0, g: 0 })), kapi: L.kapi.map((d) => (d.ters ? 1 : 0)),
    as: L.asansor.map(() => ({ t: 0, d: 1, z: 0 })), kol: 0, sab: 0, ch: 0, bas: 0, buz: new Array(L.grupN).fill(0), tas: [0, 0], done: 0, win: 0, olum: 0,
  });
  const clone = (s) => ({ ...s, p: [{ ...s.p[0] }, { ...s.p[1] }], kasa: s.kasa.map((c) => ({ ...c })), kapi: s.kapi.slice(), as: s.as.map((a) => ({ ...a })), buz: s.buz.slice(), tas: s.tas.slice() });

  const hit = (ax, ay, aw, ah, bx, by, bw, bh) => ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  function kapiK(L, s, i) { const d = L.kapi[i], o = s.kapi[i], w = d.w || 1, h = d.h || 1; return w > h ? [px(d.x), px(d.y), px(w) * (1 - o), px(h)] : [px(d.x), px(d.y), px(w), px(h) * (1 - o)]; }
  function asK(L, s, i) { const l = L.asansor[i], t = s.as[i].t; return [px(l.x0) + px(l.x1 - l.x0) * t, px(l.y0) + px(l.y1 - l.y0) * t, px(l.w), 12]; }
  const acik = (s, q) => !q.ch || !!(s.ch & (1 << q.ch));

  // kim: 0/1 oyuncu, 2 düşen kasa (oyuncular da engel), 3 itilen kasa
  function engel(L, s, self, kim, x, y, w, h) {
    const out = [], i0 = Math.floor(x / T), i1 = Math.floor((x + w - 0.001) / T), j0 = Math.floor(y / T), j1 = Math.floor((y + h - 0.001) / T);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const v = i < 0 || j < 0 || i >= W || j >= H ? DUVAR : L.grid[j * W + i];
      if (v && v !== RAF && (v !== BUZ || s.buz[L.grup[j * W + i]] < L.esik[L.grup[j * W + i]])) out.push([px(i), px(j), T, T, -1]);
    }
    for (let i = 0; i < L.kapi.length; i++) { if (s.kapi[i] > 0.97) continue; const r = kapiK(L, s, i); if (hit(x, y, w, h, r[0], r[1], r[2], r[3])) out.push([r[0], r[1], r[2], r[3], -1]); }
    for (let i = 0; i < s.kasa.length; i++) { const c = s.kasa[i]; if (c !== self && hit(x, y, w, h, c.x, c.y, T, T)) out.push([c.x, c.y, T, T, i]); }
    if (kim > 1) for (const e of s.p) if (!e.dead && hit(x, y, w, h, e.x, e.y, PW, PH)) out.push([e.x, e.y, PW, PH, -1]);
    return out;
  }
  const PAY = 0.01;
  function gitX(L, s, e, dx, kim) {
    if (!dx) return false;
    const w = kim > 1 ? T : PW, h = kim > 1 ? T : PH, ox = e.x; let nx = ox + dx, dur = false;
    for (const r of engel(L, s, e, kim, Math.min(ox, nx), e.y, w + Math.abs(dx), h)) {
      if (e.y + h <= r[1] + PAY || e.y >= r[1] + r[3] - PAY || (dx > 0 ? ox + w > r[0] + PAY : ox < r[0] + r[2] - PAY)) continue;
      nx = dx > 0 ? Math.min(nx, r[0] - w) : Math.max(nx, r[0] + r[2]); dur = true;
    }
    e.x = nx; return dur;
  }
  // dönüş: [0 boşta | 1 yere bastı | -1 tavan, neyin üstünde: -1 zemin, -2 asansör/raf, 0+ kasa]
  function gitY(L, s, e, dy, kim, in_) {
    const w = kim > 1 ? T : PW, h = kim > 1 ? T : PH, oy = e.y; let ny = oy + dy, res = 0, on = -1;
    for (const r of engel(L, s, e, kim, e.x, Math.min(oy, ny), w, h + Math.abs(dy))) {
      if (dy > 0 ? oy + h > r[1] + PAY : oy < r[1] + r[3] - PAY) continue;
      if (dy > 0) { const y = r[1] - h; if (y < ny || (y === ny && !res)) { ny = y; res = 1; on = r[4]; } } else if (r[1] + r[3] > ny) { ny = r[1] + r[3]; res = -1; }
    }
    if (dy > 0) {
      const kon = (x, y, ww) => { if (e.x < x + ww && e.x + w > x && oy + h <= y + 0.5 && ny + h >= y) { ny = y - h; res = 1; on = -2; } };
      for (let i = 0; i < L.asansor.length; i++) { const r = asK(L, s, i); kon(r[0], r[1], r[2]); }
      if (kim < 2 && !in_) {
        const j = Math.floor((ny + h) / T); if (j < H) for (let i = Math.floor(e.x / T); i <= Math.floor((e.x + w - 0.001) / T); i++) if (L.grid[j * W + i] === RAF) kon(px(i), px(j), T);
        for (const q of L.filiz) if (acik(s, q)) kon(px(q.x), px(q.y), px(q.w));
      }
    }
    e.y = ny; return [res, on];
  }
  function ol(L, s, i) { const e = s.p[i]; if (e.dead) return; e.dead = 45; e.vx = e.vy = 0; s.olum++; }

  function oyuncu(L, s, i, inp) {
    const e = s.p[i], o = s.p[1 - i];
    if (e.dead) { if (--e.dead === 0) s.p[i] = dogur(L, i); return; }
    const sol = inp & 1, sag = (inp >> 1) & 1, j = (inp >> 2) & 1, a = (inp >> 3) & 1, dir = sag - sol; if (dir) e.f = dir;
    if (e.g) e.cv = e.lv;
    const d = dir * HIZ + (e.g ? 0 : e.cv) - e.vx, acc = e.g ? 0.7 : 0.5; e.vx += Math.max(-acc, Math.min(acc, d));
    e.buf = j && !e.pj ? 7 : Math.max(0, e.buf - 1);
    if (a && !e.pa) L.kol.forEach((q, k) => { if (hit(e.x, e.y, PW, PH, px(q.x) - 6, px(q.y), T + 12, T)) s.kol ^= 1 << k; });
    e.pj = j; e.pa = a;
    if (e.g) e.coy = 6; else if (e.coy) e.coy--;
    if (e.cis) e.cis--;
    if (e.buf && e.coy) {
      const yakin = !o.dead && hit(e.x - 5, e.y - 5, PW + 10, PH + 10, o.x, o.y, PW, PH); // ateş suya değdi: buhar!
      e.vy = yakin ? BUHAR : ZIP; e.cis = yakin ? 30 : 0; e.buf = e.coy = 0; e.jc = 1; e.g = 0; e.vx += e.cv;
    }
    if (e.jc && !j && e.vy < -4) { e.vy *= 0.5; e.jc = 0; } if (e.vy >= 0) e.jc = 0;
    e.it = 0;
    if (e.g && dir) {
      const k = s.kasa.findIndex((b) => b.g && hit(e.x + e.vx, e.y, PW, PH, b.x, b.y, T, T) && !hit(e.x, e.y, PW, PH, b.x, b.y, T, T)), b = s.kasa[k];
      if (b && (dir > 0) === (b.x > e.x) && e.vx * dir > 0 && e.on !== k) {
        e.vx = Math.max(-1.8, Math.min(1.8, e.vx)); const m = e.vx - (dir > 0 ? b.x - (e.x + PW) : b.x + T - e.x); e.it = 1;
        if (m * dir > 0) {
          const bx = b.x, ust = s.kasa.filter((c) => c !== b && Math.abs(c.y + T - b.y) < 1 && c.x < b.x + T && c.x + T > b.x);
          if (!o.dead && hit(b.x + m, b.y, T, T, o.x, o.y, PW, PH)) gitX(L, s, o, m, 1 - i);
          gitX(L, s, b, m, 3); const g = b.x - bx;
          if (g) { ust.forEach((c) => gitX(L, s, c, g, 3)); if (!o.dead && o.g && o.on === k) gitX(L, s, o, g, 1 - i); }
        }
      }
    }
    if (gitX(L, s, e, e.vx, i)) e.vx = 0;
    e.yuk = 0; for (const q of L.buhar) if (acik(s, q) && hit(e.x + 6, e.y, PW - 12, PH, px(q.x), px(q.y), px(q.w), px(q.h))) e.yuk = 1;
    if (e.yuk && e.vy > -5.2) e.vy = Math.max(-5.2, e.vy - 1); else e.vy = Math.min(11, e.vy + G);
    const [res, on] = gitY(L, s, e, e.vy, i, a); e.g = res === 1 ? 1 : 0; e.on = e.g ? on : -1; if (res) e.vy = 0;
    if (e.g && on === -1) { // yanlış havuza basan söner ya da buharlaşır
      const jj = Math.floor((e.y + PH + 1) / T); for (const xx of [e.x + 6, e.x + PW - 6]) { const v = L.grid[jj * W + Math.floor(xx / T)]; if (v === ZIFT || v === (i ? KOR : SU)) return ol(L, s, i); }
    }
    if (!i && L.grupN) { // Köz dokunduğu buzu eritir
      const gor = []; for (let y = Math.floor((e.y - 3) / T); y <= Math.floor((e.y + PH + 3) / T); y++) for (let x = Math.floor((e.x - 3) / T); x <= Math.floor((e.x + PW + 3) / T); x++) { const g = L.grup[y * W + x]; if (g >= 0 && s.buz[g] < L.esik[g] && !gor.includes(g)) { gor.push(g); s.buz[g]++; } }
    }
  }

  function step(L, s, inp) {
    s.f++; if (s.win) inp = [0, 0];
    s.bas = 0; s.ch = s.sab; L.kol.forEach((q, k) => { if (s.kol >> k & 1) s.ch |= 1 << q.ch; });
    L.dugme.forEach((q, k) => {
      const x = px(q.x) + 5, y = px(q.y + 1) - 8;
      if (s.p.some((e) => !e.dead && hit(e.x, e.y, PW, PH + 1, x, y, 30, 8)) || s.kasa.some((c) => hit(c.x, c.y, T, T + 1, x, y, 30, 8))) { s.bas |= 1 << k; s.ch |= 1 << q.ch; }
    });
    L.kapi.forEach((d, i) => {
      const yan = (c) => !!(s.ch & (1 << c)); let ac = d.hep ? d.ch.every(yan) : d.ch.some(yan); if (d.ters) ac = !ac; const o = s.kapi[i];
      if (ac) s.kapi[i] = Math.min(1, o + 0.07);
      else if (o > 0) { s.kapi[i] = Math.max(0, o - (d.v || 0.05)); const r = kapiK(L, s, i); const ip = s.p.filter((e) => !e.dead && hit(e.x, e.y, PW, PH, r[0], r[1], r[2], r[3])), ik = s.kasa.filter((c) => hit(c.x, c.y, T, T, r[0], r[1], r[2], r[3])); if (ip.length || ik.length) s.kapi[i] = o;
        if (d.v) { ip.forEach((e) => gitX(L, s, e, e.x + PW / 2 < px(d.x) + T / 2 ? -4 : 4, s.p.indexOf(e))); ik.forEach((c) => gitX(L, s, c, c.x < px(d.x) ? -4 : 4, 3)); } } // hızlı kapı eşikte duranı dışarı iter
    });
    s.p[0].lv = s.p[1].lv = 0;
    L.asansor.forEach((l, i) => {
      const a = asK(L, s, i), q = s.as[i], on = acik(s, l), yol = Math.max(Math.abs(px(l.x1 - l.x0)), Math.abs(px(l.y1 - l.y0))), v = (l.v || 1.8) / yol;
      if (l.gez) { if (on) { if (q.z > 0) q.z--; else { q.t += q.d * v; if (q.t >= 1 || q.t <= 0) { q.t = q.t >= 1 ? 1 : 0; q.d = -q.d; q.z = 70; } } } } else q.t = on ? Math.min(1, q.t + v) : Math.max(0, q.t - (l.dus ? l.dus / yol : v));
      const b = asK(L, s, i), dx = b[0] - a[0], dy = b[1] - a[1]; if (!dx && !dy) return;
      const tasi = (e, kim, w, h) => { if (e.dead || e.vy < 0 || Math.abs(e.y + h - a[1]) > 1 || e.x >= a[0] + a[2] || e.x + w <= a[0]) return; gitX(L, s, e, dx, kim); gitY(L, s, e, dy, kim, 0); if (kim < 2) e.lv = dx; };
      s.kasa.forEach((c) => tasi(c, 3, T, T)); s.p.forEach((e, k) => tasi(e, k, PW, PH));
    });
    oyuncu(L, s, 0, inp[0]); oyuncu(L, s, 1, inp[1]);
    L.don.forEach((d, g) => { // ince buz ve basamaklar sekiz saniyede yeniden donar
      if (!d || s.buz[g] < L.esik[g]) return; if (s.buz[g] < L.esik[g] + 480) { s.buz[g]++; return; }
      for (let k = 0; k < W * H; k++) if (L.grup[k] === g) { const x = px(k % W), y = px((k - k % W) / W); if (s.p.some((e) => hit(e.x - 4, e.y - 4, PW + 8, PH + 8, x, y, T, T)) || s.kasa.some((c) => hit(c.x, c.y, T, T, x, y, T, T))) return; }
      s.buz[g] = 0;
    });
    for (const c of s.kasa) { c.vy = Math.min(10, c.vy + G); const [r] = gitY(L, s, c, c.vy, 2, 0); c.g = r === 1 ? 1 : 0; if (r) c.vy = 0; }
    s.p.forEach((e, i) => {
      if (e.dead) return;
      L.tas[i].forEach(([x, y], k) => { if (!(s.tas[i] >> k & 1) && hit(e.x, e.y, PW, PH, px(x) + 6, px(y) + 6, 28, 28)) s.tas[i] |= 1 << k; });
      (i ? L.kurna : L.ocak).forEach((q) => { if (hit(e.x, e.y, PW, PH, px(q.x) + 4, px(q.y), 32, T)) s.sab |= 1 << q.ch; });
    });
    if (!s.win) { const ev = s.p.every((e, i) => !e.dead && e.g && hit(e.x + 8, e.y, PW - 16, PH, px(L.cik[i][0]) - 4, px(L.cik[i][1]), T + 8, T)); s.done = ev ? s.done + 1 : 0; if (s.done >= 45) s.win = 1; }
  }
  const api = { T, W, H, PW, PH, DUVAR, KOR, SU, ZIFT, BUZ, RAF, ERI, build, init, clone, step, DON: 480, kapiK, asK, acik, hit };
  root.KozCiySim = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
