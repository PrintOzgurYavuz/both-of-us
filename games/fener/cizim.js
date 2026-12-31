// Ortak çizim araçları: eşyükselti çizgileri, kâğıt, kayık, çiçek, balina. Yalnız görüntü; kurala karışmaz.
(function () {
  const S = window.FenerSim, { G, GW, GH } = S, V = window.FenerView = {}, TAU = Math.PI * 2;
  V.rs = (i, j = 0) => S.kar(i * 7 + 13, j * 5 + 29); // sabit rastgelelik
  V.ark = (c, x, y, r, a = 0, b = TAU) => { c.beginPath(); c.arc(x, y, Math.max(0, r), a, b); };

  // ---- Her gecenin havası. y: yağmur, b: dalga boyu, z: karanlık su (orta, ara, kenar), dl: karanlıkta dalga, is: ışıklı su, ld: ışıkta dalga, ay: ay yolu
  // kâğıt: kg zemin, ka kara, yu yüksek kaya, ink mürekkep, su derinlik çizgisi, ag: ruzgar (yön çizgileri), kare, yok; oz: özel baskı
  const T0 = { y: 0.5, b: 1, z: ['#0c161d', '#080e14', '#04070a'], dl: '#7f9aa6', is: '#1e3436', ld: '#ecd6a0', kg: '#e6d3a6', ka: '#c4a468', yu: '#8b6a3e', ink: '#2a1d16', su: '38,66,74', ag: 'ruzgar', oz: '' };
  const TEMA = {
    'İlk Nöbet': {}, 'Çark': { y: 0.25, b: 1.2, z: ['#0a1b1a', '#071312', '#030908'], dl: '#7fb0a2', is: '#1b3e37', kg: '#dcd9b0', ka: '#b3a064', yu: '#77683c', su: '18,86,78' },
    'Gece Çiçekleri': { y: 0, b: 0.75, z: ['#0d1526', '#090f1b', '#04070e'], dl: '#8797b8', is: '#21344c', ld: '#f0d6a2', kg: '#ead0a2', ka: '#c69160', yu: '#8a5330', ag: 'yok', su: '92,60,42' },
    'Dört Düdük': { y: 1.5, b: 1.6, z: ['#11181c', '#0c1216', '#06090b'], dl: '#9aabb0', is: '#2b3b3b', ld: '#e6d3a6', kg: '#d8d2bc', ka: '#aba17d', yu: '#6f684e', su: '52,62,66', ag: 'kare' },
    'Karaltı': { y: 0.2, b: 0.9, z: ['#080c0f', '#05080a', '#020304'], dl: '#66787f', is: '#192a2a', ld: '#e2c48c', kg: '#d6c08e', ka: '#9b7f56', yu: '#5f4a30', ink: '#1d1410' },
    'Mavna': { y: 0.9, b: 1.35, z: ['#131b22', '#0d1318', '#07090c'], dl: '#8fa0ac', is: '#273844', ld: '#dccfae', kg: '#d5caaf', ka: '#a09477', yu: '#625a4b', su: '54,60,72', ag: 'kare', oz: 'komur' },
    'Sis': { y: 0, b: 0.6, z: ['#151e22', '#10171b', '#0a0f12'], dl: '#8d9ca1', is: '#2f4042', ld: '#e4d8b8', kg: '#dcdccf', ka: '#b9b7a2', yu: '#8a8876', su: '86,104,112' },
    'Uyuyan': { y: 0, b: 0.7, z: ['#0a1426', '#070e1a', '#03070e'], dl: '#7c95bb', is: '#1a3049', ld: '#e9d8ae', kg: '#cfd7d0', ka: '#a8a684', yu: '#6e6c50', su: '22,58,98' },
    'Öteki Işık': { y: 0.4, b: 1.1, z: ['#14131f', '#0d0d16', '#06060b'], dl: '#9791b0', is: '#2b2f4a', ld: '#f0cf9a', kg: '#e8d1ae', ka: '#ba8d6a', yu: '#7c5440', su: '70,56,92' },
    'Met Cezir': { y: 0, b: 0.85, ay: 1, z: ['#142333', '#0d1824', '#060c13'], dl: '#93aebf', is: '#26424e', ld: '#e9dcb6', kg: '#d2ddcf', ka: '#c6b27c', yu: '#83754a', su: '20,76,100', oz: 'gelgit' },
    'Son Teneke': { y: 0.7, b: 1, z: ['#14140d', '#0e0e09', '#060604'], dl: '#a39c78', is: '#303424', ld: '#efcb80', kg: '#dcc18a', ka: '#b48c4e', yu: '#76552c', oz: 'yagli' },
    'Yakan Sürü': { y: 0, b: 0.8, z: ['#08191d', '#061115', '#02090b'], dl: '#6fa9a5', is: '#153a3c', ld: '#e7dba9', kg: '#dccab4', ka: '#ab8e76', yu: '#70564a', su: '30,82,84' },
    'Eski Harita': { y: 1, b: 1.25, z: ['#10161a', '#0b1013', '#050709'], dl: '#8c9a98', is: '#28342f', ld: '#dfc894', kg: '#cbab72', ka: '#cbab72', yu: '#a5814e', ink: '#3a1f14', su: '96,58,34', ag: 'yok', oz: 'eski' },
    'Kesik Lamba': { y: 1.4, b: 1.55, z: ['#0b1220', '#080c16', '#03050b'], dl: '#8793b2', is: '#22304a', ld: '#f2dca8', kg: '#dcc698', ka: '#b69a64', yu: '#7a6038', oz: 'yanik' },
    'Ayna': { y: 0.5, b: 1, z: ['#0c1c25', '#08131a', '#04090d'], dl: '#8eb0bd', is: '#1f3e49', ld: '#eee2be', kg: '#dfe0d4', ka: '#b7b194', yu: '#78735c', su: '40,78,92', ag: 'kare', gul: [1375, 805] },
    'İki Fener': { y: 0, b: 0.5, z: ['#1a2734', '#121c27', '#0a1119'], dl: '#a4b4c2', is: '#2f4a55', ld: '#f3dfb2', kg: '#efe5cb', ka: '#cdb685', yu: '#8c7448', su: '60,86,112' } };
  V.tema = (ad) => ({ ...T0, ...(TEMA[ad] || {}) });

  // Izgaradan eşyükselti halkaları: [[x,y,x,y,...], ...]; kapalı halkanın sonu başına bağlanır
  V.halka = function (g, lv) {
    if (!g) return []; const uc = new Map(), P = [], kenar = (i, j, y) => { // y:0 yatay kenar, 1 dikey
      const k = (j * GW + i) * 2 + y; if (uc.has(k)) return uc.get(k); const a = g[j * GW + i], b = y ? g[(j + 1) * GW + i] : g[j * GW + i + 1], t = (lv - a) / (b - a), n = P.length; P.push({ x: (i + (y ? 0 : t)) * G, y: (j + (y ? t : 0)) * G, k: [] }); uc.set(k, n); return n; };
    const bag = (a, b) => { P[a].k.push(b); P[b].k.push(a); };
    for (let j = 0; j < GH - 1; j++) for (let i = 0; i < GW - 1; i++) {
      const a = g[j * GW + i] > lv, b = g[j * GW + i + 1] > lv, c = g[(j + 1) * GW + i + 1] > lv, d = g[(j + 1) * GW + i] > lv, m = a | b << 1 | c << 2 | d << 3; if (!m || m === 15) continue;
      const u = () => kenar(i, j, 0), r = () => kenar(i + 1, j, 1), l = () => kenar(i, j, 1), t = () => kenar(i, j + 1, 0);
      if (m === 1 || m === 14) bag(l(), u()); else if (m === 2 || m === 13) bag(u(), r()); else if (m === 4 || m === 11) bag(r(), t()); else if (m === 8 || m === 7) bag(t(), l()); else if (m === 3 || m === 12) bag(l(), r()); else if (m === 6 || m === 9) bag(u(), t()); else if (m === 5) { bag(l(), t()); bag(u(), r()); } else { bag(l(), u()); bag(r(), t()); }
    }
    const gor = new Uint8Array(P.length), out = []; const yuru = (n) => { const o = []; let p = n; while (p >= 0) { gor[p] = 1; o.push(P[p].x, P[p].y); const q = P[p].k.find((z) => !gor[z]); p = q === undefined ? -1 : q; } return o; };
    for (let n = 0; n < P.length; n++) if (!gor[n] && P[n].k.length < 2) { const o = yuru(n); o.acik = 1; out.push(o); } for (let n = 0; n < P.length; n++) if (!gor[n]) out.push(yuru(n)); return out.filter((o) => o.length > 5);
  };
  V.yol = function (l) { // yumuşatılmış Path2D
    const p = new Path2D(); for (const o of l) { const n = o.length / 2; if (o.acik) { p.moveTo(o[0], o[1]); for (let i = 1; i < n; i++) p.lineTo(o[i * 2], o[i * 2 + 1]); p.closePath(); continue; } const m = (i) => { const a = (i % n) * 2, b = ((i + 1) % n) * 2; return [(o[a] + o[b]) / 2, (o[a + 1] + o[b + 1]) / 2]; }; p.moveTo(...m(0)); for (let i = 1; i <= n; i++) p.quadraticCurveTo(o[(i % n) * 2], o[(i % n) * 2 + 1], ...m(i)); p.closePath(); } return p;
  };
  V.enb = (a, b) => { if (!a) return b; if (!b) return a; const g = new Float32Array(a.length); for (let i = 0; i < g.length; i++) g[i] = Math.max(a[i], b[i]); return g; };

  // Kısa çizgi ve halka damgaları: yüzlerce ayrı yol yerine hazır resim basılır, ekran kartına çok daha hafiftir
  V.tuval = V.tuval || ((w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }); const damga = {};
  V.cz = (c, x, y, x1, y1, w, renk, a) => { let q = damga[renk]; if (!q) { q = damga[renk] = V.tuval(64, 16); const m = q.getContext('2d'); m.strokeStyle = renk; m.lineCap = 'round'; m.lineWidth = 10; m.beginPath(); m.moveTo(8, 8); m.lineTo(56, 8); m.stroke(); } const dx = x1 - x, dy = y1 - y, l = Math.sqrt(dx * dx + dy * dy) || 0.01, ux = dx / l, uy = dy / l, g = w * 1.6, u = l + w; c.globalAlpha = a < 0 ? 0 : a > 1 ? 1 : a; c.save(); c.transform(ux, uy, -uy, ux, (x + x1) / 2, (y + y1) / 2); c.drawImage(q, -u / 2, -g / 2, u, g); c.restore(); };
  V.hl = (c, x, y, rx, ry, renk, a) => { const k = 'o' + renk; let q = damga[k]; if (!q) { q = damga[k] = V.tuval(64, 64); const m = q.getContext('2d'); m.strokeStyle = renk; m.lineWidth = 5; m.beginPath(); m.arc(32, 32, 28, 0, TAU); m.stroke(); } c.globalAlpha = a < 0 ? 0 : a > 1 ? 1 : a; c.drawImage(q, x - rx * 1.1, y - ry * 1.1, rx * 2.2, ry * 2.2); };

  // hüzme yolu: S.gor'un verdiği ışınlardan; e<1 iken ortadaki dilim, kis: sisin kestiği ışınlar bu kadar geri çekilir
  V.huzmeYolu = (c, q, e = 1, kis = 0) => { const r = q.ray, n = r.length / 2, d = Math.round((1 - e) * (n - 1) / 2), k = kis && q.sk; c.beginPath(); c.moveTo(q.x, q.y); for (let i = d; i < n - d; i++) { let x = r[i * 2], y = r[i * 2 + 1]; if (k && k[i]) { const a = x - q.x, b = y - q.y, m = Math.max(0, 1 - kis / (S.hyp(a, b) || 1)); x = q.x + a * m; y = q.y + b * m; } c.lineTo(x, y); } c.closePath(); };
  const KAT = [[1, 0.4, 0], [0.84, 0.42, 0], [0.62, 0.6, 0]], KATS = [[1, 0.24, 0], [0.95, 0.26, 14], [0.86, 0.34, 28], [0.72, 0.4, 42], [0.56, 0.5, 56]]; // siste uç basamaksız erir
  // ışığın yumuşak kenarlı maskesi: küçük tuvale çizilir, bulanıklaşır, büyütülünce kenar erir. yer(m): dünya dönüşümü. ek: üstüne eklenecek hazır maske ve yabancı ışık
  V.maske = function (cv, w, h, yer, G, cicek, pay, ek, ham) { // ham: süzgeçsiz, yumuşatmayı çağıran yapar
    w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const m = cv.getContext('2d'); m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, w, h); if (ek) m.drawImage(ek[0], 0, 0); yer(m); if (!ham && 'filter' in m) m.filter = `blur(${Math.max(1, w / 210)}px)`;
    const yel = (q, l, g) => { for (const [e, a, k] of l) { m.fillStyle = `rgba(255,255,255,${a * g})`; V.huzmeYolu(m, q, e, k); m.fill(); } };
    if (ek) { yel(ek[1], KAT, 1); if ('filter' in m) m.filter = 'none'; return cv; }
    if (G.q) yel(G.q, G.q.sk ? KATS : KAT, G.guc ? 1 : 0.6); if (G.an) yel(G.an, [[1, 0.5, 0], [0.7, 0.6, 0]], 1); if ('filter' in m) m.filter = 'none';
    const isik = (x, y, r, a) => { const q = m.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(255,255,255,${a})`); q.addColorStop(0.72, `rgba(255,255,255,${a * 0.8})`); q.addColorStop(1, 'rgba(255,255,255,0)'); m.fillStyle = q; V.ark(m, x, y, r); m.fill(); };
    cicek.forEach((p, i) => { if (G.c[i] > 1) isik(p[0], p[1], (S.CICEK_R + 8) * Math.min(1, G.c[i] / 90 + 0.3), 1); else if (G.c[i] > 0) isik(p[0], p[1], 18, 0.6); }); if (pay) isik(...pay); return cv;
  };

  // ---- İşaret dili. Vuruş düzeni noktalarla, damgalar kazıma çizgilerle; renk tek başına bir şey söylemez
  V.duzen = (tur, k) => (tur === 'can' || tur === 'cal' ? S.DUZEN : S.DUZ)[k] || [1];
  V.nokta = function (c, l, x, y, r, o = {}) { // [1,3] -> ● ●●●; o.yak: kaç vuruş duyuldu (duyulmayan çizilmez), o.sol: x sol kenar
    let en = -r * 0.9; l.forEach((g, i) => { en += g * r * 2.9 + (i ? r * 2.8 : 0); }); let p = (o.sol ? x : x - en / 2) + r, n = 0; l.forEach((g) => { for (let k = 0; k < g; k++) { n++; if (o.yak === undefined || n <= o.yak) { const b = o.yak === n && o.vur ? r * 1.45 : r; if (o.kon) { V.ark(c, p, y, b + o.kon); c.fillStyle = o.konR || 'rgba(4,7,10,.85)'; c.fill(); } V.ark(c, p, y, b); c.fillStyle = o.renk || '#2a1d16'; c.fill(); } p += r * 2.9; } p += r * 2.8; }); return en;
  };
  const cz2 = (c, l) => { c.beginPath(); for (let i = 0; i < l.length; i += 2) c[i ? 'lineTo' : 'moveTo'](l[i], l[i + 1]); c.stroke(); }, hal = (c, x, y, r) => { V.ark(c, x, y, r); c.stroke(); }, nk = (c, x, y, r = 0.17) => { V.ark(c, x, y, r); c.fill(); };
  const SEKIL = [ // birbirine benzeyen kazımalar: ancak tarifle ayrılır
    (c) => { hal(c, 0, 0.25, 0.55); nk(c, 0, -0.72); }, (c) => { hal(c, 0, -0.25, 0.55); nk(c, 0, 0.72); }, (c) => { hal(c, 0, 0, 0.55); cz2(c, [-1, 0, 1, 0]); }, (c) => { hal(c, 0, 0, 0.55); cz2(c, [0, -1, 0, 1]); },
    (c) => { cz2(c, [0, 0.95, 0, -0.9]); cz2(c, [-0.65, -0.9, -0.65, -0.05, 0.65, -0.05, 0.65, -0.9]); }, (c) => { cz2(c, [0, -0.95, 0, 0.9]); cz2(c, [-0.65, 0.9, -0.65, 0.05, 0.65, 0.05, 0.65, 0.9]); }, (c) => { for (const y of [-0.12, 0.62]) cz2(c, [-0.95, y, -0.48, y - 0.5, 0, y, 0.48, y - 0.5, 0.95, y]); }, (c) => { cz2(c, [-0.68, -0.85, 0.68, -0.85, -0.68, 0.85, 0.68, 0.85, -0.68, -0.85]); }];
  const DAMGA = [ // çiçeklerin çanağındaki damgalar: balık, çapa, yıldız, anahtar, göz, hilal
    (c) => { c.beginPath(); c.moveTo(0.9, 0); c.quadraticCurveTo(0.1, -0.85, -0.5, 0); c.quadraticCurveTo(0.1, 0.85, 0.9, 0); c.stroke(); cz2(c, [-0.5, 0, -0.98, -0.5, -0.98, 0.5, -0.5, 0]); nk(c, 0.45, -0.1, 0.11); },
    (c) => { hal(c, 0, -0.72, 0.22); cz2(c, [0, -0.5, 0, 0.9]); cz2(c, [-0.45, -0.22, 0.45, -0.22]); c.beginPath(); c.arc(0, 0.12, 0.78, 0.25, Math.PI - 0.25); c.stroke(); },
    (c) => { const l = []; for (let i = 0; i <= 10; i++) { const a = -TAU / 4 + i * TAU / 10, r = i % 2 ? 0.4 : 0.98; l.push(Math.cos(a) * r, Math.sin(a) * r); } cz2(c, l); },
    (c) => { hal(c, 0, -0.55, 0.4); cz2(c, [0, -0.15, 0, 0.95, 0.42, 0.95]); cz2(c, [0, 0.52, 0.34, 0.52]); },
    (c) => { c.beginPath(); c.moveTo(-1, 0); c.quadraticCurveTo(0, -0.95, 1, 0); c.quadraticCurveTo(0, 0.95, -1, 0); c.stroke(); nk(c, 0, 0, 0.28); },
    (c) => { c.beginPath(); c.arc(0.02, 0, 0.92, -0.82, 0.82, true); c.arc(0.4, 0, 0.72, 1.21, -1.21); c.closePath(); c.fill(); }];
  const MIRA = [(c) => { V.ark(c, 0, 0, 0.68); c.fill(); }, (c) => { c.beginPath(); c.moveTo(0, -0.85); c.lineTo(0.85, 0.65); c.lineTo(-0.85, 0.65); c.fill(); }, (c) => { c.fillRect(-0.65, -0.65, 1.3, 1.3); }, (c) => { c.fillRect(-0.24, -0.85, 0.48, 1.7); c.fillRect(-0.85, -0.24, 1.7, 0.48); }];
  V.im = function (c, tur, k, x, y, r, renk, en) { const f = { sekil: SEKIL, damga: DAMGA, mira: MIRA }[tur][k]; if (!f) return; c.save(); c.translate(x, y); c.scale(r, r); c.strokeStyle = c.fillStyle = renk; c.lineWidth = (en || 2) / r; c.lineCap = c.lineJoin = 'round'; f(c); c.restore(); };
  V.centik = function (c, n, x, y, h, renk, en = 2.4) { c.strokeStyle = renk; c.lineWidth = en; c.lineCap = 'butt'; c.beginPath(); const a = h * 0.42; for (let i = 0; i < n; i++) { const p = x + (i - (n - 1) / 2) * a; c.moveTo(p, y - h / 2); c.lineTo(p - h * 0.06, y + h / 2); } c.stroke(); };
  V.levha = function (c, x, y, w, h, o = {}) { // çivili pirinç ya da tahta levha
    c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(x - w / 2 + 1, y - h / 2 + 1.4, w, h); c.fillStyle = o.r || '#c79f55'; c.fillRect(x - w / 2, y - h / 2, w, h); c.strokeStyle = o.k || '#2a190d'; c.lineWidth = o.en || 1; c.strokeRect(x - w / 2, y - h / 2, w, h); c.fillStyle = o.k || '#2a190d'; const d = Math.min(w, h) * 0.13; for (const a of [-1, 1]) for (const b of [-1, 1]) { V.ark(c, x + a * (w / 2 - d), y + b * (h / 2 - d), d * 0.36); c.fill(); }
  };

  // ---- Tepeden fener kulesi: taş taban, kırmızı beyaz kuşaklar, korkuluk, sıcak cam, külah
  V.kule = function (c, t, yanik, a, k = 1) {
    c.save(); c.scale(k, k); c.fillStyle = 'rgba(0,0,0,.45)'; V.ark(c, 2.5, 3, 25); c.fill(); for (const [r, renk] of [[24, '#5d5140'], [22.5, '#8f7d5e'], [20, '#d9cba6'], [17.6, '#8d2f20'], [15.2, '#d9cba6'], [13, '#8d2f20']]) { V.ark(c, 0, 0, r); c.fillStyle = renk; c.fill(); }
    c.strokeStyle = 'rgba(30,18,10,.5)'; c.lineWidth = 0.6; for (let n = 0; n < 18; n++) { const w = n * TAU / 18; c.beginPath(); c.moveTo(Math.cos(w) * 20, Math.sin(w) * 20); c.lineTo(Math.cos(w) * 24, Math.sin(w) * 24); c.stroke(); } const g = c.createLinearGradient(-22, -22, 20, 20); g.addColorStop(0, 'rgba(255,240,206,.16)'); g.addColorStop(0.5, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(8,8,14,.55)'); c.fillStyle = g; V.ark(c, 0, 0, 24); c.fill();
    V.ark(c, 0, 0, 11.6); c.fillStyle = '#1c1511'; c.fill(); c.strokeStyle = '#c9a052'; c.lineWidth = 0.8; c.stroke(); V.ark(c, 0, 0, 8.6); c.fillStyle = yanik ? '#ffdf96' : '#6d5a38'; c.fill(); c.strokeStyle = '#1c1511'; c.lineWidth = 0.9; for (let n = 0; n < 8; n++) { const w = n * TAU / 8 + a; c.beginPath(); c.moveTo(Math.cos(w) * 4.6, Math.sin(w) * 4.6); c.lineTo(Math.cos(w) * 8.8, Math.sin(w) * 8.8); c.stroke(); }
    V.ark(c, 0, 0, 5.2); c.fillStyle = '#7c2819'; c.fill(); c.stroke(); c.fillStyle = 'rgba(255,214,150,.35)'; V.ark(c, -1.6, -1.7, 1.7); c.fill(); c.fillStyle = '#e4c078'; V.ark(c, 0, 0, 1.1); c.fill(); c.restore();
  };

  // ---- Sandal: dünya biriminde, burnu +x. kol: kürek evresi, su: 0-3
  V.sandal = function (c, kol, su, o = {}) {
    const k = o.k || 1; c.save(); c.scale(k, k); c.lineJoin = c.lineCap = 'round';
    const e = Math.sin(kol * TAU), don = o.don || 0; // kürekler: gövdenin altında kalan parça önce. Dönerken dıştaki çeker, içteki suyu tutar
    if (!o.bos) for (const y of [-1, 1]) { const ic = Math.max(0, don * y), e1 = e * (1 - ic * 1.5), u = Math.cos(kol * TAU) * (1 - ic), a = e1 * 0.55, ux = -Math.sin(a) * 15, uy = Math.cos(a) * 15; c.strokeStyle = o.kurek || '#b98f58'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(-1 - ux * 0.25, y * (4 - 2.2)); c.lineTo(-1 + ux, y * (4 + uy)); c.stroke(); c.lineWidth = 2 + (u > 0 ? 0.5 : 0); c.beginPath(); c.moveTo(-1 + ux * 0.78, y * (4 + uy * 0.78)); c.lineTo(-1 + ux, y * (4 + uy)); c.stroke(); if (o.sicra && u < -0.55) { c.strokeStyle = 'rgba(224,236,230,.75)'; c.lineWidth = 0.6; for (const w of [-0.9, 0, 0.9]) { c.beginPath(); c.moveTo(-1 + ux + w * 1.4, y * (5.4 + uy)); c.lineTo(-1 + ux + w * 3.2 - 1, y * (7.6 + uy - Math.abs(w))); c.stroke(); } } }
    const g = () => { c.beginPath(); c.moveTo(12.5, 0); c.bezierCurveTo(7, -5.6, -4, -6, -10, -4); c.lineTo(-10.6, 4); c.bezierCurveTo(-4, 6, 7, 5.6, 12.5, 0); c.closePath(); };
    g(); c.fillStyle = o.govde || '#6d4526'; c.fill(); c.lineWidth = 1.1; c.strokeStyle = o.kenar || '#d8ac6c'; c.stroke();
    c.save(); g(); c.clip(); c.strokeStyle = 'rgba(30,16,8,.55)'; c.lineWidth = 0.5; for (const y of [-3, -1, 1, 3]) { c.beginPath(); c.moveTo(-11, y * 1.05); c.quadraticCurveTo(2, y * 1.25, 12, 0); c.stroke(); }
    if (su > 0.05) { c.fillStyle = `rgba(18,42,54,${0.35 + su * 0.17})`; c.beginPath(); c.ellipse(-1, 0, 3 + su * 3.4, 1.8 + su * 1.15, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(220,236,230,.5)'; c.lineWidth = 0.4; c.stroke(); } c.restore();
    c.fillStyle = o.oturak || '#8d5f36'; for (const x of [-6.6, 4.4]) c.fillRect(x, -4.4, 1.7, 8.8);
    if (!o.bos) { c.fillStyle = '#20262c'; c.beginPath(); c.ellipse(-0.6 + e * 0.9, 0, 2.3, 3.5, 0, 0, TAU); c.fill(); c.fillStyle = '#c9a26d'; V.ark(c, 0.3 + e * 1.3, 0, 1.75); c.fill(); c.fillStyle = '#8c3327'; V.ark(c, -0.1 + e * 1.3, 0, 1.5); c.fill(); }
    c.restore();
  };
  V.cicek = function (c, acik, sarj, t, k = 1, dm = -1) { // ışıkla açılan şamandıra: dövme bakır çanak, yağlı ipek yapraklar, dibinde fitil
    c.save(); c.scale(k, k); const a = acik ? 1 : Math.max(0, sarj) * 0.5; c.fillStyle = 'rgba(0,0,0,.4)'; V.ark(c, 1.2, 1.8, 10.4); c.fill();
    for (let kat = 0; kat < 2; kat++) { const n = 9; for (let i = 0; i < n; i++) { const w = (i + kat * 0.5) / n * TAU + Math.sin(t * 0.6 + i * 1.7) * 0.03, u = (kat ? 6.4 : 8) + a * (kat ? 5.4 : 9), g = 1.5 + a * 2.1; c.save(); c.rotate(w); c.beginPath(); c.moveTo(2, 0); c.bezierCurveTo(u * 0.35, -g * 1.1, u * 0.8, -g, u, -0.4); c.quadraticCurveTo(u * 1.03, 0.4, u * 0.92, 0.9); c.bezierCurveTo(u * 0.75, g, u * 0.35, g, 2, 0); c.fillStyle = acik ? (kat ? '#8a4a33' : i % 2 ? '#6d3a35' : '#5b3233') : (kat ? '#4b352c' : '#3b2b28'); c.fill(); c.strokeStyle = acik ? 'rgba(246,206,140,.75)' : 'rgba(176,140,98,.6)'; c.lineWidth = 0.45; c.stroke(); c.beginPath(); c.moveTo(3, 0); c.lineTo(u * 0.82, 0); c.strokeStyle = acik ? 'rgba(255,214,150,.4)' : 'rgba(150,116,84,.35)'; c.stroke(); c.restore(); } }
    const g = c.createRadialGradient(-1.6, -1.9, 0.4, 0, 0, 6); if (acik) { g.addColorStop(0, '#fff6d6'); g.addColorStop(0.45, '#ffcf7a'); g.addColorStop(1, '#a35f27'); } else { g.addColorStop(0, '#c98a56'); g.addColorStop(0.6, '#8a5230'); g.addColorStop(1, '#472817'); } V.ark(c, 0, 0, 5.4); c.fillStyle = g; c.fill(); c.strokeStyle = acik ? '#ffe2a4' : '#c88d58'; c.lineWidth = 0.8; c.stroke(); c.strokeStyle = 'rgba(40,20,10,.7)'; c.lineWidth = 0.4; V.ark(c, 0, 0, 4.1); c.stroke();
    if (dm >= 0) V.im(c, 'damga', dm, 0, 0, 3.2, acik ? '#4a2210' : '#f0cf96', 0.75); c.restore();
  };
  V.varil = function (c, x, y, k = 1, a = 0.5) { c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(1, 1.6, 8.6, 5.4, 0, 0, TAU); c.fill(); c.fillStyle = '#74461f'; c.strokeStyle = '#e4b568'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-7.6, -3.4); c.quadraticCurveTo(0, -6.6, 7.6, -3.4); c.lineTo(7.6, 3.4); c.quadraticCurveTo(0, 6.6, -7.6, 3.4); c.closePath(); c.fill(); c.stroke(); for (const u of [-4.6, 0, 4.6]) { c.beginPath(); c.moveTo(u, -4.6); c.lineTo(u, 4.6); c.stroke(); } c.strokeStyle = 'rgba(28,14,6,.6)'; c.lineWidth = 0.5; c.beginPath(); c.moveTo(-7.4, -1.2); c.quadraticCurveTo(0, -2.2, 7.4, -1.2); c.moveTo(-7.4, 1.4); c.quadraticCurveTo(0, 2.2, 7.4, 1.4); c.stroke(); c.restore(); };
  V.balina = function (c, o = {}) { // burnu +x, orta nokta 0,0; boyu ~130
    c.beginPath(); c.moveTo(60, 0); c.bezierCurveTo(56, -24, 20, -34, -12, -27); c.bezierCurveTo(-36, -21, -52, -8, -70, -4); c.bezierCurveTo(-78, -10, -84, -22, -96, -24); c.bezierCurveTo(-92, -10, -88, -3, -82, 0); c.bezierCurveTo(-88, 3, -92, 10, -96, 24); c.bezierCurveTo(-84, 22, -78, 10, -70, 4); c.bezierCurveTo(-52, 8, -36, 21, -12, 27); c.bezierCurveTo(20, 34, 56, 24, 60, 0); c.closePath(); c.fillStyle = o.dolgu || '#1a2228'; c.fill(); c.strokeStyle = o.cizgi || '#cdb98d'; c.lineWidth = o.en || 1; c.stroke();
    for (const y of [-1, 1]) { c.beginPath(); c.moveTo(16, y * 28); c.bezierCurveTo(8, y * 44, -8, y * 50, -18, y * 48); c.bezierCurveTo(-12, y * 38, -4, y * 32, 0, y * 28); c.fill(); c.stroke(); }
    c.lineWidth = (o.en || 1) * 0.55; for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(54 - Math.abs(i) * 2.4, i * 3.6); c.quadraticCurveTo(28, i * 5.4, 4, i * 5); c.stroke(); } c.beginPath(); c.moveTo(-20, 0); c.lineTo(-70, 0); c.stroke(); c.fillStyle = o.cizgi || '#cdb98d'; for (const y of [-1, 1]) { V.ark(c, 30, y * 21, 1.5); c.fill(); }
  };
  V.mavna = function (c, su, o = {}) { c.lineJoin = 'round'; c.beginPath(); c.moveTo(20, -8); c.lineTo(23, 0); c.lineTo(20, 8); c.lineTo(-20, 9); c.lineTo(-20, -9); c.closePath(); c.fillStyle = o.govde || '#4b3a2c'; c.fill(); c.strokeStyle = o.kenar || '#c9a26d'; c.lineWidth = 1.2; c.stroke(); c.lineWidth = 0.5; for (let x = -16; x < 18; x += 5) { c.beginPath(); c.moveTo(x, -8); c.lineTo(x, 8); c.stroke(); } c.fillStyle = o.yuk || '#7b3a28'; c.fillRect(-13, -5, 11, 10); c.fillStyle = o.yuk2 || '#8f7a4d'; c.fillRect(2, -5.5, 10, 6); c.strokeRect(-13, -5, 11, 10); c.strokeRect(2, -5.5, 10, 6); if (su > 0) { c.fillStyle = `rgba(16,34,44,${su * 0.24})`; c.fillRect(-20, -8, 42, 16); } };
  V.insan = function (c, t) { const e = Math.sin(t * 3); c.strokeStyle = '#e9cf9d'; c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-1.5, -1.5); c.lineTo(-5, -5 - e * 2); c.moveTo(-1.5, 1.5); c.lineTo(-5, 5 + e * 2); c.stroke(); c.fillStyle = '#d98e2b'; c.beginPath(); c.ellipse(-1, 0, 3, 3.6, 0, 0, TAU); c.fill(); c.fillStyle = '#f0d6ae'; V.ark(c, 1.2, 0, 2.1); c.fill(); };
  // Tek denizanası dört duruşta bir kez çizilir, sonra damga gibi basılır (sürüde onlarcasını her karede çizmek pahalı): dilimli çan, dalgalı kenar, geriye uzayan kollar.
  V.medusa = function (c, r, t, tohum = 0, vur = 0) {
    const n = 13, k = 'm' + c.fillStyle + c.strokeStyle + c.lineWidth; let q = damga[k];
    if (!q) {
      q = damga[k] = V.tuval(512, 128); const m = q.getContext('2d'), st = c.strokeStyle, fi = c.fillStyle; m.lineCap = m.lineJoin = 'round';
      for (let i = 0; i < 4; i++) { const f = i / 4 * TAU, ac = 1 + Math.sin(f) * 0.13; m.setTransform(7.4, 0, 0, 7.4, i * 128 + 52, 64); m.strokeStyle = st; m.lineWidth = 0.34;
        for (let e = 0; e < 7; e++) { const y = (e - 3) * 0.95, u = 5 + (e % 2) * 2.4 + (3 - Math.abs(e - 3)) * 0.5; m.beginPath(); m.moveTo(1.4, y); m.bezierCurveTo(1.4 + u * 0.35, y + Math.sin(f + e) * 1.3, 1.4 + u * 0.7, y * 1.15 - Math.sin(f + e) * 1.3, 1.4 + u, y * 1.3 + Math.sin(f + e * 1.6) * 0.9); m.stroke(); }
        m.beginPath(); for (let e = 0; e <= 48; e++) { const w = e / 48 * TAU, b = (3.9 + Math.sin(w * 10) * 0.24) * ac * (Math.cos(w) > 0 ? 0.86 : 1); m[e ? 'lineTo' : 'moveTo'](Math.cos(w) * b, Math.sin(w) * b); } m.closePath(); m.fillStyle = fi; m.fill(); m.fill(); m.lineWidth = 0.42; m.stroke();
        const g = m.createRadialGradient(-1.6, -1.2, 0.2, -0.6, 0, 4); g.addColorStop(0, 'rgba(255,255,240,.42)'); g.addColorStop(1, 'rgba(255,255,240,0)'); m.fillStyle = g; m.fill(); m.lineWidth = 0.22; m.globalAlpha = 0.6; for (let e = 0; e < 10; e++) { const w = (e + 0.25) / 10 * TAU; m.beginPath(); m.moveTo(Math.cos(w) * 1.7, Math.sin(w) * 1.7); m.lineTo(Math.cos(w) * 3.3 * ac, Math.sin(w) * 3.3 * ac); m.stroke(); } m.globalAlpha = 1; m.lineWidth = 0.4; for (let e = 0; e < 4; e++) { const w = e / 4 * TAU + 0.5; m.beginPath(); m.ellipse(Math.cos(w) * 0.95 - 0.2, Math.sin(w) * 0.95, 0.62, 0.36, w, 0, TAU); m.stroke(); } }
    }
    const a0 = c.globalAlpha; for (let i = 0; i < n; i++) { const a = i * 2.4 + tohum, d = r * Math.sqrt((i + 0.4) / n) * 0.93, u = 8.6 + (S.kar(i, tohum + 3) - 0.5) * 3.4 + vur * 1.6, x = Math.cos(a + t * 0.08) * d, y = Math.sin(a + t * 0.08) * d; c.save(); c.translate(x, y); c.rotate(i * 1.9 + Math.sin(t * 0.5 + i) * 0.25); c.drawImage(q, (Math.floor(t * 3.2 + i * 1.3) % 4) * 128, 0, 128, 128, -u * 0.8, -u, u * 2, u * 2); c.restore(); } c.globalAlpha = a0;
  };
  V.karalti = function (c, t) { c.beginPath(); c.moveTo(24, 0); c.bezierCurveTo(16, -10, -4, -11, -18, -5); for (let i = 0; i < 5; i++) { const y = -5 + i * 2.5; c.quadraticCurveTo(-30, y + Math.sin(t * 5 + i) * 3, -40 - (i % 2) * 8, y * 2.2 + Math.sin(t * 4 + i * 2) * 4); c.quadraticCurveTo(-30, y + 1.5, -18, y + 2); } c.bezierCurveTo(-4, 11, 16, 10, 24, 0); c.closePath(); };
  V.saat = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
})();
