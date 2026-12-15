// fauna315.js – 3.15: lentokohteiden kansalliskukat (paikallaan) ja kansalliseläimet (vaeltavat, kiinteitä).
// airplane.js lähettää H.emit('planeDest', id, d) kun kohde rakennetaan (id = null kun kohde puretaan).
(function () {
  const H = window.HYYTE;
  if (!H) return;
  const T = () => H.THREE;
  const mats = new Map();
  const M = (c, o = {}) => { const k = c + '|' + (o.e || 0); if (!mats.has(k)) mats.set(k, new (T().MeshStandardMaterial)({ color: c, roughness: 0.8, emissive: o.e || 0, emissiveIntensity: o.e ? 0.35 : 0 })); return mats.get(k); };
  const mesh = (geo, m, x, y, z, p) => { const o = new (T().Mesh)(geo, m); o.position.set(x, y, z); p && p.add(o); return o; };
  const bx = (w, h, d, c, x, y, z, p) => mesh(new (T().BoxGeometry)(w, h, d), M(c), x, y, z, p);
  const sp = (r, c, x, y, z, p, sx = 1, sy = 1, sz = 1) => { const o = mesh(new (T().SphereGeometry)(r, 10, 8), M(c), x, y, z, p); o.scale.set(sx, sy, sz); return o; };
  const cy = (rt, rb, h, c, x, y, z, p) => mesh(new (T().CylinderGeometry)(rt, rb, h, 8), M(c), x, y, z, p);

  // Oikeat kansalliskukat ja -eläimet (lähteet: maiden viralliset/vakiintuneet tunnukset)
  const DATA = {
    kiina: {
      flowers: [{ id: 'luumu', name: 'Luumunkukka', c: 0xf783ac, kind: 'tree' }, { id: 'pioni', name: 'Pioni', c: 0xe64980, kind: 'bush' }],
      animals: [{ id: 'panda', name: 'Jättiläispanda', n: 3, kind: 'panda', say: 'Kiinan kansalliseläin – syö bambua jopa 12 tuntia päivässä!' }],
    },
    egypti: {
      flowers: [{ id: 'lootus', name: 'Lootus (sininen lumme)', c: 0x74c0fc, kind: 'lotus' }],
      animals: [{ id: 'arokotka', name: 'Arokotka (Saladinin kotka)', n: 3, kind: 'eagle', c: 0x8d6e48, head: 0x6b4f2f, say: 'Egyptin kansalliseläin – sama kotka on Egyptin lipussa!' }],
    },
    japani: {
      flowers: [{ id: 'sakura', name: 'Kirsikankukka (sakura)', c: 0xffc9de, kind: 'tree' }, { id: 'krysanteemi', name: 'Krysanteemi', c: 0xffd43b, kind: 'bush' }],
      animals: [{ id: 'fasaani', name: 'Vihreä fasaani', n: 4, kind: 'bird', c: 0x2f9e44, head: 0xc92a2a, say: 'Japanin kansallislintu – koiras on vihreä ja sillä on punaiset posket.' }],
    },
    usa: {
      flowers: [{ id: 'ruusu', name: 'Ruusu', c: 0xe03131, kind: 'bush' }],
      animals: [
        { id: 'biisoni', name: 'Biisoni', n: 3, kind: 'quad', c: 0x5c3d1e, head: 0x3b2410, big: 1.5, hump: true, say: 'Yhdysvaltain kansallisnisäkäs – painaa yhtä paljon kuin pieni auto!' },
        { id: 'merikotka', name: 'Valkopäämerikotka', n: 2, kind: 'eagle', c: 0x4a3420, head: 0xffffff, say: 'Yhdysvaltain kansallislintu – valkoinen pää, keltainen nokka.' },
      ],
    },
    ruotsi: {
      flowers: [{ id: 'kissankello', name: 'Kissankello', c: 0x7048e8, kind: 'bell' }],
      animals: [
        { id: 'hirvi', name: 'Hirvi', n: 3, kind: 'quad', c: 0x5a3e2b, head: 0x4a3222, big: 1.7, antlers: true, say: 'Ruotsin kansalliseläin, "metsän kuningas".' },
        { id: 'koltrastti', name: 'Mustarastas (koltrastti)', n: 4, kind: 'bird', c: 0x1a1a1a, head: 0xf59f00, say: 'Ruotsin kansallislintu – laulaa kauniisti iltaisin.' },
      ],
    },
  };

  let root = null, animals = [], destC = null, curId = null;
  const rnd = (a, b) => a + Math.random() * (b - a);

  function flowerMesh(f, g, x, z) {
    if (f.kind === 'tree') { cy(0.18, 0.26, 2.2, 0x6b4226, x, 1.1, z, g); for (let k = 0; k < 5; k++) sp(0.9, f.c, x + rnd(-0.8, 0.8), 2.5 + rnd(0, 0.8), z + rnd(-0.8, 0.8), g); }
    else if (f.kind === 'lotus') { mesh(new (T().CylinderGeometry)(0.7, 0.7, 0.04, 10), M(0x2b8a3e), x, 0.06, z, g); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; const pt = sp(0.18, f.c, x + Math.cos(a) * 0.22, 0.22, z + Math.sin(a) * 0.22, g, 1, 1.8, 0.6); pt.rotation.y = -a; } sp(0.12, 0xffe066, x, 0.25, z, g); }
    else if (f.kind === 'bell') { cy(0.02, 0.02, 0.5, 0x2b8a3e, x, 0.25, z, g); mesh(new (T().ConeGeometry)(0.12, 0.2, 8), M(f.c), x, 0.48, z, g); }
    else { sp(0.35, 0x2f9e44, x, 0.3, z, g); for (let k = 0; k < 4; k++) sp(0.15, f.c, x + rnd(-0.25, 0.25), 0.55, z + rnd(-0.25, 0.25), g); }
  }

  function animalMesh(a) {
    const g = new (T().Group)(), s = a.big || 1;
    if (a.kind === 'panda') {
      sp(0.75, 0xffffff, 0, 0.8, 0, g, 1, 0.85, 1.25); sp(0.45, 0xffffff, 0, 1.15, 0.85, g);
      for (const [x, z] of [[-0.4, 0.5], [0.4, 0.5], [-0.4, -0.5], [0.4, -0.5]]) cy(0.17, 0.17, 0.6, 0x111111, x, 0.3, z, g);
      sp(0.13, 0x111111, -0.28, 1.5, 0.82, g); sp(0.13, 0x111111, 0.28, 1.5, 0.82, g); sp(0.1, 0x111111, -0.17, 1.2, 1.22, g); sp(0.1, 0x111111, 0.17, 1.2, 1.22, g);
      a.r = 0.9; a.h = 1.6; a.speed = 0.9;
    } else if (a.kind === 'quad') {
      bx(0.9 * s, 0.75 * s, 1.7 * s, a.c, 0, 1.0 * s, 0, g);
      if (a.hump) sp(0.5 * s, a.head, 0, 1.45 * s, 0.45 * s, g, 1, 0.8, 1.2);
      bx(0.5 * s, 0.5 * s, 0.6 * s, a.head, 0, 1.25 * s, 1.05 * s, g);
      for (const [x, z] of [[-0.3, 0.6], [0.3, 0.6], [-0.3, -0.6], [0.3, -0.6]]) cy(0.09 * s, 0.09 * s, 0.7 * s, a.head, x * s, 0.35 * s, z * s, g);
      if (a.antlers) { bx(1.2 * s, 0.08 * s, 0.35 * s, 0xd9c7a1, 0, 1.6 * s, 1.0 * s, g); }
      a.r = 0.8 * s; a.h = 1.8 * s; a.speed = 1.3;
    } else if (a.kind === 'eagle') {
      sp(0.35, a.c, 0, 0, 0, g, 1, 0.8, 1.6); sp(0.2, a.head, 0, 0.12, 0.5, g); mesh(new (T().ConeGeometry)(0.07, 0.18, 6), M(0xffd43b), 0, 0.1, 0.72, g).rotation.x = Math.PI / 2;
      a.wings = [bx(1.4, 0.05, 0.5, a.c, -0.8, 0, 0, g), bx(1.4, 0.05, 0.5, a.c, 0.8, 0, 0, g)];
      a.fly = true; a.speed = 7; a.r = 0; a.h = 0;
    } else {
      sp(0.22, a.c, 0, 0.35, 0, g, 1, 0.9, 1.4); sp(0.13, a.c, 0, 0.55, 0.25, g); sp(0.08, a.head, 0, 0.52, 0.36, g);
      bx(0.12, 0.08, 0.35, a.c, 0, 0.45, -0.35, g); cy(0.025, 0.025, 0.2, 0xf08c00, -0.07, 0.1, 0, g); cy(0.025, 0.025, 0.2, 0xf08c00, 0.07, 0.1, 0, g);
      a.r = 0.3; a.h = 0.6; a.speed = 1.1;
    }
    return g;
  }

  function free(a, x, z) {
    if (Math.hypot(x - destC.x, z - destC.z) > destC.R - 6) return false;
    try { if (H.wallHit(x, z, a.r, 0)) return false; } catch (e) {}
    for (const o of (H.game?.obstacles || [])) { if (o === a.obs || o._fauna) continue; const rr = (o.r || 0) + a.r; if ((x - o.x) ** 2 + (z - o.z) ** 2 < rr * rr) return false; }
    for (const b of animals) { if (b === a || b.fly) continue; const rr = b.r + a.r + 0.2; if ((x - b.x) ** 2 + (z - b.z) ** 2 < rr * rr) return false; }
    for (const p of H.players || []) if (p && Math.hypot(x - p.pos.x, z - p.pos.z) < a.r + 0.9) return false;
    return true;
  }

  function clear() {
    if (root && root.parent) root.parent.remove(root);
    for (const a of animals) if (a.obs) try { H.removeObstacle(a.obs); } catch (e) {}
    root = null; animals = []; destC = null; curId = null;
  }

  function build(id, d) {
    clear();
    const D = id && DATA[id]; if (!D || !H.scene) return;
    curId = id; destC = { x: d.x, z: d.z, R: d.R || 70 };
    root = new (T().Group)(); root.name = 'fauna315-' + id;
    const flora = new (T().Group)();
    // kukat kehällä 18–40 m keskeltä (ei rakennusten päällä), tasaisesti joka suuntaan
    D.flowers.forEach((f, fi) => {
      const N = f.kind === 'tree' ? 10 : 40;
      for (let k = 0; k < N; k++) {
        let x, z, t = 0;
        do { const a = rnd(0, Math.PI * 2), r = rnd(18, 42); x = d.x + Math.cos(a) * r; z = d.z + Math.sin(a) * r; t++; }
        while (t < 12 && (H.wallHit?.(x, z, 1.2, 0) || (H.game?.obstacles || []).some(o => (x - o.x) ** 2 + (z - o.z) ** 2 < ((o.r || 0) + 1.5) ** 2) || Math.abs(x - d.x) < 6 && z - d.z > 8));
        flowerMesh(f, flora, x, z);
      }
    });
    root.add(flora);
    try { H.mergeStatic?.(flora, new Set()); } catch (e) {}
    const names = '🌸 Kansalliskukka: ' + D.flowers.map(f => f.name).join(', ') + '   🐾 Kansalliseläin: ' + D.animals.map(a => a.name).join(', ');
    try { const lab = H.makeLabel(names, { scale: 9, w: 1600, h: 128, size: 46, bg: '#2b8a3e' }); lab.position.set(d.x + 10, 3.4, d.z + 16); root.add(lab); } catch (e) {}
    for (const def of D.animals) {
      for (let k = 0; k < def.n; k++) {
        const a = Object.assign({}, def, { yaw: rnd(0, 6.28), t: rnd(0, 3), x: 0, z: 0, ph: rnd(0, 6.28) });
        a.g = animalMesh(a); root.add(a.g); animals.push(a);
        if (a.fly) { a.cx = d.x + rnd(-15, 15); a.cz = d.z + rnd(-15, 15); a.rad = rnd(10, 22); a.alt = rnd(9, 15); continue; }
        let t = 0; do { const an = rnd(0, 6.28), r = rnd(14, 36); a.x = d.x + Math.cos(an) * r; a.z = d.z + Math.sin(an) * r; t++; } while (t < 30 && !free(a, a.x, a.z));
        a.obs = H.obstacle(a.x, a.z, a.r, a.h); a.obs._fauna = true;
      }
    }
    H.scene.add(root);
  }

  function tick(dt) {
    if (!root || !destC) return;
    dt = Math.min(dt, 0.1);
    for (const a of animals) {
      a.t -= dt; a.ph += dt;
      if (a.fly) {
        const w = a.ph * a.speed / a.rad;
        a.x = a.cx + Math.cos(w) * a.rad; a.z = a.cz + Math.sin(w) * a.rad; a.yaw = -w;
        a.g.position.set(a.x, a.alt + Math.sin(a.ph) * 0.8, a.z);
        a.g.rotation.y = a.yaw; a.wings.forEach((m, i) => { m.rotation.z = (i ? -1 : 1) * Math.sin(a.ph * 6) * 0.35; });
        continue;
      }
      // pakene lähelle tulevaa pelaajaa, muuten vaella satunnaisesti
      let near = null, nd = 4.5;
      for (const p of H.players || []) { if (!p) continue; const dd = Math.hypot(p.pos.x - a.x, p.pos.z - a.z); if (dd < nd) { nd = dd; near = p; } }
      let sp = a.speed;
      if (near) { a.yaw = Math.atan2(a.x - near.pos.x, a.z - near.pos.z); sp *= 1.8; a.t = 1.5; }
      else if (a.t <= 0) { a.t = rnd(2, 6); a.yaw += rnd(-1.6, 1.6); a.idle = Math.random() < 0.35; }
      if (a.idle && !near) sp = 0;
      if (sp > 0) {
        const nx = a.x + Math.sin(a.yaw) * sp * dt, nz = a.z + Math.cos(a.yaw) * sp * dt;
        if (free(a, nx, nz)) { a.x = nx; a.z = nz; }
        else { a.yaw += Math.PI * rnd(0.5, 1.2); a.t = rnd(1, 3); if (Math.hypot(a.x - destC.x, a.z - destC.z) > destC.R - 8) a.yaw = Math.atan2(destC.x - a.x, destC.z - a.z); }
      }
      a.obs.x = a.x; a.obs.z = a.z;
      a.g.position.set(a.x, sp > 0 ? Math.abs(Math.sin(a.ph * 8)) * 0.06 : 0, a.z); a.g.rotation.y = a.yaw;
    }
    // nimi + tieto lähellä olevalle pelaajalle
    for (const p of H.players || []) {
      if (!p) continue;
      let best = null, bd = 7;
      for (const a of animals) { const dd = Math.hypot(p.pos.x - a.x, p.pos.z - a.z); if (dd < bd) { bd = dd; best = a; } }
      const html = best ? `<span style="background:#2b8a3ee6;color:#fff;padding:6px 10px;border-radius:10px;font-weight:800">🐾 ${best.name}: ${best.say}</span>` : '';
      try { H.hud(p.index, html, 'fauna'); } catch (e) {}
    }
  }

  H.on('planeDest', (id, d) => { try { if (id) build(id, d); else clear(); } catch (e) { console.warn('fauna315', e); } });
  H.onUpdate(tick);
  H.onStop(clear);
  H.fauna = {
    DATA, current: () => curId,
    animals: () => animals.map(a => ({ id: a.id, name: a.name, x: a.x, z: a.z, fly: !!a.fly, r: a.r, solid: !!a.obs })),
    flowerCount: () => { let n = 0; root && root.traverse(o => { if (o.isMesh) n++; }); return n; },
    _tick: tick,
  };
})();
