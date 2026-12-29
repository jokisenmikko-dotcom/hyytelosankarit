// window.HYYTE – laajennusrajapinta moduuleille (money.js, jobs.js, shop.js …).
// game.js kutsuu _attach() pelin alkaessa, _tick(dt) joka ruudulla ja _detach() valikkoon palatessa.
(function () {
  const updateHooks = new Set(), startHooks = new Set(), stopHooks = new Set();
  const added = [];
  let walls = [], footprints = [];
  let hudRoots = Array(12).fill(null);
  // 3.15.1: toimintovihjeet (Käytä/E) kontekstista riippuvaksi: vain yksi vihje kerrallaan per pelaaja.
  // Toimintovihje (tier 1) voittaa infotekstin (tier 2); useasta toimintovihjeestä näytetään se, joka tuli alueelle viimeksi.
  const HINT_ACTION = ['cats', 'interact', 'plane', 'circus', 'hatch', 'home', 'food', 'nature', 'spice', 'shop', 'wallet', 'piggy', 'rocket', 'bodypad', 'p315', 'luola', 'tunnel'];
  const HINT_INFO = ['fauna', 'moon'];
  const HINT_EARTH = ['interact', 'plane', 'circus', 'hatch', 'home', 'food', 'nature', 'spice', 'shop', 'wallet', 'piggy', 'rocket', 'luola', 'tunnel', 'fauna'];
  const hintSince = {};
  function arbitrateHints() {
    const now = performance.now();
    H.players.forEach((p, i) => {
      const root = hudRoots[i]; if (!root || !root.isConnected) return;
      const onBody = !!(p.moon || p._bodyId);
      let best = null, bestScore = -1; const els = [];
      for (const el of root.children) {
        const sl = el.dataset.slot, k = i + ':' + sl;
        const tier = HINT_ACTION.includes(sl) ? 1 : HINT_INFO.includes(sl) ? 2 : 0;
        if (!tier) continue;
        const has = el.textContent.trim().length > 0;
        if (!has) { delete hintSince[k]; if (el.style.display) el.style.display = ''; continue; }
        if (!hintSince[k]) hintSince[k] = now;
        // planeetalla/kuussa Maan vihjeet piiloon
        const hide0 = onBody && HINT_EARTH.includes(sl);
        const hide1 = !onBody && sl === 'bodypad';
        const hide2 = sl === 'moon' && !(p.moon && (!p._bodyId || p._bodyId === 'moon'));
        if (hide0 || hide1 || hide2) { el.style.display = 'none'; continue; }
        els.push(el);
        const score = (tier === 1 ? 1e15 : 0) + hintSince[k];
        if (score > bestScore) { bestScore = score; best = el; }
      }
      for (const el of els) { const d = el === best ? '' : 'none'; if (el.style.display !== d) el.style.display = d; }
    });
  }
  // 1.9: näppäimistö riittää kahdelle pelaajalle: 'wasd'-sarja ja 'arrows'-sarja (KeyboardEvent.code)
  const KB = {
    wasd: { up: ['KeyW'], down: ['KeyS'], left: ['KeyA'], right: ['KeyD'], jump: ['Space'], fire: ['KeyF'], interact: ['KeyE'],
      camera: ['KeyC'], camIn: ['KeyZ'], camOut: ['KeyX'], camUp: ['KeyR'], camDown: ['KeyT'], drift: ['KeyQ'], swap: ['KeyG'],
      eat: ['KeyV'], run: ['ShiftLeft'], buy: ['KeyB'], wallet: ['KeyB'] },
    arrows: { up: ['ArrowUp'], down: ['ArrowDown'], left: ['ArrowLeft'], right: ['ArrowRight'], jump: ['Numpad0', 'Digit0'],
      fire: ['Digit1', 'Numpad1'], interact: ['Digit2', 'Numpad2'], camera: ['Digit3', 'Numpad3'], camIn: ['Digit4', 'Numpad4'],
      camOut: ['Digit5', 'Numpad5'], camUp: ['Digit7', 'Numpad7'], camDown: ['Digit6', 'Numpad6'], drift: ['Digit9', 'Numpad9'],
      swap: ['Digit8', 'Numpad8'], eat: ['Period', 'NumpadAdd', 'NumpadDecimal'], run: ['ShiftRight', 'NumpadSubtract'], buy: ['Minus', 'Slash'], wallet: ['Minus', 'Slash'] },
  };
  const KB_LABEL = {
    wasd: { up: 'W', down: 'S', left: 'A', right: 'D', jump: 'Välilyönti', fire: 'F', interact: 'E', camera: 'C', camIn: 'Z', camOut: 'X',
      camUp: 'R', camDown: 'T', drift: 'Q', swap: 'G', eat: 'V', run: 'Vasen Shift', buy: 'B', wallet: 'B' },
    arrows: { up: '↑', down: '↓', left: '←', right: '→', jump: '0', fire: '1', interact: '2', camera: '3', camIn: '4', camOut: '5',
      camUp: '7', camDown: '6', drift: '9', swap: '8', eat: '.', run: 'Oikea Shift', buy: '-', wallet: '-' },
  };
  const H = {
    THREE: null, game: null, players: [], cars: [], scene: null, museum: null,
    challenge: false, time: 0, KB, KB_LABEL, PLAYER_COLORS: ['#ff5a36','#3aa0ff','#40c057','#f59f00','#be4bdb','#e64980','#15aabf','#82c91e','#fab005','#fd7e14','#7950f2','#12b886'],
    /** 1.9: pelaajien laitteet [{kb:'wasd'|'arrows'|null, pad: ohjainpaikka|null}] (aula asettaa). */
    devices: [{ kb: 'wasd', pad: 0 }, { kb: 'arrows', pad: 1 }],
    /** Napin nimi pelaajalle (näppäin tai ohjaimen nappi), esim. keyLabel(0,'interact') = 'E'. */
    keyLabel(i, action) {
      const d = H.devices[i] || {}, out = [];
      if (d.kb && KB_LABEL[d.kb]) out.push(KB_LABEL[d.kb][action] ?? action);
      const P = window.HYYTE_PAD;
      if (d.pad != null && P && P.connected && P.connected(i)) out.push(P.label(d.pad, action));
      return out.length ? out.join('/') : (KB_LABEL[i % 2 ? 'arrows' : 'wasd'][action] ?? action);
    },
    /** Taulukkomainen näkymä: KEYS('interact')[i] = pelaajan i nimi napille. */
    KEYS(action) { return new Proxy([], { get: (t, k) => (k === 'length' ? H.players.length || 2 : /^\d+$/.test(k) ? H.keyLabel(+k, action) : t[k]) }); },
    /** Onko pelaajan i näppäimistösarjan nappi alhaalla (lisätoiminnot kuten 'buy'). */
    kbDown(i, action) { const d = H.devices[i]; const L = d && d.kb && KB[d.kb][action]; return !!L && L.some(c => H.game && H.game.isKeyDown(c)); },
    /** Painettiinko pelaajan i näppäimistösarjan nappia tällä ruudulla. */
    kbHit(i, action) { const d = H.devices[i]; const L = d && d.kb && KB[d.kb][action]; return !!L && L.some(c => keyHits.has(c)); },
    get running() { return !!H.game; },
    /** fn(dt, HYYTE) joka ruudulla. Palauttaa poistofunktion. */
    onUpdate(fn) { updateHooks.add(fn); return () => updateHooks.delete(fn); },
    /** fn(HYYTE) kun peli alkaa (myös jos jo käynnissä). */
    onStart(fn) { startHooks.add(fn); if (H.game) safe(fn, H); return () => startHooks.delete(fn); },
    /** fn(HYYTE) kun peli loppuu. */
    onStop(fn) { stopHooks.add(fn); return () => stopHooks.delete(fn); },
    /** Lisää 3D-objektin; siivotaan automaattisesti pelin loppuessa. */
    addObject(obj, x, y, z) {
      if (!H.scene) throw new Error('HYYTE: peli ei ole käynnissä');
      if (x != null) obj.position.set(x, y ?? 0, z ?? 0);
      H.scene.add(obj); added.push(obj); return obj;
    },
    removeObject(obj) {
      obj.parent && obj.parent.remove(obj);
      const i = added.indexOf(obj); if (i >= 0) added.splice(i, 1);
      obj.traverse && obj.traverse(o => { o.geometry && o.geometry.dispose(); });
    },
    /** Lisää kiinteän esteen (ympyrä) johon pelaajat ja autot törmäävät. */
    addObstacle(x, z, r, h) { if (H.game) H.game.obstacles.push({ x, z, r, h: h != null ? h : 1.35, hyyte: true }); },
    /** Poistaa addObstacle-esteen (palauttaa true jos löytyi). */
    removeObstacle(o) { const L = H.game && H.game.obstacles; const i = L ? L.indexOf(o) : -1; if (i >= 0) L.splice(i, 1); return i >= 0; },
    /** Lisää esteen ja palauttaa sen olion (removeObstacle varten). */
    obstacle(x, z, r, h) { const o = { x, z, r, h: h != null ? h : 1.35, hyyte: true }; if (H.game) H.game.obstacles.push(o); return o; },
    /** 3.4: akselin suuntainen seinä (AABB). Palauttaa olion, jonka voi poistaa removeWallilla. */
    addWall(x0, z0, x1, z1, h, tag) {
      const w = { minX: Math.min(x0, x1), maxX: Math.max(x0, x1), minZ: Math.min(z0, z1), maxZ: Math.max(z0, z1), h: h != null ? h : 3.2, tag: tag || null };
      walls.push(w); return w;
    },
    /** Ohut seinäjakso (x1,z1)–(x2,z2), paksuus th. */
    addWallSeg(x1, z1, x2, z2, h, th, tag) {
      th = th == null ? 0.32 : th;
      const alongX = Math.abs(z1 - z2) < 1e-4;
      return alongX
        ? H.addWall(Math.min(x1, x2), z1 - th / 2, Math.max(x1, x2), z1 + th / 2, h, tag)
        : H.addWall(x1 - th / 2, Math.min(z1, z2), x1 + th / 2, Math.max(z1, z2), h, tag);
    },
    removeWall(w) { const i = walls.indexOf(w); if (i >= 0) walls.splice(i, 1); return i >= 0; },
    clearWalls(tag) {
      if (tag == null) { walls.length = 0; return; }
      for (let i = walls.length - 1; i >= 0; i--) if (walls[i].tag === tag) walls.splice(i, 1);
    },
    walls: () => walls.slice(),
    /** 3.11: rakennusten pohjat (puut eivät saa olla näiden sisällä). */
    addFootprint(x0, z0, x1, z1, tag) { const f = { x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), tag: tag || null }; footprints.push(f); return f; },
    footprints() {
      const L = footprints.slice();
      try { (H.homes?.footprints?.() || []).forEach(f => L.push(f)); } catch (e) {}
      return L;
    },
    inFootprint(x, z, m) { m = m || 0; return H.footprints().find(f => x > f.x0 - m && x < f.x1 + m && z > f.z0 - m && z < f.z1 + m) || null; },
    /** 3.11: kaukaiset alueet (salaluola, kellarisali): fn(x,z) → true/false/null */
    outHooks: [],
    /** 3.12: pelaajakohtaiset virtuaalinäppäimet (tabletin TV-nauha) – eivät vuoda toisen pelaajan TV:hen. */
    vkp: Array.from({ length: 12 }, () => new Set()),
    /** 3.12: pelaajan näkymän suorakulmio näytöllä (CSS px). 1P = koko ruutu. */
    vpRect(pi) {
      const W = window.innerWidth, Hh = window.innerHeight;
      const v = document.querySelector('.stage .vp.v' + (pi || 0));
      if (!v || (H.players.length || 1) <= 1) return { left: 0, top: 0, width: W, height: Hh };
      const r = v.getBoundingClientRect();
      if (r.width < 20 || r.height < 20) return { left: 0, top: 0, width: W, height: Hh };
      return { left: r.left, top: r.top, width: r.width, height: r.height };
    },
    /** 3.12: TV-ruudun alue = pelaajan näkymä miinus kosketusnauha (nauha ei koskaan peitä tekstiä). */
    tvRect(pi) {
      const r = H.vpRect(pi); let s = 0;
      try { s = (H.touch && H.touch.tvStripH && H.touch.tvStripH(pi)) || 0; } catch (e) {}
      return { left: r.left, top: r.top, width: r.width, height: Math.max(80, r.height - s), strip: s };
    },
    /** 3.12: aseta overlay-elementti pelaajan TV-alueelle; palauttaa alueen. */
    placeTv(el, pi) {
      const r = H.tvRect(pi), k = [r.left, r.top, r.width, r.height].map(Math.round).join(',');
      if (el._rk !== k) { el._rk = k; Object.assign(el.style, { inset: 'auto', right: 'auto', bottom: 'auto', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); }
      return r;
    },
    /** 3.12: kenen TV:hen fyysinen näppäin menee. Yksi näppäimistöpelaaja sohvalla = kaikki näppäimet hänelle;
     *  kaksi = WASD-puoli (WASD, välilyönti, E, Q, F, Esc, Tab) ja nuolipuoli (nuolet, numerot, Enter, Backspace). */
    tvKey(i, code) {
      if (H.vkp[i] && H.vkp[i].has(code)) return true;
      if (!(H.game && H.game.isKeyDown && H.game.isKeyDown(code))) return false;
      return H.tvKeyOwner(code, i) === i;
    },
    tvKeyOwner(code, fallback) {
      const seat = j => { try { return !!H.homes?.seated?.(j); } catch (e) { return false; } };
      const n = H.players.length || 1;
      const kbs = [];
      for (let j = 0; j < n; j++) if (seat(j) && H.devices[j] && H.devices[j].kb) kbs.push(j);
      if (kbs.length === 0) return fallback;
      if (kbs.length === 1) return kbs[0];
      const arrowSide = /^(Arrow|Numpad|Digit)/.test(code) || code === 'Enter' || code === 'Backspace' || code === 'Period' || code === 'Minus';
      const want = arrowSide ? 'arrows' : 'wasd';
      return kbs.find(j => H.devices[j].kb === want) ?? kbs[0];
    },
    /** Törmääkö piste säteellä r seinään (y = lattian korkeus; yli seinän saa hypätä jos matala). */
    wallHit(x, z, r, y) {
      r = r == null ? 0.45 : r;
      for (let i = 0; i < walls.length; i++) {
        const w = walls[i];
        if (y != null && y + 0.12 >= (w.h || 3.2)) continue;
        if (x > w.minX - r && x < w.maxX + r && z > w.minZ - r && z < w.maxZ + r) return w;
      }
      return null;
    },
    /** Yleinen esto-testi testeille ja teleportille. */
    blocked(x, z, y, r) {
      r = r == null ? 0.45 : r; y = y == null ? 0 : y;
      if (H.wallHit(x, z, r, y)) return true;
      try {
        if (H.game && H.game.outOfBounds && H.game.outOfBounds(x, z)) return true;
      } catch (e) {}
      const L = H.game && H.game.obstacles;
      if (L) {
        for (let i = 0; i < L.length; i++) {
          const n = L[i], dx = x - n.x, dz = z - n.z, rr = (n.r || 0) + r;
          if (dx * dx + dz * dz < rr * rr) {
            const h = n.h != null ? n.h : 1.35;
            if (y + 0.12 < h) return true;
          }
        }
      }
      return false;
    },
    /** Voiko kohtaan kävellä (kartalla, ei seinässä). */
    isWalkable(x, z) {
      try {
        if (H.game && H.game.outOfBounds && H.game.outOfBounds(x, z)) return false;
      } catch (e) {}
      return !H.blocked(x, z, 0, 0.5);
    },
    /** Lisänäppäimet (KeyboardEvent.code): true vain sillä ruudulla kun painettiin. */
    keyPressed(code) { const v = keyHits.has(code); return v; },
    /** Pelaajan tai hänen autonsa sijainti (Vector3). */
    posOf(p) { return p.car != null ? H.cars[p.car].pos : p.pos; },
    /** HUD-rivi pelaajalle (0 vasen/ylä, 1 oikea/ala). slot erottaa rivit toisistaan. Tyhjä = piilota. */
    hud(player, html, slot = 'main') {
      const stage = document.querySelector('.stage'); if (!stage) return;
      let root = hudRoots[player];
      if (!root || !root.isConnected) {
        root = hudRoots[player] = document.createElement('div');
        root.className = 'hyyte-hud p' + player; (stage.querySelector('.vp.v' + player + ' .hudstack') || stage.querySelector('.vp.v' + player) || stage).appendChild(root);
      }
      let el = root.querySelector(`[data-slot="${slot}"]`);
      if (!el) { el = document.createElement('div'); el.dataset.slot = slot; el.className = slot; root.appendChild(el); }
      const v = html ?? '';
      if (el.innerHTML !== v) el.innerHTML = v;
    },
    /** Lyhyt ilmoitus pelaajan ruudun keskelle (bad = punainen). */
    toast(player, text, bad) {
      const stage = document.querySelector('.stage'); if (!stage) return;
      const el = document.createElement('div');
      el.className = 'hyyte-toast p' + player + (bad ? ' bad' : ''); el.textContent = text;
      const vp = stage.querySelector('.vp.v' + player);
      if (vp) { let box = vp.querySelector('.hyyte-toasts'); if (!box) { box = document.createElement('div'); box.className = 'hyyte-toasts'; vp.appendChild(box); } while (box.children.length >= 4) box.firstChild.remove(); box.appendChild(el); } else stage.appendChild(el);
      setTimeout(() => el.remove(), 2500);
    },
    beep(freq, dur, type, vol) { H.game && H.game.beep(freq, dur, type, vol); },
    /** Pelaajan syöte (näppäimet + kosketus): {f, turn, jump, fire, interact, …}. */
    input(i) { return H.game ? H.game.input(i) : {}; },
    /** Palauttaa true vain sillä ruudulla kun nappi painetaan alas (key = 'interact', 'fire'…). */
    pressed(i, key) {
      const id = i + ':' + key;
      if (!(id in edge)) { edge[id] = { cur: !!H.input(i)[key], prev: true }; return false; }
      return edge[id].cur && !edge[id].prev;
    },
    /** Tallennus localStorageen (JSON). */
    load(key, def) { try { const v = localStorage.getItem('hyyte-' + key); return v == null ? def : JSON.parse(v); } catch { return def; } },
    save(key, val) { try { localStorage.setItem('hyyte-' + key, JSON.stringify(val)); } catch {} },
    makeBubble,
    /** 3.16: puhekuplan kesto tekstin pituuden mukaan, noin 6–9 s. */
    bubbleTime(text) { const n = String(text || '').length; return Math.max(6, Math.min(9, 5 + n / 18)); },
    /** Tekstikyltti (Sprite) canvas-tekstuurista. */
    makeLabel(text, opt = {}) {
      const T = H.THREE, c = document.createElement('canvas'), w = opt.w || 512, h = opt.h || 128;
      c.width = w; c.height = h; const g = c.getContext('2d');
      g.fillStyle = opt.bg || '#102430'; roundRect(g, 4, 4, w - 8, h - 8, 28); g.fill();
      g.lineWidth = 8; g.strokeStyle = opt.border || '#fff6e8'; g.stroke();
      g.fillStyle = opt.color || '#fff'; g.font = `900 ${opt.size || 64}px system-ui,sans-serif`;
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 4);
      const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
      const s = new T.Sprite(new T.SpriteMaterial({ map: tex, depthWrite: false }));
      const sc = opt.scale || 4; s.scale.set(sc, sc * h / w, 1);
      // 1.8: kyltti haalenee kun kamera on aivan sen vieressä (ei peitä näkymää jaetulla ruudulla)
      const lo = Math.max(2, sc * 0.6), span = Math.max(3, sc * 0.6), wp = new T.Vector3();
      s.onBeforeRender = (r, sc2, cam) => { s.getWorldPosition(wp); const d = wp.distanceTo(cam.position); s.material.opacity = Math.min(1, Math.max(0, (d - lo) / span)); };
      return s;
    },
    /** 1.8: tapahtumaväylä moduulien välille (tilastot ym.): H.on('job', (i, data) => …), H.emit('job', i, data). */
    on(evt, fn) { (bus[evt] ||= new Set()).add(fn); return () => bus[evt].delete(fn); },
    emit(evt, ...a) { const L = bus[evt]; if (L) for (const f of L) safe(f, ...a); },
    /** 2.0/3.5: grafiikan laatu 'ultra' | 'korkea' | 'matala' | 'mobiili' (localStorage hyyte-gfx). */
    get gfx() {
      const v = H.load('gfx', 'ultra');
      return v === 'matala' || v === 'korkea' || v === 'ultra' || v === 'mobiili' ? v : 'ultra';
    },
    set gfx(v) {
      const ok = v === 'matala' || v === 'korkea' || v === 'ultra' || v === 'mobiili';
      H.save('gfx', ok ? v : 'ultra');
    },
    /**
     * 1.8 suorituskyky: yhdistää ryhmän staattiset meshit materiaalin mukaan yhdeksi meshiksi per materiaali
     * (vähemmän piirtokutsuja). keep = Set olioista joita (tai joiden lapsia) ei yhdistetä. Palauttaa yhdistettyjen määrän.
     */
    mergeStatic(root, keep = new Set()) {
      const T = H.THREE; root.updateMatrixWorld(true);
      const inv = root.matrixWorld.clone().invert(), groups = new Map(), list = [];
      const kept = o => { for (let q = o; q && q !== root; q = q.parent) if (keep.has(q) || q.visible === false) return true; return false; };
      root.traverse(o => {
        if (!o.isMesh || o.isSprite || Array.isArray(o.material) || o.userData.noMerge || kept(o)) return;
        const g = o.geometry, m = o.material; if (!g || !g.attributes.position || g.morphAttributes?.position) return;
        const attrs = Object.keys(g.attributes).sort().join(',');
        const key = [m.type, m.color?.getHex(), m.emissive?.getHex(), m.emissiveIntensity, m.roughness, m.metalness, m.opacity, m.transparent, m.side,
          m.map?.uuid, m.emissiveMap?.uuid, m.vertexColors, m.depthWrite, m.flatShading, o.castShadow, o.receiveShadow, o.layers.mask, attrs].join('|');
        let L = groups.get(key); if (!L) groups.set(key, L = []); L.push(o);
      });
      let merged = 0;
      for (const L of groups.values()) {
        if (L.length < 2) continue;
        const parts = L.map(o => { const mtx = inv.clone().multiply(o.matrixWorld); const g = o.geometry.clone().applyMatrix4(mtx); return g.index ? g : (g.setIndex([...Array(g.attributes.position.count).keys()]), g); });
        const names = Object.keys(parts[0].attributes); let vtx = 0, idx = 0;
        parts.forEach(g => { vtx += g.attributes.position.count; idx += g.index.count; });
        const out = new T.BufferGeometry(), I = vtx > 65535 ? new Uint32Array(idx) : new Uint16Array(idx);
        for (const n of names) {
          const is = parts[0].attributes[n].itemSize, A = new Float32Array(vtx * is); let off = 0;
          parts.forEach(g => { const a = g.attributes[n]; for (let k = 0; k < a.count; k++) for (let c = 0; c < is; c++) A[off++] = a.array[k * is + c]; });
          out.setAttribute(n, new T.BufferAttribute(A, is));
        }
        let vo = 0, io = 0; parts.forEach(g => { const a = g.index.array; for (let k = 0; k < a.length; k++) I[io++] = a[k] + vo; vo += g.attributes.position.count; g.dispose(); });
        out.setIndex(new T.BufferAttribute(I, 1)); out.computeBoundingSphere(); out.computeBoundingBox();
        const f = L[0], mesh = new T.Mesh(out, f.material);
        mesh.castShadow = f.castShadow; mesh.receiveShadow = f.receiveShadow; mesh.layers.mask = f.layers.mask; mesh.userData.merged = L.length;
        L.forEach(o => o.parent && o.parent.remove(o)); root.add(mesh); merged += L.length;
      }
      return merged;
    },
    _attach(g) {
      walls = []; footprints = [];
      Object.assign(H, { THREE: window.THREE_R186, game: g, players: g.players, cars: g.cars, scene: g.scene,
        museum: g.museum, challenge: !!g.challenge, time: 0 });
      for (const k in edge) delete edge[k];
      startHooks.forEach(f => safe(f, H));
    },
    _tick(dt) {
      H.time += dt;
      const inp = H.players.map((p, i) => H.input(i));
      for (const id in edge) { const [i, k] = id.split(':'); edge[id].prev = edge[id].cur; edge[id].cur = !!(inp[i] && inp[i][k]); }
      for (const f of updateHooks) safe(f, dt, H);
      try { arbitrateHints(); } catch (e) {}
      keyHits.clear(); },
    _detach() {
      walls = []; footprints = [];
      stopHooks.forEach(f => safe(f, H));
      added.splice(0).forEach(o => o.parent && o.parent.remove(o));
      hudRoots = Array(12).fill(null);
      Object.assign(H, { game: null, players: [], cars: [], scene: null, museum: null });
    },
  };
  const edge = {}, bus = {};
  const keyHits = new Set();
  window.addEventListener('keydown', e => { if (!e.repeat && !(e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) keyHits.add(e.code); }, true);
  // 3.16: puhekupla, jonka teksti rivitetään ja jonka koko sovitetaan sisältöön (ei ylitä reunoja).
  // Korkeus maailmassa pysyy luettavana myös puhelimella ja jaetulla ruudulla; pidetään ruudulla silti järkevänä.
  function makeBubble(text, opt = {}) {
    const T = H.THREE, str = String(text == null ? '' : text);
    const maxW = opt.maxW || 640, size = opt.size || 56, padX = 34, padY = 24, lh = Math.round(size * 1.22);
    const meas = document.createElement('canvas').getContext('2d');
    meas.font = `800 ${size}px system-ui,sans-serif`;
    const lines = []; let cur = '';
    for (let word of str.split(/\s+/).filter(Boolean)) {
      // liian pitkä sana pilkotaan
      while (meas.measureText(word).width > maxW - padX * 2 && word.length > 2) {
        let k = word.length - 1;
        while (k > 1 && meas.measureText(word.slice(0, k) + '-').width > maxW - padX * 2) k--;
        if (cur) { lines.push(cur); cur = ''; }
        lines.push(word.slice(0, k) + '-'); word = word.slice(k);
      }
      const t = cur ? cur + ' ' + word : word;
      if (meas.measureText(t).width > maxW - padX * 2 && cur) { lines.push(cur); cur = word; } else cur = t;
    }
    if (cur) lines.push(cur);
    if (!lines.length) lines.push('');
    const widest = Math.max(...lines.map(l => meas.measureText(l).width));
    const w = Math.ceil(Math.min(maxW, widest + padX * 2) + 8), h = Math.ceil(lines.length * lh + padY * 2 + 8 + 26);
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    g.fillStyle = opt.bg || '#ffffff'; g.strokeStyle = opt.border || '#1c2541'; g.lineWidth = 8;
    roundRect(g, 4, 4, w - 8, h - 34, 30); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(w / 2 - 22, h - 30); g.lineTo(w / 2, h - 4); g.lineTo(w / 2 + 22, h - 30); g.closePath(); g.fill(); g.stroke(); // häntä
    g.fillStyle = opt.bg || '#ffffff'; g.fillRect(w / 2 - 18, h - 36, 36, 8);
    g.fillStyle = opt.color || '#1c2541'; g.font = `800 ${size}px system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach((l, k) => g.fillText(l, w / 2, padY + lh * (k + 0.5) + 4));
    const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
    const s = new T.Sprite(new T.SpriteMaterial({ map: tex, depthWrite: false, depthTest: false, transparent: true }));
    const wm = opt.worldH || 1.55; // metreinä riviä kohden ~ vakio
    const hh = wm * (0.72 + 0.28 * lines.length);
    s.scale.set(hh * w / h, hh, 1);
    s.renderOrder = 999;
    s.userData.bubble = { lines: lines.slice(), w, h, text: str, overflow: widest > maxW - padX * 2 + 1 };
    // ruudun koko: jos kupla on kapeampi kuin ~34 % pelaajan ruudusta, suurennetaan hieman
    s.onBeforeRender = (r, sc, cam) => {
      try {
        const vh = r.domElement ? r.domElement.height : 800;
        const hh2 = hh * (vh < 500 ? 1.25 : 1);
        s.scale.set(hh2 * w / h, hh2, 1);
      } catch (e) {}
    };
    return s;
  }
  function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  let errCount = 0;
  function safe(f, ...a) { try { f(...a); } catch (e) { if (errCount++ < 5) console.error('HYYTE-koukku kaatui:', e); } }
  // 3.2: modulit rekisteröivät itsensä nimellä – ei haurasta <script>-järjestystä
  const defined = {}, waiters = {};
  H.define = function (name, api) {
    defined[name] = api;
    const q = waiters[name]; if (q) { waiters[name] = []; q.forEach(fn => safe(fn, api)); }
  };
  H.when = function (name, fn) {
    if (Object.prototype.hasOwnProperty.call(defined, name)) { safe(fn, defined[name]); return () => {}; }
    (waiters[name] ||= []).push(fn);
    return () => { const L = waiters[name]; if (!L) return; const i = L.indexOf(fn); if (i >= 0) L.splice(i, 1); };
  };
  H.defined = (name) => Object.prototype.hasOwnProperty.call(defined, name);
  H.THREE = window.THREE_R186;
  window.HYYTE = H;
})();
