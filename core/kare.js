// Kare düzeni: her ekran tazelemesine yetişemeyen makinede kareler rastgele atlanmasın.
// Önce düzenli aralıkla (iki tazelemede bir) çizer; o da yetmezse çözünürlüğü bir iki basamak indirir, işe yaramadıysa geri alır.
// Yalnız zaman damgası okur, oyunun durumuna karışmaz.
(function (root) {
  const ENUZUN = 17.6, SONUZUN = 21.5, BASAMAK = [1, 0.85, 0.72, 0.6], PENCERE = 54, GEC = 0.14;
  class Kare {
    constructor() { this.T = 1000 / 60; this.ara = []; this.bosT = 0; this.son = 0; this.cizim = 0; this.hafiza = {}; this.basla('', 1); }
    // yeni sahne: aynı oyunda öğrenilen düzen sürer; enAz: bu oyunda inilebilecek en düşük çözünürlük çarpanı
    basla(ad, enAz, now = 0) { const h = this.hafiza[ad]; Object.assign(this, { ad, enAz, N: h ? h.N : 1, b: h && now - h.an < 180000 ? h.b : 0, kilit: false, dene: null, kotu: 0, iyi: 0, sabir: 4000, cik: false }); this.temiz(45); this.acilis = now + 1200; }
    get q() { return BASAMAK[this.b]; }
    get enN() { return Math.max(1, Math.floor(ENUZUN / this.T)); }
    temiz(bekle) { this.bekle = bekle; this.n = this.gec = this.top = 0; }
    tazeleme(d) { // ekranın tazeleme aralığı: son 90 aralığın alt ucundan, en az 4 ms
      if (d < 1.5 || d > 60) return; this.ara.push(d); if (this.ara.length < 90) return;
      const s = this.ara.sort((x, y) => x - y), t = Math.max(4, s[13]); this.ara = []; this.T = this.bosT ? Math.min(this.bosT, t) : t;
    }
    bos(now) { const d = now - this.son; this.son = now; if (d >= 1.5 && d <= 60) { this.ara.push(d); if (this.ara.length >= 60) { this.ara.sort((x, y) => x - y); this.T = this.bosT = Math.max(4, this.ara[15]); this.ara = []; } } this.cizim = 0; } // oyun yokken ölçüm en doğrusu
    // bu tazelemede çizilsin mi? { ciz, dt (ms), olcek: çözünürlük değiştiyse true }
    tik(now) {
      const d = now - this.son; this.son = now; this.tazeleme(d);
      const g = now - this.cizim, hedef = this.N * this.T; if (this.cizim && g < hedef - this.T * 0.5) return null;
      this.cizim = now; let olcek = false;
      if (g > 250) this.temiz(20); // arka sekme, yükleme
      else if (this.bekle > 0 || now < this.acilis) this.bekle = Math.max(0, this.bekle - 1); // açılış takılmaları sayılmaz
      else { this.n++; this.top += g; if (g > hedef + this.T * 0.5 && g > hedef * 1.25) this.gec++; if (this.n >= PENCERE && this.top >= 900) olcek = this.karar(this.gec / this.n, this.top / this.n, now); }
      return { dt: g > 250 ? 16 : g, olcek };
    }
    karar(o, ort, now) { // o: geç kalan kare oranı, ort: kareler arası ortalama süre
      const eski = this.b; this.temiz(0);
      if (this.dene) { const d = this.dene; this.dene = null; if (o > GEC && ort > d.ort * 0.95) { this.b = d.b; this.kilit = true; } } // küçültmek yaramadı: netlik geri gelir
      if (this.cik) { this.cik = false; if (o > GEC) { this.N++; this.sabir = Math.min(120000, this.sabir * 2.5); this.iyi = 0; this.temiz(12); return false; } this.sabir = 4000; } // sıklaştırma denemesi tutmadı: daha uzun bekle
      this.iyi = o < 0.05 ? this.iyi + ort * PENCERE : 0; this.kotu = o > GEC ? this.kotu + 1 : 0;
      if (this.N > 1 && this.iyi >= this.sabir && !this.dene) { this.N--; this.cik = true; this.iyi = 0; this.temiz(6); if (this.ad) this.hafiza[this.ad] = { N: this.N + 1, b: this.b, an: now }; return false; } // geçici takılma bitmiş olabilir: yeniden sık çiz
      if (this.b === eski && o > GEC && (this.kotu > 1 || o > 0.6)) {
        if (this.N < this.enN) { this.N++; this.temiz(12); }
        else if (!this.kilit && this.b < BASAMAK.length - 1 && BASAMAK[this.b + 1] >= this.enAz) { this.dene = { b: this.b, ort }; this.b++; }
        else if (o > 0.3 && (this.N + 1) * this.T <= SONUZUN) { this.N++; this.temiz(12); } // hızlı ekranda son çare: 14 ile 21 ms arasında gidip gelmektense hep 21
      }
      if (this.b !== eski) this.temiz(20); if (this.ad) this.hafiza[this.ad] = { N: this.N, b: this.b, an: now };
      return this.b !== eski;
    }
  }
  root.Kare = Kare; if (typeof module !== 'undefined') module.exports = { Kare };
})(typeof window !== 'undefined' ? window : globalThis);
