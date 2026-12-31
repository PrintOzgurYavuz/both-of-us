// Rollback eşitleme: iki bilgisayar da aynı oyunu simüle eder, yalnızca tuşlar gönderilir.
// Karşı tarafın tuşu geç gelirse tahmin edilir; tahmin yanlışsa geri sarılıp yeniden oynatılır.
(function (root) {
  class Rollback {
    // sim: { clone(state), step(state, [girdi0, girdi1]), hash(state) }
    constructor({ sim, state, me, send, epoch = 0, delay = 1, maxAhead = 40 }) {
      this.sim = sim; this.me = me; this.send = send; this.epoch = epoch;
      this.delay = delay; this.maxAhead = maxAhead;
      this.frame = 0;
      this.states = new Map([[0, sim.clone(state)]]);
      this.local = new Map(); this.remote = new Map(); this.used = new Map();
      for (let i = 0; i < delay; i++) this.local.set(i, 0);
      this.lastLocal = delay - 1;
      this.rc = -1;            // karşıdan kesintisiz alınan son kare
      this.ack = -1;           // karşının benden aldığı son kare
      this.dirty = Infinity;
      this.stalled = false; this.desync = false;
      this.myAdv = 0; this.theirAdv = 0; this.lastSkip = 0;
      this.hashes = new Map(); this.theirHashes = new Map(); this.nextHash = 60;
      this.rollbacks = 0; this.maxDepth = 0;
    }
    get state() { return this.states.get(this.frame); }
    get confirmed() { return this.states.get(Math.min(this.rc + 1, this.frame)); }

    inputsAt(f) {
      const mine = this.local.get(f) || 0;
      const r = this.remote.has(f) ? this.remote.get(f) : (this.remote.get(this.rc) || 0);
      this.used.set(f, r);
      return this.me === 0 ? [mine, r] : [r, mine];
    }
    advance(f) {
      const s = this.sim.clone(this.states.get(f));
      this.sim.step(s, this.inputsAt(f));
      this.states.set(f + 1, s);
    }
    // Yanlış tahminleri düzeltir. Görsel yumuşatma için düzeltme öncesi durumu döndürür.
    fix() {
      let before = null;
      if (this.dirty < this.frame) {
        before = this.state;
        this.rollbacks++;
        this.maxDepth = Math.max(this.maxDepth, this.frame - this.dirty);
        for (let f = this.dirty; f < this.frame; f++) this.advance(f);
      }
      this.dirty = Infinity;
      this.checkHashes();
      return before;
    }
    tick(bits) {
      this.before = this.fix();
      if (this.frame - this.rc > this.maxAhead) { this.stalled = true; this.flush(); return false; }
      this.stalled = false;
      if (this.frame - this.lastSkip > 20 && (this.myAdv - this.theirAdv) / 2 > 1) {
        this.lastSkip = this.frame; this.flush(); return false; // öndeyim: bir kare bekle
      }
      this.lastLocal = this.frame + this.delay;
      this.local.set(this.lastLocal, bits);
      this.advance(this.frame);
      this.frame++;
      this.flush();
      if (this.frame % 30 === 0) this.prune();
      return true;
    }
    flush() {
      const a = [];
      for (let f = this.ack + 1; f <= this.lastLocal; f++) a.push(this.local.get(f));
      let h = null;
      for (const e of this.hashes) h = e;
      this.send({ t: 'i', e: this.epoch, s: this.ack + 1, a, k: this.rc, f: this.frame, v: Math.round(this.myAdv * 10) / 10, h });
    }
    recv(p) {
      if (p.e !== this.epoch || this.desync) return;
      if (p.k > this.ack) this.ack = p.k;
      for (let i = 0; i < p.a.length; i++) {
        const f = p.s + i;
        if (f !== this.rc + 1) continue;
        this.remote.set(f, p.a[i]); this.rc = f;
        if (this.used.has(f) && this.used.get(f) !== p.a[i]) this.dirty = Math.min(this.dirty, f);
      }
      this.myAdv += ((this.frame - p.f) - this.myAdv) * 0.1;
      this.theirAdv += (p.v - this.theirAdv) * 0.1;
      if (p.h) { this.theirHashes.set(p.h[0], p.h[1]); this.compare(); }
    }
    checkHashes() {
      while (this.nextHash <= Math.min(this.rc + 1, this.frame)) {
        const s = this.states.get(this.nextHash);
        if (s) this.hashes.set(this.nextHash, this.sim.hash(s));
        this.nextHash += 60;
      }
      while (this.hashes.size > 6) this.hashes.delete(this.hashes.keys().next().value);
      this.compare();
    }
    compare() {
      for (const [f, h] of this.theirHashes) {
        if (this.hashes.has(f)) { if (this.hashes.get(f) !== h) this.desync = true; this.theirHashes.delete(f); }
        else if (f < this.nextHash - 400) this.theirHashes.delete(f);
      }
    }
    prune() {
      const keepState = Math.min(this.rc, this.frame) - 2;
      for (const m of [this.states, this.used, this.remote]) for (const f of m.keys()) if (f < keepState) m.delete(f);
      const keepLocal = Math.min(this.ack, this.rc, this.frame) - 2; // geri sarma eski tuşlarımı da ister
      for (const f of this.local.keys()) if (f < keepLocal) this.local.delete(f);
    }
  }
  const fnv = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); return h >>> 0; };
  root.Rollback = Rollback; root.fnv = fnv;
  if (typeof module !== 'undefined') module.exports = { Rollback, fnv };
})(typeof window !== 'undefined' ? window : globalThis);
