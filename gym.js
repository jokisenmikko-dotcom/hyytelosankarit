// gym.js – 3.11: kodin kuntosali (talon vieressä) + takapihan pallopelit (jalkapallo, koripallo, heittopaikka)
// ja kellarin kuntosali (portaat kotisalista). Pisteet stats.js:ään ('sport').
(function () {
  const H = window.HYYTE;
  const T = () => H.THREE;
  const M = (c, o = {}) => new (T().MeshStandardMaterial)({ color: c, roughness: o.r ?? 0.8, metalness: o.m ?? 0, emissive: o.e ?? 0, emissiveIntensity: o.ei ?? 0 });
  const GYM = { x0: -21, x1: -9, z0: -5, z1: 5 }, YARD = { x0: -6, x1: 18, z0: -18, z1: -7 };
  const BASE = { x: 1200, z: -600, W: 24, D: 18 };
  const STATIONS = [
    { id: 'penkki', name: 'Penkkipunnerrus', emoji: '🏋️', lx: -18.5, lz: -2.5 },
    { id: 'matto', name: 'Juoksumatto', emoji: '🏃', lx: -12, lz: -2.5 },
    { id: 'saekki', name: 'Nyrkkeilysäkki', emoji: '🥊', lx: -18.5, lz: 2.2 },
  ];
  const BSTATIONS = [
    { id: 'penkki', name: 'Penkkipunnerrus', emoji: '🏋️', lx: -8, lz: -5 },
    { id: 'matto', name: 'Juoksumatto', emoji: '🏃', lx: -3, lz: -5 },
    { id: 'saekki', name: 'Nyrkkeilysäkki', emoji: '🥊', lx: 2, lz: -5 },
    { id: 'koysi', name: 'Kiipeilyköysi', emoji: '🧗', lx: 7, lz: -5 },
    { id: 'soutu', name: 'Soutulaite', emoji: '🚣', lx: -8, lz: 3 },
    { id: 'renkaat', name: 'Voimistelurenkaat', emoji: '⭕', lx: 7, lz: 3 },
  ];
  let active = false, yards = [], stations = [], stairs = [], baseBuilt = false, inBase = Array(12).fill(null);
  let work = Array(12).fill(null), cd = new Map(), aim = Array(12).fill(null), sess = [];
  const fresh = () => ({ goals: 0, hoops: 0, throws: 0, gym: 0, pts: 0 });

  const box = (w, h, d, m, x, y, z, p) => { const o = new (T().Mesh)(new (T().BoxGeometry)(w, h, d), m); o.position.set(x, y, z); p && p.add(o); return o; };
  const cyl = (r, h, m, x, y, z, p, rx) => { const o = new (T().Mesh)(new (T().CylinderGeometry)(r, r, h, 10), m); o.position.set(x, y, z); if (rx) o.rotation[rx] = Math.PI / 2; p && p.add(o); return o; };
  const ball = (r, c) => new (T().Mesh)(new (T().SphereGeometry)(r, 14, 10), M(c, { r: 0.5 }));
  const onFoot = p => p && p.car == null && !p.rocket && !p.lock;
  const fwd = p => ({ x: -Math.sin(p.yaw), z: -Math.cos(p.yaw) });
  const near = (p, x, z, r) => Math.hypot(p.pos.x - x, p.pos.z - z) < r;

  function award(i, kind, pts, msg) {
    const s = sess[i] || (sess[i] = fresh());
    if (kind === 'goal') s.goals++; else if (kind === 'hoop') s.hoops++; else if (kind === 'throw') s.throws += pts; else if (kind === 'gym') s.gym++;
    s.pts += pts;
    H.toast(i, msg + (pts ? ` +${pts} p` : ''));
    H.beep(784, 0.1, 'triangle', 0.05); setTimeout(() => H.beep(1175, 0.12, 'triangle', 0.05), 100);
    H.emit?.('sport', i, kind, pts, {});
  }
  function tire(i, n) { try { if (H.hunger) H.hunger.set(i, H.hunger.get(i) - n); } catch (e) {} }

  // ---------- rakennukset ----------
  function gymHall(hx, hz, i) {
    const g = new (T().Group)();
    const wallM = M(0x74c0fc), floorM = M(0x495057, { r: 0.95 }), trim = M(0xf8f9fa);
    box(GYM.x1 - GYM.x0, 0.06, GYM.z1 - GYM.z0, floorM, (GYM.x0 + GYM.x1) / 2, 0.03, 0, g);
    const seg = (x1, z1, x2, z2) => {
      const len = Math.hypot(x2 - x1, z2 - z1), alongX = Math.abs(z1 - z2) < 1e-3;
      box(alongX ? len : 0.3, 3, alongX ? 0.3 : len, wallM, (x1 + x2) / 2, 1.5, (z1 + z2) / 2, g);
      H.addWallSeg(hx + x1, hz + z1, hx + x2, hz + z2, 3, 0.3, 'gym');
    };
    seg(GYM.x0, GYM.z0, GYM.x1, GYM.z0); seg(GYM.x0, GYM.z0, GYM.x0, GYM.z1); seg(GYM.x1, GYM.z0, GYM.x1, GYM.z1);
    seg(GYM.x0, GYM.z1, -16.5, GYM.z1); seg(-13, GYM.z1, GYM.x1, GYM.z1); // ovi etelään
    box(12.3, 0.25, 0.35, trim, -15, 3.05, GYM.z1, g);
    const lab = H.makeLabel(`💪 Kuntosali P${i + 1}`, { scale: 2.6, bg: '#1864ab' }); lab.position.set(-15, 3.9, GYM.z1 + 0.3); g.add(lab);
    buildStations(g, hx, hz, STATIONS, 'home' + i);
    // portaat kellariin (luoteiskulma)
    box(2.2, 0.05, 2.2, M(0x212529), -12.2, 0.07, 2.6, g);
    for (let k = 0; k < 4; k++) box(1.8, 0.08, 0.4, M(0xadb5bd), -12.2, 0.09, 1.9 + k * 0.45, g);
    const sl = H.makeLabel('🪜 Kellarin kuntosali', { scale: 1.8, bg: '#495057' }); sl.position.set(-12.2, 2.2, 2.6); g.add(sl);
    stairs.push({ home: i, x: hx - 12.2, z: hz + 2.6 });
    H.addObject(g, hx, 0, hz);
  }
  function buildStations(g, ox, oz, list, where) {
    const metal = M(0x868e96, { m: 0.6, r: 0.35 }), pad = M(0xe03131), blk = M(0x212529);
    list.forEach(s => {
      const x = s.lx, z = s.lz;
      if (s.id === 'penkki') { box(0.6, 0.45, 1.6, pad, x, 0.35, z, g); cyl(0.04, 1.8, metal, x, 1.15, z - 0.5, g, 'z'); box(0.12, 0.42, 0.42, blk, x - 0.9, 1.15, z - 0.5, g); box(0.12, 0.42, 0.42, blk, x + 0.9, 1.15, z - 0.5, g); }
      else if (s.id === 'matto') { box(0.9, 0.2, 2.0, blk, x, 0.12, z, g); box(0.1, 1.2, 0.1, metal, x - 0.4, 0.7, z - 0.9, g); box(0.1, 1.2, 0.1, metal, x + 0.4, 0.7, z - 0.9, g); box(0.9, 0.1, 0.3, metal, x, 1.3, z - 0.9, g); }
      else if (s.id === 'saekki') { cyl(0.32, 1.2, pad, x, 1.4, z, g); box(0.05, 0.9, 0.05, metal, x, 2.45, z, g); }
      else if (s.id === 'koysi') { cyl(0.05, 3.4, M(0xc9a227), x, 1.8, z, g); }
      else if (s.id === 'soutu') { box(0.4, 0.2, 2.0, metal, x, 0.2, z, g); box(0.5, 0.15, 0.5, pad, x, 0.38, z + 0.3, g); }
      else if (s.id === 'renkaat') { const t = new (T().Mesh)(new (T().TorusGeometry)(0.2, 0.04, 6, 14), metal); t.position.set(x - 0.3, 1.8, z); g.add(t); const t2 = t.clone(); t2.position.x = x + 0.3; g.add(t2); }
      const lb = H.makeLabel(s.emoji + ' ' + s.name, { scale: 1.5, bg: '#343a40' }); lb.position.set(x, 2.4, z); g.add(lb);
      H.obstacle(ox + x, oz + z, 0.55, 1.2);
      stations.push({ ...s, x: ox + x, z: oz + z, where });
    });
  }
  function yard(hx, hz, i) {
    const g = new (T().Group)();
    const cx = (YARD.x0 + YARD.x1) / 2, cz = (YARD.z0 + YARD.z1) / 2;
    box(YARD.x1 - YARD.x0, 0.04, YARD.z1 - YARD.z0, M(0x40c057, { r: 1 }), cx, 0.02, cz, g);
    const line = M(0xffffff);
    box(YARD.x1 - YARD.x0, 0.05, 0.12, line, cx, 0.045, YARD.z0 + 0.1, g); box(YARD.x1 - YARD.x0, 0.05, 0.12, line, cx, 0.045, YARD.z1 - 0.1, g);
    box(0.12, 0.05, YARD.z1 - YARD.z0, line, cx, 0.045, cz, g);
    // jalkapallomaali (länsipää)
    const gz0 = cz - 2.5, gz1 = cz + 2.5, white = M(0xf8f9fa);
    box(0.15, 2, 0.15, white, YARD.x0 + 0.2, 1, gz0, g); box(0.15, 2, 0.15, white, YARD.x0 + 0.2, 1, gz1, g); box(0.15, 0.15, 5.1, white, YARD.x0 + 0.2, 2, cz, g);
    const net = new (T().Mesh)(new (T().PlaneGeometry)(5, 2), new (T().MeshStandardMaterial)({ color: 0xffffff, transparent: true, opacity: 0.35, side: 2 }));
    net.rotation.y = Math.PI / 2; net.position.set(YARD.x0 - 0.4, 1, cz); g.add(net);
    H.obstacle(hx + YARD.x0 + 0.2, hz + gz0, 0.2, 2); H.obstacle(hx + YARD.x0 + 0.2, hz + gz1, 0.2, 2);
    // koripallokori (itäpää)
    const hoop = { x: YARD.x1 - 1.1, z: cz };
    box(0.18, 3.4, 0.18, M(0x495057), YARD.x1 - 0.3, 1.7, cz, g);
    box(0.1, 1.1, 1.7, white, YARD.x1 - 0.5, 3.45, cz, g);
    const rim = new (T().Mesh)(new (T().TorusGeometry)(0.3, 0.03, 6, 16), M(0xff6b00, { e: 0xff6b00, ei: 0.2 })); rim.rotation.x = Math.PI / 2; rim.position.set(hoop.x, 3.05, hoop.z); g.add(rim);
    H.obstacle(hx + YARD.x1 - 0.3, hz + cz, 0.25, 3.4);
    // heittopaikka: heittoviiva + maalitaulu pohjoisreunassa
    const tx = 2, tz = YARD.z0 + 0.4;
    box(0.12, 2.0, 0.12, M(0x8f5420), tx, 1, tz, g);
    [[1.0, 0xf8f9fa], [0.7, 0x1c7ed6], [0.42, 0xe03131], [0.16, 0xfcc419]].forEach(([r, c], k) => {
      const d = new (T().Mesh)(new (T().CircleGeometry)(r, 24), M(c)); d.position.set(tx, 1.6, tz + 0.08 + k * 0.01); g.add(d);
    });
    box(2.4, 0.06, 0.15, M(0xfcc419), tx, 0.05, YARD.z1 - 1.2, g);
    const fl = H.makeLabel('⚽ Maali', { scale: 1.6, bg: '#2b8a3e' }); fl.position.set(YARD.x0 + 0.2, 2.8, cz); g.add(fl);
    const bl = H.makeLabel('🏀 Kori', { scale: 1.6, bg: '#e8590c' }); bl.position.set(YARD.x1 - 0.5, 4.4, cz); g.add(bl);
    const tl = H.makeLabel('🎯 Heittopaikka', { scale: 1.6, bg: '#c92a2a' }); tl.position.set(tx, 2.9, tz); g.add(tl);
    H.addObject(g, hx, 0, hz);
    const fb = ball(0.22, 0xffffff); const bb = ball(0.24, 0xe8590c); const tb = ball(0.12, 0xfcc419); tb.visible = false;
    H.addObject(fb, hx + cx + 4, 0.22, hz + cz); H.addObject(bb, hx + hoop.x - 4, 0.24, hz + cz - 2); H.addObject(tb, 0, 0, 0);
    yards.push({
      home: i, hx, hz, g, x0: hx + YARD.x0, x1: hx + YARD.x1, z0: hz + YARD.z0, z1: hz + YARD.z1, cx: hx + cx, cz: hz + cz,
      goal: { x: hx + YARD.x0 + 0.2, z0: hz + gz0, z1: hz + gz1 },
      fb: { m: fb, x: hx + cx + 4, z: hz + cz, y: 0, vx: 0, vz: 0, vy: 0, last: -1, reset: 0 },
      bb: { m: bb, x: hx + hoop.x - 4, z: hz + cz - 2, holder: -1, fly: null },
      hoop: { x: hx + hoop.x, z: hz + hoop.z },
      thr: { x: hx + tx, z: hz + YARD.z1 - 1.2, tx: hx + tx, tz: hz + tz, m: tb, fly: null },
    });
  }
  function buildBase() {
    if (baseBuilt) return; baseBuilt = true;
    const g = new (T().Group)(), W = BASE.W, D = BASE.D;
    box(W, 0.1, D, M(0x5f3dc4, { r: 0.9 }), 0, -0.05, 0, g);
    box(W, 0.1, D, M(0x343a40), 0, 3.6, 0, g);
    const wm = M(0xced4da);
    const lw = (x1, z1, x2, z2) => { const alongX = Math.abs(z1 - z2) < 1e-3, len = Math.hypot(x2 - x1, z2 - z1); box(alongX ? len : 0.4, 3.6, alongX ? 0.4 : len, wm, (x1 + x2) / 2, 1.8, (z1 + z2) / 2, g); H.addWallSeg(BASE.x + x1, BASE.z + z1, BASE.x + x2, BASE.z + z2, 3.6, 0.4, 'gymbase'); };
    lw(-W / 2, -D / 2, W / 2, -D / 2); lw(-W / 2, D / 2, W / 2, D / 2); lw(-W / 2, -D / 2, -W / 2, D / 2); lw(W / 2, -D / 2, W / 2, D / 2);
    const L = new (T().PointLight)(0xfff3bf, 1.6, 30, 1.6); L.position.set(0, 3.2, 0); g.add(L);
    const L2 = new (T().PointLight)(0xd0ebff, 1.1, 24, 1.6); L2.position.set(-7, 3.2, 4); g.add(L2);
    const lab = H.makeLabel('🏋️ Kellarin kuntosali', { scale: 3.0, bg: '#5f3dc4' }); lab.position.set(0, 3.0, -D / 2 + 0.6); g.add(lab);
    // peili + matot
    box(8, 2, 0.06, M(0xe7f5ff, { m: 0.8, r: 0.1 }), 0, 1.4, -D / 2 + 0.25, g);
    box(5, 0.04, 3, M(0x1c7ed6), 0, 0.02, 3, g);
    buildStations(g, BASE.x, BASE.z, BSTATIONS, 'base');
    box(2.2, 0.06, 2.2, M(0x212529), W / 2 - 2, 0.04, D / 2 - 2, g);
    const ex = H.makeLabel('🪜 Ylös kotisaliin', { scale: 1.8, bg: '#495057' }); ex.position.set(W / 2 - 2, 2.2, D / 2 - 2); g.add(ex);
    H.addObject(g, BASE.x, 0, BASE.z);
  }
  const baseExit = () => ({ x: BASE.x + BASE.W / 2 - 2, z: BASE.z + BASE.D / 2 - 2 });
  function enterBase(p, home) {
    buildBase();
    inBase[p.index] = home;
    p.pos.set(BASE.x + BASE.W / 2 - 4, 0.1, BASE.z + BASE.D / 2 - 3.5); p.speed = 0; p.vy = 0; p.grounded = true; p.air = 'none';
    p.firstPerson = true; p._forceFP = true; p.enterLock = 0.5;
    H.toast(p.index, '🏋️ Kellarin kuntosali! Treenaa laitteilla (' + H.keyLabel?.(p.index, 'interact') + ')');
    H.beep(330, 0.1, 'triangle', 0.04);
  }
  function leaveBase(p) {
    const s = stairs.find(s => s.home === inBase[p.index]) || stairs[0];
    inBase[p.index] = null; p._forceFP = false; p.firstPerson = false; p.enterLock = 0.5;
    if (s) p.pos.set(s.x - 1.6, 0.1, s.z); p.speed = 0; p.vy = 0;
    H.toast(p.index, 'Nousit kotisaliin');
  }
  H.outHooks.push((x, z) => {
    if (Math.abs(x - BASE.x) < BASE.W / 2 + 6 && Math.abs(z - BASE.z) < BASE.D / 2 + 6) return !(Math.abs(x - BASE.x) < BASE.W / 2 && Math.abs(z - BASE.z) < BASE.D / 2);
    return null;
  });

  // ---------- päivitys ----------
  function startWork(p, s) {
    const key = p.index + ':' + s.where + ':' + s.id, t = H.time || 0;
    if ((cd.get(key) || -99) > t) { H.toast(p.index, `${s.emoji} Huilaa hetki – kokeile toista laitetta!`); return; }
    cd.set(key, t + 6);
    work[p.index] = { s, t: 0, y0: p.pos.y, x: p.pos.x, z: p.pos.z };
    p.lock = true; p.lockHint = `${s.emoji} ${s.name}…`;
    H.toast(p.index, `${s.emoji} ${s.name}! 💪`);
  }
  function tickWork(p, w, dt) {
    w.t += dt;
    const k = Math.sin(w.t * 9);
    p.pos.set(w.x, Math.max(0, k * 0.12), w.z);
    if (w.t > 2.2) {
      work[p.index] = null; p.lock = false; p.lockHint = null; p.enterLock = 0.3;
      tire(p.index, 2);
      award(p.index, 'gym', 1, `💪 ${w.s.name} tehty! Voimaa`);
    }
  }
  function tickBall(y, dt) {
    const b = y.fb;
    if (b.reset > 0) { b.reset -= dt; if (b.reset <= 0) { b.x = y.cx + 4; b.z = y.cz; b.vx = b.vz = 0; } }
    for (const p of H.players) {
      if (!onFoot(p)) continue;
      const dx = b.x - p.pos.x, dz = b.z - p.pos.z, d = Math.hypot(dx, dz);
      const f = fwd(p);
      if (d < 1.7 && H.pressed(p.index, 'interact')) { const s = 15; b.vx = f.x * s; b.vz = f.z * s; b.vy = 3.2; b.last = p.index; H.beep(180, 0.06, 'square', 0.05); }
      else if (d < 0.75 && d > 0.01) { const s = Math.max(5, Math.abs(p.speed || 0) * 1.25 + 4); b.vx = dx / d * s; b.vz = dz / d * s; b.last = p.index; }
    }
    b.x += b.vx * dt; b.z += b.vz * dt; b.vy -= 18 * dt; b.y = Math.max(0, b.y + b.vy * dt); if (b.y === 0 && b.vy < 0) b.vy = -b.vy * 0.35;
    const fr = Math.exp(-1.1 * dt); b.vx *= fr; b.vz *= fr;
    // maali?
    if (b.x < y.goal.x + 0.1 && b.z > y.goal.z0 && b.z < y.goal.z1 && b.reset <= 0) {
      if (b.last >= 0) award(b.last, 'goal', 2, '⚽ MAALI!');
      b.reset = 1.2; b.vx = -1; b.vz = 0;
    }
    if (b.reset <= 0) {
      if (b.x < y.x0 + 0.25) { b.x = y.x0 + 0.25; b.vx = Math.abs(b.vx) * 0.6; }
      if (b.x > y.x1 - 0.25) { b.x = y.x1 - 0.25; b.vx = -Math.abs(b.vx) * 0.6; }
      if (b.z < y.z0 + 0.25) { b.z = y.z0 + 0.25; b.vz = Math.abs(b.vz) * 0.6; }
      if (b.z > y.z1 - 0.25) { b.z = y.z1 - 0.25; b.vz = -Math.abs(b.vz) * 0.6; }
    }
    b.m.position.set(b.x, 0.22 + b.y, b.z); b.m.rotation.x += b.vz * dt * 3; b.m.rotation.z -= b.vx * dt * 3;
  }
  function tickHoop(y, dt) {
    const b = y.bb;
    if (b.fly) {
      const f = b.fly; f.t += dt; const u = Math.min(1, f.t / f.T);
      const x = f.x0 + (f.x1 - f.x0) * u, z = f.z0 + (f.z1 - f.z0) * u, yy = f.y0 + (3.05 - f.y0) * u + Math.sin(Math.PI * u) * 2.2;
      b.m.position.set(x, yy, z);
      if (u >= 1) {
        if (f.hit) award(f.who, 'hoop', f.pts, f.pts === 3 ? '🏀 KOLMONEN!' : '🏀 KORI!'); else H.toast(f.who, '🏀 Ohi! Kokeile lähempää.');
        b.fly = null; b.x = y.hoop.x - 1.2 - Math.random() * 2; b.z = y.hoop.z + (Math.random() - 0.5) * 3; b.m.position.set(b.x, 0.24, b.z);
      }
      return;
    }
    if (b.holder >= 0) {
      const p = H.players[b.holder];
      if (!p || !onFoot(p)) { b.holder = -1; return; }
      const f = fwd(p); b.x = p.pos.x + f.x * 0.5; b.z = p.pos.z + f.z * 0.5;
      b.m.position.set(b.x, p.pos.y + 1.1 + Math.abs(Math.sin((H.time || 0) * 6)) * 0.25, b.z);
      if (H.pressed(p.index, 'interact')) {
        const d = Math.hypot(y.hoop.x - p.pos.x, y.hoop.z - p.pos.z);
        const chance = Math.max(0.3, Math.min(0.95, 1.05 - d / 9));
        const hit = Math.random() < chance;
        b.fly = { who: p.index, t: 0, T: 0.9, x0: b.x, z0: b.z, y0: p.pos.y + 1.4, x1: y.hoop.x, z1: y.hoop.z + (hit ? 0 : 0.5), hit, pts: d > 5.5 ? 3 : 2 };
        b.holder = -1; H.beep(440, 0.08, 'triangle', 0.04);
      }
      return;
    }
    for (const p of H.players) if (onFoot(p) && near(p, b.x, b.z, 1.5) && H.pressed(p.index, 'interact')) { b.holder = p.index; H.toast(p.index, '🏀 Pallo kädessä! Mene korille ja heitä (' + (H.keyLabel?.(p.index, 'interact') || 'E') + ')'); break; }
  }
  function tickThrow(y, dt) {
    const t = y.thr;
    if (t.fly) {
      const f = t.fly; f.t += dt; const u = Math.min(1, f.t / 0.7);
      t.m.visible = true; t.m.position.set(f.x0 + (f.x1 - f.x0) * u, 1.3 + (f.y1 - 1.3) * u + Math.sin(Math.PI * u) * 1.2, f.z0 + (f.z1 - f.z0) * u);
      if (u >= 1) { t.m.visible = false; const s = f.score; award(f.who, 'throw', s, s === 3 ? '🎯 NAPAKYMPPI!' : s === 2 ? '🎯 Hyvä heitto!' : s === 1 ? '🎯 Osui tauluun!' : '🎯 Ohi taulusta'); t.fly = null; }
    }
    for (const p of H.players) {
      const i = p.index, a = aim[i];
      if (a && a.y === y) {
        a.t += dt; const ph = (Math.sin(a.t * 4.2) + 1) / 2;
        const bar = Math.round(ph * 100);
        H.hud(i, `<div style="background:#111d;padding:8px 12px;border-radius:12px;font-weight:800;color:#fff">🎯 Tähtää! Paina ${H.keyLabel?.(i, 'interact') || 'E'} kun viiva on keskellä<div style="position:relative;width:220px;height:16px;background:linear-gradient(90deg,#e03131,#fcc419 35%,#40c057 50%,#fcc419 65%,#e03131);border-radius:8px;margin-top:6px"><div style="position:absolute;left:${bar}%;top:-3px;width:4px;height:22px;background:#fff"></div></div></div>`, 'aim');
        if (H.pressed(i, 'interact') && a.t > 0.15) {
          const acc = 1 - Math.abs(ph - 0.5) * 2, score = acc > 0.9 ? 3 : acc > 0.7 ? 2 : acc > 0.45 ? 1 : 0;
          const off = (1 - acc) * 1.6 * (ph < 0.5 ? -1 : 1);
          t.fly = { who: i, t: 0, x0: p.pos.x, z0: p.pos.z, x1: t.tx + off, z1: t.tz + 0.1, y1: 1.6 + off * 0.3, score };
          aim[i] = null; p.lock = false; p.lockHint = null; p.enterLock = 0.3; H.hud(i, '', 'aim');
        } else if (H.pressed(i, 'jump')) { aim[i] = null; p.lock = false; p.lockHint = null; H.hud(i, '', 'aim'); }
        continue;
      }
      if (!a && !t.fly && onFoot(p) && near(p, t.x, t.z, 1.4) && H.pressed(i, 'interact')) {
        aim[i] = { y, t: 0 }; p.lock = true; p.lockHint = '🎯 Tähtää ja heitä'; p.yaw = Math.PI; // kohti pohjoista (−z)
      }
    }
  }
  function ctxLabel(i) {
    const p = H.players[i]; if (!onFoot(p) && !aim[i]) return null;
    if (aim[i]) return 'Heitä!';
    for (const y of yards) {
      if (y.bb.holder === i) return 'Heitä koriin';
      if (near(p, y.fb.x, y.fb.z, 1.7)) return 'Potkaise';
      if (near(p, y.bb.x, y.bb.z, 1.5)) return 'Ota pallo';
      if (near(p, y.thr.x, y.thr.z, 1.4)) return 'Heittopaikka';
    }
    for (const s of stations) if (near(p, s.x, s.z, 1.8)) return 'Treenaa';
    for (const s of stairs) if (near(p, s.x, s.z, 1.6)) return 'Kellariin';
    if (inBase[i] != null) { const e = baseExit(); if (near(p, e.x, e.z, 1.8)) return 'Ylös'; }
    return null;
  }
  (H.ctxHints = H.ctxHints || []).push(ctxLabel);

  H.onStart(() => {
    active = !H.challenge; yards = []; stations = []; stairs = []; baseBuilt = false; inBase = Array(12).fill(null);
    work = Array(12).fill(null); aim = Array(12).fill(null); cd = new Map(); sess = H.players.map(fresh);
    if (!active) return;
    setTimeout(() => {
      if (!active) return;
      try { (H.homes?.list?.() || []).forEach(h => { gymHall(h.x, h.z, h.i); yard(h.x, h.z, h.i); }); buildBase(); } catch (e) { console.warn('gym', e); }
    }, 120);
  });
  H.onStop(() => { active = false; yards = []; stations = []; stairs = []; });
  H.onUpdate((dt) => {
    if (!active) return;
    for (const p of H.players) {
      const i = p.index, w = work[i];
      if (w) { tickWork(p, w, dt); continue; }
      if (!onFoot(p) || (p.enterLock || 0) > 0) continue;
      if (!H.pressed(i, 'interact')) continue;
      const s = stations.find(s => near(p, s.x, s.z, 1.8));
      if (s && !yards.some(y => near(p, y.fb.x, y.fb.z, 1.7))) { startWork(p, s); continue; }
      const st = stairs.find(s => near(p, s.x, s.z, 1.6)); if (st) { enterBase(p, st.home); continue; }
      if (inBase[i] != null) { const e = baseExit(); if (near(p, e.x, e.z, 1.8)) leaveBase(p); }
    }
    for (const y of yards) { tickBall(y, dt); tickHoop(y, dt); tickThrow(y, dt); }
    for (const p of H.players) {
      const i = p.index, s = sess[i];
      const inYard = yards.find(y => p.pos.x > y.x0 - 2 && p.pos.x < y.x1 + 2 && p.pos.z > y.z0 - 2 && p.pos.z < y.z1 + 2);
      if (inYard && s && !aim[i]) H.hud(i, `<span style="background:#111c;color:#fff;padding:6px 10px;border-radius:10px;font-weight:800">⚽ ${s.goals} · 🏀 ${s.hoops} · 🎯 ${s.throws} p · 💪 ${s.gym}</span>`, 'sport');
      else if (!aim[i]) H.hud(i, '', 'sport');
    }
  });

  H.gym = {
    GYM, YARD, BASE, yards: () => yards, stations: () => stations.map(s => ({ id: s.id, x: s.x, z: s.z, where: s.where })), stairs: () => stairs.slice(),
    session: i => ({ ...(sess[i] || fresh()) }), inBase: i => inBase[i], enterBase: (i, h) => enterBase(H.players[i], h ?? i), leaveBase: i => leaveBase(H.players[i]),
    working: i => !!work[i], aiming: i => !!aim[i], ctxLabel,
  };
  H.define?.('gym', H.gym);
})();
