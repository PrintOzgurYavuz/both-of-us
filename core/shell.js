// Kabuk: ana sayfa, oda, ortak menü, oyun döngüsü. Oyunlar GAMES dizisine kendini ekler.
(function () {
  const $ = (q) => document.querySelector(q), el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
  const esc = (t) => String(t || '').replace(/[<>&"]/g, '').slice(0, 14);
  const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem('ikimiz.' + k)) ?? d; } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem('ikimiz.' + k, JSON.stringify(v)); } catch (e) { /* gizli pencere */ } } };
  const au = new Sound();
  const A = { room: null, code: '', status: '', names: [store.get('ad', ''), ''], lobby: { g: null, stage: 0, swap: 0 }, play: null, epoch: 0, err: '' };
  window.APP = A;
  const online = () => A.room && A.room.live, host = () => !A.room || A.room.host, game = (id) => GAMES.find((g) => g.id === id);
  const done = store.get('ilerleme', {});
  function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 3200); }

  window.drawEmote = function (c, n, r) {
    c.save(); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = '#2b2530'; c.lineWidth = r * 0.12; c.fillStyle = '#fffaf0';
    c.beginPath(); c.arc(0, 0, r * 0.86, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-r * 0.24, r * 0.78); c.lineTo(0, r * 1.16); c.lineTo(r * 0.26, r * 0.76); c.fill(); c.stroke();
    if (n === 0) { c.fillStyle = '#e8453c'; c.beginPath(); c.moveTo(0, r * 0.46); c.bezierCurveTo(-r * 0.95, -r * 0.12, -r * 0.42, -r * 0.7, 0, -r * 0.22); c.bezierCurveTo(r * 0.42, -r * 0.7, r * 0.95, -r * 0.12, 0, r * 0.46); c.fill(); }
    else if (n === 3) { c.lineWidth = r * 0.11; for (const d of [-1, 1]) { c.beginPath(); c.arc(d * r * 0.32, -r * 0.1, r * 0.15, Math.PI, 0); c.stroke(); } c.fillStyle = '#2b2530'; c.beginPath(); c.arc(0, r * 0.12, r * 0.36, 0, Math.PI); c.fill(); }
    else { c.strokeStyle = c.fillStyle = n === 1 ? '#ef5b33' : '#2b8c7f'; c.lineWidth = r * 0.24; c.beginPath(); if (n === 1) { c.moveTo(0, -r * 0.46); c.lineTo(0, r * 0.1); } else { c.arc(0, -r * 0.22, r * 0.26, Math.PI * 1.05, Math.PI * 2.35); c.lineTo(0, r * 0.12); } c.stroke(); c.beginPath(); c.arc(0, r * 0.44, r * 0.14, 0, 7); c.fill(); }
    c.restore();
  };

  // ---------- Oda ----------
  // Sayfa yenilenirse aynı odaya dönülür; kaldığı yeri karşı taraf bilir
  const ses = { get() { try { return JSON.parse(sessionStorage.getItem('ikimiz.oda')); } catch (e) { return null; } }, set(v) { try { v ? sessionStorage.setItem('ikimiz.oda', JSON.stringify(v)) : sessionStorage.removeItem('ikimiz.oda'); } catch (e) { /* gizli pencere */ } } };
  function openRoom(code, back) {
    if (A.room) A.room.close(); A.err = ''; A.status = 'kuruluyor';
    const r = A.room = new Room({
      status(s, d) { if (A.room !== r) return; A.status = s; if (r.code) A.code = r.code; if (r.code && s !== 'yok') ses.set({ c: r.code, h: r.host, t: r.token }); if (s === 'yok' || s === 'dolu') { ses.set(null); A.err = s === 'yok' ? 'Bu kodla açık bir oda yok. Kodu kontrol et.' : 'Bu oda dolu.'; r.close(); A.room = null; } drawRoom(); },
      open() { A.status = 'bagli'; { const p = A.play, on = p && !p.local && p.rb && !host(); if (!host()) { A.lk = 0; if (!on) { A.epoch = 0; A.iptal = -1; } } /* sayaçlar kuranınkine uyar */ r.send({ t: 'selam', n: A.names[0], v: 1, r: on ? { l: A.lobby, e: A.epoch, s: p.sess.clone(p.rb.confirmed) } : undefined }); } au.play('join'); $('#net').hidden = true; if (host()) { if (A.play && !A.play.local) resume(); else sendLobby(); } if (A.play && A.play.local) stop(); drawRoom(); drawHome(); },
      message, lost() { A.status = 'koptu'; drawRoom(); if (A.play) netMsg('Bağlantı koptu, yeniden bağlanılıyor'); },
    });
    if (back) { r.token = back.t; r.everOpen = true; r.code = back.c; }
    (code && !(back && back.h) ? r.join(code) : r.create()).catch(() => { A.err = 'Bağlantı servisine ulaşılamadı. İnterneti kontrol edip yeniden dene.'; r.close(); A.room = null; drawRoom(); });
    drawRoom();
  }
  function leaveRoom() { ses.set(null); if (A.room) A.room.close(); A.room = null; A.names[1] = ''; A.err = ''; if (A.play && !A.play.local) stop(); drawRoom(); drawHome(); }
  function message(m) {
    if (m.t === 'i') { if (A.play && A.play.rb) A.play.rb.recv(m); return; }
    if (m.t === 'selam') { A.names[1] = esc(m.n); drawRoom(); drawHome(); if (m.r && host() && !A.play) { A.lobby = clampLobby(m.r.l); const e = A.epoch = Math.max(A.epoch, m.r.e | 0) + 1; A.room.send({ t: 'basla', e, l: A.lobby, s: m.r.s }); begin(e, m.r.s, false); } return; }
    if (m.t === 'tepki') { if (A.play && A.play.view.emote) A.play.view.emote(1 - A.play.role, m.n & 3); return; }
    if (host()) {
      if (m.t === 'ister') { if (m.lobby) { setLobby(m.lobby); } if (m.basla && (A.play || !m.oyunda)) launch(m.stage); if (m.cik) { stop(); sendLobby(true); } }
    } else {
      if (m.t === 'lobi') { if (m.k <= (A.lk || 0) && m.k !== 1) return; A.lk = m.k; if (m.cik) stop(); A.lobby = clampLobby(m.l); drawHome(); }
      if (m.t === 'basla' && m.e > A.epoch) { A.lobby = clampLobby(m.l); begin(m.e, m.s, false); }
    }
  }
  function clampLobby(l) { const g = game(l.g); return { g: g ? g.id : null, stage: g ? Math.max(0, Math.min(g.stages.length - 1, l.stage | 0)) : 0, swap: l.swap ? 1 : 0 }; }
  let lk = 0;
  function sendLobby(cik) { if (A.room && host()) A.room.send({ t: 'lobi', l: A.lobby, cik, k: ++lk }); }
  function setLobby(l) { A.lobby = clampLobby({ ...A.lobby, ...l }); sendLobby(); drawHome(); }
  function want(l) { au.play('click'); if (online() && !host()) A.room.send({ t: 'ister', lobby: { ...A.lobby, ...l } }); else setLobby(l); }

  function drawRoom() {
    const b = $('#room'), me = esc(A.names[0]) || 'Sen', you = esc(A.names[1]) || 'Partnerin'; let h;
    if (!A.room) h = `<div class="row"><button class="btn" id="mk">Oda kur</button><span>ya da</span><input class="code" id="code" maxlength="5" placeholder="KOD" aria-label="Oda kodu" autocomplete="off"><button class="btn alt" id="jn">Katıl</button></div><p>${A.err || 'Biriniz oda kurar, öteki beş harflik kodu yazar.'}</p>`;
    else if (online()) h = `<div class="row" style="gap:24px"><span class="seat a on"><i></i><span data-ben>${me}</span></span><span class="seat b on"><i></i>${you}</span><button class="link" id="lv">odadan çık</button></div><p>Bağlısınız. Seçtiğiniz oyunu ikiniz de görürsünüz.</p>`;
    else if (A.room.host) h = A.status === 'kuruluyor' ? '<p>Oda kuruluyor…</p>' : `<div class="row" style="justify-content:space-between"><span class="bigcode">${A.code}</span><button class="btn" id="cp">Davet linkini kopyala</button></div><p>${A.status === 'koptu' ? 'Bağlantı koptu, bekleniyor.' : 'Bu kodu ona gönder. Gelince burada göreceksin.'} <button class="link" id="lv">vazgeç</button></p>`;
    else h = `<p style="margin:0">${{ zor: 'Bağlantı kurulamadı, yeniden deneniyor. Uzun sürerse ikiniz de sayfayı yenileyin ya da telefondan internet paylaşın.', koptu: 'Bağlantı koptu, yeniden bağlanılıyor…', hata: 'Bağlantı servisi yanıt vermedi, yeniden deneniyor…' }[A.status] || `${esc(A.room.code)} odasına bağlanılıyor…`} <button class="link" id="lv">vazgeç</button></p>`;
    const yazi = b.querySelector('#code'), eski = yazi ? yazi.value : '', odak = yazi && document.activeElement === yazi; b.innerHTML = h; { const c = b.querySelector('#code'); if (c && eski) c.value = eski; if (c && odak) c.focus(); }
    const on = (id, f) => { const e = b.querySelector(id); if (e) e.onclick = () => { au.unlock(); au.play('click'); f(); }; };
    on('#mk', () => openRoom()); on('#lv', leaveRoom); const go = () => { const c = cleanCode(b.querySelector('#code').value); if (c.length === 5) openRoom(c); else toast('Kod beş karakter olmalı'); };
    on('#jn', go); const ci = b.querySelector('#code'); if (ci) ci.onkeydown = (e) => { if (e.key === 'Enter') go(); };
    on('#cp', async () => { const framed = window.top !== window, t = framed ? A.code : `${location.origin === 'null' || location.protocol === 'file:' ? '' : location.origin + location.pathname}#${A.code}`; try { await navigator.clipboard.writeText(t.length > 6 ? t : A.code); toast(t.length > 6 ? 'Link kopyalandı' : 'Kod kopyalandı'); } catch (e) { toast('Kopyalanamadı, kodu elle gönder: ' + A.code); } });
  }

  // ---------- Raf ve oyun sayfası ----------
  const TUR = [['', 'Hepsi'], ['zeka', 'Zekâ'], ['hareket', 'Birlikte hareket'], ['duello', 'Karşılıklı'], ['gerilim', 'Gerilim'], ['sakin', 'Sakin']]; // raf süzgeci
  function drawShelf() {
    const s = $('#shelf'), z = $('#suz'); s.innerHTML = z.innerHTML = '';
    const ciz = (c) => { const g = GAMES[c.dataset.k]; if (c.cizildi) return; c.cizildi = 1; try { g.poster(c); } catch (e) { console.error(e); } };
    const goz = 'IntersectionObserver' in window ? new IntersectionObserver((l) => l.forEach((x) => { if (x.isIntersecting) { goz.unobserve(x.target); ciz(x.target); } }), { rootMargin: '500px' }) : null; // kapaklar yaklaşınca çizilir
    GAMES.forEach((g, k) => {
      const t = el(`<button class="tile"><canvas data-k="${k}"></canvas><div><b>${g.name}</b><span>${g.line}</span></div></button>`), c = t.querySelector('canvas'); s.append(t); goz ? goz.observe(c) : ciz(c);
      t.onclick = () => { au.unlock(); want({ g: g.id, stage: next(g), swap: 0 }); };
    });
    const sec = (v) => { s.classList.toggle('dar', !!v); [...s.children].forEach((t, k) => { t.hidden = !!v && GAMES[k].tur !== v; }); [...z.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === v)); };
    for (const [v, ad] of TUR) { const n = v ? GAMES.filter((g) => g.tur === v).length : GAMES.length; if (!n) continue; const b = el(`<button data-v="${v}">${ad} <small>${n}</small></button>`); b.onclick = () => { au.unlock(); au.play('click'); sec(v); }; z.append(b); }
    sec('');
  }
  const next = (g) => { const d = done[g.id] || {}; const i = g.stages.findIndex((_, k) => !d[k]); return i < 0 ? 0 : i; };
  function drawHome() {
    const g = game(A.lobby.g), D = $('#detail'); $('#shelf').hidden = $('#suz').hidden = !!g; D.hidden = !g; if (!g || A.play) return;
    const d = done[g.id] || {}, l = A.lobby, on = online(), mine = on ? (host() ? 0 : 1) ^ l.swap : 0, me = esc(A.names[0]) || 'sen', you = esc(A.names[1]) || 'partnerin';
    D.innerHTML = `<button class="back">← Bütün oyunlar</button><h2>${g.name}</h2><div class="cols"><div><p class="lead">${g.desc}</p><div class="stages">${g.stages.map((n, i) => `<button data-i="${i}" aria-pressed="${i === l.stage}"><span>${i + 1}. ${n}</span><small>${d[i] ? g.badge(d[i]) : ''}</small></button>`).join('')}</div></div>
      <div class="side">${g.roles ? `<div class="roles">${g.roles.map((r, i) => `<button data-r="${i}" aria-pressed="${on ? i === mine : false}" ${on ? '' : 'disabled'}>${r[0]}<small${on && i === mine ? ' data-ben' : ''}>${on ? (i === mine ? me : you) : r[1]}</small></button>`).join('')}</div>` : ''}
      ${on ? '<button class="btn" id="go">Başla</button>' : `${g.local ? '<button class="btn" id="lc">Aynı klavyede oyna</button>' : ''}${g.solo ? `<button class="btn" id="so">${g.solo}</button>` : ''}<p style="font-size:15px;color:#5d5a4b">Uzaktan oynamak için yukarıdan oda kurun.</p>`}
      <dl>${(on || !g.localKeys ? g.keys : g.localKeys).map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></div></div>`;
    D.querySelector('.back').onclick = () => want({ g: null });
    D.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => want({ stage: +b.dataset.i }); b.ondblclick = () => { if (on || g.local) { A.yalniz = 0; start(); } }; });
    D.querySelectorAll('[data-r]').forEach((b) => { b.onclick = () => { if (+b.dataset.r !== mine) want({ swap: 1 - l.swap }); }; });
    const f = (q, fn) => { const e = D.querySelector(q); if (e) e.onclick = () => { au.unlock(); fn(); }; }; f('#go', start); f('#lc', () => { A.yalniz = 0; start(); }); f('#so', () => { A.yalniz = 1; start(); });
  }
  function start(stage) { stage = typeof stage === 'number' ? stage : A.lobby.stage; if (online() && !host()) A.room.send({ t: 'ister', basla: 1, stage, oyunda: !!A.play }); else launch(stage); }

  // ---------- Oyun ----------
  function launch(stage) {
    if (A.room && !online() && A.play && !A.play.local) { toast('Partnerin bağlı değil, dönünce sürer'); return; }
    A.lobby = clampLobby({ ...A.lobby, stage }); const e = ++A.epoch;
    if (online()) A.room.send({ t: 'basla', e, l: A.lobby }); begin(e, null, !online());
  }
  function resume() { // kopma ya da eşitsizlik sonrası aynı yerden sürdür
    const p = A.play, s = p.sess.clone(p.rb ? p.rb.confirmed : p.cur), e = ++A.epoch; A.room.send({ t: 'basla', e, l: A.lobby, s }); begin(e, s, false);
  }
  async function begin(e, state, local) {
    A.epoch = e; const g = game(A.lobby.g), i = A.lobby.stage, same = A.play && A.play.g === g && A.play.i === i && !A.play.local === !local && state; if (!g) return;
    if (g.load && !g.ready) { netMsg('Oyun yükleniyor…'); $('#stage').hidden = false; try { await g.load(); g.ready = 1; } catch (x) { netMsg(''); stop(); toast('Oyun dosyaları yüklenemedi, interneti kontrol et'); return; } netMsg(''); if (A.epoch !== e || A.iptal === e) return; }
    const sess = same ? A.play.sess : g.begin(i, local, A.yalniz), s0 = state || sess.init(), role = local ? -1 : (host() ? 0 : 1) ^ A.lobby.swap;
    const rb = local ? null : new Rollback({ sim: sess, state: s0, me: role, epoch: e, delay: 2, send: (m) => A.room && A.room.send(m) });
    if (same) { Object.assign(A.play, { rb, role, cur: s0, prev: s0, seen: s0, over: null, stall: 0 }); hideCard(); return; }
    if (A.play) { A.play.view.destroy(); au.quiet(); }
    $('#home').hidden = true; $('#stage').hidden = false; $('#view').innerHTML = ''; $('#hud').innerHTML = ''; hideCard(); $('#emoteBar').hidden = local;
    const names = local ? (g.solo && !g.local ? [A.names[0], ''] : ['', '']) : role ? [A.names[1], A.names[0]] : [A.names[0], A.names[1]];
    A.play = { g, i, sess, rb, role, local, cur: s0, prev: s0, seen: s0, acc: 0, last: performance.now(), names: names.map(esc), t: 0, over: null, stall: 0 };
    A.play.view = g.view($('#view'), $('#hud'), sess, i, au, { role: local ? 0 : role, local }); duzen.basla(g.id, A.play.view.kalite ? 0.6 : 0.8 / Math.min(2, devicePixelRatio || 1), performance.now()); resize(); au.music(g.music(i));
    if (document.activeElement) document.activeElement.blur();
  }
  function stop() { A.iptal = A.epoch; if (A.play) { A.play.view.destroy(); A.play = null; } au.quiet(); au.music(null); hideCard(); netMsg(''); $('#stage').hidden = true; $('#home').hidden = false; $('#view').innerHTML = ''; drawRoom(); drawHome(); }
  function quit() { if (online()) { if (host()) { stop(); sendLobby(true); } else A.room.send({ t: 'ister', cik: 1 }); } else stop(); }
  function resize() { const p = A.play, d = Math.min(2, devicePixelRatio || 1); if (!p) return; if (p.view.kalite) p.view.kalite(duzen.q); p.view.resize(innerWidth, innerHeight, p.view.kalite ? d : d * duzen.q); } // kalite: 3B sahne küçülür, yazılar keskin kalır
  addEventListener('resize', resize);
  const netMsg = (t) => { const n = $('#net'); if (n.textContent !== t) n.textContent = t; n.hidden = !t; };

  // Girdi
  const down = new Set(), yeni = new Set(), birak = new Set(); // iki oyun adımı arasında basılıp bırakılan tuş da bir adım basılı sayılır
  const MAP = { ArrowLeft: 1, KeyA: 1, ArrowRight: 2, KeyD: 2, ArrowUp: 4, KeyW: 4, ArrowDown: 8, KeyS: 8 };
  const YOK = new Set();
  function girdi(p) { const kes = document.hidden || !$('#card').hidden; return p.view.input ? p.view.input(kes ? YOK : down) : kes ? 0 : bits(); }
  function bits(side) { // side: undefined hepsi, 0 WASD, 1 oklar
    let b = 0; for (const k of down) { const v = MAP[k]; if (v && (side === undefined || (side === 1) === k.startsWith('Arrow'))) b |= v; }
    if (side === undefined) { const g = A.play.g, x = g.extra || { Space: 4, KeyE: 8, Enter: 8 }; for (const k in x) if (down.has(k)) b |= x[k]; } return b;
  }
  addEventListener('keydown', (e) => {
    if (!A.play || e.target.tagName === 'INPUT') return; au.unlock();
    if (e.code in MAP || e.code === 'Space') e.preventDefault(); if (e.repeat) return;
    if (e.code === 'Escape') { $('#card').hidden ? pause() : A.play.over || hideCard(); return; }
    if (e.code === 'KeyR' && (A.play.g.restart === true || A.play.local) && !e.ctrlKey && !e.metaKey) { if (A.play.g.rSor && !A.play.over && $('#card').hidden) pause(); else start(A.play.i); return; }
    if (/^Digit[1-4]$/.test(e.code)) { emote(+e.code[5] - 1); return; }
    if (e.code === 'Enter' && !$('#card').hidden) return; down.add(e.code); yeni.add(e.code); birak.delete(e.code);
  });
  addEventListener('keyup', (e) => { if (yeni.has(e.code)) birak.add(e.code); else down.delete(e.code); }); addEventListener('blur', () => { down.clear(); yeni.clear(); birak.clear(); });
  addEventListener('pointerdown', () => au.unlock());
  function emote(n) { const p = A.play; if (!p || p.local || performance.now() - (emote.t || 0) < 400) return; emote.t = performance.now(); p.view.emote(p.role, n); A.room.send({ t: 'tepki', n }); }
  for (let n = 0; n < 4; n++) { const b = el(`<button aria-label="Tepki ${n + 1}"><canvas width="88" height="88"></canvas></button>`), c = b.firstChild.getContext('2d'); c.translate(44, 38); drawEmote(c, n, 32); b.onclick = () => { emote(n); b.blur(); }; $('#emoteBar').append(b); }

  // Döngü: 60 Hz sabit adım, ekran tazelemesinden bağımsız
  const STEP = 1000 / 60, duzen = new Kare();
  function advance(now) {
    const p = A.play; if (!p) return; p.acc += Math.min(p.rb ? 500 : 100, now - p.last); p.last = now;
    let n = 0; const paused = p.local && !$('#card').hidden && !p.over; if (paused) { p.acc = 0; return; }
    while (p.acc >= STEP && n++ < 30) { p.acc -= STEP; if (tick(p) === false) continue; /* kare kabul edilmedi: kısa basış sonraki kareye kalsın */ yeni.clear(); if (birak.size) { for (const k of birak) down.delete(k); birak.clear(); } }
  }
  function tick(p) { let kabul = true;
    if (p.rb) {
      const rb = p.rb, f = rb.frame, ok = rb.tick(girdi(p)), at = rb.states.get(f); kabul = ok;
      if (ok && p.view.alindi) p.view.alindi();
      if (rb.before && at) p.view.correct(rb.before, at, 1 - p.role); p.prev = at || rb.state; p.cur = rb.state; p.stall = rb.stalled ? p.stall + 1 : ok ? 0 : p.stall;
      if (rb.desync && online() && host()) { console.warn('eşitsizlik giderildi'); resume(); return; }
    } else { const s = p.sess.clone(p.cur); p.sess.step(s, p.g.local && !(p.g.solo && A.yalniz) ? (p.view.iki ? p.view.iki($('#card').hidden ? down : YOK) : [bits(0), bits(1)]) : [girdi(p), 0]); p.prev = p.cur; p.cur = s; if (p.view.alindi) p.view.alindi(); }
    p.view.events(p.seen, p.cur); p.seen = p.cur;
    const o = !p.over && p.sess.over(p.rb ? p.rb.confirmed : p.cur, p.role);
    if (o) { p.over = o; const d = done[p.g.id] || (done[p.g.id] = {}); if (o.save !== false) { d[p.i] = p.g.better(d[p.i], o); store.set('ilerleme', done); } setTimeout(() => { if (A.play === p && p.over === o) winCard(p, o); }, p.g.sonBekle || 1300); }
    return kabul;
  }
  function render(now) { // çizim aralığını ve gerekirse çözünürlüğü core/kare.js seçer; oyun saati ekranın zaman damgasıyla yürür
    requestAnimationFrame(render); const p = A.play; if (!p) { duzen.bos(now); return; } advance(Math.max(now, p.last)); if (A.play !== p) return;
    const k = duzen.tik(now); if (!k) return; if (k.olcek) resize(); const dt = Math.min(0.05, k.dt / 1000);
    p.t += dt; p.view.frame(p.prev, p.cur, p.stall ? 1 : Math.min(1, p.acc / STEP), dt, { names: p.names, tag: Math.max(0, 6 - p.t), role: p.role, local: p.local, ping: A.room ? A.room.ping : 0 });
    if (!p.local && online()) netMsg(p.stall > 50 ? `${p.names[1 - p.role] || 'Partnerin'} bekleniyor` : '');
  }
  requestAnimationFrame(render);
  // Çizim durduğunda da (arka sekme, üstü örtülü pencere) oyun saati işler; karşı taraf beklemez
  const beat = () => { const p = A.play; if (p && performance.now() - p.last > 45) advance(performance.now()); };
  try { const w = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),16)'], { type: 'text/javascript' }))); w.onmessage = beat; } catch (e) { setInterval(beat, 100); }

  // ---------- Kartlar ----------
  function card(h) { if (document.pointerLockElement) document.exitPointerLock(); const c = $('#card'); c.innerHTML = `<div class="box">${h}</div>`; c.hidden = false; down.clear(); const b = c.querySelector('.btn'); if (b) b.focus(); return c; }
  function hideCard() { $('#card').hidden = true; $('#card').innerHTML = ''; }
  const click = (c, q, f) => { const e = c.querySelector(q); if (e) e.onclick = () => { au.unlock(); au.play('click'); f(); }; };
  function pause() { const p = A.play, not = p.g.bilgi ? p.g.bilgi(p.i, p.role) : [], c = card(`<h3>${p.g.stages[p.i]}</h3>${not.length ? `<div class="bilgi">${not.map((x) => `<p>${String(x).replace(/[<>&]/g, '')}</p>`).join('')}</div>` : ''}${p.local ? '' : '<p>Oyun arkada sürüyor.</p>'}<button class="btn" id="c1">Devam et</button>${p.g.restart || p.local ? '<button class="btn alt" id="c2">Baştan al</button>' : ''}<button class="btn alt" id="c3">Oyundan çık</button>`); click(c, '#c1', hideCard); click(c, '#c2', () => start(p.i)); click(c, '#c3', quit); }
  function winCard(p, o) {
    const k = p.sess.card(o, p.role, p.names), last = p.i === p.g.stages.length - 1;
    const c = card(`<h3>${k.title}</h3>${k.html}${last || o.kal ? '' : `<button class="btn" id="c1">Sonraki: ${p.g.stages[p.i + 1]}</button>`}<button class="btn ${o.kal ? '' : 'alt'}" id="c2">Bir daha</button><button class="btn alt" id="c3">Listeye dön</button>`);
    click(c, '#c1', () => start(p.i + 1)); click(c, '#c2', () => start(p.i)); click(c, '#c3', quit);
  }
  $('#menuBtn').onclick = (e) => { e.target.blur(); if (A.play) $('#card').hidden ? pause() : A.play.over || hideCard(); };
  const vf = $('#vfx'), vm = $('#vmu'); vf.value = au.vol.fx; vm.value = au.vol.music; vf.oninput = vm.oninput = () => { au.unlock(); au.setVol(+vf.value, +vm.value); }; vf.onchange = () => au.play('star');
  const nm = $('#name'); nm.value = A.names[0]; nm.oninput = () => { A.names[0] = esc(nm.value); store.set('ad', A.names[0]); document.querySelectorAll('[data-ben]').forEach((e) => { e.textContent = A.names[0] || 'Sen'; }); }; nm.onchange = () => { if (online()) A.room.send({ t: 'selam', n: A.names[0] }); }; // düğmeler yeniden çizilmez: ilk tıklama kaybolmasın
  addEventListener('pagehide', () => { if (A.room) A.room.close(); });

  drawShelf(); drawRoom(); drawHome();
  const fromLink = () => { const h = cleanCode(location.hash.slice(1)); if (h.length !== 5) return; history.replaceState(null, '', location.pathname + location.search); if (A.room && A.room.code === h) return; if (A.play) stop(); openRoom(h); };
  addEventListener('hashchange', fromLink); fromLink();
  if (!A.room) { const b = ses.get(); if (b && b.c) openRoom(b.c, b); }
})();
