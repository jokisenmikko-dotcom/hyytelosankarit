// lobbyPad.js – 3.14: aulan per-pelaaja-valikot. Jokaisella pelaajalla oma puolisko (paneeli), joka vierii ja
// jota ohjataan vain oman ohjaimen (ristiohjain / vasen tatti, A valitse, B takaisin) tai oman näppäimistösarjan
// (WASD: W/A/S/D + Välilyönti/E, Q takaisin · nuolet: nuolet + 0/2/Enter, 9/Askelpalautin takaisin) avulla.
// Toimii sekä aloitusaulassa (.lobby .cols .pane) että pelin aikana myöhään liittyvän paneelissa (.latejoin).
(function () {
  const H = window.HYYTE;
  if (!H) return;
  const COLORS = ['#ff5a36', '#3aa0ff', '#40c057', '#f59f00', '#be4bdb', '#e64980', '#15aabf', '#82c91e', '#fab005', '#fd7e14', '#7950f2', '#12b886'];
  const st = []; // per pelaaja: { key, el, pane, scroll, prev:{}, rep:{}, kbDir, last }
  const S = (i) => (st[i] || (st[i] = { key: null, el: null, pane: null, scroll: 0, prev: {}, rep: 0, repDir: null, last: 0, used: false }));

  function css() {
    if (document.getElementById('hyyte-lobbypad-css')) return;
    const s = document.createElement('style'); s.id = 'hyyte-lobbypad-css';
    s.textContent = `.lp-focus{outline:4px solid var(--lpc,#f6c445)!important;outline-offset:2px;box-shadow:0 0 0 8px color-mix(in srgb,var(--lpc,#f6c445) 35%,transparent),0 0 18px var(--lpc,#f6c445)!important;position:relative;z-index:2}
      .lp-focus[data-lpf]::after{content:attr(data-lpf);position:absolute;right:-6px;top:-10px;background:var(--lpc);color:#fff;font:800 11px system-ui,sans-serif;padding:1px 5px;border-radius:8px;pointer-events:none}
      .lobby.lp-split .cols>.pane{overflow-y:auto;overscroll-behavior:contain;scroll-behavior:auto;position:sticky;top:6px;align-self:start;box-sizing:border-box}
      .lobby.lp-split .cols{align-items:start}
      .lp-badge{display:inline-block;margin-left:8px;font:700 12px system-ui,sans-serif;opacity:.8}`;
    document.head.appendChild(s);
  }

  // ---------- säiliöt ----------
  const lobbyEl = () => { const L = document.querySelector('main.lobby'); return L && L.isConnected && L.offsetParent !== null ? L : null; };
  function paneOf(i) {
    const L = lobbyEl();
    if (L) return L.querySelector(`.cols > .pane.p${i + 1}`);
    return document.querySelector(`.stage .vp .latejoin[data-player="${i}"]`);
  }
  function count() {
    const L = lobbyEl();
    if (L) return L.querySelectorAll('.cols > .pane').length;
    return (H.players || []).length;
  }
  function inLobby() { return !!lobbyEl(); }
  const devs = () => { try { return (window.__lobbyDevices && window.__lobbyDevices()) || H.devices || []; } catch (e) { return H.devices || []; } };

  function visible(e) {
    if (!e || e.disabled || e.hidden) return false;
    if (!e.getClientRects().length) return false;
    const d = e.closest('details');
    if (d && !d.open && e.tagName !== 'SUMMARY') return false;
    if (d && !d.open && e.tagName === 'SUMMARY' && e.parentElement !== d) return false;
    const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none') return false;
    return true;
  }
  function items(C) {
    if (!C) return [];
    const L = [...C.querySelectorAll('button, select, input:not([type=hidden]), summary, a[href], [data-lp]')].filter(visible);
    // 3.21: aulan yhteiset napit (PS4-vinkki, palaute) Pelaaja 1:n ohjaimelle
    if (inLobby() && C.classList.contains('p1')) {
      ['hyyte-ps4-hint', 'hyyte-fb-lobby'].forEach((id) => { const e = document.getElementById(id); if (e && !C.contains(e) && visible(e)) L.push(e); });
    }
    return L;
  }
  function keyOf(e, C) {
    if (!e) return null;
    const d = e.dataset || {};
    if (d.kind) return 'k:' + d.kind + ':' + (d.id || '');
    if (d.solo != null) return 'solo'; if (d.join != null) return 'join';
    if (d.id) return 'id:' + d.id;
    const L = items(C), k = L.indexOf(e);
    return 't:' + e.tagName + ':' + (e.textContent || e.name || '').trim().slice(0, 24) + ':' + k;
  }
  function findKey(C, key) {
    if (!key) return null;
    const L = items(C);
    let f = L.find(e => keyOf(e, C) === key);
    if (f) return f;
    if (key.startsWith('t:')) { const k = +key.split(':').pop(); return L[Math.min(L.length - 1, k)] || null; }
    return null;
  }

  // ---------- kohdistus ----------
  function setFocus(i, e, C, opt) {
    const s = S(i);
    if (s.el && s.el !== e) { s.el.classList.remove('lp-focus'); delete s.el.dataset.lpf; s.el.style.removeProperty('--lpc'); }
    s.el = e; s.pane = C; s.key = keyOf(e, C);
    if (!e) return;
    e.classList.add('lp-focus'); e.dataset.lpf = 'P' + (i + 1); e.style.setProperty('--lpc', COLORS[i % COLORS.length]);
    if (!(opt && opt.noScroll)) scrollTo(C, e);
    s.scroll = C.scrollTop;
  }
  /** Vierittää vain pelaajan omaa paneelia (ei toisen pelaajan puoliskoa). */
  /** Tarttuvan ylä-Aloita-palkin alareuna (px ikkunassa) – paneelit sijoitetaan sen alle. */
  function topBarH() {
    const g = document.querySelector('main.lobby .go-bar');
    if (!g) return 0;
    const cs = getComputedStyle(g);
    if (cs.position !== 'sticky' && cs.position !== 'fixed') return 0;
    return Math.ceil(g.getBoundingClientRect().height) + 8;
  }
  function botInset(C, e) {
    const j = C.querySelector('[data-join], [data-solo]');
    let b = j; while (b && b !== C && getComputedStyle(b).position !== 'sticky') b = b.parentElement;
    if (!b || b === C || b.contains(e)) return 0;
    const cs = getComputedStyle(b);
    return cs.position === 'sticky' ? Math.ceil(b.getBoundingClientRect().height) : 0;
  }
  function scrollTo(C, e) {
    if (!C || !e) return;
    const L = lobbyEl();
    const tb = L ? topBarH() : 0;
    if (L && L.classList.contains('lp-split')) {
      // paneeli näkyviin ikkunassa Aloita-palkin alle (molemmat puoliskot ovat samalla rivillä)
      // 3–4 pelaajaa: rivit ovat päällekkäin, jokaisella oma sticky-yläreuna (layout)
      const pr = C.getBoundingClientRect(), st = parseFloat(C.style.top) || tb;
      if (pr.top < st - 2 || pr.top > Math.max(st + 40, innerHeight * 0.3)) window.scrollBy(0, pr.top - st);
    }
    const pr = C.getBoundingClientRect(), r = e.getBoundingClientRect(), pad = 14;
    const top = Math.max(pr.top, L && !L.classList.contains('lp-split') ? tb : 0) + pad, bot = pr.bottom - botInset(C, e) - pad;
    if (C.scrollHeight > C.clientHeight + 2) {
      if (r.top < top) C.scrollTop -= (top - r.top);
      else if (r.bottom > bot) C.scrollTop += (r.bottom - bot);
    } else if (!L || !L.classList.contains('lp-split')) {
      if (r.top < 0 || r.bottom > innerHeight) window.scrollBy(0, r.top - innerHeight / 2);
    }
  }
  function initial(i, C) {
    const L = items(C);
    if (!inLobby()) { const j = C.querySelector('[data-join]'); if (j && visible(j)) return j; }
    return L.find(e => e.matches('.pick, .sw, button')) || L[0] || null;
  }
  function current(i) {
    const s = S(i), C = paneOf(i);
    if (!C) { if (s.el) { s.el.classList.remove('lp-focus'); s.el = null; } return null; }
    if (s.pane !== C) {           // paneeli renderöitiin uudelleen → palauta vieritys ja kohdistus
      if (s.pane && s.scroll) C.scrollTop = s.scroll;
      const e = findKey(C, s.key) || initial(i, C);
      setFocus(i, e, C, { noScroll: !!s.key });
      return e;
    }
    if (!s.el || !s.el.isConnected || !visible(s.el)) setFocus(i, findKey(C, s.key) || initial(i, C), C);
    return s.el;
  }

  const center = (r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
  function move(i, dir) {
    const C = paneOf(i); if (!C) return false;
    const cur = current(i); const L = items(C); if (!L.length) return false;
    if (!cur) { setFocus(i, L[0], C); return true; }
    const cr = cur.getBoundingClientRect(), c0 = center(cr);
    let best = null, bs = Infinity;
    for (const e of L) {
      if (e === cur) continue;
      const r = e.getBoundingClientRect(), c = center(r), dx = c.x - c0.x, dy = c.y - c0.y;
      let ok, sc;
      if (dir === 'down' || dir === 'up') {
        const v = dir === 'down' ? dy : -dy;
        ok = v > 4 && (dir === 'down' ? r.top >= cr.top + 4 : r.bottom <= cr.bottom - 4);
        sc = v + Math.abs(dx) * 2.2;
      } else {
        const v = dir === 'right' ? dx : -dx;
        ok = v > 4 && Math.abs(dy) < Math.max(cr.height, r.height) * 0.6;
        sc = v + Math.abs(dy) * 3;
      }
      if (ok && sc < bs) { bs = sc; best = e; }
    }
    if (!best && (dir === 'left' || dir === 'right')) { // rivin päässä: edellinen/seuraava järjestyksessä
      const k = L.indexOf(cur) + (dir === 'right' ? 1 : -1);
      best = L[k] || null;
    }
    if (!best) return false;
    setFocus(i, best, C);
    try { H.beep?.(520, 0.025, 'sine', 0.015); } catch (e) {}
    return true;
  }
  function select(i) {
    const C = paneOf(i), e = current(i); if (!e) return false;
    const s = S(i); s.scroll = C ? C.scrollTop : 0;
    if (e.tagName === 'SELECT') {
      e.selectedIndex = (e.selectedIndex + 1) % Math.max(1, e.options.length);
      e.dispatchEvent(new Event('change', { bubbles: true }));
    } else if (e.tagName === 'INPUT' && /^(text|search|number|)$/.test(e.type || '')) {
      try { e.focus({ preventScroll: true }); } catch (_) { e.focus(); }
    } else e.click();
    return true;
  }
  function back(i) {
    const C = paneOf(i), e = current(i); if (!C) return false;
    if (document.activeElement && C.contains(document.activeElement) && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) { document.activeElement.blur(); return true; }
    const d = e && e.closest('details');
    if (d && d.open && C.contains(d)) {
      const sm = d.querySelector(':scope > summary');
      if (e === sm) d.open = false;
      if (sm) setFocus(i, sm, C);
      return true;
    }
    const first = items(C)[0];
    if (first && first !== e) { setFocus(i, first, C); C.scrollTop = 0; return true; }
    return false;
  }

  // ---------- syöte ----------
  function padInput(i) {
    const P = window.HYYTE_PAD; if (!P) return null;
    let g = null;
    if (inLobby()) { const d = devs()[i]; const k = d && d.pad != null && d.pad >= 0 ? d.pad : -1; if (k < 0) return null; g = P.raw(k); }
    else g = P.state(i);
    if (!g) return null;
    return {
      up: !!g.camIn || g.f > 0.55, down: !!g.camOut || g.f < -0.55,
      left: (g.navX ?? g.turn) > 0.55, right: (g.navX ?? g.turn) < -0.55, A: !!g.jump, B: !!g.drift,
    };
  }
  /** Ohjaako navigointi pelaajaa i (pendingTick ei silloin käynnistä A:sta suoraan). */
  function owns(i) { return active() && !!paneOf(i); }
  function active() {
    if (window.__hyyteFeedbackOpen) return false; // 3.21: palauteikkuna hoitaa ohjaimet itse
    if (inLobby()) return true;
    return !!document.querySelector('.stage .vp .latejoin');
  }

  function tick() {
    if (window.__wtuneModalOpen) return;
    if (!active()) return;
    css();
    const L = lobbyEl(), n = count();
    if (L) layout(L, n);
    const now = performance.now();
    for (let i = 0; i < n; i++) {
      const C = paneOf(i); if (!C) continue;
      const s = S(i);
      const inp = padInput(i);
      if (!inp) { s.prev = {}; continue; }
      const any = inp.up || inp.down || inp.left || inp.right || inp.A || inp.B;
      if (any && !s.used) { s.used = true; current(i); }
      if (!s.used) continue;
      current(i);
      const dir = inp.up ? 'up' : inp.down ? 'down' : inp.left ? 'left' : inp.right ? 'right' : null;
      if (dir) {
        if (dir !== s.repDir) { move(i, dir); s.repDir = dir; s.rep = now + 340; }
        else if (now >= s.rep) { move(i, dir); s.rep = now + 130; }
      } else s.repDir = null;
      if (inp.A && !s.prev.A) select(i);
      if (inp.B && !s.prev.B) back(i);
      s.prev = { A: inp.A, B: inp.B };
    }
  }
  // jaettu aula: kumpikin paneeli vierii itsenäisesti (korkeus = näkyvä alue / rivit)
  let lastLay = '';
  function layout(L, n) {
    const split = n >= 2;
    L.classList.toggle('lp-split', split);
    if (!split) return;
    const panes = [...L.querySelectorAll('.cols > .pane')];
    const tops = [...new Set(panes.map(p => Math.round(p.offsetTop)))].sort((a, b) => a - b), rows = tops.length || 1;
    const tb = topBarH(), gap = 12;
    const h = Math.max(rows > 1 ? 200 : 300, Math.floor((innerHeight - tb - 8 - gap * (rows - 1)) / rows));
    panes.forEach(p => { const r = Math.max(0, tops.indexOf(Math.round(p.offsetTop))); const t = (tb + r * (h + gap)) + 'px'; if (p.style.top !== t) p.style.top = t; });
    const sig = n + ':' + rows + ':' + h;
    panes.forEach(p => { if (p.style.maxHeight !== h + 'px') p.style.maxHeight = h + 'px'; });
    if (sig !== lastLay) { lastLay = sig; panes.forEach(p => p.classList.add('lp-pane')); }
  }

  const KEYMAP = {
    wasd: { KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right', Space: 'A', KeyE: 'A', KeyQ: 'B' },
    arrows: { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Digit0: 'A', Numpad0: 'A', Digit2: 'A', Numpad2: 'A', Enter: 'A', NumpadEnter: 'A', Digit9: 'B', Numpad9: 'B', Backspace: 'B' },
  };
  window.addEventListener('keydown', (ev) => {
    if (!active()) return;
    const t = ev.target;
    if (t && /INPUT|TEXTAREA|SELECT/.test(t.tagName) && t.type !== 'checkbox' && t.type !== 'range') {
      if (ev.code === 'Escape') t.blur();
      return;
    }
    if (document.querySelector('.menu-confirm.open, #hyyte-tp-map')) return;
    const D = devs(), n = count();
    for (let i = 0; i < n; i++) {
      const kb = D[i] && D[i].kb; if (!kb || !KEYMAP[kb]) continue;
      const act = KEYMAP[kb][ev.code]; if (!act) continue;
      if (!paneOf(i)) continue;
      // Enter yksin pelaavalla aulassa: ei estetä #go-painiketta, jos fokusta ei ole otettu käyttöön
      const s = S(i);
      if (!s.used) { s.used = true; current(i); if (act === 'A' && ev.code === 'Enter') return; }
      if (act === 'A') select(i); else if (act === 'B') back(i); else move(i, act);
      ev.preventDefault(); ev.stopPropagation();
      return;
    }
  }, true);
  // hiiri/kosketus: napautus siirtää pelaajan kohdistuksen napautettuun kohtaan
  document.addEventListener('pointerdown', (ev) => {
    if (!active()) return;
    const n = count();
    for (let i = 0; i < n; i++) {
      const C = paneOf(i); if (!C || !C.contains(ev.target)) continue;
      const e = ev.target.closest('button, select, input, summary, a[href]');
      if (e && S(i).used) setFocus(i, e, C, { noScroll: true });
    }
  }, true);

  function loop() { try { tick(); } catch (e) { console.warn('lobbyPad', e); } requestAnimationFrame(loop); }
  requestAnimationFrame(loop);
  // aula voi pyöriä myös taustavälilehdellä/hitaasti: varalla ajastin
  setInterval(() => { try { if (document.hidden) tick(); } catch (e) {} }, 100);

  H.lobbyPad = {
    owns, active, move, select, back, tick, paneOf, items, current,
    focusKey: (i) => S(i).key,
    focused: (i) => { const e = S(i).el; return e && e.isConnected ? e : null; },
    state: (i) => { const s = S(i), C = paneOf(i), e = s.el; return { used: s.used, key: s.key, pane: C ? C.className : null, scroll: C ? C.scrollTop : 0, max: C ? C.scrollHeight - C.clientHeight : 0, inPane: !!(C && e && C.contains(e)), text: e ? (e.textContent || e.value || '').trim().slice(0, 40) : null }; },
    reset: () => { st.forEach(s => s && s.el && s.el.classList.remove('lp-focus')); st.length = 0; },
  };
})();
