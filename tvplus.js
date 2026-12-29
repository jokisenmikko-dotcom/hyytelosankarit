// tvplus.js – 3.11: kodin TV:n uudet kanavat
//  5. Keyboard – kymmensormijärjestelmän harjoittelu ulkoisella näppäimistöllä (kotirivi → suomen sanat), pisteet.
//  6. Ford – pelkistetty, piirretty Fortnite-tyylinen peli: kerää materiaalia, rakenna seiniä/ramppeja,
//     vaahtopyssy (ei verta – osuma = "vaahdotettu" + konfetti), kutistuva myrsky. Näppäimistö, ohjain ja kosketus.
(function () {
  const H = window.HYYTE;
  const OW = 960, OH = 600;
  let kbInput = null, kbFocusPi = null;
  const ovs = []; // 3.12: oma overlay jokaiselle pelaajalle
  const states = new Map();

  // ---------- yhteiset ----------
  function ensureOverlay(pi) {
    pi = pi || 0;
    if (!kbInput) {
      kbInput = document.createElement('input');
      kbInput.setAttribute('autocapitalize', 'off'); kbInput.setAttribute('autocomplete', 'off'); kbInput.setAttribute('aria-label', 'Keyboard-kirjoitus');
      kbInput.style.cssText = 'position:fixed;left:-200px;top:0;width:10px;height:10px;opacity:0';
      kbInput.addEventListener('input', () => { const v = kbInput.value; kbInput.value = ''; const st = kbTarget(); if (st) for (const ch of v) typeChar(st, ch); });
      document.body.appendChild(kbInput);
    }
    if (ovs[pi]) return ovs[pi];
    const wrap = document.createElement('div'); wrap.id = 'hyyte-tvplus' + (pi ? '-p' + pi : ''); wrap.className = 'hyyte-tvplus'; wrap.dataset.player = String(pi);
    wrap.style.cssText = 'display:none;position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:45;background:rgba(8,14,28,.78);align-items:center;justify-content:center;pointer-events:none;box-sizing:border-box;';
    const box = document.createElement('div');
    box.style.cssText = 'width:min(960px,84vw);height:min(600px,74vh);border-radius:18px;overflow:hidden;box-shadow:0 12px 40px #0008;border:3px solid #f6c445;background:#102030;pointer-events:auto;box-sizing:border-box';
    const cv = document.createElement('canvas'); cv.width = OW; cv.height = OH; cv.style.cssText = 'width:100%;height:100%;display:block;touch-action:none';
    box.appendChild(cv); wrap.appendChild(box); document.body.appendChild(wrap);
    const o = { pi, wrap, box, cv, ctx: cv.getContext('2d'), st: null };
    cv.addEventListener('pointerdown', ev => {
      ev.preventDefault(); const r = cv.getBoundingClientRect(), x = (ev.clientX - r.left) * OW / r.width, y = (ev.clientY - r.top) * OH / r.height;
      const st = o.st; if (!st) return;
      if (st.kind === 'keyboard') { kbFocusPi = pi; kbPointer(st, x, y); } else if (st.kind === 'tiede') { st._pi = pi; H.tiede.pointer(st, x, y); drawTo(st); } else fordPointer(st, x, y);
    });
    ovs[pi] = o; return o;
  }
  // 3.14: kun Androidin/iPadin näyttönäppäimistö pienentää näkyvää aluetta, Keyboard-TV siirtyy näkyvään osaan
  function vvShrunk() {
    const vv = window.visualViewport; if (!vv) return null;
    if (vv.height >= innerHeight * 0.86) return null;
    return { left: vv.offsetLeft || 0, top: vv.offsetTop || 0, width: vv.width, height: vv.height };
  }
  function placeOv(o) {
    if (!o || o.wrap.style.display === 'none' || !H.placeTv) return;
    let r = H.placeTv(o.wrap, o.pi);
    const vv = o.st && o.st.kind === 'keyboard' ? vvShrunk() : null;
    if (vv) {
      Object.assign(o.wrap.style, { left: vv.left + 'px', top: vv.top + 'px', width: vv.width + 'px', height: vv.height + 'px' });
      r = { width: vv.width, height: vv.height };
    }
    const k = Math.round(r.width) + 'x' + Math.round(r.height) + (vv ? 'v' + Math.round(vv.top) : '');
    if (o._sk === k) return; o._sk = k;
    const w = Math.max(vv ? 120 : 160, Math.min(960, r.width - (vv ? 4 : 16), (r.height - (vv ? 4 : 16)) * OW / OH));
    o.box.style.width = w + 'px'; o.box.style.height = (w * OH / OW) + 'px';
  }
  function syncOpen() { for (const st of states.values()) st._open = ovs.some(o => o && o.st === st); }
  function current() { for (const o of ovs) if (o && o.st) return o.st; return null; }
  // Kenelle fyysinen/virtuaalinen kirjoitus menee: näppäimistön omistaja tai viimeksi kosketettu Keyboard-TV
  function kbTarget() {
    const kbs = ovs.filter(o => o && o.st && o.st.kind === 'keyboard');
    if (!kbs.length) return null;
    const f = kbs.find(o => o.pi === kbFocusPi); if (f) return f.st;
    if (kbs.length === 1) return kbs[0].st;
    const own = H.tvKeyOwner ? H.tvKeyOwner('KeyA', kbs[0].pi) : kbs[0].pi;
    return (kbs.find(o => o.pi === own) || kbs[0]).st;
  }
  function drawTo(st) { for (const o of ovs) if (o && o.st === st) { placeOv(o); draw(st, o.ctx, OW, OH); } }
  function stateOf(h, kind) {
    const k = h.i + ':' + kind; let st = states.get(k);
    if (!st) { st = kind === 'keyboard' ? kbFresh() : kind === 'tiede' ? H.tiede.fresh() : fordFresh(); st.kind = kind; states.set(k, st); }
    st._home = h; return st;
  }
  const kdG = c => { try { return !!(H.game && H.game.isKeyDown(c)); } catch (e) { return false; } };
  function inputs(i) {
    const kd = H.tvKey ? (c => H.tvKey(i, c)) : kdG;
    const p = (() => { try { return H.input(i) || {}; } catch (e) { return {}; } })();
    return {
      mx: -(p.turn || 0) + (kd('ArrowRight') ? 1 : 0) - (kd('ArrowLeft') ? 1 : 0),
      my: -(p.f || 0) + (kd('ArrowDown') ? 1 : 0) - (kd('ArrowUp') ? 1 : 0),
      ok: !!(p.jump || p.fire || kd('Enter') || kd('Space')), wall: !!(p.interact || kd('KeyE')), ramp: !!(p.drift || kd('KeyQ')),
      back: kd('Escape'),
    };
  }
  function edges(st, now) { const ev = {}; const prev = st._prev || {}; for (const k in now) ev[k] = typeof now[k] === 'boolean' ? (now[k] && !prev[k]) : now[k]; st._prev = now; return ev; }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function award(i, kind, pts, data, msg) { if (pts <= 0) return; H.toast(i, msg + ' +' + pts + ' p'); H.emit?.('sport', i, kind, pts, data || {}); }

  // =====================================================================
  //  KEYBOARD
  // =====================================================================
  const LEVELS = [
    { id: 'koti', name: 'Kotirivi', hint: 'a s d f · j k l ö', set: 'asdfjklö' },
    { id: 'koti2', name: 'Kotirivi + g h ä', hint: 'Etusormet venyvät', set: 'asdfghjklöä' },
    { id: 'yla', name: 'Ylärivi', hint: 'q w e r t y u i o p å', set: 'qwertyuiopå' + 'asdfjkl' },
    { id: 'ala', name: 'Alarivi', hint: 'z x c v b n m', set: 'zxcvbnm' + 'asdfjkl' },
    { id: 'sanat', name: 'Lyhyet sanat', hint: 'kissa, auto, pallo…', words: ['kissa', 'koira', 'talo', 'auto', 'pallo', 'sauna', 'kala', 'maito', 'kuu', 'puu', 'sade', 'lumi', 'kivi', 'tie', 'vesi', 'leipä', 'kakku', 'juna', 'laiva', 'hiiri'] },
    { id: 'pitkat', name: 'Pitkät sanat', hint: 'jalkapallo, hyytelö…', words: ['jalkapallo', 'koripallo', 'hyytelö', 'sankari', 'mansikka', 'kuntosali', 'ravintola', 'salaluola', 'keinu', 'näppäimistö', 'tietokone', 'lentokone', 'pizza', 'tikkari', 'mustikka', 'perhonen', 'kirjasto', 'ystävä'] },
  ];
  const ROUND = 10;
  function kbFresh() { return { mode: 'menu', cur: 0, lvl: 0, items: [], idx: 0, typed: '', ok: 0, bad: 0, t0: 0, t: 0, flash: 0, result: null, prog: null }; }
  function kbProg(i) { const d = H.load('keyboard-p' + (i + 1), null); return d && typeof d.unlocked === 'number' ? d : { unlocked: 0, best: {} }; }
  function makeItems(L) {
    const out = [];
    for (let k = 0; k < ROUND; k++) {
      if (L.words) out.push(L.words[Math.floor(Math.random() * L.words.length)]);
      else { let s = ''; const n = 3 + Math.floor(Math.random() * 3); for (let j = 0; j < n; j++) s += L.set[Math.floor(Math.random() * L.set.length)]; out.push(s); }
    }
    return out;
  }
  function kbStart(st, lvl) { const L = LEVELS[lvl]; Object.assign(st, { mode: 'run', lvl, items: makeItems(L), idx: 0, typed: '', ok: 0, bad: 0, t0: performance.now(), t: 0, flash: 0, result: null }); H.beep(660, 0.08, 'triangle', 0.04); }
  function typeChar(st, ch) {
    if (st.mode !== 'run') return;
    const want = st.items[st.idx]; if (!want) return;
    const exp = want[st.typed.length];
    if (ch === ' ' && st.typed.length === 0) return;
    if (ch.toLowerCase() === exp) {
      st.typed += exp; st.ok++; H.beep(880, 0.02, 'square', 0.015);
      if (st.typed.length >= want.length) { st.idx++; st.typed = ''; H.beep(1175, 0.05, 'triangle', 0.03); if (st.idx >= st.items.length) kbFinish(st); }
    } else { st.bad++; st.flash = 0.25; H.beep(160, 0.06, 'sawtooth', 0.02); }
  }
  function kbFinish(st) {
    const i = st._pi ?? 0, sec = Math.max(1, (performance.now() - st.t0) / 1000), acc = st.ok / Math.max(1, st.ok + st.bad);
    const wpm = Math.round((st.ok / 5) / (sec / 60)), stars = acc >= 0.95 ? 3 : acc >= 0.85 ? 2 : 1;
    const pts = Math.max(1, Math.round(st.ok / 5 * acc * (1 + st.lvl * 0.25)) + stars);
    const pr = kbProg(i); if (acc >= 0.85 && pr.unlocked < LEVELS.length - 1 && st.lvl >= pr.unlocked) pr.unlocked = st.lvl + 1;
    pr.best[LEVELS[st.lvl].id] = Math.max(pr.best[LEVELS[st.lvl].id] || 0, wpm); H.save('keyboard-p' + (i + 1), pr);
    st.result = { sec, acc, wpm, stars, pts, unlocked: pr.unlocked }; st.mode = 'result';
    award(i, 'typing', pts, { wpm, lvl: st.lvl }, `⌨️ ${LEVELS[st.lvl].name}: ${'★'.repeat(stars)}`);
  }
  function kbUpdate(st, i, dt) {
    const ev = edges(st, inputs(i));
    st.t += dt; st.flash = Math.max(0, st.flash - dt);
    if (st.mode === 'menu') {
      const pr = kbProg(i);
      if (ev.my && Math.abs(ev.my) > 0.5 && !st._ny) { st.cur = Math.max(0, Math.min(LEVELS.length - 1, st.cur + (ev.my > 0 ? 1 : -1))); H.beep(520, 0.03, 'square', 0.02); }
      st._ny = Math.abs(ev.my || 0) > 0.5;
      if (ev.ok) { if (st.cur <= pr.unlocked) kbStart(st, st.cur); else H.toast(i, '🔒 Saa ensin edellinen taso vähintään 85 % tarkkuudella!'); }
    } else if (st.mode === 'result') { if (ev.ok || ev.back) { st.mode = 'menu'; st.cur = Math.min(st.result.unlocked, LEVELS.length - 1); } }
  }
  // 3.14: tabletti ilman fyysistä näppäimistöä → näppäimistö ruudulla (suomalainen asettelu, myös ä ö å)
  const PAD_ROWS = ['qwertyuiopå', 'asdfghjklöä', 'zxcvbnm'];
  const padMode = () => { try { return !!(H.noKeyboard ? H.noKeyboard() : false) || !!H._kbPadForce; } catch (e) { return false; } };
  function padKeys() {
    const out = [], kw = 78, kh = 62, gap = 6;
    PAD_ROWS.forEach((r, ri) => {
      const n = r.length, x0 = (OW - (n * kw + (n - 1) * gap)) / 2;
      [...r].forEach((ch, k) => out.push({ ch, x: x0 + k * (kw + gap), y: 352 + ri * (kh + gap), w: kw, h: kh }));
    });
    out.push({ ch: 'stop', x: 28, y: 556, w: 170, h: 38 });
    out.push({ ch: 'soft', x: OW - 288, y: 556, w: 260, h: 38 });
    return out;
  }
  function kbPointer(st, x, y) {
    if (st.mode === 'run' && padMode()) {
      const hit = padKeys().find(k => x >= k.x && x <= k.x + k.w && y >= k.y && y <= k.y + k.h);
      if (hit) {
        if (hit.ch === 'stop') { st.mode = 'menu'; return; }
        if (hit.ch === 'soft') { st._soft = true; try { kbInput && kbInput.focus(); } catch (e) {} return; }
        st._tap = { ch: hit.ch, t: performance.now() }; typeChar(st, hit.ch); return;
      }
      return;   // ei avata näyttönäppäimistöä, joka peittäisi pelin
    }
    if (padMode() && !st._soft) {
      if (st.mode === 'menu') { const k = Math.floor((y - 150) / 64); if (k >= 0 && k < LEVELS.length) { st.cur = k; if (k <= kbProg(st._pi ?? 0).unlocked) kbStart(st, k); } }
      else if (st.mode === 'result') st.mode = 'menu';
      return;
    }
    if (st.mode === 'menu') { const k = Math.floor((y - 150) / 64); if (k >= 0 && k < LEVELS.length) { st.cur = k; if (k <= kbProg(st._pi ?? 0).unlocked) kbStart(st, k); } }
    else if (st.mode === 'result') st.mode = 'menu';
    try { kbInput && kbInput.focus(); } catch (e) {}
  }
  function kbDraw(c, W, Hh, st) {
    c.save(); c.scale(W / OW, Hh / OH);
    const g = c.createLinearGradient(0, 0, 0, OH); g.addColorStop(0, '#1b2b48'); g.addColorStop(1, '#0b1324'); c.fillStyle = g; c.fillRect(0, 0, OW, OH);
    c.fillStyle = '#f6c445'; c.font = '900 44px system-ui,sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('⌨️ Keyboard', 36, 52);
    c.fillStyle = '#d0ebff'; c.font = '700 18px system-ui'; c.fillText(padMode() ? 'Napauta kirjaimia – tai kytke ulkoinen näppäimistö' : 'Kymmensormiharjoittelu ulkoisella näppäimistöllä', 330, 56);
    const i = st._pi ?? 0, pr = kbProg(i);
    if (st.mode === 'menu') {
      c.font = '700 17px system-ui'; c.fillStyle = '#adb5bd'; c.fillText(padMode() ? '👆 Napauta tasoa aloittaaksesi · ohjaimella ↑↓ ja A' : '↑↓ valitse taso · Enter/OK aloita · sormet kotiriville (f ja j kohoumat!)', 36, 108);
      LEVELS.forEach((L, k) => {
        const y = 150 + k * 64, sel = k === st.cur, lock = k > pr.unlocked;
        rr(c, 36, y, OW - 72, 54, 14); c.fillStyle = sel ? '#f6c445' : lock ? '#2b3445' : '#22365a'; c.fill();
        c.fillStyle = sel ? '#102030' : lock ? '#6c757d' : '#fff'; c.font = '900 24px system-ui';
        c.fillText(`${lock ? '🔒' : k + 1 + '.'} ${L.name}`, 60, y + 27);
        c.font = '700 17px system-ui'; c.fillText(L.hint + (pr.best[L.id] ? `   · paras ${pr.best[L.id]} sanaa/min` : ''), 420, y + 27);
      });
    } else if (st.mode === 'run' && padMode()) {
      // kosketusasettelu: tavoitesana ylhäällä, iso suomalainen kirjainnäppäimistö alhaalla
      const want = st.items[st.idx] || '';
      c.fillStyle = '#adb5bd'; c.font = '700 18px system-ui'; c.fillText(`${LEVELS[st.lvl].name} · sana ${st.idx + 1}/${st.items.length} · oikein ${st.ok} · virheitä ${st.bad}`, 36, 100);
      rr(c, 80, 124, OW - 160, 136, 22); c.fillStyle = st.flash > 0 ? '#5c1d24' : '#f8f9fa'; c.fill();
      c.font = '900 64px ui-monospace,Menlo,monospace'; c.textAlign = 'left';
      let x = OW / 2 - c.measureText(want).width / 2;
      for (let k = 0; k < want.length; k++) {
        const ch = want[k]; c.fillStyle = k < st.typed.length ? '#2b8a3e' : k === st.typed.length ? '#1c7ed6' : '#495057';
        c.fillText(ch, x, 194); if (k === st.typed.length) c.fillRect(x, 226, c.measureText(ch).width, 6);
        x += c.measureText(ch).width;
      }
      c.textAlign = 'center'; c.fillStyle = '#868e96'; c.font = '700 24px ui-monospace,monospace'; c.fillText(st.items.slice(st.idx + 1, st.idx + 4).join('   '), OW / 2, 300);
      const nextCh = want[st.typed.length], tap = st._tap && performance.now() - st._tap.t < 160 ? st._tap.ch : null;
      padKeys().forEach(k => {
        rr(c, k.x, k.y, k.w, k.h, 10);
        if (k.ch === 'stop' || k.ch === 'soft') {
          c.fillStyle = k.ch === 'stop' ? '#c92a2a' : '#364fc7'; c.fill(); c.fillStyle = '#fff'; c.font = '800 18px system-ui';
          c.fillText(k.ch === 'stop' ? '↩ Lopeta' : '⌨️ Laitteen näppäimistö', k.x + k.w / 2, k.y + k.h / 2 + 1); return;
        }
        c.fillStyle = k.ch === tap ? '#69db7c' : k.ch === nextCh ? '#f6c445' : ('fj'.includes(k.ch) ? '#364fc7' : '#2b3445'); c.fill();
        c.fillStyle = k.ch === nextCh || k.ch === tap ? '#102030' : '#fff'; c.font = '800 30px system-ui'; c.fillText(k.ch, k.x + k.w / 2, k.y + k.h / 2 + 2);
      });
    } else if (st.mode === 'run') {
      const want = st.items[st.idx] || '';
      c.fillStyle = '#adb5bd'; c.font = '700 18px system-ui'; c.fillText(`${LEVELS[st.lvl].name} · sana ${st.idx + 1}/${st.items.length} · oikein ${st.ok} · virheitä ${st.bad} · Esc = lopeta`, 36, 108);
      rr(c, 80, 180, OW - 160, 150, 22); c.fillStyle = st.flash > 0 ? '#5c1d24' : '#f8f9fa'; c.fill();
      c.font = '900 72px ui-monospace,Menlo,monospace'; c.textAlign = 'center';
      const w = c.measureText(want).width; let x = OW / 2 - w / 2;
      c.textAlign = 'left';
      for (let k = 0; k < want.length; k++) {
        const ch = want[k]; c.fillStyle = k < st.typed.length ? '#2b8a3e' : k === st.typed.length ? '#1c7ed6' : '#495057';
        c.fillText(ch, x, 258); if (k === st.typed.length) { c.fillRect(x, 292, c.measureText(ch).width, 6); }
        x += c.measureText(ch).width;
      }
      const nxt = st.items.slice(st.idx + 1, st.idx + 4).join('   ');
      c.textAlign = 'center'; c.fillStyle = '#868e96'; c.font = '700 28px ui-monospace,monospace'; c.fillText(nxt, OW / 2, 380);
      // näppäimistökartta: korosta seuraava kirjain
      const rows = ['qwertyuiopå', 'asdfghjklöä', 'zxcvbnm'], nextCh = want[st.typed.length];
      rows.forEach((r, ri) => { [...r].forEach((ch, k) => { const kx = 170 + ri * 26 + k * 54, ky = 420 + ri * 54; rr(c, kx, ky, 48, 46, 8); c.fillStyle = ch === nextCh ? '#f6c445' : ('fj'.includes(ch) ? '#364fc7' : '#2b3445'); c.fill(); c.fillStyle = ch === nextCh ? '#102030' : '#fff'; c.font = '800 22px system-ui'; c.fillText(ch, kx + 24, ky + 24); }); });
    } else if (st.mode === 'result') {
      const r = st.result; c.textAlign = 'center';
      c.fillStyle = '#fcc419'; c.font = '900 64px system-ui'; c.fillText('★'.repeat(r.stars) + '☆'.repeat(3 - r.stars), OW / 2, 200);
      c.fillStyle = '#fff'; c.font = '800 30px system-ui';
      c.fillText(`Tarkkuus ${Math.round(r.acc * 100)} % · ${r.wpm} sanaa/min · ${r.sec.toFixed(1)} s`, OW / 2, 290);
      c.fillStyle = '#69db7c'; c.fillText(`+${r.pts} pistettä tulostauluun`, OW / 2, 350);
      c.fillStyle = '#adb5bd'; c.font = '700 20px system-ui'; c.fillText(padMode() ? '👆 Napauta = valikkoon' : 'OK / Enter = valikkoon', OW / 2, 430);
    }
    c.restore();
  }
  try {
    const onVV = () => { for (const o of ovs) if (o && o.st && o.st.kind === 'keyboard') { o._sk = ''; if (!vvShrunk()) Object.assign(o.wrap.style, { left: '', top: '', width: '', height: '' }); o.wrap._rk = ''; placeOv(o); drawTo(o.st); } };
    window.visualViewport && window.visualViewport.addEventListener('resize', onVV);
    window.visualViewport && window.visualViewport.addEventListener('scroll', onVV);
  } catch (e) {}
  // näppäinpainallukset suoraan (myös ä/ö/å) – vain kun Keyboard-kierros käynnissä
  window.addEventListener('keydown', e => {
    const st = kbTarget(); if (!st || st.mode !== 'run') return;
    if (e.key === 'Escape') { st.mode = 'menu'; e.preventDefault(); e.stopImmediatePropagation(); return; }
    if (e.key && e.key.length === 1) { typeChar(st, e.key); e.preventDefault(); e.stopImmediatePropagation(); return; }
    if (e.key === 'Backspace' || e.key === 'Tab') { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);

  // =====================================================================
  //  FORD
  // =====================================================================
  const AR = { x0: 20, y0: 70, x1: OW - 20, y1: OH - 20 };
  const BOTC = ['#ff6b6b', '#ffa94d', '#be4bdb', '#20c997', '#fab005'];
  function fordFresh() { return { mode: 'menu', t: 0 }; }
  function fordStart(st) {
    const rnd = (a, b) => a + Math.random() * (b - a);
    st.mode = 'run'; st.t = 0; st.tags = 0; st.mat = { puu: 10, kivi: 0 }; st.walls = []; st.ramps = []; st.foam = []; st.conf = [];
    st.me = { x: (AR.x0 + AR.x1) / 2, y: AR.y1 - 70, dx: 0, dy: -1, hp: 3, cd: 0, alive: true, hurt: 0 };
    st.bots = BOTC.map((col, k) => ({ x: rnd(AR.x0 + 60, AR.x1 - 60), y: rnd(AR.y0 + 40, AR.y0 + 260), col, hp: 1, alive: true, cd: rnd(1, 2.5), tx: 0, ty: 0, re: 0, out: 0, name: ['Pupu', 'Mörkö', 'Tähti', 'Sammakko', 'Banaani'][k] }));
    st.nodes = [];
    for (let k = 0; k < 9; k++) st.nodes.push({ kind: k % 3 === 2 ? 'kivi' : 'puu', x: rnd(AR.x0 + 50, AR.x1 - 50), y: rnd(AR.y0 + 40, AR.y1 - 40), hp: 3, re: 0, gat: 0 });
    st.zone = { x: (AR.x0 + AR.x1) / 2 + rnd(-120, 120), y: (AR.y0 + AR.y1) / 2 + rnd(-60, 60), r: 560, r1: 560, stage: 0 };
    H.beep(523, 0.08, 'triangle', 0.05);
  }
  const ZONE = [[0, 560], [25, 330], [50, 200], [75, 110], [95, 50]];
  function blockedBy(st, x, y, r) { return st.walls.some(w => w.hp > 0 && x + r > w.x - w.w / 2 && x - r < w.x + w.w / 2 && y + r > w.y - w.h / 2 && y - r < w.y + w.h / 2); }
  function onRamp(st, x, y) { return st.ramps.some(q => Math.abs(x - q.x) < 26 && Math.abs(y - q.y) < 26); }
  function move(st, o, vx, vy, dt, r) {
    const nx = Math.max(AR.x0 + r, Math.min(AR.x1 - r, o.x + vx * dt)), ny = Math.max(AR.y0 + r, Math.min(AR.y1 - r, o.y + vy * dt));
    const high = onRamp(st, o.x, o.y);
    if (high || !blockedBy(st, nx, o.y, r)) o.x = nx;
    if (high || !blockedBy(st, o.x, ny, r)) o.y = ny;
  }
  function shoot(st, o, dx, dy, mine) { const L = Math.hypot(dx, dy) || 1; if (mine) st.shots = (st.shots || 0) + 1; st.foam.push({ x: o.x + dx / L * 18, y: o.y + dy / L * 18, vx: dx / L * 420, vy: dy / L * 420, mine, t: 0, high: onRamp(st, o.x, o.y) }); H.beep(mine ? 700 : 500, 0.03, 'square', 0.02); }
  function confetti(st, x, y) { for (let k = 0; k < 18; k++) st.conf.push({ x, y, vx: (Math.random() - 0.5) * 260, vy: (Math.random() - 0.8) * 260, t: 0, col: BOTC[k % BOTC.length] }); }
  function fordEnd(st, win) {
    const i = st._pi ?? 0, alive = st.bots.filter(b => b.alive).length;
    const place = win ? 1 : alive + 1, pts = (win ? 50 : Math.max(5, 30 - place * 4)) + st.tags * 10;
    st.mode = 'result'; st.result = { win, place, pts, tags: st.tags, sec: st.t };
    award(i, 'ford', pts, { win, place }, win ? '🏆 Ford: VOITIT!' : `🎈 Ford: sija ${place}`);
  }
  function fordUpdate(st, i, dt) {
    const raw = inputs(i), ev = edges(st, raw);
    if (st.mode === 'menu' || st.mode === 'result') { st.t += dt; if (ev.ok) fordStart(st); return; }
    if (ev.back) { st.mode = 'menu'; return; }
    st.t += dt;
    const me = st.me;
    // myrsky
    let r = 560; for (let k = ZONE.length - 1; k >= 0; k--) { if (st.t >= ZONE[k][0]) { const nx = ZONE[k + 1]; r = nx ? ZONE[k][1] + (nx[1] - ZONE[k][1]) * Math.min(1, (st.t - ZONE[k][0]) / 12) : ZONE[k][1]; break; } }
    st.zone.r = r;
    const outside = o => Math.hypot(o.x - st.zone.x, o.y - st.zone.y) > st.zone.r;
    // pelaaja
    if (me.alive) {
      let mx = raw.mx, my = raw.my; const L = Math.hypot(mx, my);
      if (L > 0.2) { mx /= Math.max(1, L); my /= Math.max(1, L); me.dx = mx; me.dy = my; move(st, me, mx * 190, my * 190, dt, 14); }
      me.cd -= dt; me.hurt = Math.max(0, me.hurt - dt);
      if (raw.ok && me.cd <= 0) { shoot(st, me, me.dx, me.dy, true); me.cd = 0.33; }
      if (ev.wall) {
        if (st.mat.puu >= 10) { st.mat.puu -= 10; const horiz = Math.abs(me.dy) > Math.abs(me.dx); st.walls.push({ x: me.x + me.dx * 34, y: me.y + me.dy * 34, w: horiz ? 70 : 14, h: horiz ? 14 : 70, hp: 3 }); H.beep(300, 0.05, 'square', 0.03); }
        else H.toast(i, '🪵 Tarvitset 10 puuta – kerää puista!');
      }
      if (ev.ramp) {
        if (st.mat.kivi >= 10) { st.mat.kivi -= 10; st.ramps.push({ x: me.x + me.dx * 30, y: me.y + me.dy * 30 }); H.beep(360, 0.05, 'square', 0.03); }
        else H.toast(i, '🪨 Tarvitset 10 kiveä – kerää kivistä!');
      }
      for (const n of st.nodes) {
        if (n.re > 0) continue;
        if (Math.hypot(n.x - me.x, n.y - me.y) < 34) { n.gat += dt; if (n.gat > 0.35) { n.gat = 0; st.mat[n.kind] += 5; n.hp--; H.beep(n.kind === 'puu' ? 250 : 180, 0.03, 'triangle', 0.02); if (n.hp <= 0) { n.re = 12; n.hp = 3; } } }
      }
      if (outside(me)) { me.storm = (me.storm || 0) + dt; if (me.storm > 2) { me.storm = 0; me.hp--; me.hurt = 0.4; if (me.hp <= 0) { me.alive = false; confetti(st, me.x, me.y); } } } else me.storm = 0;
    }
    for (const n of st.nodes) if (n.re > 0) n.re -= dt;
    // botit
    for (const b of st.bots) {
      if (!b.alive) continue;
      b.re -= dt; b.cd -= dt;
      const targets = [me.alive ? me : null, ...st.bots.filter(o => o !== b && o.alive)].filter(Boolean);
      let tg = null, td = 1e9; for (const o of targets) { const d = Math.hypot(o.x - b.x, o.y - b.y); if (d < td) { td = d; tg = o; } }
      if (outside(b)) { b.tx = st.zone.x; b.ty = st.zone.y; b.out += dt; if (b.out > 3.5) { b.alive = false; confetti(st, b.x, b.y); continue; } }
      else { b.out = 0; if (b.re <= 0) { b.re = 1 + Math.random() * 1.5; if (tg && td < 380) { b.tx = tg.x + (Math.random() - 0.5) * 160; b.ty = tg.y + (Math.random() - 0.5) * 160; } else { b.tx = st.zone.x + (Math.random() - 0.5) * st.zone.r; b.ty = st.zone.y + (Math.random() - 0.5) * st.zone.r * 0.6; } } }
      const dx = b.tx - b.x, dy = b.ty - b.y, L = Math.hypot(dx, dy);
      if (L > 6) move(st, b, dx / L * 120, dy / L * 120, dt, 14);
      if (tg && td < 300 && b.cd <= 0) { b.cd = 1.4 + Math.random() * 1.4; const miss = (Math.random() - 0.5) * 0.5; const a = Math.atan2(tg.y - b.y, tg.x - b.x) + miss; shoot(st, b, Math.cos(a), Math.sin(a), false); }
    }
    // vaahtopallot
    for (const f of st.foam) {
      f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt;
      if (f.t > 1.4 || f.x < AR.x0 || f.x > AR.x1 || f.y < AR.y0 || f.y > AR.y1) { f.dead = true; continue; }
      const w = !f.high && st.walls.find(w => w.hp > 0 && Math.abs(f.x - w.x) < w.w / 2 + 4 && Math.abs(f.y - w.y) < w.h / 2 + 4);
      if (w) { w.hp--; f.dead = true; continue; }
      if (f.mine) {
        const b = st.bots.find(b => b.alive && Math.hypot(b.x - f.x, b.y - f.y) < 18);
        if (b) { b.alive = false; f.dead = true; st.tags++; confetti(st, b.x, b.y); H.beep(988, 0.08, 'triangle', 0.05); }
      } else if (me.alive && Math.hypot(me.x - f.x, me.y - f.y) < 16 && !onRamp(st, me.x, me.y)) {
        f.dead = true; me.hp--; me.hurt = 0.4; H.beep(200, 0.06, 'sawtooth', 0.03); if (me.hp <= 0) { me.alive = false; confetti(st, me.x, me.y); }
      } else {
        const b = st.bots.find(b => b.alive && Math.hypot(b.x - f.x, b.y - f.y) < 16 && f.t > 0.06);
        if (b && Math.random() < 0.5) { b.alive = false; f.dead = true; confetti(st, b.x, b.y); }
      }
    }
    st.foam = st.foam.filter(f => !f.dead); st.walls = st.walls.filter(w => w.hp > 0);
    for (const c of st.conf) { c.t += dt; c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 300 * dt; } st.conf = st.conf.filter(c => c.t < 1.2);
    const left = st.bots.filter(b => b.alive).length;
    if (!me.alive) fordEnd(st, false); else if (left === 0) fordEnd(st, true);
  }
  function fordPointer(st, x, y) { if (st.mode !== 'run') fordStart(st); }
  function face(c, x, y, col, r, happy) {
    c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.lineWidth = 3; c.strokeStyle = '#102030'; c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x - r * 0.35, y - r * 0.2, r * 0.26, 0, 7); c.arc(x + r * 0.35, y - r * 0.2, r * 0.26, 0, 7); c.fill();
    c.fillStyle = '#102030'; c.beginPath(); c.arc(x - r * 0.3, y - r * 0.18, r * 0.12, 0, 7); c.arc(x + r * 0.4, y - r * 0.18, r * 0.12, 0, 7); c.fill();
    c.beginPath(); c.arc(x, y + r * 0.15, r * 0.35, 0.15 * Math.PI, (happy ? 0.85 : 0.6) * Math.PI); c.stroke();
  }
  function fordDraw(c, W, Hh, st) {
    c.save(); c.scale(W / OW, Hh / OH);
    c.fillStyle = '#69db7c'; c.fillRect(0, 0, OW, OH);
    c.fillStyle = '#102030'; c.fillRect(0, 0, OW, 60);
    c.fillStyle = '#f6c445'; c.font = '900 34px system-ui'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('🚗 Ford', 20, 31);
    if (st.mode !== 'run') {
      c.fillStyle = '#fff'; c.font = '800 20px system-ui';
      c.fillText('Pelkistetty rakennusmätke: vaahtopyssyt, ei verta – osuma = "vaahdotettu"!', 160, 31);
      rr(c, 120, 110, OW - 240, 400, 24); c.fillStyle = '#102030e6'; c.fill();
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '900 40px system-ui';
      if (st.mode === 'result') { const r = st.result; c.fillText(r.win ? '🏆 VOITIT! 🎉' : `🎈 Sija ${r.place}`, OW / 2, 170); c.font = '800 24px system-ui'; c.fillText(`Vaahdotit ${r.tags} · +${r.pts} pistettä`, OW / 2, 220); }
      else c.fillText('Kerää · Rakenna · Vaahdota!', OW / 2, 170);
      c.font = '700 20px system-ui'; c.fillStyle = '#d0ebff';
      ['⌨️ WASD/nuolet liiku · Välilyönti ammu · E seinä · Q ramppi', '🎮 tatti liiku · A/✕ ammu · X/□ seinä · B/○ ramppi', '📱 tatti + napit 💦 Ammu · 🧱 Seinä · 📐 Ramppi', '🪵 Puu = seinä (10) · 🪨 Kivi = ramppi (10) · rampilla olet turvassa', '🌪️ Pysy myrskyn sisällä – ympyrä pienenee!'].forEach((t, k) => c.fillText(t, OW / 2, 280 + k * 36));
      c.fillStyle = '#f6c445'; c.font = '900 26px system-ui'; c.fillText('OK / Välilyönti = aloita', OW / 2, 480);
      c.restore(); return;
    }
    const me = st.me;
    c.fillStyle = '#fff'; c.font = '800 20px system-ui';
    c.fillText(`💙 ${'●'.repeat(Math.max(0, me.hp))}${'○'.repeat(Math.max(0, 3 - me.hp))}   🪵 ${st.mat.puu}   🪨 ${st.mat.kivi}   🎈 jäljellä ${st.bots.filter(b => b.alive).length}   🌪️ ${Math.ceil(st.zone.r)}`, 150, 31);
    // nodet
    for (const n of st.nodes) {
      if (n.re > 0) continue;
      if (n.kind === 'puu') { c.fillStyle = '#8f5420'; c.fillRect(n.x - 5, n.y, 10, 18); c.fillStyle = '#2b8a3e'; c.beginPath(); c.arc(n.x, n.y - 4, 20, 0, 7); c.fill(); }
      else { c.fillStyle = '#adb5bd'; c.beginPath(); c.ellipse(n.x, n.y, 22, 15, 0, 0, 7); c.fill(); c.strokeStyle = '#495057'; c.lineWidth = 2; c.stroke(); }
    }
    for (const q of st.ramps) { c.fillStyle = '#e9c46a'; c.beginPath(); c.moveTo(q.x - 26, q.y + 26); c.lineTo(q.x + 26, q.y + 26); c.lineTo(q.x, q.y - 26); c.closePath(); c.fill(); c.strokeStyle = '#8f5420'; c.lineWidth = 3; c.stroke(); }
    for (const w of st.walls) { c.fillStyle = ['#000', '#d9a066', '#c98b4b', '#a9713a'][w.hp]; c.fillRect(w.x - w.w / 2, w.y - w.h / 2, w.w, w.h); c.strokeStyle = '#5c3a1e'; c.lineWidth = 2; c.strokeRect(w.x - w.w / 2, w.y - w.h / 2, w.w, w.h); }
    for (const b of st.bots) if (b.alive) face(c, b.x, b.y, b.col, 15, false);
    if (me.alive) { face(c, me.x, me.y, me.hurt > 0 ? '#a5d8ff' : '#339af0', 16, true); c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.moveTo(me.x + me.dx * 18, me.y + me.dy * 18); c.lineTo(me.x + me.dx * 30, me.y + me.dy * 30); c.stroke(); }
    for (const f of st.foam) { c.fillStyle = f.mine ? '#ffffff' : '#ffc9e3'; c.beginPath(); c.arc(f.x, f.y, 6, 0, 7); c.fill(); }
    for (const k of st.conf) { c.fillStyle = k.col; c.fillRect(k.x, k.y, 6, 4); }
    // myrsky (violetti alue ympyrän ulkopuolella)
    c.save(); c.beginPath(); c.rect(0, 60, OW, OH - 60); c.arc(st.zone.x, st.zone.y, st.zone.r, 0, Math.PI * 2, true); c.fillStyle = 'rgba(132,94,247,.38)'; c.fill('evenodd'); c.restore();
    c.strokeStyle = '#e5dbff'; c.lineWidth = 3; c.beginPath(); c.arc(st.zone.x, st.zone.y, st.zone.r, 0, 7); c.stroke();
    c.restore();
  }

  // ---------- API homes.js:lle ----------
  function draw(st, c, W, Hh) { if (st.kind === 'keyboard') kbDraw(c, W, Hh, st); else if (st.kind === 'tiede') H.tiede.draw(c, W, Hh, st); else fordDraw(c, W, Hh, st); }
  const api = {
    open(h, pi, kind) {
      const o = ensureOverlay(pi); const st = stateOf(h, kind);
      o.st = st; st._pi = pi; syncOpen();
      o.wrap.style.display = 'flex'; o._sk = ''; o.wrap._rk = ''; drawTo(st); return st;
    },
    close(pi) {
      for (const o of ovs) { if (!o || (pi != null && o.pi !== pi)) continue; o.st = null; o.wrap.style.display = 'none'; }
      syncOpen();
      if (kbFocusPi === pi || pi == null) kbFocusPi = null;
      if (!ovs.some(o => o && o.st && o.st.kind === 'keyboard')) { try { kbInput && kbInput.blur(); } catch (e) {} }
    },
    update(h, pi, dt, kind) {
      const st = stateOf(h, kind); st._pi = pi;
      if (kind === 'keyboard') kbUpdate(st, pi, dt); else if (kind === 'tiede') H.tiede.update(st, pi, dt); else fordUpdate(st, pi, dt);
      if (st._open) drawTo(st);
      return st;
    },
    drawTv(h, c, W, Hh) { const st = stateOf(h, h.channel === 'ford' ? 'ford' : h.channel === 'tiede' ? 'tiede' : 'keyboard'); draw(st, c, W, Hh); },
    eatsKeys(i) { const o = ovs[i]; const st = o && o.st; return !!(st && st.kind === 'keyboard' && st.mode === 'run' && kbTarget() === st); },
    focusKeyboard(i) { ensureOverlay(i || 0); if (i != null) kbFocusPi = i; const st = kbTarget(); if (st) st._soft = true; try { kbInput.focus(); } catch (e) {} },
    padMode, padKeys, vvShrunk,
    _tap(h, ch) { const st = stateOf(h, 'keyboard'); const k = padKeys().find(q => q.ch === ch); if (k) kbPointer(st, k.x + k.w / 2, k.y + k.h / 2); return st; },
    overlay: (pi) => ovs[pi || 0] || null,
    state: (h, kind) => stateOf(h, kind), LEVELS,
    _type: (h, s) => { const st = stateOf(h, 'keyboard'); for (const ch of s) typeChar(st, ch); return st; },
    _kbStart: (h, lvl) => { const st = stateOf(h, 'keyboard'); kbStart(st, lvl || 0); return st; },
    _fordStart: h => { const st = stateOf(h, 'ford'); fordStart(st); return st; },
  };
  H.tvplus = api;
  H.define?.('tvplus', api);
})();
