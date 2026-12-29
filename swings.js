// swings.js – 3.11: Kikkailuradan kaksi rautakeinua. Istu (Käytä), pumppaa vauhtia (eteen/taakse tai Hyppy), hyppää kyydistä Hypyllä.
(function () {
  const H = window.HYYTE;
  const T = () => H.THREE;
  const M = (c, o = {}) => new (T().MeshStandardMaterial)({ color: c, roughness: o.r ?? 0.4, metalness: o.m ?? 0.7 });
  const FRAME = { x: -20, z: 110 }, TOP = 2.9, LEN = 2.25;
  let active = false, seats = [], riding = Array(12).fill(null);

  function build() {
    const g = new (T().Group)(), iron = M(0x495057), red = M(0xc92a2a, { m: 0.2, r: 0.6 });
    const pipe = (x1, y1, z1, x2, y2, z2) => {
      const len = Math.hypot(x2 - x1, y2 - y1, z2 - z1);
      const o = new (T().Mesh)(new (T().CylinderGeometry)(0.07, 0.07, len, 8), iron);
      o.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
      const dx = x2 - x1, dy = y2 - y1, dz = z2 - z1;
      o.rotation.z = -Math.atan2(dx, dy); o.rotation.x = Math.atan2(dz, Math.hypot(dx, dy));
      g.add(o); return o;
    };
    // A-jalat kummassakin päässä (z = -3.2 / +3.2), yläputki z-suunnassa
    for (const z of [-3.2, 3.2]) { pipe(-1.3, 0, z, 0, TOP, z); pipe(1.3, 0, z, 0, TOP, z); H.obstacle(FRAME.x - 1.3, FRAME.z + z, 0.2, 3); H.obstacle(FRAME.x + 1.3, FRAME.z + z, 0.2, 3); }
    const top = new (T().Mesh)(new (T().CylinderGeometry)(0.09, 0.09, 6.6, 10), iron); top.rotation.x = Math.PI / 2; top.position.set(0, TOP, 0); g.add(top);
    [-1.4, 1.4].forEach((sz, k) => {
      const piv = new (T().Group)(); piv.position.set(0, TOP, sz); g.add(piv);
      for (const dz of [-0.28, 0.28]) { const ch = new (T().Mesh)(new (T().CylinderGeometry)(0.02, 0.02, LEN, 6), iron); ch.position.set(0, -LEN / 2, dz); piv.add(ch); }
      const seat = new (T().Mesh)(new (T().BoxGeometry)(0.5, 0.07, 0.7), red); seat.position.set(0, -LEN, 0); piv.add(seat);
      seats.push({ k, piv, x: FRAME.x, z: FRAME.z + sz, ang: 0, vel: 0, rider: -1, best: 0 });
    });
    const lab = H.makeLabel('🛝 Rautakeinut', { scale: 2.4, bg: '#495057' }); lab.position.set(0, TOP + 1.0, 0); g.add(lab);
    H.addObject(g, FRAME.x, 0, FRAME.z);
    H.addFootprint(FRAME.x - 1.6, FRAME.z - 3.6, FRAME.x + 1.6, FRAME.z + 3.6, 'swings');
  }
  function sit(p, s) {
    s.rider = p.index; riding[p.index] = { s, pumpF: 0, j: true, t: 0 };
    p.lock = true; p.lockHint = '🛝 Keinu: pidä tattia/nuolta = lisää vauhtia · Hyppy = hyppää pois';
    H.toast(p.index, '🛝 Keinuun! Pidä tattia/nuolta pohjassa, niin vauhti kasvaa.');
  }
  function leave(p, jump) {
    const r = riding[p.index]; if (!r) return; const s = r.s;
    riding[p.index] = null; s.rider = -1; p.lock = false; p.lockHint = null; p.enterLock = 0.4;
    const amp = Math.abs(s.ang) + Math.abs(s.vel) * 0.25;
    const fx = Math.sin(s.ang) >= 0 ? 1 : -1;
    const dist = jump ? Math.min(6, 1 + amp * 6) : 1.2;
    p.pos.set(s.x + fx * dist, 0, s.z); p.vy = jump ? 4 + amp * 3 : 0; p.speed = 0;
    if (jump && amp > 0.7) {
      const pts = amp > 1.05 ? 3 : 2;
      H.toast(p.index, `🛝 Huikea keinuhyppy ${dist.toFixed(1)} m!`);
      try { if (H.kikka?._award) H.kikka._award(p.index, 'swing', pts, { dist }, 'Keinuhyppy'); else H.emit?.('kikka', p.index, 'swing', pts, { dist }); } catch (e) {}
    }
    s.vel *= 0.5;
  }
  (H.ctxHints = H.ctxHints || []).push(i => {
    if (riding[i]) return 'Hyppää';
    const p = H.players[i]; if (!p || p.car != null) return null;
    return seats.some(s => s.rider < 0 && Math.hypot(p.pos.x - s.x, p.pos.z - s.z) < 1.6) ? 'Keinu' : null;
  });
  H.onStart(() => {
    active = !H.challenge; seats = []; riding = Array(12).fill(null);
    if (active) try { build(); } catch (e) { console.warn('swings', e); }
  });
  H.onStop(() => { active = false; seats = []; });
  H.onUpdate((dt) => {
    if (!active) return;
    for (const s of seats) {
      const r = s.rider >= 0 ? riding[s.rider] : null, p = r ? H.players[s.rider] : null;
      let pump = 0;
      if (p) {
        const inp = H.input(s.rider) || {};
        const f = inp.f > 0.4 ? 1 : inp.f < -0.4 ? -1 : 0;
        // pumppaa: tatti/nuoli mihin suuntaan tahansa lisää vauhtia liikkeen suuntaan (helppo lapsille)
        if (f || Math.abs(inp.turn || 0) > 0.4) pump = 1.9 * Math.sign(s.vel || 1);
        const j = !!inp.jump;
        if (j && !r.j && r.t > 0.5) { leave(p, true); r.j = j; continue; }
        if (inp.interact && r.t > 0.5 && H.pressed(s.rider, 'interact')) { leave(p, false); continue; }
        r.j = j; r.t += dt;
      }
      s.vel += (-9.8 / LEN * Math.sin(s.ang) + pump * Math.cos(s.ang)) * dt;
      s.vel *= Math.exp(-(p ? 0.08 : 0.6) * dt);
      s.ang = Math.max(-1.25, Math.min(1.25, s.ang + s.vel * dt));
      s.piv.rotation.z = s.ang;
      s.best = Math.max(s.best, Math.abs(s.ang));
      if (p) {
        const x = s.x + Math.sin(s.ang) * LEN, y = TOP - Math.cos(s.ang) * LEN - 0.25;
        p.pos.set(x, Math.max(0, y), s.z); p.yaw = -Math.PI / 2; p.speed = 0; p.vy = 0;
      }
    }
    for (const p of H.players) {
      const i = p.index; if (riding[i] || p.lock || p.car != null || (p.enterLock || 0) > 0) continue;
      const s = seats.find(s => s.rider < 0 && Math.hypot(p.pos.x - s.x, p.pos.z - s.z) < 1.6);
      if (s && H.pressed(i, 'interact')) sit(p, s);
    }
  });
  H.swings = { FRAME, seats: () => seats.map(s => ({ x: s.x, z: s.z, ang: s.ang, vel: s.vel, rider: s.rider, best: s.best })), sit: (i, k) => sit(H.players[i], seats[k]), leave: (i, j) => leave(H.players[i], j), riding: i => !!riding[i], _seat: k => seats[k] };
  H.define?.('swings', H.swings);
})();
