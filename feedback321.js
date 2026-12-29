// feedback321.js – 3.21: palaute Mikolle (bugit, parannusehdotukset, lisäysideat).
// Lähetetään Google Apps Script -verkkosovellukseen (src/feedback_config.js: url + token).
// Jos osoitetta ei ole tai lähetys ei onnistu, raportti jää jonoon (localStorage 'hyyte-palaute321')
// ja lähetetään myöhemmin (käynnistyksessä, kun netti palaa, tai seuraavan palautteen yhteydessä).
(function () {
  const H = window.HYYTE;
  if (!H) return;
  const QKEY = 'hyyte-palaute321', LASTKEY = 'hyyte-palaute321-last', SENTKEY = 'hyyte-palaute321-sent';
  const HOLD_MS = 20000, MAXTEXT = 500, MAXNAME = 20, MAXQ = 20;
  const TYPES = [
    { id: 'bugi', label: '🐞 Bugi' },
    { id: 'parannus', label: '💡 Parannusehdotus' },
    { id: 'lisays', label: '✨ Lisäysidea' },
  ];
  const CHIPS = {
    bugi: ['jäin jumiin', 'kamera', 'ohjaimet', 'ruutu harmaa/musta', 'peli kaatui', 'muu'],
    parannus: ['ohjaus', 'kamera', 'grafiikka', 'vaikeustaso', 'äänet', 'muu'],
    lisays: ['uusi ase', 'uusi paikka', 'uusi eläin', 'uusi peli', 'muu'],
  };
  const TYPE_NAME = { bugi: '🐞 Bugi', parannus: '💡 Parannusehdotus', lisays: '✨ Lisäysidea' };

  // ---------- virhepuskuri (viimeiset ~20) ----------
  const errs = [];
  const pushErr = (kind, msg) => {
    try {
      const s = String(msg == null ? '' : (msg && msg.stack) || (msg && msg.message) || msg).slice(0, 300);
      errs.push(new Date().toISOString().slice(11, 19) + ' ' + kind + ': ' + s);
      if (errs.length > 20) errs.shift();
    } catch (e) {}
  };
  window.addEventListener('error', (e) => pushErr('error', (e && (e.message || e.error)) + (e && e.filename ? ' @' + String(e.filename).split('/').pop() + ':' + e.lineno : '')));
  window.addEventListener('unhandledrejection', (e) => pushErr('promise', e && e.reason));
  try {
    const _ce = console.error;
    console.error = function () { const a = Array.prototype.slice.call(arguments); pushErr('console', a.map(x => (x && x.message) || x).join(' ')); return _ce.apply(console, a); };
  } catch (e) {}

  // ---------- kuvakaappaus: kopioidaan heti renderöinnin jälkeen (preserveDrawingBuffer = false) ----------
  let frameCopy = null;
  function grabFrame() {
    const c = document.getElementById('view');
    if (!c || !c.width) return null;
    try {
      const w = Math.min(960, c.width), h = Math.max(1, Math.round(c.height * w / c.width));
      const o = document.createElement('canvas'); o.width = w; o.height = h;
      o.getContext('2d').drawImage(c, 0, 0, w, h);
      return o;
    } catch (e) { return null; }
  }
  function afterRender(self) {
    try {
      const c = document.getElementById('view');
      if (c && self.domElement === c) {
        // kopio heti viimeisen renderöinnin jälkeen (samassa tehtävässä), ennen kuin selain tyhjentää puskurin
        const cp = grabFrame();
        if (cp && !isBlank(cp)) frameCopy = cp;
      }
    } catch (e) {}
  }
  // three r186: render on ilmentymän oma metodi → kääritään pelin renderer
  function hookInstance() {
    const rd = H.game && H.game.renderer;
    if (!rd || typeof rd.render !== 'function' || rd.render.__fb321) return;
    const orig = rd.render;
    const wrapped = function () { const r = orig.apply(this, arguments); afterRender(this); return r; };
    wrapped.__fb321 = true;
    rd.render = wrapped;
    rd.__fb321 = true;
  }
  function hookRenderer() {
    hookInstance();
    const T = window.THREE_R186 || H.THREE;
    if (!T || !T.WebGLRenderer) return false;
    const P = T.WebGLRenderer.prototype;
    if (P.__fb321) return true;
    const orig = P.render;
    P.render = function () {
      const r = orig.apply(this, arguments);
      afterRender(this);
      return r;
    };
    P.__fb321 = true;
    return true;
  }
  hookRenderer(); setInterval(hookRenderer, 500);

  function isBlank(cv) {
    try {
      const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
      const first = d[0] + d[1] + d[2];
      for (let k = 0; k < d.length; k += 4 * 97) { if (Math.abs(d[k] + d[k + 1] + d[k + 2] - first) > 12) return false; }
      return true;
    } catch (e) { return false; }
  }
  function encode(cv) {
    if (!cv) return null;
    let u = null;
    for (const q of [0.72, 0.6, 0.5, 0.4, 0.3]) {
      u = cv.toDataURL('image/jpeg', q);
      if (u.length * 0.75 < 240 * 1024) return u;
    }
    return cv.toDataURL('image/jpeg', 0.25);
  }
  /** Ottaa kuvakaappauksen seuraavan ruudun jälkeen, tai viimeisimmästä kopiosta. */
  function capture() {
    return new Promise((resolve) => {
      const c = document.getElementById('view');
      if (!c || !c.isConnected || !c.getClientRects().length) return resolve(null);
      let done = false;
      const finish = () => {
        if (done) return; done = true;
        let cv = grabFrame();
        if ((!cv || isBlank(cv)) && frameCopy) cv = frameCopy;
        try { resolve(encode(cv)); } catch (e) { resolve(null); }
      };
      requestAnimationFrame(() => setTimeout(finish, 0));
      setTimeout(finish, 400);
    });
  }

  // ---------- sijainti ----------
  const r1 = (v) => (typeof v === 'number' && isFinite(v) ? Math.round(v * 10) / 10 : null);
  function bodyName(id) { try { const B = H.bodies && H.bodies.list && H.bodies.list[id]; return B ? ((B.emoji || '🪐') + ' ' + B.name) : id; } catch (e) { return id; } }
  function placeOf(p) {
    const parts = [];
    try {
      const bid = p._bodyId || (p.moon ? 'moon' : null);
      parts.push(bid ? bodyName(bid) : 'Maa');
      if (p._megacave) parts.push('Megaluola' + (typeof p._megacave === 'object' && p._megacave.level != null ? ' taso ' + p._megacave.level : ''));
      else if (p._cave) parts.push('luola');
      if (p.car != null) parts.push('ajoneuvossa');
      if (p.rocket) parts.push('raketissa');
    } catch (e) {}
    return parts.join(', ');
  }
  function snapshot() {
    const out = { running: !!(H.players && H.players.length), players: [] };
    try {
      out.challenge = !!H.challenge;
      out.mode = out.running ? (H.challenge ? 'Pistetaisto' : 'Kyläseikkailu') : 'alkuvalikko';
      (H.players || []).forEach((p, i) => {
        const q = H.posOf ? H.posOf(p) : p.pos;
        out.players.push({ p: i + 1, place: placeOf(p), x: q ? r1(q.x) : null, y: q ? r1(q.y) : null, z: q ? r1(q.z) : null });
      });
      out.playerCount = (H.players || []).length;
    } catch (e) {}
    return out;
  }
  let lastLoc = null;
  // save.js voi pakata hyyte-*-avaimet tallennuskuoreen sivun sulkeutuessa tai päivittyessä.
  function readSaved(key) {
    try {
      const v = JSON.parse(localStorage.getItem(key) || 'null');
      return v && typeof v === 'object' && !Array.isArray(v) && v._hyyte === 1 && 'data' in v ? v.data : v;
    } catch (e) { return null; }
  }
  try { lastLoc = readSaved(LASTKEY); } catch (e) {}
  setInterval(() => {
    try {
      if (H.players && H.players.length) {
        lastLoc = snapshot(); lastLoc.at = new Date().toISOString();
        localStorage.setItem(LASTKEY, JSON.stringify(lastLoc));
      }
    } catch (e) {}
  }, 2000);

  function deviceInfo() {
    const d = {};
    try {
      d.ua = navigator.userAgent;
      d.screen = screen.width + 'x' + screen.height;
      d.window = innerWidth + 'x' + innerHeight;
      d.dpr = devicePixelRatio || 1;
      d.touch = !!H.touchMode?.();
      d.maxTouch = navigator.maxTouchPoints || 0;
      d.pads = (window.HYYTE_PAD && HYYTE_PAD.list ? HYYTE_PAD.list() : []).filter(Boolean);
      d.online = navigator.onLine !== false;
      d.protocol = location.protocol;
      d.lang = navigator.language;
    } catch (e) {}
    return d;
  }
  function playerNames() { try { return (H.stats && H.stats.names && H.stats.names()) || []; } catch (e) { return []; } }

  // ---------- jono ----------
  const readQ = () => { try { const q = readSaved(QKEY); return Array.isArray(q) ? q : []; } catch (e) { return []; } };
  const writeQ = (q) => { try { localStorage.setItem(QKEY, JSON.stringify(q.slice(-MAXQ))); } catch (e) { try { localStorage.setItem(QKEY, JSON.stringify(q.slice(-3).map(r => Object.assign({}, r, { screenshot: null })))); } catch (_) {} } };
  const cfg = () => window.HYYTE_FEEDBACK || {};
  const endpoint = () => String(cfg().url || '').trim();

  async function post(rep) {
    const url = endpoint();
    if (!url || navigator.onLine === false) return false;
    try {
      const ctl = typeof AbortController === 'function' ? new AbortController() : null;
      const to = ctl ? setTimeout(() => ctl.abort(), 15000) : null;
      await fetch(url, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(rep), signal: ctl ? ctl.signal : undefined });
      if (to) clearTimeout(to);
      return true;
    } catch (e) { return false; }
  }
  let flushing = null;
  function flush() {
    if (flushing) return flushing;
    flushing = (async () => {
      let sent = 0;
      let q = readQ();
      if (!q.length || !endpoint()) return { sent: 0, left: q.length };
      while (q.length) {
        const ok = await post(q[0]);
        if (!ok) break;
        const id = q[0].sentAt;
        q = readQ().filter((r, k) => !(k === 0 && r.sentAt === id));
        writeQ(q); sent++;
      }
      return { sent, left: readQ().length };
    })().finally(() => { flushing = null; });
    return flushing;
  }
  window.addEventListener('online', () => { flush(); });
  setTimeout(() => { flush(); }, 4000);
  setInterval(() => { if (readQ().length) flush(); }, 120000);

  // ---------- lomake ----------
  let ui = null;
  function css() {
    if (document.getElementById('hyyte-fb-css')) return;
    const s = document.createElement('style'); s.id = 'hyyte-fb-css';
    s.textContent = [
      '#hyyte-fb-lobby{display:block;width:min(720px,100%);margin:4px auto 8px;padding:10px 14px;border-radius:16px;border:2px solid #f6c445;background:#23415a;color:#fff6e8;font:800 16px system-ui,sans-serif;cursor:pointer}',
      '#hyyte-fb-lobby:hover,#hyyte-fb-lobby:focus-visible{background:#2d5575}',
      '.mc-feedback{display:block;width:100%;margin:0 0 10px;padding:11px 10px;border-radius:14px;border:3px solid #f6c445;background:#23415a;color:#fff6e8;font:800 16px system-ui,sans-serif;cursor:pointer}',
      '.fb-wrap{position:fixed;inset:0;z-index:10050;display:flex;align-items:center;justify-content:center;background:rgba(8,18,28,.72);padding:8px;box-sizing:border-box}',
      '.fb-card{background:#102430;border:3px solid #f6c445;border-radius:20px;padding:14px 16px;max-width:620px;width:100%;color:#fff6e8;max-height:96vh;overflow:auto;box-sizing:border-box;font:600 15px system-ui,sans-serif}',
      '.fb-card h2{margin:0 0 8px;text-align:center;font-size:22px;color:#f6c445}',
      '.fb-lab{display:block;margin:8px 0 4px;font-weight:800;font-size:14px;opacity:.9}',
      '.fb-types{display:flex;gap:8px;flex-wrap:wrap}',
      '.fb-types button,.fb-chips button{flex:1 1 auto;min-height:44px;border-radius:14px;border:2px solid #3aa0ff;background:#1b3a4a;color:#fff;font:800 15px system-ui,sans-serif;padding:8px 10px;cursor:pointer}',
      '.fb-chips{display:flex;gap:6px;flex-wrap:wrap}',
      '.fb-chips button{flex:0 1 auto;min-height:40px;font-size:14px;border-radius:20px}',
      '.fb-types button.on,.fb-chips button.on{background:#f6c445;color:#102430;border-color:#fff6e8}',
      '.fb-card input[type=text],.fb-card textarea{width:100%;box-sizing:border-box;border-radius:12px;border:2px solid #3aa0ff;background:#0b1c28;color:#fff;font:600 16px system-ui,sans-serif;padding:8px 10px}',
      '.fb-card textarea{min-height:64px;resize:vertical}',
      '.fb-shotrow{display:flex;align-items:center;gap:10px;margin-top:8px}',
      '.fb-shotrow button{min-height:42px;border-radius:12px;border:2px solid #3aa0ff;background:#1b3a4a;color:#fff;font:800 14px system-ui,sans-serif;padding:6px 10px;cursor:pointer}',
      '.fb-shotrow img{max-height:64px;border-radius:8px;border:2px solid #fff6e8}',
      '.fb-actions{display:flex;gap:8px;margin-top:12px}',
      '.fb-actions button{flex:1;min-height:50px;border-radius:14px;border:3px solid #fff6e8;font:900 17px system-ui,sans-serif;cursor:pointer;color:#102430}',
      '.fb-send{background:#40c057}.fb-cancel{background:#c9d6df}',
      '.fb-msg{margin-top:8px;text-align:center;font-weight:800;min-height:20px;color:#ffd166}',
      '.fb-hint{margin-top:6px;text-align:center;font-size:12px;opacity:.75}',
      '.fb-thanks{text-align:center;font-size:22px;font-weight:900;padding:24px 8px}',
      '.fb-focus{outline:4px solid #ff5a36!important;outline-offset:2px;box-shadow:0 0 14px #ff5a36}',
      '.fb-mc-focus{outline:4px solid #f6c445!important;outline-offset:2px}',
    ].join('\n');
    document.head.appendChild(s);
  }

  function focusables() {
    if (!ui) return [];
    return [...ui.wrap.querySelectorAll('button, input, textarea')].filter(e => !e.disabled && e.getClientRects().length);
  }
  function setIdx(n) {
    if (!ui) return;
    const L = focusables(); if (!L.length) return;
    ui.idx = (n + L.length) % L.length;
    L.forEach((e, i) => e.classList.toggle('fb-focus', i === ui.idx));
    const cur = L[ui.idx];
    if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest' });
  }
  function renderChips() {
    const box = ui.wrap.querySelector('.fb-chips');
    box.innerHTML = '';
    (CHIPS[ui.type] || []).forEach((c) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = c; b.dataset.chip = c;
      b.classList.toggle('on', ui.chips.has(c));
      b.addEventListener('click', () => { ui.chips.has(c) ? ui.chips.delete(c) : ui.chips.add(c); b.classList.toggle('on', ui.chips.has(c)); });
      box.appendChild(b);
    });
    ui.wrap.querySelectorAll('.fb-types button').forEach(b => b.classList.toggle('on', b.dataset.type === ui.type));
  }

  async function open(ctx) {
    ctx = ctx || {};
    css();
    if (ui) close('replace');
    try { if (H.menuPad && H.menuPad.open) H.menuPad.close(); } catch (e) {}
    const shotPromise = ctx.shotPromise || capture();
    let loc;
    if (H.players && H.players.length) loc = snapshot();
    else if (lastLoc) loc = Object.assign({}, lastLoc, { fromLast: true, mode: 'alkuvalikko (viimeisin peli: ' + (lastLoc.mode || '?') + ')' });
    else loc = { running: false, mode: 'alkuvalikko', players: [] };
    if (ctx.loc) loc = ctx.loc;
    window.__hyyteFeedbackOpen = true;
    const wrap = document.createElement('div');
    wrap.className = 'fb-wrap'; wrap.id = 'hyyte-fb';
    wrap.innerHTML = '<div class="fb-card" role="dialog" aria-label="Palaute Mikolle">'
      + '<h2>📮 Palaute Mikolle</h2>'
      + '<span class="fb-lab">Mikä tämä on?</span>'
      + '<div class="fb-types">' + TYPES.map(t => '<button type="button" data-type="' + t.id + '">' + t.label + '</button>').join('') + '</div>'
      + '<span class="fb-lab">Valitse yksi tai useampi:</span>'
      + '<div class="fb-chips"></div>'
      + '<label class="fb-lab" for="fb-text">Kerro omin sanoin (ei pakollinen):</label>'
      + '<textarea id="fb-text" maxlength="' + MAXTEXT + '" placeholder="Kirjoita tähän…"></textarea>'
      + '<label class="fb-lab" for="fb-name">Nimesi:</label>'
      + '<input type="text" id="fb-name" maxlength="' + MAXNAME + '" autocomplete="off" spellcheck="false">'
      + '<div class="fb-shotrow"><button type="button" class="fb-shot">📷 Liitä kuvakaappaus: kyllä</button><img class="fb-img" alt="kuvakaappaus" hidden></div>'
      + '<div class="fb-actions"><button type="button" class="fb-send">📮 Lähetä</button><button type="button" class="fb-cancel">Sulje</button></div>'
      + '<div class="fb-msg"></div>'
      + '<div class="fb-hint">🎮 ristiohjain/tatti: siirry · A/✕: valitse · B/○: sulje · näppäimistö: nuolet, Enter, Esc</div>'
      + '</div>';
    document.body.appendChild(wrap);
    const names = playerNames();
    const nm = ctx.name || names[ctx.player || 0] || names[0] || '';
    wrap.querySelector('#fb-name').value = String(nm).slice(0, MAXNAME);
    ui = { wrap, ctx, type: 'bugi', chips: new Set(), shot: null, shotOn: true, loc, idx: 0, prev: {}, rep: {}, source: ctx.source || 'lobby' };
    wrap.querySelectorAll('.fb-types button').forEach(b => b.addEventListener('click', () => { ui.type = b.dataset.type; ui.chips.clear(); renderChips(); }));
    renderChips();
    const shotBtn = wrap.querySelector('.fb-shot'), img = wrap.querySelector('.fb-img');
    const updShot = () => {
      if (!shotBtn.disabled) shotBtn.textContent = '📷 Liitä kuvakaappaus: ' + (ui.shotOn ? 'kyllä' : 'ei');
      if (ui.shot && ui.shotOn) { img.src = ui.shot; img.hidden = false; } else img.hidden = true;
    };
    shotBtn.addEventListener('click', () => { ui.shotOn = !ui.shotOn; updShot(); });
    shotPromise.then((s) => { if (!ui || ui.wrap !== wrap) return; ui.shot = s; if (!s) { ui.shotOn = false; shotBtn.disabled = true; shotBtn.textContent = '📷 Ei kuvakaappausta saatavilla'; } updShot(); }).catch(() => {});
    wrap.querySelector('.fb-cancel').addEventListener('click', () => close('cancel'));
    wrap.querySelector('.fb-send').addEventListener('click', () => send());
    ui.prev = padNow();
    setIdx(0);
    return true;
  }

  function close(reason) {
    if (!ui) return;
    const u = ui; ui = null;
    if (u.wrap.parentNode) u.wrap.remove();
    window.__hyyteFeedbackOpen = false;
    try { u.ctx && u.ctx.onClose && u.ctx.onClose(reason); } catch (e) {}
    try { const v = document.getElementById('view'); if (v) v.focus(); } catch (e) {}
  }

  function buildReport() {
    const w = ui.wrap;
    const text = String(w.querySelector('#fb-text').value || '').slice(0, MAXTEXT);
    const name = String(w.querySelector('#fb-name').value || '').slice(0, MAXNAME);
    return {
      token: String(cfg().token || ''),
      app: 'Hyytelösankarit',
      version: window.HYYTE_VERSION || H.version || '?',
      type: ui.type,
      typeName: TYPE_NAME[ui.type],
      chips: [...ui.chips],
      text, name,
      source: ui.source,
      sentAt: new Date().toISOString(),
      localTime: new Date().toLocaleString('fi-FI'),
      device: deviceInfo(),
      playerCount: ui.loc.playerCount || (ui.loc.players || []).length || 0,
      mode: ui.loc.mode,
      location: ui.loc,
      errors: errs.slice(),
      screenshot: ui.shotOn && ui.shot ? ui.shot : null,
    };
  }

  let lastResult = null;
  async function send() {
    if (!ui || ui.sending) return;
    const msg = ui.wrap.querySelector('.fb-msg');
    if (!ui.chips.size && !ui.wrap.querySelector('#fb-text').value.trim()) { msg.textContent = 'Valitse ainakin yksi kohta tai kirjoita viesti 🙂'; return; }
    let last = 0; try { last = Number(readSaved(SENTKEY) || 0); } catch (e) {}
    const wait = HOLD_MS - (Date.now() - last);
    if (wait > 0) { msg.textContent = 'Odota vielä ' + Math.ceil(wait / 1000) + ' s ennen seuraavaa viestiä 🙂'; return; }
    ui.sending = true;
    if (ui.shotOn && !ui.shot && !ui.wrap.querySelector('.fb-shot').disabled) await new Promise(r => setTimeout(r, 450));
    if (!ui) return;
    const rep = buildReport();
    try { localStorage.setItem(SENTKEY, String(Date.now())); } catch (e) {}
    const q = readQ(); q.push(rep); writeQ(q);
    const res = await flush();
    const stillQueued = readQ().some(r => r.sentAt === rep.sentAt);
    let text;
    if (!stillQueued) text = 'Kiitos! Palaute lähti Mikolle 📮';
    else if (!endpoint()) text = 'Kiitos! Tallennettu – lähetetään Mikolle, kun yhteys on otettu käyttöön 📮';
    else text = 'Kiitos! Tallennettu, lähetetään kun netti toimii 📮';
    lastResult = { queued: stillQueued, text, report: rep, flush: res };
    if (!ui) return;
    const card = ui.wrap.querySelector('.fb-card');
    card.innerHTML = '<div class="fb-thanks">' + text + '</div><div class="fb-actions"><button type="button" class="fb-cancel">Sulje</button></div>';
    card.querySelector('.fb-cancel').addEventListener('click', () => close('sent'));
    ui.thanks = true;
    setIdx(0);
    setTimeout(() => { if (ui && ui.thanks) close('sent'); }, 6000);
  }

  // ---------- ohjain + näppäimistö ----------
  function padNow() {
    const P = window.HYYTE_PAD; const o = { up: false, down: false, left: false, right: false, A: false, B: false };
    if (!P) return o;
    for (let k = 0; k < 4; k++) {
      let g = null; try { g = P.raw ? P.raw(k) : null; } catch (e) {}
      if (!g) continue;
      const nx = typeof g.navX === 'number' ? g.navX : g.turn;
      o.up = o.up || !!g.camIn || (typeof g.f === 'number' && g.f > 0.55);
      o.down = o.down || !!g.camOut || (typeof g.f === 'number' && g.f < -0.55);
      o.left = o.left || (typeof nx === 'number' && nx > 0.55);
      o.right = o.right || (typeof nx === 'number' && nx < -0.55);
      o.A = o.A || !!g.jump; o.B = o.B || !!g.drift;
    }
    return o;
  }
  const keys = {}, latch = {};
  const KMAP = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Enter: 'A', NumpadEnter: 'A', Escape: 'B', Space: 'A' };
  window.addEventListener('keydown', (e) => {
    if (!ui && !mcNav.active()) return;
    const t = e.target, typing = t && (t.tagName === 'TEXTAREA' || (t.tagName === 'INPUT' && t.type === 'text'));
    const k = KMAP[e.code];
    if (!k) return;
    if (typing && k !== 'B') {
      if (k === 'A' && t.tagName === 'INPUT') t.blur();
      else if (t.tagName === 'TEXTAREA' && k === 'A' && e.code === 'Enter') return; // rivinvaihto
      else if (k !== 'A') return;
      else return;
    }
    if (e.repeat && k.length === 1) return;
    keys[k] = true; latch[k] = true; // lyhyt napautus ei jää huomaamatta ruutujen välissä
    e.preventDefault(); e.stopPropagation();
  }, true);
  window.addEventListener('keyup', (e) => { if (KMAP[e.code]) keys[KMAP[e.code]] = false; }, true);

  function edge(store, cur, rep) {
    const tn = performance.now(), hit = {};
    for (const k of ['up', 'down', 'left', 'right', 'A', 'B']) {
      hit[k] = false;
      if (!cur[k]) { if (rep.k === k) rep.k = null; continue; }
      if (!store[k]) { hit[k] = true; if (k.length > 1) { rep.k = k; rep.t = tn + 380; } }
      else if (k.length > 1 && rep.k === k && tn >= rep.t) { hit[k] = true; rep.t = tn + 130; }
    }
    return hit;
  }

  function formTick() {
    if (!ui) return;
    const p = padNow();
    const cur = { up: p.up || !!keys.up || !!latch.up, down: p.down || !!keys.down || !!latch.down, left: p.left || !!keys.left || !!latch.left, right: p.right || !!keys.right || !!latch.right, A: p.A || !!keys.A || !!latch.A, B: p.B || !!keys.B || !!latch.B };
    for (const k in latch) latch[k] = false;
    const hit = edge(ui.prev, cur, ui.rep);
    ui.prev = cur;
    if (hit.B) {
      const a = document.activeElement;
      if (a && ui.wrap.contains(a) && (a.tagName === 'TEXTAREA' || a.tagName === 'INPUT')) { a.blur(); return; }
      return close('back');
    }
    const L = focusables(); if (!L.length) return;
    if (ui.idx >= L.length) ui.idx = L.length - 1;
    if (hit.down || hit.right) setIdx(ui.idx + 1);
    else if (hit.up || hit.left) setIdx(ui.idx - 1);
    if (hit.A) {
      const e2 = focusables()[ui.idx];
      if (!e2) return;
      if (e2.tagName === 'TEXTAREA' || e2.tagName === 'INPUT') { try { e2.focus(); } catch (x) {} }
      else e2.click();
    }
  }

  // ---------- pelin Valikko-ikkuna: kohdistus ohjaimella/näppäimillä ----------
  const mcNav = {
    box: null, idx: -1, prev: {}, rep: {},
    active() { const b = document.querySelector('.menu-confirm'); return !!(b && !b.hidden && !ui); },
    tick() {
      const b = document.querySelector('.menu-confirm');
      if (!b || b.hidden || ui) {
        if (this.box) this.box.querySelectorAll('.fb-mc-focus').forEach(e => e.classList.remove('fb-mc-focus'));
        this.box = null; this.idx = -1; this.prev = padNow(); return;
      }
      if (this.box !== b) { this.box = b; this.idx = -1; this.prev = padNow(); }
      const L = [...b.querySelectorAll('button')].filter(e => !e.hidden && !e.disabled && e.getClientRects().length);
      const p = padNow();
      const cur = { up: p.up || !!keys.up, down: p.down || !!keys.down, left: p.left || !!keys.left, right: p.right || !!keys.right, A: p.A || !!keys.A, B: false };
      const hit = edge(this.prev, cur, this.rep);
      this.prev = cur;
      if (!L.length) return;
      const moved = hit.down || hit.right || hit.up || hit.left;
      if (hit.down || hit.right) this.idx = (this.idx + 1) % L.length;
      else if (hit.up || hit.left) this.idx = this.idx < 0 ? L.length - 1 : (this.idx - 1 + L.length) % L.length;
      if (this.idx >= L.length) this.idx = L.length - 1;
      L.forEach((e, i) => e.classList.toggle('fb-mc-focus', i === this.idx));
      if (hit.A && this.idx >= 0 && !moved) L[this.idx].click();
    },
  };

  // estä pelihahmon liikkuminen kun lomake on auki
  if (typeof H.input === 'function') {
    const _input = H.input.bind(H);
    H.input = function (i) {
      const r = _input(i);
      if (ui) return Object.assign({}, r, { f: 0, turn: 0, jump: false, fire: false, interact: false, eat: false, swap: false, drift: false, run: false });
      return r;
    };
  }

  function loop() {
    try { formTick(); } catch (e) {}
    try { mcNav.tick(); } catch (e) {}
    try { lobbyButtons(); } catch (e) {}
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // ---------- alkuvalikon painike ----------
  function lobbyButtons() {
    const lobby = document.querySelector('main.lobby') || document.querySelector('.lobby');
    if (!lobby || document.getElementById('hyyte-fb-lobby')) return;
    css();
    const b = document.createElement('button');
    b.type = 'button'; b.id = 'hyyte-fb-lobby';
    b.textContent = '📮 Palaute & ideat';
    b.addEventListener('click', () => open({ source: 'lobby' }));
    const hint = document.getElementById('hyyte-ps4-hint');
    if (hint && hint.parentNode === lobby) hint.after(b);
    else { const t = lobby.querySelector('.modes') || lobby.querySelector('.setup19'); if (t) t.before(b); else lobby.prepend(b); }
  }
  setInterval(() => {
    const b = document.getElementById('hyyte-fb-lobby'), h = document.getElementById('hyyte-ps4-hint');
    if (b && h && h.parentNode === b.parentNode && h.nextElementSibling !== b) h.after(b);
  }, 700);

  // ---------- pelin Valikko-ikkunan painike ----------
  function hookMenuConfirm() {
    const mc = window.__menuConfirm;
    if (!mc || mc.__fb321) return;
    const box = document.querySelector('.menu-confirm');
    if (!box || box.querySelector('.mc-feedback')) return;
    mc.__fb321 = true;
    css();
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'mc-feedback';
    b.textContent = '📮 Lähetä palaute / bugi';
    const cancel = box.querySelector('.mc-cancel');
    if (cancel) cancel.before(b); else box.appendChild(b);
    b.addEventListener('click', (e) => {
      e.currentTarget.blur();
      const shotPromise = capture();
      const loc = snapshot();
      try { if (mc.hold) mc.hold(); else mc.close(); } catch (x) {}
      open({ source: 'menu', shotPromise, loc });
    });
  }
  setInterval(hookMenuConfirm, 300);

  H.feedback = {
    open, close: () => close('api'), queue: readQ, flush,
    info: () => ({ open: !!ui, endpoint: endpoint(), queued: readQ().length, errors: errs.slice(), last: lastLoc, lastResult: lastResult && { queued: lastResult.queued, text: lastResult.text }, shot: ui ? { has: !!ui.shot, on: ui.shotOn, bytes: ui.shot ? Math.round(ui.shot.length * 0.75) : 0 } : null }),
    _capture: capture, _snapshot: snapshot, _build: () => (ui ? buildReport() : null),
  };
  H.define?.('feedback', H.feedback);
})();
