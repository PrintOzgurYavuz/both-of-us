// Ses: efektler ve müzik WebAudio ile anlık üretilir (dosya yok, özgün). Motor sesi de burada.
(function (root) {
  const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);
  class Sound {
    constructor() { this.vol = { fx: 0.8, music: 0.5 }; try { Object.assign(this.vol, JSON.parse(localStorage.getItem('ikimiz.ses') || '{}')); } catch (e) { /* ilk açılış */ } this.loops = {}; }
    unlock() {
      if (this.c) { if (this.c.state === 'suspended') this.c.resume(); return; }
      const C = root.AudioContext || root.webkitAudioContext; if (!C) return;
      const c = this.c = new C(), comp = c.createDynamicsCompressor(); comp.connect(c.destination);
      this.fx = c.createGain(); this.fx.connect(comp); this.mu = c.createGain(); this.mu.connect(comp);
      const n = c.sampleRate * 2, b = this.noise = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const ir = c.createBuffer(2, c.sampleRate * 2.2, c.sampleRate); for (let k = 0; k < 2; k++) { const q = ir.getChannelData(k); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / q.length, 3); }
      this.rev = c.createConvolver(); this.rev.buffer = ir; const rg = c.createGain(); rg.gain.value = 0.32; this.rev.connect(rg); rg.connect(this.mu);
      this.setVol();
      if (this.want) this.music(this.want);
    }
    setVol(fx, mu) { if (fx !== undefined) this.vol = { fx, music: mu }; try { localStorage.setItem('ikimiz.ses', JSON.stringify(this.vol)); } catch (e) { /* gizli pencere */ } if (this.c) { this.fx.gain.value = this.vol.fx; this.mu.gain.value = this.vol.music; } }
    tone(f, o = {}) {
      const c = this.c; if (!c) return; const t = c.currentTime + (o.at || 0), g = c.createGain(), s = c.createOscillator(), d = o.d || 0.2;
      s.type = o.w || 'sine'; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + (o.sw || d));
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.v || 0.2, t + (o.a || 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      s.connect(g); g.connect(o.out || this.fx); if (o.rev) g.connect(this.rev); s.start(t); s.stop(t + d + 0.05);
    }
    hiss(o = {}) {
      const c = this.c; if (!c) return; const t = c.currentTime + (o.at || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), d = o.d || 0.2;
      s.buffer = this.noise; f.type = o.type || 'lowpass'; f.frequency.setValueAtTime(o.f || 800, t); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + d); f.Q.value = o.q || 0.8;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.v || 0.2, t + (o.a || 0.004)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(f); f.connect(g); g.connect(o.out || this.fx); s.start(t, Math.random()); s.stop(t + d + 0.05);
    }
    play(n, x = 1) {
      if (!this.c) return; const T = (f, o) => this.tone(f, o), N = (o) => this.hiss(o), r = 0.96 + Math.random() * 0.08;
      switch (n) {
        case 'jumpF': T(520 * r, { to: 880, d: 0.13, v: 0.09, w: 'triangle' }); N({ f: 3000, type: 'highpass', d: 0.09, v: 0.04 }); break;
        case 'jumpS': T(150 * r, { to: 240, d: 0.14, v: 0.2, w: 'triangle' }); N({ f: 500, d: 0.08, v: 0.12 }); break;
        case 'landF': N({ f: 2200, d: 0.07, v: 0.05 * x }); T(420, { to: 300, d: 0.06, v: 0.04 * x }); break;
        case 'landS': T(110 * r, { to: 55, d: 0.16, v: 0.34 * x }); N({ f: 420, d: 0.13, v: 0.3 * x }); break;
        case 'throw': N({ f: 500, to: 4000, type: 'bandpass', d: 0.32, v: 0.3 }); T(200, { to: 900, d: 0.28, v: 0.13, w: 'triangle' }); break;
        case 'star': [76, 80, 83].slice(0, 2 + (x > 2)).forEach((m, i) => T(hz(m + x * 2 - 2), { at: i * 0.07, d: 0.5, v: 0.13, w: 'triangle' })); break;
        case 'plateOn': T(190, { to: 120, d: 0.09, v: 0.24, w: 'square' }); T(660, { at: 0.05, d: 0.14, v: 0.07 }); break;
        case 'plateOff': T(130, { to: 180, d: 0.08, v: 0.13, w: 'square' }); break;
        case 'bell': [1, 2.76, 5.4, 8.9].forEach((k, i) => T(620 * k, { d: 1.6 / (1 + i * 0.7), v: 0.16 / (1 + i) })); break;
        case 'door': for (let i = 0; i < 5; i++) N({ at: i * 0.055, f: 900 - i * 60, type: 'bandpass', q: 4, d: 0.05, v: 0.3 }); break;
        case 'crack': for (let i = 0; i < 7; i++) N({ at: i * 0.035 * Math.random() * 3, f: 300 + Math.random() * 900, d: 0.25, v: 0.35 }); T(80, { to: 35, d: 0.5, v: 0.45 }); break;
        case 'splash': N({ f: 1400, to: 300, d: 0.35, v: 0.26 * x }); T(300, { to: 700, d: 0.12, v: 0.06, at: 0.1 }); break;
        case 'dead': T(440, { to: 110, d: 0.4, v: 0.16, w: 'triangle' }); N({ f: 1600, to: 200, d: 0.3, v: 0.14 }); break;
        case 'spawn': [64, 71, 76].forEach((m, i) => T(hz(m), { at: i * 0.05, d: 0.25, v: 0.08 })); break;
        case 'win': [60, 64, 67, 72, 76, 79].forEach((m, i) => T(hz(m), { at: i * 0.1, d: 0.9, v: 0.15, w: 'triangle' })); break;
        case 'emote': [[72, 76], [79, 79], [67, 74], [76, 81]][x % 4].forEach((m, i) => T(hz(m), { at: i * 0.1, d: 0.2, v: 0.12, w: 'triangle' })); break;
        case 'click': T(500, { to: 700, d: 0.05, v: 0.09, w: 'triangle' }); break;
        case 'join': [67, 71, 74, 79].forEach((m, i) => T(hz(m), { at: i * 0.08, d: 0.4, v: 0.13, w: 'triangle' })); break;
        case 'beep': T(440, { d: 0.22, v: 0.22, w: 'square' }); break;
        case 'go': T(880, { d: 0.6, v: 0.24, w: 'square' }); break;
        case 'hit': T(90, { to: 40, d: 0.22, v: 0.5 * x }); N({ f: 1200, to: 200, d: 0.25, v: 0.45 * x }); break;
        case 'boost': N({ f: 400, to: 5000, type: 'bandpass', d: 0.7, v: 0.4 }); T(120, { to: 420, d: 0.5, v: 0.16, w: 'sawtooth' }); break;
        case 'lap': [72, 79].forEach((m, i) => T(hz(m), { at: i * 0.12, d: 0.4, v: 0.18, w: 'square' })); break;
      }
    }
    loop(n, v, f) { // sürekli sesler: rüzgâr, itme, motor, lastik
      if (!this.c) return; const t = this.c.currentTime; let l = this.loops[n];
      if (!l) {
        if (!v) return; const c = this.c, g = c.createGain(), q = c.createBiquadFilter(); g.gain.value = 0; q.connect(g); g.connect(this.fx); l = this.loops[n] = { g, q, src: [] };
        if (n.startsWith('engine')) { q.type = 'lowpass'; q.frequency.value = 900; for (const [w, k, a] of [['sawtooth', 1, 0.5], ['square', 0.5, 0.35], ['sawtooth', 1.01, 0.4]]) { const o = c.createOscillator(), m = c.createGain(); o.type = w; m.gain.value = a; o.connect(m); m.connect(q); o.start(); l.src.push([o, k]); } }
        else { const s = c.createBufferSource(); s.buffer = this.noise; s.loop = true; q.type = 'bandpass'; q.frequency.value = { wind: 520, push: 210, skid: 1500 }[n] || 600; q.Q.value = { wind: 0.7, push: 1.2, skid: 3 }[n] || 1; s.connect(q); s.start(); l.src.push([s, 0]); }
      }
      l.g.gain.setTargetAtTime(v, t, 0.06); if (f) { for (const [o, k] of l.src) if (k) o.frequency.setTargetAtTime(f * k, t, 0.03); l.q.frequency.setTargetAtTime(n.startsWith('engine') ? 300 + f * 6 : f, t, 0.05); }
    }
    quiet() { for (const n in this.loops) this.loop(n, 0); }
    // Müzik: akor yürüyüşü + pentatonik arpej. Her "ruh hali" kendi gamı ve temposuyla çalar.
    music(mood) {
      this.want = mood; if (!this.c || this.mood === mood) return; this.mood = mood; clearInterval(this.mt); if (!mood) return;
      const M = { ocak: [104, [[38, 54, 57], [39, 55, 58], [36, 51, 55], [38, 54, 57]], [74, 75, 78, 79, 81, 82], 'triangle'], sabah: [84, [[48, 55, 64], [45, 52, 60], [41, 48, 57], [43, 50, 59]], [72, 74, 76, 79, 81, 84], 'triangle'], aksam: [72, [[45, 52, 60], [41, 48, 57], [48, 55, 64], [40, 47, 55]], [69, 72, 74, 76, 79, 81], 'sine'], gece: [64, [[38, 45, 53], [46, 53, 62], [41, 48, 57], [36, 43, 52]], [74, 77, 79, 81, 84, 86], 'sine'], yaris: [126, [[45, 52, 57], [41, 48, 53], [48, 55, 60], [43, 50, 55]], [69, 72, 74, 76, 79, 81], 'sawtooth'] }[mood] || null;
      if (!M) return; const [bpm, ch, sc, w] = M, st = 60 / bpm / 2; let n = 0, next = this.c.currentTime + 0.1, last = 2;
      this.mt = setInterval(() => {
        if (document.hidden) { next = this.c.currentTime + 0.1; return; }
        while (next < this.c.currentTime + 0.35) {
          const at = next - this.c.currentTime, q = ch[Math.floor(n / 16) % 4], b = n % 16, race = mood === 'yaris';
          if (b === 0) q.forEach((m, i) => this.tone(hz(m + 12), { at: at + i * 0.02, d: st * 15, a: race ? 0.05 : 0.7, v: race ? 0.025 : 0.05, w: race ? 'sawtooth' : 'sine', out: this.mu, rev: 1 }));
          if (race ? b % 2 === 0 : b === 0 || b === 8 || b === 11) this.tone(hz(q[0]), { at, d: race ? st * 1.4 : st * 4, v: race ? 0.12 : 0.13, w: 'triangle', out: this.mu });
          if (Math.random() < (b % 2 ? 0.28 : 0.6)) { last = Math.max(0, Math.min(sc.length - 1, last + Math.floor(Math.random() * 5) - 2)); this.tone(hz(sc[last]), { at, d: st * 3, v: race ? 0.022 : 0.055, w, out: this.mu, rev: 1 }); }
          if (mood === 'ocak') { const v = 'D.t.D.tt'[b % 8]; if (v === 'D') this.tone(92, { at, to: 58, d: 0.2, v: 0.14, out: this.mu }); if (v === 't') this.hiss({ at, f: 2300, type: 'bandpass', q: 2.5, d: 0.05, v: 0.07, out: this.mu }); } // darbuka: düm, tek
          next += st; n++;
        }
      }, 90);
    }
  }
  root.Sound = Sound;
})(window);
