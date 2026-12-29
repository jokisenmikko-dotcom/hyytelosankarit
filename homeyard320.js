// homeyard320.js – 3.20: Kissatrampoliini & Ilmapallopop jokaisen pelaajan kotipihalla (heti näkyvissä aloittaessa!).
(function () {
  const H = window.HYYTE;
  if (!H) return;
  const T = () => window.THREE || H.THREE;
  // 3.23: vendor-buildista puuttuu RingGeometry (HYYTE-koukku kaatui: G.RingGeometry is not a constructor) → litteä rengas tehdään itse
  function ringGeo323(G, inner, outer, seg) {
    if (G.RingGeometry) return new G.RingGeometry(inner, outer, seg);
    const pos = [], idx = [], n = seg || 16;
    for (let k = 0; k <= n; k++) { const a = k / n * Math.PI * 2, c = Math.cos(a), s2 = Math.sin(a); pos.push(inner * c, inner * s2, 0, outer * c, outer * s2, 0); }
    for (let k = 0; k < n; k++) { const a = 2 * k; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const g = new G.BufferGeometry(); g.setAttribute('position', new G.BufferAttribute(new Float32Array(pos), 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }

  // Sijainti suhteessa kodin keskipisteeseen: talon etu-oikealla nurmikolla (x +3.2, z +10.6).
  // Pelaaja aloittaa kohdasta (-3, +9.2) katse taloon (-z) -> trampoliini ja ilmapallot näkyvät heti oikealla!
  // Ei päällekkäisyyksiä: kuisti (-5.3..-0.7, 5..8.4), postilaatikko (-6.2, 9), autotalli (+7..+19, -5..+7), Kuntosali (-21..-9).
  const REL = { x: -11.0, z: 10.5, R: 2.15 };
  const BALLOON_OFFS = [
    { dx: 0.0, dy: 4.5, dz: 0.0, col: '#ffd43b', goldCat: true, coins: 5 },
    { dx: -1.6, dy: 3.2, dz: -0.9, col: '#ff5a36', goldCat: false, coins: 1 },
    { dx: 1.6, dy: 3.4, dz: -0.8, col: '#38b8a6', goldCat: false, coins: 1 },
    { dx: -1.4, dy: 3.6, dz: 1.1, col: '#be4bdb', goldCat: false, coins: 1 },
    { dx: 1.5, dy: 3.0, dz: 1.0, col: '#3aa0ff', goldCat: false, coins: 1 },
  ];

  let active = false;
  let yards = [];
  let rings = [];
  let confetti = [];
  const pStats = Array.from({ length: 12 }, () => ({ bounces: 0, combo: 0, bestCombo: 0, popped: 0, lastBounce: 0 }));

  let matTex = null;
  function getCatMatTex() {
    if (matTex) return matTex;
    const G = T();
    const cv = document.createElement('canvas');
    cv.width = 256; cv.height = 256;
    const g = cv.getContext('2d');
    g.fillStyle = '#1b2b3a';
    g.fillRect(0, 0, 256, 256);
    // Bright teal ring
    g.strokeStyle = '#38b8a6';
    g.lineWidth = 10;
    g.beginPath(); g.arc(128, 128, 110, 0, Math.PI * 2); g.stroke();
    // Cute smiling cat face on the trampoline mat
    g.fillStyle = '#ffd43b';
    // Ears
    g.beginPath(); g.moveTo(74, 96); g.lineTo(84, 44); g.lineTo(116, 78); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(182, 96); g.lineTo(172, 44); g.lineTo(140, 78); g.closePath(); g.fill();
    // Head
    g.beginPath(); g.arc(128, 134, 62, 0, Math.PI * 2); g.fill();
    // Inner ears
    g.fillStyle = '#ff8787';
    g.beginPath(); g.moveTo(82, 88); g.lineTo(88, 56); g.lineTo(108, 78); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(174, 88); g.lineTo(168, 56); g.lineTo(148, 78); g.closePath(); g.fill();
    // Eyes
    g.fillStyle = '#102430';
    g.beginPath(); g.arc(106, 126, 8, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(150, 126, 8, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff';
    g.beginPath(); g.arc(103, 123, 3, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(147, 123, 3, 0, Math.PI * 2); g.fill();
    // Nose + smile + whiskers
    g.fillStyle = '#e64980';
    g.beginPath(); g.moveTo(122, 140); g.lineTo(134, 140); g.lineTo(128, 148); g.closePath(); g.fill();
    g.strokeStyle = '#102430'; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath(); g.arc(120, 150, 8, 0, Math.PI); g.stroke();
    g.beginPath(); g.arc(136, 150, 8, 0, Math.PI); g.stroke();
    g.lineWidth = 3;
    for (const s of [-1, 1]) {
      g.beginPath(); g.moveTo(128 + s * 36, 136); g.lineTo(128 + s * 64, 130); g.stroke();
      g.beginPath(); g.moveTo(128 + s * 36, 146); g.lineTo(128 + s * 66, 148); g.stroke();
    }
    matTex = new G.CanvasTexture(cv);
    matTex.colorSpace = G.SRGBColorSpace;
    return matTex;
  }

  function M(c, o = {}) {
    return new (T().MeshStandardMaterial)({
      color: c, roughness: o.r ?? 0.55, metalness: o.m ?? 0.1,
      emissive: o.e ?? 0, emissiveIntensity: o.ei ?? 0,
    });
  }

  function makeCatMascot(G) {
    const g = new G.Group();
    const fur = M('#ff922b'), white = M('#fff6e8'), dark = M('#102430'), pink = M('#ff8787');
    const body = new G.Mesh(new G.SphereGeometry(0.22, 10, 8), fur); body.position.y = 0.22; g.add(body);
    const belly = new G.Mesh(new G.SphereGeometry(0.15, 8, 8), white); belly.position.set(0, 0.20, 0.11); g.add(belly);
    const head = new G.Mesh(new G.SphereGeometry(0.18, 10, 8), fur); head.position.set(0, 0.48, 0.04); g.add(head);
    for (const s of [-1, 1]) {
      const ear = new G.Mesh(new G.ConeGeometry(0.06, 0.14, 4), fur);
      ear.position.set(s * 0.11, 0.65, 0.04); ear.rotation.z = -s * 0.22; g.add(ear);
      const eye = new G.Mesh(new G.SphereGeometry(0.025, 6, 6), dark);
      eye.position.set(s * 0.06, 0.50, 0.20); g.add(eye);
    }
    const nose = new G.Mesh(new G.SphereGeometry(0.022, 6, 6), pink); nose.position.set(0, 0.46, 0.22); g.add(nose);
    const tail = new G.Mesh(new G.CylinderGeometry(0.03, 0.04, 0.28, 6), fur);
    tail.position.set(0, 0.26, -0.22); tail.rotation.x = -0.6; g.add(tail);
    return g;
  }

  function makeBalloon(G, def) {
    const grp = new G.Group();
    const mat = M(def.col, { r: 0.25, m: 0.15, e: def.col, ei: def.goldCat ? 0.35 : 0.15 });
    const body = new G.Mesh(new G.SphereGeometry(def.goldCat ? 0.42 : 0.36, 12, 10), mat);
    body.scale.set(1, 1.15, 1);
    grp.add(body);
    if (def.goldCat) {
      for (const s of [-1, 1]) {
        const ear = new G.Mesh(new G.ConeGeometry(0.11, 0.22, 4), mat);
        ear.position.set(s * 0.24, 0.42, 0); ear.rotation.z = -s * 0.32; grp.add(ear);
      }
    }
    const str = new G.Mesh(new G.CylinderGeometry(0.012, 0.012, 1.1, 4), M('#eef1f4'));
    str.position.y = -0.95;
    grp.add(str);
    return grp;
  }

  function buildYard(homeIdx, hx, hz) {
    const G = T();
    const wx = hx + REL.x, wz = hz + REL.z;
    const root = new G.Group();

    // 6 legs
    const legMat = M('#495057', { m: 0.5 });
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const leg = new G.Mesh(new G.CylinderGeometry(0.07, 0.08, 0.52, 8), legMat);
      leg.position.set(Math.cos(a) * (REL.R - 0.15), 0.26, Math.sin(a) * (REL.R - 0.15));
      root.add(leg);
    }
    // Colorful safety pad rim
    const rim = new G.Mesh(new G.TorusGeometry(REL.R, 0.24, 10, 24), M('#38b8a6', { r: 0.4 }));
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.52;
    rim.castShadow = true;
    root.add(rim);

    // Bouncy cat-face mat
    const matDisc = new G.Mesh(
      new G.CylinderGeometry(REL.R - 0.12, REL.R - 0.12, 0.08, 24),
      new G.MeshStandardMaterial({ map: getCatMatTex(), roughness: 0.65 })
    );
    matDisc.position.y = 0.52;
    matDisc.receiveShadow = true;
    root.add(matDisc);

    // Decorative cat-ear posts at back edge
    for (const s of [-1, 1]) {
      const earPost = new G.Mesh(new G.ConeGeometry(0.28, 0.72, 6), M('#ffd43b', { e: '#ffd43b', ei: 0.15 }));
      earPost.position.set(s * 1.15, 0.96, -REL.R + 0.3);
      earPost.rotation.z = -s * 0.18;
      root.add(earPost);
    }

    // Little cat mascot sitting on the front-right rim
    const mascot = makeCatMascot(G);
    mascot.position.set(REL.R - 0.05, 0.58, 0.55);
    mascot.rotation.y = -0.9;
    root.add(mascot);

    // Floating label
    const lab = H.makeLabel?.('🐱 Pomppupiha', { scale: 2.3, bg: '#0ca678' });
    if (lab) { lab.position.set(0, 2.35, -REL.R - 0.2); root.add(lab); }

    // 5 bobbing balloons
    const balloons = BALLOON_OFFS.map((def, idx) => {
      const mesh = makeBalloon(G, def);
      mesh.position.set(def.dx, def.dy, def.dz);
      root.add(mesh);
      return { def, mesh, alive: true, phase: idx * 1.3 };
    });

    H.addObject(root, wx, 0, wz);
    return { homeIdx, x: wx, z: wz, root, matDisc, mascot, balloons, respawnT: 0, bounceAnim: 0 };
  }

  function spawnRing(x, y, z, col) {
    const G = T();
    if (!H.scene || !G) return;
    const mat = new G.MeshStandardMaterial({ color: col, transparent: true, opacity: 0.85, side: G.DoubleSide, depthWrite: false });
    const m = new G.Mesh(ringGeo323(G, 0.5, 0.85, 20), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    H.scene.add(m);
    rings.push({ mesh: m, life: 0.45, maxLife: 0.45 });
  }

  function spawnConfetti(x, y, z, col) {
    const G = T();
    if (!H.scene || !G) return;
    const geo = new G.BoxGeometry(0.14, 0.14, 0.14);
    const cols = [col, '#ffd43b', '#38b8a6', '#ff5a36', '#ffffff'];
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const m = new G.Mesh(geo, new G.MeshStandardMaterial({ color: cols[k % cols.length] }));
      m.position.set(x, y, z);
      H.scene.add(m);
      confetti.push({
        mesh: m,
        vx: Math.cos(a) * (2.5 + Math.random() * 2.5),
        vy: 3.5 + Math.random() * 3.0,
        vz: Math.sin(a) * (2.5 + Math.random() * 2.5),
        life: 0.75,
      });
    }
  }

  function meow() {
    try {
      H.game?.beep?.(660, 0.08, 'sine', 0.04);
      setTimeout(() => { try { H.game?.beep?.(880, 0.10, 'sine', 0.035); } catch (e) {} }, 85);
    } catch (e) {}
  }

  function awardPop(yard, b, pIdx) {
    if (!b.alive) return false;
    b.alive = false;
    b.mesh.visible = false;
    const wx = yard.x + b.mesh.position.x;
    const wy = b.mesh.position.y;
    const wz = yard.z + b.mesh.position.z;
    spawnConfetti(wx, wy, wz, b.def.col);

    const st = pStats[pIdx] || pStats[0];
    st.popped++;
    const coins = b.def.coins || 1;
    try { H.money?.add?.(pIdx, coins, 'Pomppupiha'); } catch (e) {}
    if (H.players?.[pIdx]) H.players[pIdx].score = (H.players[pIdx].score || 0) + coins;
    try { H.game?.beep?.(b.def.goldCat ? 980 : 720, 0.07, 'triangle', 0.05); } catch (e) {}
    if (b.def.goldCat) {
      meow();
      H.toast?.(pIdx, '🐱 Kultakissapallo poksahti! +' + coins + ' kolikkoa!');
    }

    if (yard.balloons.every(x => !x.alive)) {
      yard.respawnT = 4.0;
      try { H.money?.add?.(pIdx, 5, 'Pomppupiha-bonus'); } catch (e) {}
      if (H.players?.[pIdx]) H.players[pIdx].score = (H.players[pIdx].score || 0) + 5;
      meow();
      H.toast?.(pIdx, '🎉 Kaikki pallot poksautettu! +5 bonuskolikkoa!');
    }
    return true;
  }

  function popAt(x, y, z, r, pIdx) {
    for (const yd of yards) {
      if (Math.abs(x - yd.x) > 5 || Math.abs(z - yd.z) > 5) continue;
      for (const b of yd.balloons) {
        if (!b.alive) continue;
        const bx = yd.x + b.mesh.position.x;
        const by = b.mesh.position.y;
        const bz = yd.z + b.mesh.position.z;
        const rad = r + (b.def.goldCat ? 0.55 : 0.45);
        if ((x - bx) ** 2 + (y - by) ** 2 + (z - bz) ** 2 <= rad * rad) {
          return awardPop(yd, b, pIdx ?? 0);
        }
      }
    }
    return false;
  }

  H.onStart(() => {
    active = true;
    yards = [];
    rings = [];
    confetti = [];
    // Only in Kyläseikkailu (when homes exist)
    if (H.challenge) return;
    const list = H.homes?.HOMES || [
      { x: -54, z: -168 }, { x: 33, z: -168 }, { x: -141, z: -168 }, { x: 144, z: -168 },
    ];
    const n = Math.min(list.length, Math.max(2, (H.players || []).length));
    for (let i = 0; i < n; i++) {
      yards.push(buildYard(i, list[i].x, list[i].z));
    }
  });

  H.onStop(() => {
    active = false;
    yards = [];
    for (const r of rings) H.scene?.remove(r.mesh);
    rings = [];
    for (const c of confetti) H.scene?.remove(c.mesh);
    confetti = [];
  });

  let tAcc = 0;
  H.onUpdate((dt) => {
    if (!active || !yards.length) return;
    tAcc += dt;
    const now = performance.now();

    for (const yd of yards) {
      // Animate trampoline mat bounce recovery
      if (yd.bounceAnim > 0) {
        yd.bounceAnim = Math.max(0, yd.bounceAnim - dt * 5);
        yd.matDisc.position.y = 0.52 - Math.sin(yd.bounceAnim * Math.PI) * 0.16;
      } else {
        yd.matDisc.position.y = 0.52;
      }
      yd.mascot.rotation.z = Math.sin(tAcc * 2.5 + yd.homeIdx) * 0.08;

      // Respawn balloons timer
      if (yd.respawnT > 0) {
        yd.respawnT -= dt;
        if (yd.respawnT <= 0) {
          for (const b of yd.balloons) { b.alive = true; b.mesh.visible = true; }
        }
      }

      // Bobbing balloons
      for (const b of yd.balloons) {
        if (!b.alive) continue;
        b.mesh.position.y = b.def.dy + Math.sin(tAcc * 2.2 + b.phase) * 0.28;
        b.mesh.rotation.y = tAcc * 0.9 + b.phase;
      }

      // Player bounce & mid-air balloon pop
      for (const p of (H.players || [])) {
        if (!p || p.pending || p.car != null || p.moon || p.planet) continue;
        const dx = p.pos.x - yd.x, dz = p.pos.z - yd.z;
        const d2 = dx * dx + dz * dz;
        if (d2 < (REL.R - 0.1) ** 2 && p.pos.y <= 0.85 && (p.vy || 0) <= 1.2) {
          const st = pStats[p.index] || pStats[0];
          const inCombo = (now - st.lastBounce) < 2800;
          st.combo = inCombo ? st.combo + 1 : 1;
          st.bounces++;
          if (st.combo > st.bestCombo) st.bestCombo = st.combo;
          st.lastBounce = now;

          const boost = Math.min(15.5, 11.2 + st.combo * 0.65);
          p.vy = boost;
          p.grounded = false;
          p.pos.y = Math.max(p.pos.y, 0.62);
          yd.bounceAnim = 1;
          spawnRing(yd.x, 0.62, yd.z, st.combo >= 3 ? '#ffd43b' : '#38b8a6');
          try { H.game?.beep?.(260 + Math.min(500, st.combo * 55), 0.11, 'sine', 0.055); } catch (e) {}
          if (st.combo === 3 || (st.combo > 3 && st.combo % 3 === 0)) {
            meow();
            H.toast?.(p.index, '🐱 Pomppukombo ×' + st.combo + '!');
          }
        }
        // Mid-air balloon touch
        if (d2 < 16) {
          for (const b of yd.balloons) {
            if (!b.alive) continue;
            const bx = yd.x + b.mesh.position.x, by = b.mesh.position.y, bz = yd.z + b.mesh.position.z;
            if ((p.pos.x - bx) ** 2 + ((p.pos.y + 1.0) - by) ** 2 + (p.pos.z - bz) ** 2 < 1.35 * 1.35) {
              awardPop(yd, b, p.index);
            }
          }
        }
      }
    }

    // Update rings & confetti
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.life -= dt;
      if (r.life <= 0) {
        H.scene?.remove(r.mesh);
        r.mesh.geometry?.dispose?.();
        r.mesh.material?.dispose?.();
        rings.splice(i, 1);
      } else {
        const k = 1 - r.life / r.maxLife;
        const sc = 1 + k * 2.2;
        r.mesh.scale.set(sc, sc, 1);
        r.mesh.material.opacity = 0.85 * (1 - k);
      }
    }
    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i];
      c.life -= dt;
      c.vy -= 12 * dt;
      c.mesh.position.x += c.vx * dt;
      c.mesh.position.y += c.vy * dt;
      c.mesh.position.z += c.vz * dt;
      c.mesh.rotation.x += 6 * dt;
      c.mesh.rotation.y += 5 * dt;
      if (c.life <= 0 || c.mesh.position.y < 0.05) {
        H.scene?.remove(c.mesh);
        confetti.splice(i, 1);
      }
    }
  });

  const api = {
    REL,
    yards: () => yards.map(y => ({ homeIdx: y.homeIdx, x: y.x, z: y.z, aliveBalloons: y.balloons.filter(b => b.alive).length })),
    popAt,
    stats: (i) => ({ ...(pStats[i] || pStats[0]) }),
  };
  H.homeyard = api;
  H.define?.('homeyard', api);
})();
