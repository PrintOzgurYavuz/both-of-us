(function () {
  const Y = window.YarisSim, TR = window.YARIS_TRACKS, V = window.YarisView, tm = (f) => { const t = f / 60; return `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}`; };
  const css = document.createElement('style'); css.textContent = `.yr{position:absolute;color:#fff;font-weight:800;text-shadow:0 2px 10px rgba(0,0,0,.45);font-variant-numeric:tabular-nums}.yr.pos{left:28px;top:20px;font-size:72px;line-height:.95;letter-spacing:-.04em}.yr.pos small{font-size:28px;opacity:.85;letter-spacing:0}.yr.lap{left:32px;top:96px;font-size:20px;line-height:1.35}.yr.spd{right:34px;bottom:74px;text-align:right;font-size:78px;line-height:.85;letter-spacing:-.05em}.yr.spd small{font-size:18px;letter-spacing:0;opacity:.85;margin-left:6px}.yr.nit{right:34px;bottom:62px;width:220px;height:10px;background:rgba(10,14,22,.5);border-radius:6px;overflow:hidden}.yr.nit i{display:block;height:100%;background:#63d0ff;transform-origin:left}.yr.nit.dr i{background:#ffb14d}.yr.big{left:0;right:0;top:27%;text-align:center;font-size:140px;line-height:1;letter-spacing:-.04em}.yr.msg{left:0;right:0;top:19%;text-align:center;font-size:30px}.yr.map{left:22px;bottom:20px}.yr.tag{transform:translate(-50%,-100%);font-size:16px;white-space:nowrap}.res{display:grid;grid-template-columns:auto 1fr auto;gap:6px 14px;font-variant-numeric:tabular-nums}.res b{font-weight:800}.res .me{color:#c43d18;font-weight:800}@media(max-width:800px){.yr.pos{font-size:48px}.yr.lap{top:72px;font-size:16px}.yr.spd{font-size:52px}}`; document.head.append(css);
  const nick = (i, names) => (names && names[i]) || (i === 0 ? 'Turuncu' : i === 1 ? 'Sarı' : ['Mavi', 'Yeşil', 'Gri', 'Mor'][i - 2]);
  GAMES.push({
    id: 'yaris', tur: 'duello', name: 'Son Viraj', line: 'Kayarak dön, birbirinin rüzgârına gir, son virajı kaçırma.', local: false, solo: 'Tek başına yarış', load: V.load,
    desc: 'On iki pistte üç boyutlu yarış: ikiniz ve dört rakip. Virajda el frenine dokunup direksiyonu kır, araba kayar. Uzun kayış çıkışta hız verir ve nitro doldurur. Öndekinin tam arkasına girersen hava seni çeker. Çim ve bariyer yavaşlatır.',
    roles: [['Turuncu', ''], ['Sarı', '']], keys: [['W ↑', 'gaz'], ['A D  /  ← →', 'direksiyon'], ['S ↓', 'fren, geri'], ['Boşluk', 'el freni: kay'], ['Shift, E', 'nitro'], ['1 2 3 4', 'tepki gönder']],
    extra: { Space: 16, ShiftLeft: 32, ShiftRight: 32, KeyE: 32, Enter: 32 }, stages: TR.map((t) => t.name), music: () => 'yaris',
    badge: (r) => `${r.p}. sıra, ${tm(r.b)}`, better: (a, b) => (a ? { p: Math.min(a.p, b.p), b: Math.min(a.b || 1e9, b.b || 1e9) } : { p: b.p, b: b.b }),
    begin(i, local) {
      const L = Y.build(TR[i]);
      return { L, init: () => Y.init(L, local ? 1 : 0), clone: Y.clone, step: (s, u) => Y.step(L, s, u), hash: (s) => fnv(JSON.stringify(Y.clone(s))),
        over: (s, role) => { if (!s.done) return null; const me = Math.max(0, role), o = Y.order(L, s); return { p: o.indexOf(me) + 1, b: s.cars[me].best || 0, o, ends: s.cars.map((c) => c.end), save: !!s.cars[me].end }; },
        card: (r, role, names) => { const me = Math.max(0, role), a = r.o.indexOf(0), b = r.o.indexOf(1); return { title: role < 0 ? (r.p === 1 ? 'Kazandın!' : `${r.p}. oldun`) : a === r.o.indexOf(me) === a < b || (me ? b < a : a < b) ? (r.p === 1 ? 'Birinci sensin!' : 'Onu geçtin!') : 'Bu sefer o geçti', html: `<div class="res">${r.o.map((c, k) => `<b>${k + 1}</b><span class="${c === me ? 'me' : ''}">${nick(c, role < 0 && c === 1 ? null : names)}</span><span>${r.ends[c] ? tm(r.ends[c]) : ''}</span>`).join('')}</div>${r.b ? `<p>En iyi turun ${tm(r.b)}</p>` : ''}` }; } };
    },
    view(box, hud, sess, i, audio, o) {
      const L = sess.L, me = o.role, v = new V.View(box, L, audio, me); hud.innerHTML = '<div class="yr pos"></div><div class="yr lap"></div><div class="yr spd"><span></span><small>km/sa</small></div><div class="yr nit"><i></i></div><div class="yr big"></div><div class="yr msg"></div><canvas class="yr map" width="340" height="340" style="width:170px;height:170px"></canvas><div class="yr tag"></div><div class="yr tag em"></div><div class="yr tag em"></div>';
      const [pos, lap, spd, nit, big, msg, map, tag, e0, e1] = hud.children, m = map.getContext('2d'), xs = L.s.map((p) => p.x), zs = L.s.map((p) => p.z), x0 = Math.min(...xs), z0 = Math.min(...zs), k = 300 / Math.max(Math.max(...xs) - x0, Math.max(...zs) - z0), X = (x) => 320 - (x - x0) * k, Z = (z) => 320 - (z - z0) * k, set = (e, t) => { if (e.textContent !== t) e.textContent = t; }, em = [null, null]; let sh = -1;
      return {
        resize: (w, h, d) => v.resize(w, h, d), kalite: (q) => v.kalite(q), events: (a, b) => v.events(a, b), correct: (a, b, w) => v.correct(a, b, w), v,
        emote(w, n) { em[w] = { n, t: 2.4 }; const e = [e0, e1][w]; e.innerHTML = '<canvas width="140" height="150" style="width:70px;height:75px"></canvas>'; const c = e.firstChild.getContext('2d'); c.translate(70, 62); drawEmote(c, n, 52); audio.play('emote', n); },
        frame(a, b, al, dt, info) {
          v.frame(a, b, al, dt); const c = b.cars[me], ord = Y.order(L, b), p = ord.indexOf(me) + 1, cd = Math.ceil((Y.START - b.f) / 60);
          if (sh !== p) { pos.innerHTML = `${p}<small>/${b.cars.length}</small>`; sh = p; } const run = Math.max(0, (c.end ? c.end + Y.START : b.f) - Y.START); set(lap, `Tur ${Math.min(L.laps, Math.max(1, c.lap + 1))}/${L.laps}   ${tm(run)}`); set(spd.firstChild, String(Math.round(Math.abs(Math.hypot(c.vx, c.vz)) * 3.6))); nit.className = 'yr nit' + (c.dr ? ' dr' : ''); nit.firstChild.style.transform = `scaleX(${(c.dr ? c.ch : c.ni) / 100})`;
          set(big, cd > 0 && cd <= 3 ? String(cd) : b.f > Y.START && b.f < Y.START + 55 ? 'Bas!' : ''); set(msg, c.wrong > 30 ? 'Ters yöndesin' : c.end && !b.done ? `${p}. bitirdin. ${info.names[1 - me] || 'Partnerin'} hâlâ yarışıyor` : '');
          m.clearRect(0, 0, 340, 340); m.lineJoin = 'round'; for (const [w, q] of [[15, 'rgba(10,14,22,.55)'], [7, 'rgba(255,255,255,.9)']]) { m.strokeStyle = q; m.lineWidth = w; m.beginPath(); L.s.forEach((s, j) => m[j ? 'lineTo' : 'moveTo'](X(s.x), Z(s.z))); m.closePath(); m.stroke(); }
          for (let j = b.cars.length - 1; j >= 0; j--) { const q = b.cars[j]; m.fillStyle = V.COL[j]; m.strokeStyle = '#14161c'; m.lineWidth = 3; m.beginPath(); m.arc(X(q.x), Z(q.z), j < 2 ? 11 : 7, 0, 7); m.fill(); m.stroke(); }
          const t = !info.local && v.project(1 - me); tag.style.display = t ? '' : 'none'; if (t) { set(tag, info.names[1 - me] || nick(1 - me)); tag.style.left = t[0] + 'px'; tag.style.top = t[1] + 'px'; tag.style.opacity = Math.min(1, 14 / t[2] + 0.35); }
          em.forEach((q, w) => { const e = [e0, e1][w]; if (q && (q.t -= dt) > 0) { const r = v.project(w); e.style.display = r ? '' : 'none'; if (r) { e.style.left = r[0] + 'px'; e.style.top = r[1] - 14 + 'px'; } } else e.style.display = 'none'; });
        },
        destroy: () => v.destroy(),
      };
    },
    poster(cv) {
      cv.width = 960; cv.height = 540; const c = cv.getContext('2d'), im = new Image(); c.fillStyle = '#7f9fb5'; c.fillRect(0, 0, 960, 540); im.onload = () => c.drawImage(im, 0, 0, 960, 540); im.src = 'games/yaris/kapak.jpg'; // oyundan alınmış kare
    },
  });
})();
