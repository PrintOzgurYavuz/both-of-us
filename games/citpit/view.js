// Çıt ile Pıt: çizim, parçacık ve ses tetikleri. Her şey dikiş kutusundan. Yalnızca durumu okur, oyunu değiştirmez.
(function (root) {
  const S = root.CitPitSim, { T, W, H, YB } = S, TAU = Math.PI * 2, INK = '#2b2030', RENK = ['#e8604c', '#2f9c95'], KOYU = ['#a83226', '#17635f'], ACIK = ['#ff9a80', '#74d3c6'];
  const YER = [ // zemin: arka kumaş, k: blok kumaşı, dik: dikiş ipi, kenar: kıvrılmış kenar
    { zemin: ['#efe3cb', '#e3d3b4'], k: ['#c98f6b', '#b97c58'], kenar: '#f6e3c4', dik: '#fff6e4', ck: '#6d4430', sus: '#c9ae86' },
    { zemin: ['#a9c0d6', '#8fabc6'], k: ['#35537f', '#2b466e'], kenar: '#5f82b3', dik: '#f0a545', ck: '#16263f', sus: '#7491b0' },
    { zemin: ['#f0d9cf', '#e4c4b8'], k: ['#a5434d', '#8d3541'], kenar: '#dd8a86', dik: '#ffe9d6', ck: '#4f1a26', sus: '#cf9f94' },
    { zemin: ['#574075', '#432f60'], k: ['#8b5aa8', '#774893'], kenar: '#d9b25c', dik: '#f5dc95', ck: '#2a1740', sus: '#6f5690' },
    { zemin: ['#2f5a5c', '#234749'], k: ['#ece0cb', '#dfd0b6'], kenar: '#fffaf0', dik: '#c0605a', ck: '#6e5f4c', sus: '#46787a' },
  ];
  const CH = ['#fff', '#f2b63c', '#5fc08a', '#e07aa8', '#6fa8f0'];
  const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, lerp = (a, b, t) => a + (b - a) * t;
  function im(c, ch, x, y, r, col) { // kanal simgesi: renk körü oyuncular da eşleştirebilsin
    c.fillStyle = INK; c.beginPath(); c.arc(x, y, r * 1.75, 0, TAU); c.fill(); c.fillStyle = col || CH[ch]; c.beginPath(); const n = [0, 0, 3, 4, 5][ch];
    if (!n) c.arc(x, y, r, 0, TAU); else for (let i = 0; i < n; i++) { const a = (i / n) * TAU - Math.PI / 2 + (n === 4 ? Math.PI / 4 : 0); c.lineTo(x + Math.cos(a) * r * 1.15, y + Math.sin(a) * r * 1.15); } c.closePath(); c.fill();
  }
  const yazi = (c, s, x, y, px, col, kon) => { c.font = `800 ${px}px "Bricolage Grotesque", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; if (kon) { c.lineWidth = px * 0.28; c.lineJoin = 'round'; c.strokeStyle = kon; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); c.textBaseline = 'alphabetic'; };
  function kumas(yer, renk, olc) { // 40x40 dokuma örneği
    const k = document.createElement('canvas'); k.width = k.height = 40 * olc; const c = k.getContext('2d'); c.scale(olc, olc); c.fillStyle = renk[0]; c.fillRect(0, 0, 40, 40); c.fillStyle = renk[1]; c.strokeStyle = renk[1];
    if (yer === 0) for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) { if ((i + j) % 2) c.fillRect(i * 4, j * 4, 4, 3); }
    else if (yer === 1) { c.lineWidth = 2.2; c.globalAlpha = 0.8; for (let i = -40; i < 80; i += 5) { c.beginPath(); c.moveTo(i, 40); c.lineTo(i + 40, 0); c.stroke(); } }
    else if (yer === 2) { c.lineWidth = 4; c.lineCap = 'round'; for (let y = -10; y < 50; y += 10) for (let x = 0; x < 40; x += 20) { c.beginPath(); c.moveTo(x + 2, y); c.lineTo(x + 10, y + 9); c.lineTo(x + 18, y); c.stroke(); } }
    else if (yer === 3) { const g = c.createLinearGradient(0, 0, 40, 0); g.addColorStop(0, renk[0]); g.addColorStop(0.5, renk[1]); g.addColorStop(1, renk[0]); c.fillStyle = g; c.fillRect(0, 0, 40, 40); }
    else for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(i * 10 + (j % 2) * 5 + 2.5, j * 10 + 5, 1.7, 0, TAU); c.fill(); }
    return k;
  }

  class View {
    constructor(L, i, au, o = {}) {
      this.L = L; this.i = i; this.au = au; this.o = o; this.P = YER[L.def.yer]; this.t = 0; this.parts = []; this.err = [{ x: 0, y: 0 }, { x: 0, y: 0 }]; this.an = [0, 1].map((k) => ({ sq: 0, run: 0, yuz: k ? -1 : 1, b: 1, gy: 1 })); this.tep = [null, null]; this.sars = 0; this.yum = {};
      const g = L.grid, gorur = (v) => !o.local && (v === S.SAHTE0 ? o.role === 0 : v === S.SAHTE1 && o.role === 1);
      this.dolu = (x, y) => { if (x < 0 || y < 0 || x >= W || y >= H) return true; const v = g[y * W + x]; return v === S.DUVAR || v === S.SOLA || v === S.SAGA || gorur(v); };
    }
    paint(o) {
      const mk = () => { const k = document.createElement('canvas'); k.width = 1280 * o; k.height = 720 * o; const c = k.getContext('2d'); c.scale(o, o); return [k, c]; }; this.olc = o;
      const [bg, b] = mk(), [fg, f] = mk(); this.bg = bg; this.fg = fg; this.arka(b); this.zemin(f);
    }
    desen(c, renk, yer) { const p = c.createPattern(kumas(yer, renk, this.olc), 'repeat'); p.setTransform(new DOMMatrix().scale(1 / this.olc)); return p; }
    arka(c) {
      const P = this.P, y0 = this.L.def.yer, sd = this.i * 13 + 3; c.fillStyle = this.desen(c, P.zemin, y0); c.fillRect(0, 0, 1280, 720);
      if (y0 === 3) for (let i = 0; i < 9; i++) { const x = i * 160 + rnd(i + sd) * 40, g = c.createLinearGradient(x - 60, 0, x + 60, 0); g.addColorStop(0, 'rgba(20,8,40,0)'); g.addColorStop(0.5, 'rgba(20,8,40,.42)'); g.addColorStop(1, 'rgba(255,220,255,.07)'); c.fillStyle = g; c.fillRect(x - 60, 0, 120, 720); }
      c.strokeStyle = P.sus; c.fillStyle = P.sus; c.lineCap = 'round'; // patron kâğıdı çizgileri ve işlemeler
      c.globalAlpha = 0.55; c.lineWidth = 2.5; c.setLineDash([12, 9]); for (let i = 0; i < 3; i++) { const y = 150 + i * 190 + rnd(i + sd) * 60; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(360, y - 90 + rnd(i + sd * 2) * 150, 820, y + 100 - rnd(i * 5 + sd) * 170, 1280, y - 20); c.stroke(); } c.setLineDash([]);
      for (let i = 0; i < 5; i++) {
        const x = 130 + i * 255 + rnd(i * 3 + sd) * 60, y = 140 + rnd(i * 7 + sd) * 380, r = 34 + rnd(i + sd * 3) * 30, q = Math.floor(rnd(i * 11 + sd) * 4); c.save(); c.translate(x, y); c.rotate((rnd(i + sd) - 0.5) * 1.2); c.lineWidth = 5;
        if (q === 0) { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, r * 0.74, 0, TAU); c.stroke(); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { c.beginPath(); c.arc(a * r * 0.24, b * r * 0.24, r * 0.12, 0, TAU); c.fill(); } }
        else if (q === 1) { for (let k = 0; k < 7; k++) { c.save(); c.rotate((k / 7) * TAU); for (let j = -1; j < 2; j++) { c.lineWidth = 3.5; c.beginPath(); c.moveTo(j * 3, r * 0.3); c.lineTo(j * 7, r * 0.95 - Math.abs(j) * 8); c.stroke(); } c.restore(); } c.beginPath(); c.arc(0, 0, r * 0.2, 0, TAU); c.fill(); }
        else if (q === 2) { for (const d of [-1, 1]) { c.save(); c.rotate(d * 0.32); c.beginPath(); c.moveTo(0, r * 0.2); c.lineTo(d * 3, -r * 1.4); c.lineTo(-d * 7, -r * 0.1); c.fill(); c.beginPath(); c.ellipse(-d * r * 0.1, r * 0.62, r * 0.24, r * 0.36, 0, 0, TAU); c.stroke(); c.restore(); } }
        else { c.lineWidth = 3.5; c.beginPath(); for (let a = 0; a < 26; a += 0.3) c.lineTo(Math.cos(a) * a * r * 0.036, Math.sin(a) * a * r * 0.036); c.stroke(); }
        c.restore();
      }
      c.globalAlpha = 1; const v = c.createRadialGradient(640, 330, 300, 640, 360, 800); v.addColorStop(0, 'rgba(30,15,35,0)'); v.addColorStop(1, 'rgba(30,15,35,.34)'); c.fillStyle = v; c.fillRect(0, 0, 1280, 720);
    }
    zemin(c) {
      const { L, P, dolu } = this, g = L.grid, yer = L.def.yer, sh = document.createElement('canvas'); sh.width = c.canvas.width; sh.height = c.canvas.height; const k = sh.getContext('2d'); k.scale(this.olc, this.olc); k.fillStyle = '#1b0f22';
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (dolu(x, y)) k.fillRect(x * T - 0.5, y * T - 0.5, T + 1, T + 1); c.globalAlpha = 0.26; c.drawImage(sh, 8, 11, 1280, 720); c.globalAlpha = 1;
      const p = this.desen(c, P.k, yer); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (dolu(x, y)) { c.fillStyle = p; c.fillRect(x * T - 0.4, y * T - 0.4, T + 0.8, T + 0.8); const ic = [-1, 0, 1].every((a) => [-1, 0, 1].every((b) => dolu(x + a, y + b))); if (ic) { c.fillStyle = 'rgba(20,8,28,.2)'; c.fillRect(x * T - 0.4, y * T - 0.4, T + 0.8, T + 0.8); } }
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { // kıvrılmış kenar, dikiş, dış çizgi
        if (!dolu(x, y)) continue; const X = x * T, Y = y * T, u = !dolu(x, y - 1), a = !dolu(x, y + 1), s = !dolu(x - 1, y), r = !dolu(x + 1, y);
        c.fillStyle = P.kenar; if (u) c.fillRect(X, Y, T, 9); c.globalAlpha = 0.55; if (a) c.fillRect(X, Y + T - 6, T, 6); if (s) c.fillRect(X, Y, 6, T); if (r) c.fillRect(X + T - 6, Y, 6, T); c.globalAlpha = 1; if (u) { c.fillStyle = 'rgba(30,10,30,.2)'; c.fillRect(X, Y + 9, T, 2.5); }
        c.strokeStyle = P.dik; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); for (const d of [7, 20, 33]) { if (u) { c.moveTo(X + d - 4, Y + 16); c.lineTo(X + d + 3, Y + 16); } if (a && !u) { c.moveTo(X + d - 4, Y + T - 11); c.lineTo(X + d + 3, Y + T - 11); } if (s && (d > 8 || !u)) { c.moveTo(X + 11, Y + d - 4); c.lineTo(X + 11, Y + d + 3); } if (r && (d > 8 || !u)) { c.moveTo(X + T - 11, Y + d - 4); c.lineTo(X + T - 11, Y + d + 3); } } c.stroke();
        c.strokeStyle = P.ck; c.lineWidth = 3; c.beginPath(); if (u) { c.moveTo(X, Y); c.lineTo(X + T, Y); } if (a) { c.moveTo(X, Y + T); c.lineTo(X + T, Y + T); } if (s) { c.moveTo(X, Y); c.lineTo(X, Y + T); } if (r) { c.moveTo(X + T, Y); c.lineTo(X + T, Y + T); } c.stroke();
        if (yer === 4 && a) { c.fillStyle = P.kenar; for (const d of [7, 20, 33]) { c.beginPath(); c.arc(X + d, Y + T, 6.5, 0, Math.PI); c.fill(); c.fillStyle = P.zemin[1]; c.beginPath(); c.arc(X + d, Y + T + 2, 2, 0, TAU); c.fill(); c.fillStyle = P.kenar; } }
      }
      L.grid.forEach((v, n) => {
        const x = n % W, X = x * T, Y = Math.floor(n / W) * T;
        if (v === S.IGNE) for (let i = 0; i < 4; i++) { const q = X + 5 + i * 10, h = 25 + rnd(n * 4 + i) * 9, e = (rnd(n + i * 9) - 0.5) * 6; c.strokeStyle = '#3a3444'; c.lineWidth = 5; c.lineCap = 'butt'; c.beginPath(); c.moveTo(q, Y + T); c.lineTo(q + e, Y + T - h); c.stroke(); c.fillStyle = '#e9eef5'; c.beginPath(); c.moveTo(q - 2.4, Y + T); c.lineTo(q + e, Y + T - h - 5); c.lineTo(q + 2.4, Y + T); c.fill(); c.fillStyle = ['#e8604c', '#f2b63c', '#5fc08a', '#6fa8f0'][(n + i) % 4]; c.beginPath(); c.arc(q, Y + T - 2, 4.6, 0, TAU); c.fill(); }
        else if (v === S.R0 || v === S.R1) { const i = v - S.R0; c.globalAlpha = 0.32; c.fillStyle = RENK[i]; c.fillRect(X, Y + 1, T, T - 2); c.globalAlpha = 1; c.strokeStyle = KOYU[i]; c.lineWidth = 6; c.lineJoin = c.lineCap = 'round'; const z = () => { c.beginPath(); if (i) for (const d of [9, 31]) for (const q of [5, 25]) { c.moveTo(X + q, Y + d); c.lineTo(X + q + 10, Y + d); } else { c.moveTo(X, Y + 30); c.lineTo(X + 10, Y + 10); c.lineTo(X + 20, Y + 30); c.lineTo(X + 30, Y + 10); c.lineTo(X + 40, Y + 30); } c.stroke(); }; z(); c.strokeStyle = ACIK[i]; c.lineWidth = 3; z(); }
        else if ((v === S.SAHTE0 || v === S.SAHTE1) && !dolu(x, Math.floor(n / W))) { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.4; c.setLineDash([6, 7]); c.strokeRect(X + 3, Y + 3, T - 6, T - 6); c.setLineDash([]); c.globalAlpha = 0.75; c.beginPath(); c.moveTo(X + 13, Y + 13); c.lineTo(X + 27, Y + 27); c.moveTo(X + 27, Y + 13); c.lineTo(X + 13, Y + 27); c.stroke(); c.globalAlpha = 1; } // tebeşir: burası boş
      });
    }
    // ---- olaylar ----
    sac(x, y, n, col, o = {}) { for (let i = 0; i < n; i++) { const a = (o.a ?? 0) + (Math.random() - 0.5) * (o.sp ?? TAU), v = (o.v ?? 2) * (0.4 + Math.random()); this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g ?? 0.1, r: (o.r ?? 3) * (0.6 + Math.random() * 0.8), l: 1, d: (o.d ?? 0.03) * (0.7 + Math.random() * 0.6), c: Array.isArray(col) ? col[i % col.length] : col, k: o.k || 0, a: Math.random() * TAU }); } }
    orta(e) { const [w, h] = S.boyu(e); return [e.x + w / 2, e.y + h / 2, w, h]; }
    events(a, b) {
      const { au, L } = this, iplik = (i) => [RENK[i], ACIK[i], '#fff6e4'];
      b.p.forEach((q, i) => {
        const p = a.p[i], [x, y, , h] = this.orta(q), ay = q.gy > 0 ? y + h / 2 : y - h / 2;
        if (q.dead && !p.dead) { this.sac(x, y, 22, iplik(i), { v: 5, k: 1, r: 5 }); au.play('dead'); this.sars = 6; return; } if (q.dead) return;
        if (p.dead) { this.sac(x, y, 12, iplik(i), { v: 2.4, g: 0 }); au.play('spawn'); }
        if (q.g && !p.g) { this.an[i].sq = Math.min(0.42, Math.abs(p.vy) / 25) + (q.dev ? 0.08 : 0); if (p.vy > 3) { this.sac(x, ay, 5, this.P.kenar, { a: -Math.PI / 2 * q.gy, sp: 2.4, v: 1.5, g: 0.06, r: 2.4 }); au.play(q.dev ? 'landS' : 'landF', Math.min(1, p.vy / 9)); if (q.dev && p.vy > 6) this.sars = 5; } if (q.on === 11 - i) au.play('click'); }
        if (q.vy < -5 && !(p.vy < -5)) { this.an[i].sq = -0.3; au.play(q.dev ? 'jumpS' : 'jumpF'); }
        if (q.dev !== p.dev) { au.play(q.dev ? 'boost' : 'throw'); this.sac(x, y, 20, iplik(i), { v: 4, k: 1 }); this.an[i].sq = q.dev ? -0.4 : 0.4; } if (q.gy !== p.gy) { au.play('throw'); this.sac(x, y, 14, ['#f5dc95', '#fff'], { v: 3, g: 0 }); }
      });
      L.bon.forEach(([x, y], k) => { if ((b.bon & ~a.bon) >> k & 1) { this.sac(x * T + 20, y * T + 20, 18, ['#ffd86b', '#fff', '#e07aa8'], { v: 3.4, g: 0.02 }); au.play('star', b.bon.toString(2).replace(/0/g, '').length); } });
      if (b.y.t !== a.y.t) { if (b.y.t >= 0) { au.play('bell'); this.sac(b.y.x + 12, b.y.y + 12, 14, ['#fff', '#cfd8e4'], { v: 3, g: 0 }); } else au.play('throw'); }
      if (b.ac && !a.ac) { au.play('go'); this.sac(L.cik[0] * T + 20, L.cik[1] * T, 26, ['#ffd86b', '#fff'], { v: 4 }); } if (b.bas !== a.bas) au.play(b.bas > a.bas ? 'plateOn' : 'plateOff'); if (b.kol !== a.kol) { au.play('plateOn'); au.play('click'); }
      if (b.kapi.some((o, i) => (o > 0.05 && a.kapi[i] <= 0.05) || (o < 0.95 && a.kapi[i] >= 0.95))) au.play('door'); b.du.forEach((v, i) => { if (v === 26 && a.du[i] < 26) { const [x, y, w] = L.duser[i]; au.play('crack'); this.sac((x + w / 2) * T, y * T, 12, ['#e07aa8', '#fff'], { v: 3, k: 1 }); } });
      b.b.forEach((q, i) => { if (q.g && !a.b[i].g && a.b[i].vy > 3) { au.play('landS'); this.sars = 7; const [w, h] = S.kutu(L, b, 0, i + 2); this.sac(q.x + w / 2, q.y + h, 10, this.P.kenar, { a: -Math.PI / 2, sp: 2.8, v: 2 }); } });
      const k0 = S.bakiyor(L, a), k1 = S.bakiyor(L, b); if (k1 === 1 && !k0) au.play('beep'); if (!k1 && k0) au.play('spawn');
      if (b.win && !a.win) { au.play('win'); b.p.forEach((e) => { const [x, y] = this.orta(e); this.sac(x, y, 34, CH.slice(1).concat(RENK), { v: 6, g: 0.12, d: 0.012, r: 5, k: 1 }); }); }
      au.loop('push', b.b.some((q) => q.d) ? 0.45 : 0);
    }
    correct(once, sonra, w) { const dx = once.p[w].x - sonra.p[w].x, dy = once.p[w].y - sonra.p[w].y; if (dx * dx + dy * dy < 25600 && !sonra.p[w].dead) { this.err[w].x += dx; this.err[w].y += dy; } }
    emote(w, n) { this.tep[w] = { n, t: 0 }; this.au.play('emote', n); }
    git(ad, hedef, h) { return (this.yum[ad] = lerp(this.yum[ad] ?? hedef, hedef, h)); }

    draw(c, a, b, al, dt, info) {
      const k = Math.min(3, dt * 60), { L } = this; this.t += dt; const t = this.t; for (const e of this.err) { const q = Math.pow(0.82, k); e.x *= q; e.y *= q; }
      const Y = b.p.map((v, i) => { const u = a.p[i], uz = Math.abs(u.x - v.x) + Math.abs(u.y - v.y) > 90 || u.dev !== v.dev, e = this.err[i]; return { x: (uz ? v.x : lerp(u.x, v.x, al)) + e.x, y: (uz ? v.y : lerp(u.y, v.y, al)) + e.y }; });
      c.save(); c.drawImage(this.bg, 0, 0, 1280, 720); if (this.sars > 0.3) { c.translate((Math.random() - 0.5) * this.sars, (Math.random() - 0.5) * this.sars); this.sars *= Math.pow(0.85, k); }
      const bk = S.bakiyor(L, b); if (L.def.goz) this.gozC(c, b, bk, t);
      this.makine(c, a, b, al, t); c.drawImage(this.fg, 0, 0, 1280, 720); this.cikis(c, b, t); this.yama(c, b, t); b.b.forEach((q, i) => this.makara(c, lerp(a.b[i].x, q.x, al), lerp(a.b[i].y, q.y, al), ...S.kutu(L, b, 0, i + 2), L.blok[i].n || 1, q, i));
      this.boncuk(c, b, t); if (L.def.ip) this.ipC(c, b, Y, t); if (b.y.t < 0) this.yuksuk(c, lerp(a.y.x, b.y.x, al) + 12, lerp(a.y.y, b.y.y, al) + 12 + (b.y.h ? 0 : Math.sin(t * 2.4) * 3), 1, t);
      const s = b.p[0].on === 11 ? [1, 0] : [0, 1]; for (const i of s) if (!b.p[i].dead) this.kisi(c, Y[i], b.p[i], i, t, k, b);
      if (bk === 2) { const v = c.createRadialGradient(640, 330, 260, 640, 360, 760); v.addColorStop(0, 'rgba(180,20,30,0)'); v.addColorStop(1, 'rgba(180,20,30,.42)'); c.fillStyle = v; c.fillRect(0, 0, 1280, 720); }
      this.parca(c, k); if (b.hak >= 0) for (let i = 0; i < L.def.hak; i++) { const x = 640 + (i - (L.def.hak - 1) / 2) * 46, v = i < b.hak; c.globalAlpha = v ? 1 : 0.35; c.fillStyle = INK; c.beginPath(); c.arc(x, 78, 19, 0, TAU); c.fill(); c.fillStyle = v ? '#ffd86b' : '#8d8292'; c.beginPath(); c.arc(x, 78, 15, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.moveTo(x, 68); c.lineTo(x + 8, 79); c.lineTo(x + 3, 79); c.lineTo(x + 3, 87); c.lineTo(x - 3, 87); c.lineTo(x - 3, 79); c.lineTo(x - 8, 79); c.fill(); c.globalAlpha = 1; }
      [0, 1].forEach((i) => { if (!b.p[i].dead) this.etiket(c, Y[i], b.p[i], i, k, info); }); c.restore();
    }
    gozC(c, s, bk, t) { // duvardaki iki dev düğme göz
      const g = this.git('goz', bk === 2 ? 1 : bk ? 0.35 : 0, 0.25), z = this.L.def.goz, kal = 1 - Math.min(1, (s.f % (z[0] + z[1])) / z[0]);
      for (const d of [0, 1]) { const x = 640 + (d ? 150 : -150), y = 250; c.fillStyle = 'rgba(20,10,30,.35)'; c.beginPath(); c.ellipse(x + 6, y + 9, 96, 82, 0, 0, TAU); c.fill(); c.fillStyle = '#1b1220'; c.beginPath(); c.ellipse(x, y, 96, 82, 0, 0, TAU); c.fill(); c.save(); c.beginPath(); c.ellipse(x, y, 90, 6 + 70 * g, 0, 0, TAU); c.clip(); c.fillStyle = '#fff8ea'; c.fillRect(x - 100, y - 90, 200, 180); const e = s.p[d].dead ? s.p[1 - d] : s.p[d], dx = Math.max(-34, Math.min(34, (e.x - x) / 9)), dy = Math.max(-20, Math.min(26, (e.y - y) / 11)); c.fillStyle = '#c22b34'; c.beginPath(); c.arc(x + dx, y + dy, 38, 0, TAU); c.fill(); c.fillStyle = '#1b1220'; c.beginPath(); c.arc(x + dx, y + dy, 20, 0, TAU); c.fill(); c.restore();
        if (!bk) { c.strokeStyle = '#d9c7a8'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 84, y); c.quadraticCurveTo(x, y + 26, x + 84, y); c.stroke(); for (let i = -3; i < 4; i++) { c.beginPath(); c.moveTo(x + i * 22, y + 2 - Math.abs(i) * 2); c.lineTo(x + i * 24, y + 26 - Math.abs(i) * 3); c.stroke(); } c.strokeStyle = '#ffd86b'; c.lineWidth = 6; c.beginPath(); c.ellipse(x, y, 96, 82, 0, -Math.PI / 2, -Math.PI / 2 + TAU * kal); c.stroke(); } }
    }
    cikis(c, s, t) { // ilik: yüksük gelince açılır
      const [x, y] = this.L.cik, m = x * T + 20, Y = (y + 1) * T, g = this.git('ilik', s.ac ? 1 : 0, 0.1), P = this.P, ters = this.L.def.ters && y === 5; c.save(); if (ters) { c.translate(m * 0.58, y * T + Y * 0.42); c.scale(0.42, -0.42); } /* dar rafta küçük ilik */
      c.fillStyle = 'rgba(20,10,30,.28)'; c.beginPath(); c.roundRect(m - 40, Y - 84, 92, 90, 14); c.fill(); c.fillStyle = '#fff1d2'; c.beginPath(); c.roundRect(m - 46, Y - 92, 92, 92, 14); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.strokeStyle = '#d0564a'; c.lineWidth = 3; c.setLineDash([9, 6]); c.beginPath(); c.roundRect(m - 38, Y - 84, 76, 78, 9); c.stroke(); c.setLineDash([]);
      const w = 5 + g * 23; c.lineWidth = 5; c.lineCap = 'round'; c.strokeStyle = '#c99536'; for (let i = 0; i < 9; i++) for (const d of [-1, 1]) { const q = Y - 72 + i * 8; c.beginPath(); c.moveTo(m + d * (w - 2), q); c.lineTo(m + d * (w + 7), q); c.stroke(); } c.fillStyle = '#1c1024'; c.beginPath(); c.ellipse(m, Y - 40, w, 36, 0, 0, TAU); c.fill(); if (g > 0.1) { const q = c.createRadialGradient(m, Y - 38, 2, m, Y - 38, 34); q.addColorStop(0, `rgba(255,226,140,${0.9 * g})`); q.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = q; c.beginPath(); c.ellipse(m, Y - 40, w, 36, 0, 0, TAU); c.fill(); } c.restore();
      const u = ters ? Y + 62 : Y - 112; if (!s.ac) { c.globalAlpha = 0.95; c.fillStyle = INK; c.beginPath(); c.arc(m, u, 17, 0, TAU); c.fill(); this.yuksuk(c, m, u, 0.75, t); c.globalAlpha = 1; } else [0, 1].forEach((i) => { const e = s.p[i], v = !e.dead && S.hit(e.x, e.y, ...S.boyu(e), x * T - 14, y * T, T + 28, T); c.fillStyle = INK; c.beginPath(); c.arc(m - 13 + i * 26, u, 11, 0, TAU); c.fill(); c.fillStyle = v ? RENK[i] : '#6b6070'; c.beginPath(); if (i) c.roundRect(m + 6, u - 7, 14, 14, 4); else c.arc(m - 13, u, 7.5, 0, TAU); c.fill(); });
    }
    yuksuk(c, x, y, o, t) { c.save(); c.translate(x, y); c.scale(o, o); c.rotate(Math.sin(t * 1.7) * 0.07); const g = c.createLinearGradient(-11, 0, 11, 0); g.addColorStop(0, '#aab4c4'); g.addColorStop(0.35, '#f7fbff'); g.addColorStop(1, '#8995a8'); c.fillStyle = g; c.beginPath(); c.moveTo(-11, 11); c.lineTo(-8, -6); c.quadraticCurveTo(0, -17, 8, -6); c.lineTo(11, 11); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 2.6; c.lineJoin = 'round'; c.stroke(); c.fillStyle = '#e2b34e'; c.beginPath(); c.roundRect(-12.5, 7, 25, 6, 3); c.fill(); c.stroke(); c.fillStyle = 'rgba(60,70,95,.55)'; for (let r = 0; r < 3; r++) for (let i = -1; i < 2; i++) { c.beginPath(); c.arc(i * 4.6 + (r % 2) * 1.5 - 0.7, -7 + r * 4.6, 1.2, 0, TAU); c.fill(); } c.restore(); }
    boncuk(c, s, t) { this.L.bon.forEach(([x, y], k) => { if (s.bon >> k & 1) return; const X = x * T + 20, Y = y * T + 20 + Math.sin(t * 2.2 + k * 2) * 3, r = 12, col = ['#f2a93b', '#d9568b', '#5b8fe8'][k]; c.fillStyle = INK; c.beginPath(); c.arc(X, Y, r + 2.6, 0, TAU); c.fill(); const g = c.createRadialGradient(X - 4, Y - 5, 1, X, Y, r); g.addColorStop(0, '#fff'); g.addColorStop(0.35, col); g.addColorStop(1, col); c.fillStyle = g; c.beginPath(); c.arc(X, Y, r, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.ellipse(X + 1, Y + 1, 3, 4, 0.5, 0, TAU); c.fill(); }); }
    yama(c, s, t) {
      const L = this.L, ciz = (l, col, f) => l.forEach(([x, y], i) => { c.save(); c.translate(x * T + 20, y * T + 20); c.rotate(Math.sin(t * 1.6 + i + x) * 0.09); c.fillStyle = INK; c.beginPath(); c.arc(0, 0, 21, 0, TAU); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(0, 0, 18.5, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2; c.setLineDash([4, 4]); c.beginPath(); c.arc(0, 0, 14.5, 0, TAU); c.stroke(); c.setLineDash([]); c.strokeStyle = c.fillStyle = '#fff'; c.lineWidth = 4.6; c.lineCap = 'round'; f(); c.restore(); }), ok = (d) => { c.beginPath(); c.moveTo(d * 4.5, d * 7); c.lineTo(d * 4.5, -d * 6); c.moveTo(d * 4.5 - 4, -d * 2.5); c.lineTo(d * 4.5, -d * 7); c.lineTo(d * 4.5 + 4, -d * 2.5); c.stroke(); };
      ciz(L.buyut, '#3f9c5a', () => { c.beginPath(); c.moveTo(-7, 0); c.lineTo(7, 0); c.moveTo(0, -7); c.lineTo(0, 7); c.stroke(); }); ciz(L.kucult, '#c2493d', () => { c.beginPath(); c.moveTo(-7, 0); c.lineTo(7, 0); c.stroke(); }); ciz(L.ters, '#7a55c0', () => { c.lineWidth = 3; ok(1); ok(-1); });
      L.duser.forEach(([x, y, w], i) => { const d = s.du[i], g = d < 26 ? 1 : d < 60 ? 1 - (d - 26) / 34 : d > 140 ? (d - 140) / 60 : 0, X = x * T + (d && d < 26 ? (Math.random() - 0.5) * 4 : 0), Y = y * T + (d >= 26 && d < 60 ? (d - 26) * 4 : 0); if (g <= 0) return; c.globalAlpha = g; c.fillStyle = INK; c.beginPath(); c.roundRect(X - 2, Y - 2, w * T + 4, 17, 5); c.fill(); c.fillStyle = '#e07aa8'; c.beginPath(); c.roundRect(X, Y, w * T, 13, 4); c.fill(); c.fillStyle = 'rgba(255,255,255,.75)'; for (let q = 6; q < w * T; q += 13) { c.beginPath(); c.arc(X + q, Y + 6.5, 2.4, 0, TAU); c.fill(); } c.strokeStyle = '#e07aa8'; c.lineWidth = 2; for (let q = 0; q < 5; q++) { c.beginPath(); c.moveTo(X + 6 + q * (w * T - 12) / 4, Y + 13); c.lineTo(X + 4 + q * (w * T - 12) / 4 + Math.sin(t * 3 + q) * 2, Y + 21); c.stroke(); } c.globalAlpha = 1; });
    }
    makine(c, a, s, al, t) {
      const { L } = this, yan = (ch) => s.ch >> ch & 1;
      L.asansor.forEach((l, i) => { // cetvel tahta
        const z = { ...s, as: s.as.map((q, j) => (j === i ? { t: lerp(a.as[i].t, q.t, al) } : q)) }, [x, y, w] = S.asK(L, z, i), m = w / 2; c.strokeStyle = 'rgba(25,12,30,.35)'; c.lineWidth = 3; c.setLineDash([3, 9]); c.beginPath(); c.moveTo(l.x0 * T + m, l.y0 * T + 6); c.lineTo(l.x1 * T + m, l.y1 * T + 6); c.stroke(); c.setLineDash([]); if (l.x0 === l.x1) { c.strokeStyle = '#fff3da'; c.lineWidth = 2.5; for (const q of [x + 8, x + w - 8]) { c.beginPath(); c.moveTo(q, 0); c.lineTo(q, y); c.stroke(); } }
        c.fillStyle = INK; c.beginPath(); c.roundRect(x - 1, y - 1, w + 2, 17, 4); c.fill(); c.fillStyle = '#f3c65a'; c.beginPath(); c.roundRect(x + 1, y + 1, w - 2, 13, 3); c.fill(); c.fillStyle = INK; for (let q = 1; q * 8 < w; q++) c.fillRect(x + q * 8, y + 1, 1.6, q % 5 ? 5 : 9); if (l.ch) im(c, l.ch, x + m, y + 16, 5.6, yan(l.ch) ? '#fff' : CH[l.ch]);
      });
      L.kapi.forEach((d, i) => { // fermuar
        const o = lerp(a.kapi[i], s.kapi[i], al), X = d.x * T, Y = d.y * T, h = d.h * T, v = h * (1 - o); c.fillStyle = 'rgba(25,12,30,.28)'; c.fillRect(X + 6, Y, T - 12, h); c.save(); c.beginPath(); c.rect(X - 10, Y, T + 20, v + 14); c.clip(); c.fillStyle = INK; c.fillRect(X + 1, Y, T - 2, v); c.fillStyle = CH[d.ch[0]]; c.fillRect(X + 4, Y, 10, v - 2); c.fillStyle = CH[d.ch[1] || d.ch[0]]; c.fillRect(X + T - 14, Y, 10, v - 2); c.fillStyle = '#d7dce6'; for (let q = 3; q < v - 4; q += 7) { c.fillRect(X + 13, Y + q, 9, 4); c.fillRect(X + 18, Y + q + 3.5, 9, 4); }
        if (v > 8) { c.fillStyle = INK; c.beginPath(); c.roundRect(X + 9, Y + v - 14, 22, 20, 5); c.fill(); c.fillStyle = '#f0d27a'; c.beginPath(); c.roundRect(X + 11.5, Y + v - 11.5, 17, 15, 4); c.fill(); } c.restore();
        d.ch.forEach((ch, j) => im(c, ch, X + 20, Y + 16 + j * 25, 6.4, yan(ch) ? '#fff' : CH[ch])); if (d.hep) yazi(c, '+', X + 20, Y + 29, 15, '#fff', INK); if (d.ters) { c.strokeStyle = '#ff5a4a'; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(X + 8, Y + 28); c.lineTo(X + 32, Y + 4); c.stroke(); }
      });
      L.dugme.forEach((q, i) => { // çıtçıt
        const n = this.git('dg' + i, s.bas >> i & 1 ? 1 : 0, 0.3), w = (q.w || 1) * T, X = q.x * T, u = 10 - n * 7; c.save(); c.translate(X, q.ust ? q.y * T : (q.y + 1) * T); if (q.ust) c.scale(1, -1); c.fillStyle = INK; c.beginPath(); c.roundRect(1, -5, w - 2, 7, 3); c.fill(); c.beginPath(); c.roundRect(4, -5 - u, w - 8, u + 5, [8, 8, 0, 0]); c.fill(); c.fillStyle = CH[q.ch]; c.beginPath(); c.roundRect(6.5, -2.5 - u, w - 13, u + 1, [6, 6, 0, 0]); c.fill(); c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(10, -1 - u, w - 20, 2); c.restore();
        const y = q.ust ? q.y * T + 34 : (q.y + 1) * T - 34; c.globalAlpha = 1 - n * 0.55; im(c, q.ch, X + w / 2 - ((q.n || 1) > 1 ? 13 : 0), y, 6.4); if ((q.n || 1) > 1) yazi(c, q.n, X + w / 2 + 13, y + 1, 23, '#fff', INK); c.globalAlpha = 1;
      });
      L.kol.forEach((q, i) => { const n = this.git('ko' + i, s.kol >> i & 1 ? 1 : -1, 0.25), X = q.x * T + 20, u = L.def.ters && L.grid[(q.y - 1) * W + q.x] === S.DUVAR && L.grid[(q.y + 1) * W + q.x] !== S.DUVAR; c.save(); c.translate(X, u ? q.y * T : (q.y + 1) * T); if (u) c.scale(1, -1); c.save(); c.translate(0, -7); c.rotate(n * 0.62); c.strokeStyle = INK; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -25); c.stroke(); c.strokeStyle = '#d7dce6'; c.lineWidth = 3.6; c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(0, -29, 10, 0, TAU); c.fill(); c.fillStyle = CH[q.ch]; c.beginPath(); c.arc(0, -29, 7, 0, TAU); c.fill(); c.restore(); c.fillStyle = INK; c.beginPath(); c.roundRect(-17, -12, 34, 13, [8, 8, 2, 2]); c.fill(); im(c, q.ch, 0, -5, 4); c.restore(); });
    }
    makara(c, x, y, w, h, n, q, i) { // iplik makarası
      const col = ['#d9704a', '#4f86c6', '#8a62b8', '#3f9c78'][(i + this.i) % 4]; c.fillStyle = 'rgba(20,10,30,.22)'; c.fillRect(x + 6, y + 8, w, h); c.fillStyle = INK; c.beginPath(); c.roundRect(x, y, w, h, 6); c.fill(); c.save(); c.beginPath(); c.roundRect(x + 5, y + 6, w - 10, h - 12, 3); c.clip(); c.fillStyle = col; c.fillRect(x, y, w, h); c.lineWidth = 2; for (let k = 0; k * 5 < h + 10; k++) { c.strokeStyle = k % 2 ? 'rgba(255,255,255,.28)' : 'rgba(20,5,30,.25)'; c.beginPath(); c.moveTo(x, y + k * 5); c.lineTo(x + w, y + k * 5 - 5); c.stroke(); } const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, 'rgba(20,5,30,.35)'); g.addColorStop(0.3, 'rgba(255,255,255,.16)'); g.addColorStop(1, 'rgba(20,5,30,.4)'); c.fillStyle = g; c.fillRect(x, y, w, h); c.restore();
      const b = h > 50 ? 12 : 7; for (const u of [y + 2, y + h - b - 2]) { c.fillStyle = '#e0b277'; c.beginPath(); c.roundRect(x + 2, u, w - 4, b, 4); c.fill(); c.fillStyle = 'rgba(110,60,25,.35)'; c.fillRect(x + 3, u + b - 3, w - 6, 3); }
      const m = x + w / 2, o = y + h / 2, r = Math.min(17, h * 0.4), it = q.kuv > 0 && q.kuv < n; if (n > 1 || it) { c.fillStyle = INK; c.beginPath(); c.arc(m, o, r + 3, 0, TAU); c.fill(); c.fillStyle = it ? '#ffd86b' : '#fff6e4'; c.beginPath(); c.arc(m, o, r, 0, TAU); c.fill(); yazi(c, it ? q.kuv + '/' + n : n, m, o + 1, it ? r * 1.05 : r * 1.4, INK); }
    }
    ipC(c, s, Y, t) {
      if (s.p[0].dead || s.p[1].dead) return; const o = [0, 1].map((i) => { const [w, h] = S.boyu(s.p[i]); return [Y[i].x + w / 2, Y[i].y + h / 2 + 2]; }), [p, q] = o, d = Math.hypot(q[0] - p[0], q[1] - p[1]), bol = Math.max(0, s.ip - d), sark = Math.sqrt(bol) * 7, X = (p[0] + q[0]) / 2, Z = (p[1] + q[1]) / 2 + sark + (bol < 4 ? Math.sin(t * 40) * 0.8 : 0); c.lineCap = 'round'; const yol = () => { c.beginPath(); c.moveTo(...p); c.quadraticCurveTo(X, Z, ...q); c.stroke(); }; c.strokeStyle = INK; c.lineWidth = 7; yol(); c.strokeStyle = bol < 4 ? '#ffdf80' : '#f7efe0'; c.lineWidth = 3.6; yol(); c.strokeStyle = 'rgba(200,90,70,.8)'; c.lineWidth = 3.6; c.setLineDash([5, 9]); yol(); c.setLineDash([]);
    }
    parca(c, k) { this.parts = this.parts.filter((p) => (p.l -= p.d * k) > 0); if (this.parts.length > 360) this.parts.splice(0, this.parts.length - 360); for (const p of this.parts) { p.x += p.vx * k; p.y += p.vy * k; p.vy += p.g * k; p.vx *= Math.pow(0.98, k); c.globalAlpha = Math.min(1, p.l * 1.6); if (p.k) { c.strokeStyle = p.c; c.lineWidth = 2.6; c.lineCap = 'round'; const a = p.a + p.l * 7; c.beginPath(); c.arc(p.x, p.y, p.r * 1.3, a, a + 2.4); c.stroke(); } else { c.fillStyle = p.c; c.beginPath(); c.arc(p.x, p.y, p.r * (0.4 + p.l * 0.6), 0, TAU); c.fill(); } } c.globalAlpha = 1; }
    kisi(c, Q, e, i, t, k, s) {
      const a = this.an[i], [w, h] = S.boyu(e); a.sq *= Math.pow(0.82, k); a.run += Math.abs(e.vx - (e.lv || 0)) * 0.09 * k; a.yuz = lerp(a.yuz, e.f, 1 - Math.pow(0.7, k)); a.b = lerp(a.b, e.dev ? 2.12 : 1, 1 - Math.pow(0.75, k)); a.gy = lerp(a.gy, e.gy, 1 - Math.pow(0.7, k));
      const st = e.g ? 0 : Math.max(-0.17, Math.min(0.17, -e.vy * 0.015)), kos = e.g && Math.abs(e.vx - (e.lv || 0)) > 0.5, f = a.yuz, bob = kos ? Math.abs(Math.sin(a.run * 2)) * 2.2 : Math.sin(t * 2.4 + i) * 0.6, yuklu = S.ustunde(s, i), ko = KOYU[i];
      c.save(); c.translate(Q.x + w / 2, Q.y + h / 2 + (h / 2) * a.gy); c.scale((1 + a.sq * 0.7 - st * 0.7) * a.b, (1 - a.sq * 0.7 + st) * a.b * (Math.abs(a.gy) < 0.15 ? 0.15 : a.gy)); if (e.sal && !e.g) c.rotate(Math.max(-0.5, Math.min(0.5, e.vx * 0.05)));
      c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = 4.6; for (const d of [-1, 1]) { const q = kos ? Math.sin(a.run * 2 + (d > 0 ? Math.PI : 0)) * 5 : 0; c.beginPath(); c.moveTo(d * 5, -7); c.lineTo(d * 5 + q, e.g ? -2 : 1); c.stroke(); } if (yuklu) { c.lineWidth = 4; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 13, -16); c.lineTo(d * 14, -29); c.stroke(); } }
      c.translate(0, -17.5 - bob); c.rotate(kos ? Math.sin(a.run * 2) * 0.07 : 0);
      const gv = (r) => { c.beginPath(); if (i) c.roundRect(-r, -r, r * 2, r * 2, r * 0.46); else c.arc(0, 0, r, 0, TAU); }; gv(14.4); c.fillStyle = INK; c.fill(); gv(12.4); c.fillStyle = RENK[i]; c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(-4, -10, 11, 5, -0.3, 0, TAU); c.fill(); c.fillStyle = 'rgba(20,5,30,.18)'; c.beginPath(); c.ellipse(0, 13, 14, 5, 0, 0, TAU); c.fill(); c.restore(); gv(9.6); c.strokeStyle = ko; c.lineWidth = 1.7; c.stroke();
      const x = f * 2.4, kir = (t * 0.29 + i * 0.4) % 1 > 0.965; for (const d of [-1, 1]) { const ex = x + d * 4.5; if (kir || e.it || yuklu) { c.strokeStyle = INK; c.lineWidth = 2.2; c.beginPath(); c.moveTo(ex - 2.6, -2.4); c.lineTo(ex + 2.6, e.it ? -2.4 + d * 1.4 : -2.4); c.stroke(); } else { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex, -2.4, 3.7, 4.5, 0, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(ex + f * 1.2, -2 + (e.g ? 0 : Math.max(-1, Math.min(1, e.vy * 0.2))), 2.1, 0, TAU); c.fill(); } }
      c.strokeStyle = INK; c.lineWidth = 1.9; c.beginPath(); if (e.it || yuklu) { c.moveTo(x - 3, 5); c.lineTo(x + 3, 5); } else if (!e.g) c.arc(x, 5, 2, 0, TAU); else c.arc(x, 3.4, 3, 0.3, Math.PI - 0.3); c.stroke();
      c.lineWidth = 3; c.strokeStyle = ko; const u = -e.vx * 1.2; c.beginPath(); if (i) { c.moveTo(0, -13); c.quadraticCurveTo(-9 + u, -21, -8 + u, -14.5); c.moveTo(0, -13); c.quadraticCurveTo(9 + u, -21, 8 + u, -14.5); } else for (const d of [-1, 0, 1]) { c.moveTo(d * 1.5, -13); c.quadraticCurveTo(d * 3, -17, d * 5 + u, -19.5 - (d ? 0 : 2)); } c.stroke(); c.restore();
      if (s.y.t === i) { const r = e.gy > 0 ? 1 : -1; this.yuksuk(c, Q.x + w / 2, (r > 0 ? Q.y - 12 : Q.y + h + 12), 0.9, t); }
    }
    etiket(c, Q, e, i, k, info) {
      const [w, h] = S.boyu(e), x = Q.x + w / 2, y = Q.y - 26, nm = info.names && info.names[i]; if (nm && info.tag > 0) { c.globalAlpha = Math.min(1, info.tag); yazi(c, nm, x, y, 15, '#fffaf0', 'rgba(25,16,30,.85)'); c.globalAlpha = 1; }
      const q = this.tep[i]; if (!q) return; q.t += k / 60; if (q.t > 2.4) { this.tep[i] = null; return; } const s = Math.min(1, q.t * 7) * (q.t > 2.1 ? (2.4 - q.t) / 0.3 : 1); c.save(); c.translate(x, y - 24 + (h > 40 ? 6 : 0)); c.scale(s, s); root.drawEmote(c, q.n, 24); c.restore();
    }
  }
  root.CitPitView = View;
})(window);
