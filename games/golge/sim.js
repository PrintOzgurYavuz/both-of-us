// Gölge Oyunu: masadaki eşyalar iki lambayla iki duvara gölge düşürür. 0 numara Ada duvarını (A), 1 numara Kıyı duvarını (B) görür.
// Dünya: x, y masa düzlemi, z yukarı. A lambası +x yönüne vurur, duvarı x = W; B lambası +y yönüne vurur, duvarı y = W. İki duvar (W, W) köşesinde birleşir.
//   Bu yüzden bir eşyayı kendi lambana çekmek (büyür), ötekinin duvarında onu yana kaydırır.
// Bir eşyanın duruşu 5 tamsayı: x, y, z (yarım birim), yon (düşey eksende dönüş), yat (kendi düzleminde yatma); açılar 240'ta bir tur.
// Gölge ölçüsü: duvar 160x80 hücrelik bit ızgara. Resim, hedefin PAY hücre dışına taşmıyor ve hedefin PAY hücreden uzak boş yeri kalmıyorsa tutar. Yalnız + - * / kullanılır, her tarayıcıda aynı çıkar.
(function (root) {
  const E = root.GOLGE_ESYA || (typeof require !== 'undefined' ? require('./esya.js') : null);
  const TUR = 240, W = 80, D = 114, LH = 28, EN = 160, BOY = 80, V0 = -12, SOZ = 5, N = SOZ * BOY, BEKLE = 45;
  // sin, cos tablosu: 1,5 derecelik dönüş art arda çarpılır, dörtte bir tur aynalanır
  const SI = new Float64Array(TUR), CO = new Float64Array(TUR); { let c = 1, s = 0; const a = 0.9996573249755573, b = 0.026176948307873153, q = TUR / 4; for (let i = 0; i <= q; i++) { const S = i === q ? 1 : s, C = i === q ? 0 : c; SI[i] = S; CO[i] = C; SI[(q * 2 - i) % TUR] = S; CO[(q * 2 - i) % TUR] = -C; SI[(q * 2 + i) % TUR] = -S; CO[(q * 2 + i) % TUR] = -C; if (i) { SI[TUR - i] = -S; CO[TUR - i] = C; } const x = c * a - s * b; s = s * a + c * b; c = x; } SI[0] = 0; CO[0] = 1; SI[q * 2] = 0; CO[q * 2] = -1; }
  const mod = (a) => ((a % TUR) + TUR) % TUR;

  // ----- izdüşüm: sim ile çizim aynı çokgenleri buradan alır -----
  // e: eşya biçimi, p: duruş [x, y, z, yon, yat], w: duvar 0 A, 1 B, l: lamba [yan, öne, yükseklik] sapması. Dönen: [{ p: [u, v, u, v...], h: delikler }]
  function izdusum(e, p, w, l) {
    const c = trig(CO, p[3]), s = trig(SI, p[3]), cr = trig(CO, p[4]), sr = trig(SI, p[4]), px = p[0] / 2, py = p[1] / 2, pz = p[2] / 2, la = l[0] / 2, ld = -D + l[1] / 2, lh = LH + l[2] / 2, K = W - ld, o = [];
    const nk = (x, y, z, q) => { const X = x * cr - z * sr, Z = x * sr + z * cr, wx = px + X * s + y * c, wy = py - X * c + y * s, a = w ? wx : -wy, m = K / ((w ? wy : wx) - ld); q.push(la + (a - la) * m, lh + (pz + Z - lh) * m); };
    for (const g of e.g) {
      if (g.t === 'd') { // dönel: halkalar arası dışbükey parçalar; eksen z ya da x
        let on = null; for (const [z, r] of g.r) { const h = []; const n = r < 0.05 ? 1 : HAL.length; for (let i = 0; i < n; i++) { const a = HAL[i][0] * r, b = HAL[i][1] * r; if (g.x) nk(g.e[0] + z, g.e[1] + a, g.e[2] + b, h); else nk(g.e[0] + a, g.e[1] + b, g.e[2] + z, h); } if (on) o.push({ p: zarf(on.concat(h)), g }); on = h; }
      } else if (g.t === 'k') { const h = [], m = []; nk(g.e[0], g.e[1], g.e[2], h); nk(g.e[0], g.e[1], g.e[2] + g.r, m); const dx = m[0] - h[0], dy = m[1] - h[1], R = Math.sqrt(dx * dx + dy * dy), q = []; for (const [a, b] of HAL) q.push(h[0] + a * R, h[1] + b * R); o.push({ p: q, g }); }
      else if (g.t === 't') { // tel: her ara, iki ucu yuvarlak bir çubuk
        let X0 = 0, Y0 = 0, R0 = 0, on = 0; for (const n of g.n) { const h = []; nk(n[0], n[1], n[2], h); const wx = px + (n[0] * cr - n[2] * sr) * s + n[1] * c, wy = py - (n[0] * cr - n[2] * sr) * c + n[1] * s, R = (n[3] ? n[3] * (e.o || 1) : g.r) * K / ((w ? wy : wx) - ld), x = h[0], y = h[1]; if (on) { let dx = x - X0, dy = y - Y0; const u = Math.sqrt(dx * dx + dy * dy); if (u > 0.001) { dx /= u; dy /= u; } else { dx = 1; dy = 0; } const q = []; for (const [a, b, v] of CUB) { const r = v ? R : R0; q.push((v ? x : X0) + (a * dx - b * dy) * r, (v ? y : Y0) + (a * dy + b * dx) * r); } o.push({ p: q, g }); } X0 = x; Y0 = y; R0 = R; on = 1; }
      } else { // levha: iki yüzü ve kenarları; delikliyse dışı dışbükeydir
        const a = [], b = [], y = g.y || 0; for (const [x, z] of g.p) { nk(x, y - g.k, z, a); nk(x, y + g.k, z, b); }
        if (g.b) { const h = []; for (const d of g.h || []) { const q = [], r = []; for (const [x, z] of d) { nk(x, y - g.k, z, q); nk(x, y + g.k, z, r); } const k = kesis(yonlu(q), yonlu(r)); if (k.length >= 6) h.push(k); } o.push({ p: zarf(a.concat(b)), h: h.length ? h : null, g }); }
        else { o.push({ p: a, g }, { p: b, g }); for (let i = 0; i < a.length; i += 2) { const j = (i + 2) % a.length; o.push({ p: [a[i], a[i + 1], a[j], a[j + 1], b[j], b[j + 1], b[i], b[i + 1]], g, kenar: 1 }); } }
      }
    }
    return o;
  }
  // ara değer (çizim yumuşatması kesirli açı isteyebilir; sim hep tamsayı verir)
  const trig = (T, a) => { const f = Math.floor(a), k = a - f, i = mod(f); return k ? T[i] * (1 - k) + T[(i + 1) % TUR] * k : T[i]; };
  const HAL = Array.from({ length: 20 }, (_, i) => [CO[i * 12], SI[i * 12]]), CUB = [[0, -1, 1], [0.7071, -0.7071, 1], [1, 0, 1], [0.7071, 0.7071, 1], [0, 1, 1], [0, 1, 0], [-0.7071, 0.7071, 0], [-1, 0, 0], [-0.7071, -0.7071, 0], [0, -1, 0]];
  const ZS = new Int32Array(64), ZH = new Int32Array(130);
  function zarf(q) { // dışbükey zarf (Andrew); en çok 64 nokta
    const n = q.length >> 1; for (let i = 0; i < n; i++) { const x = q[i * 2], y = q[i * 2 + 1]; let j = i - 1; while (j >= 0) { const k = ZS[j], X = q[k * 2]; if (X < x || (X === x && q[k * 2 + 1] <= y)) break; ZS[j + 1] = k; j--; } ZS[j + 1] = i; }
    let m = 0, t = 0; for (let g = 0; g < n * 2 - 1; g++) { const i = ZS[g < n ? g : n * 2 - 2 - g], x = q[i * 2], y = q[i * 2 + 1]; if (g === n) t = m - 1; while (m >= t + 2) { const a = ZH[m - 2] * 2, b = ZH[m - 1] * 2, ax = q[a], ay = q[a + 1]; if ((q[b] - ax) * (y - ay) - (q[b + 1] - ay) * (x - ax) > 0) break; m--; } ZH[m++] = i; }
    const h = new Array((m - 1) * 2); for (let i = 0; i < m - 1; i++) { h[i * 2] = q[ZH[i] * 2]; h[i * 2 + 1] = q[ZH[i] * 2 + 1]; } return h;
  }
  const yonlu = (p) => { let a = 0; for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length; a += p[i] * p[j + 1] - p[j] * p[i + 1]; } if (a >= 0) return p; const q = []; for (let i = p.length - 2; i >= 0; i -= 2) q.push(p[i], p[i + 1]); return q; };
  function kesis(a, b) { // iki dışbükey çokgenin ortak yeri: deliğin iki yüzünden de geçen ışık
    let o = a; for (let i = 0; i < b.length && o.length; i += 2) { const j = (i + 2) % b.length, x0 = b[i], y0 = b[i + 1], dx = b[j] - x0, dy = b[j + 1] - y0, q = []; for (let k = 0; k < o.length; k += 2) { const l = (k + 2) % o.length, f = dx * (o[k + 1] - y0) - dy * (o[k] - x0), g = dx * (o[l + 1] - y0) - dy * (o[l] - x0); if (f >= 0) q.push(o[k], o[k + 1]); if ((f > 0 && g < 0) || (f < 0 && g > 0)) { const t = f / (f - g); q.push(o[k] + (o[l] - o[k]) * t, o[k + 1] + (o[l + 1] - o[k + 1]) * t); } } o = q; } return o;
  }

  // ----- bit ızgara -----
  function satir(M, r, a, b, sil) { // r satırında [a, b) sütunları
    if (a < 0) a = 0; if (b > EN) b = EN; for (let w = a >> 5; a < b; w++) { const u = Math.min(b, (w + 1) * 32), n = u - a, m = n === 32 ? -1 : ((1 << n) - 1) << (a & 31); if (sil) M[r * SOZ + w] &= ~m; else M[r * SOZ + w] |= m; a = u; }
  }
  const XS = new Float64Array(BOY * 32), XN = new Int32Array(BOY); function doldur(M, p, sil) { // hücre ortası çokgenin içindeyse dolu (çift-tek)
    const n = p.length; let lo = 1e9, hi = -1e9; for (let i = 1; i < n; i += 2) { if (p[i] < lo) lo = p[i]; if (p[i] > hi) hi = p[i]; } lo = Math.max(0, Math.ceil(lo - V0 - 0.5)); hi = Math.min(BOY - 1, Math.floor(hi - V0 - 0.5)); for (let r = lo; r <= hi; r++) XN[r] = 0;
    for (let i = 0; i < n; i += 2) {
      const j = i + 2 === n ? 0 : i + 2; let x0 = p[i], y0 = p[i + 1] - V0 - 0.5, x1 = p[j], y1 = p[j + 1] - V0 - 0.5; if (y0 === y1) continue; if (y0 > y1) { let t = x0; x0 = x1; x1 = t; t = y0; y0 = y1; y1 = t; }
      let a = Math.ceil(y0), b = Math.ceil(y1) - 1; if (a < 0) a = 0; if (b >= BOY) b = BOY - 1; if (a > b) continue; const k = (x1 - x0) / (y1 - y0);
      for (let r = a; r <= b; r++) { const x = x0 + (r - y0) * k; let m = XN[r]; if (m > 31) continue; const o = r * 32; while (m > 0 && XS[o + m - 1] > x) { XS[o + m] = XS[o + m - 1]; m--; } XS[o + m] = x; XN[r]++; }
    }
    for (let r = lo; r <= hi; r++) for (let i = 0; i + 1 < XN[r]; i += 2) satir(M, r, Math.ceil(XS[r * 32 + i] + EN / 2 - 0.5), Math.ceil(XS[r * 32 + i + 1] + EN / 2 - 0.5), sil);
  }
  const say32 = (v) => { v -= (v >>> 1) & 0x55555555; v = (v & 0x33333333) + ((v >>> 2) & 0x33333333); return (((v + (v >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24; };
  const say = (M) => { let n = 0; for (let i = 0; i < N; i++) if (M[i]) n += say32(M[i]); return n; };
  const TMP = new Int32Array(N);
  function buyut(S, O, kare) { // bir hücre genişletir; kare: köşeler de
    for (let r = 0; r < BOY; r++) for (let w = 0; w < SOZ; w++) { const i = r * SOZ + w, v = S[i]; TMP[i] = v | (v << 1) | (v >>> 1) | (w ? S[i - 1] >>> 31 : 0) | (w < SOZ - 1 ? S[i + 1] << 31 : 0); }
    for (let r = 0; r < BOY; r++) for (let w = 0; w < SOZ; w++) { const i = r * SOZ + w, K = kare ? TMP : S; O[i] = TMP[i] | (r ? K[i - SOZ] : 0) | (r < BOY - 1 ? K[i + SOZ] : 0); }
  }
  function kaydir(S, O, k) { // k hücrelik kare genişletme (k < 32); önceden en az k / 2 genişlemiş maske için boşluksuz
    const t = 32 - k; for (let r = 0; r < BOY; r++) for (let w = 0, i = r * SOZ; w < SOZ; w++, i++) { const v = S[i]; TMP[i] = v | (v << k) | (v >>> k) | (w ? S[i - 1] >>> t : 0) | (w < SOZ - 1 ? S[i + 1] << t : 0); }
    for (let r = 0, i = 0; r < BOY; r++) for (let w = 0; w < SOZ; w++, i++) O[i] = TMP[i] | (r >= k ? TMP[i - SOZ * k] : 0) | (r + k < BOY ? TMP[i + SOZ * k] : 0);
  }
  const A1 = new Int32Array(N), pay = (S, O) => { buyut(S, A1, 0); buyut(A1, O, 1); return O; }; // iki hücrelik pay
  const yeni = () => new Int32Array(N);

  // ----- sahne -----
  // Sahne tanımı: e: eşyalar { t: tür, k: sahipleri [x, y, z, yon, yat] (0, 1, -1 oynamaz), c: çözüm duruşu, b: başlangıç duruşu, sn: [en az, en çok] sınırlar (isteğe bağlı), tasi: taşıyan eşya no }
  //   ip: [[a, b, toplam]] yükseklikleri birbirine bağlı iki eşya; l: ek lamba [duvar, yan, öne, yükseklik]; perde: [[duruşlar]] ikinci perdenin çözümü; lamba eşyası t 'lamba0' ve 'lamba1'dir
  const SINIR = [[-56, 56], [-56, 56], [20, 84], null, null], LS = [[-44, 44], [-40, 40], [-30, 30]];
  const lambaMi = (t) => t === 'lamba0' ? 0 : t === 'lamba1' ? 1 : -1;
  function build(d) {
    const n = d.e.length, L = { def: d, n, e: d.e.map((q) => (E.ESYA[q.t] ? E.olcek(E.ESYA[q.t], q.o) : null)), cam: d.e.map((q) => !!(E.ESYA[q.t] && E.ESYA[q.t].cam)), hd: [], ok: [null, null], yok: null, mk: [0, 1].map(() => d.e.map(() => [])) };
    L.lm = d.e.map((q) => lambaMi(q.t)); L.ek = d.l || []; L.par = [0, 1].map((k) => d.e.map((_, i) => i).filter((i) => d.e[i].k.includes(k)));
    const per = [d.e.map((q) => q.c), ...(d.perde || [])]; for (const c of per) { const p = [].concat(...c.map((q) => [...q, ...[0, 0, 0, 0, 0].slice(q.length)])); sar(L, p); L.hd.push({ p, w: [0, 1].map((w) => hedef(L, p, w)) }); }
    L.bas = [].concat(...d.e.map((q) => [...q.b])); sar(L, L.bas); return L;
  }
  function hedef(L, p, w) { const G = golge(L, p, w), O = Int32Array.from(G.o), U = Int32Array.from(G.u), h = { o: O, u: U, od: pay(O, yeni()), ud: pay(U, yeni()), alan: say(U), cam: L.cam.some(Boolean) }; h.esik = Math.max(6, Math.round(h.alan * 0.01)); return h; }
  function sar(L, p) { // bağlı değerleri tutarlı kılar
    for (const [a, b, t] of L.def.ip || []) p[b * 5 + 2] = t - p[a * 5 + 2];
  }
  const LB = [[0, 0, 0], [0, 0, 0]]; function lambalar(L, p) { for (const w of [0, 1]) LB[w] = [0, 0, 0]; for (let i = 0; i < L.n; i++) if (L.lm[i] >= 0) LB[L.lm[i]] = [p[i * 5], p[i * 5 + 1], p[i * 5 + 2]]; return LB; }
  // Taşınan eşyanın dünyadaki duruşu: taşıyıcı döndükçe yeri de yönü de döner
  function durus(L, p, i) { const q = L.def.e[i], o = i * 5; if (q.tasi === undefined) return [p[o], p[o + 1], p[o + 2], p[o + 3], p[o + 4]]; const t = q.tasi * 5, a = p[t + 3], c = trig(CO, a), s = trig(SI, a); return [p[t] + p[o] * c - p[o + 1] * s, p[t + 1] + p[o] * s + p[o + 1] * c, p[o + 2], p[o + 3] + a, p[o + 4]]; }
  function maske(L, p, i, w, l, y) { // tek eşyanın gölge maskesi; son kırk duruşu saklanır (geri sarma aynı duruşları yeniden ister)
    const q = durus(L, p, i), a = `${q}|${l}`, K = L.mk[w][i][y] || (L.mk[w][i][y] = new Map()), e = K.get(a); if (e) return e; let m; if (K.size >= 40) { const [k, v] = K.entries().next().value; K.delete(k); m = v; m.fill(0); } else m = yeni();
    for (const c of izdusum(L.e[i], q, w, l)) { doldur(m, c.p); if (c.h) for (const h of c.h) doldur(m, h, 1); } K.set(a, m); return m;
  }
  const GO = [[yeni(), yeni()], [yeni(), yeni()]], EK = yeni(), EU = yeni(); function golge(L, p, w) { // o: koyu gölge, u: camla birlikte. Ek lamba varsa yalnız iki gölgenin üst üste bindiği yer koyudur
    const l = lambalar(L, p)[w], [o, u] = GO[w]; o.fill(0); u.fill(0); const kat = (O, U, l2, y) => { for (let i = 0; i < L.n; i++) { if (L.lm[i] >= 0 || !L.e[i] || (L.yok && L.yok[i])) continue; const m = maske(L, p, i, w, l2, y); if (!L.cam[i]) for (let j = 0; j < N; j++) O[j] |= m[j]; for (let j = 0; j < N; j++) U[j] |= m[j]; } }; kat(o, u, l, 0);
    for (const x of L.ek) if (x[0] === w) { EK.fill(0); EU.fill(0); kat(EK, EU, [x[1], x[2], x[3]], 1); for (let j = 0; j < N; j++) { o[j] &= EK[j]; u[j] &= EU[j]; } } return { o, u };
  }
  const SD = yeni(); function fark(S, T, Td) { let a = 0, b = 0; pay(S, SD); for (let i = 0; i < N; i++) { const x = S[i] & ~Td[i], y = T[i] & ~SD[i]; if (x) a += say32(x); if (y) b += say32(y); } return [a, b]; }
  // Bir duvarın durumu: tas (hedefin dışına taşan hücre), eks (boş kalan), tam
  function olc(L, p, w, per = 0) { // son ölçülen duruş saklanır: oynamayan sahne bedavadır
    const K = L.ok[w]; if (K && K.per === per) { let i = 0; while (i < p.length && K.p[i] === p[i]) i++; if (i === p.length) return K.s; } const s = olcum(L, p, w, per); L.ok[w] = { per, p: p.slice(), s }; return s; }
  function olcum(L, p, w, per) { const H = L.hd[per].w[w], G = golge(L, p, w), [a, b] = fark(G.u, H.u, H.ud); let tas = a, eks = b; if (H.cam) { const [c, d] = fark(G.o, H.o, H.od); tas = Math.max(tas, c); eks = Math.max(eks, d); } return { tas, eks, esik: H.esik, tam: tas <= H.esik && eks <= H.esik, k: Math.max(0, 1 - (tas + eks) / (H.alan * 0.6)) }; }

  // ----- bölünen bilgi: bir ekranın gösterebileceği her şey yalnız buradan geçer. rol: hangi duvar, acik: aynı klavye ya da sahne bitti -----
  function bilgi(L, s, rol, acik) {
    const f = L.def, bit = !!s.son, W2 = [0, 1].filter((w) => acik || bit || w === rol), c = f.cizgi || 0; // cizgi 1: çizgiler yer değişti, 2: yarısı ötekinde
    return { duvar: W2, per: s.per, olcu: W2.map((w) => olc(L, s.p, w, s.per)), hedef: [0, 1].map((w) => { const benim = w === rol || acik || bit; return c === 0 || acik || bit ? (benim ? 3 : 0) : c === 1 ? (benim ? 0 : 3) : benim ? 1 : 2; }) }; // hedef[w]: 3 bütünü, 1 sol yarısı, 2 sağ yarısı, 0 hiç
  }

  // ----- oyun durumu: p duruşlar, se seçili eşya, pb önceki girdi, tu basılı kalma, tm iki duvarın birlikte tuttuğu kare, per perde, ol olay [sayaç, tür, eşya], g geri alma yığını -----
  // Olay türleri: 1 seçti, 2 oynattı (yeni hareket başladı), 3 sınıra dayandı, 4 geri aldı, 5 tutamaz, 6 perde açıldı, 7 bitti
  const init = (L) => ({ f: 0, son: 0, per: 0, tm: 0, p: L.bas.slice(), se: [0, 1].map((k) => (L.par[k].length ? L.par[k][0] : -1)), pb: [0, 0], tu: [0, 0], tn: [0, 0], ham: [0, 0], ol: [[0, 0, 0], [0, 0, 0]], g: [[], []] });
  const clone = (s) => ({ ...s, p: s.p.slice(), se: s.se.slice(), pb: s.pb.slice(), tu: s.tu.slice(), tn: s.tn.slice(), ham: s.ham.slice(), ol: [s.ol[0].slice(), s.ol[1].slice()], g: [s.g[0].slice(), s.g[1].slice()] });
  const olay = (s, k, t, e) => { s.ol[k] = [s.ol[k][0] + 1, t, e]; };
  const sinir = (L, i, j) => { const q = L.def.e[i]; if (q.sn && q.sn[j]) return q.sn[j]; return j > 2 ? null : L.lm[i] >= 0 ? LS[j] : SINIR[j]; };
  function koy(L, s, k, i, j, v) { // k oyuncusu i eşyasının j serbestliğini v yapar; dönen: 1 oynadı, 0 yerinde, -1 sınır, -2 onun değil
    const q = L.def.e[i]; if (!q || q.k[j] !== k) return -2; const o = i * 5 + j, e = s.p[o]; let b = 0; if (j > 2) v = mod(v); else { const r = sinir(L, i, j); if (v < r[0]) { v = r[0]; b = 1; } if (v > r[1]) { v = r[1]; b = 1; } }
    if (j === 2) for (const [x, y, t] of L.def.ip || []) if (i === x || i === y) { const m = i === x ? y : x, r = sinir(L, m, 2), z = Math.max(r[0], Math.min(r[1], t - v)); if (z !== t - v) { v = t - z; b = 1; } const fz = z - s.p[m * 5 + 2]; if (fz && s.g) s.g[1 - k] = s.g[1 - k].map((g) => (g[0] === m ? [g[0], g[1], g[2], g[3] + fz, g[4], g[5]] : g)); s.p[m * 5 + 2] = z; } // ötekinin geri alma kaydı da kayar: herkes yalnız kendi yaptığını geri alır
    if (v === e) return b ? -1 : 0; s.p[o] = v; return b ? -1 : 1;
  }
  const sakla = (s, k, i) => { const g = s.g[k]; g.push([i, ...s.p.slice(i * 5, i * 5 + 5)]); if (g.length > 8) g.shift(); s.ham[k]++; olay(s, k, 2, i); };
  // Kendi duvarına göre yönler: yan (sağa +) ve öne (duvara doğru +) -> dünya ekseni ve işareti. Ötekinin lambası masanın yanında durur: yana itmek onun duvarına yaklaştırır
  const eksen = (L, k, i) => { const w = L.lm[i]; if (w >= 0) return w === k ? { yan: [0, 1], ile: [1, 1] } : { yan: [1, k ? 1 : -1], ile: [0, k ? -1 : 1] }; return k ? { yan: [0, 1], ile: [1, 1] } : { yan: [1, -1], ile: [0, 1] }; };
  // Girdi, bit 0 boş: tuşlar. 2 sol, 4 sağ, 8 duvara, 16 lambaya, 32 kaldır, 64 indir, 128 sola çevir, 256 sağa çevir, 512 sola yatır, 1024 sağa yatır, 2048 sonraki eşya, 4096 geri al, 8192 ince, 16384 önceki eşya
  // bit 0 dolu: fare. bit 1-3 eşya, bit 4-5 kip (0 yan+öne, 1 çevir+yükseklik, 2 yan+yükseklik, 3 yat), bit 6-14 ilk değer, 15-23 ikinci değer (değer + 256 ya da açı), 24-25 yalnız seç
  function hareket(L, s, k, i, ls) { let en = 0; for (const [j, d] of ls) { if (!d) continue; const r = koy(L, s, k, i, j, s.p[i * 5 + j] + d); if (r === 1) en = 1; else if (r === -1 && !en) en = -1; } return en; }
  function step(L, s, inp) {
    s.f++; if (s.son) return;
    for (const k of [0, 1]) {
      const b = inp[k] | 0, e = s.pb[k]; s.pb[k] = b; if (!L.par[k].length) continue;
      if (b & 1) { // fare: istenen yere hızla ama yumuşak gider
        const i = b >> 1 & 7, kip = b >> 4 & 3, a = (b >> 6 & 511), c = b >> 15 & 511, bas = !(e & 1) || (e >> 1 & 7) !== i; if (!L.par[k].includes(i)) { if (bas) olay(s, k, 5, i); continue; } if (bas) { s.se[k] = i; olay(s, k, 1, i); s.tn[k] = 0; } if (b >> 24 & 3) continue;
        const X = eksen(L, k, i), h = kip === 0 ? [[X.yan[0], (a - 256) * X.yan[1]], [X.ile[0], (c - 256) * X.ile[1]]] : kip === 1 ? [[3, a], [2, c - 256]] : kip === 2 ? [[X.yan[0], (a - 256) * X.yan[1]], [2, c - 256]] : [[4, a]], ls = [];
        for (const [j, v] of h) { if (L.def.e[i].k[j] !== k) continue; let d = v - s.p[i * 5 + j]; if (j > 2) { d = mod(d); if (d > TUR / 2) d -= TUR; } if (d) { const m = Math.min(Math.abs(d), Math.max(1, Math.ceil(Math.abs(d) * 0.3)), 9); ls.push([j, d < 0 ? -m : m]); } }
        if (ls.length) { if (!s.tn[k]) { s.tn[k] = 1; sakla(s, k, i); } if (hareket(L, s, k, i, ls) < 0) s.tu[k] = 0; } continue;
      }
      const y = b & ~(e & 1 ? 0 : e); if (e & 1) { s.tu[k] = 0; s.tn[k] = 0; }
      if (y & 18432) { const P = L.par[k], j = P.indexOf(s.se[k]); s.se[k] = P[(j + (y & 16384 ? P.length - 1 : 1)) % P.length]; olay(s, k, 1, s.se[k]); s.tu[k] = 0; s.tn[k] = 0; continue; }
      if (y & 4096) { const g = s.g[k].pop(); if (g) { for (let j = 0; j < 5; j++) koy(L, s, k, g[0], j, g[j + 1]); s.se[k] = g[0]; olay(s, k, 4, g[0]); } continue; }
      const m = b & 2046, i = s.se[k]; if (!m) { s.tu[k] = 0; s.tn[k] = 0; continue; } if (m !== (e & 1 ? 0 : e & 2046)) s.tu[k] = s.tu[k] > 8 ? 8 : 0; const t = s.tu[k]++, ince = b & 8192;
      // ilk dokunuş bir adım, sonra bekler, basılı tutulunca hızlanır
      const n = t === 0 ? 1 : t < 11 ? 0 : ince ? (t % 5 === 0 ? 1 : 0) : t < 30 ? (t % 2 === 0 ? 1 : 0) : t < 70 ? 1 : (t % 2 === 0 ? 2 : 1); if (!n) continue; const X = eksen(L, k, i), yan = (m & 4 ? 1 : 0) - (m & 2 ? 1 : 0), ile = (m & 8 ? 1 : 0) - (m & 16 ? 1 : 0), ls = [[X.yan[0], yan * X.yan[1] * n], [X.ile[0], ile * X.ile[1] * n], [2, ((m & 32 ? 1 : 0) - (m & 64 ? 1 : 0)) * n], [3, ((m & 256 ? 1 : 0) - (m & 128 ? 1 : 0)) * n], [4, ((m & 512 ? 1 : 0) - (m & 1024 ? 1 : 0)) * n]].filter((q) => q[1] && L.def.e[i].k[q[0]] === k);
      if (!ls.length) { if (t === 0) olay(s, k, 5, i); continue; } if (!s.tn[k]) { s.tn[k] = 1; sakla(s, k, i); } if (hareket(L, s, k, i, ls) < 0 && t === 0) olay(s, k, 3, i);
    }
    if (olc(L, s.p, 0, s.per).tam && olc(L, s.p, 1, s.per).tam) { if (++s.tm >= BEKLE) { s.tm = 0; if (s.per + 1 < L.hd.length) { s.per++; olay(s, 0, 6, 0); } else { s.son = s.f; olay(s, 0, 7, 0); } } } else s.tm = 0;
  }
  const api = { TUR, W, D, LH, EN, BOY, V0, SOZ, N, BEKLE, SI, CO, trig, mod, izdusum, zarf, build, golge, maske, durus, lambalar, olc, fark, pay, buyut, kaydir, say, yeni, bilgi, init, clone, step, koy, sar, sinir, eksen }; root.GolgeSim = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
