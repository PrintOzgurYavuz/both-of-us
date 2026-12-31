// Parke çizimleri: ahşap damarı, karo, kordon kakması, çivi, küçük eşya parçaları. Hepsi kodla üretilir, dış dosya yok.
(function (root) {
  const TAU = Math.PI * 2, S = root.ParkeSim, cl = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), lerp = (a, b, t) => a + (b - a) * t, rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }, hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  // iki usta: gül ağacı (koyu kızıl, baklava kakma) ve limon ağacı (altın, yıldız kakma)
  const TK = [{ ad: 'Gül', agac: 'gül ağacı', ana: '#8c2f25', koyu: '#571811', acik: '#f0826a', yazi: '#ffd9c9' }, { ad: 'Limon', agac: 'limon ağacı', ana: '#dda43a', koyu: '#8a5a12', acik: '#f6d98c', yazi: '#f8e2a4' }];
  const AGAC = { gul: ['#8f3427', '#4a130e', '#b9543c', 1.25], limon: ['#dea63e', '#a8701c', '#f5cd74', 0.8], sahipsiz: ['#77736c', '#4c4944', '#94908a', 0.9], abanoz: ['#2b211c', '#120c0a', '#43342b', 0.8], mese: ['#b08d63', '#7f5f3c', '#cdb088', 1], kestane: ['#9c7450', '#694a2f', '#bd9670', 1.1], cam: ['#c39d6b', '#96703f', '#dcbf90', 1.25], disbudak: ['#b9a585', '#8c7859', '#d6c6a8', 0.95], ceviz: ['#6d4b34', '#3e271a', '#8d6749', 1.15], karaagac: ['#8b6f56', '#5b4533', '#ab8f73', 1.1], gri: ['#8d8070', '#5f5448', '#aa9d8b', 1] };
  // ---------- ahşap ----------
  const TB = new Float32Array(65536); for (let i = 0; i < 65536; i++) TB[i] = rnd(i * 0.731 + 5); const gurultu = (x, y) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v), t = (i, j) => TB[((i & 255) << 8) | (j & 255)]; return (t(a, b) * (1 - p) + t(a + 1, b) * p) * (1 - q) + (t(a, b + 1) * (1 - p) + t(a + 1, b + 1) * p) * q; };
  const DEPO = new Map();
  function ahsap(ad, n = 512) { // damarı yatay akan kare doku; [taban, koyu, açık, damar gücü]
    const k = ad + n; if (DEPO.has(k)) return DEPO.get(k); const [A, B, C, g] = AGAC[ad], a = hex(A), b = hex(B), d = hex(C), cv = tuval(n, n), c = cv.getContext('2d'), im = c.createImageData(n, n), D = im.data, o = ad.length * 37 + ad.charCodeAt(1), q = 512 / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const X = x * q, Y = y * q, bk = (gurultu(X * 0.006 + o, Y * 0.011) - 0.5) * 92 + (gurultu(X * 0.022, Y * 0.05 + o) - 0.5) * 13, yil = (Y + bk) * 0.075 * (0.8 + gurultu(o, Y * 0.01) * 0.5), r = yil - Math.floor(yil), halka = r < 0.78 ? r / 0.78 : 1 - (r - 0.78) / 0.22, lif = gurultu(X * 0.035, Y * 1.3 + o) - 0.5, goz = gurultu(X * 0.07 + o, Y * 1.9) > 0.8 ? 1 : 0, leke = gurultu(X * 0.012 + 9, Y * 0.02 + o) - 0.5;
      let v = (halka * halka * 0.62 - 0.2) * g + lif * 0.55 + goz * 0.2 * halka + leke * 0.35; v = v < -0.5 ? -0.5 : v > 1 ? 1 : v; const i = (y * n + x) * 4; for (let z = 0; z < 3; z++) D[i + z] = v > 0 ? lerp(a[z], b[z], v) : lerp(a[z], d[z], -v * 1.7); D[i + 3] = 255;
    }
    c.putImageData(im, 0, 0); DEPO.set(k, cv); return cv;
  }
  // dokudan döndürülmüş parça: (x, y) merkez, w × h, açı; tohum dokudan yer seçer
  function parca(c, ad, x, y, w, h, aci, toh, buyuk = 1) { const T = ahsap(ad), sw = Math.min(500, w / buyuk), sh = Math.min(500, h / buyuk); c.save(); c.translate(x, y); c.rotate(aci); c.drawImage(T, rnd(toh) * (511 - sw), rnd(toh + 0.37) * (511 - sh), sw, sh, -w / 2, -h / 2, w, h); c.restore(); }
  const cok = (c, l) => { c.beginPath(); l.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.closePath(); };
  // ---------- kordon kakması: her odanın kendi deseni ----------
  // t: kol boyunca (merkezden kenara) L uzunluk; genişlik G. Kol yukarı doğru çizilir, desen kenarda komşuyla tam birleşir.
  const KORDON = {
    baklava: { dis: '#20140e', ic: '#ecdcb8', ek: '#7b2a1c', ciz(c, L, g) { for (let i = 0; i < 3; i++) { const y = -(i + 0.5) * L / 3, r = L / 6; c.fillStyle = '#7b2a1c'; cok(c, [[0, y - r], [g * 0.3, y], [0, y + r], [-g * 0.3, y]]); c.fill(); c.fillStyle = '#ecdcb8'; cok(c, [[0, y - r * 0.4], [g * 0.12, y], [0, y + r * 0.4], [-g * 0.12, y]]); c.fill(); } } },
    zencirek: { dis: '#1d1a1c', ic: '#d9c79c', ek: '#2c4a48', ciz(c, L, g) { c.lineWidth = g * 0.13; c.strokeStyle = '#2c4a48'; for (const s of [-1, 1]) { c.beginPath(); for (let i = 0; i <= 18; i++) { const u = i / 18; c[i ? 'lineTo' : 'moveTo'](Math.cos(u * Math.PI * 3) * g * 0.2 * s, -u * L); } c.stroke(); } } },
    basamak: { dis: '#2a1a10', ic: '#e9d6ab', ek: '#3a2415', ciz(c, L, g) { c.fillStyle = '#3a2415'; for (let i = 0; i < 6; i++) { const y = -i * L / 6, s = i % 2 ? 1 : -1; c.fillRect(s > 0 ? 0 : -g * 0.3, y - L / 6, g * 0.3, L / 6); } } },
    pirinc: { dis: '#241708', ic: '#d3a045', ek: '#8a5c1a', gob: '#3a2208', ciz(c, L, g) { const q = c.createLinearGradient(-g * 0.3, 0, g * 0.3, 0); q.addColorStop(0, '#f7dc8f'); q.addColorStop(0.45, '#c8923a'); q.addColorStop(1, '#8a5c1a'); c.fillStyle = q; c.fillRect(-g * 0.3, -L, g * 0.6, L); c.fillStyle = 'rgba(70,40,8,.55)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(0, -(i + 0.5) * L / 6, g * 0.1, 0, TAU); c.fill(); } } },
    sedef: { dis: '#1b1618', ic: '#cfd8d2', ek: '#e9efe9', ciz(c, L, g) { for (let i = 0; i < 4; i++) { const y = -(i + 0.5) * L / 4; c.fillStyle = ['#f2f1e6', '#d5e3df', '#efe3e2', '#dfe8d9'][i]; c.fillRect(-g * 0.29, y - L / 8 + 0.6, g * 0.58, L / 4 - 1.2); c.fillStyle = 'rgba(30,24,28,.75)'; cok(c, [[0, y - g * 0.17], [g * 0.17, y], [0, y + g * 0.17], [-g * 0.17, y]]); c.fill(); } } },
  };
  function kordonKol(c, d, L, g) { // d: 0 yukarı, saat yönünde
    const K = KORDON[c.kordon || 'baklava']; c.save(); c.rotate(d * Math.PI / 2); c.fillStyle = K.dis; c.fillRect(-g / 2, -L, g, L); c.fillStyle = K.ic; c.fillRect(-g * 0.36, -L, g * 0.72, L); K.ciz(c, L, g); c.fillStyle = 'rgba(255,240,205,.16)'; c.fillRect(-g / 2, -L, g * 0.1, L); c.restore();
  }
  function kordon(c, m, s) { // merkeze göre
    if (!m) return; const g = s * 0.17, L = s / 2, K = KORDON[c.kordon || 'baklava']; c.fillStyle = 'rgba(20,8,2,.28)'; for (let d = 0; d < 4; d++) if (m >> d & 1) { c.save(); c.rotate(d * Math.PI / 2); c.fillRect(-g / 2 - 1.5, -L, g + 3, L); c.restore(); } for (let d = 0; d < 4; d++) if (m >> d & 1) kordonKol(c, d, L, g);
    const r = g * 0.72; c.save(); c.rotate(Math.PI / 4); c.fillStyle = K.dis; c.fillRect(-r, -r, r * 2, r * 2); c.fillStyle = K.ic; c.fillRect(-r * 0.76, -r * 0.76, r * 1.52, r * 1.52); c.fillStyle = K.gob || K.ek; c.fillRect(-r * 0.5, -r * 0.5, r, r); c.restore();
  }
  // bir, iki, üç, dört köşe dolar; yalnız beşte ortadaki, abanoz bileziğiyle kordon düğümünden ayrılır
  const CIVI = [[], [[-1, -1]], [[-1, -1], [1, 1]], [[-1, -1], [1, -1], [1, 1]], [[-1, -1], [1, -1], [1, 1], [-1, 1]], [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]]];
  function pul(c, x, y, r) { c.fillStyle = 'rgba(22,8,2,.5)'; c.beginPath(); c.arc(x + r * 0.2, y + r * 0.28, r * 1.12, 0, TAU); c.fill(); const g = c.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.08, x, y, r); g.addColorStop(0, '#fff3c4'); g.addColorStop(0.34, '#e8b95a'); g.addColorStop(0.8, '#a06c22'); g.addColorStop(1, '#5f3c0e'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  function civiler(c, n, s, buyuk = 1) { for (const [x, y] of CIVI[n] || []) { if (!x) { c.fillStyle = '#150a05'; c.beginPath(); c.arc(0, 0, s * 0.112, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,240,210,.55)'; c.lineWidth = Math.max(1, s * 0.014); c.stroke(); } pul(c, x * s * 0.335, y * s * 0.335, s * (x ? 0.06 : 0.07) * buyuk); } }
  // sahibin işlemesi: gülde ince fileto taraması, limonda abanoz benek. Renk seçilmese de ağaç ayrılır; karodan karoya kesintisiz sürer
  const DS = new Map();
  function desen(o, px) { px = Math.max(8, Math.round(px)); const k = o + ',' + px; let t = DS.get(k); if (t) return t; if (DS.size > 24) DS.clear(); t = tuval(px, px); const c = t.getContext('2d'); if (o === 1) { c.lineCap = 'butt'; for (const [r, d] of [['rgba(38,6,2,.55)', 1], ['rgba(255,208,184,.7)', 0]]) { c.strokeStyle = r; c.lineWidth = Math.max(1, px * 0.0135); c.beginPath(); for (let i = 1; i < 20; i++) { const a = (i - 0.5) * px / 10 + d * c.lineWidth; c.moveTo(a + 2, -2); c.lineTo(-2, a + 2); } c.stroke(); } } else if (o === 2) { for (let j = 0; j < 12; j++) for (let i = 0; i < 6; i++) { const x = (i + (j % 2 ? 0.75 : 0.25)) * px / 6, y = (j + 0.5) * px / 12, r = Math.max(0.9, px * 0.0155); c.fillStyle = 'rgba(255,240,190,.5)'; c.beginPath(); c.arc(x + r * 0.5, y + r * 0.6, r, 0, TAU); c.fill(); c.fillStyle = 'rgba(66,34,4,.85)'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } } DS.set(k, t); return t; }
  // sahibin biçiminde sayı levhası: gül yuvarlak, limon sekiz köşe
  function rozet(c, x, y, r, k, n, sil) {
    c.save(); c.translate(x, y); const yol = (q) => { c.beginPath(); if (k) { for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q * 1.06, Math.sin(a) * q * 1.06); } c.closePath(); } else c.arc(0, 0, q, 0, TAU); }; c.save(); c.translate(r * 0.12, r * 0.18); c.fillStyle = 'rgba(12,4,0,.5)'; yol(r * 1.08); c.fill(); c.restore(); c.fillStyle = '#1c0b05'; yol(r * 1.1); c.fill(); c.fillStyle = k ? '#f0c560' : '#8f2c21'; yol(r * 0.97); c.fill(); c.strokeStyle = k ? '#7a4a0c' : '#ffc9b4'; c.lineWidth = r * 0.07; yol(r * 0.82); c.stroke(); yaz(c, String(n), 0, r * 0.05, Math.round(r * 1.42), k ? '#2f1804' : '#fff2e2', { kal: 800 });
    if (sil) { c.fillStyle = 'rgba(20,8,3,.36)'; yol(r * 1.1); c.fill(); c.lineCap = 'round'; for (const [a, w] of [['#1c0b05', 0.3], ['#fff2da', 0.15]]) { c.strokeStyle = a; c.lineWidth = r * w; for (const [p, q] of [[-1.2, -0.62], [0.62, 1.2]]) { c.beginPath(); c.moveTo(r * p, -r * p * 0.8); c.lineTo(r * q, -r * q * 0.8); c.stroke(); } } } c.restore();
  }
  const PF = new Map(); function puf(renk) { let t = PF.get(renk); if (t) return t; t = tuval(48, 48); const c = t.getContext('2d'), r = hex(renk).join(), g = c.createRadialGradient(24, 24, 1, 24, 24, 24); g.addColorStop(0, `rgba(${r},.95)`); g.addColorStop(0.45, `rgba(${r},.5)`); g.addColorStop(1, `rgba(${r},0)`); c.fillStyle = g; c.fillRect(0, 0, 48, 48); PF.set(renk, t); return t; } // yumuşak toz bulutu
  const SG = new Map(); // yazıyı genişliğe sığdırır: önce küçülür, en küçükte de sığmazsa kısalır
  function sigdir(c, s, b, w, kal = 800, alt = 19) { const k = [s, b, w, kal, typeof document !== 'undefined' && document.fonts ? document.fonts.status : ''].join('|'); let r = SG.get(k); if (r) return r; if (SG.size > 200) SG.clear(); const en = (m, q) => { c.font = `${kal} ${q}px ${FONT}`; return c.measureText(m).width; }; let q = b, m = String(s); while (q > alt && en(m, q) > w) q--; if (en(m, q) > w) { let h = [...m]; while (h.length > 1 && en(h.join('') + '..', q) > w) h.pop(); m = h.join('') + '..'; } r = [m, q]; SG.set(k, r); return r; }
  // ---------- karo ----------
  // sahip: dört çeyreğin sahibi [sol üst, sağ üst, sağ alt, sol alt] 0 ham, 1 gül, 2 limon, 3 sahipsiz
  function karoCiz(c, s, m, n, dm, sahip, ham) {
    c.save(); c.translate(s / 2, s / 2); const h = s / 2; for (let q = 0; q < 4; q++) {
      const X = q === 1 || q === 2 ? 1 : -1, Y = q > 1 ? 1 : -1, o = sahip ? sahip[q] : 0, ad = o === 1 ? 'gul' : o === 2 ? 'limon' : o === 3 ? 'sahipsiz' : ham; c.save(); c.beginPath(); c.rect(X < 0 ? -h : 0, Y < 0 ? -h : 0, h, h); c.clip(); const a = X * Y > 0 ? -Math.PI / 4 : Math.PI / 4; // damar, köşenin çevresinde eş merkezli baklava kurar
      const D = h * Math.SQRT2, u = [X * Math.SQRT1_2, Y * Math.SQRT1_2]; for (let k = 0; k < 4; k++) { const e = D / 4, d = (k + 0.5) * e; parca(c, ad, u[0] * d, u[1] * d, D * 1.12, e + 0.8, a, dm * 7.3 + q * 3.1 + k * 1.7, s / 150); c.save(); c.translate(u[0] * d, u[1] * d); c.rotate(a); c.fillStyle = `rgba(${k % 2 ? '20,6,0' : '255,240,210'},${k % 2 ? 0.1 : 0.05})`; c.fillRect(-D, -e / 2, D * 2, e); c.fillStyle = 'rgba(20,7,0,.38)'; c.fillRect(-D, -e / 2 - 0.5, D * 2, Math.max(0.8, s * 0.009)); c.restore(); }
      if (o === 1 || o === 2) { // cila: sahibin ağacı parlar
        const g = c.createLinearGradient(-h, -h, h, h); g.addColorStop(0, 'rgba(255,238,210,.2)'); g.addColorStop(0.5, 'rgba(255,238,210,.03)'); g.addColorStop(1, 'rgba(30,8,0,.14)'); c.fillStyle = g; c.fillRect(-h, -h, s, s); c.drawImage(desen(o, s), -h, -h, s, s); } c.restore();
    }
    kordon(c, m, s); civiler(c, n, s); const b = Math.max(1, s * 0.016); c.fillStyle = 'rgba(255,240,210,.3)'; c.fillRect(-h, -h, s, b); c.fillRect(-h, -h, b, s); c.fillStyle = 'rgba(16,5,0,.5)'; c.fillRect(-h, h - b, s, b); c.fillRect(h - b, -h, b, s); c.restore();
  }
  const KD = new Map();
  function karo(m, n, dm, px, ham, kord, sahip) { // önbellekli karo resmi
    px = Math.max(8, Math.round(px)); const k = [m, n, dm, px, ham, kord, sahip ? sahip.join('') : ''].join(); let t = KD.get(k); if (t) return t; if (KD.size > 420) KD.clear(); t = tuval(px, px); const c = t.getContext('2d'); c.kordon = kord; c.imageSmoothingQuality = 'high'; karoCiz(c, px, m, n, dm, sahip, ham); KD.set(k, t); return t;
  }
  // köşe noktasındaki sahip kakması: gül koyu taç yaprak, limon açık sekiz köşe yıldız, sahipsiz çarpı
  function kakma(c, x, y, r, o, u = 1) {
    c.save(); c.translate(x, y); c.scale(u, u); if (o === 1) { c.fillStyle = '#2d0a07'; c.beginPath(); c.arc(0, 0, r * 1.02, 0, TAU); c.fill(); for (let i = 0; i < 6; i++) { c.rotate(TAU / 6); c.fillStyle = i % 2 ? '#d98a70' : '#c06a53'; c.beginPath(); c.ellipse(0, -r * 0.52, r * 0.27, r * 0.42, 0, 0, TAU); c.fill(); } c.fillStyle = '#f0c9a8'; c.beginPath(); c.arc(0, 0, r * 0.22, 0, TAU); c.fill(); }
    else if (o === 2) { c.fillStyle = '#5f3a08'; for (const a of [0, Math.PI / 4]) { c.save(); c.rotate(a); c.fillRect(-r * 0.86, -r * 0.86, r * 1.72, r * 1.72); c.restore(); } c.fillStyle = '#fff0b8'; for (const a of [0, Math.PI / 4]) { c.save(); c.rotate(a); c.fillRect(-r * 0.66, -r * 0.66, r * 1.32, r * 1.32); c.restore(); } c.fillStyle = '#a8701c'; c.fillRect(-r * 0.3, -r * 0.3, r * 0.6, r * 0.6); }
    else if (o === 3) { c.strokeStyle = '#2f2c29'; c.lineWidth = r * 0.34; c.lineCap = 'round'; c.beginPath(); c.moveTo(-r * 0.5, -r * 0.5); c.lineTo(r * 0.5, r * 0.5); c.moveTo(r * 0.5, -r * 0.5); c.lineTo(-r * 0.5, r * 0.5); c.stroke(); } c.restore();
  }
  // değerli köşe: göbek (yıldız), soba kenarı (kızıl yuvarlak), armalar (yuvarlak ve baklava), sandığın değdiği köşe (pirinç kare)
  const DEGER = { gobek: 5, soba: 3, arma0: 8, arma1: 8, sandik: 5 };
  function deger(c, x, y, r, tur) {
    c.save(); c.translate(x, y); c.fillStyle = 'rgba(16,6,0,.45)'; c.beginPath(); c.arc(r * 0.1, r * 0.14, r * 1.08, 0, TAU); c.fill();
    const P = (a, b) => { const g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.05); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
    if (tur === 'gobek') { c.fillStyle = '#2a1404'; c.beginPath(); c.arc(0, 0, r * 1.24, 0, TAU); c.fill(); c.fillStyle = P('#fff6cc', '#d59a35'); c.beginPath(); for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU, q = i % 2 ? r * 0.8 : r * 1.06; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fill(); c.strokeStyle = 'rgba(80,46,6,.8)'; c.lineWidth = r * 0.07; c.beginPath(); c.arc(0, 0, r * 0.6, 0, TAU); c.stroke(); }
    else if (tur === 'soba') { c.fillStyle = P('#e98b56', '#7a2f16'); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.strokeStyle = 'rgba(50,14,4,.8)'; c.lineWidth = r * 0.09; c.stroke(); }
    else if (tur === 'sandik') { c.fillStyle = '#2a1404'; c.fillRect(-r * 1.08, -r * 1.08, r * 2.16, r * 2.16); c.fillStyle = P('#fbe3a0', '#b8822c'); c.fillRect(-r * 0.92, -r * 0.92, r * 1.84, r * 1.84); c.fillStyle = 'rgba(60,32,4,.75)'; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) c.fillRect(a * r * 0.74 - r * 0.09, b * r * 0.74 - r * 0.09, r * 0.18, r * 0.18); }
    else { const k = tur === 'arma0' ? 0 : 1; c.fillStyle = TK[k].koyu; c.beginPath(); if (k === 0) c.arc(0, 0, r * 1.02, 0, TAU); else { c.moveTo(0, -r * 1.2); c.lineTo(r * 1.2, 0); c.lineTo(0, r * 1.2); c.lineTo(-r * 1.2, 0); c.closePath(); } c.fill(); c.fillStyle = P(TK[k].acik, TK[k].ana); c.beginPath(); if (k === 0) c.arc(0, 0, r * 0.84, 0, TAU); else { c.moveTo(0, -r * 0.98); c.lineTo(r * 0.98, 0); c.lineTo(0, r * 0.98); c.lineTo(-r * 0.98, 0); c.closePath(); } c.fill(); }
    yaz(c, String(DEGER[tur]), 0, r * 0.04, r * 1.18, tur === 'arma1' || tur === 'gobek' || tur === 'sandik' ? '#3a2205' : '#fff1dc', { kal: 800 }); c.restore();
  }
  const FONT = '"Bricolage Grotesque",system-ui,sans-serif';
  function yaz(c, s, x, y, b, renk, o = {}) { c.font = `${o.kal || 700} ${b}px ${FONT}`; c.textAlign = o.a || 'center'; c.textBaseline = 'middle'; if (o.kon) { c.strokeStyle = o.kon; c.lineWidth = o.kk || b * 0.2; c.lineJoin = 'round'; c.strokeText(s, x, y); } c.fillStyle = renk; c.fillText(s, x, y); }
  root.ParkeCizim = { TAU, cl, lerp, rnd, tuval, hex, TK, AGAC, KORDON, ahsap, parca, cok, kordon, civiler, pul, karo, kakma, deger, desen, rozet, puf, sigdir, yaz, gurultu, FONT, temizle: () => { KD.clear(); DS.clear(); } };
})(window);
