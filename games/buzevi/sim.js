// Buz Evi: donmuş gölette çaydanlık kaydırma. Yalnız + - * / ve Math.sqrt: iki bilgisayarda aynı sonuç.
// Girdi bitleri: 1 sol, 2 sağ, 4 yukarı, 8 aşağı, 16 at / süpür (Boşluk), 32 kar (E).
// Fare: 64 fare etkin, 7-14. bitler x / 8, 15-23. bitler y / 2 (gölet birimi), 24 sol düğme, 25 sağ düğme.
// Gölet 1600 x 640; atış soldan sağa. +y ekranda aşağı.
(function (root) {
  const W = 1600, H = 640, BX = 150, BY = 320; // atış yeri
  const R0 = 27, R1 = 33, EV = 170;            // çaydanlık, güğüm, ev yarıçapı
  const SUR = 0.02;                            // buzun yavaşlatması
  const KUL = 1.5;                             // evin içi küllü: çaydanlık orada çabuk durur
  const AY = { ot: 0.7, dm: 2, e: 0.62, sd: 0.87, sr: 0.82, sy: 0.955, yan: 0.0022, nef: 0.75, kf: 1.3, ke: 0.025, ks: 0.028, sur: 260, tit: 0.065, tg: 75, tp: 24 };
  // ot: duran çaydanlığı sökerken harcanan hız, dm: duranın ağırlık katı, e: sekme; sd, sr, sy: kendininkini, rakibinkini ve yana süpürürken yavaşlama çarpanı, yan: yana çekiş,
  // nef: karede harcanan nefes; kf: karın frenlemesi, ke, ks: karın kendiliğinden ve süpürülünce erimesi; tit, tg, tp: el titremesinin genliği, başladığı güç, süresi (kare)
  const KIV = 0.0026;                          // bir kademe falsonun yana çekişi
  const KISA = 600, ARKA = 1562;               // kısa kalma çizgisi, arka kar yığını
  const ON = 250;                              // evin bu kadar önünde duran buza donar
  const KR = 44;                               // kar öbeğinin yarıçapı
  const FARE = 64, SOL = 1 << 24, SAG = 1 << 25; // sol düğme: atan için at ve süpür, bekleyen için kar; sağ düğme: falso ya da süpür
  const paket = (x, y, sol, sag) => FARE | (Math.max(0, Math.min(255, Math.round(x / 8))) << 7) | (Math.max(0, Math.min(511, Math.round(y / 2))) << 15) | (sol ? SOL : 0) | (sag ? SAG : 0);
  const fx = (b) => ((b >> 7) & 255) * 8, fy = (b) => ((b >> 15) & 511) * 2, NISX = 1100, YAN = 60; // fareyle nişan çizgisi imleçten geçer
  const NIS = 900, EL = 8;                     // nişan süresi, eldiven hızı
  // aşamalar: 0 tur başı, 1 nişan, 2 kayma, 3 ara (gölet değişir), 4 sayım
  const ARA = 44, BAS = 130, BAS1 = 230, SAY = 46;

  const cap = (k) => (k.m ? R1 : R0), kut = (k) => (k.m ? 2.5 : 1);
  function build(d) {
    return { def: d, tur: d.tur || 3, adet: d.adet || 4, evr: d.evr || EV, ev: d.ev || [[1250, 320]], gez: d.gez || null, agir: d.agir === undefined ? -1 : d.agir,
      cit: d.cit || [], tas: d.tas || [], ince: d.ince || [], ilik: d.ilik || [], cam: d.cam || [], delik: d.delik || [], egim: d.egim || 0, egx: d.egx || 9999, cm: d.cm || null, ruz: d.ruz || null, kaz: d.kaz || null, cark: d.cark || 0, kar: d.kar || 4 };
  }
  const adet = (L, s) => (s.tur > L.tur ? 2 : L.adet); // altın turda ikişer çaydanlık
  // o andaki ocaklar: gezen fenerde yer, atılan çaydanlık sayısına bağlıdır
  const evler = (L, s, n = s.at) => (L.gez ? [L.gez[Math.min(n, L.gez.length - 1)]] : L.ev);
  const ruzgar = (L, s) => (L.ruz ? L.ruz[(s.at + (s.tur - 1) * 3) % L.ruz.length] : 0);
  // kaz sürüsü: çizgi boyunca gidip gelir. [x, y]
  function kazYer(L, f, i) { const z = L.kaz[i], yol = 520, p = (f * z[2] + z[1]) % (yol * 2), q = p < 0 ? p + yol * 2 : p; return [z[0], 60 + (q < yol ? q : yol * 2 - q), q < yol ? 1 : -1]; }

  function init(L) {
    const s = { f: 0, fz: 0, ft: BAS, tur: 1, at: 0, kim: 0, son1: 1, son: 0, kaz: -1, sk: [0, 0], ts: [], k: [], kar: [], kh: [0, 0], uc: [], el: [[900, 120, 0, 0], [900, 520, 0, 0]], nf: [100, 100], yor: [0, 0],
      nis: 0, nh: 0, fal: 0, guc: -1, su: [0, 0], sh: [-1, -1], ince: [], kz: [], pb: [0, 0], ol: [0, []], yk: [9999, 9999], say: null, at0: -1 };
    turBasla(L, s); return s;
  }
  function turBasla(L, s) {
    s.fz = 0; s.ft = s.tur === 1 ? BAS1 : BAS; s.at = 0; s.k = []; s.kar = []; s.uc = []; s.kim = 1 - s.son1; s.kh = [L.kar, L.kar]; s.nf = [100, 100];
    s.ince = L.ince.map((q) => q[3] || 3); s.kz = (L.kaz || []).map(() => 0); s.say = null; s.at0 = -1; nisanAc(s);
  }
  function nisanAc(s) { s.nis = 0; s.nh = 0; s.fal = 0; s.guc = -1; s.su = [0, 0]; s.sh = [-1, -1]; }
  const kd = (k) => ({ n: k.n, t: k.t, m: k.m, x: k.x, y: k.y, vx: k.vx, vy: k.vy, w: k.w, a: k.a, ic: k.ic, don: k.don });
  function clone(s) {
    return { ...s, sk: s.sk.slice(), ts: s.ts.map((q) => q.slice()), k: s.k.map(kd), kar: s.kar.map((q) => q.slice()), kh: s.kh.slice(), uc: s.uc.map((q) => q.slice()), el: s.el.map((q) => q.slice()), nf: s.nf.slice(), yor: s.yor.slice(),
      su: s.su.slice(), sh: s.sh.slice(), ince: s.ince.slice(), kz: s.kz.slice(), pb: s.pb.slice(), ol: [s.ol[0], s.ol[1].map((q) => q.slice())], yk: s.yk.slice(), say: s.say && { ...s.say, l: s.say.l.map((q) => q.slice()) } };
  }
  // olaylar: son altısı durumda durur. 1 atış, 2 tokuşma, 3 kara gömüldü, 4 suya düştü, 5 kar atıldı, 6 kar indi, 7 çit/taş, 8 buz çatladı, 9 buz kırıldı, 10 kaz, 11 nefes bitti, 12 kısa kaldı, 13 tur başı, 14 kaynadı, 15 maç bitti, 16 falso, 17 kar yok, 18 durdu, 19 buza dondu
  function olay(s, ne, x = 0, y = 0, g = 0) { if (!s.ol) return; s.ol[0]++; s.ol[1].push([ne, Math.round(x), Math.round(y), Math.round(g * 100) / 100]); if (s.ol[1].length > 6) s.ol[1].shift(); }

  // atış gücü: elde tutma süresi (kare) -> hız. Önce yavaş dolar, ev boyunu geçince hızlanır, sonra geri boşalır
  function hiz(g) { const t = g % 300, q = t < 150 ? t : 300 - t; return q < 110 ? 5 + q * 0.0275 : 8.025 + (q - 110) * 0.05; }
  // sert atışta el titrer: çay bardağı bu gücü geçince nişan iki yana salınır, bırakma anı önem kazanır
  function titre(g) { const t = g % 300, q = t < 150 ? t : 300 - t; if (q <= AY.tg) return 0; const u = (g % AY.tp) / AY.tp, w = u < 0.25 ? u * 4 : u < 0.75 ? 2 - u * 4 : u * 4 - 4; return AY.tit * w * (q - AY.tg) / (150 - AY.tg); }
  const titrer = (L, s, g = s.guc) => (s.at === adet(L, s) * 2 - 1 ? 0 : titre(g)); // turun son atışında el titremez
  const boy = (v) => (v * v) / (2 * SUR);      // düz, süpürülmeyen atışın kabaca boyu
  function at(L, s) {
    const g = s.guc < 0 ? 62 : s.guc, ni = s.nis + titrer(L, s, g), n = Math.sqrt(1 + ni * ni), v = hiz(g), i = (s.at / 2) | 0, m = L.agir === i && s.tur <= L.tur ? 1 : 0;
    s.k.push({ n: s.at, t: s.kim, m, x: BX, y: BY, vx: v / n, vy: (v * ni) / n, w: s.fal, a: 0, ic: 0, don: 0 }); s.at0 = s.at; s.at++; s.fz = 2; s.ft = 0; s.guc = -1; olay(s, 1, BX, BY, v);
  }

  const hareketli = (k) => k.vx !== 0 || k.vy !== 0;
  // süpürülebilen çaydanlık: kendininki her yerde, rakibinki eve girince (kilimin kenarı). Atan önce attığına, öteki eldivenine en yakına koşar
  const evde = (L, E, k) => { const r = L.evr + cap(k) * 0.5; for (const e of E) { const a = k.x - e[0], b = k.y - e[1]; if (a * a + b * b < r * r) return true; } return false; };
  function hedef(L, s, t) {
    let en = 1e12, j = -1; const E = evler(L, s, s.at0), atan = t === s.kim, e = s.el[t];
    for (let i = 0; i < s.k.length; i++) { const k = s.k[i]; if (!hareketli(k) || (k.t !== t && !evde(L, E, k))) continue; const a = k.x - e[0], b = k.y - e[1], d = atan ? (k.n === s.at0 ? 0 : k.t === t ? 1e6 : 2e6) + 1e4 / (k.vx * k.vx + k.vy * k.vy + 1) : a * a + b * b; if (d < en) { en = d; j = k.n; } }
    return j;
  }
  const ic = (q, x, y) => { const a = (x - q[0]) / q[2], b = (y - q[1]) / (q[4] || q[2]); return a * a + b * b < 1; };

  // bir kare fizik: sürtünme, falso, süpürme, kar, tokuşma, düşme. Bot da deneme atışlarını bununla yapar
  function fizik(L, s) {
    const K = s.k, E = evler(L, s, s.at0), rz = ruzgarKay(L, s); let enh = 0; if (rz) for (const q of s.kar) q[1] += rz * AY.sur; // rüzgâr yığılan karı da sürükler
    for (let i = 0; i < K.length; i++) {
      const k = K[i]; if (!hareketli(k)) continue; const v = Math.sqrt(k.vx * k.vx + k.vy * k.vy), ux = k.vx / v, uy = k.vy / v; let fr = SUR, cl = k.w * KIV, yan = 0, sup = 0;
      for (const q of L.ilik) if (ic(q, k.x, k.y)) { fr *= 1.9; break; }
      for (const q of E) { const a = k.x - q[0], b = k.y - q[1]; if (a * a + b * b < L.evr * L.evr) { fr *= KUL; break; } }
      for (const q of L.cam) if (k.x > q[0] && k.x < q[1]) { fr *= 0.5; break; }
      for (let t = 0; t < 2; t++) if (s.su[t] && s.sh[t] === k.n) { sup = 1; if (s.su[t] === 1) { fr *= k.t === t ? AY.sd : AY.sr; cl *= 0.5; } else { fr *= AY.sy; yan += s.su[t] === 2 ? -AY.yan : AY.yan; } }
      for (const q of s.kar) { const a = k.x - q[0], b = k.y - q[1]; if (q[2] > 0 && a * a + b * b < (KR + 12) * (KR + 12)) { fr += SUR * AY.kf * q[2]; q[2] -= sup ? AY.ks : AY.ke; if (q[2] < 0) q[2] = 0; } }
      const yx = -uy, yy = ux, nv = v - fr, g = (k.x > L.egx ? -L.egim : L.egim) + rz;
      if (nv <= Math.abs(g) * 1.5 + 0.004) { k.vx = 0; k.vy = 0; k.w = 0; continue; }
      k.vx = ux * nv + yx * (cl + yan); k.vy = uy * nv + yy * (cl + yan) + g; k.w *= 0.9988; k.a = (k.a + k.w * 0.0022 + 1) % 1;
      if (nv > enh) enh = nv;
    }
    if (!enh) return false;
    const n = enh > 8 ? 3 : enh > 3 ? 2 : 1, N = K.length; let it = 0; // it: itme oldu, duranlar da birbirine değmiş olabilir
    for (let a = 0; a < n; a++) {
      for (const k of K) if (hareketli(k)) { k.x += k.vx / n; k.y += k.vy / n; engel(L, s, k); }
      for (let i = 0; i < N; i++) { const p = K[i], h = p.vx !== 0 || p.vy !== 0; for (let j = i + 1; j < N; j++) { const q = K[j]; if ((h || it || q.vx !== 0 || q.vy !== 0) && tokus(s, p, q)) it = 1; } }
    }
    let sil = 0; for (const k of K) if (duserMi(L, s, k)) { k.n = -1 - k.n; sil = 1; } if (sil) s.k = K.filter((k) => k.n >= 0);
    return true;
  }
  const ruzgarKay = (L, s) => (L.ruz && s.at0 >= 0 ? L.ruz[(s.at0 + (s.tur - 1) * 3) % L.ruz.length] : 0);
  function yansit(s, k, nx, ny, d, e) { k.x += nx * d; k.y += ny * d; const p = k.vx * nx + k.vy * ny; if (p < 0) { k.vx -= (1 + e) * p * nx; k.vy -= (1 + e) * p * ny; k.w *= -0.4; if (p < -0.25) olay(s, 7, k.x - nx * cap(k), k.y - ny * cap(k), -p); } }
  function engel(L, s, k) {
    const r = cap(k);
    for (const q of L.cit) { if (k.x < q[0] || k.x > q[1]) continue; const d = q[3] > 0 ? q[2] + r - k.y : k.y - q[2] + r; if (d > 0) yansit(s, k, 0, q[3], d, 0.8); } // çit: [x0, x1, y, içe bakan yön]
    for (const q of L.tas) { const a = k.x - q[0], b = k.y - q[1], d2 = a * a + b * b, m = r + q[2]; if (d2 < m * m && d2 > 0.0001) { const d = Math.sqrt(d2); yansit(s, k, a / d, b / d, m - d, 0.72); } }
    if (L.kaz) for (let i = 0; i < L.kaz.length; i++) { if (s.kz[i]) continue; const z = kazYer(L, s.f, i), a = k.x - z[0], b = k.y - z[1], d2 = a * a + b * b, m = r + 17; if (d2 < m * m && d2 > 0.0001) { const d = Math.sqrt(d2); s.kz[i] = 150; yansit(s, k, a / d, b / d, 0, 0.15); k.vx *= 0.8; k.vy *= 0.8; olay(s, 10, z[0], z[1], i); } }
  }
  function tokus(s, p, q) {
    const a = q.x - p.x, b = q.y - p.y, r = cap(p) + cap(q), d2 = a * a + b * b; if (d2 >= r * r || d2 < 0.0001) return 0;
    const d = Math.sqrt(d2), nx = a / d, ny = b / d, dp = !hareketli(p), dq = !hareketli(q), mp = p.don ? 1e6 : kut(p) * (dp ? AY.dm : 1), mq = q.don ? 1e6 : kut(q) * (dq ? AY.dm : 1), o = (r - d) / (mp + mq); if (!p.don) { p.x -= nx * o * mq; p.y -= ny * o * mq; } if (!q.don) { q.x += nx * o * mp; q.y += ny * o * mp; }
    const vn = (p.vx - q.vx) * nx + (p.vy - q.vy) * ny; if (vn <= 0) return 1;
    const e = vn > 0.5 ? AY.e : 0.3, j = ((1 + e) * vn * mp * mq) / (mp + mq), tx = -ny, ty = nx, vt = (p.vx - q.vx) * tx + (p.vy - q.vy) * ty + (p.w + q.w) * 0.12;
    let f = (vt * mp * mq) / (mp + mq) / 3; const l = j * 0.07; f = f > l ? l : f < -l ? -l : f; // bakır bakıra az sürtünür
    p.vx -= (j * nx + f * tx) / mp; p.vy -= (j * ny + f * ty) / mp; q.vx += (j * nx + f * tx) / mq; q.vy += (j * ny + f * ty) / mq; p.w = p.w * 0.6 - f * 1.5; q.w = q.w * 0.6 - f * 1.5;
    if (dp) otur(p); if (dq) otur(q);
    if (vn > 0.12) olay(s, 2, p.x + nx * cap(p), p.y + ny * cap(p), vn * (p.m || q.m ? 1.4 : 1)); return 1;
  }
  // duran sıcak çaydanlık buza biraz gömülür: sökmek için hız harcanır
  function otur(k) { if (k.don) { k.vx = k.vy = 0; return; } const v = Math.sqrt(k.vx * k.vx + k.vy * k.vy), n = v - AY.ot / kut(k); if (n <= 0.02) { k.vx = k.vy = 0; return; } k.vx *= n / v; k.vy *= n / v; }
  function duserMi(L, s, k) {
    for (let i = 0; i < L.ince.length; i++) { // ince buz: her girişte bir çentik, sonuncuda kırılır
      const q = L.ince[i], b = 1 << i, icte = ic(q, k.x, k.y); if (s.ince[i] <= 0) { if (icte) { olay(s, 4, k.x, k.y); return true; } continue; }
      if (icte && !(k.ic & b)) { k.ic |= b; s.ince[i] -= k.m ? 2 : 1; if (s.ince[i] <= 0) { s.ince[i] = 0; olay(s, 9, q[0], q[1]); olay(s, 4, k.x, k.y); return true; } olay(s, 8, k.x, k.y, s.ince[i]); } else if (!icte && (k.ic & b)) k.ic &= ~b;
    }
    for (const q of L.delik) { const a = k.x - q[0], b = k.y - q[1]; if (a * a + b * b < q[2] * q[2]) { olay(s, 4, k.x, k.y); return true; } }
    if (k.y < 8 || k.y > H - 8 || k.x > ARKA || k.x < 60) { olay(s, 3, k.x, k.y, Math.sqrt(k.vx * k.vx + k.vy * k.vy)); return true; }
    return false;
  }

  // sayım: evdeki (ocağa değen halkaya giren) çaydanlıklar; rakibin en yakınından yakın olan her biri bir bardak
  function sayim(L, s) {
    return evler(L, s).map(([ex, ey], e) => {
      const l = []; for (const k of s.k) { const a = k.x - ex, b = k.y - ey, d = Math.sqrt(a * a + b * b); if (d < L.evr + cap(k)) l.push([k.n, k.t, d]); }
      l.sort((p, q) => p[2] - q[2] || p[0] - q[0]); if (!l.length) return { e, t: -1, n: [], r: 0 };
      const t = l[0][1], r = l.find((q) => q[1] !== t); return { e, t, n: l.filter((q) => q[1] === t && (!r || q[2] < r[2])).map((q) => q[0]), r: r ? r[2] : 0, r0: r ? r[0] : -1 };
    });
  }
  const kat = (L, s) => (s.tur === L.tur ? 2 : 1); // son turda her çaydanlık iki bardak
  const puan = (L, s) => { const p = [0, 0]; for (const q of sayim(L, s)) if (q.t >= 0) p[q.t] += q.n.length; return p; };

  // koruma: evin hemen önünde duran çaydanlık buza donar, tur bitene dek yerinden oynamaz
  function dondur(L, s) {
    const E = evler(L, s); for (const k of s.k) {
      let on = 0, dis = 1; for (const e of E) { const a = k.x - e[0], b = k.y - e[1], r = L.evr + cap(k); if (a * a + b * b < r * r) dis = 0; if (a < 0 && a > -L.evr - ON && b < r && b > -r) on = 1; }
      const d = on && dis ? 1 : 0; if (d && !k.don) olay(s, 19, k.x, k.y); k.don = d;
    }
  }
  function kayBitti(L, s) {
    const k = s.k.find((q) => q.n === s.at0); if (k && k.x < KISA) { olay(s, 12, k.x, k.y); s.k = s.k.filter((q) => q !== k); }
    s.su = [0, 0]; s.sh = [-1, -1]; s.uc = []; s.kar = []; dondur(L, s); s.fz = 3; s.ft = ARA; olay(s, 18);
  }
  function araBitti(L, s) {
    if (s.at < adet(L, s) * 2) { s.kim = 1 - s.kim; s.fz = 1; s.ft = NIS; nisanAc(s); return; }
    const S = sayim(L, s), l = []; for (const q of S) for (const n of q.n) l.push([n, q.t, q.e]);
    for (const [ex, ey] of evler(L, s)) for (const k of s.k) { const a = k.x - ex, b = k.y - ey, d = Math.round(Math.sqrt(a * a + b * b) * 10) / 10; if (d < s.yk[k.t]) s.yk[k.t] = d; }
    s.say = { l, i: 0 }; s.fz = 4; s.ft = 110 + l.length * SAY + 130;
  }
  function sayBitti(L, s) {
    const p = [0, 0]; for (const q of s.say.l) p[q[1]] += kat(L, s);
    s.ts.push([p[0], p[1], s.son1]); const f = p[0] - p[1]; s.son1 = f > 0 ? 1 : f < 0 ? 0 : 1 - s.son1; // turu kaybeden sıradaki turda son atışı yapar; boş turda hak el değiştirir
    const e = s.sk[0] === s.sk[1];
    if (s.tur >= L.tur && (!e || s.tur > L.tur)) { s.kaz = e ? (s.yk[0] <= s.yk[1] ? 0 : 1) : s.sk[0] > s.sk[1] ? 0 : 1; s.son = s.f; olay(s, 15); return; }
    if (s.tur === L.tur) s.son1 = 0; // altın turda son atış maçı açanın: ilk turda onsuz başlamıştı
    s.tur++; turBasla(L, s);
  }

  function eldiven(s, t, b) {
    const e = s.el[t]; let hx = ((b & 2 ? 1 : 0) - (b & 1 ? 1 : 0)) * EL, hy = ((b & 8 ? 1 : 0) - (b & 4 ? 1 : 0)) * EL; if ((b & FARE) && !(b & 15)) { hx = Math.max(-EL, Math.min(EL, (fx(b) - e[0]) * 0.2)); hy = Math.max(-EL, Math.min(EL, (fy(b) - e[1]) * 0.2)); }
    e[2] += (hx - e[2]) * 0.22; e[3] += (hy - e[3]) * 0.22; if (Math.abs(e[2]) < 0.05) e[2] = 0; if (Math.abs(e[3]) < 0.05) e[3] = 0; e[0] = Math.min(1540, Math.max(300, e[0] + e[2])); e[1] = Math.min(H - 14, Math.max(14, e[1] + e[3])); }
  function step(L, s, inp) {
    s.f++; if (s.son) return; const a = s.kim, o = 1 - a, ia = inp[a] | 0, io = inp[o] | 0, yeni = ia & ~s.pb[a], yo = io & ~s.pb[o];
    for (let i = 0; i < s.kz.length; i++) if (s.kz[i]) s.kz[i]--;
    if (s.ft > 0) s.ft--;
    if (s.fz === 0) { if (!s.ft) { s.fz = 1; s.ft = NIS; olay(s, 13); } }
    else if (s.fz === 1 || s.fz === 2) {
      eldiven(s, o, io); if (yo & (32 | SOL)) { if (s.kh[o] > 0) { s.kh[o]--; s.uc.push([s.el[o][0], s.el[o][1], 24, o]); olay(s, 5, s.el[o][0], s.el[o][1], o); } else olay(s, 17, s.el[o][0], s.el[o][1], o); }
      for (const q of s.uc) if (--q[2] <= 0) { if (!L.ilik.some((z) => ic(z, q[0], q[1]))) s.kar.push([q[0], q[1], 1, s.at * 10 + s.kar.length]); olay(s, 6, q[0], q[1]); } if (s.uc.length) s.uc = s.uc.filter((q) => q[2] > 0);
      for (let t = 0; t < 2; t++) if (s.nf[t] < 100 && !s.su[t]) s.nf[t] = Math.min(100, s.nf[t] + 0.06);
    }
    if (s.fz === 1) {
      const y = (ia & 8 ? 1 : 0) - (ia & 4 ? 1 : 0); if (y && s.guc < 0) { s.nh = s.nh * y > 0 ? s.nh + y * 0.00016 : y * 0.0007; if (s.nh > 0.0065) s.nh = 0.0065; if (s.nh < -0.0065) s.nh = -0.0065; s.nis = Math.min(0.3, Math.max(-0.3, s.nis + s.nh)); } else s.nh = 0;
      if ((ia & FARE) && !y && s.guc < 0) { const h = Math.max(-0.3, Math.min(0.3, (fy(ia) - BY) / Math.max(250, fx(ia) - BX))) - s.nis; s.nis += h > 0.011 ? 0.011 : h < -0.011 ? -0.011 : h; } // elin hızı sınırlı
      if (s.guc < 0) { const d = (yeni & 2 ? 1 : 0) - (yeni & 1 ? 1 : 0); if (d && Math.abs(s.fal + d) <= 2) { s.fal += d; olay(s, 16, 0, 0, s.fal); } else if (yeni & SAG) { s.fal = s.fal >= 2 ? -2 : s.fal + 1; olay(s, 16, 0, 0, s.fal); } }
      if (s.guc >= 0) { if (ia & (16 | SOL)) s.guc++; else at(L, s); } else if (yeni & (16 | SOL)) s.guc = 0;
      if (s.fz === 1 && !s.ft) at(L, s); // süre doldu: elden kayar
    } else if (s.fz === 2) {
      s.ft = 0; for (let t = 0; t < 2; t++) {
        const b = inp[t] | 0; let m = 0; if (b & (t === a ? 16 | SOL : 16 | SAG)) m = 1; if (t === a && (b & 12) && (b & 12) !== 12) m = b & 4 ? 2 : 3;
        else if (t === a && m && (b & SOL)) { const j = hedef(L, s, t), k = s.k.find((q) => q.n === j), d = k ? fy(b) - k.y : 0; if (d < -YAN) m = 2; else if (d > YAN) m = 3; } // imleç çaydanlığın üstünde ya da altındaysa o yana çeker
        if (s.yor[t]) { if (s.nf[t] > 16 && !m) s.yor[t] = 0; m = 0; }
        s.sh[t] = m ? hedef(L, s, t) : -1; s.su[t] = s.sh[t] >= 0 ? m : 0; if (s.su[t]) { s.nf[t] -= AY.nef; if (s.nf[t] <= 0) { s.nf[t] = 0; s.yor[t] = 1; olay(s, 11, 0, 0, t); } }
      }
      if (!fizik(L, s)) kayBitti(L, s);
    } else if (s.fz === 3) {
      if (L.cark && s.ft < 40) carkDon(L, s); // değirmen çarkı: atıştan sonra 60 derece
      if (!s.ft) araBitti(L, s);
    } else if (s.fz === 4) {
      const g = 110 + s.say.l.length * SAY + 130 - s.ft; // sayım: sırayla kaynarlar
      if (s.say.i < s.say.l.length && g >= 110 + s.say.i * SAY) { const q = s.say.l[s.say.i++], k = s.k.find((z) => z.n === q[0]); s.sk[q[1]] += kat(L, s); olay(s, 14, k.x, k.y, s.say.i); }
      if (!s.ft) sayBitti(L, s);
    }
    s.pb[0] = inp[0] | 0; s.pb[1] = inp[1] | 0;
  }
  const C1 = 0.9996573249755573, S1 = 0.026176948307873153; // 1,5 derece
  function carkDon(L, s) {
    const [ex, ey] = L.cm || L.ev[0]; for (const k of s.k) { const a = k.x - ex, b = k.y - ey; if (a * a + b * b < L.cark * L.cark) { k.x = ex + a * C1 - b * S1; k.y = ey + a * S1 + b * C1; k.a = (k.a + 1 / 240) % 1; } }
    for (let i = 0; i < s.k.length; i++) for (let j = i + 1; j < s.k.length; j++) tokus(s, s.k[i], s.k[j]);
  }

  // bot için: şu andan sonrasını, verilen süpürme ile sonuna dek oynatır
  function deneKopya(s) { return { f: s.f, tur: s.tur, at: s.at, at0: s.at0, kim: s.kim, k: s.k.map(kd), kar: s.kar.map((q) => q.slice()), ince: s.ince.slice(), kz: s.kz.slice(), el: s.el, su: [0, 0], sh: [-1, -1], nf: s.nf, ol: null }; }
  function sonuna(L, d, sup, nf, iz) { // sup(t, d, adım) -> süpürme kipi
    const n = nf ? nf.slice() : [0, 0]; for (let i = 0; i < 900; i++) {
      d.f++; if (sup) for (let t = 0; t < 2; t++) { const m = n[t] > 0 ? sup(t, d, i) : 0; d.sh[t] = m ? hedef(L, d, t) : -1; d.su[t] = d.sh[t] >= 0 ? m : 0; if (d.su[t]) n[t] -= AY.nef; }
      if (d.uc && d.uc.length) { for (const q of d.uc) if (--q[2] === 0 && !L.ilik.some((z) => ic(z, q[0], q[1]))) d.kar.push([q[0], q[1], 1, 0]); }
      if (!fizik(L, d)) break; if (iz && i % 6 === 0) { const k = d.k.find((q) => q.n === d.at0); if (k) iz.push([k.x, k.y, i]); }
    }
    const k = d.k.find((q) => q.n === d.at0); if (k && k.x < KISA) d.k = d.k.filter((q) => q !== k); dondur(L, d); if (L.cark) for (let i = 0; i < 40; i++) carkDon(L, d); return d;
  }

  const api = { FARE, SOL, SAG, YAN, NISX, paket, fx, fy, AY, W, H, BX, BY, R0, R1, EV, SUR, KIV, KISA, ARKA, ON, KR, NIS, ARA, BAS, BAS1, SAY, build, init, clone, step, at, hiz, titre, titrer, boy, cap, kut, evler, adet, ruzgar, kazYer, hedef, fizik, sayim, puan, kat, evde, ic, deneKopya, sonuna, hareketli };
  root.BuzSim = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
