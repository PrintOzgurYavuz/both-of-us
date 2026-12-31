// Bot: aday atışları gerçek fizikle dener, birkaçını kendi el titremesiyle yeniden dener, en sağlamını seçer.
// Düşünmesi karelere bölünür. Yalnız yerelde çalışır; belleği oyun durumunun dışındadır, ama aynı tohum aynı maçı verir.
(function (root) {
  const S = root.BuzSim || (typeof require !== 'undefined' ? require('./sim.js') : null);
  // nis: yön titremesi, guc: el süresi titremesi (kare), rob: sağlamlık denemesi, sup: süpürme kararı aralığı, kar: kar atma eşiği
  const USTA = { 1: { nis: 0.041, guc: 13, rob: 0, sup: 45, kar: 0.7, yon: 0, sac: 0.4, el: 40, ac: 0 }, 1.5: { nis: 0.035, guc: 12, rob: 1, sup: 32, kar: 0.6, yon: 0, sac: 0.35, el: 24, ac: 0.1 }, 2: { nis: 0.024, guc: 8, rob: 3, sup: 16, kar: 0.35, yon: 1, sac: 0.12, el: 14, ac: 0.15 }, 3: { nis: 0.012, guc: 4.5, rob: 5, sup: 8, kar: 0.25, yon: 1, sac: 0, el: 4, ac: 0.8 } };
  const AG = { acik: 0.66, sak: 0.86, on: 0.08, iki: 0.35, bir: 0.25 }; // evdeki çaydanlığın sonraki atışlara kalma payı: önü açıkken, önünde koruma varken; öndeki korumanın kendi değeri
  // durumun t tarafı için değeri; kalan: turda geriye kalan atış sayısı
  function deger(L, d, t, kalan) {
    let v = 0; const E = S.evler(L, d, 99);
    const sakli = (k) => { const a = k.x - S.BX, b = k.y - S.BY, h = Math.sqrt(a * a + b * b); for (const q of d.k) if (q !== k && q.x > 640 && q.x < k.x - 70 && Math.abs((q.x - S.BX) * b - (q.y - S.BY) * a) / h < 40) return 1; return 0; };
    for (const [ex, ey] of E) {
      const u = [[], []]; for (const k of d.k) { const a = k.x - ex, b = k.y - ey, q = Math.sqrt(a * a + b * b); if (q < L.evr + S.cap(k)) u[k.t].push([q, k]); else if (kalan > 2 && k.x < ex - L.evr && k.x > 880 && Math.abs(k.y - ey) < 90) v += k.t === t ? AG.on : -AG.on; }
      const m = [Math.min(9e9, ...u[0].map((q) => q[0])), Math.min(9e9, ...u[1].map((q) => q[0]))], y = m[0] < m[1] ? 0 : 1; let p = 0; for (const q of u[y]) if (q[0] < m[1 - y]) p += !kalan ? 1 : kalan === 1 && y !== t ? 0.95 : sakli(q[1]) ? AG.sak : AG.acik;
      v += y === t ? p : -p; const c = kalan ? 0.42 : 0.03; for (const z of [0, 1]) for (const q of u[z]) v += (z === t ? c : -c) * (1.15 - q[0] / (L.evr + 34)) * (L.cark && kalan ? 0.8 : 1);
    }
    return v;
  }
  const BUTCE = 4; // karede en çok bu kadar deneme atışı: düşünmek ekranı durdurmaz
  class Bot {
    // o: ölçüm için kısıtlar: { stil: 'merkez' | 'vur', supurmez, karsiz }
    constructor(L, t, sv = 2, tohum = 1, o = {}) { Object.assign(this, { L, t, sv, o, B: USTA[sv], r: (tohum * 7919 + t * 104729 + 17) | 0, is: null, m: 0, hed: null, sec: null, sp: null, kr: null, karN: -1, karK: 0 }); }
    zar() { let h = (this.r = (this.r + 0x6d2b79f5) | 0); h = Math.imul(h ^ (h >>> 15), 1 | h); h ^= h + Math.imul(h ^ (h >>> 7), 61 | h); return ((h ^ (h >>> 14)) >>> 0) / 4294967296; }
    can() { return (this.zar() + this.zar() + this.zar() - 1.5) * 1.15; } // çan eğrisine yakın, sapma ~0,57
    kalan(s) { return S.adet(this.L, s) * 2 - s.at; }
    // bir atışı dener; yalniz: göl boşmuş gibi (nişan çözmek için); kay: atış bu kadar kare sonra çıkarsa (kazlar)
    dene(s, q, yalniz, iz, kay, sup) { const L = yalniz ? this.acik() : this.L, d = S.deneKopya(s); d.f += kay || 0; if (yalniz || !kay) d.kz = d.kz.map(() => 1e6); if (yalniz) d.k = []; d.nis = q.nis; d.fal = q.fal; d.guc = q.g; S.at(L, d); return S.sonuna(L, d, sup || null, sup ? s.nf : null, iz); }
    acik() { if (this.La !== this.L) { this.La = this.L; this.Lb = S.build({ ...this.L.def, tas: [], delik: [], ince: [], cit: [], kaz: null }); } return this.Lb; } // yön engelsiz gölette çözülür; engele takılıp takılmadığını asıl deneme söyler
    // hedefe varan nişanı bul: sert atışta hedefin yanından geçen yön, yumuşakta duran yer
    *coz(x, y, fal, g, dur) {
      const q = { nis: (y - S.BY) / (x - S.BX), fal, g }; for (let i = 0; i < 4; i++) {
        const iz = [], d = this.dene(this.s, q, true, iz); yield; if (!iz.length) break; const k = d.k[0]; let py, px;
        if (dur) { const e = k || { x: iz[iz.length - 1][0], y: iz[iz.length - 1][1] }; px = e.x; py = e.y; q.g += Math.max(-25, Math.min(25, (x - px) / 9)); if (q.g < 0) q.g = 0; if (q.g > 118) q.g = 118; }
        else { let a = iz[0]; for (const b of iz) { if (b[0] >= x) { const o = (x - a[0]) / (b[0] - a[0] || 1); a = [x, a[1] + (b[1] - a[1]) * o]; break; } a = b; } px = a[0]; py = a[1]; if (px < x - 40) return null; }
        q.nis = Math.max(-0.3, Math.min(0.3, q.nis + (y - py) / (x - S.BX))); if (Math.abs(y - py) < 3 && (!dur || Math.abs(x - px) < 6)) break;
      } q.g = Math.round(q.g); return q;
    }
    adaylar(s) { // [x, y, falso, güç, tür]: 1 yanaş, 0 rakibe vur, 2 çitten sektir, 3 kendininkini it
      const L = this.L, A = [], T = [-2, 2, 0, -1, 1], E = S.evler(L, s, 99), once = this.sv > 1 && !this.o.supurmez ? 45 : 0, stil = this.o.stil;
      for (const [ex, ey] of E) for (const f of T) { A.push([ex - once, ey, f, 62, 1]); if (stil === 'merkez') continue; A.push([ex - 80 - once, ey + (f > 0 ? 50 : -50), f, 62, 1]); if (this.sv > 1) A.push([ex + 40 - once, ey + (f > 0 ? -70 : 70), f, 62, 1]); }
      if (stil === 'merkez') return A; let vur = 0;
      const son = s.at === S.adet(L, s) * 2 - 1; if (this.sv > 1) for (const [ex, ey] of E) { // koruma: evin önüne, varsa kendi en yakın çaydanlığının önüne; önde duranın arkasına da falsoyla dolan
        let en = L.evr, h = null; for (const k of s.k) { const a = k.x - ex, b = k.y - ey, d = Math.sqrt(a * a + b * b); if (k.t === this.t && d < en) { en = d; h = k; } } const X = ex - L.evr - 85, hy = h ? h.y : ey, hx = h ? h.x : ex; if (!son) for (const f of [-1, 1]) for (const g of [0, 70]) A.push([X - g, S.BY + (hy - S.BY) * (X - g - S.BX) / (hx - S.BX), f, 45, 4]);
        for (const k of s.k) if (k.x < ex - L.evr && k.x > 700) for (const x of [ex - 10, ex + 60]) { const y = S.BY + (k.y - S.BY) * (x - S.BX) / (k.x - S.BX); if (Math.abs(y - ey) < L.evr - 40) for (const f of [-2, 2]) A.push([x - once, y, f, 62, 1]); }
        if (son) for (const y of [-34, 34]) for (const f of [-2, -1, 1, 2]) A.push([ex + 10 - once, ey + y, f, 62, 1]); // son atış: ocağın dört yanı
      }
      for (const k of s.k) { const yakin = E.some(([ex, ey]) => { const a = k.x - ex, b = k.y - ey; return a * a + b * b < (L.evr + 60) * (L.evr + 60); }); if (!yakin && (k.t === this.t || this.sv < 3)) continue; if (k.t !== this.t) vur = 1;
        for (const o of this.sv > 2 ? [-32, -16, 0, 16, 32] : [-20, 0, 20]) for (const f of this.sv > 1 ? [-2, 0, 2] : [0]) { const c = k.t === this.t ? 3 : 0; A.push([k.x - 45, k.y + o, f, 112, c]); if (this.sv > 1) A.push([k.x - 45, k.y + o, f, c ? 80 : 140, c]); } }
      if (L.cit.length) for (const y of [-1, 1]) for (const e of [180, 260, 340]) A.push([1100, 320 + y * e, 0, 85, 2], [1100, 320 + y * e, 0, 105, 2]);
      return stil === 'vur' && vur ? A.filter((a) => !a[4]) : A;
    }
    // koruma ne zaman değer: turu açarken ya da öndeyken. Hep aynı oynamasın diye zarla
    korEk(s) {
      if (this.sv === 1 || this.o.korusuz) return 0; const z = this.zar(), kal = this.kalan(s), me = this.t; if (s.at === 0) return z < this.B.ac ? 1.2 : 0; if (kal < 2) return 0;
      let en = 0; for (const [ex, ey] of S.evler(this.L, s, 99)) { const u = [[], []]; for (const k of s.k) { const a = k.x - ex, b = k.y - ey, d = Math.sqrt(a * a + b * b); if (d < this.L.evr + S.cap(k)) u[k.t].push(d); } const r = Math.min(9e9, ...u[1 - me]); en = Math.max(en, u[me].filter((d) => d < r).length); }
      return (en > 1 && z < AG.iki) || (en === 1 && kal < 5 && z < AG.bir) ? 0.75 : 0;
    }
    *dusun() { // her adımda bir deneme; bitince this.sec dolar
      const L = this.L, l = [], kal = this.kalan(this.s) - 1, kor = this.korEk(this.s); for (const a of this.adaylar(this.s)) {
        const q = a[4] === 2 ? { nis: Math.max(-0.3, Math.min(0.3, (a[1] - S.BY) / (a[0] - S.BX))), fal: a[2], g: a[3] } : yield* this.coz(a[0], a[1], a[2], a[3], a[4] === 1 || a[4] === 4); if (!q) continue; q.tip = a[4]; q.v = deger(L, this.dene(this.s, q), this.t, kal) + this.can() * this.B.sac + (a[4] === 4 ? kor : a[4] === 2 && this.sv === 1 ? -0.4 : 0); l.push(q); yield;
      }
      if (!l.length) l.push({ nis: 0, fal: 0, g: 62, v: 0, tip: 1 }); // hiçbir hedefe yol yoksa ocağa doğru düz atar
      l.sort((p, q) => q.v - p.v || p.g - q.g || p.nis - q.nis); const w = l.slice(0, this.B.rob ? 7 : 1), sp = !this.o.supurmez && this.s.nf[this.t] > 25; if (this.B.rob) for (const q of l.filter((z) => z.tip === 1).slice(0, 3)) if (!w.includes(q)) w.push(q); for (const q of w) { q.top = q.v; q.c = 1; }
      for (let j = 0; j < w.length * this.B.rob; j++) { const q = w[j % w.length], z = { fal: q.fal, nis: q.nis + this.can() * this.B.nis, g: Math.max(0, Math.round(q.g + this.can() * this.B.guc)) }; let v = deger(L, this.dene(this.s, z), this.t, kal); yield;
        if (sp) { v = Math.max(v, deger(L, this.dene(this.s, z, false, null, 0, (u, d, i) => (u === this.t && i > 60 ? 1 : 0)), this.t, kal)); yield; } q.top += v + (q.tip === 4 ? kor : 0); q.c++; } // kısa kalırsa süpürebileceğini hesaba katar
      let en = w[0]; for (const q of w) if (q.top / q.c > en.top / en.c) en = q; const nis = Math.max(-0.3, Math.min(0.3, en.nis + this.can() * this.B.nis));
      this.sec = { tip: en.tip, fal: en.fal, nis: Math.round(nis / 0.0007) * 0.0007, g: Math.max(0, Math.min(149, Math.round(en.g + this.can() * this.B.guc))) };
    }
    nisan(s) {
      if (!this.is) { this.is = this.dusun(); this.sec = null; this.bas = s.f + 50 + Math.floor(this.zar() * 50); }
      if (!this.sec) { for (let i = 0; i < BUTCE && !this.sec; i++) this.is.next(); return 0; } const q = this.sec;
      if (s.guc >= 0) return s.guc >= q.g ? 0 : 16;
      if (s.fal !== q.fal) return s.f & 3 ? 0 : s.fal < q.fal ? 2 : 1;
      const d = q.nis - s.nis; if (Math.abs(d) > 0.0005) { if (Math.abs(s.nh) + 0.00016 > Math.abs(d)) return 0; return d > 0 ? 8 : 4; }
      if (s.f <= this.bas) return 0; if (this.L.kaz && s.ft > 260) { const k = this.kalan(s) - 1; if (deger(this.L, this.dene(s, q, false, null, q.g + 2), this.t, k) < deger(this.L, this.dene(s, q), this.t, k) - 0.15) return 0; } // kazların arasını bekler
      return 16;
    }
    kipDene(s, m) { const d = S.deneKopya(s), t = this.t; S.sonuna(this.L, d, m ? (u) => (u === t ? m : 0) : null, s.nf); return deger(this.L, d, t, this.kalan(s)); }
    supur(s, kipler) { // sırayla her karede bir kipi dener, tur bitince en iyisine geçer
      if (this.o.supurmez) return 0; const w = this.sp || (this.sp = { i: 0, v: [], bek: 0 }); if (w.bek > 0) { w.bek--; return this.m; }
      w.v.push(this.kipDene(s, kipler[w.i++])); if (w.i < kipler.length) return this.m;
      let e = 0; for (let i = 1; i < kipler.length; i++) if (w.v[i] - 0.035 > w.v[e]) e = i; this.m = kipler[e]; this.sp = { i: 0, v: [], bek: this.B.sup }; return this.m;
    }
    *karAra() { // kayan çaydanlığın yolunda en çok işe yarayacak kar yerini ara
      const L = this.L, t = this.t, s = this.s, iz = [], kal = this.kalan(s), o = s.kim, sup = (u) => (u === o ? 1 : 0), az = (d) => { const e = S.deneKopya(d); e.uc = d.uc && d.uc.map((q) => q.slice()); return Math.min(deger(L, S.sonuna(L, d), t, kal), deger(L, S.sonuna(L, e, sup, s.nf), t, kal)); }, v0 = az(S.deneKopya(s)); S.sonuna(L, S.deneKopya(s), null, null, iz); yield; const bol = s.kh[t] - (kal >> 1); let en = this.B.kar * (bol > 1 ? 0.6 : bol > 0 ? 0.8 : 1), h = null; // avucu boldaysa az işe yarayana da atar
      for (let i = 0; i < iz.length; i += 7) { const z = this.s, e = z.el[t], [x, y, n0] = iz[i], n = n0 - (z.f - s.f), a = x - e[0], c = y - e[1]; if (x < 300 || n < Math.sqrt(a * a + c * c) / 6.5 + 34) continue; const d = S.deneKopya(z); d.uc = [[x, y, Math.max(1, n - 8), t]]; const v = az(d) - v0; // rakip süpürse bile işe yaramalı
        if (v > en) { en = v; h = [x, y]; } yield; }
      return h;
    }
    karsi(s) { // rakip atarken: kar atacak yer ara, ocağı geçeni süpür
      const L = this.L, e = s.el[this.t]; let b = 0;
      if (s.fz === 2) {
        if (!this.hed && !this.o.karsiz && s.kh[this.t] > 0 && this.karN !== s.at0) {
          if (!this.kr && !s.uc.length && s.f % 9 === this.t) this.kr = this.karAra();
          for (let i = 0; i < BUTCE - 1 && this.kr; i++) { const r = this.kr.next(); if (!r.done) continue; this.kr = null; if (this.sv === 1 && this.zar() < 0.6) this.karN = s.at0; else if (r.value) { const k = this.B.el; this.hed = [r.value[0] + this.can() * k, r.value[1] + this.can() * k]; } }
        }
        if (!this.hed && this.sv > 1 && S.hedef(L, s, this.t) >= 0) return this.supur(s, [0, 1]) ? 16 : 0;
      } else { this.hed = null; this.kr = null; this.karK = 0; this.karN = -1; }
      const h = this.hed || [860 + 130 * (((s.at * 7) % 3) - 1), 320 + 110 * (((s.at * 5) % 3) - 1)], dx = h[0] - e[0], dy = h[1] - e[1], y = this.hed ? 9 : 30; if (dx > y) b |= 2; if (dx < -y) b |= 1; if (dy > y) b |= 8; if (dy < -y) b |= 4;
      if (this.hed && Math.abs(dx) < 14 && Math.abs(dy) < 14) { this.hed = null; if (++this.karK > (this.sv > 1 ? 1 : 0)) this.karN = s.at0; return 32; } return b;
    }
    girdi(s) {
      if (s.son) return 0; this.s = s; if (s.fz !== 1 || s.kim !== this.t) this.is = null; if (s.fz !== 2) { this.m = 0; this.sp = null; }
      if (s.fz === 1 && s.kim === this.t) return this.nisan(s);
      if (s.fz === 2 && s.kim === this.t) return [0, 16, 4, 8][s.yor[this.t] ? 0 : this.supur(s, this.B.yon ? [0, 1, 2, 3] : [0, 1])];
      return s.fz === 1 || s.fz === 2 ? this.karsi(s) : 0;
    }
  }
  const api = { Bot, USTA, AG, deger }; root.BuzBot = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
