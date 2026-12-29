// world319.js – 3.19: kuusipuureunukset kaikille maakartoille (Maa + lentokohteet) yhdistettynä BufferGeometryna (2 piirtokutsua!)
// sekä laajennetun 4× Maan ulkokehän luonnonmaisema (kumpareet, metsäsaarekkeet, kivet, niittykukat).
(function () {
  const H = window.HYYTE;
  if (!H) return;
  const T = () => H.THREE;

  let earthRoot = null;
  let earthSpruceMeshes = [];
  let earthSpruceTotal = 0;
  let earthTrees = [];
  let destRoot = null;
  let destSpruceMeshes = [];
  let destSpruceTotal = 0;
  let active = false;

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /**
   * Yhdistää annetun template-geometrian N kappaletta yhdeksi BufferGeometryksi (1 piirtokutsu!)
   * Tukee Y-rotaatiota, epäsymmetristä skaalausta ja per-instanssi väriä (vertexColors).
   */
  function batchGeo(templateGeo, items, useColor) {
    const G = T();
    const src = templateGeo.index ? templateGeo.toNonIndexed() : templateGeo;
    const posA = src.attributes.position;
    const normA = src.attributes.normal;
    const vCount = posA.count;
    const totalV = vCount * items.length;
    const outPos = new Float32Array(totalV * 3);
    const outNorm = new Float32Array(totalV * 3);
    const outCol = useColor ? new Float32Array(totalV * 3) : null;

    let off = 0;
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const cos = Math.cos(it.rot || 0), sin = Math.sin(it.rot || 0);
      const sx = it.sx ?? 1, sy = it.sy ?? 1, sz = it.sz ?? 1;
      const px = it.x, py = it.y, pz = it.z;
      const r = it.r ?? 1, g = it.g ?? 1, b = it.b ?? 1;
      for (let v = 0; v < vCount; v++) {
        const vx = posA.getX(v) * sx, vy = posA.getY(v) * sy, vz = posA.getZ(v) * sz;
        outPos[off]     = vx * cos + vz * sin + px;
        outPos[off + 1] = vy + py;
        outPos[off + 2] = -vx * sin + vz * cos + pz;
        if (normA) {
          const nx = normA.getX(v), ny = normA.getY(v), nz = normA.getZ(v);
          outNorm[off]     = nx * cos + nz * sin;
          outNorm[off + 1] = ny;
          outNorm[off + 2] = -nx * sin + nz * cos;
        }
        if (outCol) {
          outCol[off] = r; outCol[off + 1] = g; outCol[off + 2] = b;
        }
        off += 3;
      }
    }
    const geo = new G.BufferGeometry();
    geo.setAttribute('position', new G.BufferAttribute(outPos, 3));
    geo.setAttribute('normal', new G.BufferAttribute(outNorm, 3));
    if (outCol) geo.setAttribute('color', new G.BufferAttribute(outCol, 3));
    if (!normA) geo.computeVertexNormals();
    if (src !== templateGeo) src.dispose();
    return geo;
  }

  /**
   * Rakentaa kuusimetsän 2 yhdistetyllä Meshillä: rungot + 3-kerroksiset kuusenneulaset (vertex-värein).
   */
  function buildSpruceBatch(trees, namePrefix) {
    const G = T();
    const n = trees.length;
    if (!n) return { group: new G.Group(), meshes: [], count: 0 };

    const group = new G.Group();
    group.name = namePrefix + '-group';
    group.userData.noMerge = true;

    const trunkTpl = new G.CylinderGeometry(0.22, 0.38, 2.2, 6);
    const tier1Tpl = new G.ConeGeometry(2.15, 3.3, 7);
    const tier2Tpl = new G.ConeGeometry(1.68, 2.9, 7);
    const tier3Tpl = new G.ConeGeometry(1.12, 2.4, 7);

    const trunkItems = [];
    const t1Items = [], t2Items = [], t3Items = [];
    const col = new G.Color();

    for (let i = 0; i < n; i++) {
      const tr = trees[i];
      const s = tr.s, sh = tr.sh || s;
      trunkItems.push({ x: tr.x, y: 1.05 * sh, z: tr.z, sx: s, sy: sh, sz: s, rot: tr.rot });

      const hShift = (tr.tint - 0.5) * 0.04;
      const lShift = (tr.tint - 0.5) * 0.07;

      col.setHSL(0.36 + hShift, 0.52, Math.max(0.14, 0.19 + lShift));
      t1Items.push({ x: tr.x, y: 3.0 * sh, z: tr.z, sx: s, sy: sh, sz: s, rot: tr.rot, r: col.r, g: col.g, b: col.b });

      col.setHSL(0.35 + hShift, 0.55, Math.max(0.17, 0.23 + lShift));
      t2Items.push({ x: tr.x, y: 4.95 * sh, z: tr.z, sx: s, sy: sh, sz: s, rot: tr.rot + 0.45, r: col.r, g: col.g, b: col.b });

      col.setHSL(0.34 + hShift, 0.58, Math.max(0.20, 0.27 + lShift));
      t3Items.push({ x: tr.x, y: 6.65 * sh, z: tr.z, sx: s, sy: sh, sz: s, rot: tr.rot + 0.9, r: col.r, g: col.g, b: col.b });
    }

    const trunkMat = new G.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.95 });
    const leafMat = new G.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.86 });

    const trunkMesh = new G.Mesh(batchGeo(trunkTpl, trunkItems, false), trunkMat);
    const tier1Mesh = new G.Mesh(batchGeo(tier1Tpl, t1Items, true), leafMat);
    const tier2Mesh = new G.Mesh(batchGeo(tier2Tpl, t2Items, true), leafMat);
    const tier3Mesh = new G.Mesh(batchGeo(tier3Tpl, t3Items, true), leafMat);

    trunkMesh.name = namePrefix + '-trunks';
    tier1Mesh.name = namePrefix + '-tier1';
    tier2Mesh.name = namePrefix + '-tier2';
    tier3Mesh.name = namePrefix + '-tier3';

    for (const m of [trunkMesh, tier1Mesh, tier2Mesh, tier3Mesh]) {
      m.frustumCulled = false;
      m.userData.count = n;
      group.add(m);
    }

    trunkTpl.dispose(); tier1Tpl.dispose(); tier2Tpl.dispose(); tier3Tpl.dispose();
    return { group, meshes: [trunkMesh, tier1Mesh, tier2Mesh, tier3Mesh], count: n };
  }

  function buildEarthBorderAndScenery() {
    if (earthRoot && earthRoot.parent) earthRoot.parent.remove(earthRoot);
    earthSpruceMeshes = [];
    earthSpruceTotal = 0;
    earthTrees = [];

    const G = T();
    const L = (H.game && H.game.earthLimit && H.game.earthLimit()) || 800;
    const rand = mulberry32(31901);
    const root = new G.Group();
    root.name = 'world319-earth';
    root.userData.noMerge = true;

    // 1. Tiheä kaksirivinen kuusipuureunus kaikilla neljällä sivulla (±L)
    const trees = [];
    const step = 9.5;
    const rows = [
      { off: 3.5, jitter: 1.4, sMin: 0.9, sMax: 1.25 },
      { off: 11.5, jitter: 2.2, sMin: 1.05, sMax: 1.45 },
    ];
    for (const row of rows) {
      const edge = L + row.off;
      for (let t = -edge; t <= edge; t += step) {
        const j1 = (rand() - 0.5) * row.jitter;
        const j2 = (rand() - 0.5) * row.jitter;
        for (const sign of [-1, 1]) {
          const s = row.sMin + rand() * (row.sMax - row.sMin);
          trees.push({ x: t + j1, z: sign * (edge + j2), s, sh: s * (0.92 + rand() * 0.24), rot: rand() * 6.28, tint: rand() });
        }
        if (Math.abs(t) < edge - step * 0.6) {
          for (const sign of [-1, 1]) {
            const s = row.sMin + rand() * (row.sMax - row.sMin);
            trees.push({ x: sign * (edge + j2), z: t + j1, s, sh: s * (0.92 + rand() * 0.24), rot: rand() * 6.28, tint: rand() });
          }
        }
      }
    }

    // Luonnonmukaisia kuusimetsäsaarekkeita uuteen ulkokehään (430..755 m)
    const groves = [
      { cx: -560, cz: -520, n: 18, r: 45 },
      { cx: 560, cz: -540, n: 18, r: 45 },
      { cx: -580, cz: 540, n: 18, r: 45 },
      { cx: 590, cz: 530, n: 18, r: 45 },
      { cx: 0, cz: -610, n: 16, r: 42 },
      { cx: 0, cz: 620, n: 16, r: 42 },
      { cx: -630, cz: 0, n: 16, r: 42 },
      { cx: 630, cz: 0, n: 16, r: 42 },
    ];
    for (const gv of groves) {
      for (let k = 0; k < gv.n; k++) {
        const a = rand() * Math.PI * 2, rr = 5 + rand() * gv.r;
        const s = 0.85 + rand() * 0.55;
        trees.push({ x: gv.cx + Math.cos(a) * rr, z: gv.cz + Math.sin(a) * rr, s, sh: s * (0.95 + rand() * 0.22), rot: rand() * 6.28, tint: rand() });
      }
    }

    const sp = buildSpruceBatch(trees, 'kuusi-earth');
    root.add(sp.group);
    earthSpruceMeshes = sp.meshes;
    earthSpruceTotal = sp.count;
    earthTrees = trees;

    // 2. Ulkokehän kumpareet, kivet ja niittykukat (3 yhdistettyä piirtokutsua)
    const col = new G.Color();

    const hillTpl = new G.SphereGeometry(14, 10, 7, 0, Math.PI * 2, 0, Math.PI / 2);
    const hillItems = [];
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2 + (rand() - 0.5) * 0.14;
      const rr = 450 + rand() * 290;
      const sx = 1.0 + rand() * 1.4, sy = 0.22 + rand() * 0.35, sz = 1.0 + rand() * 1.4;
      col.setHSL(0.34 + (rand() - 0.5) * 0.04, 0.45, 0.33 + (rand() - 0.5) * 0.06);
      hillItems.push({ x: Math.cos(a) * rr, y: -0.4, z: Math.sin(a) * rr, sx, sy, sz, rot: rand() * 6.28, r: col.r, g: col.g, b: col.b });
    }
    const hillMesh = new G.Mesh(batchGeo(hillTpl, hillItems, true), new G.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.95 }));
    hillMesh.name = 'world319-outer-hills'; hillMesh.frustumCulled = false;
    root.add(hillMesh); hillTpl.dispose();

    const rockTpl = new G.OctahedronGeometry(1.4, 0);
    const rockItems = [];
    for (let i = 0; i < 70; i++) {
      const a = rand() * Math.PI * 2, rr = 430 + rand() * 340;
      const sx = 0.8 + rand() * 1.6, sy = 0.5 + rand() * 0.9, sz = 0.8 + rand() * 1.6;
      rockItems.push({ x: Math.cos(a) * rr, y: sy * 0.45, z: Math.sin(a) * rr, sx, sy, sz, rot: rand() * 6.28 });
    }
    const rockMesh = new G.Mesh(batchGeo(rockTpl, rockItems, false), new G.MeshStandardMaterial({ color: 0x868e96, roughness: 0.92 }));
    rockMesh.name = 'world319-outer-rocks'; rockMesh.frustumCulled = false;
    root.add(rockMesh); rockTpl.dispose();

    const flTpl = new G.ConeGeometry(0.45, 0.7, 5);
    const flItems = [];
    const palette = [0xffd43b, 0xff8787, 0xda77f2, 0x74c0fc, 0xfff3bf];
    for (let i = 0; i < 160; i++) {
      const a = rand() * Math.PI * 2, rr = 420 + rand() * 355;
      const s = 0.7 + rand() * 0.9;
      col.setHex(palette[i % palette.length]);
      flItems.push({ x: Math.cos(a) * rr, y: 0.35, z: Math.sin(a) * rr, sx: s, sy: s, sz: s, rot: rand() * 6.28, r: col.r, g: col.g, b: col.b });
    }
    const flMesh = new G.Mesh(batchGeo(flTpl, flItems, true), new G.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.7 }));
    flMesh.name = 'world319-outer-flowers'; flMesh.frustumCulled = false;
    root.add(flMesh); flTpl.dispose();

    H.scene.add(root);
    earthRoot = root;
  }

  function clearDestBorder() {
    if (destRoot && destRoot.parent) destRoot.parent.remove(destRoot);
    destRoot = null;
    destSpruceMeshes = [];
    destSpruceTotal = 0;
  }

  function buildDestBorder(id, d) {
    clearDestBorder();
    if (!id || !d) return;
    const R = d.R || 140;
    const rand = mulberry32(31900 + id.charCodeAt(0) * 97);
    const trees = [];
    const rings = [
      { r: R + 2.5, n: Math.round((2 * Math.PI * R) / 9.5), sMin: 0.85, sMax: 1.2 },
      { r: R + 9.5, n: Math.round((2 * Math.PI * (R + 8)) / 10.5), sMin: 1.0, sMax: 1.38 },
    ];
    for (const rg of rings) {
      for (let k = 0; k < rg.n; k++) {
        const a = (k / rg.n) * Math.PI * 2 + (rand() - 0.5) * 0.03;
        const rr = rg.r + (rand() - 0.5) * 2.0;
        const s = rg.sMin + rand() * (rg.sMax - rg.sMin);
        trees.push({
          x: d.x + Math.cos(a) * rr,
          z: d.z + Math.sin(a) * rr,
          s,
          sh: s * (0.9 + rand() * 0.24),
          rot: rand() * 6.28,
          tint: rand(),
        });
      }
    }
    const sp = buildSpruceBatch(trees, 'kuusi-dest-' + id);
    sp.group.name = 'world319-dest-' + id;
    H.scene.add(sp.group);
    destRoot = sp.group;
    destSpruceMeshes = sp.meshes;
    destSpruceTotal = sp.count;
  }

  H.on('planeDest', (id, d) => {
    try { buildDestBorder(id, d); } catch (e) { console.warn('world319 dest', e); }
  });

  H.onStart(() => {
    active = true;
    setTimeout(() => {
      if (!active) return;
      try { buildEarthBorderAndScenery(); } catch (e) { console.warn('world319 earth', e); }
    }, 120);
  });

  H.onStop(() => {
    active = false;
    if (earthRoot && earthRoot.parent) earthRoot.parent.remove(earthRoot);
    earthRoot = null;
    earthSpruceMeshes = [];
    earthSpruceTotal = 0;
    earthTrees = [];
    clearDestBorder();
  });

  H.world319 = {
    earthLimit: () => (H.game && H.game.earthLimit && H.game.earthLimit()) || 800,
    earthSpruceCount: () => earthSpruceTotal,
    earthSpruceMeshes: () => earthSpruceMeshes.slice(),
    earthTrees: () => earthTrees,
    destSpruceCount: () => destSpruceTotal,
    destSpruceMeshes: () => destSpruceMeshes.slice(),
    edges: () => {
      const L = (H.game && H.game.earthLimit && H.game.earthLimit()) || 800;
      return { north: L, south: -L, east: L, west: -L, width: L * 2, depth: L * 2 };
    },
  };
})();
