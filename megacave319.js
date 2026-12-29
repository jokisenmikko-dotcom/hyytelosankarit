// megacave319.js – 3.19: Planeettojen 4-tasoinen Megaluola (laaja, syvyyteen menevä luolasto).
// Taso 1 (Ylägalleria, −15 m) → Taso 2 (Sinikristallihalli, −45 m) → Taso 3 (Meripihka- & magmaholvit, −85 m) → Taso 4 (Tähtiytimen holvi, −130 m).
// Sisältää leveät rampit ylös ja alas, syvyys-HUD:n, opastuslyhdyt, lapio-/aarreyhteensopivuuden, pomppukristallit ja piilotetun Kristallikissa-pääsiäismunan.
(function () {
  const H = window.HYYTE;
  if (!H) return;
  const T = () => H.THREE;

  const BODY_IDS = ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'europa', 'titan', 'sun'];
  const MC_X0 = -6600;
  const MC_STEP = 260;
  const MC_Z0 = 0;
  const HALF = 48; // 96 × 96 m per kerros!
  const CEIL_H = 9.5;

  // 4 pystytasoa (y aina >= 2, joten toimii saumattomasti game.js:n pt/voxGroundin kanssa!)
  const LEVELS = [
    { idx: 0, num: 1, y: 38, depth: 15, name: 'Ylägalleria', wall: 0x6b5b4b, floor: 0x3b2f2a, accent: 0xffd43b, light: 0xffe8b0 },
    { idx: 1, num: 2, y: 26, depth: 45, name: 'Sinikristallihalli', wall: 0x26466d, floor: 0x182b44, accent: 0x4dabf7, light: 0x74c0fc },
    { idx: 2, num: 3, y: 14, depth: 85, name: 'Meripihka- & magmaholvit', wall: 0x6c2f1c, floor: 0x3d1a10, accent: 0xff922b, light: 0xffa94d },
    { idx: 3, num: 4, y: 2,  depth: 130, name: 'Tähtiytimen syvin holvi', wall: 0x311b52, floor: 0x1a0e30, accent: 0x63e6be, light: 0xd0bfff },
  ];

  // Leveät 8 m rampit kerrosten välillä (gentle slope: 12 m lasku 28 m matkalla)
  // Jokainen ramppi yhdistää yläkerroksen (fromIdx) ja alakerroksen (toIdx)
  const RAMPS = [
    // Taso 1 (y=38) -> Taso 2 (y=26): Itäsiipi, kulku -Z -> +Z
    { from: 0, to: 1, axis: 'z', x0: 18, x1: 26, z0: -14, z1: 14, yStart: 38, yEnd: 26, dir: 1 },
    // Taso 2 (y=26) -> Taso 3 (y=14): Länsisiipi, kulku +Z -> -Z
    { from: 1, to: 2, axis: 'z', x0: -26, x1: -18, z0: -14, z1: 14, yStart: 26, yEnd: 14, dir: -1 },
    // Taso 3 (y=14) -> Taso 4 (y=2): Eteläsiipi, kulku -X -> +X
    { from: 2, to: 3, axis: 'x', x0: -14, x1: 14, z0: 18, z1: 26, yStart: 14, yEnd: 2, dir: 1 },
  ];

  // Sisäseinät per kerros (luovat keskushallin, 4 siipeä ja ympärikierrettävän rengaskäytävän — ei umpikujia!)
  // Muoto: [x0, z0, x1, z1] suhteessa luolan keskipisteeseen
  const PARTITIONS = [
    // Keskushallin 4 kulmapilariseinää (leveät 16 m kulkuaukot joka ilmansuuntaan!)
    [-16, -16, -9, -14], [9, -16, 16, -14],
    [-16, 14, -9, 16],   [9, 14, 16, 16],
    [-16, -14, -14, -9], [-16, 9, -14, 14],
    [14, -14, 16, -9],   [14, 9, 16, 14],
  ];

  // Sisäpilarit (näyttävät siluetit silhouette318.js:llä kun hahmo kulkee takaa!)
  const PILLARS = [
    [-32, -32], [32, -32], [-32, 32], [32, 32],
    [-32, 0], [32, 0], [0, -28], [0, 28],
    [-8, -8], [8, -8], [-8, 8], [8, 8],
  ];

  // Pomppukristallit (Taso 2 & Taso 4)
  const BOUNCE_PADS = [
    { lv: 1, lx: 0, lz: 0, c: 0x4dabf7 },
    { lv: 1, lx: 0, lz: 34, c: 0x66d9e8 },
    { lv: 3, lx: -32, lz: 0, c: 0x63e6be },
    { lv: 3, lx: 32, lz: 0, c: 0xda77f2 },
  ];

  // Piilotettu kissa-pääsiäismuna syvimmän tason pohjoisalkovissa!
  const CAT_LOCAL = { lv: 3, lx: 0, lz: -39, y: 2 };
  // Pikapaluukristalli syvimmässä holvissa
  const FAST_UP_LOCAL = { lv: 3, lx: 22, lz: 22, y: 2 };

  const caves = Object.create(null); // bodyId -> mc
  const inside = []; // playerIndex -> mc
  const catFound = Object.create(null); // bodyId:playerIdx -> true
  const matCache = new Map();

  const M = (c, e, o = {}) => {
    const k = c + '|' + (e || 0) + '|' + (o.r ?? 0.8) + '|' + (o.op ?? 1);
    if (!matCache.has(k)) {
      matCache.set(k, new (T().MeshStandardMaterial)({
        color: c,
        roughness: o.r ?? 0.8,
        metalness: o.m ?? 0.05,
        emissive: e ? c : 0,
        emissiveIntensity: e || 0,
        transparent: o.op != null && o.op < 1,
        opacity: o.op ?? 1,
      }));
    }
    return matCache.get(k);
  };
  const KL = (i) => { try { return H.keyLabel(i, 'interact'); } catch (e) { return 'E'; } };
  const hud = (i, html) => {
    try {
      H.hud(i, html ? `<span style="background:#1c2541eb;color:#fff;padding:6px 11px;border-radius:10px;font-weight:800;border:1px solid #9775fa66">${html}</span>` : '', 'megacave');
    } catch (e) {}
  };
  const bodies = () => (H.bodies && H.bodies.list) || {};
  const onBody = (p) => p && p._bodyId && p._bodyId !== 'moon' && bodies()[p._bodyId] ? p._bodyId : null;

  function rampYAt(r, lx, lz) {
    if (lx < r.x0 - 0.6 || lx > r.x1 + 0.6 || lz < r.z0 - 0.6 || lz > r.z1 + 0.6) return null;
    let t = 0;
    if (r.axis === 'z') {
      const u = Math.max(0, Math.min(1, (lz - r.z0) / (r.z1 - r.z0)));
      t = r.dir > 0 ? u : (1 - u);
    } else {
      const u = Math.max(0, Math.min(1, (lx - r.x0) / (r.x1 - r.x0)));
      t = r.dir > 0 ? u : (1 - u);
    }
    return r.yStart + (r.yEnd - r.yStart) * t;
  }

  function inRampOpening(lvIdx, lx, lz) {
    // Yläkerroksen lattiassa on aukko ramppia varten, jotta ramppi laskee sujuvasti alemmas
    for (const r of RAMPS) {
      if (r.from === lvIdx && lx > r.x0 + 0.2 && lx < r.x1 - 0.2 && lz > r.z0 + 0.2 && lz < r.z1 - 0.2) {
        return true;
      }
    }
    return false;
  }

  function caveAtPos(x, z) {
    if (x > MC_X0 + 80 || x < MC_X0 - BODY_IDS.length * MC_STEP - 80 || Math.abs(z - MC_Z0) > HALF + 16) return null;
    for (const id of Object.keys(caves)) {
      const mc = caves[id];
      if (Math.abs(x - mc.ix) <= HALF + 10 && Math.abs(z - mc.iz) <= HALF + 10) return mc;
    }
    return null;
  }

  function groundAt(mc, x, z, y) {
    const lx = x - mc.ix, lz = z - mc.iz;
    if (Math.abs(lx) > HALF + 1 || Math.abs(lz) > HALF + 1) return 0;
    const curY = Number.isFinite(y) ? y : 38;
    let best = 2; // pohjakerroksen lattia on aina vähintään 2
    // 1. Kerrosten lattiat (jätetään ramppiaukko auki, jotta pelaaja laskeutuu rampille)
    for (const lv of LEVELS) {
      if (lv.y <= curY + 2.0 && !inRampOpening(lv.idx, lx, lz)) {
        if (lv.y > best) best = lv.y;
      }
    }
    // 2. Rampit
    for (const r of RAMPS) {
      const ry = rampYAt(r, lx, lz);
      if (ry != null && ry <= curY + 2.4 && ry > best) best = ry;
    }
    return best;
  }

  function blockedAt(mc, x, z, y) {
    const lx = x - mc.ix, lz = z - mc.iz;
    if (Math.abs(lx) > HALF - 1.1 || Math.abs(lz) > HALF - 1.1) return true;
    const pad = 0.55;
    // Sisäseinät
    for (const [x0, z0, x1, z1] of PARTITIONS) {
      if (lx > x0 - pad && lx < x1 + pad && lz > z0 - pad && lz < z1 + pad) return true;
    }
    // Pilarit
    for (const [px, pz] of PILLARS) {
      if ((lx - px) ** 2 + (lz - pz) ** 2 < (1.45 + pad) ** 2) return true;
    }
    // Keskuskristalli Tasolla 4
    if (y != null && y < 10 && lx * lx + lz * lz < 3.4 * 3.4) return true;
    return false;
  }

  function levelForY(y) {
    let best = LEVELS[0], bestD = 999;
    for (const lv of LEVELS) {
      const d = Math.abs((y ?? 38) - lv.y);
      if (d < bestD) { bestD = d; best = lv; }
    }
    return best;
  }

  function depthForY(y) {
    // Interpoloitu syvyys metreinä: y=38 -> 15 m, y=2 -> 130 m
    const u = Math.max(0, Math.min(1, (38 - (y ?? 38)) / 36));
    return Math.round(15 + u * 115);
  }

  // Wrap H.voxGround, H.outHooks, ja H.wallHit siististi
  function installHooks() {
    if (!H.voxGround || !H.voxGround.__megacave319) {
      const prev = H.voxGround;
      const fn = (x, z, y) => {
        const mc = caveAtPos(x, z);
        if (mc) return groundAt(mc, x, z, y);
        return prev ? prev(x, z, y) : 0;
      };
      fn.__megacave319 = true;
      H.voxGround = fn;
    }
    if (!H._mc319OutHook) {
      H._mc319OutHook = true;
      H.outHooks = H.outHooks || [];
      H.outHooks.push((x, z) => {
        const mc = caveAtPos(x, z);
        if (!mc) return null;
        return Math.abs(x - mc.ix) > HALF - 1.1 || Math.abs(z - mc.iz) > HALF - 1.1;
      });
    }
    if (H.wallHit && !H.wallHit.__megacave319) {
      const prevW = H.wallHit;
      const fnW = (x, z, r, y) => {
        const mc = caveAtPos(x, z);
        if (mc) return blockedAt(mc, x, z, y);
        return prevW(x, z, r, y);
      };
      fnW.__megacave319 = true;
      H.wallHit = fnW;
    }
  }

  function buildCatShrine(G) {
    const g = new G.Group();
    g.name = 'megacave-cat-shrine';
    const pedMat = M(0x3b2a5a, 0.25, { r: 0.45 });
    const catMat = M(0x96f2d7, 0.95, { r: 0.25, m: 0.2 });
    const earMat = M(0xffb8e6, 0.85, { r: 0.3 });
    const eyeMat = M(0xfff3bf, 1.4, { r: 0.1 });

    // Jalusta
    const ped = new G.Mesh(new G.CylinderGeometry(2.1, 2.5, 0.9, 12), pedMat);
    ped.position.y = 0.45; g.add(ped);
    const ring = new G.Mesh(new G.TorusGeometry(2.2, 0.08, 8, 24), M(0x63e6be, 1.1));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.92; g.add(ring);

    // Kristallikissa (lepäävä, ystävällinen siluetti)
    const body = new G.Mesh(new G.SphereGeometry(0.9, 12, 10), catMat);
    body.scale.set(1.25, 0.72, 0.9); body.position.set(0, 1.45, 0); g.add(body);
    const head = new G.Mesh(new G.SphereGeometry(0.58, 12, 10), catMat);
    head.position.set(0, 1.85, 0.82); g.add(head);
    // Terävät kissankorvat
    for (const s of [-1, 1]) {
      const ear = new G.Mesh(new G.ConeGeometry(0.2, 0.45, 6), catMat);
      ear.position.set(s * 0.34, 2.38, 0.78); ear.rotation.z = -s * 0.22; g.add(ear);
      const inEar = new G.Mesh(new G.ConeGeometry(0.1, 0.28, 6), earMat);
      inEar.position.set(s * 0.34, 2.36, 0.84); inEar.rotation.z = -s * 0.22; g.add(inEar);
      const eye = new G.Mesh(new G.SphereGeometry(0.08, 8, 6), eyeMat);
      eye.position.set(s * 0.2, 1.92, 1.34); g.add(eye);
    }
    // Käyrä häntä
    const tail = new G.Mesh(new G.TorusGeometry(0.55, 0.11, 8, 18, Math.PI * 1.15), catMat);
    tail.position.set(0.65, 1.35, -0.45); tail.rotation.set(Math.PI / 2, 0, -0.6); g.add(tail);

    const lab = H.makeLabel('🐱 Kristallikissan alttari', { scale: 3.4, bg: '#3b1f6e' });
    lab.position.set(0, 3.6, 0); g.add(lab);
    return g;
  }

  function buildSurfaceEntrance(id, info) {
    if (caves[id]) return;
    const b = bodies()[id];
    if (!b) return;
    const G = T();
    const bi = Math.max(0, BODY_IDS.indexOf(id));
    const ang = 0.88;
    const rr = 62;
    const mx = b.mx + Math.cos(ang) * rr;
    const mz = b.mz + Math.sin(ang) * rr;
    const yaw = Math.atan2(b.mx - mx, b.mz - mz);
    const fx = Math.sin(yaw), fz = Math.cos(yaw);

    const g = new G.Group();
    g.name = 'megacave-entrance-' + id;

    // Mahtava kalliokumpu + loistava kaksoiskristalliportti
    const mound = new G.Mesh(new G.SphereGeometry(8.2, 14, 10), M(b.ground || 0x777777, 0.1));
    mound.scale.set(1.35, 0.92, 0.85); mound.position.set(0, 0.4, -2.8); g.add(mound);

    const acc = b.accent || 0x9775fa;
    const arch = new G.Mesh(new G.TorusGeometry(4.2, 0.65, 10, 24, Math.PI), M(acc, 0.85));
    arch.position.set(0, 0.5, 4.4); g.add(arch);

    for (const s of [-1, 1]) {
      const spire = new G.Mesh(new G.ConeGeometry(1.1, 7.8, 6), M(0x9775fa, 0.95));
      spire.position.set(s * 5.2, 3.8, 4.6); spire.rotation.z = -s * 0.14; g.add(spire);
      const gem = new G.Mesh(new G.OctahedronGeometry(0.75), M(0x63e6be, 1.3));
      gem.position.set(s * 5.7, 8.2, 4.6); g.add(gem);
    }

    const hole = new G.Mesh(new G.CircleGeometry(3.7, 24), M(0x070410, 0));
    hole.position.set(0, 3.1, 4.55); g.add(hole);

    const lab = H.makeLabel('🕳️ MEGALUOLA · 4 tasoa', { scale: 5.6, w: 1100, size: 58, bg: '#5f3dc4' });
    lab.position.set(0, 9.6, 4.5); g.add(lab);

    g.position.set(mx, 0, mz);
    g.rotation.y = yaw;
    info.root.add(g);

    const entry = { x: mx + fx * 7.8, z: mz + fz * 7.8 };
    const shovelPos = { x: mx + fx * 9.8 + fz * 2.4, z: mz + fz * 9.8 - fx * 2.4 };

    // Lapio suuaukon vieressä
    const sh = new G.Group();
    const shH = new G.Mesh(new G.CylinderGeometry(0.05, 0.05, 1.3, 8), M(0x8b5a2b, 0));
    shH.position.y = 0.65; sh.add(shH);
    const shB = new G.Mesh(new G.BoxGeometry(0.4, 0.45, 0.05), M(0xadb5bd, 0));
    shB.position.y = -0.1; sh.add(shB);
    sh.position.set(shovelPos.x, 0.25, shovelPos.z);
    sh.rotation.z = Math.PI / 2;
    info.root.add(sh);

    try { H.obstacle(mx, mz, 5.6, 6); } catch (e) {}

    caves[id] = {
      body: id,
      ix: MC_X0 - bi * MC_STEP,
      iz: MC_Z0,
      mouth: { x: mx, z: mz },
      entry,
      yaw,
      shovel: sh,
      shovelPos,
      root: null,
      lamp: null,
      coreCrystal: null,
      items: [],
      digs: [],
      built: false,
    };
  }

  function buildInterior(mc) {
    if (mc.built && mc.root) return;
    const G = T();
    const root = new G.Group();
    root.name = 'megacave-interior-' + mc.body;
    root.userData.noMerge = true;

    const bx = (w, h, d, m, lx, y, lz, parent = root) => {
      const o = new G.Mesh(new G.BoxGeometry(w, h, d), m);
      o.position.set(mc.ix + lx, y, mc.iz + lz);
      parent.add(o);
      return o;
    };

    // Rakennetaan kaikki 4 pystytasoa
    for (const lv of LEVELS) {
      const floorMat = M(lv.floor, 0.18, { r: 0.88 });
      const wallMat = M(lv.wall, 0.22, { r: 0.82 });
      const accMat = M(lv.accent, 0.9, { r: 0.3 });

      // Lattia: jos tasolla on ramppi alas, tehdään lattia 4 osaan jotta ramppiaukko jää selkeästi auki
      const rDown = RAMPS.find(r => r.from === lv.idx);
      if (rDown) {
        // Vasen, oikea, pohjoinen ja eteläinen lattiapala aukon ympärille
        const wL = (rDown.x0 - (-HALF));
        const wR = (HALF - rDown.x1);
        const dN = (rDown.z0 - (-HALF));
        const dS = (HALF - rDown.z1);
        if (wL > 0.2) bx(wL, 0.5, HALF * 2, floorMat, -HALF + wL / 2, lv.y - 0.25, 0);
        if (wR > 0.2) bx(wR, 0.5, HALF * 2, floorMat, rDown.x1 + wR / 2, lv.y - 0.25, 0);
        if (dN > 0.2) bx(rDown.x1 - rDown.x0, 0.5, dN, floorMat, (rDown.x0 + rDown.x1) / 2, lv.y - 0.25, -HALF + dN / 2);
        if (dS > 0.2) bx(rDown.x1 - rDown.x0, 0.5, dS, floorMat, (rDown.x0 + rDown.x1) / 2, lv.y - 0.25, rDown.z1 + dS / 2);
        // Hohtavat kaiteet ramppiaukon sivuilla
        bx(0.35, 1.0, rDown.z1 - rDown.z0, accMat, rDown.x0 - 0.2, lv.y + 0.5, (rDown.z0 + rDown.z1) / 2);
        bx(0.35, 1.0, rDown.z1 - rDown.z0, accMat, rDown.x1 + 0.2, lv.y + 0.5, (rDown.z0 + rDown.z1) / 2);
      } else {
        bx(HALF * 2, 0.5, HALF * 2, floorMat, 0, lv.y - 0.25, 0);
      }

      // Ulkoseinät (4 kpl)
      bx(HALF * 2 + 2, CEIL_H, 1.4, wallMat, 0, lv.y + CEIL_H / 2, -HALF - 0.5);
      bx(HALF * 2 + 2, CEIL_H, 1.4, wallMat, 0, lv.y + CEIL_H / 2, HALF + 0.5);
      bx(1.4, CEIL_H, HALF * 2 + 2, wallMat, -HALF - 0.5, lv.y + CEIL_H / 2, 0);
      bx(1.4, CEIL_H, HALF * 2 + 2, wallMat, HALF + 0.5, lv.y + CEIL_H / 2, 0);

      // Ylin katto vain Tasolle 1 (alemmat tasot saavat yläpuolisen tason lattian katokseen!)
      if (lv.idx === 0) {
        bx(HALF * 2 + 2, 0.8, HALF * 2 + 2, M(0x211b18, 0), 0, lv.y + CEIL_H + 0.2, 0);
      }

      // Sisäseinät (keskushalli + leveät kulkuaukot)
      for (const [x0, z0, x1, z1] of PARTITIONS) {
        bx(x1 - x0, CEIL_H - 0.6, z1 - z0, wallMat, (x0 + x1) / 2, lv.y + (CEIL_H - 0.6) / 2, (z0 + z1) / 2);
      }

      // Sisäpilarit + hohtavat kristallirenkaat + opastuslyhdyt (yhdistetään H.mergeStaticilla)
      const decG = new G.Group();
      const pilGeo = new G.CylinderGeometry(1.25, 1.45, CEIL_H - 0.4, 8);
      const ringGeo = new G.TorusGeometry(1.45, 0.14, 6, 16);
      PILLARS.forEach(([px, pz]) => {
        const pil = new G.Mesh(pilGeo, wallMat);
        pil.position.set(mc.ix + px, lv.y + (CEIL_H - 0.4) / 2, mc.iz + pz);
        decG.add(pil);
        const rng = new G.Mesh(ringGeo, accMat);
        rng.position.set(mc.ix + px, lv.y + 3.2, mc.iz + pz);
        rng.rotation.x = Math.PI / 2;
        decG.add(rng);
      });
      const lanternPts = [
        [-22, -22], [22, -22], [-22, 22], [22, 22],
        [0, -34], [0, 34], [-36, 0], [36, 0],
      ];
      const lanGeo = new G.OctahedronGeometry(0.45);
      lanternPts.forEach(([lx, lz], k) => {
        const lan = new G.Mesh(lanGeo, accMat);
        lan.position.set(mc.ix + lx, lv.y + 4.4, mc.iz + lz);
        lan.rotation.y = k * 0.5;
        lan.scale.set(1, 1.3, 1);
        decG.add(lan);
      });
      root.add(decG);
      try { H.mergeStatic?.(decG, new Set()); } catch (e) {}

      // Teemakoristeet per taso
      if (lv.idx === 1) {
        // Sinikristallihalli: isot kristallikaaret
        for (const zc of [-24, 24]) {
          const arc = new G.Mesh(new G.TorusGeometry(6.5, 0.45, 8, 20, Math.PI), accMat);
          arc.position.set(mc.ix, lv.y, mc.iz + zc); root.add(arc);
        }
      } else if (lv.idx === 2) {
        // Meripihka & magma: hehkuvat magmajuovat lattiassa
        bx(3.2, 0.08, 70, M(0xff6b00, 1.0), -28, lv.y + 0.05, 0);
        bx(3.2, 0.08, 70, M(0xff6b00, 1.0), 28, lv.y + 0.05, 0);
      } else if (lv.idx === 3) {
        // Syvin holvi: pyörivä Tähtiydin-kristalli keskellä!
        const core = new G.Mesh(new G.OctahedronGeometry(3.2, 1), M(0x9775fa, 1.25, { r: 0.2 }));
        core.position.set(mc.ix, lv.y + 4.4, mc.iz);
        root.add(core);
        mc.coreCrystal = core;
        const base = new G.Mesh(new G.CylinderGeometry(3.4, 4.0, 0.7, 16), M(0x3b2a5a, 0.35));
        base.position.set(mc.ix, lv.y + 0.35, mc.iz);
        root.add(base);

        // Piilotettu Kristallikissa-pääsiäismuna pohjoisalkovissa!
        const catG = buildCatShrine(G);
        catG.position.set(mc.ix + CAT_LOCAL.lx, CAT_LOCAL.y, mc.iz + CAT_LOCAL.lz);
        root.add(catG);

        // Pikapaluukristalli ylös Tasolle 1
        const fu = new G.Mesh(new G.OctahedronGeometry(1.1), M(0x63e6be, 1.3));
        fu.position.set(mc.ix + FAST_UP_LOCAL.lx, FAST_UP_LOCAL.y + 1.8, mc.iz + FAST_UP_LOCAL.lz);
        root.add(fu);
        const fuLab = H.makeLabel('✨ Pikapaluu ylös (Taso 1)', { scale: 3.4, bg: '#0ca678' });
        fuLab.position.set(mc.ix + FAST_UP_LOCAL.lx, FAST_UP_LOCAL.y + 4.0, mc.iz + FAST_UP_LOCAL.lz);
        root.add(fuLab);
      }
    }

    // Rakennetaan leveät rampit + opastekyltit kerrosten välille
    for (const r of RAMPS) {
      const len = r.axis === 'z' ? (r.z1 - r.z0) : (r.x1 - r.x0);
      const wid = r.axis === 'z' ? (r.x1 - r.x0) : (r.z1 - r.z0);
      const dy = r.yEnd - r.yStart; // -12
      const slopeLen = Math.hypot(len, dy);
      const pitch = Math.atan2(Math.abs(dy), len);
      const cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2, cy = (r.yStart + r.yEnd) / 2;

      const rMat = M(LEVELS[r.to].accent, 0.35, { r: 0.65 });
      const rampGeo = r.axis === 'z'
        ? new G.BoxGeometry(wid, 0.45, slopeLen)
        : new G.BoxGeometry(slopeLen, 0.45, wid);
      const rampMesh = new G.Mesh(rampGeo, rMat);
      rampMesh.position.set(mc.ix + cx, cy - 0.18, mc.iz + cz);
      if (r.axis === 'z') rampMesh.rotation.x = r.dir > 0 ? pitch : -pitch;
      else rampMesh.rotation.z = r.dir > 0 ? -pitch : pitch;
      root.add(rampMesh);

      // Opastekyltit ylä- ja alapäähän
      const topX = r.axis === 'x' ? (r.dir > 0 ? r.x0 - 2 : r.x1 + 2) : cx;
      const topZ = r.axis === 'z' ? (r.dir > 0 ? r.z0 - 2 : r.z1 + 2) : cz;
      const botX = r.axis === 'x' ? (r.dir > 0 ? r.x1 + 2 : r.x0 - 2) : cx;
      const botZ = r.axis === 'z' ? (r.dir > 0 ? r.z1 + 2 : r.z0 - 2) : cz;

      const downLab = H.makeLabel(`⬇️ Taso ${r.to + 1}: ${LEVELS[r.to].name}`, { scale: 4.0, w: 960, size: 46, bg: '#5f3dc4' });
      downLab.position.set(mc.ix + topX, r.yStart + 4.4, mc.iz + topZ);
      root.add(downLab);

      const upLab = H.makeLabel(`⬆️ Takaisin: Taso ${r.from + 1}`, { scale: 3.6, w: 800, size: 44, bg: '#2b8a3e' });
      upLab.position.set(mc.ix + botX, r.yEnd + 4.4, mc.iz + botZ);
      root.add(upLab);
    }

    // Pomppukristallit
    for (const bp of BOUNCE_PADS) {
      const y = LEVELS[bp.lv].y;
      const pad = new G.Mesh(new G.CylinderGeometry(2.1, 2.4, 0.35, 16), M(bp.c, 0.9));
      pad.position.set(mc.ix + bp.lx, y + 0.18, mc.iz + bp.lz);
      root.add(pad);
    }

    // Uloskäyntiportti Tasolla 1
    const exArch = new G.Mesh(new G.TorusGeometry(3.2, 0.35, 8, 20, Math.PI), M(0x51cf66, 0.9));
    exArch.position.set(mc.ix, LEVELS[0].y, mc.iz - 44);
    root.add(exArch);
    const exLab = H.makeLabel('⬆️ Ulos Megaluolasta', { scale: 4.2, bg: '#2b8a3e' });
    exLab.position.set(mc.ix, LEVELS[0].y + 4.6, mc.iz - 43);
    root.add(exLab);

    // Seuraava kohdevalo pelaajan mukana + yleisvalo
    const lamp = new G.PointLight(0xffe8b0, 4.2, 85, 1.1);
    lamp.position.set(mc.ix, LEVELS[0].y + 5, mc.iz - 36);
    root.add(lamp);
    mc.lamp = lamp;

    H.scene.add(root);
    mc.root = root;
    mc.built = true;
  }

  function stockInterior(mc) {
    const G = T();
    (mc.items || []).forEach(it => it.g.parent && it.g.parent.remove(it.g));
    (mc.digs || []).forEach(dg => dg.g.parent && dg.g.parent.remove(dg.g));
    mc.items = [];
    mc.digs = [];

    const itemSpots = [
      // Taso 1
      { lv: 0, lx: -34, lz: -24 }, { lv: 0, lx: 34, lz: 24 }, { lv: 0, lx: 0, lz: 34 },
      // Taso 2
      { lv: 1, lx: -34, lz: 26 }, { lv: 1, lx: 34, lz: -26 }, { lv: 1, lx: 0, lz: -34 },
      // Taso 3
      { lv: 2, lx: -36, lz: -22 }, { lv: 2, lx: 36, lz: 22 }, { lv: 2, lx: -24, lz: 36 },
      // Taso 4 (arvokkaimmat)
      { lv: 3, lx: -36, lz: -32 }, { lv: 3, lx: 36, lz: -32 }, { lv: 3, lx: 0, lz: 36 },
    ];
    const digSpots = [
      { lv: 0, lx: -24, lz: 24 }, { lv: 0, lx: 24, lz: -28 },
      { lv: 1, lx: 26, lz: 26 },  { lv: 1, lx: -36, lz: -18 },
      { lv: 2, lx: -26, lz: -26 }, { lv: 2, lx: 36, lz: -18 },
      { lv: 3, lx: -24, lz: 24 }, { lv: 3, lx: 26, lz: -24 }, { lv: 3, lx: 0, lz: 14 },
    ];

    const gemCols = [0xffd43b, 0x4dabf7, 0xff922b, 0x63e6be];
    for (const sp of itemSpots) {
      const y = LEVELS[sp.lv].y;
      const g = new G.Group();
      const gem = new G.Mesh(new G.OctahedronGeometry(0.55), M(gemCols[sp.lv], 1.1));
      gem.position.y = 1.1; g.add(gem);
      const ped = new G.Mesh(new G.CylinderGeometry(0.5, 0.65, 0.4, 8), M(0x495057, 0));
      ped.position.y = 0.2; g.add(ped);
      g.position.set(mc.ix + sp.lx, y, mc.iz + sp.lz);
      mc.root.add(g);
      mc.items.push({ g, gem, lv: sp.lv, x: mc.ix + sp.lx, y, z: mc.iz + sp.lz, coins: 4 + sp.lv * 3 });
    }
    for (const sp of digSpots) {
      const y = LEVELS[sp.lv].y;
      const g = new G.Group();
      const mound = new G.Mesh(new G.SphereGeometry(0.95, 10, 8), M(0x5c4033, 0.1));
      mound.scale.y = 0.35; g.add(mound);
      const s1 = new G.Mesh(new G.SphereGeometry(0.14, 6, 6), M(0xffffff, 1.2)); s1.position.set(0.22, 0.38, 0.12); g.add(s1);
      const s2 = new G.Mesh(new G.SphereGeometry(0.12, 6, 6), M(0xffe066, 1.2)); s2.position.set(-0.24, 0.34, -0.15); g.add(s2);
      g.position.set(mc.ix + sp.lx, y, mc.iz + sp.lz);
      mc.root.add(g);
      mc.digs.push({ g, lv: sp.lv, x: mc.ix + sp.lx, y, z: mc.iz + sp.lz, coins: 5 + sp.lv * 4 });
    }
  }

  function rewardTreasure(i, bodyId, bonusCoins) {
    try {
      const p315 = H.planets315;
      const list = p315 && p315.TREASURES && (p315.TREASURES[bodyId] || p315.TREASURES.mars);
      const tr = list && list.length ? list[Math.floor(Math.random() * list.length)] : null;
      if (tr && p315.addToBag) p315.addToBag(i, tr.id);
      if (bonusCoins > 0) H.wallet?.add?.(i, bonusCoins);
      return tr ? `${tr.e} ${tr.name} (+${bonusCoins} 🪙)` : `+${bonusCoins} 🪙`;
    } catch (e) {
      return `+${bonusCoins} 🪙`;
    }
  }

  function enter(p, mc) {
    if (!p || !mc) return false;
    installHooks();
    buildInterior(mc);
    stockInterior(mc);
    mc.root.visible = true;
    inside[p.index] = mc;
    p._megacave = mc;
    p.pos.set(mc.ix, LEVELS[0].y + 0.15, mc.iz - 39);
    p.yaw = Math.PI; p.vy = 0; p.speed = 0; p.grounded = true; p.enterLock = 0.4; p.camS = null;
    H.toast?.(p.index, '🕳️ Megaluola (4 tasoa)! Etsi rampit alas syvimpään holviin.');
    H.beep?.(330, 0.12, 'triangle', 0.05);
    return true;
  }

  function leave(p, quiet) {
    if (!p) return false;
    const mc = inside[p.index];
    if (!mc) return false;
    inside[p.index] = null;
    p._megacave = null;
    hud(p.index, '');
    if (!quiet) {
      const fx = Math.sin(mc.yaw), fz = Math.cos(mc.yaw);
      p.pos.set(mc.mouth.x + fx * 11, 0.15, mc.mouth.z + fz * 11);
      p.yaw = Math.atan2(fx, fz);
      p.vy = 0; p.speed = 0; p.enterLock = 0.4; p.camS = null;
      H.toast?.(p.index, '☀️ Palasit planeetan pinnalle!');
      H.beep?.(523, 0.12, 'sine', 0.05);
    }
    if (!inside.some(c => c === mc) && mc.root) mc.root.visible = false;
    return true;
  }

  function gotoLevel(i, levelNum) {
    const p = H.players && H.players[i];
    const mc = inside[i];
    if (!p || !mc) return false;
    const lv = LEVELS[Math.max(0, Math.min(LEVELS.length - 1, (levelNum | 0) - 1))];
    // Turvallinen piste kunkin tason avoimessa osassa
    const spots = [
      { lx: 0, lz: -36 },
      { lx: 10, lz: 20 },
      { lx: -22, lz: -22 },
      { lx: 0, lz: -22 },
    ];
    const sp = spots[lv.idx];
    p.pos.set(mc.ix + sp.lx, lv.y + 0.15, mc.iz + sp.lz);
    p.vy = 0; p.speed = 0; p.grounded = true; p.camS = null;
    return true;
  }

  function tick(dt) {
    dt = Math.min(dt || 0.016, 0.1);
    const players = H.players || [];
    for (const p of players) {
      if (!p) continue;
      const i = p.index;
      const bid = onBody(p);
      const mc = inside[i];

      if (mc && !bid) {
        leave(p, true);
        continue;
      }

      const press = () => { try { return H.pressed(i, 'interact'); } catch (e) { return false; } };

      if (mc) {
        const lv = levelForY(p.pos.y);
        const depth = depthForY(p.pos.y);
        if (mc.lamp) {
          mc.lamp.position.set(p.pos.x, p.pos.y + 5.2, p.pos.z);
          mc.lamp.color.setHex(lv.light);
        }
        if (mc.coreCrystal) {
          mc.coreCrystal.rotation.y += dt * 0.9;
          mc.coreCrystal.position.y = LEVELS[3].y + 4.4 + Math.sin((H.time || 0) * 2) * 0.35;
        }
        mc.items.forEach(it => {
          it.gem.rotation.y += dt * 2.2;
          it.gem.position.y = 1.1 + Math.sin(it.gem.rotation.y) * 0.18;
        });

        // Pomppukristallit
        for (const bp of BOUNCE_PADS) {
          if (Math.abs(p.pos.y - LEVELS[bp.lv].y) < 1.4 && Math.hypot(p.pos.x - (mc.ix + bp.lx), p.pos.z - (mc.iz + bp.lz)) < 2.2 && (p.vy || 0) <= 0.5) {
            p.vy = 13.5; p.grounded = false;
            H.beep?.(660, 0.1, 'triangle', 0.05);
          }
        }

        // Kaivamisanimaatio
        if (p._mcDigT > 0) {
          p._mcDigT -= dt;
          p.lock = true; p.lockHint = '⛏️ Kaivetaan Megaluolassa…';
          if (p._mcDigT <= 0) {
            p.lock = false; p.lockHint = null;
            const prize = rewardTreasure(i, mc.body, p._mcDigCoins || 8);
            H.toast?.(i, `✨ Kaivoit Megaluolasta: ${prize}`);
          }
          continue;
        }

        const atExit = lv.idx === 0 && Math.hypot(p.pos.x - mc.ix, p.pos.z - (mc.iz - 43)) < 3.4;
        const atFastUp = lv.idx === 3 && Math.hypot(p.pos.x - (mc.ix + FAST_UP_LOCAL.lx), p.pos.z - (mc.iz + FAST_UP_LOCAL.lz)) < 2.8;
        const atCat = lv.idx === 3 && Math.hypot(p.pos.x - (mc.ix + CAT_LOCAL.lx), p.pos.z - (mc.iz + CAT_LOCAL.lz)) < 3.5;
        const nearItem = mc.items.find(it => Math.abs(p.pos.y - it.y) < 2.2 && Math.hypot(p.pos.x - it.x, p.pos.z - it.z) < 2.0);
        const nearDig = mc.digs.find(dg => Math.abs(p.pos.y - dg.y) < 2.2 && Math.hypot(p.pos.x - dg.x, p.pos.z - dg.z) < 2.0);

        const bagN = H.planets315?.bagCount?.(i) ?? 0;
        let msg = `🕳️ Megaluola · Taso ${lv.num}/4 · −${depth} m · ${lv.name} · 🎒 ${bagN}`;
        if (atExit) msg += ` · ⬆️ [${KL(i)}] Ulos`;
        else if (atFastUp) msg += ` · ✨ [${KL(i)}] Pikapaluu ylös`;
        else if (atCat) msg += ` · 🐱 [${KL(i)}] Silitä kristallikissaa`;
        else if (nearItem) msg += ` · ✨ [${KL(i)}] Ota aarre`;
        else if (nearDig) msg += p._shovel ? ` · ⛏️ [${KL(i)}] Kaiva` : ' · ⛏️ Tarvitset lapion';
        hud(i, msg);

        if (press()) {
          if (atExit) leave(p);
          else if (atFastUp) {
            gotoLevel(i, 1);
            H.toast?.(i, '✨ Pikapaluu Tasolle 1!');
            H.beep?.(784, 0.12, 'sine', 0.05);
          } else if (atCat) {
            const key = mc.body + ':' + i;
            if (!catFound[key]) {
              catFound[key] = true;
              H.wallet?.add?.(i, 15);
              H.toast?.(i, '🐱 Kristallikissa kehrää hiljaa syvimmässä holvissa! +15 🪙');
            } else {
              H.toast?.(i, '🐱 Kristallikissa kehrää tyytyväisenä ✨');
            }
            H.beep?.(587, 0.14, 'sine', 0.05);
          } else if (nearItem) {
            mc.items.splice(mc.items.indexOf(nearItem), 1);
            nearItem.g.parent && nearItem.g.parent.remove(nearItem.g);
            const prize = rewardTreasure(i, mc.body, nearItem.coins);
            H.toast?.(i, `🎒 Megaluolan aarre: ${prize}`);
            H.beep?.(660, 0.1, 'triangle', 0.05);
          } else if (nearDig && p._shovel) {
            mc.digs.splice(mc.digs.indexOf(nearDig), 1);
            nearDig.g.parent && nearDig.g.parent.remove(nearDig.g);
            p._mcDigCoins = nearDig.coins;
            p._mcDigT = 1.0;
          }
        }
        continue;
      }

      // Planeetan pinnalla: Megaluolan suuaukko & lapio
      if (!bid) { hud(i, ''); continue; }
      const surf = caves[bid];
      if (!surf) { hud(i, ''); continue; }
      const dEntry = Math.hypot(p.pos.x - surf.entry.x, p.pos.z - surf.entry.z);
      const dShovel = surf.shovel.visible ? Math.hypot(p.pos.x - surf.shovelPos.x, p.pos.z - surf.shovelPos.z) : 999;

      if (dShovel < 2.2 && !p._shovel) {
        hud(i, `🪏 Paina ${KL(i)}: ota Megaluolan lapio`);
        if (press()) {
          H.planets315?.setShovel?.(i, true);
          surf.shovel.visible = false;
          setTimeout(() => { if (surf.shovel) surf.shovel.visible = true; }, 3000);
          H.toast?.(i, '🪏 Lapio mukana! Kaiva Megaluolan ✨-kohdista.');
        }
      } else if (dEntry < 4.5) {
        hud(i, `🕳️ Paina ${KL(i)}: astu Megaluolaan (4 tasoa)`);
        if (press()) enter(p, surf);
      } else {
        hud(i, '');
      }
    }
  }

  H.on('bodyBuilt', (id, info) => {
    try { buildSurfaceEntrance(id, info); } catch (e) { console.warn('megacave319', id, e); }
  });
  H.onStart(() => { installHooks(); });
  H.onUpdate((dt) => { try { tick(dt); } catch (e) { console.warn('megacave319 tick', e); } });
  H.onStop(() => {
    for (const id of Object.keys(caves)) {
      const mc = caves[id];
      if (mc && mc.root && mc.root.parent) mc.root.parent.remove(mc.root);
      delete caves[id];
    }
    inside.length = 0;
  });

  H.megacave319 = {
    LEVELS,
    RAMPS,
    info: (id) => caves[id] || null,
    all: () => Object.values(caves),
    enter: (i, id) => {
      const p = H.players && H.players[i];
      const bid = id || (p && p._bodyId);
      const mc = caves[bid];
      return p && mc ? enter(p, mc) : false;
    },
    leave: (i, quiet) => leave(H.players && H.players[i], quiet),
    inside: (i) => inside[i] || null,
    levelOf: (i) => {
      const p = H.players && H.players[i];
      if (!p || !inside[i]) return null;
      return levelForY(p.pos.y);
    },
    depthOf: (i) => {
      const p = H.players && H.players[i];
      if (!p || !inside[i]) return 0;
      return depthForY(p.pos.y);
    },
    gotoLevel,
    catPos: (id) => {
      const mc = caves[id];
      return mc ? { x: mc.ix + CAT_LOCAL.lx, y: CAT_LOCAL.y, z: mc.iz + CAT_LOCAL.lz } : null;
    },
  };
})();
