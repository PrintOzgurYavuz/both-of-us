// Kiracılar: çizim alfabesi. Mürekkep çizgili guaj; ışık hep sol üstten.
(function (root) {
  const INK = '#2b2226', TAU = Math.PI * 2, rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), hex = (a) => '#' + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const kar = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); }, koyu = (h, t) => kar(h, '#1c1420', t), acik = (h, t) => kar(h, '#fff6e0', t), saydam = (h, a) => { const [r, g, b] = rgb(h); return `rgba(${r},${g},${b},${a})`; };
  const rast = (t) => { let h = (t * 2654435761) >>> 0 || 7; return () => { h = (h + 0x6D2B79F5) >>> 0; let x = h; x = Math.imul(x ^ x >>> 15, x | 1); x ^= x + Math.imul(x ^ x >>> 7, x | 61); return ((x ^ x >>> 14) >>> 0) / 4294967296; }; };
  const tuval = (w, h) => { const k = document.createElement('canvas'); k.width = Math.max(1, Math.ceil(w)); k.height = Math.max(1, Math.ceil(h)); return k; };
  const kut = (c, x, y, w, h, r = 0) => { c.beginPath(); if (r) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }, yol = (c, p, kapa) => { c.beginPath(); for (let i = 0; i < p.length; i += 2) i ? c.lineTo(p[i], p[i + 1]) : c.moveTo(p[i], p[i + 1]); if (kapa) c.closePath(); };
  const dol = (c, f, s, lw = 1.6) => { if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s === 1 ? INK : s; c.lineWidth = lw; c.stroke(); } };
  const K = (c, x, y, w, h, f, s, r, lw) => { kut(c, x, y, w, h, r); dol(c, f, s, lw); }, D = (c, x, y, r, f, s, lw) => { c.beginPath(); c.arc(x, y, r, 0, TAU); dol(c, f, s, lw); }, E = (c, x, y, a, b, f, s, lw, d = 0) => { c.beginPath(); c.ellipse(x, y, a, b, d, 0, TAU); dol(c, f, s, lw); }, Y = (c, p, f, s, lw) => { yol(c, p, !!f); dol(c, f, s, lw); }, C = (c, p, s = INK, lw = 1.6) => { yol(c, p); c.strokeStyle = s; c.lineWidth = lw; c.stroke(); };
  const egri = (c, p, s = INK, lw = 1.6) => { c.beginPath(); c.moveTo(p[0], p[1]); if (p.length === 6) c.quadraticCurveTo(p[2], p[3], p[4], p[5]); else c.bezierCurveTo(p[2], p[3], p[4], p[5], p[6], p[7]); if (s) { c.strokeStyle = s; c.lineWidth = lw; c.stroke(); } };
  const lin = (c, x0, y0, x1, y1, ...d) => { const g = c.createLinearGradient(x0, y0, x1, y1); d.forEach((v, i) => g.addColorStop(Array.isArray(v) ? v[0] : i / (d.length - 1), Array.isArray(v) ? v[1] : v)); return g; }, isin = (c, x, y, r, ...d) => { const g = c.createRadialGradient(x, y, 0, x, y, r); d.forEach((v, i) => g.addColorStop(Array.isArray(v) ? v[0] : i / (d.length - 1), Array.isArray(v) ? v[1] : v)); return g; };
  let gren = null; // kâğıt greni: bir kez üretilir, desen olarak basılır
  const doku = (c, x, y, w, h, a = 0.5) => { if (!gren) { gren = tuval(256, 256); const g = gren.getContext('2d'), im = g.createImageData(256, 256), r = rast(5); for (let i = 0; i < 65536; i++) { const v = r(), b = v > 0.5 ? 255 : 0; im.data.set([b, b, b, Math.abs(v - 0.5) * 34], i * 4); } g.putImageData(im, 0, 0); const q = rast(9); g.strokeStyle = 'rgba(60,40,30,.07)'; for (let i = 0; i < 60; i++) { const px = q() * 256, py = q() * 256; g.beginPath(); g.moveTo(px, py); g.lineTo(px + 8 + q() * 20, py + q() * 4 - 2); g.stroke(); } } c.save(); c.globalAlpha *= a; c.fillStyle = c.createPattern(gren, 'repeat'); c.fillRect(x, y, w, h); c.restore(); };
  const SANS = '"Bricolage Grotesque", "Segoe UI", sans-serif', SERIF = 'Georgia, "Times New Roman", serif';
  const yaz = (c, t, x, y, b = 20, f = INK, o = {}) => { c.font = `${o.it ? 'italic ' : ''}${o.k || 600} ${b}px ${o.s ? SERIF : SANS}`; c.fillStyle = f; c.textAlign = o.h || 'left'; c.textBaseline = o.v || 'alphabetic'; if (o.en) { let g = b; while (c.measureText(t).width > o.en && g > 12) { g -= 0.5; c.font = `${o.it ? 'italic ' : ''}${o.k || 600} ${g}px ${o.s ? SERIF : SANS}`; } } c.fillText(t, x, y); return c.measureText(t).width; };
  const sar = (c, t, en) => { const o = []; let s = ''; for (const w of t.split(' ')) { const d = s ? s + ' ' + w : w; if (s && c.measureText(d).width > en) { o.push(s); s = w; } else s = d; } if (s) o.push(s); return o; };
  const paraf = (c, t, x, y, en, b = 20, f = INK, o = {}) => { c.font = `${o.it ? 'italic ' : ''}${o.k || 500} ${b}px ${o.s ? SERIF : SANS}`; const l = sar(c, t, en); l.forEach((s, i) => yaz(c, s, x, y + i * (o.ar || b * 1.3), b, f, o)); return l.length * (o.ar || b * 1.3); };
  const yum = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t)), kis = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  // ----- yolların simgeleri: renk + biçim. 0 ses, 1 koku, 2 su, 3 güneş, 4 adım, 5 balkon (kedi). s: yarıçap -----
  const YR = ['#8e3b2f', '#5f7030', '#2f6f8f', '#c98a1b', '#5b4a7a', '#3c3438'];
  function simge(c, i, x, y, s, f = YR[i]) {
    c.save(); c.translate(x, y); c.scale(s / 10, s / 10); c.lineCap = c.lineJoin = 'round'; c.fillStyle = c.strokeStyle = f; c.lineWidth = 2.2;
    if (i === 0) { Y(c, [-9, -3.4, -5, -3.4, 0, -8, 0, 8, -5, 3.4, -9, 3.4], f); for (const r of [4.6, 8.8]) { c.beginPath(); c.arc(1, 0, r, -0.85, 0.85); c.stroke(); } }
    else if (i === 1) for (const k of [-6, 0, 6]) { c.beginPath(); c.moveTo(k, 8.4); c.bezierCurveTo(k - 6, 3, k + 6, -2.5, k, -8.4); c.stroke(); }
    else if (i === 2) { c.beginPath(); c.moveTo(0, -9.4); c.bezierCurveTo(4, -3.4, 7.2, 0, 7.2, 3.2); c.arc(0, 3, 7.2, 0.03, Math.PI - 0.03); c.bezierCurveTo(-7.2, 0, -4, -3.4, 0, -9.4); c.fill(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.7; c.beginPath(); c.arc(0, 3, 4.2, 1.9, 2.9); c.stroke(); }
    else if (i === 3) { D(c, 0, 0, 4.7, f); for (let k = 0; k < 8; k++) { const a = k * TAU / 8; C(c, [Math.cos(a) * 7, Math.sin(a) * 7, Math.cos(a) * 9.8, Math.sin(a) * 9.8], f, 2.1); } }
    else if (i === 4) for (const [dx, dy, d] of [[-4.4, 3.4, -0.18], [4.4, -3.4, 0.18]]) { c.save(); c.translate(dx, dy); c.rotate(d); E(c, 0, -2.6, 2.9, 4, f); E(c, 0.2, 4.1, 2.2, 2.3, f); c.restore(); }
    else { E(c, 0, 2.2, 7.6, 6.4, f); Y(c, [-7, -1, -6.6, -9, -1.6, -4], f); Y(c, [7, -1, 6.6, -9, 1.6, -4], f); D(c, -2.8, 1.2, 1.15, '#f4e6c4'); D(c, 2.8, 1.2, 1.15, '#f4e6c4'); }
    c.restore();
  }
  // Dilim simgeleri: 0 sabah (ufukta yarım güneş, yukarı), 1 öğle (tam güneş), 2 akşam (batan), 3 gece (ay)
  function saat(c, z, x, y, s, f = INK) {
    c.save(); c.translate(x, y); c.scale(s / 10, s / 10); c.lineCap = 'round'; c.strokeStyle = c.fillStyle = f; c.lineWidth = 2; z %= 4;
    if (z === 3) { c.beginPath(); c.arc(0, 0, 8, 0.9, 5.0); c.quadraticCurveTo(-3.4, 1, 5, 6.2); c.fill(); D(c, 5.6, -4.6, 1.5, f); }
    else if (z === 1) { D(c, 0, 0, 4.6, f); for (let k = 0; k < 8; k++) { const a = k * TAU / 8; C(c, [Math.cos(a) * 7, Math.sin(a) * 7, Math.cos(a) * 9.6, Math.sin(a) * 9.6], f, 2); } }
    else { c.beginPath(); c.arc(0, 4, 5.4, Math.PI, 0); c.fill(); C(c, [-9.4, 7, 9.4, 7], f, 2); if (z === 0) for (const a of [-2.5, -1.57, -0.64]) C(c, [Math.cos(a) * 7.6, 4 + Math.sin(a) * 7.6, Math.cos(a) * 10.4, 4 + Math.sin(a) * 10.4], f, 2); else { C(c, [0, -9.4, 0, -4.4], f, 2); Y(c, [-3, -6, 0, -3, 3, -6], null, f, 2); } }
    c.restore();
  }
  // Anahtar: kol 0 yuvarlak pirinç başlı, kol 1 köşeli çelik başlı
  function anahtar(c, kol, x, y, s, r = 0) {
    c.save(); c.translate(x, y); c.rotate(r); c.scale(s / 10, s / 10); const f = kol ? '#9fb0b8' : '#d8a53c', k = koyu(f, 0.5); c.lineWidth = 1.2; c.lineJoin = 'round';
    K(c, -1.5, 2, 3, 15, f, k); K(c, 1.5, 12, 4, 2, f, k); K(c, 1.5, 15, 3, 2, f, k); if (kol) K(c, -5, -7, 10, 9, f, k, 1.5); else D(c, 0, -2, 5.6, f, k); if (kol) K(c, -2, -4.5, 4, 4, koyu(f, 0.65), null, 0.6); else D(c, 0, -2.4, 2.2, koyu(f, 0.65)); C(c, kol ? [-3.6, -5.6, 2, -5.6] : [-3.4, -4.4, -1.4, -6.2], acik(f, 0.6), 1); c.restore();
  }
  root.KiraciCizim = { INK, TAU, rgb, hex, kar, koyu, acik, saydam, rast, tuval, kut, yol, dol, K, D, E, Y, C, egri, lin, isin, doku, yaz, sar, paraf, yum, kis, simge, saat, anahtar, YR, SANS, SERIF };
})(window);
