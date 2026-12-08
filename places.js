// places.js – 3.14: kartan sivulista rakennuksista ja turvallinen teleportti oven eteen.
// Lista rakennetaan maailman tiedoista (kodit, Reina, pizzeria, sali, lentokenttä, Kikkailurata, Palikkamaa,
// kaupat, sirkus, H.mapMarkers). Klikkaus/napautus, ohjain (tatti ↑↓ + A) tai näppäimistö (nuolet + Enter).
// Pelaaja nousee ensin sohvalta / autosta / sisätilasta ja päätyy vapaaseen kohtaan oven eteen kasvot oveen päin.
(function () {
  const H = window.HYYTE;
  if (!H) return;
  let ui = null; // { p, el, list, items, sel, mode:'list'|'map', rep, prevA, prevB, prevY }

  function nameOf(k) {
    try { const n = H.homes?.signName?.(k); if (n) return n; } catch (e) {}
    return 'Pelaaja ' + (k + 1);
  }
  /** Paikat: { id, label, t:{x,z} (oven edusta), face:{x,z} (ovi) } */
  function entries() {
    const out = [];
    const add = (id, label, tx, tz, fx, fz) => { if ([tx, tz, fx, fz].every(Number.isFinite)) out.push({ id, label, t: { x: tx, z: tz }, face: { x: fx, z: fz } }); };
    try {
      (H.homes?.list?.() || []).forEach((h, k) => {
        const d = h.door || { x: h.x - 3, z: h.z + 6.5 };
        add('home' + k, '🏠 Koti – ' + nameOf(k), d.x, d.z + 0.6, d.x, h.z + 5);
      });
    } catch (e) {}
    try { const R = H.reina?.R; if (R) add('reina', '🍕 Reina', R.x, R.z + (R.z1 ?? 6) + 2.4, R.x, R.z + (R.z1 ?? 6)); } catch (e) {}
    try { const P = H.jobs?.PIZZA_PAD; if (P) add('pizza', '🍕 Pizzeria', P.x, P.z + 1.6, P.x, P.z - 6); } catch (e) {}
    try { if (H.gym?.GYM) { const G = H.gym.GYM, dx = -14.75; add('gym', '🏋️ Kuntosali', dx, G.z1 + 2.2, dx, G.z1); } } catch (e) {}
    try { (H.gym?.yards?.() || []).forEach((y, k) => { if (Number.isFinite(y.hx)) add('yard' + k, '💪 Pihasali – ' + nameOf(y.home ?? k), y.hx + 9, y.hz + 12, y.hx + 9, y.hz + 8); }); } catch (e) {}
    try { const A = H.plane?.HOME; if (A) add('airport', '✈️ Lentokenttä', A.x, A.z + Math.min(A.R || 8, 14) + 2, A.x, A.z); } catch (e) {}
    add('kikka', '🤸 Kikkailurata', 0, 57.5, 0, 62);
    try { const K = H.palikka; if (K && Number.isFinite(K.OX)) add('palikka', '🧱 Palikkamaa', K.OX + K.NX / 2, K.OZ + K.NZ + 3, K.OX + K.NX / 2, K.OZ + K.NZ); } catch (e) {}
    try { const S = H.shop?.SHOP; if (S) add('shop', '🎩 Hattukauppa', S.x, S.z + 3.5, S.x, S.z - 2); } catch (e) {}
    try { const B = H.jobs?.BALLOON_STAND; if (B) add('balloon', '🎈 Ilmapallokoju', B.x, B.z + 3, B.x, B.z); } catch (e) {}
    try { const C = H.circus?.OUT; if (C) add('circus', '🎪 Sirkus', C.x, C.z + 8.4, C.x, C.z + 7); } catch (e) {}
    try {
      (H.mapMarkers || []).forEach((m, k) => {
        if (!m || out.some(o => o.label === m.label || Math.hypot(o.face.x - m.x, o.face.z - m.z) < 4)) return;
        add('mk' + k, m.label || 'Paikka', m.x, m.z + 4, m.x, m.z);
      });
    } catch (e) {}
    return out;
  }

  function okSpot(x, z, p) {
    try {
      if (H.teleport?.walkable && !H.teleport.walkable(x, z, p)) return false;
      if (H.blocked(x, z, 0, 0.8) || H.blocked(x, z, 1.0, 0.8)) return false;
      if (H.inFootprint && H.inFootprint(x, z, 0.5)) return false;
      return true;
    } catch (e) { return false; }
  }
  /** Vapaa kohta oven edestä: renkaat ulospäin, ensin poispäin ovesta. */
  function spotFor(e, p) {
    const ax = e.t.x - e.face.x, az = e.t.z - e.face.z, a0 = Math.atan2(az, ax);
    for (const r of [0, 0.7, 1.4, 2.1, 2.8, 3.6, 4.5, 5.5, 6.5, 8, 10]) {
      const n = r === 0 ? 1 : 16;
      for (let k = 0; k < n; k++) {
        const s = k === 0 ? 0 : (k % 2 ? 1 : -1) * Math.ceil(k / 2);
        const a = a0 + s * (Math.PI * 2 / 16);
        const x = e.t.x + Math.cos(a) * r, z = e.t.z + Math.sin(a) * r;
        if (okSpot(x, z, p)) return { x, z, yaw: Math.atan2(-(e.face.x - x), -(e.face.z - z)) };
      }
    }
    return null;
  }

  function exitAll(p) {
    const i = p.index;
    try { if (H.homes?.seated?.(i)) H.homes.stand(i); } catch (e) {}
    try {
      if (p.car != null) {
        const c = H.cars[p.car];
        if (c) { c.occupied = null; c.speed = 0; c.vx = c.vz = 0; }
        p.car = null; p.firstPerson = false; p.air = 'none'; p.grounded = true;
        if (p.seat) p.seat.visible = false; if (p.chute) p.chute.visible = false;
      }
    } catch (e) {}
    try { if (H.circus?.inside?.(i)) H.circus.leave(p); } catch (e) {}
    try { if (H.hatch?.inside?.(i)) H.hatch.leave(p); } catch (e) {}
    try { if (H.salaluola?.inside?.(i)) H.salaluola.exit(i); } catch (e) {}
    try { if (H.gym?.inBase?.(i)) H.gym.leaveBase(i); } catch (e) {}
    try { if ((H.plane?.aboard?.() || []).includes(i)) H.plane.leave(p); } catch (e) {}
  }

  /** Teleporttaa pelaajan i paikkaan id (tai entry). Palauttaa {x,z,yaw} tai null. */
  function go(i, id) {
    const p = H.players[i]; if (!p) return null;
    const e = typeof id === 'object' ? id : entries().find(o => o.id === id);
    if (!e) return null;
    if (p.moon || p.rocket || p._bodyId) { H.toast?.(i, 'Teleportti toimii vain Maan saarella', true); return null; }
    if (H.plane?.flying?.() && (H.plane.aboard() || []).includes(i)) { H.toast?.(i, 'Ei lennon aikana', true); return null; }
    exitAll(p);
    const s = spotFor(e, p);
    if (!s) { H.toast?.(i, 'Ei vapaata paikkaa oven edessä', true); return null; }
    const gy = H.game?.groundHeight?.(s.x, s.z) ?? 0;
    p.pos.set(s.x, gy + 0.12, s.z); p.yaw = s.yaw;
    p.vx = p.vz = p.vy = 0; p.speed = 0; p.camS = null; p.moon = false;
    if (H.teleport?.state?.().open && H.teleport.state().owner === i) H.teleport.close();
    H.toast?.(i, '✨ ' + e.label);
    H.beep?.(660, 0.12, 'sine', 0.06);
    H.emit?.('placeTeleport', i, e.id);
    return s;
  }

  // ---------- käyttöliittymä kartan vieressä ----------
  const touchy = () => { try { return !!(H.touchMode ? H.touchMode() : (H.touch?.coarse?.())); } catch (e) { return false; } };
  function hintText(i) {
    if (touchy()) return 'Napauta paikkaa listasta tai kartalta. ✕ sulkee.';
    const d = H.devices?.[i] || {}, pad = d.pad != null && window.HYYTE_PAD?.connected?.(i);
    const kb = d.kb === 'arrows' ? '↑↓ + Enter' : '↑↓ tai W/S + Enter';
    return (pad ? 'Tatti ↑↓ + A valitsee, Y = vapaa kartta, B sulkee. ' : '') + 'Näppäimistö: ' + kb + ', Esc sulkee. Hiiri: klikkaa listaa tai karttaa.';
  }
  function render() {
    if (!ui) return;
    ui.items.forEach((b, k) => b.classList.toggle('sel', k === ui.sel && ui.mode === 'list'));
    const b = ui.items[ui.sel]; if (b && b.scrollIntoView) try { b.scrollIntoView({ block: 'nearest' }); } catch (e) {}
  }
  function attach(p) {
    const el = document.getElementById('hyyte-tp-map'); if (!el || !p) return;
    const box = el.querySelector('.box'); if (!box) return;
    const list = entries();
    const st = document.createElement('style');
    st.textContent = `#hyyte-tp-map .box{color:#212529;display:flex;flex-wrap:wrap;gap:10px;align-items:flex-start;max-width:96%;max-height:96%;overflow:auto}
      #hyyte-tp-map h2{flex-basis:100%}
      #hyyte-tp-map canvas{width:min(520px,70vmin);height:min(520px,70vmin)}
      #hyyte-tp-map .tp-list{display:flex;flex-direction:column;gap:5px;width:250px;max-height:min(520px,70vmin);overflow-y:auto;padding:2px}
      #hyyte-tp-map .tp-list button{font:600 15px system-ui,sans-serif;text-align:left;padding:8px 10px;border-radius:10px;border:2px solid #dee2e6;background:#f8f9fa;color:#212529;cursor:pointer;min-height:40px}
      #hyyte-tp-map .tp-list button.sel{border-color:#7950f2;background:#e5dbff}
      #hyyte-tp-map .tp-close{position:absolute;right:10px;top:8px;font:700 18px system-ui;border-radius:10px;border:0;background:#ffe3e3;color:#c92a2a;min-width:44px;min-height:40px}
      #hyyte-tp-map .box{position:relative}
      #hyyte-tp-map .hint{flex-basis:100%}
      #hyyte-tp-map.touch .tp-list button{min-height:56px;font-size:18px}
      #hyyte-tp-map.touch .tp-close{min-width:60px;min-height:56px}
      #hyyte-tp-map.split{inset:auto}`;
    el.appendChild(st);
    const col = document.createElement('div'); col.className = 'tp-list'; col.setAttribute('role', 'listbox');
    const items = list.map((e, k) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = e.label; b.dataset.id = e.id;
      b.addEventListener('pointerenter', () => { if (ui) { ui.sel = k; ui.mode = 'list'; render(); } });
      b.addEventListener('click', (ev) => { ev.stopPropagation(); go(p.index, e); });
      col.appendChild(b); return b;
    });
    const cv = box.querySelector('canvas');
    cv.after(col);
    const x = document.createElement('button'); x.className = 'tp-close'; x.type = 'button'; x.textContent = '✕'; x.title = 'Sulje';
    x.addEventListener('click', (ev) => { ev.stopPropagation(); H.teleport.close(); });
    box.appendChild(x);
    const h = box.querySelector('.hint'); if (h) h.textContent = hintText(p.index);
    if (touchy()) el.classList.add('touch');
    // jaettu ruutu: kartta avautuu oman ruudun päälle
    try {
      if ((H.players || []).length > 1 && H.vpRect) {
        const r = H.vpRect(p.index);
        if (r && r.width > 100) {
          el.classList.add('split');
          Object.assign(el.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
          cv.style.width = cv.style.height = Math.max(160, Math.min(520, Math.min(r.width - 300, r.height - 120))) + 'px';
          col.style.maxHeight = Math.max(160, r.height - 110) + 'px';
        }
      }
    } catch (e) {}
    ui = { p, el, list, items, sel: 0, mode: 'list', rep: 0, prevA: true, prevB: true, prevY: true };
    // nykyistä sijaintia lähin paikka valmiiksi valituksi
    let best = 1e9; list.forEach((e, k) => { const d = Math.hypot(e.t.x - p.pos.x, e.t.z - p.pos.z); if (d < best) { best = d; ui.sel = k; } });
    render();
  }
  function detach() { ui = null; }
  function move(d) { if (!ui || !ui.items.length) return; ui.mode = 'list'; ui.sel = (ui.sel + d + ui.items.length) % ui.items.length; render(); H.beep?.(520, 0.03, 'sine', 0.02); }
  function choose() { if (!ui) return null; const e = ui.list[ui.sel]; return e ? go(ui.p.index, e) : null; }

  // näppäimistö: nuolet/WS + Enter/Space/E, Esc/Backspace sulkee
  window.addEventListener('keydown', (ev) => {
    if (!ui || !document.getElementById('hyyte-tp-map')) return;
    const c = ev.code;
    if (c === 'ArrowUp' || c === 'KeyW') move(-1);
    else if (c === 'ArrowDown' || c === 'KeyS') move(1);
    else if (c === 'Enter' || c === 'NumpadEnter' || c === 'Space' || c === 'KeyE') choose();
    else if (c === 'Escape' || c === 'Backspace') H.teleport.close();
    else return;
    ev.preventDefault(); ev.stopPropagation();
  }, true);

  /** Kutsutaan teleporttikartan tickistä. true = lista hoiti syötteen (kartan risti ei liiku). */
  function tick(p, dt, A, B) {
    if (!ui || ui.p !== p) return false;
    let f = 0, Y = false;
    try {
      const P = window.HYYTE_PAD, st = P && P.state && P.state(p.index);
      // HYYTE_PAD.state: jump = A, drift = B, eat = Y, camIn/camOut = ristiohjain ↑/↓
      if (st) { f = st.f || 0; Y = !!st.eat; if (st.camIn) f = 1; if (st.camOut) f = -1; A = A || !!st.jump; B = B || !!st.drift; }
    } catch (e) {}
    if (Y && !ui.prevY) { ui.mode = ui.mode === 'list' ? 'map' : 'list'; render(); }
    ui.prevY = Y;
    if (ui.mode !== 'list') { ui.prevA = A; ui.prevB = B; return false; }
    const now = performance.now();
    if (Math.abs(f) > 0.5) { if (now > ui.rep) { move(f > 0 ? -1 : 1); ui.rep = now + (ui.rep ? 230 : 380); } }
    else ui.rep = 0;
    if (A && !ui.prevA) choose();
    else if (B && !ui.prevB) H.teleport.close();
    if (ui) { ui.prevA = A; ui.prevB = B; }
    return true;
  }
  function draw(ctx, w2m, w, h) {
    if (!ui) return;
    ctx.font = '600 12px system-ui,sans-serif';
    ui.list.forEach((e, k) => {
      const m = w2m(e.face.x, e.face.z, w, h), sel = k === ui.sel && ui.mode === 'list';
      ctx.fillStyle = sel ? '#7950f2' : 'rgba(33,37,41,.55)';
      ctx.beginPath(); ctx.arc(m.mx, m.my, sel ? 8 : 4, 0, Math.PI * 2); ctx.fill();
      if (sel) { ctx.fillStyle = '#212529'; ctx.fillText(e.label, Math.min(w - 150, m.mx + 10), m.my - 8); }
    });
  }

  // avaa kartta näppäimellä (M / NumpadDivide)
  H.onUpdate(() => {
    if (!H.players?.length || document.getElementById('hyyte-tp-map')) return;
    if (document.querySelector('.menu-confirm.open, .hyyte-tv-ov.open')) return;
    for (let i = 0; i < H.players.length; i++) {
      const d = H.devices?.[i]; if (!d || !d.kb) continue;
      const code = d.kb === 'arrows' ? 'NumpadDivide' : 'KeyM';
      if (H.keyPressed?.(code) && !H.homes?.seated?.(i)) { H.teleport?.open?.(H.players[i]); break; }
    }
  });

  H.places = { entries, spotFor, okSpot, go, attach, detach, tick, draw, move, choose, get ui() { return ui && { owner: ui.p.index, sel: ui.sel, mode: ui.mode, n: ui.items.length, id: ui.list[ui.sel]?.id }; } };
  H.define?.('places', H.places);
})();
