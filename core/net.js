// Oda bağlantısı: PeerJS iki tarayıcıyı tanıştırır, oyun verisi doğrudan ikisi arasında gider (WebRTC).
// Kopan bağlantı kendiliğinden yeniden kurulur; oyun durumu kaybolmaz.
(function (root) {
  const CDN = ['https://unpkg.com/peerjs@1.5.5/dist/peerjs.min.js', 'https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js'];
  const PREFIX = 'ikimiz-oda-v1-';
  const ALPHA = 'ABCDEFGHJKLMNPRSTUVYZ23456789'; // karışan harfler yok (I/1, O/0)
  const loadScript = (src) => new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = src; s.onload = ok; s.onerror = () => { s.remove(); no(new Error('yüklenemedi')); };
    document.head.appendChild(s);
  });
  async function loadPeer() {
    for (const u of CDN) { if (root.Peer) return; try { await loadScript(u); } catch (e) { /* sıradaki adres */ } }
    if (!root.Peer) throw new Error('internet');
  }
  const newCode = () => Array.from(crypto.getRandomValues(new Uint32Array(5)), (n) => ALPHA[n % ALPHA.length]).join('');
  const cleanCode = (t) => (t || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);

  // Olaylar: status(durum, ayrıntı), open(), message(m), lost()
  class Room {
    constructor(on) {
      this.on = on; this.peer = null; this.conn = null; this.code = ''; this.host = false; this.closed = false;
      this.live = false; this.last = 0; this.ping = 0; this.tries = 0;
      this.token = Math.random().toString(36).slice(2);
      this.timer = setInterval(() => this.beat(), 500);
    }
    async create() {
      this.host = true;
      await loadPeer();
      this.code = this.code || newCode();
      this.openPeer(PREFIX + this.code);
    }
    async join(code) {
      this.host = false; this.code = cleanCode(code);
      await loadPeer();
      this.openPeer();
    }
    openPeer(id) {
      if (this.closed) return;
      if (this.peer) { const old = this.peer; this.peer = null; old.destroy(); }
      const p = this.peer = id ? new root.Peer(id) : new root.Peer();
      p.on('open', () => { if (p !== this.peer) return; if (this.host) this.on.status('bekliyor', this.code); else this.dial(); });
      p.on('connection', (c) => {
        if (p !== this.peer) return;
        const same = c.metadata && c.metadata.token === this.guest;
        if (this.live && !same) { c.on('open', () => { c.send({ t: 'dolu' }); setTimeout(() => c.close(), 300); }); return; }
        this.guest = c.metadata && c.metadata.token;
        this.attach(c);
      });
      p.on('disconnected', () => { if (p === this.peer && !this.closed) setTimeout(() => { if (p === this.peer && !p.destroyed && p.disconnected) p.reconnect(); }, 1500); });
      p.on('error', (e) => {
        if (p !== this.peer || this.closed) return;
        if (e.type === 'unavailable-id') { // kod dolu: yeni kodla dene
          if (this.everOpen) setTimeout(() => this.openPeer(id), 3000);
          else { this.code = newCode(); this.openPeer(PREFIX + this.code); }
        } else if (e.type === 'peer-unavailable') { if (this.everOpen) this.retry(); else this.on.status('yok', this.code); }
        else if (!this.live) { this.on.status('hata', e.type); this.retry(); }
      });
    }
    dial() {
      if (this.closed || !this.peer || this.peer.disconnected) return;
      this.on.status('baglaniyor', this.code);
      const c = this.peer.connect(PREFIX + this.code, { reliable: false, serialization: 'json', metadata: { token: this.token } });
      this.attach(c);
      clearTimeout(this.dialT);
      this.dialT = setTimeout(() => { if (!this.live) { this.on.status('zor', this.code); this.retry(); } }, 12000);
    }
    attach(c) {
      const old = this.conn; this.conn = c; this.par = new Map(); // yarım kalan parçalar eski bağlantıya aitti
      if (old && old !== c) old.close();
      c.on('open', () => {
        if (c !== this.conn) return;
        this.live = true; this.everOpen = true; this.last = performance.now(); this.tries = 0;
        clearTimeout(this.dialT); this.on.open();
      });
      c.on('data', (m) => {
        if (c !== this.conn || !m || typeof m !== 'object') return;
        this.last = performance.now();
        if (m.t === 'pi') this.send({ t: 'po', a: m.a });
        else if (m.t === 'po') { const r = performance.now() - m.a; this.ping = this.ping ? this.ping * 0.7 + r * 0.3 : r; }
        else if (m.t === 'pr') this.birles(m);
        else if (m.t === 'dolu') { this.on.status('dolu', this.code); this.close(); }
        else this.on.message(m);
      });
      c.on('close', () => { if (c === this.conn) this.drop(); });
      c.on('error', () => { if (c === this.conn) this.drop(); });
    }
    drop() {
      const was = this.live; this.live = false;
      const c = this.conn; this.conn = null; if (c) c.close();
      if (was) this.on.lost();
      if (!this.host) this.retry();
    }
    retry() {
      if (this.host || this.closed) return;
      clearTimeout(this.retryT);
      this.retryT = setTimeout(() => {
        if (this.live || this.closed) return;
        if (!this.peer || this.peer.destroyed || this.peer.disconnected || ++this.tries % 3 === 0) this.openPeer(); else this.dial();
      }, 2000);
    }
    beat() {
      if (!this.live) return;
      this.send({ t: 'pi', a: performance.now() });
      if (performance.now() - this.last > 9000) this.drop(); // 9 sn ses yok: kopmuş say
    }
    get quiet() { return this.live ? performance.now() - this.last : Infinity; }
    send(m) {
      const c = this.conn; if (!c || !c.open) return;
      try {
        const s = m.s && typeof m.s === 'object' || m.r ? JSON.stringify(m) : ''; if (s.length < 9000) { c.send(m); return; } // tek mesaj sınırı 16 KB
        const n = Math.ceil(s.length / 9000), id = Math.random(); for (let i = 0; i < n; i++) c.send({ t: 'pr', id, i, n, d: s.slice(i * 9000, (i + 1) * 9000) });
      } catch (e) { /* kapanıyor */ }
    }
    birles(m) { // parçalar sırasız gelebilir
      const P = this.par; let k = P.get(m.id); if (!k) { if (P.size > 3) P.delete(P.keys().next().value); P.set(m.id, k = { d: [], a: 0 }); } if (!(m.n <= 200) || k.d[m.i] !== undefined) return; k.d[m.i] = String(m.d); if (++k.a === m.n) { P.delete(m.id); try { this.on.message(JSON.parse(k.d.join(''))); } catch (e) { /* bozuk */ } }
    }
    close() {
      this.closed = true; this.live = false; clearInterval(this.timer); clearTimeout(this.dialT); clearTimeout(this.retryT);
      if (this.conn) this.conn.close(); if (this.peer) this.peer.destroy();
    }
  }
  root.Room = Room; root.cleanCode = cleanCode;
})(window);
