// Çıt ile Pıt: saf ve belirlenimci kurallar (çizim yok, rastgelelik yok, yalnızca + - * / ve Math.sqrt).
// Oyuncu 0 = Çıt, 1 = Pıt. Girdi bitleri: 1 sol, 2 sağ, 4 zıpla, 8 eylem (kol, ipi çek, yüksüğü at).
(function (root) {
  const T = 40, W = 32, H = 18;
  const DUVAR = 1, IGNE = 2, RAF = 3, R0 = 4, R1 = 5, SOLA = 6, SAGA = 7, SAHTE0 = 8, SAHTE1 = 9; // SAHTE0: yalnız Çıt'ın gördüğü sahte zemin
  const HIZ = 3.2, ZIP = -10, G = 0.5, IT = 1.6, YB = 24;
  const px = (t) => t * T, boyu = (e) => (e.dev ? [64, 68] : [28, 32]);

  function build(def) {
    const L = { def, name: def.ad, grid: new Uint8Array(W * H), bas: [def.cit, def.pit], cik: def.cik, yuk: def.yuk };
    for (const k of ['blok', 'dugme', 'kol', 'kapi', 'asansor', 'buyut', 'kucult', 'ters', 'duser', 'bon']) L[k] = def[k] || [];
    const doldur = (l, v) => (l || []).forEach(([x, y, w = 1, h = 1]) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < W && j < H) L.grid[j * W + i] = v; });
    doldur([[0, 0, W, 1], [0, 0, 1, H], [W - 1, 0, 1, H], [0, 16, W, 2]], DUVAR); doldur(def.kat, DUVAR); doldur(def.sil, 0);
    doldur(def.igne, IGNE); doldur(def.raf, RAF); doldur(def.r0, R0); doldur(def.r1, R1); doldur(def.sola, SOLA); doldur(def.saga, SAGA); doldur(def.sahte0, SAHTE0); doldur(def.sahte1, SAHTE1);
    return L;
  }
  const dogur = (L, i) => ({ x: px(L.bas[i][0]) + 6, y: px(L.bas[i][1] + 1) - 32, vx: 0, vy: 0, g: 0, f: 1, coy: 0, buf: 0, pj: 0, pa: 0, jc: 0, dead: 0, lv: 0, cv: 0, it: 0, on: -1, dev: 0, gy: 1, pt: 0, sal: 0, sh: 0 });
  const yuva = (L) => ({ x: px(L.yuk[0]) + 8, y: px(L.yuk[1]) + 8, vx: 0, vy: 0, t: -1, h: 0, n: 0, son: -1 });
  const init = (L) => ({
    f: 0, p: [dogur(L, 0), dogur(L, 1)], b: L.blok.map((q) => ({ x: px(q.x), y: px(q.y), vy: 0, g: 0, d: 0 })), kapi: L.kapi.map((d) => (d.ters ? 1 : 0)), as: L.asansor.map(() => ({ t: 0, d: 1, z: 0 })),
    du: L.duser.map(() => 0), y: yuva(L), kol: 0, ch: 0, bas: 0, bon: 0, ip: L.def.ip || 0, ger: 0, hak: L.def.hak === undefined ? -1 : L.def.hak, ac: 0, done: 0, win: 0, olum: 0,
  });
  const clone = (s) => ({ ...s, p: [{ ...s.p[0] }, { ...s.p[1] }], b: s.b.map((c) => ({ ...c })), kapi: s.kapi.slice(), as: s.as.map((a) => ({ ...a })), du: s.du.slice(), y: { ...s.y } });
  const hit = (ax, ay, aw, ah, bx, by, bw, bh) => ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  function kapiK(L, s, i) { const d = L.kapi[i], o = s.kapi[i], w = d.w || 1, h = d.h || 1; return w > h ? [px(d.x), px(d.y), px(w) * (1 - o), px(h)] : [px(d.x), px(d.y), px(w), px(h) * (1 - o)]; }
  function asK(L, s, i) { const l = L.asansor[i], t = s.as[i].t; return [px(l.x0) + px(l.x1 - l.x0) * t, px(l.y0) + px(l.y1 - l.y0) * t, px(l.w), 12]; }
  const acik = (s, q) => !q.ch || !!(s.ch & (1 << q.ch)), bakiyor = (L, s) => { const z = L.def.goz; if (!z) return 0; const k = s.f % (z[0] + z[1]); return k < z[0] ? 0 : k < z[0] + 14 ? 1 : 2; }; // 1: gözler açılıyor, 2: bakıyor
  const kutu = (L, s, e, kim) => (kim < 2 ? boyu(e) : kim === 9 ? [YB, YB] : [px(L.blok[kim - 2].w || 1), px(L.blok[kim - 2].h || 1)]);

  // kim: 0/1 oyuncu, 2+ blok, 9 yüksük. dönen engel: [x, y, w, h, üstünde durulan: -1 zemin | 0+ blok | 10/11 oyuncu]
  function engel(L, s, kim, x, y, w, h) {
    const out = [], i0 = Math.floor(x / T), i1 = Math.floor((x + w - 0.001) / T), j0 = Math.floor(y / T), j1 = Math.floor((y + h - 0.001) / T);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const v = i < 0 || j < 0 || i >= W || j >= H ? DUVAR : L.grid[j * W + i];
      if (v === DUVAR || v === SOLA || v === SAGA || (v === R0 && kim !== 1) || (v === R1 && kim !== 0)) out.push([px(i), px(j), T, T, -1]);
    }
    for (let i = 0; i < L.kapi.length; i++) { if (s.kapi[i] > 0.97) continue; const r = kapiK(L, s, i); if (hit(x, y, w, h, r[0], r[1], r[2], r[3])) out.push([r[0], r[1], r[2], r[3], -1]); }
    for (let i = 0; i < s.b.length; i++) { if (kim === i + 2) continue; const [bw, bh] = kutu(L, s, 0, i + 2), b = s.b[i]; if (hit(x, y, w, h, b.x, b.y, bw, bh)) out.push([b.x, b.y, bw, bh, i]); }
    if (kim !== 9) for (let i = 0; i < 2; i++) { const e = s.p[i]; if (kim === i || e.dead) continue; const [ew, eh] = boyu(e); if (hit(x, y, w, h, e.x, e.y, ew, eh)) out.push([e.x, e.y, ew, eh, 10 + i]); }
    return out;
  }
  const PAY = 0.01;
  function gitX(L, s, e, dx, kim) {
    if (!dx) return false; const [w, h] = kutu(L, s, e, kim), ox = e.x; let nx = ox + dx, dur = false;
    for (const r of engel(L, s, kim, Math.min(ox, nx), e.y, w + Math.abs(dx), h)) {
      if (e.y + h <= r[1] + PAY || e.y >= r[1] + r[3] - PAY || (dx > 0 ? ox + w > r[0] + PAY : ox < r[0] + r[2] - PAY)) continue;
      nx = dx > 0 ? Math.min(nx, r[0] - w) : Math.max(nx, r[0] + r[2]); dur = true;
    }
    e.x = nx; return dur;
  }
  function gitY(L, s, e, dy, kim) { // dönüş: [1 aşağıda durdu | -1 yukarıda durdu | 0, neyin üstünde]
    const [w, h] = kutu(L, s, e, kim), oy = e.y; let ny = oy + dy, res = 0, on = -1;
    for (const r of engel(L, s, kim, e.x, Math.min(oy, ny), w, h + Math.abs(dy))) {
      if (dy > 0 ? oy + h > r[1] + PAY : oy < r[1] + r[3] - PAY) continue;
      const y = dy > 0 ? r[1] - h : r[1] + r[3]; if (dy > 0 ? y < ny || (y === ny && !res) : y > ny || (y === ny && !res)) { ny = y; res = dy > 0 ? 1 : -1; on = r[4]; }
    }
    if (dy > 0) {
      const kon = (x, y, ww, q) => { if (e.x < x + ww && e.x + w > x && oy + h <= y + 0.5 && ny + h >= y) { ny = y - h; res = 1; on = q; } };
      for (let i = 0; i < L.asansor.length; i++) { const r = asK(L, s, i); kon(r[0], r[1], r[2], -2); }
      L.duser.forEach((q, i) => { if (s.du[i] < 26) kon(px(q[0]), px(q[1]), px(q[2]), -10 - i); });
      const j = Math.floor((ny + h) / T); if (kim < 2 && j < H) for (let i = Math.floor(e.x / T); i <= Math.floor((e.x + w - 0.001) / T); i++) if (L.grid[j * W + i] === RAF) kon(px(i), px(j), T, -1);
    }
    e.y = ny; return [res, on];
  }
  function ol(L, s, i) { const e = s.p[i]; if (e.dead) return; e.dead = 45; e.vx = e.vy = 0; s.olum++; if (s.y.t === i) Object.assign(s.y, yuva(L)); }
  const ustunde = (s, i) => { const o = s.p[1 - i]; return !o.dead && o.g && o.on === 10 + i; };
  const guc = (e) => (e.dev ? 2 : 1);

  function oyuncu(L, s, i, inp) {
    const e = s.p[i], o = s.p[1 - i]; if (e.dead) { if (--e.dead === 0) { const d = dogur(L, i); if (!o.dead && hit(d.x, d.y, 28, 32, o.x, o.y, ...boyu(o))) { e.dead = 1; return; } s.p[i] = d; } return; }
    const j = (inp >> 2) & 1, a = (inp >> 3) & 1, dir = ((inp >> 1) & 1) - (inp & 1); if (dir) e.f = dir; let [w, h] = boyu(e);
    if (e.g) { e.cv = e.lv; e.sh = 0; } else if (e.sh && e.sal) e.sh--;
    if (e.sal && !e.g) { if (dir) e.vx = Math.max(-6.5, Math.min(6.5, e.vx + dir * 0.32)); } // ipte sallanıyor
    else { const d = dir * HIZ + (e.g ? e.bnt || 0 : e.cv) - e.vx, acc = e.g ? 0.7 : 0.5; e.vx += Math.max(-acc, Math.min(acc, d)); }
    e.buf = j && !e.pj ? 7 : Math.max(0, e.buf - 1);
    if (a && !e.pa) { // kol, yoksa yüksüğü at
      let k = -1; L.kol.forEach((q, n) => { if (hit(e.x, e.y, w, h, px(q.x) - 6, px(q.y), T + 12, T)) k = n; });
      if (k >= 0) s.kol ^= 1 << k; else if (s.y.t === i && !L.def.ip) Object.assign(s.y, { t: -1, h: 1, n: 24, son: i, x: e.x + w / 2 - YB / 2, y: e.gy > 0 ? e.y - 10 : e.y + h - 14, vx: e.f * 6, vy: -9.5 * e.gy, gy: e.gy });
    }
    e.pj = j; e.pa = a; if (e.g) e.coy = 6; else if (e.coy) e.coy--;
    const yuklu = ustunde(s, i);
    if (e.buf && e.coy && !yuklu && s.hak !== 0) { e.vy = ZIP; e.buf = e.coy = 0; e.jc = 1; e.g = 0; e.vx += e.cv; if (s.hak > 0) s.hak--; }
    else if (e.buf && e.sal && !e.g && !e.sh && s.hak !== 0) { e.vy = -7.5; e.sh = 45; e.buf = 0; e.jc = 0; if (s.hak > 0) s.hak--; }
    if (e.jc && !j && e.vy < -4) { e.vy *= 0.5; e.jc = 0; } if (e.vy >= 0) e.jc = 0;
    if (gitX(L, s, e, e.vx, i)) e.vx = 0;
    e.vy = Math.min(11, e.vy + G); const [res, on] = gitY(L, s, e, e.vy * e.gy, i), once = e.g; e.g = res === e.gy ? 1 : 0; e.on = e.g ? on : -1; if (res) e.vy = 0; e.bnt = 0;
    if (e.g && on === -1) { const jj = Math.floor((e.gy > 0 ? e.y + h + 1 : e.y - 1) / T), v = L.grid[jj * W + Math.floor((e.x + w / 2) / T)]; e.bnt = v === SOLA ? -2 : v === SAGA ? 2 : 0; }
    for (let y = Math.floor(e.y / T); y <= Math.floor((e.y + h - 1) / T); y++) for (let x = Math.floor(e.x / T); x <= Math.floor((e.x + w - 1) / T); x++) if (y >= 0 && y < H && L.grid[y * W + x] === IGNE && hit(e.x, e.y, w, h, px(x) + 7, px(y) + 10, T - 14, T - 20)) return ol(L, s, i);
    let pt = 0; const deg = (l) => l.some(([x, y]) => hit(e.x, e.y, w, h, px(x) + 8, px(y) + 8, 24, 24)); // yamalar: dokununca bir kez çalışır
    if (deg(L.ters)) { pt = 1; if (!(e.pt & 1)) { e.gy = -e.gy; e.vy = 0; e.g = 0; e.coy = 0; } }
    if (deg(L.buyut) && !e.dev) { const x = e.x - 18, y = e.gy > 0 ? e.y - 36 : e.y; for (const k of [0, -18, 18]) if (!e.dev && !engel(L, s, i, x + k, y, 64, 68).length) { e.dev = 1; e.x = x + k; e.y = y; } }
    if (deg(L.kucult) && e.dev) { e.dev = 0; e.x += 18; if (e.gy > 0) e.y += 36; }
    e.pt = pt;
  }

  function ipCek(L, s, inp) { // iki düğme aynı ipe dikili
    const [a, b] = s.p; if (a.dead || b.dead) { s.ip = L.def.ip; a.sal = b.sal = s.ger = 0; return; }
    const cek = (e, k) => (inp[k] >> 3) & 1 && e.g; s.ip = cek(a, 0) || cek(b, 1) ? Math.max(38, s.ip - 1.7) : Math.min(L.def.ip, s.ip + 1.7);
    a.sal = b.sal = s.ger = 0;
    for (let tur = 0; tur < 3; tur++) {
      const [aw, ah] = boyu(a), [bw, bh] = boyu(b), dx = b.x + bw / 2 - a.x - aw / 2, dy = b.y + bh / 2 - a.y - ah / 2, d = Math.sqrt(dx * dx + dy * dy), f = d - s.ip; if (f < 0.01) return; s.ger = 1;
      const nx = dx / d, ny = dy / d, pa = a.g && !b.g ? 0 : b.g && !a.g ? 1 : 0.5; let ta = tur ? 1 - pa : pa, tb = 1 - ta; if (pa === 0.5) ta = tb = 0.5;
      for (const [e, k, t, sg] of [[a, 0, ta, 1], [b, 1, tb, -1]]) {
        if (!t) continue; gitX(L, s, e, nx * f * t * sg, k); const ykr = ny * f * t * sg; if (ykr && !(e.g && ykr * e.gy > 0)) { const [r] = gitY(L, s, e, ykr, k); if (r === e.gy) e.g = 1; }
        const v = e.vx * nx * sg + e.vy * e.gy * ny * sg; if (v < 0 && !(e.g && !s.p[1 - k].g)) { e.vx -= v * nx * sg; if (!e.g) e.vy -= v * ny * sg * e.gy; } if (!e.g) e.sal = 1;
      }
    }
  }

  function step(L, s, ham) {
    s.f++; let inp = s.win ? [0, 0] : ham; const km = L.def.kumanda;
    if (km === 'bol') { const z = (inp[0] & 3) | (inp[1] & 4) | ((inp[0] | inp[1]) & 8); inp = [z, z]; } // biri yürütür, öteki zıplatır
    else if (km === 'ayna') { const y = inp[0] & 3, z = (inp[1] & 4) | ((inp[0] | inp[1]) & 8); inp = [y | z, ((y & 1) << 1) | (y >> 1) | z]; }
    else if (km === 'takas') inp = [inp[1], inp[0]];
    s.bas = 0; s.ch = 0; L.kol.forEach((q, k) => { if (s.kol >> k & 1) s.ch |= 1 << q.ch; });
    L.dugme.forEach((q, k) => { // ağırlık: üstündekiler ve onların taşıdıkları
      const x = px(q.x) + 4, y = q.ust ? px(q.y) : px(q.y + 1) - 8, ww = px(q.w || 1) - 8; let n = 0;
      s.p.forEach((e, i) => { const [w, h] = boyu(e); if (!e.dead && e.g && hit(e.x, e.y - 1, w, h + 2, x, y, ww, 8)) n += guc(e) + (ustunde(s, i) ? guc(s.p[1 - i]) : 0); });
      s.b.forEach((b, i) => { const [w, h] = kutu(L, s, 0, i + 2); if (hit(b.x, b.y, w, h + 1, x, y, ww, 8)) n += (L.blok[i].n || 1) + s.p.reduce((z, e) => z + (!e.dead && e.g && e.on === i ? guc(e) : 0), 0); });
      if (n >= (q.n || 1)) { s.bas |= 1 << k; s.ch |= 1 << q.ch; }
    });
    const canli = (r) => s.p.some((e) => !e.dead && hit(e.x, e.y, ...boyu(e), ...r)) || s.b.some((b, i) => hit(b.x, b.y, ...kutu(L, s, 0, i + 2), ...r));
    L.kapi.forEach((d, i) => {
      const yan = (c) => !!(s.ch & (1 << c)); let ac = d.hep ? d.ch.every(yan) : d.ch.some(yan); if (d.ters) ac = !ac; const o = s.kapi[i];
      if (ac) s.kapi[i] = Math.min(1, o + 0.07); else if (o > 0) { s.kapi[i] = Math.max(0, o - (d.yavas || 0.05)); if (canli([px(d.x), px(d.y), px(d.w || 1), px(d.h || 1)])) s.kapi[i] = o; }
    });
    s.p[0].lv = s.p[1].lv = 0;
    const yukselt = (e, k, dy) => { if (dy < 0 && ustunde(s, k)) gitY(L, s, s.p[1 - k], dy, 1 - k); gitY(L, s, e, dy, k); };
    L.asansor.forEach((l, i) => {
      const a = asK(L, s, i), q = s.as[i], on = acik(s, l), yol = Math.max(Math.abs(px(l.x1 - l.x0)), Math.abs(px(l.y1 - l.y0))), v = (l.v || 1.8) / yol;
      if (l.gez) { if (on) { if (q.z > 0) q.z--; else { q.t += q.d * v; if (q.t >= 1 || q.t <= 0) { q.t = q.t >= 1 ? 1 : 0; q.d = -q.d; q.z = 70; } } } } else q.t = on ? Math.min(1, q.t + v) : Math.max(0, q.t - (l.dus ? l.dus / yol : v));
      const b = asK(L, s, i), dx = b[0] - a[0], dy = b[1] - a[1]; if (!dx && !dy) return;
      const uz = (e, w, h) => !e.dead && !(e.vy < 0) && Math.abs(e.y + h - a[1]) <= 1 && e.x < a[0] + a[2] && e.x + w > a[0];
      s.b.forEach((c, k) => { const [w, h] = kutu(L, s, 0, k + 2); if (uz(c, w, h)) { s.p.forEach((e, n) => { if (!e.dead && e.g && e.on === k) { yukselt(e, n, dy); gitX(L, s, e, dx, n); } }); gitX(L, s, c, dx, k + 2); gitY(L, s, c, dy, k + 2); } });
      s.p.forEach((e, k) => { if (e.gy > 0 && uz(e, ...boyu(e))) { gitX(L, s, e, dx, k); yukselt(e, k, dy); e.lv = dx; if (ustunde(s, k)) { gitX(L, s, s.p[1 - k], dx, 1 - k); } } });
    });
    // bloklar: aynı yöne itenlerin gücü toplanır (arkadan yaslanan da sayılır)
    s.p.forEach((e) => { e.it = 0; }); s.b.forEach((b, i) => {
      const [bw, bh] = kutu(L, s, 0, i + 2), yan = (e, x, y, w, h, d) => { const [ew, eh] = boyu(e); return !e.dead && e.g && hit(e.x + d * 2.5, e.y + 2, ew, eh - 4, x, y, w, h) && (d > 0 ? e.x < x : e.x > x); }; b.d = 0; if (!b.g) return; let net = 0; const kat = [];
      for (const d of [1, -1]) s.p.forEach((e, k) => { if ((((inp[k] >> 1) & 1) - (inp[k] & 1)) !== d) return; const o = s.p[1 - k]; if (yan(e, b.x, b.y, bw, bh, d) || (yan(e, o.x, o.y, ...boyu(o), d) && yan(o, b.x, b.y, bw, bh, d) && (((inp[1 - k] >> 1) & 1) - (inp[1 - k] & 1)) === d)) { net += d * guc(e); kat.push(e); } });
      kat.forEach((e) => { e.it = 1; }); b.kuv = Math.abs(net); const n = L.blok[i].n || 1; if (Math.abs(net) < n) return; const x0 = b.x, x1 = x0 + (net > 0 ? IT : -IT), kr = px(Math.round(x1 / T)); gitX(L, s, b, (Math.abs(kr - x1) < 0.81 ? kr : x1) - x0, i + 2); /* kareye oturt: tam boyundaki deliğe düşsün */ const g = b.x - x0; b.d = g; if (!g) return;
      const tasi = (y, ref) => { s.p.forEach((e, k) => { if (!e.dead && e.g && e.on === ref) { gitX(L, s, e, g, k); if (ustunde(s, k)) gitX(L, s, s.p[1 - k], g, 1 - k); } }); s.b.forEach((c, k) => { if (k !== i && Math.abs(c.y + kutu(L, s, 0, k + 2)[1] - y) < 1 && c.x < b.x + bw && c.x + kutu(L, s, 0, k + 2)[0] > b.x) { gitX(L, s, c, g, k + 2); tasi(c.y, k); } }); }; tasi(b.y, i);
    });
    const sira = ustunde(s, 1) ? [1, 0] : [0, 1], alt = sira[0], us = sira[1], bindi = ustunde(s, alt), ax = s.p[alt].x, ay = s.p[alt].y;
    oyuncu(L, s, alt, inp[alt]);
    if (bindi && !s.p[alt].dead) { gitX(L, s, s.p[us], s.p[alt].x - ax, us); const dy = s.p[alt].y - ay; if (dy) gitY(L, s, s.p[us], dy, us); } // sırttaki birlikte gider
    oyuncu(L, s, us, inp[us]); if (L.def.ip) ipCek(L, s, inp);
    s.b.forEach((b, i) => { b.vy = Math.min(10, b.vy + G); const [r] = gitY(L, s, b, b.vy, i + 2); b.g = r === 1 ? 1 : 0; if (r) b.vy = 0; });
    L.duser.forEach((q, i) => { const us_ = s.p.some((e) => !e.dead && e.g && e.on === -10 - i); if (s.du[i] || us_) { if (++s.du[i] > 170) s.du[i] = canli([px(q[0]), px(q[1]), px(q[2]), 12]) ? 170 : 0; } });
    const bk = bakiyor(L, s); if (bk === 2) s.p.forEach((e, i) => { if (!e.dead && (inp[i] & 7 || !e.g || Math.abs(e.vx) > 0.9)) ol(L, s, i); });
    // yüksük
    const y = s.y; if (y.n) y.n--;
    if (y.t < 0) {
      if (y.h) { y.vy += G * (y.gy || 1); if (gitX(L, s, y, y.vx, 9)) y.vx *= -0.4; const [r] = gitY(L, s, y, y.vy, 9); if (r) { y.vy *= Math.abs(y.vy) > 3 ? -0.35 : 0; y.vx *= 0.6; } const v = L.grid[Math.floor((y.y + 12) / T) * W + Math.floor((y.x + 12) / T)]; if (v === IGNE) Object.assign(y, yuva(L)); }
      s.p.forEach((e, i) => { if (y.t < 0 && !e.dead && !(y.n && y.son === i) && hit(e.x, e.y, ...boyu(e), y.x, y.y, YB, YB)) { y.t = i; y.h = 0; } });
    } else { const e = s.p[y.t], [w, h] = boyu(e); y.x = e.x + w / 2 - YB / 2; y.y = e.gy > 0 ? e.y - 18 : e.y + h - 6; }
    s.p.forEach((e) => { if (!e.dead) L.bon.forEach(([x, z], k) => { if (!(s.bon >> k & 1) && hit(e.x, e.y, ...boyu(e), px(x) + 8, px(z) + 8, 24, 24)) s.bon |= 1 << k; }); });
    const [cx, cy] = L.cik, kapida = (e) => !e.dead && hit(e.x, e.y, ...boyu(e), px(cx) - 14, px(cy), T + 28, T); if (y.t >= 0 && kapida(s.p[y.t])) s.ac = 1;
    if (!s.win) { s.done = s.ac && kapida(s.p[0]) && kapida(s.p[1]) ? s.done + 1 : 0; if (s.done >= 40) s.win = 1; }
  }
  const api = { T, W, H, YB, DUVAR, IGNE, RAF, R0, R1, SOLA, SAGA, SAHTE0, SAHTE1, build, init, clone, step, kapiK, asK, acik, bakiyor, boyu, kutu, ustunde, hit };
  root.CitPitSim = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
