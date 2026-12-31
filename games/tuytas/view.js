// Tüy ile Taş: çizim, parçacıklar ve ses tetikleri. Yalnızca durumu okur, oyunu değiştirmez.
(function (root) {
  const S = root.TuyTasSim, { T, W, H } = S, TAU = Math.PI * 2;
  const SKY = [
    { top: '#8fc9cf', bot: '#fbe6bf', sun: '#fff6dc', sx: 980, sy: 190, h: ['#a5cdbd', '#7fb29d', '#558d79'], soil: '#5b4636', deep: '#3a2d26', grass: '#7da34a', tip: '#a9c763', stone: '#7a614c' },
    { top: '#5fa8c4', bot: '#f7dfa8', sun: '#fff0c2', sx: 300, sy: 150, h: ['#9fc3b0', '#6f9f7f', '#477a5c'], soil: '#66462f', deep: '#402b20', grass: '#8a9e3c', tip: '#bcc65a', stone: '#8a6446' },
    { top: '#3c5a86', bot: '#f3a26d', sun: '#ffd9a0', sx: 760, sy: 330, h: ['#8a7c93', '#5f5d7e', '#3f4566'], soil: '#4a3539', deep: '#2b2026', grass: '#6f8648', tip: '#a3ab5d', stone: '#6b4d4f' },
    { top: '#33474f', bot: '#a9b59b', sun: '#dfe3c8', sx: 420, sy: 210, h: ['#7d928c', '#56706d', '#385252'], soil: '#40413c', deep: '#262925', grass: '#5f8a5a', tip: '#8fb37a', stone: '#5e6057' },
    { top: '#0d1c36', bot: '#3a6076', sun: '#f4efd8', sx: 1010, sy: 150, h: ['#29475f', '#1d3750', '#132a40'], soil: '#2f3344', deep: '#1a1d2b', grass: '#3f7564', tip: '#6ba58a', stone: '#474c62', night: 1 },
  ];
  const CH = ['#fff', '#ef6f4c', '#f2b63c', '#43b3a0', '#9a78d0', '#5b9be0', '#e07aa8'];
  const INK = '#2b2530';
  const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const lerp = (a, b, t) => a + (b - a) * t;

  function blob(c, x, y, r, n, amp, seed, t) {
    c.beginPath();
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * TAU, q = r * (1 + amp * Math.sin(a * 3 + seed + t) + amp * 0.6 * Math.sin(a * 5 - seed));
      c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    c.closePath();
  }
  // Kanal simgeleri: renk körü oyuncular da eşleştirebilsin
  function sign(c, ch, x, y, r, col) {
    c.fillStyle = col; c.beginPath();
    const pts = [0, 0, 3, 4, 5, 6, 8][ch];
    if (!pts) c.arc(x, y, r, 0, TAU);
    else for (let i = 0; i < (ch === 6 ? 8 : pts); i++) {
      const a = (i / (ch === 6 ? 8 : pts)) * TAU - Math.PI / 2 + (ch === 3 ? Math.PI / 4 : 0), q = ch === 6 && i % 2 ? r * 0.45 : r * 1.12;
      c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    c.closePath(); c.fill();
  }

  class View {
    constructor(L, index, audio) {
      this.L = L; this.i = index; this.au = audio; this.p = SKY[L.def.sky || 0];
      this.t = 0; this.parts = []; this.err = [{ x: 0, y: 0 }, { x: 0, y: 0 }]; this.anim = [{ sq: 0, run: 0, face: 1 }, { sq: 0, run: 0, face: 1 }];
      this.emotes = [null, null]; this.shake = 0; this.ring = L.bells.map(() => 0); this.starPop = L.stars.map(() => 0);
      this.quality = 0;
    }
    paint(scale) { // değişmeyen katman bir kez çizilir
      this.scale = scale;
      const mk = () => { const k = document.createElement('canvas'); k.width = 1280 * scale; k.height = 720 * scale; const c = k.getContext('2d'); c.scale(scale, scale); return [k, c]; };
      const [bg, b] = mk(), [fg, f] = mk(); this.bg = bg; this.fg = fg;
      this.paintSky(b); this.paintGround(f);
    }
    paintSky(c) {
      const p = this.p, g = c.createLinearGradient(0, 0, 0, 640);
      g.addColorStop(0, p.top); g.addColorStop(1, p.bot); c.fillStyle = g; c.fillRect(0, 0, 1280, 720);
      if (p.night) for (let i = 0; i < 150; i++) { c.globalAlpha = 0.25 + rnd(i) * 0.7; c.fillStyle = '#fdf6df'; c.beginPath(); c.arc(rnd(i + 9) * 1280, rnd(i + 77) * 430, 0.6 + rnd(i + 5) * 1.3, 0, TAU); c.fill(); }
      c.globalAlpha = 1;
      const halo = c.createRadialGradient(p.sx, p.sy, 20, p.sx, p.sy, 330);
      halo.addColorStop(0, p.sun); halo.addColorStop(0.16, p.sun + '66'); halo.addColorStop(1, p.sun + '00');
      c.fillStyle = halo; c.fillRect(0, 0, 1280, 720);
      c.fillStyle = p.sun; c.beginPath(); c.arc(p.sx, p.sy, p.night ? 40 : 52, 0, TAU); c.fill();
      if (p.night) { c.fillStyle = '#d9d3b6'; for (const [x, y, r] of [[-12, -8, 7], [10, 6, 10], [-4, 18, 5]]) { c.beginPath(); c.arc(p.sx + x, p.sy + y, r, 0, TAU); c.fill(); } }
      const seed = this.i * 13 + 3;
      p.h.forEach((col, k) => {
        const base = 380 + k * 85, amp = 70 - k * 12, y = (x) => base + Math.sin(x / (230 - k * 40) + seed + k * 2) * amp + Math.sin(x / 91 + seed * 2 + k) * amp * 0.28;
        const hg = c.createLinearGradient(0, base - amp, 0, 720); hg.addColorStop(0, col); hg.addColorStop(1, p.bot);
        c.fillStyle = hg; c.beginPath(); c.moveTo(0, 720); for (let x = 0; x <= 1280; x += 8) c.lineTo(x, y(x)); c.lineTo(1280, 720); c.fill();
        c.fillStyle = col;
        for (let i = 0; i < 16 + k * 10; i++) { // uzak ağaçlar
          const x = rnd(i * 3 + k * 51 + seed) * 1280, h = (16 + rnd(i + k * 9 + seed) * 26) * (0.6 + k * 0.45), yy = y(x) + 4;
          if (rnd(i + seed) > 0.45) { c.beginPath(); c.moveTo(x - h * 0.24, yy); c.quadraticCurveTo(x - h * 0.05, yy - h * 0.6, x, yy - h); c.quadraticCurveTo(x + h * 0.05, yy - h * 0.6, x + h * 0.24, yy); c.fill(); }
          else { c.fillRect(x - 1.2, yy - h * 0.5, 2.4, h * 0.5); blob(c, x, yy - h * 0.62, h * 0.3, 14, 0.08, i, 0); c.fill(); }
        }
      });
    }
    paintGround(c) {
      const { L, p } = this, g = L.grid, solid = (x, y) => x < 0 || y < 0 || x >= W || y >= H || g[y * W + x] === S.SOLID;
      const depth = new Uint8Array(W * H).fill(9);
      for (let r = 0; r < 4; r++) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        if (!solid(x, y)) { depth[y * W + x] = 0; continue; }
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i = x + a, j = y + b; if (i >= 0 && j >= 0 && i < W && j < H) depth[y * W + x] = Math.min(depth[y * W + x], depth[j * W + i] + 1); }
      }
      const cellPath = (x, y, o = 0) => {
        const u = solid(x, y - 1), d = solid(x, y + 1), l = solid(x - 1, y), r = solid(x + 1, y), q = 11;
        c.beginPath(); c.roundRect(x * T - (l ? 0.6 : 0) + o, y * T - (u ? 0.6 : 0) + o, T + (r ? 0.6 : 0) + (l ? 0.6 : 0), T + (d ? 0.6 : 0) + (u ? 0.6 : 0), [u || l ? 0 : q, u || r ? 0 : q, d || r ? 0 : q, d || l ? 0 : q]);
      };
      // yumuşak gölge: önce tek parça çizilir, sonra saydam basılır (üst üste binen kareler iz bırakmasın)
      const sh = document.createElement('canvas'); sh.width = c.canvas.width; sh.height = c.canvas.height; const main = c; c = sh.getContext('2d'); c.scale(this.scale, this.scale);
      c.fillStyle = '#14101a'; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (solid(x, y)) { cellPath(x, y); c.fill(); }
      c = main; c.globalAlpha = 0.2; c.drawImage(sh, 6, 7, 1280, 720); c.globalAlpha = 1;
      const busy = new Set([...L.plates, ...L.bells].map((q) => q.y * W + q.x)); [-1, 0, 1].forEach((d) => busy.add(L.exit[1] * W + L.exit[0] + d));
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        if (!solid(x, y)) continue;
        cellPath(x, y); c.fillStyle = p.soil; c.fill();
        c.globalAlpha = Math.min(0.85, Math.max(0, depth[y * W + x] - 1) * 0.2); c.fillStyle = p.deep; c.fill(); c.globalAlpha = 1;
        const n = rnd(x * 7 + y * 31);
        if (n > 0.45) { // toprağın içindeki taşlar
          c.fillStyle = p.stone; c.globalAlpha = 0.55; c.beginPath();
          c.ellipse(x * T + 8 + rnd(n * 99) * 24, y * T + 14 + rnd(n * 55) * 18, 3 + n * 4, 2.4 + n * 2.4, n * 3, 0, TAU); c.fill(); c.globalAlpha = 1;
        }
      }
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { // yan kenar ışığı ve çim
        if (!solid(x, y)) continue;
        if (!solid(x - 1, y)) { c.fillStyle = 'rgba(255,240,210,.12)'; const q = solid(x, y - 1) ? 0 : 8; c.fillRect(x * T, y * T + q, 3, T - q); }
        if (!solid(x + 1, y)) { c.fillStyle = 'rgba(0,0,0,.16)'; const q = solid(x, y - 1) ? 0 : 8; c.fillRect(x * T + T - 4, y * T + q, 4, T - q); }
        if (solid(x, y - 1) || (y > 0 && g[(y - 1) * W + x] === S.WATER)) continue;
        const X = x * T, Y = y * T, l = !solid(x - 1, y), r = !solid(x + 1, y);
        c.fillStyle = p.grass; c.beginPath(); c.moveTo(X - (l ? 4 : 0), Y + 5); c.quadraticCurveTo(X, Y - 3, X + (l ? 8 : 0), Y - 2); c.lineTo(X + T - (r ? 8 : 0), Y - 2); c.quadraticCurveTo(X + T, Y - 3, X + T + (r ? 4 : 0), Y + 5);
        for (let i = 5; i >= 0; i--) { const a = X + (i * T) / 6, d = 8 + rnd(x * 13 + i + y) * 7; c.quadraticCurveTo(a + T / 6, Y + d + 3, a + T / 12, Y + d); c.quadraticCurveTo(a + 2, Y + d - 2, a, Y + 7); }
        c.fill();
        c.strokeStyle = p.tip; c.lineCap = 'round'; c.lineWidth = 2;
        for (let i = 0; i < 6; i++) { const a = X + 3 + i * 6.6, k = rnd(x * 17 + i * 5 + y * 3); c.beginPath(); c.moveTo(a, Y); c.quadraticCurveTo(a, Y - 3 - k * 4, a + (k - 0.5) * 7, Y - 4 - k * 7); c.stroke(); }
        const f = rnd(x * 41 + y * 7);
        if (f > 0.8 && !busy.has((y - 1) * W + x)) { const a = X + 20, h = 12 + f * 6; c.strokeStyle = p.grass; c.beginPath(); c.moveTo(a, Y); c.lineTo(a + 2, Y - h); c.stroke(); c.fillStyle = f > 0.9 ? '#f6e9d2' : '#eda15c'; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(a + 2 + Math.cos(k * 1.256) * 3.4, Y - h + Math.sin(k * 1.256) * 3.4, 2.4, 0, TAU); c.fill(); } c.fillStyle = '#c9732f'; c.beginPath(); c.arc(a + 2, Y - h, 2, 0, TAU); c.fill(); }
      }
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const v = g[y * W + x], X = x * T, Y = y * T;
        if (v === S.THORN) {
          c.lineCap = 'round';
          for (let i = 0; i < 4; i++) {
            const a = X + 5 + i * 10, h = 17 + rnd(x * 9 + i) * 12, d = (rnd(x + i * 7) - 0.5) * 12;
            c.fillStyle = '#4b2438'; c.beginPath(); c.moveTo(a - 6, Y + T + 2); c.quadraticCurveTo(a - 1, Y + T - h * 0.5, a + d, Y + T - h); c.quadraticCurveTo(a + 4, Y + T - h * 0.4, a + 6, Y + T + 2); c.fill();
            c.strokeStyle = '#e4596a'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(a + d, Y + T - h); c.lineTo(a + d * 0.6, Y + T - h + 8); c.stroke();
          }
        } else if (v === S.CLOUD) {
          c.fillStyle = 'rgba(120,130,170,.25)'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(X + 7 + i * 13, Y + 14, 11, 0, TAU); c.fill(); }
          c.fillStyle = '#fffaf0'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(X + 7 + i * 13, Y + 10 - (i % 2) * 0, 10.5, 0, TAU); c.fill(); }
          c.fillRect(X, Y, T, 8);
        }
      }
    }
    // ---- olaylar: ekranda görünen iki durum arasındaki fark ----
    burst(x, y, n, col, o = {}) {
      for (let i = 0; i < n; i++) { const a = (o.a ?? 0) + (Math.random() - 0.5) * (o.sp ?? TAU), v = (o.v ?? 2) * (0.4 + Math.random()); this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g ?? 0.1, r: (o.r ?? 3) * (0.6 + Math.random() * 0.8), l: 1, d: (o.d ?? 0.03) * (0.7 + Math.random() * 0.6), c: Array.isArray(col) ? col[i % col.length] : col, k: o.k }); }
    }
    events(a, b) {
      const { au, L } = this;
      ['tuy', 'tas'].forEach((n, i) => {
        const p = a[n], q = b[n], an = this.anim[i], x = q.x + q.w / 2, y = q.y + q.h;
        if (q.dead && !p.dead) { this.burst(x, y - 15, 22, i ? ['#6b7f8d', '#8fb052'] : ['#fff4e0', '#f7b79b'], { v: 4, r: 4 }); au.play('dead'); this.shake = 6; return; }
        if (q.dead) return;
        if (!q.dead && p.dead) { this.burst(x, y - 15, 14, '#fff3cf', { v: 2.4, g: 0 }); au.play('spawn'); }
        if (q.g && !p.g) { const v = p.vy; an.sq = Math.min(0.45, v / 24); if (v > 3) { this.burst(x, y, i ? 8 : 4, i ? '#b9a58c' : '#efe4d0', { a: -Math.PI / 2, sp: 2.6, v: i ? 2 : 1.3, g: 0.05, r: 3 }); au.play(i ? 'landS' : 'landF', Math.min(1, v / 10)); if (i && v > 9) this.shake = 5; } }
        if (!q.g && p.g && q.vy < -5) { an.sq = -0.3; au.play(i ? 'jumpS' : 'jumpF'); this.burst(x, y, 4, '#efe4d0', { a: -Math.PI / 2, sp: 3, v: 1.2, g: 0.04, r: 2.4 }); }
        if (q.wet !== p.wet && Math.abs(q.vy) + Math.abs(p.vy) > 2.5) { this.burst(x, y - (q.wet ? 6 : 20), 12, ['#d6f0f2', '#9fd4dc'], { a: -Math.PI / 2, sp: 1.8, v: 3.4, g: 0.2, r: 2.6 }); au.play('splash', i ? 1 : 0.6); }
      });
      if (b.tas.thr > a.tas.thr) { au.play('throw'); this.burst(b.tuy.x + 12, b.tuy.y + 30, 10, '#fff4e0', { a: -Math.PI / 2, sp: 0.9, v: 5, g: 0.1 }); this.shake = 3; }
      L.stars.forEach(([x, y], i) => { if ((b.stars & ~a.stars) >> i & 1) { this.starPop[i] = 1; this.burst(x * T + 20, y * T + 20, 16, ['#ffe08a', '#fff6d8', '#f2a53c'], { v: 3.4, g: 0.03, k: 's' }); au.play('star', (b.stars.toString(2).match(/1/g) || []).length); } });
      if (b.press !== a.press) au.play(b.press > a.press ? 'plateOn' : 'plateOff');
      L.bells.forEach((q, i) => { if ((b.bell & ~a.bell) >> q.ch & 1) { this.ring[i] = 1; au.play('bell'); this.burst(q.x * T + 20, q.y * T + 14, 14, CH[q.ch], { v: 3, g: 0.02 }); } });
      if (b.crk !== a.crk) { au.play('crack'); this.shake = 11; L.group.forEach((gr, k) => { if (gr >= 0 && (b.crk & ~a.crk) >> gr & 1) this.burst((k % W) * T + 20, Math.floor(k / W) * T + 20, 9, [this.p.soil, this.p.stone, '#c9b08d'], { v: 4, g: 0.35, r: 6, d: 0.02, k: 'q' }); }); }
      if (b.doors.some((o, i) => (o > 0) !== (a.doors[i] > 0) && o > a.doors[i])) au.play('door');
      if (b.win && !a.win) { au.play('win'); for (let k = 0; k < 5; k++) this.burst(b.tuy.x + 12, b.tuy.y, 14, CH.slice(1), { v: 6, g: 0.12, d: 0.012, r: 4, k: 'q' }); }
      au.loop('push', b.tas.push && Math.abs(b.tas.vx) > 0.4 ? 0.5 : 0);
      au.loop('wind', L.winds.some((w) => S.windOn(b, w)) ? 0.25 : 0);
    }
    correct(before, after, who) { // geri sarma sıçramasını gözle fark edilmeyecek şekilde yumuşat
      const n = who ? 'tas' : 'tuy', dx = before[n].x - after[n].x, dy = before[n].y - after[n].y, e = this.err[who];
      if (dx * dx + dy * dy < 160 * 160 && !after[n].dead) { e.x += dx; e.y += dy; }
    }
    emote(who, n) { this.emotes[who] = { n, t: 0 }; this.au.play('emote', n); }

    draw(c, a, b, alpha, dt, info) {
      const { L, p } = this, k = Math.min(3, dt * 60); this.t += dt;
      const t = this.t, pos = (n, i) => { const u = a[n], v = b[n], far = Math.abs(u.x - v.x) + Math.abs(u.y - v.y) > 90, e = this.err[i]; return { x: (far ? v.x : lerp(u.x, v.x, alpha)) + e.x, y: (far ? v.y : lerp(u.y, v.y, alpha)) + e.y }; };
      for (const e of this.err) { const q = Math.pow(0.82, k); e.x *= q; e.y *= q; }
      c.save();
      c.drawImage(this.bg, 0, 0, 1280, 720);
      if (this.shake > 0.3) { c.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake); this.shake *= Math.pow(0.85, k); }
      this.drawAmbient(c, t);
      this.drawWind(c, b, t);
      this.drawNest(c, b, t);
      this.drawMachines(c, a, b, alpha, t, k);
      const P = [pos('tuy', 0), pos('tas', 1)];
      if (b.ride === 1 && a.ride === 1) { P[0].y = P[1].y - b.tuy.h; P[0].x = P[1].x + lerp(a.tuy.x - a.tas.x, b.tuy.x - b.tas.x, alpha); }
      c.drawImage(this.fg, 0, 0, 1280, 720);
      this.drawCracks(c, b);
      b.crates.forEach((q, i) => this.crate(c, lerp(a.crates[i].x, q.x, alpha), lerp(a.crates[i].y, q.y, alpha)));
      this.drawStars(c, b, t, k);
      if (!b.tas.dead) this.tas(c, P[1], b.tas, b, t, k, info);
      if (!b.tuy.dead) this.tuy(c, P[0], b.tuy, b, t, k, info);
      this.drawWater(c, t);
      this.drawParts(c, k);
      [['tuy', 0], ['tas', 1]].forEach(([n, i]) => { if (!b[n].dead) this.tagAndEmote(c, P[i], b[n], i, k, info); });
      const vg = this.vg || (this.vg = (() => { const g = c.createRadialGradient(640, 340, 380, 640, 360, 820); g.addColorStop(0, 'rgba(15,10,25,0)'); g.addColorStop(1, 'rgba(15,10,25,.34)'); return g; })());
      c.fillStyle = vg; c.fillRect(-20, -20, 1320, 760);
      c.restore();
    }
    drawAmbient(c, t) {
      const n = this.p.night;
      if (n) for (let i = 0; i < 22; i++) { const x = (rnd(i) * 1280 + Math.sin(t * 0.4 + i) * 40), y = 200 + rnd(i + 3) * 420 + Math.sin(t * 0.7 + i * 2) * 22, g = 0.5 + 0.5 * Math.sin(t * 1.7 + i * 1.9); c.globalAlpha = g * 0.8; c.fillStyle = '#f7ea9a'; c.beginPath(); c.arc(x, y, 2.2, 0, TAU); c.fill(); c.globalAlpha = g * 0.16; c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill(); }
      else for (let i = 0; i < 5; i++) { const w = 90 + rnd(i) * 90, x = ((rnd(i + 4) * 1500 + t * (4 + i)) % 1560) - 140, y = 70 + rnd(i + 8) * 170; c.globalAlpha = 0.34; c.fillStyle = '#fffaf0'; c.beginPath(); c.ellipse(x, y, w * 0.5, w * 0.12, 0, 0, TAU); c.ellipse(x - w * 0.12, y - w * 0.09, w * 0.22, w * 0.13, 0, 0, TAU); c.ellipse(x + w * 0.14, y - w * 0.06, w * 0.18, w * 0.1, 0, 0, TAU); c.fill(); }
      c.globalAlpha = 1;
    }
    drawWind(c, s, t) {
      c.lineCap = 'round';
      this.L.winds.forEach((w, wi) => {
        const on = S.windOn(s, w), x = w.x * T, y = w.y * T, ww = w.w * T, h = w.h * T, id = w.ch || w.off;
        const pow = this['w' + wi] = lerp(this['w' + wi] ?? (on ? 1 : 0), on ? 1 : 0, 0.08);
        if (pow > 0.02) for (let i = 0; i < (w.w * w.h) / 2.2; i++) {
          const sp = 0.35 + rnd(i + wi * 50) * 0.35, q = (t * sp + rnd(i * 3 + 1)) % 1, len = 18 + rnd(i) * 26, a = Math.sin(q * Math.PI) * 0.6 * pow;
          c.strokeStyle = `rgba(255,252,240,${a})`; c.lineWidth = 1.5 + rnd(i + 2) * 1.6; c.beginPath();
          if (w.dir === 'u') { const X = x + 6 + rnd(i + 7) * (ww - 12) + Math.sin(q * 9 + i) * 4, Y = y + h * (1 - q); c.moveTo(X, Y); c.quadraticCurveTo(X + 5, Y - len / 2, X, Y - len); }
          else { const d = w.dir === 'l' ? -1 : 1, Y = y + 6 + rnd(i + 7) * (h - 12) + Math.sin(q * 7 + i) * 5, X = d < 0 ? x + ww * (1 - q) : x + ww * q; c.moveTo(X, Y); c.quadraticCurveTo(X + (d * len) / 2, Y + 5, X + d * len, Y); }
          c.stroke();
        }
        if (w.dir === 'u') { // üfleç ağzı
          const Y = y + h, cx = x + ww / 2; c.fillStyle = '#51424a'; c.beginPath(); c.roundRect(x + 3, Y - 9, ww - 6, 11, 5); c.fill();
          c.fillStyle = CH[id] || '#efe6d2'; c.fillRect(x + 8, Y - 6, ww - 16, 3); if (id) { c.fillStyle = '#51424a'; c.beginPath(); c.arc(cx, Y - 5, 10, 0, TAU); c.fill(); sign(c, id, cx, Y - 5, 6, CH[id]); }
        }
      });
    }
    drawNest(c, s, t) {
      const [ex, ey] = this.L.exit, x = ex * T + 20, y = (ey + 1) * T, g = Math.min(1, s.done / 50), near = s.win ? 1 : g;
      this.glow = lerp(this.glow ?? 0.25, 0.25 + near * 0.75, 0.1);
      const r = 90 + this.glow * 90 + Math.sin(t * 2) * 4, h = c.createRadialGradient(x, y - 74, 4, x, y - 74, r);
      h.addColorStop(0, `rgba(255,214,120,${0.35 + this.glow * 0.5})`); h.addColorStop(1, 'rgba(255,200,100,0)'); c.fillStyle = h; c.fillRect(x - r, y - 74 - r, r * 2, r * 2);
      c.strokeStyle = '#4a372c'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + 42, y); c.quadraticCurveTo(x + 46, y - 70, x + 34, y - 102); c.quadraticCurveTo(x + 16, y - 118, x, y - 104); c.stroke();
      c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - 104); c.lineTo(x, y - 92); c.stroke();
      c.save(); c.translate(x, y - 92); c.rotate(Math.sin(t * 1.4) * 0.07);
      c.fillStyle = '#4a372c'; c.beginPath(); c.roundRect(-9, -3, 18, 6, 3); c.fill(); c.beginPath(); c.roundRect(-7, 27, 14, 5, 2); c.fill();
      const lg = c.createRadialGradient(0, 15, 1, 0, 15, 17); lg.addColorStop(0, '#fffbe6'); lg.addColorStop(1, this.glow > 0.6 ? '#ffb43d' : '#d98f3c'); c.fillStyle = lg; c.beginPath(); c.ellipse(0, 15, 13, 13, 0, 0, TAU); c.fill();
      c.strokeStyle = '#8a4f22'; c.lineWidth = 1.3; for (const q of [-7, 0, 7]) { c.beginPath(); c.ellipse(0, 15, Math.abs(q) || 0.1, 13, 0, 0, TAU); c.stroke(); } c.restore();
      c.lineCap = 'round';
      for (let i = 0; i < 26; i++) { const a = i / 25, X = x - 46 + a * 92, d = Math.sin(a * Math.PI) * 9; c.strokeStyle = ['#8a6844', '#a5825a', '#6d4f35'][i % 3]; c.lineWidth = 3; c.beginPath(); c.moveTo(X - 7, y - 13 + d * 0.2 + rnd(i) * 5); c.quadraticCurveTo(X, y - 3 + d * 0.4, X + 8, y - 13 + rnd(i + 5) * 6); c.stroke(); }
      if (s.done > 0 && !s.win) { c.strokeStyle = '#ffd36b'; c.lineWidth = 4; c.beginPath(); c.arc(x, y - 77, 24, -Math.PI / 2, -Math.PI / 2 + TAU * g); c.stroke(); }
    }
    drawMachines(c, a, s, alpha, t, k) {
      const { L } = this;
      L.lifts.forEach((l, i) => {
        c.strokeStyle = 'rgba(40,30,40,.35)'; c.lineWidth = 3; c.setLineDash([3, 9]); c.beginPath(); const m = (l.w * T) / 2; c.moveTo(l.x0 * T + m, l.y0 * T + 6); c.lineTo(l.x1 * T + m, l.y1 * T + 6); c.stroke(); c.setLineDash([]);
        const q = { ...s, lifts: s.lifts.map((z, j) => (j === i ? { ...z, t: lerp(a.lifts[i].t, z.t, alpha) } : z)) }, [x, y, w] = S.liftRect(L, q, i), col = CH[l.ch || 0];
        c.fillStyle = '#6b4a33'; c.beginPath(); c.roundRect(x, y, w, 13, 5); c.fill(); c.fillStyle = '#a77a4e'; c.beginPath(); c.roundRect(x, y, w, 7, 4); c.fill();
        c.fillStyle = 'rgba(60,35,20,.35)'; for (let j = 1; j < l.w * 2; j++) c.fillRect(x + j * 20, y + 1, 1.5, 11);
        if (l.ch) { c.fillStyle = '#4a3527'; c.beginPath(); c.arc(x + w / 2, y + 11, 11, 0, TAU); c.fill(); sign(c, l.ch, x + w / 2, y + 11, 6.4, s.ch >> l.ch & 1 ? col : col + 'aa'); }
      });
      L.doors.forEach((d, i) => {
        const o = lerp(a.doors[i], s.doors[i], alpha), v = d.w <= d.h, X = d.x * T, Y = d.y * T, w = d.w * T * (v ? 1 : 1 - o), h = d.h * T * (v ? 1 - o : 1);
        if (v) { c.fillStyle = 'rgba(30,20,30,.22)'; c.fillRect(X + 8, Y, T - 16, d.h * T); }
        if (o < 0.98) {
          c.save(); c.beginPath(); c.rect(X - 2, Y - 2, w + 4, h + 4); c.clip(); const oy = v ? h - d.h * T : 0, ox = v ? 0 : w - d.w * T;
          c.fillStyle = '#5a3d2b'; c.beginPath(); c.roundRect(X + 4 + ox, Y + oy, d.w * T - 8, d.h * T, 5); c.fill();
          c.fillStyle = '#9c6f47'; if (v) for (let j = 0; j < 3; j++) { c.beginPath(); c.roundRect(X + 7 + j * 9, Y + oy + 2, 7.4, d.h * T - 5, 2); c.fill(); } else for (let j = 0; j < d.w * 2; j++) { c.beginPath(); c.roundRect(X + ox + 5 + j * 19, Y + 6, 16, 28, 2); c.fill(); }
          c.restore();
        }
        const cx = v ? X + 20 : X + ((d.w * T) * (1 - o)) / 2, cy = v ? Y + (d.h * T) * (1 - o) - (d.ch.length > 1 && d.all ? 0 : 0) - 22 : Y + 20;
        if (o < 0.6) d.ch.forEach((ch, j) => { const yy = cy - (d.ch.length - 1) * 11 + j * 22 - (v ? 12 : 0); c.fillStyle = '#3d2a20'; c.beginPath(); c.arc(cx, yy, 11, 0, TAU); c.fill(); sign(c, ch, cx, yy, 6.4, s.ch >> ch & 1 ? '#fff' : CH[ch]); });
      });
      L.plates.forEach((p, i) => {
        const on = s.press >> i & 1, q = this['pl' + i] = lerp(this['pl' + i] ?? 0, on ? 1 : 0, 0.3), X = p.x * T, Y = (p.y + 1) * T, up = 9 - q * 6;
        c.fillStyle = '#463842'; c.beginPath(); c.roundRect(X + 1, Y - 5, 38, 7, 3); c.fill();
        c.fillStyle = p.heavy ? '#76838c' : p.light ? '#fffaf0' : '#f0dcae'; c.beginPath(); c.roundRect(X + 5, Y - 4 - up, 30, up + 2, [5, 5, 0, 0]); c.fill();
        c.fillStyle = CH[p.ch]; c.beginPath(); c.roundRect(X + 5, Y - 4 - up, 30, 4, 3); c.fill();
        const by = Y - 32 + Math.sin(t * 2 + i) * 2; c.globalAlpha = 1 - q * 0.75;
        c.fillStyle = 'rgba(43,37,48,.82)'; c.beginPath(); c.arc(X + 20, by, 11.5, 0, TAU); c.fill(); sign(c, p.ch, X + 20, by, 6.6, CH[p.ch]);
        if (p.light) { c.save(); c.translate(X + 33, by - 10); c.rotate(0.6); c.fillStyle = '#fffaf0'; c.strokeStyle = '#8d7f8a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, 9); c.quadraticCurveTo(-7, 1, 0, -9); c.quadraticCurveTo(7, 1, 0, 9); c.fill(); c.stroke(); c.beginPath(); c.moveTo(0, 12); c.lineTo(0, -5); c.stroke(); c.restore(); } // yalnız Tüy
        if (p.heavy) { c.strokeStyle = '#aebac2'; c.lineWidth = 3; c.beginPath(); c.arc(X + 20, by, 13, 0, TAU); c.stroke(); }
        c.globalAlpha = 1;
      });
      L.bells.forEach((q, i) => {
        const X = q.x * T + 20, Y = (q.y + 1) * T, done = s.bell >> q.ch & 1; this.ring[i] *= Math.pow(0.985, k);
        c.strokeStyle = '#5a4030'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(X - 14, Y); c.lineTo(X - 14, Y - 42); c.quadraticCurveTo(X - 12, Y - 48, X, Y - 47); c.stroke();
        c.save(); c.translate(X, Y - 46); c.rotate(Math.sin(t * 14) * 0.6 * this.ring[i] + Math.sin(t * 1.6 + i) * 0.04);
        c.fillStyle = done ? '#b99a5b' : '#f0c04e'; c.beginPath(); c.moveTo(-5, 3); c.quadraticCurveTo(-7, 18, -12, 23); c.lineTo(12, 23); c.quadraticCurveTo(7, 18, 5, 3); c.fill(); c.fillStyle = '#7b4c22'; c.beginPath(); c.arc(0, 25, 3.6, 0, TAU); c.fill(); sign(c, q.ch, 0, 15, 4.4, CH[q.ch]); c.restore();
      });
    }
    drawCracks(c, s) {
      const { L, p } = this;
      L.group.forEach((g, k) => {
        if (g < 0 || s.crk >> g & 1) return; const X = (k % W) * T, Y = Math.floor(k / W) * T;
        c.fillStyle = '#b09471'; c.fillRect(X, Y, T, T); c.fillStyle = '#c8ad87'; c.fillRect(X, Y, T, 7); c.fillStyle = 'rgba(70,45,30,.25)'; c.fillRect(X, Y + T - 5, T, 5);
        c.strokeStyle = p.deep; c.lineWidth = 2; c.lineJoin = 'round'; c.beginPath(); const r = (n) => rnd(k * 3 + n);
        c.moveTo(X + 8 + r(1) * 10, Y); c.lineTo(X + 16 + r(2) * 8, Y + 13); c.lineTo(X + 8 + r(3) * 8, Y + 25); c.lineTo(X + 18 + r(4) * 8, Y + T); c.moveTo(X + 18 + r(2) * 6, Y + 13); c.lineTo(X + 33, Y + 19 + r(5) * 8); c.stroke();
      });
    }
    crate(c, x, y) {
      c.fillStyle = '#5b3e2a'; c.beginPath(); c.roundRect(x, y, 40, 40, 4); c.fill(); c.fillStyle = '#b98655'; for (let i = 0; i < 3; i++) { c.beginPath(); c.roundRect(x + 3, y + 3 + i * 11.6, 34, 10, 2); c.fill(); }
      c.fillStyle = '#8a5f3b'; c.beginPath(); c.roundRect(x + 2, y + 2, 7, 36, 2); c.roundRect(x + 31, y + 2, 7, 36, 2); c.fill(); c.fillStyle = '#4c3322'; for (const [a, b] of [[5.5, 7], [34.5, 7], [5.5, 33], [34.5, 33]]) { c.beginPath(); c.arc(x + a, y + b, 1.6, 0, TAU); c.fill(); }
    }
    drawStars(c, s, t, k) {
      this.L.stars.forEach(([x, y], i) => {
        if (s.stars >> i & 1) return; const X = x * T + 20, Y = y * T + 20 + Math.sin(t * 2.2 + i * 2) * 3;
        const g = c.createRadialGradient(X, Y, 2, X, Y, 26); g.addColorStop(0, 'rgba(255,226,130,.75)'); g.addColorStop(1, 'rgba(255,226,130,0)'); c.fillStyle = g; c.fillRect(X - 26, Y - 26, 52, 52);
        c.save(); c.translate(X, Y); c.rotate(Math.sin(t * 1.3 + i) * 0.2); c.fillStyle = '#ffd45e'; c.strokeStyle = '#a8651d'; c.lineWidth = 2; c.lineJoin = 'round'; c.beginPath(); for (let j = 0; j < 10; j++) { const a = (j / 10) * TAU - Math.PI / 2, r = j % 2 ? 5.6 : 12; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.stroke(); c.fill(); c.fillStyle = '#fff4c4'; c.beginPath(); c.arc(-2.5, -3, 2.2, 0, TAU); c.fill(); c.restore();
      });
    }
    drawWater(c, t) {
      const { L } = this;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        if (L.grid[y * W + x] !== S.WATER) continue; const X = x * T, Y = y * T, top = L.grid[(y - 1) * W + x] === 0;
        c.fillStyle = this.p.night ? 'rgba(40,110,150,.52)' : 'rgba(46,142,166,.46)';
        if (!top) { c.fillRect(X, Y, T + 0.5, T + 0.5); continue; }
        const w = (a) => Y + 8 + Math.sin(a / 23 + t * 2.1) * 2.4 + Math.sin(a / 11 - t * 1.4) * 1.1;
        c.beginPath(); c.moveTo(X, Y + T + 0.5); for (let a = 0; a <= T; a += 8) c.lineTo(X + a, w(X + a)); c.lineTo(X + T + 0.5, Y + T + 0.5); c.fill();
        c.strokeStyle = 'rgba(232,250,250,.85)'; c.lineWidth = 2.2; c.beginPath(); for (let a = 0; a <= T; a += 8) c[a ? 'lineTo' : 'moveTo'](X + a, w(X + a)); c.stroke();
      }
    }
    drawParts(c, k) {
      this.parts = this.parts.filter((p) => (p.l -= p.d * k) > 0); if (this.parts.length > 400) this.parts.splice(0, this.parts.length - 400);
      for (const p of this.parts) { p.x += p.vx * k; p.y += p.vy * k; p.vy += p.g * k; p.vx *= Math.pow(0.985, k); c.globalAlpha = Math.min(1, p.l * 1.6); c.fillStyle = p.c; if (p.k === 'q') { c.save(); c.translate(p.x, p.y); c.rotate(p.x * 0.05); c.fillRect(-p.r, -p.r * 0.7, p.r * 2, p.r * 1.4); c.restore(); } else { c.beginPath(); c.arc(p.x, p.y, p.r * (0.4 + p.l * 0.6), 0, TAU); c.fill(); } }
      c.globalAlpha = 1;
    }
    pose(e, i, k) { // ezilip uzama, koşu ritmi
      const a = this.anim[i]; a.sq *= Math.pow(0.82, k); a.run += Math.abs(e.vx) * 0.09 * k; a.face = lerp(a.face, e.f, 1 - Math.pow(0.7, k));
      const st = e.g ? 0 : Math.max(-0.16, Math.min(0.16, -e.vy * 0.014)); return { sx: 1 + a.sq * 0.7 - st * 0.7, sy: 1 - a.sq * 0.7 + st, a };
    }
    eyes(c, x, y, gap, r, t, seed, look, sad) {
      const bl = (t * 0.31 + seed) % 1 > 0.965; c.fillStyle = INK; c.strokeStyle = INK; c.lineWidth = 2; c.lineCap = 'round';
      for (const d of [-1, 1]) { if (bl) { c.beginPath(); c.moveTo(x + d * gap - r, y); c.lineTo(x + d * gap + r, y); c.stroke(); } else { c.beginPath(); c.ellipse(x + d * gap, y, r, r * 1.25, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + d * gap + look * 0.6 + 0.8, y - r * 0.45, r * 0.38, 0, TAU); c.fill(); c.fillStyle = INK; } }
    }
    tuy(c, P, e, s, t, k, info) {
      const { sx, sy, a } = this.pose(e, 0, k), run = e.g && Math.abs(e.vx - e.lv) > 0.5 && !s.ride, f = a.face;
      c.save(); c.translate(P.x + e.w / 2, P.y + e.h); if (e.wet) c.rotate(Math.sin(t * 2.4) * 0.07); c.scale(sx, sy); c.rotate(e.g ? 0 : e.vx * 0.03);
      const bob = run ? Math.abs(Math.sin(a.run * 2.2)) * 2.5 : Math.sin(t * 2.6) * 0.8;
      c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = 2.6; for (const d of [-1, 1]) { const q = run ? Math.sin(a.run * 2.2 + (d > 0 ? Math.PI : 0)) * 5 : 0; c.beginPath(); c.moveTo(d * 4, -7); c.lineTo(d * 4 + q, e.g ? -1 : 2); c.stroke(); }
      c.translate(0, -16 - bob);
      // sorguç: süzülürken şemsiye gibi açılır
      a.gl = lerp(a.gl || 0, e.gl ? 1 : 0, 0.25); const n = 5;
      for (let i = 0; i < n; i++) { const q = i / (n - 1) - 0.5, an = -Math.PI / 2 + q * (0.7 + a.gl * 1.9) - f * 0.35 * (1 - a.gl) - e.vx * 0.05 + Math.sin(t * 3 + i) * 0.05, len = 17 + a.gl * 9 - Math.abs(q) * 6, tx = Math.cos(an) * len, ty = -9 + Math.sin(an) * len;
        c.strokeStyle = INK; c.lineWidth = 6.4; c.beginPath(); c.moveTo(0, -8); c.quadraticCurveTo(tx * 0.35, -8 + (ty + 8) * 0.7, tx, ty); c.stroke(); c.strokeStyle = i % 2 ? '#f6a184' : '#fff6e6'; c.lineWidth = 3.4; c.stroke(); }
      blob(c, 0, 0, 14.6, 34, 0.035, 1, t * 2); c.fillStyle = '#fff8ea'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke();
      c.save(); c.clip(); c.fillStyle = '#f3dcc4'; c.beginPath(); c.arc(-f * 4, 12, 13, 0, TAU); c.fill(); c.restore();
      c.strokeStyle = '#e6cdb2'; c.lineWidth = 1.6; for (const [x, y] of [[-7, 7], [0, 9], [7, 7]]) { c.beginPath(); c.arc(x - f * 2, y, 3, 0.3, 2.6); c.stroke(); }
      c.fillStyle = '#f59b86'; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(f * 3.5 + d * 8, 3, 2.7, 1.8, 0, 0, TAU); c.fill(); }
      this.eyes(c, f * 3.5, -1.5, 4.6, 2.2, t, 0.2, f); c.strokeStyle = INK; c.lineWidth = 1.7; c.beginPath(); if (!e.g && !e.wet && !e.gl && e.vy < 0) c.arc(f * 3.5, 4, 1.8, 0, TAU); else c.arc(f * 3.5, 2.4, 2.5, 0.35, Math.PI - 0.35); c.stroke();
      c.restore();
    }
    tas(c, P, e, s, t, k, info) {
      const { sx, sy, a } = this.pose(e, 1, k), run = e.g && Math.abs(e.vx - e.lv) > 0.4, f = a.face, up = e.thr > 0;
      c.save(); c.translate(P.x + e.w / 2, P.y + e.h); c.scale(sx, sy * (up ? 1.1 : 1));
      const bob = run ? Math.abs(Math.sin(a.run * 1.7)) * 1.8 : 0;
      c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = 5.4; for (const d of [-1, 1]) { const q = run ? Math.sin(a.run * 1.7 + (d > 0 ? Math.PI : 0)) * 5 : 0; c.beginPath(); c.moveTo(d * 8, -7); c.lineTo(d * 8 + q, -2.4); c.stroke(); }
      c.translate(0, -bob); c.rotate(e.push ? f * 0.13 : 0);
      const body = () => { c.beginPath(); c.moveTo(-15, -9); c.quadraticCurveTo(-19, -23, -11, -31); c.quadraticCurveTo(-2, -36, 9, -32.5); c.quadraticCurveTo(18, -27, 17, -15); c.quadraticCurveTo(17, -5, 9, -4); c.lineTo(-9, -4); c.quadraticCurveTo(-14, -4.5, -15, -9); c.closePath(); };
      body(); c.fillStyle = '#7890a0'; c.fill(); c.save(); c.clip(); c.fillStyle = '#5f7687'; c.beginPath(); c.ellipse(-f * 5, -2, 22, 13, 0, 0, TAU); c.fill(); c.fillStyle = '#93a9b6'; c.beginPath(); c.ellipse(f * 8, -27, 8, 4, 0.4 * f, 0, TAU); c.fill();
      c.fillStyle = '#7fa648'; c.beginPath(); c.moveTo(-20, -40); c.lineTo(20, -40); c.lineTo(18, -29); for (let i = 5; i >= -5; i--) c.quadraticCurveTo(i * 3.4 + 1.6, -23 - rnd(i + 9) * 5, i * 3.4, -28.5); c.fill(); c.restore();
      body(); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke();
      const sq = (a.sp = lerp(a.sp || 0, s.ride === 1 ? 1 : 0, 0.25)); // filiz: Tüy binince yana yatar
      c.strokeStyle = '#4f7a34'; c.lineWidth = 2.6; const hx = -2 - f * (3 + sq * 14) - e.vx * 0.8, hy = -46 + sq * 14; c.beginPath(); c.moveTo(-2, -33); c.quadraticCurveTo(-2, -40 + sq * 6, hx, hy); c.stroke();
      c.fillStyle = '#a4cc5c'; c.strokeStyle = INK; c.lineWidth = 1.6; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(hx + d * 5, hy - 1.5, 5.6, 3, d * -0.5, 0, TAU); c.fill(); c.stroke(); }
      this.eyes(c, f * 4, -17, 5.6, 2.5, t, 0.6, f); c.strokeStyle = INK; c.lineWidth = 2.4; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(f * 4 + d * 3, -22 + (e.push ? 1.8 : 0)); c.lineTo(f * 4 + d * 8.4, -23 - (e.push ? 1 : 0)); c.stroke(); }
      c.lineWidth = 1.9; c.beginPath(); if (e.push || up) { c.moveTo(f * 4 - 3, -10.5); c.lineTo(f * 4 + 3, -10.5); } else c.arc(f * 4, -12.5, 3, 0.4, Math.PI - 0.4); c.stroke();
      c.restore();
    }
    tagAndEmote(c, P, e, i, k, info) {
      const x = P.x + e.w / 2, y = P.y - (i ? 26 : 24), nm = info.names && info.names[i];
      if (nm && info.tag > 0) { c.globalAlpha = Math.min(1, info.tag); c.font = '700 15px "Bricolage Grotesque", sans-serif'; c.textAlign = 'center'; c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = 'rgba(30,24,36,.8)'; c.strokeText(nm, x, y); c.fillStyle = '#fffaf0'; c.fillText(nm, x, y); c.globalAlpha = 1; }
      const q = this.emotes[i]; if (!q) return; q.t += k / 60; if (q.t > 2.4) { this.emotes[i] = null; return; }
      const s = Math.min(1, q.t * 7) * (q.t > 2.1 ? (2.4 - q.t) / 0.3 : 1) * (1 + Math.sin(q.t * 9) * 0.04);
      c.save(); c.translate(x, y - 24); c.scale(s, s); root.drawEmote(c, q.n, 24); c.restore();
    }
  }
  root.TuyTasView = View;
})(window);
