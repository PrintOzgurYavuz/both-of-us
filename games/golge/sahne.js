// Gölge Oyunu odası: iki duvarın dokusu, çizgileri, yarı gölgeli gölgesi, canlanan resmi ve köşeden görünüş. Ekran ölçüsü 1600x900 üstünden düşünülür.
(function (root) {
  const S = root.GolgeSim, Z = root.GolgeCizim, CN = root.GolgeCanlan, LV = root.GOLGE_LEVELS, { TAU, mix, cl, yum, rnd, hx, rg, ara, tuval } = Z;
  const OL = 8.4, X0 = 800, Y0 = 540, ALT = 668, wx = (u) => X0 + u * OL, wy = (v) => Y0 - v * OL, GOLGE = '#241007';
  const duvTr = (c, r, x0, y0) => c.setTransform(OL * r, 0, 0, -OL * r, (X0 - x0) * r, (Y0 - y0) * r); // duvar birimi -> tuval
  const NOK = [[0, 0]]; for (let i = 0; i < 12; i++) { const k = i < 4 ? 0.52 : 1, a = i < 4 ? i * TAU / 4 : (i + 0.5) * TAU / 8; NOK.push([Math.cos(a) * k, Math.sin(a) * k]); } const HIZ = [NOK[0], ...NOK.filter((_, i) => i > 4 && i % 2)]; // kıpırdarken beş nokta yeter, durunca on üçe çıkar // lambanın fitili nokta değildir: on üç noktadan bakılır
  // Bir duvar. alan: [x0, y0, x1, y1] ekranda kapladığı yer, r: tuval ölçeği
  class Duvar {
    constructor(L, i, w, alan, r, o = {}) { this.L = L; this.i = i; this.w = w; this.al = alan; this.r = r; this.o = o; this.M = Z.MEVSIM[LV[i].mev]; this.on = []; this.an = ''; this.rg = Math.min(o.gk ? r : 0.56, r * (o.gk || 0.62)); const W = alan[2] - alan[0], H = alan[3] - alan[1]; this.W = W; this.H = H; this.doku(); }
    doku() {
      const { r, M, w, W, H, al } = this, k = this.ar = tuval(W * r, H * r), c = k.getContext('2d'), t = this.i * 13 + w * 57 + 3; c.setTransform(r, 0, 0, r, -al[0] * r, -al[1] * r); Z.siva(c, al[0], al[1], W, H, M, t, r); const e = wy(0) + 6; // etek: eski badana, üstünde kuşak
      { const T = hx(M.d), K = hx(M.k); c.globalCompositeOperation = 'multiply'; c.fillStyle = rg([255 * K[0] / T[0], 255 * K[1] / T[1], 255 * K[2] / T[2]]); c.fillRect(al[0], e, W, al[3] - e); c.globalCompositeOperation = 'source-over'; } c.globalAlpha = 0.75; c.fillStyle = M.e; c.fillRect(al[0], e - 3, W, 6); c.globalAlpha = 1; Z.desen(c, M, al[0], al[2], e + 38, 26);
      const X = wx(0), G = c.createRadialGradient(X, 300, 120, X, 320, 1050); for (const [a, b] of [[0, 'rgba(255,214,140,.32)'], [0.34, 'rgba(255,190,110,.05)'], [0.62, 'rgba(70,28,8,.34)'], [1, 'rgba(20,8,6,.86)']]) G.addColorStop(a, b); c.fillStyle = G; c.fillRect(al[0], al[1], W, H); // lamba ışığı ortada toplanır
    }
    // liste: [[hangi duvarın resmi, 0 bütün, 1 sol yarı, 2 sağ yarı]]
    hedef(per, liste) {
      const a = `${per}|${liste}`; if (a === this.ha) return; this.ha = a; const { L, r, al, W, H } = this, h = L.hd[per]; this.cz = tuval(W * r, H * r); this.alt = tuval(W * r, H * r); const C = this.cz.getContext('2d'), A = this.alt.getContext('2d'), M = tuval(W * r, H * r), m = M.getContext('2d'), D = tuval(W * r, H * r), d = D.getContext('2d');
      for (const [w, yari] of liste) {
        const l = S.lambalar(L, h.p)[w], P = CN.parcalar(L, h.p, w, l), top = (cam) => { const q = new Path2D(); for (const [, x] of P) if (cam === undefined || L.cam[x.i] === cam) q.addPath(x); return q; };
        const kirp = (c) => { if (!yari) return; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-out'; const x = (X0 - al[0]) * r; if (yari === 1) c.fillRect(x, 0, M.width, M.height); else c.fillRect(0, 0, x, M.height); c.restore(); };
        const sil = (c) => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, M.width, M.height); }, bas = (yol, inceCam) => { // maskenin dış kenarını kömürle çizer
          sil(m); duvTr(m, r, al[0], al[1]); m.fillStyle = '#000'; m.fill(yol); for (const x of L.ek) if (x[0] === w) { const q = new Path2D(); for (const [, z] of CN.parcalar(L, h.p, w, [x[1], x[2], x[3]])) q.addPath(z); sil(d); duvTr(d, r, al[0], al[1]); d.fillStyle = '#000'; d.fill(q); m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = 'destination-in'; m.drawImage(D, 0, 0); m.globalCompositeOperation = 'source-over'; }
          const cember = (kal, renk, a) => { sil(d); for (let j = 0; j < 20; j++) d.drawImage(M, Math.cos(j * TAU / 20) * kal * r, Math.sin(j * TAU / 20) * kal * r); d.globalCompositeOperation = 'destination-out'; d.drawImage(M, 0, 0); d.globalCompositeOperation = 'source-in'; d.fillStyle = renk; d.fillRect(0, 0, D.width, D.height); kirp(d); return a; };
          const cz = (c, kal, renk, al2) => { cember(kal, renk); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = al2; c.drawImage(D, 0, 0); c.restore(); };
          cz(A, 9, '#ffcf74', 0.4); cz(A, 5, '#ffe9b8', 1);
          cz(C, inceCam ? 4 : 6.2, '#f6e7c6', inceCam ? 0.34 : 0.42); cz(C, inceCam ? 2.4 : 3.8, inceCam ? '#1f5a49' : '#1c1210', inceCam ? 0.8 : 0.95);
          sil(d); d.drawImage(M, 0, 0); d.globalCompositeOperation = 'source-in'; d.setTransform(r, 0, 0, r, 0, 0); d.strokeStyle = inceCam ? '#1f5a49' : '#2a1810'; d.lineWidth = 1.5; d.beginPath(); const T2 = tuval(M.width, M.height), t2 = T2.getContext('2d'); t2.setTransform(r, 0, 0, r, 0, 0); t2.strokeStyle = d.strokeStyle; t2.lineWidth = 1.6; t2.beginPath(); for (let x = -H; x < W; x += inceCam ? 17 : 11) { t2.moveTo(x, H); t2.lineTo(x + H * 0.8, 0); } t2.stroke(); d.setTransform(1, 0, 0, 1, 0, 0); d.drawImage(T2, 0, 0); kirp(d); C.save(); C.globalAlpha = 0.24; C.drawImage(D, 0, 0); C.restore(); };
        const cam = L.cam.some((x, i) => x && L.e[i]); if (cam) { bas(top(true), 1); bas(top(false)); } else bas(top());
        // resmi tamamlayan serbest çizgiler
        sil(d); duvTr(d, r, al[0], al[1]); d.lineCap = d.lineJoin = 'round'; for (const [kal, renk, a2] of [[1.15, '#f6e7c6', 0.3], [0.62, '#241511', 0.72]]) { d.strokeStyle = renk; d.globalAlpha = a2; d.lineWidth = kal; for (const s of L.def[w ? 'cB' : 'cA']) d.stroke(Z.yolAl(s)); } d.globalAlpha = 1; kirp(d); C.drawImage(D, 0, 0);
      }
      if (liste.some((q) => q[1])) { C.save(); C.setTransform(r, 0, 0, r, -al[0] * r, -al[1] * r); C.strokeStyle = 'rgba(28,18,16,.7)'; C.lineWidth = 2.4; C.setLineDash([14, 11]); C.beginPath(); C.moveTo(X0, 40); C.lineTo(X0, Y0); C.stroke(); C.restore(); }
      { C.save(); C.globalCompositeOperation = 'destination-out'; C.globalAlpha = 0.5; const p = C.createPattern(Z.komurGren(), 'repeat'); p.setTransform(new DOMMatrix().scale(0.8 * r)); C.fillStyle = p; C.fillRect(0, 0, this.cz.width, this.cz.height); C.restore(); } // kömür sıvanın çukurlarına girmez
    }
    tv(ad) { const n = tuval(this.W * this.rg, this.H * this.rg); return this[ad] || (this[ad] = n); }
    // Her eşyanın gölgesi kendi küçük tuvalinde durur; yalnız kıpırdayanınki yeniden çizilir. Dönen: { a: anahtar, k: tuval, b: [x, y, w, h] dolu yer }
    esya(p, l, ro, k, sec) { // elde tutulanın gölgesi hafif kızıldır
      const { L, w, rg: r, al } = this, K = this.on[k] || (this.on[k] = []), en = Math.ceil(this.W * r), boy = Math.ceil(this.H * r); return L.e.map((e, i) => {
        if (!e || (L.yok && L.yok[i])) return null; const q = S.durus(L, p, i), a = `${q.map((x) => x.toFixed(2))}|${l.map((x) => x.toFixed(2))}|${ro}${i === sec ? 's' : ''}`; let Q = K[i]; if (Q && Q.a === a && !Q.hiz) return Q; if (!Q) { Q = K[i] = { k: tuval(en, boy), b: null }; Q.c = Q.k.getContext('2d'); } const c = Q.c, hiz = Q.hiz = !!Q.a && Q.a !== a && !this.o.tam, N2 = hiz ? HIZ : NOK, al2 = hiz ? 0.204 : 0.0785; if (hiz) this.kaba = 1; Q.a = a; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; if (Q.b) c.clearRect(...Q.b); duvTr(c, r, al[0], al[1]); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(${L.cam[i] ? '24,92,66' : i === sec ? '87,35,12' : '36,16,7'},${al2})`; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        for (const [x, y] of N2) { const P = new Path2D(); for (const o of S.izdusum(e, q, w, [l[0] + x * ro * 2, l[1], l[2] + y * ro * 2])) { CN.ekle(P, o.p); for (let j = 0; j < o.p.length; j += 2) { const X = o.p[j], Y = o.p[j + 1]; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; } if (o.h) for (const h of o.h) CN.ekle(P, h, 1); } c.fill(P); }
        const X = cl(Math.floor((wx(x0) - al[0]) * r) - 2, 0, en), Y = cl(Math.floor((wy(y1) - al[1]) * r) - 2, 0, boy); Q.b = [X, Y, cl(Math.ceil((wx(x1) - al[0]) * r) + 2, X, en) - X, cl(Math.ceil((wy(y0) - al[1]) * r) + 2, Y, boy) - Y]; return Q; });
    }
    // p: duruşlar (kesirli olabilir), l: lamba sapması, sec: elde tutulan eşya, ro: fitilin büyüklüğü
    golge(p, l, sec, ro) {
      const a = `${p.map((x) => x.toFixed(2))}|${l}|${sec}|${ro}`; if (a === this.an && !this.kaba) return; this.an = a; this.kaba = 0; const { L, w } = this, ek = L.ek.filter((x) => x[0] === w), camVar = L.cam.some(Boolean);
      const topla = (T, Y, cam) => { const o = T.getContext('2d'); o.clearRect(0, 0, T.width, T.height); const bas = (q) => { const [x, y, W, H] = q.b; if (W > 0 && H > 0) o.drawImage(q.k, x, y, W, H, x, y, W, H); }; Y.forEach((q, i) => q && L.cam[i] === !!cam && i !== sec && bas(q)); if (Y[sec] && L.cam[sec] === !!cam) bas(Y[sec]); };
      const Y = this.esya(p, l, ro, 0, sec), G = this.g || this.tv('g'); topla(G, Y); if (camVar) topla(this.cm || this.tv('cm'), Y, 1);
      if (ek.length) { const x = ek[0], G1 = this.g1 || this.tv('g1'), G2 = this.g2 || this.tv('g2'); topla(G1, this.esya(p, [x[1], x[2], x[3]], ro, 1, sec)); const q = G2.getContext('2d'); q.globalCompositeOperation = 'copy'; q.drawImage(G, 0, 0); q.globalCompositeOperation = 'destination-in'; q.drawImage(G1, 0, 0); }
    }
    koy(c, k, a = 1) { const { al } = this; if (!k || a <= 0) return; c.globalAlpha = a; c.drawImage(k, al[0], al[1], this.W, this.H); c.globalAlpha = 1; }
    golgeKoy(c, a = 1) { const { L, w } = this; if (this.cm) { c.globalCompositeOperation = 'multiply'; this.koy(c, this.cm, 0.62 * a); c.globalCompositeOperation = 'source-over'; } if (L.ek.some((x) => x[0] === w)) { this.koy(c, this.g, 0.3 * a); this.koy(c, this.g1, 0.3 * a); this.koy(c, this.g2, 0.8 * a); } else this.koy(c, this.g, 0.87 * a); }
    canli(t) { // canlanan resmi kendi tuvaline çizer
      const Q = this.cn || (this.cn = new CN.Canli(this.L, this.i, this.w)), { rg: r, al } = this, G = this.k || this.tv('k'), c = G.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, G.width, G.height); duvTr(c, r, al[0], al[1]); const ek = Q.P.length > 1; if (ek) this.k3 || this.tv('k3'); Q.koyu(c, t, GOLGE, ek ? this.k3 : null);
      if (this.L.cam.some(Boolean)) { const K = this.k2 || this.tv('k2'), o = K.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, K.width, K.height); duvTr(o, r, al[0], al[1]); Q.camli(o, t, 'rgb(24,92,66)'); }
    }
    canliKoy(c, t, a = 1) { if (this.k2) { c.globalCompositeOperation = 'multiply'; this.koy(c, this.k2, 0.6 * a); c.globalCompositeOperation = 'source-over'; } this.koy(c, this.k, 0.88 * a); if (a > 0) { c.save(); c.globalAlpha = a; c.globalCompositeOperation = 'screen'; c.transform(OL, 0, 0, -OL, X0, Y0); this.cn.isikli(c, t); c.restore(); } }
    birak() { for (const k of ['ar', 'cz', 'alt', 'g', 'g1', 'g2', 'cm', 'k', 'k2', 'k3']) if (this[k]) { this[k].width = this[k].height = 1; this[k] = null; } for (const K of this.on) for (const q of K) if (q) q.k.width = q.k.height = 1; this.on = []; this.ha = this.an = ''; }
  }
  // ----- köşeden görünüş: iki duvar dikey şeritlerle perspektife sokulur -----
  // K: { cx köşenin yeri, kc köşedeki boy, yh ufuk }, duvar resmi P (genişliği u -80..80, x0..x1), sx dış kenarın yeri, ks dış kenardaki boy
  function serit(c, P, al, ic, dis, kc, kd, yh, golg, n = 60) {
    c.save(); c.beginPath(); c.moveTo(ic, yh + (al[1] - yh) * kc); c.lineTo(dis, yh + (al[1] - yh) * kd); c.lineTo(dis, yh + (al[3] - yh) * kd - 3); c.lineTo(ic, yh + (al[3] - yh) * kc - 3); c.clip();
    const sag = dis > ic, W = P.width, z0 = 1 / kc, z1 = 1 / kd, H = al[3] - al[1]; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, T = (q) => q * z0 / (z1 + q * (z0 - z1)), t0 = T(a), t1 = T(b), k = 1 / (z0 + ((t0 + t1) / 2) * (z1 - z0)), xa = mix(ic, dis, a), xb = mix(ic, dis, b), s0 = sag ? t0 * W : W - t1 * W, sw = Math.max(0.5, (t1 - t0) * W); c.drawImage(P, s0, 0, sw, P.height, Math.min(xa, xb) - 0.6, yh + (al[1] - yh) * k, Math.abs(xb - xa) + 1.2, H * k); }
    if (golg) { const G = c.createLinearGradient(ic, 0, dis, 0); G.addColorStop(0, `rgba(16,6,3,${golg})`); G.addColorStop(0.16, `rgba(16,6,3,${golg * 0.3})`); G.addColorStop(0.5, 'rgba(16,6,3,0)'); c.fillStyle = G; c.fillRect(Math.min(ic, dis), -600, Math.abs(dis - ic), 1600); }
    { const y0 = yh + (al[3] - yh) * kc, y1 = yh + (al[3] - yh) * kd, d = Math.sign(dis - ic) || 1; c.strokeStyle = 'rgba(30,12,4,.85)'; c.lineWidth = 9; c.beginPath(); c.moveTo(ic - d, y0 - 6); c.lineTo(dis + d, y1 - 6); c.stroke(); } c.restore();
  }
  const PAN = [128, -300, 1472, ALT];
  class Kose { // iki duvarın küçük tuvalleri + bileşke; bitiş görünüşü, kapak, kart ve aynı klavye için
    constructor(L, i, r) { this.L = L; this.i = i; this.r = r; this.d = [0, 1].map((w) => new Duvar(L, i, w, PAN, r, { gk: 1 })); this.p = [0, 1].map(() => tuval(1344 * r, (ALT - PAN[1]) * r)); }
    canli(w, t, a = 1, once) { const D = this.d[w], c = this.p[w].getContext('2d'); c.setTransform(this.r, 0, 0, this.r, -PAN[0] * this.r, -PAN[1] * this.r); D.koy(c, D.ar); if (once) once(c, D); if (a > 0) { D.canli(Math.max(0, t)); D.canliKoy(c, Math.max(0, t), a); } }
    ciz(c, e, rol, x0 = 0, x1 = 1600) { // e: 0 oyuncunun kendi duvarı karşıda, 1 köşe açık. rol 2: hep açık
      const yh = 300, kc = mix(1, 0.56, e), cx = rol === 0 ? mix(128, 800, e) : mix(1472, 800, e), A = [cx, rol === 0 ? mix(1472, x1, e) : x1], B = [cx, rol === 0 ? x0 : mix(128, x0, e)];
      serit(c, this.p[1], PAN, B[0], B[1], kc, rol === 1 ? mix(1, 0.84, e) : mix(1.3, 0.84, e), yh, 0.5); serit(c, this.p[0], PAN, A[0], A[1], kc, rol === 0 ? mix(1, 0.84, e) : mix(1.3, 0.84, e), yh, 0.5); c.fillStyle = 'rgba(14,5,2,.55)'; c.fillRect(cx - 1.2, yh + (PAN[1] - yh) * kc, 2.4, (ALT - PAN[1]) * kc);
    }
    birak() { for (const d of this.d) d.birak(); for (const p of this.p) p.width = p.height = 1; }
  }
  root.GolgeSahne = { Duvar, Kose, OL, X0, Y0, ALT, PAN, wx, wy, serit, duvTr };
})(typeof window !== 'undefined' ? window : globalThis);
