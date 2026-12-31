// Köz ile Çiy: çizim, ışık, parçacık ve ses tetikleri. Yalnızca durumu okur, oyunu değiştirmez.
(function (root) {
  const S = root.KozCiySim, { T, W, H, PW, PH } = S, TAU = Math.PI * 2, INK = '#241c26';
  // taş: blok yüzü, derz: aralar, ust: mermer kenar, cini: süs şeridi, isik: karanlığın koyuluğu
  const YER = [
    { duvar: ['#5a3a34', '#33211f'], tugla: '#6d463c', kemer: '#241615', tas: ['#8a5a49', '#7c4f41', '#93624f'], derz: '#4a2e28', ust: '#d9a77c', cini: ['#c4552f', '#f0b65a'], isik: 0.5, gece: '#140a10', ton: '#ff9a4a' },
    { duvar: ['#c69a62', '#8a6240'], tugla: '#d3aa74', kemer: '#5e4331', tas: ['#d9c3a0', '#cfb791', '#e2cfae'], derz: '#a08561', ust: '#fbf0d8', cini: ['#1f8f8c', '#f4e6c4'], isik: 0.26, gece: '#2c1a16', ton: '#ffd79a' },
    { duvar: ['#7fa3b8', '#4a6b86'], tugla: '#8fb2c5', kemer: '#2f4a62', tas: ['#c9dbe4', '#bdd1dc', '#d6e5ec'], derz: '#8aa6b8', ust: '#f7fcff', cini: ['#2f6db0', '#e8f4fa'], isik: 0.28, gece: '#0f1d33', ton: '#cfe9ff' },
    { duvar: ['#b98a80', '#7d5555'], tugla: '#c79a8e', kemer: '#4d3238', tas: ['#ead9d0', '#dfcbc1', '#f2e4dc'], derz: '#b3978d', ust: '#fffaf5', cini: ['#a63d4c', '#f3d9b8'], isik: 0.3, gece: '#2a1220', ton: '#ffd9c4' },
    { duvar: ['#2b3566', '#151a3a'], tugla: '#35407a', kemer: '#0e1230', tas: ['#7b82b4', '#6f76a8', '#878ec0'], derz: '#444a7c', ust: '#dfe3ff', cini: ['#d8b14a', '#2f3f8f'], isik: 0.46, gece: '#070a20', ton: '#cfd8ff' },
  ];
  const CH = ['#fff', '#f2b63c', '#5fc08a', '#e07aa8', '#6fa8f0', '#b48be8', '#f08a4c', '#5fd0d8'];
  const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, lerp = (a, b, t) => a + (b - a) * t;
  const isikler = {}; // önceden çizilmiş ışık lekeleri
  function leke(col) { if (isikler[col]) return isikler[col]; const k = document.createElement('canvas'); k.width = k.height = 128; const c = k.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, col); g.addColorStop(0.35, col + '88'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); return (isikler[col] = k); }
  function im(c, ch, x, y, r, col) { // kanal simgesi: renk körü oyuncular da eşleştirebilsin
    c.fillStyle = INK; c.beginPath(); c.arc(x, y, r * 1.75, 0, TAU); c.fill(); c.fillStyle = col || CH[ch]; c.beginPath(); const n = [0, 0, 3, 4, 5, 6, 8, 2][ch];
    if (!n) c.arc(x, y, r, 0, TAU); else if (n === 2) { c.rect(x - r * 0.4, y - r, r * 0.8, r * 2); c.rect(x - r, y - r * 0.4, r * 2, r * 0.8); }
    else for (let i = 0; i < n; i++) { const a = (i / n) * TAU - Math.PI / 2 + (n === 4 ? Math.PI / 4 : 0), q = n === 8 && i % 2 ? r * 0.45 : r * 1.15; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    c.closePath(); c.fill();
  }
  const kemer = (c, x, y, w, h) => { c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + w * 0.5); c.quadraticCurveTo(x, y + w * 0.12, x + w / 2, y); c.quadraticCurveTo(x + w, y + w * 0.12, x + w, y + w * 0.5); c.lineTo(x + w, y + h); c.closePath(); };
  function cini(c, x, y, q, P) { // sekiz kollu yıldız çini
    c.fillStyle = P.cini[0]; c.fillRect(x, y, q, q); c.fillStyle = P.cini[1]; const m = q / 2; c.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU + Math.PI / 16, r = m * (i % 2 ? 0.5 : 0.92); c.lineTo(x + m + Math.cos(a) * r, y + m + Math.sin(a) * r); } c.fill(); c.fillStyle = P.cini[0]; c.beginPath(); c.arc(x + m, y + m, m * 0.24, 0, TAU); c.fill();
  }

  class View {
    constructor(L, i, au) {
      this.L = L; this.i = i; this.au = au; this.P = YER[L.def.yer]; this.t = 0; this.parts = []; this.err = [{ x: 0, y: 0 }, { x: 0, y: 0 }]; this.an = [0, 1].map(() => ({ sq: 0, run: 0, yuz: 1 }));
      this.tep = [null, null]; this.sars = 0; this.yum = {}; const g = L.grid; this.havuz = []; // yan yana havuz kareleri tek parça çizilir
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = g[y * W + x]; if (v < S.KOR || v > S.ZIFT || g[y * W + x - 1] === v) continue; let w = 1; while (g[y * W + x + w] === v) w++; this.havuz.push([v, x, y, w]); }
    }
    paint(o) {
      this.o = o; const mk = () => { const k = document.createElement('canvas'); k.width = 1280 * o; k.height = 720 * o; const c = k.getContext('2d'); c.scale(o, o); return [k, c]; };
      const [bg, b] = mk(), [fg, f] = mk(); this.bg = bg; this.fg = fg; this.arka(b); this.zemin(f); this.kar = document.createElement('canvas'); this.kar.width = 320; this.kar.height = 180;
    }
    arka(c) {
      const P = this.P, y0 = this.L.def.yer, sd = this.i * 17 + 5, g = c.createLinearGradient(0, 0, 0, 720); g.addColorStop(0, P.duvar[1]); g.addColorStop(0.55, P.duvar[0]); g.addColorStop(1, P.duvar[1]); c.fillStyle = g; c.fillRect(0, 0, 1280, 720);
      c.globalAlpha = 0.2; for (let r = 0; r < 24; r++) for (let i = -1; i < 17; i++) { const n = rnd(r * 31 + i * 7 + sd); if (n < 0.35) continue; c.fillStyle = n > 0.7 ? P.tugla : P.kemer; c.beginPath(); c.roundRect(i * 80 + (r % 2) * 40 + 2, r * 30 + 2, 76, 26, 3); c.fill(); } c.globalAlpha = 1;
      const N = [4, 3, 5, 3, 2][y0], gen = 1280 / N; // kemerli nişler
      for (let i = 0; i < N; i++) {
        const w = gen * 0.66, x = i * gen + gen * 0.17, y = 120 + (i % 2) * 20;
        c.fillStyle = P.tugla; kemer(c, x - 16, y - 18, w + 32, 640); c.fill(); c.fillStyle = P.kemer; kemer(c, x, y, w, 640); c.fill();
        const q = c.createLinearGradient(0, y, 0, 680); q.addColorStop(0, P.kemer); q.addColorStop(1, P.duvar[0]); c.globalAlpha = 0.75; c.fillStyle = q; kemer(c, x + 9, y + 12, w - 18, 640); c.fill(); c.globalAlpha = 1;
        c.save(); kemer(c, x + 9, y + 12, w - 18, 640); c.clip();
        if (y0 === 0) { c.fillStyle = '#1b0f0e'; kemer(c, x + w * 0.24, 430, w * 0.52, 250); c.fill(); const f = c.createRadialGradient(x + w / 2, 640, 10, x + w / 2, 640, 180); f.addColorStop(0, 'rgba(255,140,50,.75)'); f.addColorStop(1, 'rgba(255,90,30,0)'); c.fillStyle = f; c.fillRect(x, 420, w, 260); c.strokeStyle = '#3c2622'; c.lineWidth = 6; for (let k = 1; k < 5; k++) { c.beginPath(); c.moveTo(x + w * (0.24 + k * 0.104), 440); c.lineTo(x + w * (0.24 + k * 0.104), 690); c.stroke(); } }
        else if (y0 === 1 || y0 === 3) { for (let r = 0; r < 4; r++) for (let k = 0; k < w / 34; k++) { c.globalAlpha = 0.5; cini(c, x + 10 + k * 34, 520 + r * 34, 33, P); } c.globalAlpha = 0.9; c.fillStyle = P.ust; c.fillRect(x, 508, w, 9); c.globalAlpha = 0.5; const m = x + w / 2; c.fillStyle = P.tas[0]; c.beginPath(); c.ellipse(m, 470, 46, 20, 0, 0, Math.PI); c.fill(); c.fillRect(m - 50, 462, 100, 9); }
        else if (y0 === 2) { c.globalAlpha = 0.45; c.fillStyle = '#dff1fb'; for (let k = 0; k < 9; k++) { const X = x + 12 + (k * (w - 24)) / 8, u = 40 + rnd(k + i * 9 + sd) * 110; c.beginPath(); c.moveTo(X - 9, y + 20); c.lineTo(X + 9, y + 20); c.lineTo(X + 1, y + 40 + u); c.fill(); } }
        c.restore(); c.globalAlpha = 1;
      }
      c.globalAlpha = 0.85; for (let x = 0; x < 1280; x += 32) cini(c, x, 44, 32, P); c.globalAlpha = 1; c.fillStyle = P.ust; c.globalAlpha = 0.5; c.fillRect(0, 78, 1280, 5); c.globalAlpha = 1;
      if (y0 === 0) { c.lineCap = 'round'; for (const [y, w] of [[104, 16], [670, 20]]) { c.strokeStyle = '#4b2a1b'; c.lineWidth = w + 5; c.beginPath(); c.moveTo(0, y); c.lineTo(1280, y); c.stroke(); c.strokeStyle = '#b8693a'; c.lineWidth = w; c.stroke(); c.strokeStyle = 'rgba(255,214,160,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, y - 4); c.lineTo(1280, y - 4); c.stroke(); for (let x = 90; x < 1280; x += 240) { c.fillStyle = '#7e4527'; c.beginPath(); c.roundRect(x, y - w * 0.8, 26, w * 1.6, 4); c.fill(); } } }
      // fil gözleri: kubbedeki ışık delikleri ve huzmeleri
      const dn = [0, 5, 6, 7, 15][y0]; for (let i = 0; i < dn; i++) {
        const x = ((i + 0.5) / dn) * 1280 + (rnd(i + sd) - 0.5) * 50, y = y0 === 4 ? 110 + Math.abs(i - 7) * 11 + (i % 3) * 34 : 18, r = y0 === 4 ? 9 + rnd(i * 3) * 9 : 10;
        const w = 50 + rnd(i + 4) * 50, s = -70 + rnd(i + 9) * 30, h = c.createLinearGradient(0, y, 0, 700); h.addColorStop(0, P.ton + '4a'); h.addColorStop(1, P.ton + '00'); c.fillStyle = h; c.beginPath(); c.moveTo(x - r, y); c.lineTo(x + r, y); c.lineTo(x + s + w, 700); c.lineTo(x + s - w, 700); c.fill();
        c.fillStyle = P.ton; c.beginPath(); for (let k = 0; k < 6; k++) c.lineTo(x + Math.cos((k / 6) * TAU) * r, y + Math.sin((k / 6) * TAU) * r); c.fill(); c.globalAlpha = 0.5; c.drawImage(leke(P.ton), x - r * 4, y - r * 4, r * 8, r * 8); c.globalAlpha = 1;
      }
    }
    zemin(c) {
      const { L, P } = this, g = L.grid, dolu = (x, y) => x < 0 || y < 0 || x >= W || y >= H || (g[y * W + x] >= S.DUVAR && g[y * W + x] <= S.ZIFT);
      const sh = document.createElement('canvas'); sh.width = c.canvas.width; sh.height = c.canvas.height; const k = sh.getContext('2d'); k.scale(this.o, this.o); k.fillStyle = '#0c0710'; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (dolu(x, y)) k.fillRect(x * T - 0.5, y * T - 0.5, T + 1, T + 1); c.globalAlpha = 0.3; c.drawImage(sh, 7, 10, 1280, 720); c.globalAlpha = 1;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        if (!dolu(x, y)) continue; const X = x * T, Y = y * T, ic = dolu(x - 1, y) && dolu(x + 1, y) && dolu(x, y - 1) && dolu(x, y + 1) && dolu(x - 1, y - 1) && dolu(x + 1, y - 1) && dolu(x - 1, y + 1) && dolu(x + 1, y + 1);
        c.fillStyle = P.derz; c.fillRect(X - 0.4, Y - 0.4, T + 0.8, T + 0.8);
        for (let r = 0; r < 2; r++) { const o = (x + y + r) % 2 ? 0 : 20; for (const [a, w] of o ? [[0, 19], [20, 20]] : [[0, 40]]) { const n = rnd(x * 7 + y * 31 + r * 13 + a); c.fillStyle = P.tas[Math.floor(n * 3)]; c.fillRect(X + a + 0.8, Y + r * 20 + 0.8, w - 1.4, 18.4); c.fillStyle = 'rgba(255,255,255,.13)'; c.fillRect(X + a + 0.8, Y + r * 20 + 0.8, w - 1.4, 2); if (n > 0.8) { c.strokeStyle = 'rgba(0,0,0,.13)'; c.lineWidth = 1; c.beginPath(); c.moveTo(X + a + 4, Y + r * 20 + 5); c.lineTo(X + a + 9 + n * 5, Y + r * 20 + 14); c.stroke(); } } }
        if (ic) { c.fillStyle = P.gece; c.globalAlpha = 0.5; c.fillRect(X - 0.4, Y - 0.4, T + 0.8, T + 0.8); c.globalAlpha = 1; }
        if (!dolu(x, y + 1)) { c.fillStyle = 'rgba(10,5,15,.28)'; c.fillRect(X, Y + T - 6, T, 6); }
        if (!dolu(x - 1, y)) { c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(X, Y, 3, T); } if (!dolu(x + 1, y)) { c.fillStyle = 'rgba(10,5,15,.25)'; c.fillRect(X + T - 4, Y, 4, T); }
        if (!dolu(x, y - 1) && g[y * W + x] === S.DUVAR) { // mermer kenar ve altında çini şerit
          const a = dolu(x - 1, y) ? 0 : 4, b = dolu(x + 1, y) ? 0 : 4; for (let q = 0; q < 3; q++) cini(c, X + q * 13.33, Y + 9, 13.2, P); c.fillStyle = 'rgba(10,5,15,.25)'; c.fillRect(X, Y + 22, T, 2.5);
          c.fillStyle = P.ust; c.beginPath(); c.roundRect(X - a, Y - 1, T + a + b, 10, [a, b, b, a]); c.fill(); c.fillStyle = 'rgba(40,20,40,.2)'; c.fillRect(X - a, Y + 6.5, T + a + b, 2.5); const n = rnd(x * 3 + y); c.strokeStyle = 'rgba(80,60,90,.18)'; c.lineWidth = 1; c.beginPath(); c.moveTo(X + n * 20, Y); c.quadraticCurveTo(X + 12 + n * 10, Y + 4, X + 18 + n * 20, Y + 6); c.stroke();
        }
      }
      for (const [v, x, y, w] of this.havuz) { const X = x * T, Y = y * T; c.fillStyle = P.derz; c.fillRect(X - 0.5, Y - 1, w * T + 1, T + 1); c.clearRect(X + 2, Y - 2, w * T - 4, 30); c.fillStyle = '#1a1015'; c.beginPath(); c.roundRect(X + 2, Y + 3, w * T - 4, 29, [0, 0, 12, 12]); c.fill(); for (const q of [X - 4, X + w * T - 5]) { c.fillStyle = P.ust; c.beginPath(); c.roundRect(q, Y - 2, 9, 13, 3); c.fill(); } }
      L.grid.forEach((v, n) => { if (v !== S.RAF) return; const X = (n % W) * T, Y = Math.floor(n / W) * T; c.fillStyle = '#5b3c29'; c.beginPath(); c.roundRect(X - 0.5, Y, T + 1, 11, 2); c.fill(); c.fillStyle = '#a97a4e'; c.fillRect(X, Y, T, 6); c.fillStyle = 'rgba(50,25,15,.35)'; c.fillRect(X + 19, Y, 1.6, 10); });
    }
    // ---- olaylar ----
    sac(x, y, n, col, o = {}) { for (let i = 0; i < n; i++) { const a = (o.a ?? 0) + (Math.random() - 0.5) * (o.sp ?? TAU), v = (o.v ?? 2) * (0.4 + Math.random()); this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g ?? 0.1, r: (o.r ?? 3) * (0.6 + Math.random() * 0.8), l: 1, d: (o.d ?? 0.03) * (0.7 + Math.random() * 0.6), c: Array.isArray(col) ? col[i % col.length] : col, k: o.k, by: o.by || 0 }); } }
    buharP(x, y, n, v = 2.4, r = 9) { this.sac(x, y, n, ['#ffffff', '#f3ece6'], { v, g: -0.045, r, d: 0.022, k: 'b', by: 1 }); }
    events(a, b) {
      const { au, L } = this;
      b.p.forEach((q, i) => {
        const p = a.p[i], x = q.x + PW / 2, y = q.y + PH, r = i ? ['#bfe9f7', '#7cc4e8'] : ['#ffb347', '#ff6a2a', '#ffe08a'];
        if (q.dead && !p.dead) { this.buharP(x, y - 16, 16, 3, 11); this.sac(x, y - 16, 16, r, { v: 4 }); au.play('dead'); au.hiss({ f: 5200, to: 1200, type: 'highpass', d: 0.6, v: 0.2 }); this.sars = 6; return; } if (q.dead) return;
        if (p.dead) { this.sac(x, y - 15, 14, r, { v: 2.4, g: 0 }); au.play('spawn'); }
        if (q.g && !p.g) { this.an[i].sq = Math.min(0.42, p.vy / 25); if (p.vy > 3) { this.sac(x, y, 5, i ? '#a9dcf0' : '#ffb765', { a: -Math.PI / 2, sp: 2.4, v: 1.5, g: 0.06, r: 2.4 }); au.play('landF', Math.min(1, p.vy / 9)); } }
        if (!q.g && p.g && q.vy < -5) { this.an[i].sq = -0.3; if (q.cis) { this.buharP(x, y, 22, 3.6, 12); au.play('throw'); au.hiss({ f: 6000, to: 1500, type: 'highpass', d: 0.7, v: 0.28 }); this.sars = 4; } else au.play(i ? 'jumpS' : 'jumpF'); }
        if (q.yuk && !p.yuk) au.hiss({ f: 2500, type: 'highpass', d: 0.35, v: 0.12 });
        L.tas[i].forEach(([tx, ty], k) => { if ((b.tas[i] & ~a.tas[i]) >> k & 1) { this.sac(tx * T + 20, ty * T + 20, 15, r, { v: 3.2, g: 0.02 }); au.play('star', b.tas[i].toString(2).replace(/0/g, '').length); } });
      });
      if (b.bas !== a.bas) au.play(b.bas > a.bas ? 'plateOn' : 'plateOff'); if (b.kol !== a.kol) { au.play('plateOn'); au.play('click'); }
      [[L.ocak, 0], [L.kurna, 1]].forEach(([l, w]) => l.forEach((q) => { if ((b.sab & ~a.sab) >> q.ch & 1) { this.sac(q.x * T + 20, q.y * T + 10, 20, w ? ['#bfe9f7', '#fff'] : ['#ffb347', '#ff6a2a'], { v: 3.4, a: -Math.PI / 2, sp: 2 }); au.play(w ? 'splash' : 'boost', 0.8); } }));
      b.buz.forEach((v, g) => { const e = L.esik[g]; if (v >= e && a.buz[g] < e) { au.play('crack'); L.grup.forEach((q, k) => { if (q === g) { const x = (k % W) * T + 20, y = Math.floor(k / W) * T + 20; this.sac(x, y, 7, ['#dff4ff', '#a7d8f0'], { v: 3, g: 0.3, r: 5, k: 'q' }); this.buharP(x, y, 3); } }); } else if (!v && a.buz[g] >= e) au.play('landF'); else if (v > a.buz[g] && v < e && b.f % 5 === 0) this.buharP(b.p[0].x + 13, b.p[0].y + 20, 1, 1.4, 6); });
      if (b.kapi.some((o, i) => o > 0.05 && a.kapi[i] <= 0.05)) au.play('door'); b.kasa.forEach((q, i) => { if (q.g && !a.kasa[i].g && a.kasa[i].vy > 3) { au.play('landS'); this.sars = 7; this.sac(q.x + 20, q.y + 40, 10, '#d8cbb8', { a: -Math.PI / 2, sp: 2.8, v: 2 }); } });
      if (b.win && !a.win) { au.play('win'); [0, 1].forEach((i) => { this.buharP(b.p[i].x + 13, b.p[i].y, 12, 4, 14); this.sac(b.p[i].x + 13, b.p[i].y, 34, CH.slice(1), { v: 6, g: 0.12, d: 0.012, r: 4, k: 'q' }); }); }
      au.loop('push', b.p.some((e) => e.it && Math.abs(e.vx) > 0.4) ? 0.45 : 0); au.loop('wind', L.buhar.some((q) => S.acik(b, q)) ? 0.16 : 0);
    }
    correct(once, sonra, w) { const dx = once.p[w].x - sonra.p[w].x, dy = once.p[w].y - sonra.p[w].y; if (dx * dx + dy * dy < 25600 && !sonra.p[w].dead) { this.err[w].x += dx; this.err[w].y += dy; } }
    emote(w, n) { this.tep[w] = { n, t: 0 }; this.au.play('emote', n); }
    git(ad, hedef, h) { return (this.yum[ad] = lerp(this.yum[ad] ?? hedef, hedef, h)); }

    draw(c, a, b, al, dt, info) {
      const k = Math.min(3, dt * 60), { L, P } = this; this.t += dt; const t = this.t; for (const e of this.err) { const q = Math.pow(0.82, k); e.x *= q; e.y *= q; }
      const Y = b.p.map((v, i) => { const u = a.p[i], uz = Math.abs(u.x - v.x) + Math.abs(u.y - v.y) > 90, e = this.err[i]; return { x: (uz ? v.x : lerp(u.x, v.x, al)) + e.x, y: (uz ? v.y : lerp(u.y, v.y, al)) + e.y }; });
      const kasa = b.kasa.map((q, i) => [lerp(a.kasa[i].x, q.x, al), lerp(a.kasa[i].y, q.y, al)]); this.isik = [];
      c.save(); c.drawImage(this.bg, 0, 0, 1280, 720); if (this.sars > 0.3) { c.translate((Math.random() - 0.5) * this.sars, (Math.random() - 0.5) * this.sars); this.sars *= Math.pow(0.85, k); }
      this.cikis(c, b, t); this.buhar(c, b, t); this.makine(c, a, b, al, t, k); c.drawImage(this.fg, 0, 0, 1280, 720); this.havuzlar(c, t); this.buzlar(c, b, t); kasa.forEach(([x, y]) => this.kasaC(c, x, y)); this.taslar(c, b, t);
      const s = b.p[0].y > b.p[1].y ? [1, 0] : [0, 1]; for (const i of s) if (!b.p[i].dead) (i ? this.ciy : this.koz).call(this, c, Y[i], b.p[i], t, k);
      this.karanlik(c, t); this.parca(c, k); [0, 1].forEach((i) => { if (!b.p[i].dead) this.etiket(c, Y[i], i, k, info); }); c.restore();
    }
    lamba(x, y, r, g, col) { this.isik.push([x, y, r, g, col]); }
    karanlik(c, t) { // düşük çözünürlüklü gölge örtüsü: ışık olan yer açılır, sonra renkli parıltı eklenir
      const k = this.kar, d = k.getContext('2d'), P = this.P; d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, 320, 180); d.globalAlpha = P.isik; d.fillStyle = P.gece; d.fillRect(0, 0, 320, 180); d.globalCompositeOperation = 'destination-out';
      for (const [x, y, r, g] of this.isik) { d.globalAlpha = Math.min(1, g); d.drawImage(leke('#ffffff'), (x - r) / 4, (y - r) / 4, r / 2, r / 2); } d.globalAlpha = 1; c.drawImage(k, 0, 0, 1280, 720);
      c.globalCompositeOperation = 'lighter'; for (const [x, y, r, g, col] of this.isik) if (col) { c.globalAlpha = g * 0.26; c.drawImage(leke(col), x - r * 0.8, y - r * 0.8, r * 1.6, r * 1.6); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    }
    havuzlar(c, t) {
      for (const [v, x, y, w] of this.havuz) {
        const X = x * T + 2, Y = y * T, G = w * T - 4; c.save(); c.beginPath(); c.roundRect(X, Y - 6, G, 38, [0, 0, 12, 12]); c.clip();
        const dalga = (q, f, h) => Y + 4 + Math.sin(q / 19 + t * f) * h + Math.sin(q / 8 - t * f * 0.7) * h * 0.4, yol = (f, h, o = 0) => { c.beginPath(); c.moveTo(X, Y + 40); for (let q = 0; q <= G + 6; q += 6) c.lineTo(X + q, dalga(X + q, f, h) + o); c.lineTo(X + G + 6, Y + 40); };
        if (v === S.KOR) {
          const g = c.createLinearGradient(0, Y, 0, Y + 32); g.addColorStop(0, '#ff9a35'); g.addColorStop(0.5, '#e2481c'); g.addColorStop(1, '#8c1d12'); yol(0.6, 1); c.fillStyle = g; c.fill();
          for (let i = 0; i < w * 5; i++) { const q = X + 5 + rnd(i + x * 9) * (G - 10), u = Y + 7 + rnd(i * 3 + y) * 20, n = 0.5 + 0.5 * Math.sin(t * (1 + rnd(i) * 2) + i * 2), r = 5 + rnd(i + 7) * 5; c.fillStyle = '#4a1714'; c.beginPath(); for (let j = 0; j < 6; j++) c.lineTo(q + Math.cos((j / 6) * TAU + i) * r * 1.2, u + Math.sin((j / 6) * TAU + i) * r * 0.8); c.fill(); c.globalAlpha = n; c.fillStyle = '#ff7a2c'; c.beginPath(); c.ellipse(q, u, r * 0.65, r * 0.4, i, 0, TAU); c.fill(); c.globalAlpha = 1; }
          for (let i = 0; i < w; i++) { const n = (t * 0.45 + rnd(i + x)) % 1; if (n < 0.03 && Math.random() < 0.3) this.sac(X + rnd(i * 7 + Math.floor(t)) * G, Y, 1, ['#ffcf6a', '#ff8a3a'], { a: -Math.PI / 2, sp: 0.7, v: 1.5, g: -0.02, r: 2, d: 0.014 }); }
          for (let q = 60; q < G + 60; q += 120) this.lamba(X + Math.min(q, G - 20), Y, 130, 0.72 + Math.sin(t * 5 + q) * 0.06, '#ff6a20');
        } else if (v === S.SU) {
          const g = c.createLinearGradient(0, Y, 0, Y + 32); g.addColorStop(0, '#7fdcf2'); g.addColorStop(0.45, '#2f9fd0'); g.addColorStop(1, '#17568f'); yol(1.9, 2); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2.4; c.beginPath(); for (let q = 0; q <= G; q += 6) c.lineTo(X + q, dalga(X + q, 1.9, 2)); c.stroke();
          c.strokeStyle = 'rgba(220,250,255,.35)'; c.lineWidth = 2; for (let i = 0; i < w * 2; i++) { const q = X + ((rnd(i + x) * G + t * 9) % G); c.beginPath(); c.moveTo(q, Y + 14 + (i % 3) * 6); c.lineTo(q + 11, Y + 14 + (i % 3) * 6); c.stroke(); } for (let q = 60; q < G + 60; q += 160) this.lamba(X + Math.min(q, G - 20), Y, 95, 0.45, '#3fb4ee');
        } else {
          yol(0.8, 1.4); c.fillStyle = '#120d18'; c.fill(); c.strokeStyle = '#6d5a86'; c.lineWidth = 2.2; c.beginPath(); for (let q = 0; q <= G; q += 6) c.lineTo(X + q, dalga(X + q, 0.8, 1.4)); c.stroke();
          for (let i = 0; i < Math.min(9, w); i++) { const n = (t * 0.35 + rnd(i * 5 + x)) % 1, q = X + 8 + rnd(i + Math.floor(t * 0.35 + rnd(i * 5 + x)) * 3) * (G - 16); c.globalAlpha = 1 - n * n; c.fillStyle = '#3a2d4c'; c.beginPath(); c.arc(q, Y + 6, 2 + n * 6, Math.PI, 0); c.fill(); c.strokeStyle = '#9a84ba'; c.lineWidth = 1.2; c.stroke(); } c.globalAlpha = 1;
        }
        c.restore();
      }
    }
    buzlar(c, s, t) {
      const { L } = this; L.grup.forEach((g, n) => {
        if (g < 0) return; const e = L.esik[g], v = s.buz[g], x = n % W, X = x * T, Y = Math.floor(n / W) * T;
        if (v >= e) { if (L.don[g]) { const q = (v - e) / S.DON; c.globalAlpha = 0.12 + q * q * 0.4; c.strokeStyle = '#dff4ff'; c.setLineDash([4, 5]); c.lineWidth = 2; c.strokeRect(X + 3, Y + 3, T - 6, T - 6); c.setLineDash([]); c.globalAlpha = 1; } return; }
        const ayni = (d) => L.grup[n + d] === g, q = v / e, tr = q > 0 ? (Math.random() - 0.5) * q * 3 : 0; c.save(); c.translate(tr, 0); const gr = c.createLinearGradient(X, Y, X + T, Y + T); gr.addColorStop(0, 'rgba(226,246,255,.94)'); gr.addColorStop(0.5, 'rgba(142,205,236,.88)'); gr.addColorStop(1, 'rgba(96,166,214,.9)'); c.fillStyle = gr; c.fillRect(X + (ayni(-1) ? -0.5 : 1), Y + (ayni(-W) ? -0.5 : 0), T + (ayni(1) ? 1 : -1.5), T + (ayni(W) ? 1 : -1));
        c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; c.beginPath(); c.moveTo(X + 7 + rnd(n) * 8, Y + 30); c.lineTo(X + 19 + rnd(n) * 8, Y + 11); c.moveTo(X + 21, Y + 33); c.lineTo(X + 28, Y + 22); c.stroke(); if (!ayni(-W)) { c.fillStyle = '#fbfeff'; c.beginPath(); c.moveTo(X, Y - 2); c.lineTo(X + T, Y - 2); for (let i = 4; i >= 0; i--) c.quadraticCurveTo(X + i * 10 + 5, Y + 8 + rnd(n + i) * 6, X + i * 10, Y + 4); c.fill(); }
        if (q > 0) { c.globalAlpha = q * 0.6; c.fillStyle = '#ffb070'; c.fillRect(X, Y, T, T); c.globalAlpha = 1; } c.restore();
      });
    }
    kasaC(c, x, y) { const P = this.P; c.fillStyle = '#4a4152'; c.beginPath(); c.roundRect(x, y, 40, 40, 5); c.fill(); c.fillStyle = '#e9e2dc'; c.beginPath(); c.roundRect(x + 2, y + 2, 36, 35, 4); c.fill(); c.fillStyle = '#cfc4c0'; c.fillRect(x + 2, y + 30, 36, 7); c.fillStyle = '#fff'; c.fillRect(x + 4, y + 3, 32, 3); c.save(); c.beginPath(); c.arc(x + 20, y + 19, 10.5, 0, TAU); c.fillStyle = P.cini[0]; c.fill(); c.clip(); cini(c, x + 9.5, y + 8.5, 21, P); c.restore(); c.strokeStyle = '#8d7f8a'; c.lineWidth = 1.6; c.beginPath(); c.arc(x + 20, y + 19, 11, 0, TAU); c.stroke(); }
    buhar(c, s, t) {
      const b = leke('#ffffff'); this.L.buhar.forEach((q, n) => {
        const g = this.git('bu' + n, S.acik(s, q) ? 1 : 0, 0.07), x = q.x * T, y = q.y * T, w = q.w * T, h = q.h * T, i0 = Math.floor((y + h) / T); let ty = i0; while (ty < H && ![1, 2, 3, 4].includes(this.L.grid[ty * W + q.x])) ty++;
        const Y = ty * T; c.fillStyle = '#4a3a40'; c.beginPath(); c.roundRect(x + 2, Y - 8, w - 4, 10, 4); c.fill(); c.fillStyle = '#8a6d58'; for (let i = 0; i < q.w * 4; i++) c.fillRect(x + 7 + i * 10, Y - 6, 4, 5); if (q.ch) im(c, q.ch, x + w / 2, Y - 14, 6, g > 0.5 ? CH[q.ch] : CH[q.ch] + '99'); if (g < 0.02) return;
        for (let i = 0; i < q.w * q.h * 1.3; i++) { const u = (t * (0.42 + rnd(i) * 0.3) + rnd(i * 3 + n)) % 1, r = 13 + u * 24, X = x + w / 2 + (rnd(i + 5) - 0.5) * (w - 26) + Math.sin(u * 7 + i) * 6; c.globalAlpha = Math.sin(u * Math.PI) * 0.4 * g; c.drawImage(b, X - r, Y - u * (Y - y) - r, r * 2, r * 2); } c.globalAlpha = 1;
      });
    }
    cikis(c, s, t) { // peştemal perdeli iki kapı
      this.L.cik.forEach(([x, y], i) => {
        const X = x * T - 6, Y = y * T - 26, w = 52, h = 66, e = s.p[i], var_ = !e.dead && e.g && S.hit(e.x + 8, e.y, PW - 16, PH, x * T - 4, y * T, 48, T), g = this.git('ck' + i, var_ || s.win ? 1 : 0, 0.13), k = i ? ['#2f7fc4', '#dff2ff', '#1b4f86'] : ['#d9482c', '#ffe3c2', '#8e2418'];
        c.fillStyle = this.P.ust; kemer(c, X - 6, Y - 8, w + 12, h + 8); c.fill(); c.strokeStyle = 'rgba(30,15,30,.35)'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#160d18'; kemer(c, X, Y, w, h); c.fill(); c.globalAlpha = 0.25 + g * 0.75; c.drawImage(leke(i ? '#7fd4ff' : '#ffb050'), X - 14, Y - 6, w + 28, h + 24); c.globalAlpha = 1;
        c.save(); kemer(c, X, Y, w, h); c.clip(); for (const d of [0, 1]) { const q = w / 2 - g * 17, x0 = d ? X + w - q : X; for (let j = 0; j < 6; j++) { c.fillStyle = j % 2 ? k[1] : k[0]; c.fillRect(x0 + (j * q) / 6, Y, q / 6 + 0.6, h); } c.fillStyle = k[2]; c.globalAlpha = 0.35; for (let j = 0; j < 7; j++) c.fillRect(x0, Y + 4 + j * 10 + Math.sin(t * 1.5 + j + d) * 0.7, q, 3.5); c.globalAlpha = 1; } c.restore();
        const m = X + w / 2, u = Y - 20 + Math.sin(t * 2 + i) * 1.5; c.fillStyle = INK; c.beginPath(); c.arc(m, u, 13, 0, TAU); c.fill(); this.simge(c, i, m, u, 8); this.lamba(m, Y + 40, 95 + g * 50, 0.6 + g * 0.3, i ? '#58b8f0' : '#ff9240');
      });
    }
    simge(c, i, x, y, r) { c.beginPath(); if (i) { c.fillStyle = '#7fd4f4'; c.moveTo(x, y - r * 1.1); c.bezierCurveTo(x + r * 0.5, y - r * 0.3, x + r * 0.85, y, x + r * 0.8, y + r * 0.35); c.arc(x, y + r * 0.3, r * 0.8, 0, Math.PI); c.bezierCurveTo(x - r * 0.85, y, x - r * 0.5, y - r * 0.3, x, y - r * 1.1); } else { c.fillStyle = '#ff8a35'; c.moveTo(x, y - r * 1.15); c.quadraticCurveTo(x + r * 0.25, y - r * 0.4, x + r * 0.7, y - r * 0.35); c.quadraticCurveTo(x + r * 1.05, y + r * 0.9, x, y + r); c.quadraticCurveTo(x - r * 1.05, y + r * 0.8, x - r * 0.6, y - r * 0.1); c.quadraticCurveTo(x - r * 0.1, y - r * 0.2, x, y - r * 1.15); } c.fill(); }
    taslar(c, s, t) { [0, 1].forEach((i) => this.L.tas[i].forEach(([x, y], k) => { if (s.tas[i] >> k & 1) return; const X = x * T + 20, Y = y * T + 20 + Math.sin(t * 2.2 + k * 2 + i) * 3; c.save(); c.translate(X, Y); c.rotate(Math.sin(t * 1.5 + k) * 0.14); c.scale(1.12, 1.12); c.lineJoin = 'round'; c.fillStyle = INK; this.sekil(c, i, 13.5); c.fill(); this.simge(c, i, 0, 0, 10.5); c.fillStyle = i ? '#e8fbff' : '#ffe59a'; c.beginPath(); if (i) c.ellipse(-3, 3, 2, 3.4, 0.4, 0, TAU); else c.ellipse(0, 4.5, 3.6, 4.4, 0, 0, TAU); c.fill(); c.restore(); this.lamba(X, Y, 48, 0.55, i ? '#5cc4f4' : '#ff9a3a'); })); }
    sekil(c, i, r) { c.beginPath(); if (i) { c.moveTo(0, -r * 1.12); c.bezierCurveTo(r * 0.55, -r * 0.3, r * 0.9, 0, r * 0.85, r * 0.3); c.arc(0, r * 0.28, r * 0.85, 0, Math.PI); c.bezierCurveTo(-r * 0.9, 0, -r * 0.55, -r * 0.3, 0, -r * 1.12); } else { c.moveTo(0, -r * 1.2); c.quadraticCurveTo(r * 0.3, -r * 0.5, r * 0.78, -r * 0.42); c.quadraticCurveTo(r * 1.12, r, 0, r * 1.05); c.quadraticCurveTo(-r * 1.12, r * 0.9, -r * 0.7, -r * 0.18); c.quadraticCurveTo(-r * 0.15, -r * 0.3, 0, -r * 1.2); } }
    makine(c, a, s, al, t, k) {
      const { L, P } = this, yan = (ch) => s.ch >> ch & 1;
      L.asansor.forEach((l, i) => {
        const z = { ...s, as: s.as.map((q, j) => (j === i ? { t: lerp(a.as[i].t, q.t, al) } : q)) }, [x, y, w] = S.asK(L, z, i), m = (l.w * T) / 2; c.strokeStyle = 'rgba(20,10,20,.4)'; c.lineWidth = 3; c.setLineDash([3, 9]); c.beginPath(); c.moveTo(l.x0 * T + m, l.y0 * T + 6); c.lineTo(l.x1 * T + m, l.y1 * T + 6); c.stroke(); c.setLineDash([]);
        if (l.x0 === l.x1) { c.strokeStyle = '#6d5138'; c.lineWidth = 2.5; for (const q of [x + 8, x + w - 8]) { c.beginPath(); c.moveTo(q, 0); c.lineTo(q, y); c.stroke(); } }
        c.fillStyle = '#573422'; c.beginPath(); c.roundRect(x, y, w, 13, 4); c.fill(); c.fillStyle = '#c08a55'; c.beginPath(); c.roundRect(x, y, w, 7, 3); c.fill(); c.fillStyle = 'rgba(60,30,15,.4)'; for (let j = 1; j < l.w * 2; j++) c.fillRect(x + j * 20, y + 1, 1.5, 11); c.fillStyle = '#d9b26a'; for (const q of [x + 3, x + w - 9]) c.fillRect(q, y - 1, 6, 14); if (l.ch) im(c, l.ch, x + w / 2, y + 13, 5.6, yan(l.ch) ? CH[l.ch] : CH[l.ch] + 'aa');
      });
      L.filiz.forEach((q, n) => {
        const g = this.git('fi' + n, S.acik(s, q) ? 1 : 0, 0.09), X = q.x * T, Y = q.y * T, w = q.w * T; if (g < 0.02) { c.globalAlpha = 0.45; c.strokeStyle = CH[q.ch]; c.lineWidth = 2; c.setLineDash([5, 6]); c.strokeRect(X + 3, Y + 2, w - 6, 9); c.setLineDash([]); c.globalAlpha = 1; im(c, q.ch, X + w / 2, Y + 7, 5, CH[q.ch] + 'aa'); return; }
        const m = X + w / 2, u = (w / 2) * g; c.strokeStyle = '#3f6b35'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(m - u + 4, Y + 6); c.quadraticCurveTo(m, Y + 10, m + u - 4, Y + 6); c.stroke(); c.strokeStyle = '#6da04c'; c.lineWidth = 3; c.stroke();
        for (let i = 0; i < q.w * 6; i++) { const f = (i + 0.5) / (q.w * 6) - 0.5, lx = m + f * 2 * u, yy = Y + 4 + (i % 2) * 5, r = (7 + rnd(i + n) * 4) * g; c.save(); c.translate(lx, yy); c.rotate((i % 2 ? 0.9 : -0.5) + Math.sin(t * 1.8 + i) * 0.1); c.fillStyle = ['#7fbf57', '#5fa04a', '#9ad06a'][i % 3]; c.beginPath(); c.ellipse(0, 0, r, r * 0.52, 0, 0, TAU); c.fill(); c.restore(); if (i % 5 === 2) { c.fillStyle = '#fff2f6'; for (let j = 0; j < 5; j++) { c.beginPath(); c.arc(lx + Math.cos(j * 1.257) * 3.4 * g, yy - 5 + Math.sin(j * 1.257) * 3.4 * g, 2.3 * g, 0, TAU); c.fill(); } c.fillStyle = '#f2b63c'; c.beginPath(); c.arc(lx, yy - 5, 1.8 * g, 0, TAU); c.fill(); } }
      });
      L.kapi.forEach((d, i) => {
        const o = lerp(a.kapi[i], s.kapi[i], al), X = d.x * T, Y = d.y * T, h = d.h * T, v = h * (1 - o); c.fillStyle = 'rgba(12,6,16,.35)'; c.fillRect(X + 7, Y, T - 14, h);
        if (o < 0.98) { c.save(); c.beginPath(); c.rect(X, Y, T, v); c.clip(); c.translate(0, v - h); c.fillStyle = '#54402c'; c.beginPath(); c.roundRect(X + 4, Y, T - 8, h, 4); c.fill(); c.fillStyle = '#c69a4e'; for (let j = 0; j < 3; j++) { c.beginPath(); c.roundRect(X + 8 + j * 8.6, Y + 3, 6.4, h - 7, 3); c.fill(); } c.fillStyle = '#7a5a2e'; for (let j = 0; j <= d.h * 2; j++) c.fillRect(X + 4, Y + j * 20 - 2, T - 8, 5); c.fillStyle = '#ecd08a'; for (let j = 0; j <= d.h * 2; j++) c.fillRect(X + 4, Y + j * 20 - 2, T - 8, 1.5); c.restore(); }
        d.ch.forEach((ch, j) => im(c, ch, X + 20, Y + 16 + j * 24, 6, yan(ch) ? '#fff' : CH[ch])); if (d.ters) { c.strokeStyle = '#ff6a5a'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(X + 11, Y + 25); c.lineTo(X + 29, Y + 7); c.stroke(); }
      });
      L.dugme.forEach((q, i) => { const n = this.git('dg' + i, s.bas >> i & 1 ? 1 : 0, 0.3), X = q.x * T, Y = (q.y + 1) * T, u = 9 - n * 6; c.fillStyle = '#3d2f3a'; c.beginPath(); c.roundRect(X + 1, Y - 4, 38, 6, 3); c.fill(); c.fillStyle = '#e4c078'; c.beginPath(); c.roundRect(X + 5, Y - 3 - u, 30, u + 2, [6, 6, 0, 0]); c.fill(); c.fillStyle = CH[q.ch]; c.beginPath(); c.roundRect(X + 5, Y - 3 - u, 30, 4.4, 3); c.fill(); c.globalAlpha = 1 - n * 0.6; im(c, q.ch, X + 20, Y - 30 + Math.sin(t * 2 + i) * 2, 6.2); c.globalAlpha = 1; this.lamba(X + 20, Y - 15, 44, 0.4); });
      L.kol.forEach((q, i) => { const n = this.git('ko' + i, s.kol >> i & 1 ? 1 : -1, 0.25), X = q.x * T + 20, Y = (q.y + 1) * T; c.save(); c.translate(X, Y - 7); c.rotate(n * 0.65); c.strokeStyle = '#4a3a34'; c.lineWidth = 6.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -25); c.stroke(); c.strokeStyle = '#d9b26a'; c.lineWidth = 3; c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(0, -28, 8, 0, TAU); c.fill(); c.fillStyle = CH[q.ch]; c.beginPath(); c.arc(0, -28, 5.8, 0, TAU); c.fill(); c.restore(); c.fillStyle = '#6b5544'; c.beginPath(); c.roundRect(X - 15, Y - 11, 30, 12, [7, 7, 2, 2]); c.fill(); im(c, q.ch, X, Y - 5, 3.8); this.lamba(X, Y - 20, 50, 0.45); });
      L.ocak.forEach((q) => {
        const X = q.x * T + 20, Y = (q.y + 1) * T, on = s.sab >> q.ch & 1; c.fillStyle = '#4b3026'; c.beginPath(); c.moveTo(X - 17, Y - 21); c.lineTo(X + 17, Y - 21); c.lineTo(X + 11, Y - 9); c.lineTo(X - 11, Y - 9); c.fill(); c.fillRect(X - 4, Y - 10, 8, 7); c.beginPath(); c.roundRect(X - 12, Y - 4, 24, 5, 2); c.fill(); c.fillStyle = '#b8743f'; c.beginPath(); c.roundRect(X - 19, Y - 24, 38, 5, 2); c.fill();
        if (on) { for (let j = 0; j < 3; j++) { const h = 24 + Math.sin(t * 9 + j * 2) * 5 - Math.abs(j - 1) * 8, x = X + (j - 1) * 8; c.fillStyle = ['#ff7a2c', '#ffb23f', '#ff8f33'][j]; c.beginPath(); c.moveTo(x - 7, Y - 24); c.quadraticCurveTo(x - 6, Y - 24 - h * 0.5, x + Math.sin(t * 7 + j) * 3, Y - 24 - h); c.quadraticCurveTo(x + 6, Y - 24 - h * 0.5, x + 7, Y - 24); c.fill(); } this.lamba(X, Y - 34, 170, 0.9, '#ff8a30'); } else { c.fillStyle = '#2c1b18'; for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(X - 11 + j * 7.4, Y - 26, 4.6, 0, TAU); c.fill(); } c.globalAlpha = 0.6 + Math.sin(t * 3) * 0.3; this.simge(c, 0, X, Y - 44, 7); c.globalAlpha = 1; this.lamba(X, Y - 20, 55, 0.5); } im(c, q.ch, X, Y - 14, 4.4);
      });
      L.kurna.forEach((q) => {
        const X = q.x * T + 20, Y = (q.y + 1) * T, on = s.sab >> q.ch & 1; c.fillStyle = '#c79a4a'; c.fillRect(X + 9, Y - 41, 5, 15); c.fillRect(X - 1, Y - 41, 13, 4.5); c.fillStyle = '#e9cd8a'; c.beginPath(); c.arc(X + 11, Y - 43, 4.6, 0, TAU); c.fill(); if (on) { c.strokeStyle = '#9fe4f8'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(X, Y - 37); c.lineTo(X + Math.sin(t * 20) * 0.6, Y - 21); c.stroke(); }
        c.fillStyle = '#8e8494'; c.beginPath(); c.moveTo(X - 19, Y - 22); c.quadraticCurveTo(X - 15, Y - 5, X - 7, Y - 4); c.lineTo(X - 9, Y); c.lineTo(X + 9, Y); c.lineTo(X + 7, Y - 4); c.quadraticCurveTo(X + 15, Y - 5, X + 19, Y - 22); c.fill(); c.fillStyle = '#f4eee8'; c.beginPath(); c.moveTo(X - 18, Y - 22); c.quadraticCurveTo(X - 13, Y - 8, X - 4, Y - 6); c.lineTo(X + 5, Y - 6); c.quadraticCurveTo(X + 11, Y - 10, X + 13, Y - 22); c.fill(); c.fillStyle = on ? '#5fc4ea' : '#5c5264'; c.beginPath(); c.ellipse(X, Y - 22, 18, 4.4, 0, 0, TAU); c.fill(); c.strokeStyle = '#fffaf4'; c.lineWidth = 2.4; c.stroke();
        if (!on) { c.globalAlpha = 0.6 + Math.sin(t * 3) * 0.3; this.simge(c, 1, X - 9, Y - 40, 7); c.globalAlpha = 1; } im(c, q.ch, X, Y - 12, 4.4); this.lamba(X, Y - 20, on ? 100 : 55, on ? 0.7 : 0.5, on ? '#4fbcf0' : 0);
      });
    }
    parca(c, k) {
      this.parts = this.parts.filter((p) => (p.l -= p.d * k) > 0); if (this.parts.length > 420) this.parts.splice(0, this.parts.length - 420); const b = leke('#ffffff');
      for (const p of this.parts) { p.x += p.vx * k; p.y += p.vy * k; p.vy += p.g * k; p.vx *= Math.pow(p.k === 'b' ? 0.94 : 0.985, k); if (p.k === 'b') { const r = p.r * (3.2 - p.l * 1.7); c.globalAlpha = p.l * 0.55; c.drawImage(b, p.x - r, p.y - r, r * 2, r * 2); continue; } c.globalAlpha = Math.min(1, p.l * 1.6); c.fillStyle = p.c; if (p.k === 'q') { c.save(); c.translate(p.x, p.y); c.rotate(p.x * 0.05); c.fillRect(-p.r, -p.r * 0.7, p.r * 2, p.r * 1.4); c.restore(); } else { c.beginPath(); c.arc(p.x, p.y, p.r * (0.4 + p.l * 0.6), 0, TAU); c.fill(); } } c.globalAlpha = 1;
    }
    durus(e, i, k) { const a = this.an[i]; a.sq *= Math.pow(0.82, k); a.run += Math.abs(e.vx - e.lv) * 0.09 * k; a.yuz = lerp(a.yuz, e.f, 1 - Math.pow(0.7, k)); const st = e.g ? 0 : Math.max(-0.17, Math.min(0.17, -e.vy * 0.015)); return { sx: 1 + a.sq * 0.7 - st * 0.7, sy: 1 - a.sq * 0.7 + st, a, kos: e.g && Math.abs(e.vx - e.lv) > 0.5 }; }
    gozler(c, x, y, ar, r, t, sd, f, renk) { const kir = (t * 0.29 + sd) % 1 > 0.965; for (const d of [-1, 1]) { if (kir) { c.strokeStyle = renk; c.lineWidth = 2; c.beginPath(); c.moveTo(x + d * ar - r, y); c.lineTo(x + d * ar + r, y); c.stroke(); continue; } c.fillStyle = renk; c.beginPath(); c.ellipse(x + d * ar, y, r, r * 1.3, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + d * ar + f * 0.6 + 0.7, y - r * 0.5, r * 0.4, 0, TAU); c.fill(); } }
    ayak(c, a, kos, e, renk, g) { c.strokeStyle = renk; c.lineCap = 'round'; c.lineWidth = g; for (const d of [-1, 1]) { const q = kos ? Math.sin(a.run * 2 + (d > 0 ? Math.PI : 0)) * 5 : 0; c.beginPath(); c.moveTo(d * 5, -8); c.lineTo(d * 5 + q, e.g ? -2 : 1); c.stroke(); } }
    koz(c, Q, e, t, k) { // kömür gövde, çatlaklarında kor, başında alev
      const { sx, sy, a, kos } = this.durus(e, 0, k), f = a.yuz, bob = kos ? Math.abs(Math.sin(a.run * 2)) * 2.4 : Math.sin(t * 2.6) * 0.7; this.lamba(Q.x + 13, Q.y + 12, 185 + Math.sin(t * 9) * 5, 0.95, '#ff9a40');
      c.save(); c.translate(Q.x + PW / 2, Q.y + PH); c.scale(sx, sy); c.rotate(e.g ? 0 : e.vx * 0.025); this.ayak(c, a, kos, e, INK, 5); c.translate(0, -15 - bob);
      const alev = (o, en, boy, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(-en, -4); const n = 4; for (let i = 0; i <= n; i++) { const q = i / n, x = -en + q * en * 2, h = Math.sin(q * Math.PI) * boy * (0.72 + 0.28 * Math.sin(t * 11 + i * 2.1 + o)) + 5, sw = -e.vx * 1.9 - f * 1.5 + Math.sin(t * 8 + i + o) * 2; c.quadraticCurveTo(x - en * 0.28, -5 - h * 0.35, x + sw * (h / 20), -6 - h); c.quadraticCurveTo(x + en * 0.12, -5 - h * 0.3, x + en * 0.3, -6); } c.lineTo(en, -4); c.fill(); };
      alev(0, 14, 27 + (e.cis ? 10 : 0), '#e8461f'); alev(1.4, 11, 21, '#ff8a2b'); alev(2.6, 7, 14, '#ffd45e');
      const gv = () => { c.beginPath(); c.moveTo(-14, 1); c.quadraticCurveTo(-15, -10, -7, -12.5); c.lineTo(4, -13); c.quadraticCurveTo(14, -11, 14.5, -1); c.lineTo(12, 8); c.quadraticCurveTo(7, 11.5, -2, 11); c.quadraticCurveTo(-12, 11, -14, 1); c.closePath(); }; gv(); c.fillStyle = '#4b2b2c'; c.fill(); c.save(); c.clip(); c.fillStyle = '#6a3a34'; c.beginPath(); c.ellipse(f * 5, -7, 12, 7, 0, 0, TAU); c.fill(); const p = 0.7 + 0.3 * Math.sin(t * 4); c.strokeStyle = `rgba(255,${Math.round(110 + p * 60)},45,${p})`; c.lineWidth = 2; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-15, 4); c.lineTo(-8, 5); c.lineTo(-5, 9); c.moveTo(15, 5); c.lineTo(9, 7); c.lineTo(6, 12); c.moveTo(-14, -6); c.lineTo(-10, -4); c.stroke(); c.restore(); gv(); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke();
      const x = f * 3.5; c.fillStyle = '#fff1d6'; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(x + d * 5, -2, 4.2, 5, 0, 0, TAU); c.fill(); } this.gozler(c, x + f * 0.9, -1.6, 5, 2.2, t, 0.2, f, INK); c.strokeStyle = '#ffb469'; c.lineWidth = 2; c.beginPath(); if (e.it) { c.moveTo(x - 3, 6.4); c.lineTo(x + 3, 6.4); } else c.arc(x, 4, 3.2, 0.3, Math.PI - 0.3); c.stroke(); c.restore();
      if (Math.random() < 0.13 * k) this.sac(Q.x + 13 + (Math.random() - 0.5) * 14, Q.y - 2, 1, ['#ffcf6a', '#ff8a3a'], { a: -Math.PI / 2, sp: 0.9, v: 1.1, g: -0.02, r: 1.8, d: 0.028 });
    }
    ciy(c, Q, e, t, k) { // çiy damlası, başında yaprak
      const { sx, sy, a, kos } = this.durus(e, 1, k), f = a.yuz, bob = kos ? Math.abs(Math.sin(a.run * 2)) * 2.4 : Math.sin(t * 2.2 + 1) * 0.7; this.lamba(Q.x + 13, Q.y + 14, 150, 0.88, '#5cc2f2');
      c.save(); c.translate(Q.x + PW / 2, Q.y + PH); c.scale(sx, sy); c.rotate(e.g ? 0 : e.vx * 0.025); this.ayak(c, a, kos, e, '#1d4c7c', 5); c.translate(0, -16 - bob); const w = Math.sin(t * 5 + a.run) * 0.8, sa = -e.vx * 1.4;
      const gv = () => { c.beginPath(); c.moveTo(sa * 0.7, -19); c.bezierCurveTo(4 + sa * 0.3, -12, 14.5 + w, -8, 14.5, 1); c.bezierCurveTo(14.5, 9, 8, 12.5, 0, 12.5); c.bezierCurveTo(-8, 12.5, -14.5, 9, -14.5, 1); c.bezierCurveTo(-14.5 - w, -8, -4 + sa * 0.3, -12, sa * 0.7, -19); c.closePath(); }; gv(); const g = c.createLinearGradient(0, -18, 0, 13); g.addColorStop(0, '#c9f3fd'); g.addColorStop(0.55, '#62c3ec'); g.addColorStop(1, '#2f86cc'); c.fillStyle = g; c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(-8, -2, 2.6, 6, 0.35, 0, TAU); c.fill(); c.fillStyle = 'rgba(20,70,140,.25)'; c.beginPath(); c.ellipse(0, 12 + w, 16, 5, 0, 0, TAU); c.fill(); c.restore(); gv(); c.strokeStyle = '#1d4c7c'; c.lineWidth = 2.4; c.stroke();
      c.save(); c.translate(sa * 0.7, -18); c.rotate(-0.35 * f + sa * 0.05 + Math.sin(t * 3) * 0.06 - (e.g ? 0 : e.vy * 0.03)); c.strokeStyle = '#3c6b34'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, 2); c.lineTo(0, -4); c.stroke(); for (const d of [-1, 1]) { c.fillStyle = d > 0 ? '#8fcf5e' : '#6fb24c'; c.strokeStyle = '#2f5a2c'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -4); c.quadraticCurveTo(d * 6, -13, d * 15, -7); c.quadraticCurveTo(d * 8, -0.5, 0, -4); c.fill(); c.stroke(); } c.restore();
      const x = f * 3.5; this.gozler(c, x, -1, 5, 2.5, t, 0.6, f, '#15324f'); c.fillStyle = 'rgba(255,150,170,.75)'; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(x + d * 9, 3.6, 2.5, 1.7, 0, 0, TAU); c.fill(); } c.strokeStyle = '#15324f'; c.lineWidth = 1.9; c.beginPath(); if (e.it) { c.moveTo(x - 3, 5); c.lineTo(x + 3, 5); } else if (!e.g && e.vy < 0) c.arc(x, 5, 2, 0, TAU); else c.arc(x, 3, 2.8, 0.35, Math.PI - 0.35); c.stroke(); c.restore();
    }
    etiket(c, Q, i, k, info) {
      const x = Q.x + 13, y = Q.y - (i ? 22 : 28), nm = info.names && info.names[i]; if (nm && info.tag > 0) { c.globalAlpha = Math.min(1, info.tag); c.font = '700 15px "Bricolage Grotesque", sans-serif'; c.textAlign = 'center'; c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = 'rgba(25,16,30,.85)'; c.strokeText(nm, x, y); c.fillStyle = '#fffaf0'; c.fillText(nm, x, y); c.globalAlpha = 1; }
      const q = this.tep[i]; if (!q) return; q.t += k / 60; if (q.t > 2.4) { this.tep[i] = null; return; } const s = Math.min(1, q.t * 7) * (q.t > 2.1 ? (2.4 - q.t) / 0.3 : 1); c.save(); c.translate(x, y - 24); c.scale(s, s); root.drawEmote(c, q.n, 24); c.restore();
    }
  }
  root.KozCiyView = View;
})(window);
