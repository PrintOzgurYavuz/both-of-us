// Tüy ile Taş: saf ve belirlenimci oyun fiziği (çizim yok, rastgelelik yok, Math.sin yok).
// Oyuncu 0 = Tüy (hafif), oyuncu 1 = Taş (ağır). Girdi bitleri: 1 sol, 2 sağ, 4 zıpla, 8 eylem.
(function (root) {
  const T = 40, W = 32, H = 18;
  const SOLID = 1, WATER = 2, THORN = 3, CLOUD = 4, CRACK = 5;

  function build(def) {
    const L = {
      def, name: def.name, grid: new Uint8Array(W * H), group: new Int16Array(W * H).fill(-1), groups: 0,
      plates: def.plates || [], bells: def.bells || [], doors: def.doors || [], lifts: def.lifts || [],
      winds: def.winds || [], stars: def.stars || [], crates: def.crates || [], exit: def.exit,
      spawn: [def.tuy, def.tas],
    };
    const fill = (list, v) => (list || []).forEach(([x, y, w = 1, h = 1]) => {
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < W && j < H) L.grid[j * W + i] = v;
    });
    fill([[0, 0, W, 1], [0, 0, 1, H], [W - 1, 0, 1, H], [0, 16, W, 2]], SOLID);
    fill(def.solid, SOLID); fill(def.cut, 0);
    (def.water || []).forEach(([x, y, w, h]) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (!L.grid[j * W + i]) L.grid[j * W + i] = WATER; });
    fill(def.thorn, THORN); fill(def.cloud, CLOUD); fill(def.crack, CRACK);
    for (let k = 0; k < W * H; k++) { // bitişik çatlaklar birlikte kırılır
      if (L.grid[k] !== CRACK || L.group[k] >= 0) continue;
      const g = L.groups++, st = [k];
      while (st.length) {
        const c = st.pop();
        if (L.grid[c] !== CRACK || L.group[c] >= 0) continue;
        L.group[c] = g;
        st.push(c - 1, c + 1, c - W, c + W);
      }
    }
    return L;
  }

  const px = (t) => t * T;
  function spawnAt(L, i) {
    const [x, y] = L.spawn[i], w = i ? 32 : 24, h = i ? 34 : 30;
    return { x: px(x) + (T - w) / 2, y: px(y + 1) - h, vx: 0, vy: 0, w, h, g: 0, f: 1, coy: 0, buf: 0, pj: 0, pa: 0, jc: 0, wet: 0, gl: 0, dead: 0, thr: 0, push: 0, lv: 0, cv: 0 };
  }
  function init(L) {
    return {
      f: 0, tuy: spawnAt(L, 0), tas: spawnAt(L, 1), ride: 0, ch: 0, bell: 0, press: 0, crk: 0, stars: 0, done: 0, win: 0, deaths: 0,
      crates: L.crates.map(([x, y]) => ({ x: px(x), y: px(y), vx: 0, vy: 0, w: T, h: T, g: 0 })),
      doors: L.doors.map(() => 0),
      lifts: L.lifts.map(() => ({ t: 0, d: 1, z: 0 })),
    };
  }
  const clone = (s) => ({
    ...s, tuy: { ...s.tuy }, tas: { ...s.tas },
    crates: s.crates.map((c) => ({ ...c })), doors: s.doors.slice(), lifts: s.lifts.map((l) => ({ ...l })),
  });

  const hit = (ax, ay, aw, ah, bx, by, bw, bh) => ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  const cell = (L, x, y) => {
    const i = Math.floor(x / T), j = Math.floor(y / T);
    return i < 0 || j < 0 || i >= W || j >= H ? SOLID : L.grid[j * W + i];
  };
  function doorRect(L, s, i) {
    const d = L.doors[i], o = s.doors[i];
    return d.w > d.h ? [px(d.x), px(d.y), px(d.w) * (1 - o), px(d.h)] : [px(d.x), px(d.y), px(d.w), px(d.h) * (1 - o)];
  }
  function liftRect(L, s, i) {
    const l = L.lifts[i], t = s.lifts[i].t;
    return [px(l.x0) + px(l.x1 - l.x0) * t, px(l.y0) + px(l.y1 - l.y0) * t, px(l.w), 12];
  }

  // who: 'tuy' | 'tas' | 'crate' (düşerken oyuncular da engel) | 'push' (itilirken Taş engel sayılmaz)
  function solids(L, s, self, who, x, y, w, h) {
    const out = [];
    const i0 = Math.floor(x / T), i1 = Math.floor((x + w - 0.001) / T), j0 = Math.floor(y / T), j1 = Math.floor((y + h - 0.001) / T);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const out_ = i < 0 || j < 0 || i >= W || j >= H, v = out_ ? SOLID : L.grid[j * W + i];
      if (v === SOLID || (v === CRACK && !(s.crk & (1 << L.group[j * W + i])))) out.push([px(i), px(j), T, T, -1]);
    }
    for (let i = 0; i < L.doors.length; i++) {
      if (s.doors[i] > 0.97) continue;
      const r = doorRect(L, s, i);
      if (hit(x, y, w, h, r[0], r[1], r[2], r[3])) out.push([r[0], r[1], r[2], r[3], -1]);
    }
    for (let i = 0; i < s.crates.length; i++) {
      const c = s.crates[i];
      if (c !== self && hit(x, y, w, h, c.x, c.y, c.w, c.h)) out.push([c.x, c.y, c.w, c.h, i]);
    }
    if (who === 'crate' || who === 'push') {
      if (!s.tuy.dead && hit(x, y, w, h, s.tuy.x, s.tuy.y, s.tuy.w, s.tuy.h)) out.push([s.tuy.x, s.tuy.y, s.tuy.w, s.tuy.h, -1]);
      if (who === 'crate' && !s.tas.dead && hit(x, y, w, h, s.tas.x, s.tas.y, s.tas.w, s.tas.h)) out.push([s.tas.x, s.tas.y, s.tas.w, s.tas.h, -1]);
    }
    return out;
  }
  const PAY = 0.01; // kayan nokta artığı 'içinde' sayılmasın
  function moveX(L, s, e, dx, who) {
    if (!dx) return false;
    const ox = e.x; let nx = ox + dx, blocked = false;
    for (const r of solids(L, s, e, who, Math.min(ox, nx), e.y, e.w + Math.abs(dx), e.h)) {
      if (e.y + e.h <= r[1] + PAY || e.y >= r[1] + r[3] - PAY || (dx > 0 ? ox + e.w > r[0] + PAY : ox < r[0] + r[2] - PAY)) continue; // yanından geçiyor ya da zaten içinde
      if (!hit(nx, e.y, e.w, e.h, r[0], r[1], r[2], r[3]) && !(dx > 0 ? ox + e.w <= r[0] && nx + e.w > r[0] : ox >= r[0] + r[2] && nx < r[0] + r[2])) continue;
      nx = dx > 0 ? Math.min(nx, r[0] - e.w) : Math.max(nx, r[0] + r[2]);
      blocked = true;
    }
    e.x = nx;
    return blocked;
  }
  // 0: boşta, 1: yere bastı, -1: tavana çarptı. on: 'tas' ya da kasa numarası
  function moveY(L, s, e, dy, who, drop) {
    const oy = e.y; let ny = oy + dy, res = 0, on = null;
    for (const r of solids(L, s, e, who, e.x, Math.min(oy, ny), e.w, e.h + Math.abs(dy))) {
      if (dy > 0 ? oy + e.h > r[1] + PAY : oy < r[1] + r[3] - PAY) continue;
      if (dy > 0) { const y = r[1] - e.h; if (y < ny || (y === ny && !res)) { ny = y; res = 1; on = r[4] >= 0 ? r[4] : null; } }
      else if (r[1] + r[3] > ny) { ny = r[1] + r[3]; res = -1; }
    }
    if (dy > 0) { // yalnızca üstten basılan zeminler
      const land = (x, y, w, ref) => {
        if (e.x < x + w && e.x + e.w > x && oy + e.h <= y + 0.5 && ny + e.h >= y) { ny = y - e.h; res = 1; on = ref; }
      };
      for (let i = 0; i < L.lifts.length; i++) { const r = liftRect(L, s, i); land(r[0], r[1], r[2], null); }
      if (who === 'tuy') {
        if (!drop) {
          const j = Math.floor((ny + e.h) / T);
          for (let i = Math.floor(e.x / T); i <= Math.floor((e.x + e.w - 0.001) / T); i++) if (j < H && L.grid[j * W + i] === CLOUD) land(px(i), px(j), T, null);
        }
        const b = s.tas; if (!b.dead) land(b.x, b.y, b.w, 'tas');
      }
    }
    e.y = ny;
    return { res, on };
  }

  function windOn(s, w) { return w.ch ? !!(s.ch & (1 << w.ch)) : w.off ? !(s.ch & (1 << w.off)) : true; }
  function inWind(L, s, e) {
    let u = 0, h = 0;
    for (const w of L.winds) {
      if (!windOn(s, w) || !hit(e.x, e.y, e.w, e.h, px(w.x), px(w.y), px(w.w), px(w.h))) continue;
      if (w.dir === 'u') u = 1; else h = w.dir === 'l' ? -1 : 1;
    }
    return { u, h };
  }

  function runInput(e, inp, spd, acc, extra) {
    const dir = ((inp >> 1) & 1) - (inp & 1);
    if (dir) e.f = dir;
    const d = dir * spd + extra - e.vx;
    e.vx += Math.max(-acc, Math.min(acc, d));
    const j = (inp >> 2) & 1, a = (inp >> 3) & 1;
    e.buf = j && !e.pj ? 7 : Math.max(0, e.buf - 1);
    const act = a && !e.pa;
    e.pj = j; e.pa = a;
    return { dir, j, act };
  }
  function die(L, s, i) {
    const e = i ? s.tas : s.tuy;
    if (e.dead) return;
    e.dead = 45; e.vx = e.vy = 0; s.deaths++;
    if (!i || s.ride === 1) s.ride = 0;
  }
  function touchThorn(L, e) {
    for (let j = Math.floor(e.y / T); j <= Math.floor((e.y + e.h - 1) / T); j++)
      for (let i = Math.floor(e.x / T); i <= Math.floor((e.x + e.w - 1) / T); i++)
        if (cell(L, px(i) + 1, px(j) + 1) === THORN && hit(e.x, e.y, e.w, e.h, px(i) + 7, px(j) + 14, T - 14, T - 14)) return true;
    return false;
  }

  function step(L, s, inp) {
    s.f++;
    if (s.win) inp = [0, 0];
    const { tuy, tas } = s;

    // Kanallar: basılı plakalar + çalınmış çanlar
    s.press = 0; s.ch = s.bell;
    L.plates.forEach((p, i) => {
      const x = px(p.x) + 6, y = px(p.y + 1) - 10, on = (e) => hit(e.x, e.y, e.w, e.h + 1, x, y, 28, 10);
      if ((!p.light && ((!tas.dead && on(tas)) || s.crates.some(on))) || (!p.heavy && !tuy.dead && on(tuy))) { s.press |= 1 << i; s.ch |= 1 << p.ch; }
    });

    L.doors.forEach((d, i) => {
      const lit = (c) => s.ch & (1 << c), open = d.all ? d.ch.every(lit) : d.ch.some(lit), o = s.doors[i];
      if (open) s.doors[i] = Math.min(1, o + 0.07);
      else if (o > 0) {
        s.doors[i] = Math.max(0, o - (d.v || 0.05));
        const r = doorRect(L, s, i);
        const ic = [tuy, tas, ...s.crates].filter((e) => !e.dead && hit(e.x, e.y, e.w, e.h, r[0], r[1], r[2], r[3])); if (ic.length) s.doors[i] = o;
        if (d.v) for (const e of ic) moveX(L, s, e, e.x + e.w / 2 < px(d.x) + T / 2 ? -4 : 4, e === tuy ? 'tuy' : e === tas ? 'tas' : 'push'); // hızlı kapı eşikte duranı dışarı iter
      }
    });

    tuy.lv = tas.lv = 0;
    const tas0 = { x: tas.x, y: tas.y }, crates0 = s.crates.map((c) => ({ x: c.x, y: c.y }));
    L.lifts.forEach((l, i) => {
      const a = liftRect(L, s, i), st = s.lifts[i], on = !l.ch || !!(s.ch & (1 << l.ch));
      const len = Math.max(Math.abs(px(l.x1 - l.x0)), Math.abs(px(l.y1 - l.y0))), sp = (l.v || 1.8) / len;
      if (l.cycle) {
        if (on) {
          if (st.z > 0) st.z--;
          else { st.t += st.d * sp; if (st.t >= 1 || st.t <= 0) { st.t = st.t >= 1 ? 1 : 0; st.d = -st.d; st.z = 80; } }
        }
      } else st.t = on ? Math.min(1, st.t + sp) : Math.max(0, st.t - (l.dus ? l.dus / len : sp));
      const b = liftRect(L, s, i), dx = b[0] - a[0], dy = b[1] - a[1];
      if (!dx && !dy) return;
      const carry = (e, who) => {
        if (e.dead || e.vy < 0 || Math.abs(e.y + e.h - a[1]) > 1 || e.x >= a[0] + a[2] || e.x + e.w <= a[0]) return;
        moveX(L, s, e, dx, who); moveY(L, s, e, dy, who, false); e.lv = dx;
      };
      carry(tas, 'tas'); s.crates.forEach((c) => carry(c, 'crate'));
      if (!s.ride) carry(tuy, 'tuy');
    });

    // ---- Taş ----
    if (tas.dead) { if (--tas.dead === 0) Object.assign(tas, spawnAt(L, 1)); }
    else {
      const wet = cell(L, tas.x + tas.w / 2, tas.y + tas.h / 2) === WATER;
      if (tas.g || wet) tas.cv = tas.g ? tas.lv : 0; // saldan zıplayınca salın hızı korunur
      const c = runInput(tas, inp[1], wet ? 2.2 : 3, tas.g ? 0.5 : 0.35, tas.g ? 0 : tas.cv);
      if (tas.g) tas.coy = 6; else if (tas.coy) tas.coy--;
      if (tas.thr) tas.thr--;
      if (tas.buf && tas.coy) { tas.vy = wet ? -8.6 : -9.6; tas.buf = tas.coy = 0; tas.jc = 1; tas.g = 0; tas.vx += tas.cv; }
      if (tas.jc && !c.j && tas.vy < -3) { tas.vy *= 0.5; tas.jc = 0; }
      if (tas.vy >= 0) tas.jc = 0;
      if (c.act && s.ride === 1 && tas.g) { tuy.vy = -16.6; tuy.jc = 0; tuy.g = 0; tuy.coy = 0; tuy.buf = 0; s.ride = 0; tas.thr = 14; }
      tas.push = 0;
      if (tas.g && c.dir) {
        const k = s.crates.find((b) => b.g && hit(tas.x + tas.vx, tas.y, tas.w, tas.h, b.x, b.y, b.w, b.h) && !hit(tas.x, tas.y, tas.w, tas.h, b.x, b.y, b.w, b.h));
        if (k && (c.dir > 0) === (k.x > tas.x) && tas.vx * c.dir > 0) {
          tas.vx = Math.max(-1.7, Math.min(1.7, tas.vx));
          const gap = c.dir > 0 ? k.x - (tas.x + tas.w) : k.x + k.w - tas.x;
          const m = tas.vx - gap;
          if (m * c.dir > 0) {
            if (!tuy.dead && hit(k.x + m, k.y, k.w, k.h, tuy.x, tuy.y, tuy.w, tuy.h)) moveX(L, s, tuy, m, 'tuy'); // kasa Tüy'ü önüne katar
            moveX(L, s, k, m, 'push');
          }
          tas.push = 1;
        }
      }
      if (moveX(L, s, tas, tas.vx, 'tas')) tas.vx = 0;
      tas.vy = Math.min(wet ? 3 : 12, tas.vy + (wet ? 0.3 : 0.5));
      const fall = tas.vy, r = moveY(L, s, tas, tas.vy, 'tas');
      tas.g = r.res === 1 ? 1 : 0;
      if (r.res) tas.vy = 0;
      if (tas.g && fall >= 10) {
        const j = Math.floor((tas.y + tas.h + 1) / T);
        for (let i = Math.floor(tas.x / T); i <= Math.floor((tas.x + tas.w - 0.001) / T); i++)
          if (L.grid[j * W + i] === CRACK) { s.crk |= 1 << L.group[j * W + i]; tas.vy = 4; tas.g = 0; }
      }
      tas.wet = wet ? 1 : 0;
      if (touchThorn(L, tas)) die(L, s, 1);
    }

    // ---- Kasalar ----
    for (const c of s.crates) {
      const wet = cell(L, c.x + c.w / 2, c.y + c.h / 2) === WATER;
      c.vy = Math.min(wet ? 2.5 : 10, c.vy + (wet ? 0.2 : 0.5));
      const r = moveY(L, s, c, c.vy, 'crate');
      c.g = r.res === 1 ? 1 : 0;
      if (r.res) c.vy = 0;
    }

    // ---- Tüy ----
    if (tuy.dead) { if (--tuy.dead === 0) { Object.assign(tuy, spawnAt(L, 0)); s.ride = 0; } }
    else {
      if (s.ride) { // taşıyanla birlikte hareket et
        const b = s.ride === 1 ? tas : s.crates[s.ride - 2], o = s.ride === 1 ? tas0 : crates0[s.ride - 2];
        if (b.dead) s.ride = 0;
        else { moveX(L, s, tuy, b.x - o.x, 'tuy'); const dy = b.y - tuy.h - tuy.y; if (dy) moveY(L, s, tuy, dy, 'tuy', true); }
      }
      const wind = inWind(L, s, tuy), sheltered = s.ride === 1;
      if (tuy.g || tuy.wet) tuy.cv = tuy.g ? tuy.lv : 0;
      const c = runInput(tuy, inp[0], 3.6, wind.h && !sheltered ? 0.5 : tuy.g ? 0.7 : 0.45, sheltered ? 0 : wind.h * 4.5 + (tuy.g ? 0 : tuy.cv));
      if (tuy.g) tuy.coy = 6; else if (tuy.coy) tuy.coy--;
      // su yüzeyi
      let depth = 0;
      const cx = tuy.x + tuy.w / 2, feet = tuy.y + tuy.h - 1;
      if (cell(L, cx, feet) === WATER) {
        let j = Math.floor(feet / T);
        while (j > 0 && L.grid[(j - 1) * W + Math.floor(cx / T)] === WATER) j--;
        depth = tuy.y + tuy.h - (px(j) + 8);
      }
      tuy.wet = depth > 0 ? 1 : 0;
      if (depth > 4 && depth < 28) tuy.coy = Math.max(tuy.coy, 2);
      if (tuy.buf && tuy.coy) { tuy.vy = depth > 4 ? -10.6 : -11.8; tuy.buf = tuy.coy = 0; tuy.jc = 1; tuy.g = 0; s.ride = 0; tuy.vx += tuy.cv; }
      if (tuy.jc && !c.j && tuy.vy < -4) { tuy.vy *= 0.5; tuy.jc = 0; }
      if (tuy.vy >= 0) tuy.jc = 0;
      tuy.gl = 0;
      if (wind.u && tuy.vy > -5) tuy.vy = Math.max(-5, tuy.vy - 1.1);
      else if (depth > 0 && tuy.vy > -6) tuy.vy = (tuy.vy + 0.5 - 0.5 * Math.min(depth / 14, 2.2)) * 0.9;
      else {
        tuy.vy = Math.min(9, tuy.vy + 0.5);
        if (c.j && tuy.vy > 0 && !tuy.g) { tuy.vy = Math.min(2, tuy.vy); tuy.gl = 1; }
      }
      if (moveX(L, s, tuy, tuy.vx, 'tuy')) tuy.vx = 0;
      const drop = !!((inp[0] >> 3) & 1);
      const r = moveY(L, s, tuy, tuy.vy, 'tuy', drop);
      tuy.g = r.res === 1 ? 1 : 0;
      if (r.res) { tuy.vy = 0; tuy.gl = 0; }
      s.ride = r.res === 1 && r.on !== null ? (r.on === 'tas' ? 1 : 2 + r.on) : 0;
      if (touchThorn(L, tuy)) die(L, s, 0);
    }

    const both = [tuy, tas].filter((e) => !e.dead);
    L.stars.forEach(([x, y], i) => { if (!(s.stars & (1 << i)) && both.some((e) => hit(e.x, e.y, e.w, e.h, px(x) + 6, px(y) + 6, 28, 28))) s.stars |= 1 << i; });
    L.bells.forEach((b) => { if (both.some((e) => hit(e.x, e.y, e.w, e.h, px(b.x) + 6, px(b.y) + 4, 28, 36))) s.bell |= 1 << b.ch; });

    const ex = px(L.exit[0]) - 28, ey = px(L.exit[1]) - 20, home = (e) => !e.dead && hit(e.x, e.y, e.w, e.h, ex, ey, 96, 60);
    if (!s.win) { s.done = home(tuy) && home(tas) ? s.done + 1 : 0; if (s.done >= 50) s.win = 1; }
  }

  const api = { T, W, H, SOLID, WATER, THORN, CLOUD, CRACK, build, init, clone, step, doorRect, liftRect, windOn, hit };
  root.TuyTasSim = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
