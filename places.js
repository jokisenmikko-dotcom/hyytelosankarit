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
  /** 3.15.1: planeetta/kuu jolla pelaaja on (id) tai null (Maa). */
  /** 3.16: lentokohde (ei koti) */
  function destOf() { try { const d = H.plane?.dest?.(); return d && d !== 'koti' && H.plane.DESTS?.[d] ? d : null; } catch (e) { return null; } }
  function destEntries(id) {
    const D = H.plane.DESTS[id], out = [];
    const add = (eid, label, tx, tz, fx, fz) => { if ([tx, tz, fx, fz].every(Number.isFinite)) out.push({ id: eid, label, dest: id, t: { x: tx, z: tz }, face: { x: fx, z: fz } }); };
    const pad = H.plane.pad ? H.plane.pad() : D;
    add('pad', '✈️ Lentokone (laskeutumispaikka)', pad.x, pad.z + 8, pad.x, pad.z);
    try { (H.plane.acts?.() || []).forEach(a => add('act_' + a.id, a.label, a.x, a.z + (a.r || 2) + 1.2, a.x, a.z)); } catch (e) {}
    return out;
  }
  function bodyOf(p) {
    const id = p && (p._bodyId || (p.moon ? 'moon' : null));
    return id && H.bodies?.list?.[id] ? id : null;
  }
  /** 3.15.1: planeetan paikat: laskeutumispaikka/raketti, luolien suut, hauskat jutut. */
  function bodyEntries(id) {
    const out = [], B = H.bodies.list[id];
    const add = (eid, label, tx, tz, fx, fz) => { if ([tx, tz, fx, fz].every(Number.isFinite)) out.push({ id: eid, label, body: id, t: { x: tx, z: tz }, face: { x: fx, z: fz } }); };
    try {
      const pad = id === 'moon' ? H.moon?.pad?.() : H.bodies.pad?.(id);
      if (pad) add('pad', '🚀 Laskeutumispaikka (raketti)', pad.x, pad.z - 3.5, pad.x, pad.z);
    } catch (e) {}
    try {
      const mc = H.megacave319?.info?.(id);
      if (mc && mc.entry && mc.mouth) add('megacave', '🕳️ Megaluola (4 tasoa)', mc.entry.x, mc.entry.z, mc.mouth.x, mc.mouth.z);
    } catch (e) {}
    try { (H.planets315?.caves?.(id) || []).forEach((cv, k) => add('cave' + k, `🕳️ Luola ${cv.len} m`, cv.entry.x, cv.entry.z, cv.mouth.x, cv.mouth.z)); } catch (e) {}
    try { (H.planets315?.worlds?.()[id]?.fun || []).forEach((f, k) => add('fun' + k, '🎪 ' + f.name, f.x, f.z + 3.2, f.x, f.z)); } catch (e) {}
    return out;
  }
  /** Paikat: { id, label, t:{x,z} (oven edusta), face:{x,z} (ovi) } */
  function entries(p) {
    const bid = bodyOf(p);
    if (bid) return bodyEntries(bid);
    const did = destOf();
    if (did && p && Math.hypot(p.pos.x - H.plane.DESTS[did].x, p.pos.z - H.plane.DESTS[did].z) < (H.plane.DESTS[did].R || 70) + 40) return destEntries(did);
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
    try {
      const homes = H.homes?.list?.() || [];
      if (H.gym?.GYM && !H.challenge && homes.length) {
        const G = H.gym.GYM;
        homes.forEach((h, k) => {
          const dx = h.x - 14.75, dz = h.z + G.z1;
          const lbl = homes.length === 1 ? '🏋️ Kuntosali' : '🏋️ Kuntosali – ' + nameOf(h.i ?? k);
          add(k === 0 ? 'gym' : 'gym' + k, lbl, dx, dz + 3.2, dx, dz);
        });
      }
    } catch (e) {}
    try { (H.gym?.yards?.() || []).forEach((y, k) => { if (Number.isFinite(y.hx)) add('yard' + k, '💪 Pihasali – ' + nameOf(y.home ?? k), y.hx + 9, y.hz + 12, y.hx + 9, y.hz + 8); }); } catch (e) {}
    try { const A = H.plane?.HOME; if (A) add('airport', '✈️ Lentokenttä', A.x, A.z + Math.min(A.R || 8, 14) + 2, A.x, A.z); } catch (e) {}
    add('kikka', '🤸 Kikkailurata', 0, 57.5, 0, 62);
    try { const PZ = H.palapeli?.STALL; if (PZ) add('palapeli', '🧩 Palapelikoju', PZ.x, PZ.z + 4.2, PZ.x, PZ.z); } catch (e) {}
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

  function goDest(p, e, i) {
    if (e.dest !== destOf()) return null;
    if ((H.plane?.aboard?.() || []).includes(i)) H.plane.leave(p);
    p.lock = false;
    const s = spotFor(e, p);
    if (!s) { H.toast?.(i, 'Ei vapaata paikkaa perillä', true); return null; }
    teleportFx(p);
    teleportFx(p);
    p.pos.set(s.x, 0.12, s.z); p.yaw = s.yaw;
    p.vx = p.vz = p.vy = 0; p.speed = 0; p.camS = null; p.enterLock = 0.4;
    if (H.teleport?.state?.().open && H.teleport.state().owner === i) H.teleport.close();
    H.toast?.(i, '✨ ' + e.label);
    H.beep?.(660, 0.12, 'sine', 0.06);
    return s;
  }

  /** 3.16: lyhyt kimalle + häivytys teleportissa */
  function teleportFx(p) {
    try {
      const st = document.querySelector('.stage'); const vp = st && (st.querySelector('.vp.v' + p.index) || st);
      if (vp) { const f = document.createElement('div'); f.className = 'hyyte-tpfx'; f.textContent = '✨'; vp.appendChild(f); setTimeout(() => f.remove(), 650); }
      const T = H.THREE; if (!T || !H.scene) return;
      const g = new T.Group();
      for (let k = 0; k < 14; k++) { const m = new T.Mesh(new T.SphereGeometry(0.12 + Math.random() * 0.1, 6, 5), new T.MeshStandardMaterial({ color: 0xfff3bf, emissive: 0xf6c445, emissiveIntensity: 2 })); const a = k / 14 * Math.PI * 2; m.position.set(Math.cos(a) * 0.8, 0.3 + Math.random() * 1.6, Math.sin(a) * 0.8); g.add(m); }
      g.position.copy(p.pos); H.scene.add(g);
      const t0 = performance.now();
      const step = () => { const u = (performance.now() - t0) / 600; g.rotation.y = u * 6; g.scale.setScalar(1 + u * 1.5); if (u < 1) requestAnimationFrame(step); else H.scene.remove(g); };
      requestAnimationFrame(step);
    } catch (e) {}
  }

  function goBody(p, e, i) {
    if (e.body !== bodyOf(p)) return null;
    if (p.lock && !H.planets315?.inCave?.(i) && !H.megacave319?.inside?.(i)) { H.toast?.(i, 'Ei nyt – odota hetki', true); return null; }
    try { if (H.planets315?.inCave?.(i)) H.planets315.leaveCave(i); } catch (er) {}
    try { if (H.megacave319?.inside?.(i)) H.megacave319.leave(i, true); } catch (er) {}
    const s = spotFor(e, p);
    if (!s) { H.toast?.(i, 'Ei vapaata paikkaa perillä', true); return null; }
    const gy = e.body === 'moon' ? (H.moon?.height?.(s.x, s.z) ?? 0) : 0;
    p.pos.set(s.x, gy + 0.12, s.z); p.yaw = s.yaw;
    p.vx = p.vz = p.vy = 0; p.speed = 0; p.camS = null; p.enterLock = 0.4;
    if (H.teleport?.state?.().open && H.teleport.state().owner === i) H.teleport.close();
    H.toast?.(i, '✨ ' + e.label);
    H.beep?.(660, 0.12, 'sine', 0.06);
    H.emit?.('placeTeleport', i, e.id);
    return s;
  }

  /** Teleporttaa pelaajan i paikkaan id (tai entry). Palauttaa {x,z,yaw} tai null. */
  function go(i, id) {
    const p = H.players[i]; if (!p) return null;
    const e = typeof id === 'object' ? id : entries(p).find(o => o.id === id);
    if (!e) return null;
    if (bodyOf(p)) return goBody(p, e, i);
    if (e.dest) return goDest(p, e, i);
    if (p.moon || p.rocket || p._bodyId) { H.toast?.(i, 'Teleportti toimii vain Maan saarella', true); return null; }
    if (H.plane?.flying?.() && (H.plane.aboard() || []).includes(i)) { H.toast?.(i, 'Ei lennon aikana', true); return null; }
    exitAll(p);
    const s = spotFor(e, p);
    if (!s) { H.toast?.(i, 'Ei vapaata paikkaa oven edessä', true); return null; }
    teleportFx(p);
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
    const list = entries(p);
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
      b.addEventListener('click', (ev) => { ev.stopPropagation(); const m = document.getElementById('hyyte-tp-map'); if (m && m._ghost) { m._ghost = false; return; } go(p.index, e); }); // 3.16: avaavan kosketusnapautuksen click ei valitse paikkaa
      col.appendChild(b); return b;
    });
    const cv = box.querySelector('canvas');
    cv.after(col);
    const x = document.createElement('button'); x.className = 'tp-close'; x.type = 'button'; x.textContent = '✕'; x.title = 'Sulje';
    x.addEventListener('click', (ev) => { ev.stopPropagation(); H.teleport.close(); });
    box.appendChild(x);
    const h = box.querySelector('.hint'); if (h) h.textContent = hintText(p.index);
    const bid = bodyOf(p), h2 = box.querySelector('h2');
    if (bid && h2) { const B = H.bodies.list[bid]; h2.textContent = `${B.emoji || '🪐'} ${B.name} – valitse paikka`; }
    else if (h2 && list.length && list[0].dest) { const D = H.plane.DESTS[list[0].dest]; h2.textContent = `${D.emoji || '✈️'} ${D.name} – valitse paikka`; }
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
    try {
      const an = document.createElement('style');
      an.textContent = `@keyframes hyyteMapIn{from{opacity:0;transform:scale(.86) translateY(18px)}to{opacity:1;transform:none}}
      @keyframes hyyteMapBg{from{opacity:0}to{opacity:1}}
      #hyyte-tp-map{animation:hyyteMapBg .22s ease-out}
      #hyyte-tp-map .box{animation:hyyteMapIn .26s cubic-bezier(.2,.9,.3,1.2)}
      #hyyte-tp-map.closing{animation:hyyteMapBg .18s ease-in reverse forwards}
      #hyyte-tp-map.closing .box{animation:hyyteMapIn .18s ease-in reverse forwards}
      #hyyte-tp-map .tp-list button.sel{outline:3px solid #f6c445;outline-offset:1px}
      .hyyte-tpfx{position:absolute;inset:0;z-index:6;display:flex;align-items:center;justify-content:center;font-size:64px;pointer-events:none;background:radial-gradient(circle,rgba(255,243,191,.85),rgba(151,117,250,.35) 45%,rgba(0,0,0,0) 75%);animation:hyyteFx .65s ease-out forwards}
      @keyframes hyyteFx{0%{opacity:0;transform:scale(.6)}25%{opacity:1}100%{opacity:0;transform:scale(1.4)}}
      .hyyte-mapbtn{position:absolute;z-index:4;left:12px;bottom:12px;padding:6px 12px;border-radius:12px;background:rgba(16,36,48,.78);border:2px solid #fff6e8;color:#fff;font:800 14px system-ui,sans-serif;pointer-events:none}
      .hyyte-mapbtn.p1.split{left:calc(50% + 16px)}
      .vp .hyyte-mapbtn{left:10px}`;
      el.appendChild(an);
      requestAnimationFrame(() => el.classList.add('shown'));
    } catch (e) {}
    ui = { p, el, list, items, sel: 0, mode: 'list', rep: 0, prevA: true, prevB: true, prevY: true };
    // nykyistä sijaintia lähin paikka valmiiksi valituksi
    let best = 1e9; list.forEach((e, k) => { const d = Math.hypot(e.t.x - p.pos.x, e.t.z - p.pos.z); if (d < best) { best = d; ui.sel = k; } });
    render();
  }
  function detach() {
    // 3.16: sulkeutumisanimaatio (elementti poistetaan heti, joten animoidaan klooni)
    try {
      const el = document.getElementById('hyyte-tp-map');
      if (el && ui) { const c = el.cloneNode(true); c.id = 'hyyte-tp-map-closing'; c.classList.add('closing'); c.style.pointerEvents = 'none'; el.parentNode.appendChild(c); setTimeout(() => c.remove(), 200);
        const st = document.createElement('style'); st.textContent = '#hyyte-tp-map-closing{position:fixed;inset:0;z-index:94;display:flex;align-items:center;justify-content:center;background:rgba(8,18,28,.55)} #hyyte-tp-map-closing .box{background:#fff;padding:10px 12px 14px;border-radius:14px}'; c.appendChild(st); }
    } catch (e) {}
    ui = null;
  }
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

  const tpPrev = [];
  // avaa kartta näppäimellä (M / NumpadDivide)
  H.onUpdate(() => {
    if (!H.players?.length || document.getElementById('hyyte-tp-map')) return;
    if (document.querySelector('.menu-confirm.open, .hyyte-tv-ov.open')) return;
    for (let i = 0; i < H.players.length; i++) {
      const d = H.devices?.[i]; if (!d || !d.kb) continue;
      const code = d.kb === 'arrows' ? 'NumpadDivide' : 'KeyM';
      if (H.keyPressed?.(code) && !H.homes?.seated?.(i)) { H.teleport?.open?.(H.players[i]); break; }
    }
    // PS5-ohjaimen kosketuslevy avaa kartan
    try {
      const P = window.HYYTE_PAD;
      for (let i = 0; P && i < H.players.length; i++) {
        const t = !!(P.connected(i) && P.state(i).touchpad);
        if (t && !tpPrev[i] && !H.homes?.seated?.(i) && !H.players[i].lock) { H.teleport?.open?.(H.players[i]); tpPrev[i] = t; break; }
        tpPrev[i] = t;
      }
    } catch (e) {}
  });

  H.places = { entries, bodyOf, spotFor, okSpot, go, attach, detach, tick, draw, move, choose, get ui() { return ui && { owner: ui.p.index, sel: ui.sel, mode: ui.mode, n: ui.items.length, id: ui.list[ui.sel]?.id }; } };
  H.define?.('places', H.places);

// ---------- 3.16: kartta kaikilla ohjaimilla ----------
(function mapButtons() {
  const hold = []; // per player { t0, opened }
  const consumed = H.mapViewConsumed = H.mapViewConsumed || [];
  const chips = [];
  function padKind(i) { try { const P = window.HYYTE_PAD; if (!P || !P.connected(i)) return null; const k = P.padOf(i); return P.kind ? null : null; } catch (e) { return null; } }
  function padName(i) {
    try { const P = window.HYYTE_PAD; const k = P.padOf(i); const l = P.pads()[k]; return l ? (l.kind === 'ps' ? 'ps' : 'xbox') : null; } catch (e) { return null; }
  }
  function touchy() { try { return !!(H.touchMode ? H.touchMode() : H.touch?.coarse?.()); } catch (e) { return false; } }
  function chipText(i) {
    const pk = padName(i);
    if (pk === 'ps') return '🗺️ Create (pito) tai kosketuslevy: kartta';
    if (pk === 'xbox') return '🗺️ View (pito): kartta';
    if (touchy()) return '🗺️ Kartta-nappi';
    const d = H.devices?.[i] || {};
    return d.kb === 'arrows' ? '🗺️ Numpad / : kartta' : '🗺️ M: kartta';
  }
  function canOpen(i) {
    const p = H.players[i]; if (!p || !H.running) return false;
    if (document.querySelector('.menu-confirm.open, .hyyte-tv-ov.open, #hyyte-wallet-wrap, .hyyte-menu-wrap')) return false;
    try { if (H.homes?.seated?.(i)) return false; } catch (e) {}
    if (p.plane || p.rocket || (p.lock && !H.planets315?.inCave?.(i))) return false;
    if (H.plane?.flying?.()) return false;
    return true;
  }
  function toggle(i) {
    const st = H.teleport?.state?.();
    if (st && st.open) { if (st.owner === i) H.teleport.close(); return; }
    if (!canOpen(i)) return;
    H.teleport.open(H.players[i]);
    H.beep?.(720, 0.08, 'sine', 0.05);
  }
  function chip(i, show) {
    const stage = document.querySelector('.stage'); if (!stage) return;
    let el = chips[i];
    if (!show) { if (el) el.style.display = 'none'; return; }
    if (!el || !el.isConnected) {
      el = chips[i] = document.createElement('div'); el.className = 'hyyte-mapbtn p' + i;
      if (!document.getElementById('hyyte-mapbtn-css')) { const s = document.createElement('style'); s.id = 'hyyte-mapbtn-css'; s.textContent = '.hyyte-mapbtn{position:absolute;z-index:4;left:12px;bottom:14px;padding:6px 12px;border-radius:12px;background:rgba(16,36,48,.78);border:2px solid #fff6e8;color:#fff;font:800 14px system-ui,sans-serif;pointer-events:none}.split2 .hyyte-mapbtn.p1{left:calc(50% + 16px)}'; document.head.appendChild(s); }
      (stage.querySelector('.vp.v' + i) || stage).appendChild(el);
    }
    // 2P: oma puolisko
    try { if ((H.players || []).length > 1 && H.vpRect) { const r = H.vpRect(i); if (r) { el.style.left = (r.left + 10) + 'px'; el.style.bottom = (window.innerHeight - r.top - r.height + 10) + 'px'; } } } catch (e) {}
    const t = chipText(i); if (el.textContent !== t) el.textContent = t;
    el.style.display = '';
  }
  H.onUpdate(() => {
    if (!H.players?.length) return;
    const now = performance.now();
    for (let i = 0; i < H.players.length; i++) {
      const p = H.players[i];
      let v = false, conn = false;
      try { const P = window.HYYTE_PAD; conn = !!(P && P.connected(i)); v = conn && !!P.state(i).wallet; } catch (e) {}
      const h = hold[i] || (hold[i] = { t0: 0, opened: false });
      if (v) {
        if (!h.t0) { h.t0 = now; h.opened = false; }
        if (!h.opened && now - h.t0 >= 550) { h.opened = true; consumed[i] = true; toggle(i); }
      } else h.t0 = 0;
      // kehotelappu
      const mapOpen = !!document.getElementById('hyyte-tp-map');
      let show = !mapOpen && !!H.running && p && !p.plane;
      try { if (H.homes?.seated?.(i)) show = false; } catch (e) {}
      if (touchy() && !conn) show = false; // kosketuksessa on jo Kartta-nappi
      if (p && p.car != null && !conn) show = show; 
      chip(i, show && !(p && p.lock && !H.planets315?.inCave?.(i)));
    }
  });
  H.mapButtons = { toggle, chipText, canOpen, hold };
})();
})();
