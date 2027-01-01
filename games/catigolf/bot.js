// Çatı Golfü botu: duruyorken aday vuruşları gerçek fizikle dener, duracağı yerin beklenen vuruşuna (alan.js) bakar, eli gücüne göre titrer.
(function (root) {
  const S = typeof require !== 'undefined' && typeof module !== 'undefined' ? require('./sim.js') : root.CatiSim;
  const GUC = [null, { a: 4.6, g: 0.09, aday: 36, dus: 125, per: 0, ince: 0 }, { a: 2.6, g: 0.05, aday: 90, dus: 95, per: 0.5, ince: 2 }, { a: 1.3, g: 0.025, aday: 170, dus: 62, per: 1, ince: 4 }];
  const ACI = Math.PI / 180;
  class Bot {
    constructor(L, kim, guc, tohum, alan) { this.L = L; this.k = kim; this.G = GUC[guc] || GUC[2]; this.r = tohum >>> 0 || 7; this.A = alan || null; this.bos(); this.pt = 0; }
    rnd() { this.r = (Math.imul(this.r, 1664525) + 1013904223) >>> 0; return this.r / 4294967296; }
    gaus() { let t = 0; for (let i = 0; i < 6; i++) t += this.rnd(); return (t - 3) * 1.414; }
    bos() { this.p = null; }
    donem() { const L = this.L; return L.asa.length ? 2 * (L.asa[0][4] + (L.asa[0][6] || 0)) : L.harf.length ? L.harf[0][4] : L.baca.some((q) => q[5]) ? L.baca.find((q) => q[5])[5] : 0; }
    dugum(c, x, y, mv) { const A = this.A && this.A[c]; if (!A) return null; let en = 1e9, n = null; for (const q of A) { const d = Math.abs(q[0] - x) + (mv >= 0 && mv < 10 && q[6] === mv ? 0 : 2.5 * Math.abs(q[1] - y)); if (d < en) { en = d; n = q; } } return n; }
    // durulan yerin beklenen vuruşu; bilgi yoksa deliğe uzaklıktan kestirilir
    deger(c, x, y, mv) { const Y = this.L.yuz[c], n = this.dugum(c, x, y, mv), u = Math.abs(x - Y.cx), w = Math.abs(y + S.R - Y.cy); const kes = 1 + Math.min(4, u / 330 + Math.max(0, Y.cy - y - 10 < 0 ? w / 130 : w / 500)); if (!n) return kes; return n[2] / 10 + Math.min(1, u / 4000); }
    puan(r, c, sx, sy) { if (r.m === 1) return 1 + r.t / 9000; if (r.m === 3) return 2.05 + this.deger(c, sx, sy, -1); if (r.m !== 0 || r.t >= 600) return 6; return 1 + this.deger(c, r.x, r.y, r.mv) + r.t / 9000; }
    basla(s) {
      const L = this.L, b = s.b[this.k], c = S.delik(L, s), n = this.dugum(c, b.x, b.y, b.mv), dn = this.donem(); let F = s.f + Math.round(this.G.dus * (0.75 + this.rnd() * 0.5));
      if (dn && n && n[5] >= 0) { const F0 = F; while (((F % dn) + dn) % dn !== n[5] % dn) F++; if (this.L.baca.length && b.x < 900 && F - F0 > 60) F = F0; } // ilk bacanın çekişi sürekli, beklemeye değmez
      const p = this.p = { F, c, n: 0, l: [], en: null, x: b.x, y: b.y, nod: n, vs: b.vs }; if (n && (n[3] || n[4])) p.ilk = [[n[3] / S.VB, n[4] / S.VB], [n[3] * 0.97 / S.VB, n[4] * 0.97 / S.VB], [n[3] * 1.03 / S.VB, n[4] * 1.03 / S.VB]];
    }
    durum(s) { const q = S.clone(s), b = q.b[this.k], L = this.L; q.f = this.p.F; if (b.mv >= 0 && b.mv < 10 && L.asa[b.mv]) b.y += S.asaYer(L.asa[b.mv], q.f) - S.asaYer(L.asa[b.mv], s.f); for (const z of q.pr) if (z[0]) z[0] = Math.min(z[0] + this.p.F - s.f, S.ASILI) % S.ASILI; return q; }
    dusun(s, kac) {
      const p = this.p, L = this.L, G = this.G; const q = this.durum(s);
      while (kac-- > 0) {
        if (p.n < G.aday) { // aday: bilinen iyi vuruş, rastgele ya da şimdiye kadarki en iyinin yanı
          let vx, vy; if (p.ilk && p.n < p.ilk.length) [vx, vy] = p.ilk[p.n]; else if (p.en && p.n > G.aday * 0.45) { const e = p.l[(this.rnd() * Math.min(3, p.l.length)) | 0], k = 1 + (this.rnd() - 0.5) * 0.16, d = (this.rnd() - 0.5) * 0.18; vx = (e.vx - e.vy * d) * k; vy = (e.vy + e.vx * d) * k; } else { const Y = L.yuz[p.c], yon = Y.cx > p.x ? 1 : -1, a = (4 + this.rnd() * 84) * ACI, g = 2 + this.rnd() * 10, t = this.rnd() < 0.85 ? yon : -yon; vx = Math.cos(a) * g * t; vy = -Math.sin(a) * g; }
          const g = Math.sqrt(vx * vx + vy * vy); if (g > S.VMAX) { vx *= S.VMAX / g; vy *= S.VMAX / g; }
          const r = S.dene(L, q, this.k, vx, vy, 600), e = this.puan(r, p.c, s.b[this.k].sx, s.b[this.k].sy); p.l.push({ vx, vy, e, h: 1 }); p.l.sort((x, y) => x.e - y.e); if (p.l.length > 8) p.l.length = 8; p.en = p.l[0]; p.n++;
        } else if (p.n < G.aday + G.ince * 6) { // en iyiler titrek elle yeniden denenir: kıl payı olan elenir
          const e = p.l[(p.n - G.aday) % Math.min(6, p.l.length)], z = this.titre(e.vx, e.vy), r = S.dene(L, q, this.k, z[0], z[1], 600); e.e += this.puan(r, p.c, s.b[this.k].sx, s.b[this.k].sy); e.h++; p.n++; p.en = p.l.slice(0, 6).reduce((x, y) => (y.e / y.h < x.e / x.h ? y : x));
        } else return;
      }
    }
    titre(vx, vy) { const d = this.gaus() * this.G.a * ACI, g = 1 + this.gaus() * this.G.g, c = Math.cos(d), n = Math.sin(d); return [(vx * c - vy * n) * g, (vx * n + vy * c) * g]; }
    // rakibin topu havadayken çarşaf onu kötü bir yerde durduracaksa mandalı çıkarır
    perde(s) {
      const o = s.b[1 - this.k], L = this.L; if (!this.G.per || !s.md[this.k] || !s.pr.length || s.fz !== 1) return 0;
      if (o.m !== 0 || o.d || o.vs === this.pv) return 0; if (this.pt++ < 16) return 0; this.pt = 0; this.pv = o.vs; if (this.rnd() > this.G.per) return 0;
      const c = S.delik(L, s), son = (i) => { const q = S.clone(s); q.ol = null; q.b[this.k].m = 4; if (i >= 0) { if (q.pr[i][0]) return 0; q.pr[i] = [1, this.k]; } const b = q.b[1 - this.k]; let t = 0; while (t++ < 500 && b.m !== 1 && b.m !== 3 && !(b.m === 0 && b.d)) S.dunya(L, q); return b.m === 1 ? 0 : b.m === 3 ? 1 + this.deger(c, o.sx, o.sy, -1) : this.deger(c, b.x, b.y, b.mv); };
      const z = son(-1); let en = z + 0.7, j = -1; for (let i = 0; i < L.pr.length; i++) { const e = son(i); if (e > en) { en = e; j = i; } } return j < 0 ? 0 : S.paket(0, 0, 0, 0, 1, j);
    }
    girdi(s) {
      const b = s.b[this.k]; if (s.fz === 2 || s.son) { this.bos(); return 0; }
      if (b.m !== 0 || !b.d || s.fz === 0) { this.bos(); return this.perde(s); }
      if (!this.p || Math.abs(this.p.x - b.x) > 3 || this.p.vs !== b.vs || this.p.F < s.f) this.basla(s);
      const p = this.p, kal = p.F - s.f, top = this.G.aday + this.G.ince * 6; this.dusun(s, Math.ceil((top - p.n) / Math.max(1, kal - 3)));
      if (kal <= 0) { const e = p.en, [x, y] = this.titre(e.vx, e.vy); this.bos(); return S.paket(x, y, 0, 1, 0, 0); }
      if (kal < 45 && p.en) { const t = Math.min(1, (45 - kal) / 30); return S.paket(p.en.vx * t, p.en.vy * t, 1, 0, 0, 0); } return 0;
    }
  }
  root.CatiBot = { Bot, GUC }; if (typeof module !== 'undefined') module.exports = { Bot, GUC };
})(typeof window !== 'undefined' ? window : globalThis);
