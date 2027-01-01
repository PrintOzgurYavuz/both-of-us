// Çatı Golfü çizim takımı: renk, doku, kiremit, top, şemsiye, oyuncular ve küçük eşya. Hepsi dünya biriminde çizer.
(function (root) {
  const TAU = Math.PI * 2, cl = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, yum = (t) => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); };
  const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const rastgele = (n) => { let r = (n * 2654435761) >>> 0 || 1; return () => { r = (r + 0x6d2b79f5) >>> 0; let t = Math.imul(r ^ (r >>> 15), 1 | r); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const ayir = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const kar = (a, b, t) => { const p = ayir(a), q = ayir(b); return '#' + [0, 1, 2].map((i) => Math.round(cl(lerp(p[i], q[i], t), 0, 255)).toString(16).padStart(2, '0')).join(''); };
  const say = (h, a) => { const p = ayir(h); return `rgba(${p[0]},${p[1]},${p[2]},${a})`; };
  const YAZI = '"Bricolage Grotesque",system-ui,sans-serif';
  // oyuncular: Nar düz kırmızı, beyaz kuşak; Çivit mavi, beyaz benek
  const TK = [{ ad: 'Nar', iyelik: "Nar'ın", ana: '#d3213f', koyu: '#8f1029', acik: '#ff7d86', palto: '#a81a35', pan: '#3a2b33', sac: '#2a1c1a' }, { ad: 'Çivit', iyelik: "Çivit'in", ana: '#2367cf', koyu: '#133d86', acik: '#8fc0ff', palto: '#1d4f9f', pan: '#2b2f45', sac: '#5a3a22' }];

  const yol = (c, P, kapa) => { c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); if (kapa) c.closePath(); };
  const kutu = (c, x, y, w, h, r = 2) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const elips = (c, x, y, a, b) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); };

  // ---------- yüzey şeritleri: topun bastığı çizgi y = 0, şerit biraz arkaya (yukarı) ve öne (aşağı) taşar ----------
  function serit(c, a, b, m, R, T) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < 1) return; c.save(); c.translate(a[0], a[1]); c.rotate(Math.atan2(dy, dx));
    if (m === 'k') {
      c.fillStyle = 'rgba(40,14,10,.5)'; c.fillRect(-1, 9, l + 2, 6); c.fillStyle = '#6b2b1c'; c.fillRect(-1, -5, l + 2, 15);
      const n = Math.max(1, Math.round(l / 15)), w = l / n;
      for (let i = 0; i < n; i++) { const x = i * w, r = R(), t = r < 0.12 ? '#a8432a' : r < 0.3 ? '#d8703f' : r < 0.42 ? '#b9532f' : '#c95f36'; // yarım boru kiremit: arkaya giden sırt, önde ağzı
        c.fillStyle = t; c.beginPath(); c.moveTo(x + 1, 7); c.lineTo(x + 1, 0); c.quadraticCurveTo(x + w / 2, -6.5, x + w - 1, 0); c.lineTo(x + w - 1, 7); c.quadraticCurveTo(x + w / 2, 1.5, x + 1, 7); c.fill();
        c.fillStyle = 'rgba(255,206,150,.5)'; c.beginPath(); c.moveTo(x + 2, 0); c.quadraticCurveTo(x + w / 2, -6.2, x + w - 2, 0); c.quadraticCurveTo(x + w / 2, -3.2, x + 2, 0); c.fill();
        c.fillStyle = '#3c1711'; c.beginPath(); c.moveTo(x + 3, 9.5); c.quadraticCurveTo(x + w / 2, 1.5, x + w - 3, 9.5); c.fill(); if (R() < 0.05) { c.fillStyle = 'rgba(96,120,60,.75)'; c.beginPath(); c.ellipse(x + w / 2, 3, 5, 2.4, 0, 0, TAU); c.fill(); } }
    } else if (m === 's') {
      const g = c.createLinearGradient(0, -5, 0, 10); g.addColorStop(0, '#c4ced2'); g.addColorStop(0.35, '#8b99a0'); g.addColorStop(1, '#5a666d'); c.fillStyle = g; c.fillRect(0, -5, l, 14); c.fillStyle = 'rgba(30,36,42,.45)'; c.fillRect(0, 9, l, 4);
      for (let x = 4; x < l; x += 8) { c.fillStyle = 'rgba(35,44,52,.33)'; c.fillRect(x, -4, 2.4, 13); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x + 3, -4, 1.3, 13); if (R() < 0.12) { c.fillStyle = 'rgba(160,84,40,.4)'; c.fillRect(x - 2, 1 + R() * 4, 7, 8); } } c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(0, -1, l, 1.4);
    } else if (m === 'u') {
      c.fillStyle = '#6f7887'; c.fillRect(-0.5, -4, l + 1, 15); c.fillStyle = '#9aa5b3'; c.fillRect(-0.5, -4, l + 1, 5); c.fillStyle = 'rgba(235,242,248,.5)'; c.fillRect(-0.5, -0.5, l + 1, 1.3); c.fillStyle = '#4b5361'; c.fillRect(l - 1.4, -4, 2, 15);
    } else if (m === 'a') {
      c.fillStyle = '#5b3c22'; c.fillRect(0, -4, l, 14); for (let x = 0; x < l; x += 22) { c.fillStyle = R() < 0.5 ? '#a4733f' : '#946434'; c.fillRect(x + 0.6, -4, Math.min(21, l - x), 9.5); } c.fillStyle = 'rgba(255,228,180,.5)'; c.fillRect(0, -1, l, 1.3);
    } else if (m === 'b') {
      c.fillStyle = 'rgba(25,22,28,.35)'; c.fillRect(-2, 10, l + 4, 5); c.fillStyle = '#9b8f80'; c.fillRect(-3, -5, l + 6, 16); c.fillStyle = '#c9bda9'; c.fillRect(-3, -5, l + 6, 6.5); c.fillStyle = '#e9dfca'; c.fillRect(-3, -0.8, l + 6, 1.8);
      for (let x = 10 + R() * 14; x < l; x += 30) { c.fillStyle = 'rgba(70,58,50,.32)'; c.fillRect(x, -5, 1.1, 16); } for (let i = 0; i < l / 16; i++) { c.fillStyle = R() < 0.5 ? 'rgba(80,66,54,.16)' : 'rgba(255,250,235,.25)'; c.fillRect(R() * l, 2 + R() * 7, 2 + R() * 7, 1.6); }
    } else if (m === 'c') { c.fillStyle = 'rgba(160,215,222,.6)'; c.fillRect(0, -3, l, 6); c.fillStyle = '#39474a'; c.fillRect(0, 3, l, 3); }
    else if (m === 't') { c.fillStyle = '#8a6a55'; c.fillRect(0, -2, l, 7); }
    c.restore();
  }
  function tugla(c, x, y, w, h, R, renk = '#a3563d', koyu = '#8a4431') { // tuğla örgü
    c.fillStyle = '#c0a48c'; c.fillRect(x, y, w, h); for (let j = 0, k = 0; j < h; j += 7, k++) for (let i = k % 2 ? -7 : 0; i < w; i += 14) { const a = Math.max(0, i), b = Math.min(w, i + 13); if (b <= a) continue; c.fillStyle = kar(renk, koyu, R()); c.fillRect(x + a, y + j, b - a, Math.min(6, h - j)); }
  }

  // ---------- top ----------
  function topCiz(c, k, x, y, r, a = 0, gece = 0) {
    const t = TK[k]; c.save(); c.translate(x, y); if (gece) { c.fillStyle = `rgba(255,244,214,${0.16 * gece})`; c.beginPath(); c.arc(0, 0, r * 1.9, 0, TAU); c.fill(); }
    c.fillStyle = '#fff6e4'; c.beginPath(); c.arc(0, 0, r + 1.7, 0, TAU); c.fill(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.save(); c.clip(); c.fillStyle = t.ana; c.fillRect(-r, -r, 2 * r, 2 * r); c.rotate(a); c.fillStyle = '#fffaf0';
    if (k === 0) c.fillRect(-r, -r * 0.3, 2 * r, r * 0.6); else for (const [u, v] of [[0, 0], [0.62, 0.2], [-0.5, 0.45], [-0.45, -0.5], [0.3, -0.68], [0.18, 0.75]]) { c.beginPath(); c.arc(u * r, v * r, r * 0.2, 0, TAU); c.fill(); }
    c.rotate(-a); c.fillStyle = 'rgba(20,8,20,.28)'; c.beginPath(); c.arc(-r * 0.28, -r * 0.34, r * 1.25, 0, TAU); c.rect(r * 2, -r * 2, -r * 4, r * 4); c.fill('evenodd'); c.restore(); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-r * 0.36, -r * 0.42, r * 0.26, r * 0.16, -0.7, 0, TAU); c.fill(); c.restore();
  }

  // ---------- şemsiye: açık 0..1; sapı aşağı, ucu yukarı; boy ~46 ----------
  function semsiye(c, k, acik, boy = 46) {
    const t = TK[k]; c.lineCap = 'round'; c.strokeStyle = '#4a2f1d'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(0, -boy); c.lineTo(0, -3); c.arc(3.6, -3, 3.6, Math.PI, 0.35, true); c.stroke(); c.strokeStyle = '#d8d2c4'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -boy - 5); c.lineTo(0, -boy + 2); c.stroke();
    if (acik > 0.05) { const w = 27 * acik, y = -boy + 15 - 3 * acik; c.fillStyle = t.ana; c.beginPath(); c.moveTo(-w, y); c.quadraticCurveTo(-w * 0.85, -boy - 1, 0, -boy - 2); c.quadraticCurveTo(w * 0.85, -boy - 1, w, y); for (let i = 3; i >= 0; i--) { const a = -w + (i * w) / 2, b = a + w / 2; c.quadraticCurveTo((a + b) / 2, y - 6, a, y); } c.fill();
      c.fillStyle = k ? '#eaf2ff' : t.koyu; for (const s of k ? [-0.5, 0.5] : [-1, 1]) { c.beginPath(); c.moveTo(0, -boy - 2); c.quadraticCurveTo(s * w * 0.42, -boy + 2, s * w * (k ? 0.5 : 1), y); c.quadraticCurveTo(s * w * (k ? 0.25 : 0.75), y - 6, s * w * (k ? 0.02 : 0.5), y - (k ? 1 : 0)); c.fill(); }
      c.strokeStyle = 'rgba(20,10,20,.25)'; c.lineWidth = 1; for (const s of [-0.5, 0, 0.5]) { c.beginPath(); c.moveTo(0, -boy - 2); c.quadraticCurveTo(s * w * 0.9, -boy + 1, s * w, y); c.stroke(); } }
    else { c.fillStyle = t.ana; c.beginPath(); c.moveTo(0, -boy - 1); c.quadraticCurveTo(5.5, -boy + 9, 3.4, -boy + 25); c.lineTo(-3.4, -boy + 25); c.quadraticCurveTo(-5.5, -boy + 9, 0, -boy - 1); c.fill(); c.fillStyle = k ? '#eaf2ff' : t.koyu; c.fillRect(-3.8, -boy + 15, 7.6, 2.4); }
  }
  // oyuncu: (x, y) ayak ucu, yon 1 sağa bakar. poz: { don: sopa açısı, ac: şemsiye açıklığı, uc: uçuyor, e: duygu }
  function kisi(c, k, x, y, yon, t, o = {}) {
    const T = TK[k], uc = o.uc || 0, nef = Math.sin(t * 2.3 + k * 2) * 0.7, eg = o.eg || 0; c.save(); c.translate(x, y); if (!uc) { c.fillStyle = 'rgba(20,12,24,.28)'; elips(c, 0, 0, 12, 2.6); c.fill(); } c.scale(yon, 1); c.lineCap = c.lineJoin = 'round';
    const bac = uc ? Math.sin(t * 5 + k) * 3 : 0; if (uc) c.rotate((o.yat || 0) * 0.22); c.strokeStyle = T.pan; c.lineWidth = 5.4; c.beginPath(); c.moveTo(-2.5, -19); c.lineTo(-5 - bac, uc ? -5 : -2); c.moveTo(2.5, -19); c.lineTo(5 + bac * 0.5, uc ? -3 : -2); c.stroke(); c.strokeStyle = '#f2e7d2'; c.lineWidth = 4.4; c.beginPath(); c.moveTo(-5 - bac, uc ? -3.5 : -1.8); c.lineTo(-2 - bac, uc ? -3 : -1.8); c.moveTo(5 + bac * 0.5, uc ? -1.5 : -1.8); c.lineTo(8.5 + bac * 0.5, uc ? -1 : -1.8); c.stroke();
    c.save(); c.translate(0, -18); c.rotate(eg * 0.3); const sh = -19 + nef * 0.5;
    // arka kol, sopa, gövde, baş, ön kol
    const el = uc ? [4, sh - 10] : o.don < -0.7 ? [-1 + Math.max(0, 2.5 + o.don) * 5, sh + 1 + Math.max(0, 2.5 + o.don) * 6] : [9 + eg * 3, sh + 13], kol = (x0) => { c.strokeStyle = kar(T.palto, '#000000', x0 < 0 ? 0.28 : 0.06); c.lineWidth = 5; c.beginPath(); c.moveTo(x0, sh + 4); c.quadraticCurveTo(x0 + 5, sh + 9, el[0], el[1]); c.stroke(); };
    const semsiye2 = () => { c.rotate(Math.PI - (o.don || 0)); c.translate(0, 7); semsiye(c, k, 0, 30); };
    kol(-3); c.save(); c.translate(el[0], el[1]); if (uc) { c.rotate(-(o.yat || 0) * 0.18); c.translate(0, 4); semsiye(c, k, o.ac === undefined ? 1 : o.ac); } else { semsiye2(); } c.restore();
    c.fillStyle = T.palto; c.beginPath(); c.moveTo(-6, sh); c.quadraticCurveTo(0, sh - 3, 6, sh); c.quadraticCurveTo(9, -8, 9.5, 4); c.quadraticCurveTo(0, 7, -9.5, 4); c.quadraticCurveTo(-9, -8, -6, sh); c.fill(); c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.moveTo(2, sh - 1); c.lineTo(6, sh); c.quadraticCurveTo(9, -8, 9.5, 4); c.lineTo(4, 5.4); c.fill();
    c.fillStyle = k ? '#f0c84c' : '#f3e6cf'; c.beginPath(); c.moveTo(-6, sh - 1); c.quadraticCurveTo(0, sh + 5, 6.5, sh - 1); c.lineTo(6, sh + 3.5); c.quadraticCurveTo(0, sh + 8, -6, sh + 3); c.fill(); c.beginPath(); c.moveTo(-5, sh + 1); c.quadraticCurveTo(-13 - (uc ? 7 : 0), sh + 2 + Math.sin(t * 4 + k) * 2, -15 - (uc ? 8 : 0), sh + 7 + Math.sin(t * 4 + k) * 3); c.lineTo(-11, sh + 9); c.quadraticCurveTo(-8, sh + 6, -3, sh + 5); c.fill(); if (!uc && (o.don < -0.7 || o.don > 2)) { c.save(); c.translate(el[0], el[1]); semsiye2(); c.restore(); }
    c.translate(0.8, sh - 8.5); c.rotate(eg * 0.15 + (o.bas || 0)); c.fillStyle = '#f0c4a0'; c.beginPath(); c.arc(0, 0, 7.6, 0, TAU); c.fill(); c.fillStyle = '#e8ab88'; c.beginPath(); c.arc(7.6, 1, 1.8, 0, TAU); c.fill(); c.fillStyle = T.sac;
    if (k === 0) { c.beginPath(); c.arc(0, 0, 8.2, Math.PI * 0.75, Math.PI * 1.88); c.quadraticCurveTo(1, -3.5, -3.5, 5.5); c.fill(); c.beginPath(); c.arc(-7, -6.5, 4, 0, TAU); c.fill(); } else { c.beginPath(); c.arc(0, -0.6, 8.3, Math.PI * 0.86, Math.PI * 1.95); c.quadraticCurveTo(2, -3, -4.2, 2); c.fill(); c.fillStyle = '#f0c84c'; c.beginPath(); c.arc(0, -3, 8.6, Math.PI * 1.02, Math.PI * 1.98); c.fill(); c.fillRect(4, -5, 8, 2.4); }
    c.fillStyle = '#2a1b1e'; if (o.e === 1) { c.strokeStyle = '#2a1b1e'; c.lineWidth = 1.3; c.beginPath(); c.arc(3.6, 0, 1.6, Math.PI, 0); c.stroke(); c.beginPath(); c.arc(4, 2.6, 2.2, 0.1, Math.PI - 0.4); c.stroke(); } else { c.beginPath(); c.arc(3.8, -0.4, 1.15, 0, TAU); c.fill(); c.strokeStyle = '#2a1b1e'; c.lineWidth = 1.1; c.beginPath(); if (o.e === 2) { c.arc(4.6, 5, 1.8, Math.PI * 1.15, Math.PI * 1.9); } else { c.moveTo(3.4, 3.6); c.lineTo(5.6, 3.4); } c.stroke(); }
    c.restore(); c.restore(); c.save(); c.translate(x, y); c.scale(yon, 1); if (!uc) { c.translate(0, -18); c.rotate(eg * 0.3); kol(3); } c.restore();
  }

  function marti(c, x, y, s, t) { const k = Math.sin(t * 5.2) * 0.7 + 0.15; c.save(); c.translate(x, y); c.scale(s, Math.abs(s)); c.fillStyle = '#f7f4ee'; c.beginPath(); c.moveTo(-7, 0); c.quadraticCurveTo(0, -3.6, 8, -0.6); c.lineTo(10, 0.2); c.quadraticCurveTo(2, 3.2, -7, 0); c.fill(); c.fillStyle = '#e9a63a'; c.fillRect(9, -0.6, 2.4, 1.2); c.strokeStyle = '#d6dade'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -1.4); c.quadraticCurveTo(-3, -8 * k - 2, -12, -11 * k); c.moveTo(1, -1.4); c.quadraticCurveTo(5, -8 * k - 2, 13, -9 * k); c.stroke(); c.strokeStyle = '#41484f'; c.beginPath(); c.moveTo(-10.5, -9.8 * k); c.lineTo(-12.5, -11.4 * k); c.moveTo(11.5, -8 * k); c.lineTo(13.5, -9.4 * k); c.stroke(); c.restore(); }
  function guvercin(c, x, y, yon, t, uc) {
    c.save(); c.translate(x, y); c.scale(yon, 1); c.fillStyle = '#7e8796'; if (uc) { const k = Math.sin(t * 22); c.beginPath(); c.ellipse(0, -6, 8, 4, -0.3, 0, TAU); c.fill(); c.fillStyle = '#aab3c0'; c.beginPath(); c.moveTo(-2, -7); c.lineTo(-7, -7 - 13 * k); c.lineTo(4, -7); c.fill(); c.fillStyle = '#4f7d78'; c.beginPath(); c.arc(7, -9, 2.9, 0, TAU); c.fill(); }
    else { const g = Math.sin(t * 3.1) > 0.75 ? 5 : 0; c.beginPath(); c.ellipse(0, -7, 8.5, 5.4, -0.25, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-6, -8); c.lineTo(-14, -4.4); c.lineTo(-6, -4); c.fill(); c.fillStyle = '#5b6473'; c.fillRect(-6, -8, 7, 1.6); c.fillRect(-5, -5.4, 6, 1.5); c.fillStyle = '#4f7d78'; c.beginPath(); c.moveTo(3, -10); c.lineTo(8 + g, -14 + g * 1.9); c.lineTo(9 + g * 0.4, -6); c.fill(); c.fillStyle = '#69727f'; c.beginPath(); c.arc(7.4 + g, -14 + g * 1.9, 3.2, 0, TAU); c.fill(); c.fillStyle = '#e7d9c0'; c.fillRect(10 + g, -14.4 + g * 1.9, 3, 1.4); c.fillStyle = '#e2672c'; c.beginPath(); c.arc(8.4 + g, -14.6 + g * 1.9, 0.9, 0, TAU); c.fill(); c.strokeStyle = '#c4584a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-1, -2); c.lineTo(-1, 0); c.moveTo(2, -2); c.lineTo(2, 0); c.stroke(); } c.restore();
  }
  function kedi(c, x, y, yon, t, renk, hal) { // hal 0 uyur, 1 bakar, 2 pati atar
    c.save(); c.translate(x, y); c.scale(yon, 1); c.fillStyle = renk; c.strokeStyle = renk; c.lineCap = 'round'; const n = Math.sin(t * 1.6) * 0.5;
    if (hal === 0) { c.beginPath(); c.ellipse(0, -7 - n * 0.4, 15, 7.6 + n * 0.4, 0, 0, TAU); c.fill(); c.lineWidth = 5; c.beginPath(); c.moveTo(-13, -5); c.quadraticCurveTo(-10, 1, 4, -2.5); c.stroke(); c.beginPath(); c.arc(11, -7.4, 6, 0, TAU); c.fill(); c.beginPath(); c.moveTo(7, -11); c.lineTo(7.4, -17); c.lineTo(11, -13); c.moveTo(12, -13); c.lineTo(15.6, -16.4); c.lineTo(16, -10); c.fill(); c.strokeStyle = 'rgba(30,18,16,.7)'; c.lineWidth = 1.1; c.beginPath(); c.arc(12.8, -7.4, 1.8, 0.2, Math.PI - 0.2); c.stroke(); }
    else { const p = hal === 2 ? 1 : 0; c.beginPath(); c.moveTo(-11, 0); c.quadraticCurveTo(-14, -17, 2, -20); c.quadraticCurveTo(10, -18, 8, 0); c.fill(); c.lineWidth = 4.4; c.beginPath(); c.moveTo(-9, -3); c.quadraticCurveTo(-21, -4, -19 + n * 4, -17); c.stroke(); c.lineWidth = 4.8; c.beginPath(); c.moveTo(6, -12); if (p) c.quadraticCurveTo(14, -16, 20, -9); else c.lineTo(7.5, -1); c.stroke(); c.beginPath(); c.arc(7, -24, 7, 0, TAU); c.fill(); c.beginPath(); c.moveTo(1.6, -28); c.lineTo(1.4, -35.5); c.lineTo(6.6, -30.4); c.moveTo(8, -30.6); c.lineTo(12.6, -35.4); c.lineTo(13.4, -27); c.fill(); c.fillStyle = '#f4dc62'; elips(c, 9.4, -24.6, 1.7, 2.1); c.fill(); elips(c, 4.6, -24.6, 1.6, 2.1); c.fill(); c.fillStyle = '#1c1213'; c.fillRect(9.2, -26.2, 0.9, 3.2); c.fillRect(4.4, -26.2, 0.9, 3.2); }
    c.fillStyle = 'rgba(255,250,240,.0)'; c.restore();
  }
  // yazı: koyu kenarlı
  function yaz(c, t, x, y, b, renk, o = {}) { c.font = `${o.k || 800} ${b}px ${YAZI}`; c.textAlign = o.a || 'left'; c.textBaseline = o.bl || 'alphabetic'; if (o.ken) { c.strokeStyle = o.ken; c.lineWidth = o.kw || b * 0.22; c.lineJoin = 'round'; c.strokeText(t, x, y); } c.fillStyle = renk; c.fillText(t, x, y); }

  root.CatiCizim = { TAU, cl, lerp, yum, tuval, rastgele, ayir, kar, say, YAZI, TK, yol, kutu, elips, serit, tugla, topCiz, semsiye, kisi, marti, guvercin, kedi, yaz };
})(window);
