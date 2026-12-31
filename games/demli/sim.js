// Demli: iki kişilik mutfak. Durum düz JSON; yalnız + - * / ve Math.sqrt kullanılır ki iki bilgisayarda aynı çıksın.
// Girdi: 1 sol, 2 sağ, 4 yukarı, 8 aşağı, 16 al-koy, 32 iş (doğra, yıka, fırlat), 64 atıl.
(function (root) {
  // Malzemeler: h = haritadaki harf, d = doğranır mı
  const MAL = { domates: { h: 'D', d: 1, ad: 'domates' }, biber: { h: 'B', d: 1, ad: 'biber' }, yumurta: { h: 'Y', d: 0, ad: 'yumurta' }, sogan: { h: 'S', d: 1, ad: 'soğan' }, havuc: { h: 'H', d: 1, ad: 'havuç' }, mercimek: { h: 'M', d: 0, ad: 'mercimek' }, ekmek: { h: 'E', d: 0, ad: 'ekmek' }, kasar: { h: 'K', d: 1, ad: 'kaşar' }, salatalik: { h: 'L', d: 1, ad: 'salatalık' }, kiyma: { h: 'I', d: 1, ad: 'kıyma' }, cay: { h: 'C', d: 0, ad: 'çay' }, simit: { h: 'T', d: 0, ad: 'simit' } };
  // Kaplarda pişenler: '+' doğranmış demek
  const KAP = { tencere: { sure: 200, yan: 1, t: { mercimek: ['havuc+', 'mercimek', 'sogan+'], domatesli: ['domates+', 'domates+', 'domates+'] } }, tava: { sure: 200, yan: 1, t: { menemen: ['biber+', 'domates+', 'yumurta'], kofte: ['kiyma+'] } }, tost: { sure: 170, yan: 1, sabit: 1, t: { tost: ['ekmek', 'kasar+'] } }, demlik: { sure: 420, yan: 0, pay: 3, t: { cay: ['cay'] } } };
  // Siparişler: '=' pişmiş demek
  const TARIF = {
    cay: { ad: 'Çay', k: 'bardak', i: ['=cay'], f: 8 }, simit: { ad: 'Simit kaşar', k: 'tabak', i: ['kasar+', 'simit'], f: 12 }, tost: { ad: 'Kaşarlı tost', k: 'tabak', i: ['=tost'], f: 18 },
    salata: { ad: 'Çoban salata', k: 'tabak', i: ['domates+', 'salatalik+', 'sogan+'], f: 20 }, mercimek: { ad: 'Mercimek çorbası', k: 'tabak', i: ['=mercimek'], f: 26 }, domatesli: { ad: 'Domates çorbası', k: 'tabak', i: ['=domatesli'], f: 26 },
    menemen: { ad: 'Menemen', k: 'tabak', i: ['=menemen'], f: 28 }, kofte: { ad: 'Köfte ekmek', k: 'tabak', i: ['=kofte', 'domates+', 'ekmek'], f: 28 }, kahvalti: { ad: 'Kahvaltı tabağı', k: 'tabak', i: ['domates+', 'kasar+', 'salatalik+', 'simit'], f: 30 },
  };
  const HARF = {}; for (const m in MAL) HARF[MAL[m].h] = m;
  const KAPH = { t: 'tencere', a: 'tava', m: 'tost', d: 'demlik' }, BANT = { '>': [1, 0], '<': [-1, 0], '^': [0, -1], u: [0, 1] };
  // o tezgâh, k tahta, f boş ocak, t/a/d ocakta tencere/tava/demlik, m tost makinesi, v lavabo, p tabak rafı, g bardak rafı, x çöp, s servis, i bulaşık, ~ su/boşluk, - ray, q/Q kapı, c kedinin yeri, 1 2 oyuncular
  const HIZ = 0.078, R = 0.3, DOGRA = 80, YIKA = 70, UYAR = 260, YAN = 600, DONUS = 420, BT = 40, TESLIM = 4;

  function build(def) {
    const m = def.m, H = m.length, W = Math.max(...m.map((q) => q.length)), n = W * H, g = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) g.push(m[y][x] || '~');
    const bul = (c) => g.indexOf(c), kay = def.kay || null, zemin = g.map((c) => '. -qQc12'.includes(c) && c !== ' ' ? 1 : 0), bant = []; g.forEach((c, i) => { if (BANT[c]) bant.push(i); });
    // bant sırası: önce akışın ucu
    const sonra = (i) => { const [a, b] = BANT[g[i]], x = i % W + a, y = Math.floor(i / W) + b; return x < 0 || y < 0 || x >= W || y >= H ? -1 : y * W + x; }, der = (i) => { let k = 0, j = i; while (j >= 0 && BANT[g[j]] && k < n) { j = sonra(j); k++; } return k; }; bant.sort((a, b) => der(a) - der(b));
    const top = def.tarif.map((t) => TARIF[t]); return { def, W, H, n, g, zemin, kay, bant, sonra, raf: [bul('p'), bul('g')], lav: bul('v'), iade: bul('i'), servis: bul('s'), bas: [bul('1'), bul('2')], kedi: bul('c'), ray: g.reduce((q, c, i) => { const y = Math.floor(i / W); if (c === '-' && !q.includes(y)) q.push(y); return q; }, []), ocak: g.reduce((q, c, i) => ('ftamd'.includes(c) ? (q.push(i), q) : q), []), sure: (def.sure || 180) * 60, tarif: def.tarif, bardakli: top.some((t) => t.k === 'bardak'), tabakli: top.some((t) => t.k === 'tabak') };
  }
  const grup = (L, x) => (L.kay && x >= L.kay.x0 && x <= L.kay.x1 ? 1 : 0);
  function kayma(L, f) { // kayan bölümün aşağı ötelenmesi
    const k = L.kay; if (!k) return 0; const p = 2 * (k.dur + k.git) * 60, t = f % p, d = k.dur * 60, g = k.git * 60, e = (q) => q * q * (3 - 2 * q) * k.dy; return t < d ? 0 : t < d + g ? e((t - d) / g) : t < 2 * d + g ? k.dy : k.dy - e((t - 2 * d - g) / g);
  }
  const kapali = (L, c, f) => { if (c !== 'q' && c !== 'Q') return false; const p = L.def.kapi * 60; return (Math.floor(f / p) % 2 === 0) === (c === 'Q'); };
  // Tramvay: baş ucunun x'i ya da null; [x, yön]
  function tramvay(L, f) { const t = L.def.tram; if (!t) return null; const p = t.ara * 60, n = Math.floor(f / p), q = f - n * p - (p - 150); return n < 0 || q < 0 ? null : { x: q * 0.2 - 4.5, y: n % 2 ? -1 : 1 }; }
  const tramX = (L, a) => (a.y > 0 ? a.x : L.W - a.x);

  function init(L) {
    const y = L.g.map((c, i) => (KAPH[c] ? { t: KAPH[c], i: [], c: 0, ev: i, n: 0 } : null)), b = L.bas.map((i) => ({ x: i % L.W + 0.5, y: Math.floor(i / L.W) + 0.5, vx: 0, vy: 0, dx: 0, dy: 1, el: null, a: 0, at: 0, ac: 0, ol: 0, g: grup(L, i % L.W), hd: -1, is: -1 }));
    return { f: 0, son: 0, r: 7919 + L.n * 31 + L.def.name.length * 977 + L.def.name.charCodeAt(0), p: 0, ko: 0, nk: 0, nt: 0, sip: [], sn: 50, sid: 0, y, o: b, u: [], z: [], raf: [L.tabakli ? L.def.tabak || 4 : 0, L.bardakli ? L.def.bardak || 4 : 0], iade: [0, 0], don: [], lav: [0, 0], lw: 0, kd: L.kedi < 0 ? null : { d: 0, x: L.kedi % L.W + 0.5, y: Math.floor(L.kedi / L.W) + 0.5, t: 600, h: -1, el: null, dx: 1 }, en: 0, ev: [], st: [[0, 0, 0], [0, 0, 0]], yan: 0 };
  }
  const es = (e) => (e ? (e.i ? { ...e, i: e.i.slice() } : { ...e }) : null);
  const clone = (s) => ({ ...s, sip: s.sip.map((o) => ({ ...o })), y: s.y.map(es), o: s.o.map((p) => ({ ...p, el: es(p.el) })), u: s.u.map((q) => ({ ...q, it: es(q.it) })), z: s.z.map((q) => ({ ...q, it: es(q.it) })), raf: s.raf.slice(), iade: s.iade.slice(), don: s.don.map((q) => q.slice()), lav: s.lav.slice(), kd: s.kd && { ...s.kd, el: es(s.kd.el) }, ev: s.ev.map((q) => q.slice()), st: s.st.map((q) => q.slice()) });
  const olay = (s, t, x, y, a = 0) => { s.ev.push([++s.en, t, x, y, a]); if (s.ev.length > 14) s.ev.shift(); };
  const zar = (s, n) => { s.r = (Math.imul(s.r, 1664525) + 1013904223) >>> 0; return Math.floor(s.r / 4294967296 * n); };

  // ---- Eşya kuralları ----
  const kod = (e) => e.t + (e.k ? '+' : ''), malz = (e) => !!e && !!MAL[e.t], kap = (e) => !!e && !!KAP[e.t], sofra = (e) => !!e && (e.t === 'tabak' || e.t === 'bardak');
  function alt(a, b) { const q = b.slice(); for (const x of a) { const i = q.indexOf(x); if (i < 0) return false; q.splice(i, 1); } return true; }
  const esit = (a, b) => a.length === b.length && alt(a, b);
  function pisen(e) { if (!kap(e) || !e.i.length) return null; for (const t in KAP[e.t].t) if (esit(e.i, KAP[e.t].t[t])) return t; return null; }
  const gerek = (e) => e.i.length * KAP[e.t].sure, yandi = (e) => KAP[e.t].yan && e.c >= gerek(e) + YAN && !!pisen(e), hazir = (e) => { const t = pisen(e); return t && e.c >= gerek(e) && !yandi(e) ? t : null; };
  const kapAlir = (e, m) => { if (!kap(e) || !malz(m) || yandi(e) || e.n) return false; const q = [...e.i, kod(m)]; return Object.values(KAP[e.t].t).some((t) => alt(q, t)); };
  const kabaKoy = (e, m) => { e.c = Math.min(e.c, gerek(e)); e.i.push(kod(m)); };
  const sofraAlir = (e, k) => { if (!sofra(e) || e.kir) return false; const q = [...e.i, k]; return Object.values(TARIF).some((t) => t.k === e.t && alt(q, t.i)); };
  function bosalt(e) { e.i = []; e.c = 0; e.n = 0; }
  function doldur(kp, d) { const t = hazir(kp); if (!t || !sofraAlir(d, '=' + t)) return false; d.i.push('=' + t); const pay = KAP[kp.t].pay; if (pay) { kp.n = (kp.n || pay) - 1; if (!kp.n) bosalt(kp); } else bosalt(kp); return true; }
  const tarifi = (e) => { if (!sofra(e) || e.kir) return null; for (const t in TARIF) if (TARIF[t].k === e.t && esit(e.i, TARIF[t].i)) return t; return null; };
  const konur = (L, i) => { const c = L.g[i]; return c === 'o' || c === 'k' || !!BANT[c] || !!HARF[c]; };
  const cisim = (L, i) => i >= 0 && !L.zemin[i] && L.g[i] !== '~' && L.g[i] !== '#';

  // Dünya noktasındaki kare; kayan sütunlar kendi ötelenmesiyle aranır
  function kare(L, f, x, y) { const X = Math.floor(x); if (X < 0 || X >= L.W) return -1; const Y = Math.floor(y - (grup(L, X) ? kayma(L, f) : 0)); return Y < 0 || Y >= L.H ? -1 : Y * L.W + X; }
  const orta = (L, f, i) => { const x = i % L.W; return [x + 0.5, Math.floor(i / L.W) + 0.5 + (grup(L, x) ? kayma(L, f) : 0)]; };
  const py = (L, s, p) => p.y + (p.g ? kayma(L, s.f) : 0);
  function kati(L, s, p, x, y) { const X = Math.floor(x), Y = Math.floor(y); if (X < 0 || Y < 0 || X >= L.W || Y >= L.H || grup(L, X) !== p.g) return true; const i = Y * L.W + X; if (!L.zemin[i]) return true; if (kapali(L, L.g[i], s.f)) return !(p.x + R > X && p.x - R < X + 1 && p.y + R > Y && p.y - R < Y + 1); return false; }
  function yuru(L, s, p, dx, dy, yardim) {
    if (dx) { const x = p.x + dx, k = x + (dx > 0 ? R : -R), a = kati(L, s, p, k, p.y - R + 0.01), b = kati(L, s, p, k, p.y + R - 0.01); if (!a && !b) p.x = x; else { p.x = dx > 0 ? Math.floor(k) - R - 0.001 : Math.floor(k) + 1 + R + 0.001; p.vx = 0; if (yardim && a !== b && !dy) yuru(L, s, p, 0, a ? 0.045 : -0.045, 0); } }
    if (dy) { const y = p.y + dy, k = y + (dy > 0 ? R : -R), a = kati(L, s, p, p.x - R + 0.01, k), b = kati(L, s, p, p.x + R - 0.01, k); if (!a && !b) p.y = y; else { p.y = dy > 0 ? Math.floor(k) - R - 0.001 : Math.floor(k) + 1 + R + 0.001; p.vy = 0; if (yardim && a !== b && !dx) yuru(L, s, p, a ? 0.045 : -0.045, 0, 0); } }
  }
  function hedef(L, s, p) {
    const y = py(L, s, p); for (const d of [0.5, 0.8, 1]) { const i = kare(L, s.f, p.x + p.dx * d, y + p.dy * d); if (cisim(L, i)) return i; }
    let en = -1, q = 0.35; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i = kare(L, s.f, p.x + a * 0.85, y + b * 0.85), v = a * p.dx + b * p.dy; if (v > q && cisim(L, i)) { q = v; en = i; } } return en;
  }
  // Suya düşen ya da tramvayın aldığı kap ve tabak kaybolmaz, yerine döner
  function kurtar(L, s, e) { if (!e) return; if (sofra(e)) { const k = e.t === 'tabak' ? 0 : 1; if (e.kir) s.iade[k] += e.kir; else s.raf[k]++; } else if (kap(e)) { bosalt(e); let i = s.y[e.ev] ? -1 : e.ev; for (let j = 0; j < L.n && i < 0; j++) if (L.g[j] === 'o' && !s.y[j]) i = j; s.y[i < 0 ? e.ev : i] = e; } }

  function teslim(L, s, k, i) {
    const p = s.o[k], t = tarifi(p.el), [x, y] = orta(L, s.f, i); let j = -1; if (t) s.sip.forEach((o, n) => { if (o.r === t && (j < 0 || o.t < s.sip[j].t)) j = n; });
    if (j < 0) { olay(s, 'olmaz', x, y); return; }
    const o = s.sip[j]; s.ko = j === 0 ? Math.min(4, s.ko + 1) : 1; const b = Math.ceil(6 * o.t / o.T) * s.ko, para = TARIF[t].f + b; s.p += para; s.nt++; s.st[k][2]++; s.sip.splice(j, 1); s.don.push([s.f + DONUS, p.el.t === 'tabak' ? 0 : 1]); p.el = null; olay(s, 'para', x, y, para);
  }
  function alKoy(L, s, k) {
    const p = s.o[k], i = p.hd, wy = py(L, s, p), ses = (t, a) => { olay(s, t, p.x, wy, a); return; };
    if (!p.el) { // yerden al
      let en = -1, q = 0.95; s.z.forEach((e, n) => { const ey = e.y + (e.g ? kayma(L, s.f) : 0), a = e.x - p.x - p.dx * 0.25, b = ey - wy - p.dy * 0.25, d = Math.sqrt(a * a + b * b); if (d < q) { q = d; en = n; } });
      if (en >= 0 && (i < 0 || !s.y[i] || q < 0.45)) { p.el = s.z[en].it; s.z.splice(en, 1); return ses('al'); }
      if (i < 0) return; const c = L.g[i], e = s.y[i];
      if (e) { if (kap(e) && KAP[e.t].sabit) { if (yandi(e)) { bosalt(e); return ses('cop'); } if (e.i.length && !pisen(e)) { const m = e.i.pop(); e.c = Math.min(e.c, gerek(e)); p.el = { t: m.replace('+', ''), k: m.endsWith('+') ? 1 : 0, p: 0 }; return ses('al'); } return ses('olmaz'); } p.el = e; s.y[i] = null; return ses('al'); }
      if (HARF[c]) { p.el = { t: HARF[c], k: 0, p: 0 }; return ses('al'); }
      if (c === 'p' || c === 'g') { const r = c === 'p' ? 0 : 1; if (s.raf[r] > 0) { s.raf[r]--; p.el = { t: r ? 'bardak' : 'tabak', i: [], kir: 0 }; return ses('al'); } return ses('olmaz'); }
      if (c === 'i') { const r = s.iade[0] ? 0 : s.iade[1] ? 1 : -1; if (r >= 0) { p.el = { t: r ? 'bardak' : 'tabak', i: [], kir: s.iade[r] }; s.iade[r] = 0; return ses('al'); } }
      return;
    }
    const h = p.el; if (i < 0) { if (malz(h)) { const X = p.x + p.dx * 0.35, Y = p.y + p.dy * 0.35; s.z.push({ x: kati(L, s, p, X, Y) ? p.x : X, y: kati(L, s, p, X, Y) ? p.y : Y, g: p.g, it: h }); p.el = null; ses('koy'); } return; }
    const c = L.g[i], e = s.y[i];
    if (c === 'x') { if (malz(h)) { p.el = null; return ses('cop'); } if (sofra(h) && !h.kir && h.i.length || kap(h) && h.i.length) { if (kap(h)) bosalt(h); else h.i = []; return ses('cop'); } return ses('olmaz'); }
    if (c === 's') return sofra(h) && !h.kir ? teslim(L, s, k, i) : ses('olmaz');
    if (c === 'v') { if (sofra(h) && h.kir) { s.lav[h.t === 'tabak' ? 0 : 1] += h.kir; p.el = null; return ses('su'); } return ses('olmaz'); }
    if (c === 'p' || c === 'g') { const r = c === 'p' ? 0 : 1; if (sofra(h) && !h.kir && !h.i.length && (h.t === 'tabak') === !r) { s.raf[r]++; p.el = null; return ses('koy'); } return ses('olmaz'); }
    if (c === 'i') return ses('olmaz');
    if (e) {
      if (malz(h) && sofraAlir(e, kod(h))) { e.i.push(kod(h)); p.el = null; return ses('ekle'); }
      if (malz(h) && kapAlir(e, h)) { kabaKoy(e, h); p.el = null; return ses('ekle', 1); }
      if (kap(h) && sofra(e) && doldur(h, e)) return ses('doldur');
      if (kap(e) && sofra(h) && doldur(e, h)) return ses('doldur');
      if (malz(e) && sofraAlir(h, kod(e))) { h.i.push(kod(e)); s.y[i] = null; return ses('ekle'); }
      if (malz(e) && kapAlir(h, e)) { kabaKoy(h, e); s.y[i] = null; return ses('ekle', 1); }
      if (sofra(h) && sofra(e) && h.t === e.t) { if (h.kir && e.kir) { e.kir += h.kir; p.el = null; return ses('koy'); } if (!h.kir && !e.kir) { const q = [...e.i, ...h.i]; if (h.i.length && Object.values(TARIF).some((t) => t.k === e.t && alt(q, t.i))) { e.i = q; h.i = []; return ses('ekle'); } } }
      return ses('olmaz');
    }
    if (HARF[c]) { if (malz(h) && h.t === HARF[c] && !h.k && !h.p) { p.el = null; return ses('koy'); } if (sofraAlir(h, HARF[c])) { h.i.push(HARF[c]); return ses('ekle'); } if (kapAlir(h, { t: HARF[c], k: 0 })) { kabaKoy(h, { t: HARF[c], k: 0 }); return ses('ekle', 1); } }
    if ('ftad'.includes(c)) { if (kap(h)) { s.y[i] = h; p.el = null; return ses('koy', 1); } return ses('olmaz'); }
    if (konur(L, i)) { s.y[i] = h; p.el = null; return ses('koy'); } ses('olmaz');
  }
  function firlat(L, s, k) { const p = s.o[k]; s.u.push({ x: p.x + p.dx * 0.4, y: py(L, s, p) + p.dy * 0.4, dx: p.dx, dy: p.dy, n: 0, k, it: p.el }); p.el = null; olay(s, 'at', p.x, py(L, s, p)); }
  function ucan(L, s) {
    s.u = s.u.filter((q) => {
      q.n++; q.x += q.dx * 0.17; q.y += q.dy * 0.17; const i = kare(L, s.f, q.x, q.y), c = i < 0 ? '~' : L.g[i];
      if (q.n > 5) { for (let k = 0; k < 2; k++) { const p = s.o[k]; if (k === q.k || p.el || p.ol) continue; const a = p.x - q.x, b = py(L, s, p) - q.y; if (a * a + b * b < 0.36) { p.el = q.it; olay(s, 'kap', p.x, py(L, s, p)); return false; } }
        if (i >= 0 && s.y[i] && kapAlir(s.y[i], q.it)) { kabaKoy(s.y[i], q.it); olay(s, 'ekle', q.x, q.y, 1); return false; }
        if (c === 'k' && !s.y[i]) { s.y[i] = q.it; olay(s, 'koy', q.x, q.y); return false; } }
      if (c === '#') { q.x -= q.dx * 0.2; q.y -= q.dy * 0.2; q.n = 99; }
      if (q.n < 34) return true;
      const j = kare(L, s.f, q.x, q.y); if (j < 0 || L.g[j] === '~') { olay(s, 'suya', q.x, q.y); return false; }
      if (L.zemin[j]) { const g = grup(L, j % L.W); s.z.push({ x: q.x, y: q.y - (g ? kayma(L, s.f) : 0), g, it: q.it }); olay(s, 'koy', q.x, q.y); return false; }
      if (konur(L, j) && !s.y[j]) { s.y[j] = q.it; olay(s, 'koy', q.x, q.y); return false; }
      for (const [a, b] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const X = j % L.W + a, Y = Math.floor(j / L.W) + b, m = Y * L.W + X; if (X >= 0 && Y >= 0 && X < L.W && Y < L.H && L.zemin[m]) { s.z.push({ x: X + 0.5, y: Y + 0.5, g: grup(L, X), it: q.it }); olay(s, 'koy', X + 0.5, q.y); return false; } }
      olay(s, 'suya', q.x, q.y); return false;
    });
  }
  function calis(L, s, k) { const p = s.o[k], i = p.hd; p.is = -1; if (i < 0 || p.el) return; const e = s.y[i];
    if (L.g[i] === 'k' && malz(e) && MAL[e.t].d && !e.k) { p.is = i; if (++e.p >= DOGRA) { e.k = 1; e.p = 0; s.st[k][0]++; olay(s, 'bitti', ...orta(L, s.f, i)); } }
    else if (i === L.lav && s.lav[0] + s.lav[1]) { p.is = i; if (++s.lw >= YIKA) { s.lw = 0; const r = s.lav[0] ? 0 : 1; s.lav[r]--; s.raf[r]++; s.st[k][1]++; olay(s, 'temiz', ...orta(L, s.f, i), r); } } }

  // ---- Kedi: sahipsiz kıyma ve kaşarı kaçırır, yaklaşınca ürker ----
  const sever = (e) => !!e && (e.t === 'kiyma' || e.t === 'kasar');
  function kediYol(L, s, x, y, hx, hy) { const a = Math.floor(y) * L.W + Math.floor(x), b = Math.floor(hy) * L.W + Math.floor(hx); if (a === b) return [hx, hy]; const d = new Array(L.n).fill(-1), q = [b]; d[b] = 0; for (let n = 0; n < q.length; n++) { const i = q[n], X = i % L.W, Y = (i - X) / L.W; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = (Y + v) * L.W + X + u; if (X + u < 0 || Y + v < 0 || X + u >= L.W || Y + v >= L.H || d[j] >= 0 || !L.zemin[j]) continue; d[j] = d[i] + 1; if (j === a) return [X + 0.5, Y + 0.5]; q.push(j); } } return null; }
  function kediAdim(L, s) {
    const k = s.kd; if (!k) return; const ev = [L.kedi % L.W + 0.5, Math.floor(L.kedi / L.W) + 0.5], git = (hx, hy, v) => { const n = kediYol(L, s, k.x, k.y, hx, hy); if (!n) return true; const a = n[0] - k.x, b = n[1] - k.y, d = Math.sqrt(a * a + b * b); if (a > 0.01) k.dx = 1; else if (a < -0.01) k.dx = -1; if (d <= v) { k.x = n[0]; k.y = n[1]; return n[0] === hx && n[1] === hy; } k.x += a / d * v; k.y += b / d * v; return false; };
    if (k.d === 0) { if (k.t > 0) { k.t--; return; } if (s.f % 30) return; let en = -1, q = 1e9; for (let i = 0; i < L.n; i++) if (sever(s.y[i]) && (L.g[i] === 'o' || L.g[i] === 'k')) { const a = i % L.W + 0.5 - k.x, b = Math.floor(i / L.W) + 0.5 - k.y, d = a * a + b * b; if (d < q) { q = d; en = i; } } if (en < 0) return; k.d = 1; k.h = en; k.t = 0; olay(s, 'miyav', k.x, k.y); return; }
    if (k.d === 1) {
      const kork = s.o.some((p) => { const a = p.x - k.x, b = p.y - k.y; return !p.ol && a * a + b * b < 1.7; }); if (kork || !sever(s.y[k.h])) { k.d = 2; k.t = 0; if (kork) olay(s, 'tisla', k.x, k.y); return; }
      let hx = -1, hy = 0, q = 1e9; for (const [a, b] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const X = k.h % L.W + a, Y = Math.floor(k.h / L.W) + b; if (X < 0 || Y < 0 || X >= L.W || Y >= L.H || !L.zemin[Y * L.W + X]) continue; const u = X + 0.5 - k.x, v = Y + 0.5 - k.y, d = u * u + v * v; if (d < q) { q = d; hx = X + 0.5; hy = Y + 0.5; } }
      if (hx < 0) { k.d = 2; return; } if (git(hx, hy, 0.04) && ++k.t > 45) { k.el = s.y[k.h]; s.y[k.h] = null; k.d = 2; k.t = 0; olay(s, 'caldi', k.x, k.y); } return;
    }
    if (git(ev[0], ev[1], k.el ? 0.05 : 0.08)) { k.t = k.el ? 1500 : 480; k.el = null; k.d = 0; k.h = -1; }
  }

  function siparis(L, s) {
    const d = L.def, sonsuz = d.sonsuz, zor = sonsuz ? Math.max(0.42, 1 - s.f / 60 / 420) : 1; for (const o of s.sip) o.t--;
    while (s.sip.length && s.sip.some((o) => o.t <= 0)) { const j = s.sip.findIndex((o) => o.t <= 0); s.sip.splice(j, 1); s.nk++; s.ko = 0; if (!sonsuz) s.p = Math.max(0, s.p - 8); olay(s, 'kacti', 0, 0); }
    if (s.f >= s.sn && s.sip.length < 5) { const n = d.tarif.length; let a = zar(s, n); if (s.sip.filter((o) => o.r === d.tarif[a]).length > 1) a = (a + 1 + zar(s, n)) % n; if (s.sid < n) a = s.sid; const T = Math.floor((d.sabir || 60) * 60 * (0.55 + 0.45 * zor)); s.sip.push({ id: ++s.sid, r: d.tarif[a], t: T, T, kim: d.fisilti ? s.sid % 2 : -1 }); s.sn = s.f + Math.floor(d.ara * 60 * zor); olay(s, 'siparis', 0, 0); }
    if (!s.sip.length && s.sn > s.f + 60) s.sn = s.f + 60;
  }
  function step(L, s, inp) {
    s.f++; if (s.son) return; const buz = L.def.buz, kd = kayma(L, s.f), tr = tramvay(L, s.f);
    for (const k of [0, 1]) {
      const p = s.o[k], b = inp[k], yeni = b & ~p.a; p.a = b;
      if (p.ol) { if (--p.ol === 0) { const i = L.bas[k]; p.x = i % L.W + 0.5; p.y = Math.floor(i / L.W) + 0.5; p.vx = p.vy = 0; } p.hd = p.is = -1; continue; }
      let ix = (b & 2 ? 1 : 0) - (b & 1 ? 1 : 0), iy = (b & 8 ? 1 : 0) - (b & 4 ? 1 : 0); if (ix && iy) { ix *= Math.SQRT1_2; iy *= Math.SQRT1_2; } if (ix || iy) { p.dx = ix; p.dy = iy; }
      if (p.ac) p.ac--; if (yeni & 64 && !p.ac) { p.at = 9; p.ac = 42; olay(s, 'atil', p.x, p.y + (p.g ? kd : 0)); }
      const v = p.at ? HIZ * 2.7 : HIZ, tx = (p.at ? p.dx : ix) * v, ty = (p.at ? p.dy : iy) * v, q = p.at ? 1 : buz ? 0.05 : 0.38; if (p.at) p.at--; p.vx += (tx - p.vx) * q; p.vy += (ty - p.vy) * q; if (p.vx * p.vx + p.vy * p.vy < 1e-6) p.vx = p.vy = 0;
      yuru(L, s, p, p.vx, p.vy, ix || iy ? 1 : 0);
      p.hd = hedef(L, s, p); if (yeni & 16) alKoy(L, s, k); p.is = -1; if (b & 32) { if (yeni & 32 && malz(p.el)) firlat(L, s, k); else calis(L, s, k); }
      if (tr && L.ray.includes(Math.floor(p.y))) { const x = tramX(L, tr); if (tr.y > 0 ? p.x > x - 4 && p.x < x + 0.2 : p.x < x + 4 && p.x > x - 0.2) { olay(s, 'carpti', p.x, p.y); kurtar(L, s, p.el); p.el = null; p.ol = 170; } }
    }
    { const [a, b] = s.o; if (a.g === b.g && !a.ol && !b.ol) { let x = b.x - a.x, y = b.y - a.y, d = Math.sqrt(x * x + y * y); if (d < 0.62) { if (d < 0.001) { x = 1; y = 0; d = 1; } const q = Math.min(0.022, (0.62 - Math.min(d, 0.62)) / 2) / d; // yumuşak itme: dar yerde birbirinin yanından geçilir
      yuru(L, s, a, -x * q, -y * q, 0); yuru(L, s, b, x * q, y * q, 0); } } }
    if (tr) { const x = tramX(L, tr); s.z = s.z.filter((e) => !(L.ray.includes(Math.floor(e.y)) && Math.abs(e.x - (x - tr.y * 2)) < 2.2)); }
    if (L.def.tram && (s.f + 90) % (L.def.tram.ara * 60) === L.def.tram.ara * 60 - 150) olay(s, 'can', 0, 0);
    ucan(L, s); kediAdim(L, s);
    for (const i of L.ocak) { const e = s.y[i]; if (!e || !e.i.length) continue; const g = gerek(e), t = pisen(e); if (e.c < g || (t && KAP[e.t].yan && e.c < g + YAN)) { e.c++; if (t && e.c === g) olay(s, 'pisti', ...orta(L, s.f, i)); if (e.c === g + YAN) { s.yan++; olay(s, 'yandi', ...orta(L, s.f, i)); } } }
    if (s.f % BT === 0) for (const i of L.bant) { const j = L.sonra(i), e = s.y[i]; if (e && j >= 0 && konur(L, j) && !s.y[j]) { s.y[j] = e; s.y[i] = null; e.bm = s.f; } }
    s.don = s.don.filter(([f, r]) => { if (s.f < f) return true; s.iade[r]++; olay(s, 'iade', ...orta(L, s.f, L.iade)); return false; });
    siparis(L, s);
    if (L.def.sonsuz ? s.nk >= 3 : s.f >= L.sure) { s.son = s.f; olay(s, 'son', 0, 0); } else if (!L.def.sonsuz && L.sure - s.f === 1800) olay(s, 'son30', 0, 0);
  }
  const yildiz = (L, s) => L.def.para.reduce((n, q) => n + (s.p >= q ? 1 : 0), 0);
  const karanlik = (L, f) => { const k = L.def.karart; if (!k) return 0; const t = f / 60 % (k.ara + k.sure); return t < k.ara ? 0 : Math.min(1, (t - k.ara) * 4, (k.ara + k.sure - t) * 4); };
  const api = { MAL, KAP, TARIF, HARF, KAPH, BANT, DOGRA, YIKA, UYAR, YAN, BT, R, build, init, clone, step, kayma, kare, orta, grup, py, kapali, tramvay, tramX, karanlik, malz, kap, sofra, kod, pisen, hazir, yandi, gerek, kapAlir, sofraAlir, tarifi, konur, cisim, yildiz, alt, sever }; root.DemliSim = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
