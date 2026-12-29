// cats316.js – 3.16: uutta sisältöä planeetoille ja lentokohteisiin + piilotetut kissat (kissabongaus).
// Kissabongaus: jokaisella pelaajalla oma löydettyjen kissojen lista (localStorage hyyte-kissat). Kaikki löytäneelle palkinto reppuun.
(function () {
  const H = window.HYYTE;
  if (!H) return;
  const T = () => H.THREE;
  const mat = (c, e) => new (T().MeshStandardMaterial)({ color: c, roughness: 0.7, emissive: e ? c : 0x000000, emissiveIntensity: e || 0 });
  const mesh = (geo, m, x, y, z, p) => { const o = new (T().Mesh)(geo, m); o.position.set(x, y, z); p && p.add(o); return o; };
  const G = () => T().Group, Sph = (r) => new (T().SphereGeometry)(r, 12, 9), Box = (w, h, d) => new (T().BoxGeometry)(w, h, d);
  const Cyl = (a, b, h, s = 12) => new (T().CylinderGeometry)(a, b, h, s), Cone = (r, h) => new (T().ConeGeometry)(r, h, 4);

  // ---------- kissahahmo ----------
  function catMesh(color = 0xf4a261, opt = {}) {
    const g = new (G())();
    const body = mesh(Sph(0.42), mat(color), 0, 0.42, -0.1, g); body.scale.set(1, 0.9, 1.35);
    const head = mesh(Sph(0.32), mat(color), 0, 0.78, 0.38, g);
    for (const s of [-1, 1]) { const ear = mesh(Cone(0.13, 0.28), mat(opt.ear || color), s * 0.18, 1.08, 0.36, g); ear.rotation.y = Math.PI / 4; }
    for (const s of [-1, 1]) mesh(Sph(0.05), mat(0x2b8a3e, 0.4), s * 0.12, 0.82, 0.67, g);
    mesh(Sph(0.045), mat(0xff8fab), 0, 0.73, 0.7, g);
    const tail = mesh(Cyl(0.06, 0.08, 0.8), mat(color), 0, 0.75, -0.62, g); tail.rotation.x = -0.6; tail.name = 'tail';
    if (opt.collar) mesh(new (T().TorusGeometry)(0.24, 0.05, 6, 16), mat(opt.collar), 0, 0.6, 0.3, g).rotation.x = Math.PI / 2;
    return g;
  }

  // ---------- kissabongaus ----------
  const CATS = {}; // id -> { name, hint }
  const reg = (id, name) => { CATS[id] = { name }; };
  const foundOf = (i) => { const d = H.load('kissat', { v: 1, p: {} }) || { v: 1, p: {} }; return (d.p && d.p[i]) || []; };
  const total = () => Object.keys(CATS).length;
  function find(i, id) {
    if (!CATS[id]) return false;
    const d = H.load('kissat', { v: 1, p: {} }) || { v: 1, p: {} }; d.p = d.p || {};
    const L = d.p[i] || (d.p[i] = []);
    if (L.includes(id)) { H.toast(i, `🐱 ${CATS[id].name} – tämä on jo bongattu (${L.length}/${total()})`); return false; }
    L.push(id); H.save('kissat', d);
    H.beep?.(1200, 0.1, 'triangle', 0.06); setTimeout(() => H.beep?.(1500, 0.12, 'triangle', 0.06), 120);
    if (L.length >= total()) {
      try { H.planets315?.addToBag?.(i, 'kultakissa'); } catch (e) {}
      H.toast(i, `🏆 Kissamestari! Löysit kaikki ${total()} kissaa! Palkinto: 🏆🐱 Kultainen kissapatsas reppuun!`);
    } else H.toast(i, `🐱 Kissabongaus! ${CATS[id].name} (${L.length}/${total()})`);
    try { H.emit?.('catFound', i, id); } catch (e) {}
    return true;
  }

  // ---------- sijoitettavat kissat ----------
  const placed = []; // { id, x, z, r, g, key, root, kind }
  function freeSpot(cx, cz, R, rMin, rMax, avoid = 6) {
    for (let t = 0; t < 40; t++) {
      const a = Math.random() * Math.PI * 2, r = rMin + Math.random() * (rMax - rMin);
      const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
      try { if (H.blocked(x, z, 0, 1.2)) continue; } catch (e) {}
      if (placed.some(o => Math.hypot(o.x - x, o.z - z) < avoid)) continue;
      return { x, z };
    }
    return { x: cx + rMin, z: cz };
  }
  function put(key, id, name, g, x, z, opt = {}) {
    reg(id, name);
    H.scene.add(g); g.position.set(x, opt.y || 0, z);
    const o = { key, id, name, g, x, z, r: opt.r || 2.6, kind: opt.kind || 'cat', label: null };
    if (opt.label) { const lab = H.makeLabel(opt.label, { scale: opt.ls || 4, bg: opt.lbg || '#5f3dc4' }); lab.position.set(0, opt.lh || 2.6, 0); g.add(lab); o.label = lab; }
    placed.push(o); return o;
  }
  function clearKey(key) {
    for (let k = placed.length - 1; k >= 0; k--) if (placed[k].key === key) { const o = placed[k]; o.g.parent && o.g.parent.remove(o.g); placed.splice(k, 1); }
  }

  // ---------- planeetat ----------
  const PLANET_CATS = {
    mercury: { name: 'Kissan korvat -kraatterit', kind: 'crater' },
    mars: { name: 'Kissankasvoinen kallio', kind: 'rock' },
    saturn: { name: 'Renkaiden kissakuvio', kind: 'ring' },
    europa: { name: 'Jäähän jäätynyt kissa', kind: 'ice' },
    titan: { name: 'Metaanijärven kissanpentu', kind: 'cat', color: 0xe67e22 },
    moon: { name: 'Kuukissa jalanjäljissä', kind: 'cat', color: 0xced4da },
    venus: { name: 'Usvakissa', kind: 'cat', color: 0xffe8a3 },
    jupiter: { name: 'Raidallinen kissapatsas', kind: 'cat', color: 0xc48a3a },
    uranus: { name: 'Kyljellään nukkuva jääkissa', kind: 'cat', color: 0x99e9f2 },
    neptune: { name: 'Myrskykissa', kind: 'cat', color: 0x748ffc },
    sun: { name: 'Aurinkokissa', kind: 'cat', color: 0xffd43b },
  };
  function craterCat(B) {
    const g = new (G())();
    for (const s of [-1, 1]) {
      const rim = mesh(new (T().TorusGeometry)(5, 0.7, 6, 24), mat(0x6b6258), s * 5.2, 0.25, 1.5, g); rim.rotation.x = Math.PI / 2;
      const pit = mesh(new (T().CircleGeometry)(4.6, 24), mat(0x4a443d), s * 5.2, 0.05, 1.5, g); pit.rotation.x = -Math.PI / 2;
    }
    const face = mesh(new (T().CircleGeometry)(8.5, 28), mat(0x5a534b), 0, 0.04, -3.5, g); face.rotation.x = -Math.PI / 2;
    return g;
  }
  function rockCat() {
    const g = new (G())();
    const rock = mesh(new (T().SphereGeometry)(2.4, 7, 5), mat(0x9c4a2f), 0, 1.8, 0, g); rock.scale.set(1.2, 0.9, 0.8);
    for (const s of [-1, 1]) { const ear = mesh(Cone(0.9, 1.6), mat(0x9c4a2f), s * 1.6, 4.0, 0, g); ear.rotation.y = Math.PI / 4; }
    for (const s of [-1, 1]) mesh(Sph(0.28), mat(0x3b1f14), s * 0.8, 2.2, 1.8, g);
    mesh(Sph(0.2), mat(0x3b1f14), 0, 1.6, 2.0, g);
    return g;
  }
  function ringCat() {
    const g = new (G())();
    const c = catMesh(0xf4d03f); c.scale.setScalar(1.2); g.add(c);
    const ring = mesh(new (T().TorusGeometry)(1.5, 0.12, 6, 32), mat(0xfff3bf, 0.6), 0, 0.5, 0, g); ring.rotation.x = Math.PI / 2 - 0.4;
    return g;
  }
  function iceCat() {
    const g = new (G())();
    const c = catMesh(0xd0ebff); g.add(c);
    const ice = mesh(Box(1.8, 1.8, 2.2), new (T().MeshStandardMaterial)({ color: 0xa5d8ff, transparent: true, opacity: 0.45, roughness: 0.2 }), 0, 0.9, 0, g);
    return g;
  }
  function buildBody(id) {
    const B = H.bodies?.list?.[id]; if (!B) return;
    buildCat(id, B);
    buildConstellation(id);
  }
  function buildCat(id, B) {
    if (placed.some(o => o.key === 'body:' + id)) return;
    const def = PLANET_CATS[id];
    if (def) {
      const spot = freeSpot(B.mx, B.mz, B.R, B.R * 0.45, B.R * 0.8, 10);
      let g, r = 3.2;
      if (def.kind === 'crater') { g = craterCat(); r = 12; }
      else if (def.kind === 'rock') { g = rockCat(); r = 4.5; }
      else if (def.kind === 'ring') g = ringCat();
      else if (def.kind === 'ice') g = iceCat();
      else { g = catMesh(def.color, { collar: 0xe64980 }); if (id === 'uranus') g.rotation.z = Math.PI / 2, g.position.y = 0.5; }
      put('body:' + id, 'p_' + id, def.name, g, spot.x, spot.z, { r });
    }
  }
  function buildConstellation(id) {
    // kissatähtikuvio taivaalle (jokaisella planeetalla ja kuulla sama kuvio eri suunnassa)
    try {
      let sky = H.scene.getObjectByName('v24-sky-' + id);
      if (!sky && id === 'moon') H.scene.traverse(o => { if (!sky && o.isGroup && o.children.some(c => c.isPoints)) sky = o; });
      if (sky && !sky.getObjectByName('c316-constellation')) {
        const cg = new (G())(); cg.name = 'c316-constellation';
        const pts = [[-6, 0], [-4, 2.2], [-2.6, 4.6], [-1.2, 2.8], [1.2, 2.8], [2.6, 4.6], [4, 2.2], [6, 0], [5, -3], [2, -4.6], [-2, -4.6], [-5, -3], [-6, 0]];
        const star = mat(0xfff3bf, 1.6);
        pts.forEach(([x, y], k) => { mesh(Sph(k === 4 || k === 2 || k === 5 ? 0.55 : 0.4), star, x * 1.6, y * 1.6, 0, cg); });
        for (const s of [-1, 1]) mesh(Sph(0.35), mat(0x8ce99a, 1.2), s * 2.2, -0.6, 0, cg); // silmät
        for (let k = 0; k < pts.length - 1; k++) { // yhdysviivat pieninä palloina (vendorissa ei Line-luokkaa)
          const [x1, y1] = pts[k], [x2, y2] = pts[k + 1];
          for (const f of [0.33, 0.66]) mesh(Sph(0.13), mat(0xfff3bf, 0.8), (x1 + (x2 - x1) * f) * 1.6, (y1 + (y2 - y1) * f) * 1.6, 0, cg);
        }
        const ang = (Object.keys(PLANET_CATS).indexOf(id) / 11) * Math.PI * 2;
        cg.position.set(Math.sin(ang) * 120, 95, Math.cos(ang) * 120); cg.lookAt(0, 0, 0);
        sky.add(cg);
      }
    } catch (e) { console.warn('constellation', e && e.stack || e); }
  }
  H.on('bodyBuilt', (id) => { try { buildBody(id); } catch (e) { console.warn('cats316 body', e); } });
  // taivas liitetään vasta bodyBuilt-tapahtuman jälkeen, ja Kuu rakennetaan erikseen: tarkista silloin tällöin
  let skyT = 0;
  function skyCheck(dt) {
    skyT -= dt; if (skyT > 0) return; skyT = 1;
    for (const p of H.players || []) { const id = p && (p._bodyId || (p.moon ? 'moon' : null)); if (id) try { buildBody(id); } catch (e) {} }
  }

  // ---------- luolien avaruuskissat ----------
  H.onUpdate(() => {});
  function caveCatCheck() {
    const P = H.planets315; if (!P) return;
    for (const p of H.players || []) {
      const cv = P.inCave?.(p.index); if (!cv || !cv.root) continue;
      const key = 'cave:' + cv.body + ':' + cv.k;
      if (placed.some(o => o.key === key) || cv._c316none) continue;
      // kissa piilossa luolan perällä, sivuseinän vieressä; ei joka luolassa (2/3)
      if ((cv.k + cv.body.length) % 3 === 2) { cv._c316none = true; continue; }
      const w = cv.big ? 7 : 3.2;
      const g = catMesh(0xb197fc, { collar: 0xffd43b, ear: 0x9775fa });
      const x = cv.ix + (cv.k % 2 ? 1 : -1) * (w - 0.9), z = cv.iz0 + cv.len - 3.5;
      put(key, `c_${cv.body}_${cv.k}`, 'Luolan avaruuskissa', g, x, z, { r: 2.4 });
      // pieni hohto jotta sen huomaa läheltä
      mesh(Sph(0.12), mat(0xfff3bf, 2), 0, 1.5, 0, g);
    }
  }

  // ---------- lentokohteet ----------
  function maneki() {
    const g = new (G())();
    const c = catMesh(0xffffff, { ear: 0xffc9c9 }); c.scale.setScalar(1.6); g.add(c);
    const paw = mesh(Sph(0.22), mat(0xffffff), 0.45, 1.7, 0.55, g); paw.name = 'paw';
    mesh(new (T().TorusGeometry)(0.42, 0.08, 6, 16), mat(0xe03131), 0, 1.0, 0.5, g);
    mesh(Sph(0.14), mat(0xffd43b, 0.6), 0, 0.95, 0.95, g);
    const coin = mesh(Cyl(0.35, 0.35, 0.08), mat(0xffd43b, 0.4), -0.5, 0.5, 0.7, g); coin.rotation.x = Math.PI / 2;
    g.userData.paw = paw;
    return g;
  }
  function sphinxCat() {
    const g = new (G())();
    const body = mesh(Box(2.2, 1.6, 5), mat(0xd9b26f), 0, 1.1, -0.6, g);
    for (const s of [-1, 1]) { const leg = mesh(Box(0.6, 0.6, 2.4), mat(0xd9b26f), s * 0.75, 0.35, 1.9, g); }
    const head = mesh(Sph(1.05), mat(0xe3c48a), 0, 2.9, 1.6, g);
    for (const s of [-1, 1]) { const ear = mesh(Cone(0.45, 1.0), mat(0xe3c48a), s * 0.6, 3.9, 1.5, g); ear.rotation.y = Math.PI / 4; }
    for (const s of [-1, 1]) mesh(Sph(0.13), mat(0x2b8a3e, 0.3), s * 0.4, 3.0, 2.55, g);
    return g;
  }
  const DEST_NEW = {
    japani: () => { const g = maneki(); return g; },
    egypti: () => sphinxCat(),
    kiina: () => { const g = new (G())(); for (let k = 0; k < 3; k++) { const l = mesh(Sph(0.6), mat(0xe03131, 0.5), 0, 2.2 + k * 0.0, 0, g); l.scale.set(1, 1.25, 1); l.position.x = (k - 1) * 1.6; const t = mesh(Cyl(0.02, 0.02, 0.8), mat(0xffd43b), (k - 1) * 1.6, 1.2, 0, g); } const post = mesh(Cyl(0.12, 0.12, 3), mat(0x8b5a2b), 0, 1.5, -0.3, g); return g; },
    usa: () => { const g = new (G())(); mesh(Box(0.3, 0.3, 3.2), mat(0x8b5a2b), 0, 0.45, 0, g); for (const s of [-1, 1]) mesh(Box(0.25, 0.9, 0.25), mat(0x8b5a2b), 0, 0.45, s * 1.4, g); return g; },
    ruotsi: () => { const g = new (G())(); mesh(Cyl(1.6, 1.8, 0.5, 16), mat(0xffffff), 0, 0.25, 0, g); const pole = mesh(Cyl(0.12, 0.14, 7), mat(0xffffff), 0, 3.7, 0, g); for (let k = 0; k < 3; k++) { const ring = mesh(new (T().TorusGeometry)(1.3 - k * 0.2, 0.12, 6, 20), mat(0x2f9e44), 0, 2.5 + k * 1.6, 0, g); ring.rotation.x = Math.PI / 2; } return g; },
  };
  const DEST_CATS = {
    japani: { id: 'd_japani', name: 'Maneki-neko (onnenkissa)' },
    egypti: { id: 'd_egypti', name: 'Sfinksikissan patsas' },
    kiina: { id: 'd_kiina', name: 'Lyhtyjen takana kurkistava kissa' },
    usa: { id: 'd_usa', name: 'Puistonpenkin alla nukkuva kissa' },
    ruotsi: { id: 'd_ruotsi', name: 'Juhannussalon kissa' },
  };
  let destRoot = null;
  function buildDest(id, d) {
    clearKey('dest');
    if (!id || !d) return;
    const dx = d.x, dz = d.z, R = d.R || 70;
    // uusi näkyvä juttu kohteeseen
    try {
      const mk = DEST_NEW[id];
      if (mk) {
        const g = mk();
        const spots = { japani: [dx - 14, dz - 8], egypti: [dx + 20, dz - 6], kiina: [dx + 6, dz + 22], usa: [dx - 16, dz - 10], ruotsi: [dx + 16, dz + 4] };
        const [x, z] = spots[id];
        H.scene.add(g); g.position.set(x, 0, z); g.userData.c316 = 'dest'; destRoot = g;
        placed.push({ key: 'destobj', id: null, g, x, z, r: 0, kind: 'obj' });
      }
    } catch (e) { console.warn('dest new', e); }
    // piilotettu kissa
    try {
      const dc = DEST_CATS[id]; if (!dc) return;
      let g, x, z, r = 3;
      if (id === 'japani') { g = maneki(); x = dx - 14; z = dz - 8; r = 3.4; }
      else if (id === 'egypti') { g = sphinxCat(); x = dx + 20; z = dz - 6; r = 5; }
      else {
        g = catMesh(id === 'kiina' ? 0xff922b : id === 'usa' ? 0x868e96 : 0xf8f9fa, { collar: 0x4dabf7 });
        const sp = { kiina: [dx + 7.5, dz + 23.5], usa: [dx - 16, dz - 10.2], ruotsi: [dx + 17.3, dz + 4.8] }[id];
        [x, z] = sp; g.scale.setScalar(0.8);
      }
      put('dest', dc.id, dc.name, g, x, z, { r });
    } catch (e) { console.warn('dest cat', e); }
  }
  H.on('planeDest', (id, d) => { try { if (id) buildDest(id, d); else { clearKey('dest'); clearKey('destobj'); } } catch (e) { console.warn('cats316 dest', e); } });

  // ---------- kissapalkinnot reppuun + laskuri aarrekaapissa ----------
  const CAT_TREASURES = [
    { id: 'kissankello', name: 'Kissan kulkunen', e: '🔔', body: '*' },
    { id: 'lankakera', name: 'Taikalankakerä', e: '🧶', body: '*' },
    { id: 'kissankorvat', name: 'Kissankorvapanta', e: '😺', body: '*' },
    { id: 'kultakissa', name: 'Kultainen kissapatsas (kissamestarin palkinto)', e: '🏆', body: '*', reward: true },
  ];
  function addTreasures() {
    const P = H.planets315; if (!P || P._c316) return; P._c316 = true;
    for (const t of CAT_TREASURES) if (!P.TREASURES.some(o => o.id === t.id)) P.TREASURES.push(t);
    P.TREASURES.forEach(t => { P.TBY && (P.TBY[t.id] = P.TBY[t.id] || t); });
  }

  // ---------- vuorovaikutus ----------
  const nearOf = (p) => placed.filter(o => o.id && Math.hypot(p.pos.x - o.x, p.pos.z - o.z) < o.r).sort((a, b) => Math.hypot(p.pos.x - a.x, p.pos.z - a.z) - Math.hypot(p.pos.x - b.x, p.pos.z - b.z))[0];
  H.onUpdate((dt) => {
    if (!H.players?.length) return;
    addTreasures();
    caveCatCheck();
    skyCheck(dt);
    for (const p of H.players) {
      if (!p) continue;
      const i = p.index;
      const o = nearOf(p);
      if (o && !(p.lock && !H.planets315?.inCave?.(i))) {
        const KL = (() => { try { return H.keyLabel(i, 'interact'); } catch (e) { return 'E'; } })();
        H.hud(i, `<span style="background:#5f3dc4e6;color:#fff;padding:6px 10px;border-radius:10px;font-weight:800">🐱 Paina ${KL}: silitä kissaa (${foundOf(i).length}/${total()})</span>`, 'cats');
        let pr = false; try { pr = H.pressed(i, 'interact'); } catch (e) {}
        if (pr) { find(i, o.id); o.g.userData.pet = 0.6; }
      } else H.hud(i, '', 'cats');
    }
    for (const o of placed) {
      if (o.g.userData.pet > 0) { o.g.userData.pet -= dt; o.g.rotation.y += dt * 8; }
      const tail = o.g.getObjectByName('tail'); if (tail) tail.rotation.z = Math.sin(performance.now() / 300 + o.x) * 0.4;
      const paw = o.g.userData.paw; if (paw) paw.position.y = 1.7 + Math.sin(performance.now() / 400) * 0.15;
    }
  });
  // kissabongaus näkyy repussa: lisätään rivi aarrekaapin valikkoon kiertämällä openBag
  H.onStart(() => {
    const P = H.planets315; if (!P || P._c316bag) return; P._c316bag = true;
    const orig = P.openBag;
    P.openBag = function (i) {
      orig(i);
      try {
        const title = document.querySelector('.hyyte-menu-wrap h2, .hyyte-menu-wrap .hyyte-menu-title');
        const card = document.querySelector('.hyyte-menu-wrap .hyyte-menu-card');
        if (card && !card.querySelector('.c316-count')) { const d = document.createElement('div'); d.className = 'c316-count'; d.style.cssText = 'font-weight:800;margin:4px 0 8px'; d.textContent = `🐱 Kissabongaus: ${foundOf(i).length}/${total()}${foundOf(i).length >= total() ? ' – Kissamestari! 🏆' : ''}`; card.insertBefore(d, card.children[1] || null); }
      } catch (e) {}
    };
  });

  H.cats316 = { CATS, total, found: foundOf, find, placed: () => placed.map(o => ({ id: o.id, name: o.name, x: o.x, z: o.z, r: o.r, key: o.key })), TREASURES: CAT_TREASURES };
  H.define?.('cats316', H.cats316);
})();
