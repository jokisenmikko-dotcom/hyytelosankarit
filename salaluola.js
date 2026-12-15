// salaluola.js – 3.11: Salaluola koko kartan alla. Jokainen pelaaja aloittaa oman autotallinsa alta (tikkaat tallin nurkassa)
// ja voi kaivaa mihin suuntaan tahansa koko kartan alueella. Kun kaivajan tunneli osuu toisen luolaan, verkostot
// yhdistyvät ja kaikki niiden jäsenet voivat käyttää toistensa tunneleita ja tikkaita.
// Suorituskyky: ruudukko Int16Array, piirto InstancedMeshillä (lattia, katto, seinät), uudelleenrakennus vain muutoksissa.
(function () {
  const H = window.HYYTE;
  const T = () => H.THREE;
  const SX = 4000, SZ = 0, C = 2, HALF = 240, N = (HALF * 2) / C; // 240 x 240 ruutua
  const DIG_T = 0.45, MAXF = 9000, MAXW = 14000, WH = 2.8;
  let active = false, grid = null, parent = [], members = [], ladders = [], inside = Array(12).fill(false), prog = Array(12).fill(0);
  let root = null, floorIM = null, ceilIM = null, wallIM = null, dirty = false, rebuildT = 0, saveT = 0, dug = 0, lights = [];

  const cellOf = (x, z) => { const cx = Math.floor((x - SX + HALF) / C), cz = Math.floor((z - SZ + HALF) / C); return (cx < 0 || cz < 0 || cx >= N || cz >= N) ? -1 : cz * N + cx; };
  const centerOf = k => ({ x: SX - HALF + (k % N) * C + C / 2, z: SZ - HALF + Math.floor(k / N) * C + C / 2 });
  const find = a => { while (parent[a] !== a) { parent[a] = parent[parent[a]]; a = parent[a]; } return a; };
  const netOf = k => (k >= 0 && grid[k] > 0) ? find(grid[k]) : 0;
  const memberOf = (i, net) => net > 0 && !!members[net] && members[net].has(i);
  function union(a, b) {
    a = find(a); b = find(b); if (a === b) return false;
    parent[b] = a; members[b].forEach(i => members[a].add(i)); members[b] = new Set();
    return true;
  }
  function freshNets() { parent = Array.from({ length: 13 }, (_, k) => k); members = Array.from({ length: 13 }, (_, k) => new Set(k ? [k - 1] : [])); }

  // ---------- tallennus (ruutu:verkko base36) ----------
  function save() {
    try {
      const out = []; for (let k = 0; k < grid.length; k++) if (grid[k]) out.push(k.toString(36) + '.' + grid[k].toString(36));
      H.save('salaluola', { v: 1, cells: out.join(','), parent: parent.slice(), members: members.map(s => [...s]) });
    } catch (e) {}
  }
  function load() {
    grid = new Int16Array(N * N); freshNets(); dug = 0;
    const d = H.load('salaluola', null);
    if (d && d.v === 1 && typeof d.cells === 'string') {
      if (d.cells) d.cells.split(',').forEach(s => { const [a, b] = s.split('.'); const k = parseInt(a, 36), v = parseInt(b, 36); if (k >= 0 && k < grid.length && v > 0 && v <= 12) { grid[k] = v; dug++; } });
      if (Array.isArray(d.parent) && d.parent.length === 13) parent = d.parent.map((v, k) => (v >= 0 && v <= 12 ? v : k));
      if (Array.isArray(d.members) && d.members.length === 13) members = d.members.map(a => new Set((a || []).filter(i => i >= 0 && i < 12)));
    }
  }

  // ---------- piirto ----------
  function ensureMeshes() {
    if (root) return;
    const TT = T();
    root = new TT.Group();
    const mk = (col) => { const m = new TT.Mesh(new TT.BufferGeometry(), new TT.MeshStandardMaterial({ color: col, roughness: 1, side: 2 })); m.frustumCulled = false; root.add(m); return m; };
    floorIM = mk(0x6b4f3a); ceilIM = mk(0x3b2a1f); wallIM = mk(0x8a6a4f);
    H.addObject(root, 0, 0, 0);
  }
  // yhdistetyt geometriat (vendor-three ei sisällä InstancedMeshiä): 1 piirtokutsu / pinta
  function setGeo(mesh, arr) {
    const TT = T(), g = new TT.BufferGeometry();
    g.setAttribute('position', new TT.BufferAttribute(new Float32Array(arr), 3)); g.computeVertexNormals();
    if (mesh.geometry) mesh.geometry.dispose(); mesh.geometry = g; mesh.userData.quads = arr.length / 18;
  }
  const quad = (A, x0, y0, z0, x1, y1, z1, x2, y2, z2, x3, y3, z3) => A.push(x0, y0, z0, x1, y1, z1, x2, y2, z2, x0, y0, z0, x2, y2, z2, x3, y3, z3);
  function rebuild() {
    ensureMeshes(); dirty = false;
    const F = [], Cl = [], Wl = []; let nf = 0, nw = 0;
    for (let k = 0; k < grid.length && nf < MAXF; k++) {
      if (!grid[k]) continue;
      const c = centerOf(k), x0 = c.x - C / 2, x1 = c.x + C / 2, z0 = c.z - C / 2, z1 = c.z + C / 2;
      quad(F, x0, 0.02, z0, x0, 0.02, z1, x1, 0.02, z1, x1, 0.02, z0);
      quad(Cl, x0, WH, z0, x1, WH, z0, x1, WH, z1, x0, WH, z1); nf++;
      const cx = k % N, cz = Math.floor(k / N);
      const open = (nx, nz) => nx >= 0 && nz >= 0 && nx < N && nz < N && grid[nz * N + nx];
      if (nw < MAXW && !open(cx, cz - 1)) { quad(Wl, x0, 0, z0, x1, 0, z0, x1, WH, z0, x0, WH, z0); nw++; }
      if (nw < MAXW && !open(cx, cz + 1)) { quad(Wl, x0, 0, z1, x0, WH, z1, x1, WH, z1, x1, 0, z1); nw++; }
      if (nw < MAXW && !open(cx - 1, cz)) { quad(Wl, x0, 0, z0, x0, WH, z0, x0, WH, z1, x0, 0, z1); nw++; }
      if (nw < MAXW && !open(cx + 1, cz)) { quad(Wl, x1, 0, z0, x1, 0, z1, x1, WH, z1, x1, WH, z0); nw++; }
    }
    setGeo(floorIM, F); setGeo(ceilIM, Cl); setGeo(wallIM, Wl);
    floorIM.count = nf; wallIM.count = nw;
  }
  function setVisible(on) { if (root) root.visible = on; lights.forEach(L => L.visible = on); }

  // ---------- kaivu ----------
  function dig(k, net, who) {
    if (k < 0 || grid[k]) return false;
    net = find(net); grid[k] = net; dug++; dirty = true;
    const cx = k % N, cz = Math.floor(k / N);
    const joined = [];
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cx + dx, nz = cz + dz; if (nx < 0 || nz < 0 || nx >= N || nz >= N) continue;
      const o = grid[nz * N + nx]; if (!o) continue;
      const a = find(net), b = find(o);
      if (a !== b) { const ms = [...members[a], ...members[b]]; union(a, b); joined.push(ms); }
    }
    if (joined.length) {
      const all = [...new Set(joined.flat())].sort((a, b) => a - b), names = all.map(i => 'P' + (i + 1)).join(' + ');
      all.forEach(i => { if (H.players[i]) H.toast(i, `🤝 Tunnelit yhdistyivät! ${names} voivat nyt kulkea yhteisissä salaluolissa.`); });
      H.beep(523, 0.1, 'triangle', 0.06); setTimeout(() => H.beep(784, 0.14, 'triangle', 0.06), 120);
      H.emit?.('help', who, 'salaluola', 1);
    }
    return true;
  }
  function digAround(x, z, net, who) {
    let n = 0;
    for (let dz = -C; dz <= C; dz += C) for (let dx = -C; dx <= C; dx += C) {
      const k = cellOf(x + dx, z + dz); if (k < 0 || grid[k]) continue;
      const c = centerOf(k); if (Math.hypot(c.x - x, c.z - z) <= 1.45 && dig(k, net, who)) n++;
    }
    return n;
  }
  function startChamber(home) {
    const c = cellOf(home.x + SX, home.z + SZ); if (c < 0) return null;
    const net = home.i + 1, cx = c % N, cz = Math.floor(c / N);
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const k = (cz + dz) * N + cx + dx; if (!grid[k]) { grid[k] = find(net); dug++; } }
    dirty = true; return c;
  }
  function blockedAt(x, z) {
    for (const [ox, oz] of [[0, 0], [0.35, 0], [-0.35, 0], [0, 0.35], [0, -0.35]]) { const k = cellOf(x + ox, z + oz); if (k < 0 || !grid[k]) return true; }
    return false;
  }
  H.outHooks.push((x, z) => {
    if (!active || !grid) return null;
    if (x < SX - HALF - 4 || x > SX + HALF + 4 || z < SZ - HALF - 4 || z > SZ + HALF + 4) return null;
    return blockedAt(x, z);
  });

  // ---------- sisään / ulos ----------
  function garageLadder(h) { return { x: h.x + (h.gx1 ?? 19) - 1.2, z: h.z + (h.gz0 ?? -5) + 1.2 }; }
  function enter(p, homeI) {
    const h = (H.homes?.list?.() || []).find(q => q.i === homeI); if (!h) return false;
    const c = cellOf(h.x + SX, h.z + SZ);
    const net = netOf(c) || (startChamber(h), netOf(c));
    if (!memberOf(p.index, net)) {
      H.toast(p.index, `⛏️ Tämä on P${homeI + 1}:n salaluola. Kaiva oma luolasi siihen kiinni, niin pääset mukaan!`, true);
      return false;
    }
    ensureMeshes(); if (dirty) rebuild();
    inside[p.index] = true; setVisible(true);
    const pc = centerOf(c);
    p.pos.set(pc.x, 0.1, pc.z); p.speed = 0; p.vy = 0; p.grounded = true; p.air = 'none'; p.enterLock = 0.5;
    p.firstPerson = true; p._forceFP = true;
    H.toast(p.index, `⛏️ Salaluola! Pidä ${H.keyLabel?.(p.index, 'interact') || 'E'} pohjassa ja kaiva mihin suuntaan vain.`);
    H.beep(220, 0.12, 'triangle', 0.05);
    return true;
  }
  function exitAt(p) {
    const k = cellOf(p.pos.x, p.pos.z), net = netOf(k);
    const homes = H.homes?.list?.() || [];
    // lähin tikas, jonka luola kuuluu samaan verkostoon
    let best = null, bd = 1e9;
    for (const h of homes) { const c = cellOf(h.x + SX, h.z + SZ); if (netOf(c) !== net) continue; const q = centerOf(c), d = Math.hypot(q.x - p.pos.x, q.z - p.pos.z); if (d < bd) { bd = d; best = h; } }
    if (!best || bd > 3.2) return false;
    const L = garageLadder(best);
    inside[p.index] = false; p._forceFP = false; p.firstPerson = false; p.enterLock = 0.5;
    p.pos.set(L.x - 1.2, 0.1, L.z + 1.2); p.speed = 0; p.vy = 0;
    if (!inside.some(Boolean)) setVisible(false);
    H.toast(p.index, best.i === p.index ? '⛏️ Nousit omaan autotalliin' : `⛏️ Nousit P${best.i + 1}:n autotalliin`);
    return true;
  }
  (H.ctxHints = H.ctxHints || []).push(i => {
    const p = H.players[i]; if (!p) return null;
    if (inside[i]) return 'Kaiva';
    return (H.homes?.list?.() || []).some(h => { const L = garageLadder(h); return Math.hypot(p.pos.x - L.x, p.pos.z - L.z) < 1.5; }) ? 'Salaluolaan' : null;
  });

  function buildLadders() {
    ladders = [];
    (H.homes?.list?.() || []).forEach(h => {
      const L = garageLadder(h), g = new (T().Group)();
      const m = new (T().MeshStandardMaterial)({ color: 0x8f5420 });
      const hole = new (T().Mesh)(new (T().BoxGeometry)(1.3, 0.04, 1.3), new (T().MeshStandardMaterial)({ color: 0x111111 })); hole.position.y = 0.06; g.add(hole);
      for (const dx of [-0.35, 0.35]) { const r = new (T().Mesh)(new (T().BoxGeometry)(0.08, 1.6, 0.08), m); r.position.set(dx, 0.8, 0); g.add(r); }
      for (let k = 0; k < 4; k++) { const r = new (T().Mesh)(new (T().BoxGeometry)(0.7, 0.06, 0.06), m); r.position.set(0, 0.3 + k * 0.38, 0); g.add(r); }
      const lb = H.makeLabel('⛏️ Salaluola', { scale: 1.6, bg: '#5c3a1e' }); lb.position.set(0, 2.1, 0); g.add(lb);
      H.addObject(g, L.x, 0, L.z);
      // alapään tikkaat luolassa
      const c = cellOf(h.x + SX, h.z + SZ), q = centerOf(c), g2 = g.clone(); H.addObject(g2, q.x, 0, q.z); g2.userData.under = true;
      ladders.push({ home: h.i, x: L.x, z: L.z, ux: q.x, uz: q.z, under: g2 });
    });
    const TT = T();
    for (let k = 0; k < 4; k++) { const L = new TT.PointLight(0xffc078, 1.4, 22, 1.5); L.visible = false; H.addObject(L, 0, 2.2, 0); lights.push(L); }
  }

  H.onStart(() => {
    active = !H.challenge; inside = Array(12).fill(false); prog = Array(12).fill(0); root = null; floorIM = ceilIM = wallIM = null; lights = [];
    if (!active) return;
    load();
    setTimeout(() => { if (!active) return; try { (H.homes?.list?.() || []).forEach(h => { const c = cellOf(h.x + SX, h.z + SZ); if (!netOf(c)) startChamber(h); }); buildLadders(); ensureMeshes(); rebuild(); setVisible(false); } catch (e) { console.warn('salaluola', e); } }, 160);
  });
  H.onStop(() => { if (active && grid) save(); active = false; inside = Array(12).fill(false); });
  H.onUpdate((dt) => {
    if (!active || !grid) return;
    for (const p of H.players) {
      const i = p.index;
      if (!inside[i]) {
        if (p.car != null || p.lock || (p.enterLock || 0) > 0 || !H.pressed(i, 'interact')) continue;
        const L = ladders.find(l => Math.hypot(p.pos.x - l.x, p.pos.z - l.z) < 1.5);
        if (L) enter(p, L.home);
        continue;
      }
      // ulos tikkaista
      if ((p.enterLock || 0) <= 0 && H.pressed(i, 'jump') && ladders.some(l => Math.hypot(p.pos.x - l.ux, p.pos.z - l.uz) < 1.6)) { exitAt(p); continue; }
      const inp = H.input(i) || {};
      if (inp.interact) {
        const fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw);
        // eteenpäin ensimmäinen kallioruutu 3.2 m:n sisällä (myös aloituskammion keskeltä)
        let k = -1, reach = 1.4; for (let r = 0.8; r <= 3.2; r += 0.4) { const q = cellOf(p.pos.x + fx * r, p.pos.z + fz * r); if (q >= 0 && !grid[q]) { k = q; reach = r; break; } }
        if (k >= 0) {
          prog[i] += dt;
          if (prog[i] >= DIG_T) { prog[i] = 0; const own = netOf(cellOf(p.pos.x, p.pos.z)) || (i + 1); dig(k, own, i); digAround(p.pos.x + fx * reach, p.pos.z + fz * reach, own, i); H.beep(140 + Math.random() * 40, 0.05, 'square', 0.035); }
        }
      } else prog[i] = 0;
      const net = netOf(cellOf(p.pos.x, p.pos.z));
      const mem = net ? [...members[net]].sort((a, b) => a - b).map(m => 'P' + (m + 1)).join(' + ') : '';
      H.hud(i, `<span style="background:#2b1d12dd;color:#ffe8cc;padding:6px 10px;border-radius:10px;font-weight:800">⛏️ Salaluola · kaivettu ${dug} · luola: ${mem}${prog[i] > 0 ? ' · kaivaa ' + Math.round(prog[i] / DIG_T * 100) + '%' : ''} · ${H.keyLabel?.(i, 'jump') || 'Välilyönti'} tikkailla = ylös</span>`, 'luola');
      // valot seuraavat pelaajia
      if (lights[i % lights.length]) lights[i % lights.length].position.set(p.pos.x, 2.2, p.pos.z);
    }
    for (const p of H.players) if (!inside[p.index]) H.hud(p.index, '', 'luola');
    if (dirty) { rebuildT -= dt; if (rebuildT <= 0) { rebuild(); rebuildT = 0.15; } }
    saveT -= dt; if (saveT <= 0) { saveT = 4; if (dug) save(); }
  });

  H.salaluola = {
    SX, SZ, C, N, HALF, cellOf, centerOf, find, netOf, inside: i => !!inside[i], enter: (i, h) => enter(H.players[i], h ?? i), exit: i => exitAt(H.players[i]),
    digAround: (x, z, i) => digAround(x, z, netOf(cellOf(H.players[i].pos.x, H.players[i].pos.z)) || i + 1, i),
    dig: (x, z, i) => dig(cellOf(x, z), netOf(cellOf(H.players[i].pos.x, H.players[i].pos.z)) || i + 1, i),
    digLine(i, x0, z0, x1, z1) { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / (C / 2)); const own = () => netOf(cellOf(x0, z0)) || i + 1; for (let s = 0; s <= n; s++) { const t = s / n; dig(cellOf(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t), own(), i); } },
    members: net => [...(members[find(net)] || [])], netAt: (x, z) => netOf(cellOf(x, z)), dugCount: () => dug, ladders: () => ladders.map(l => ({ home: l.home, x: l.x, z: l.z, ux: l.ux, uz: l.uz })),
    blocked: blockedAt, rebuild, instances: () => ({ floor: floorIM ? floorIM.count : 0, walls: wallIM ? wallIM.count : 0 }),
    reset() { grid = new Int16Array(N * N); freshNets(); dug = 0; (H.homes?.list?.() || []).forEach(startChamber); dirty = true; save(); },
  };
  H.define?.('salaluola', H.salaluola);
})();
