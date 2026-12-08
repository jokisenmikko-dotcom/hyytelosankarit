// night.js – 3.14: vuorokausi (oletus 20 min), lyhyet ja kuunsiniset yöt, auringon/kuun suunta,
// automaattiset ajovalot autoihin ja otsalamput pelaajille. Yö ei ole koskaan täysin pimeä.
// Valoja: enintään yksi PointLight / pelaaja (otsalamppu tai oman auton ajovalo); muut autot = emissiiviset valokeilat.
// Asetus: localStorage 'hyyte-daycycle' ('0' = pois: kiinteä päivä, ei automaattivaloja), 'hyyte-day-min' = minuutit.
(function () {
  const H = window.HYYTE;
  const T = () => H.THREE;
  // vaiheet: 0–0.62 päivä, 0.62–0.69 ilta, 0.69–0.88 yö, 0.88–0.95 aamu, 0.95–1 päivä
  const DUSK0 = 0.62, DUSK1 = 0.69, DAWN0 = 0.88, DAWN1 = 0.95;
  const SUNSET = (DUSK0 + DUSK1) / 2, SUNRISE = (DAWN0 + DAWN1) / 2;
  const DAY_FIXED = 0.3;
  const store = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } };
  let dayMin = Math.max(1, Math.min(180, +store('hyyte-day-min', 20) || 20));
  let DAY = dayMin * 60;
  let enabled = store('hyyte-daycycle', '1') !== '0';

  let active = false, offset = 0, stars = null, lamps = [], heads = [], lampOn = [], beams = [], beamGeo = null, beamMat = null;
  let hemi = null, dir = null, fog = null, dome = null, sunSpr = null, moon = null, bgObj = null;
  let base = null, spaceSky = false, clock = null, clockT = 0;
  let C = null;

  function wrapSkyNight() {
    const prev = H.skyNight;
    if (prev && prev.__night314) return;
    const f = (night) => {
      spaceSky = !!night;
      try { prev && prev(night); } catch (e) {}
      if (sunSpr && !spaceSky) sunSpr.visible = last.dark < 0.55;
      if (moon) moon.visible = !spaceSky && last.dark > 0.15;
      if (stars) stars.visible = spaceSky || last.dark > 0.25;
    };
    f.__night314 = true;
    H.skyNight = f;
    // 3.14: näkymäkohtainen valaistus (moon.js palauttaa hemin joka näkymälle; sovelletaan yö sen päälle)
    const pv = H.viewWorld;
    if (!(pv && pv.__night314)) {
      const vw = (p, cam, t) => {
        try { pv && pv(p, cam, t); } catch (e) {}
        if (active && p && !p.moon) { try { applySky(p); } catch (e) {} }
      };
      vw.__night314 = true;
      H.viewWorld = vw;
    }
  }

  function phase() {
    if (!enabled) return DAY_FIXED;
    const t = (H.time || 0) + offset;
    return ((t % DAY) + DAY) % DAY / DAY;
  }
  const smooth = (x) => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  function darkOf(u) {
    if (u < DUSK0) return 0;
    if (u < DUSK1) return smooth((u - DUSK0) / (DUSK1 - DUSK0));
    if (u < DAWN0) return 1;
    if (u < DAWN1) return 1 - smooth((u - DAWN0) / (DAWN1 - DAWN0));
    return 0;
  }
  /** Kellonaika (h, desimaali): päivä 06–21, yö 21–06. */
  function hourOf(u) {
    const dayLen = 1 - (SUNRISE - SUNSET);
    const sd = ((u - SUNRISE) % 1 + 1) % 1;
    if (sd < dayLen) return (6 + sd / dayLen * 15) % 24;
    return (21 + (sd - dayLen) / (1 - dayLen) * 9) % 24;
  }
  function twilight(u) { // 0..1 auringonnousun/-laskun värin paino
    const w = (c) => Math.max(0, 1 - Math.abs(u - c) / 0.045);
    return Math.max(w(SUNSET), w(SUNRISE), w(SUNRISE - 1), w(SUNSET + 1));
  }

  function cacheLights() {
    hemi = null; dir = null; dome = null; sunSpr = null;
    const scene = H.scene; if (!scene) return;
    scene.traverse((o) => {
      if (!hemi && o.isHemisphereLight) hemi = o;
      if (!dir && o.isDirectionalLight) dir = o;
      if (!dome && o.isMesh && o.geometry && o.geometry.type === 'SphereGeometry' && o.geometry.parameters.radius === 440) dome = o;
      if (!sunSpr && o.isSprite && o.renderOrder === -9 && o.scale.x === 110) sunSpr = o;
    });
    fog = scene.fog || null;
    bgObj = scene.background && scene.background.isColor ? scene.background : null;
    if (!base) {
      const G = T();
      base = {
        hemi: hemi ? hemi.intensity : 1.05,
        dir: dir ? dir.intensity : 1.15,
        dirC: dir && dir.color ? dir.color.clone() : null,
        hemiS: hemi && hemi.color ? hemi.color.clone() : null,
        fogC: fog && fog.color ? fog.color.clone() : null,
        bgC: bgObj ? bgObj.clone() : null,
        domeC: dome ? dome.material.emissive.clone() : null,
        off: (H.__sun && H.__sun.userData.off) ? H.__sun.userData.off.clone() : null,
      };
      C = {
        hemiN: new G.Color(0x86a3d6), dirN: new G.Color(0xa9c1ee), fogN: new G.Color(0x2b3d66),
        bgN: new G.Color(0x2a3b66), domeN: new G.Color(0x4a5f9e), warm: new G.Color(0xffa36e), warmBg: new G.Color(0xf2a07e),
        dirWarm: new G.Color(0xffb27a),
      };
    }
  }

  function buildStars() {
    const G = T(); if (!G || !H.scene) return;
    const n = (H.gfx === 'matala' || H.gfx === 'mobiili') ? 400 : 900;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = Math.random(), v = Math.random(), th = 2 * Math.PI * u, ph = Math.acos(1 - v), r = 420;
      pos[i * 3] = Math.cos(th) * Math.sin(ph) * r; pos[i * 3 + 1] = Math.abs(Math.cos(ph)) * r + 40; pos[i * 3 + 2] = Math.sin(th) * Math.sin(ph) * r;
    }
    const geo = new G.BufferGeometry();
    geo.setAttribute('position', new G.BufferAttribute(pos, 3));
    const mat = new G.PointsMaterial({ color: 0xfff4d6, size: H.gfx === 'matala' ? 1.6 : 2.2, sizeAttenuation: true, transparent: true, opacity: 0, depthWrite: false, fog: false });
    stars = new G.Points(geo, mat);
    stars.frustumCulled = false; stars.visible = false;
    H.scene.add(stars);
    // kuu: pehmeä kiekko vastakkaisella puolella aurinkoa
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0, 'rgba(250,250,255,1)'); rg.addColorStop(0.32, 'rgba(232,238,255,1)'); rg.addColorStop(0.42, 'rgba(200,215,255,.45)'); rg.addColorStop(1, 'rgba(180,200,255,0)');
    g.fillStyle = rg; g.fillRect(0, 0, 64, 64);
    const tex = new G.CanvasTexture(c); tex.colorSpace = G.SRGBColorSpace;
    moon = new G.Sprite(new G.SpriteMaterial({ map: tex, fog: false, depthWrite: false, transparent: true, opacity: 0 }));
    moon.scale.set(46, 46, 1); moon.renderOrder = -9; moon.frustumCulled = false; moon.visible = false;
    moon.userData.dir = new G.Vector3(-0.5, 0.7, -0.4).normalize();
    moon.onBeforeRender = (r, s, cam) => { moon.position.copy(cam.position).addScaledVector(moon.userData.dir, 400); moon.updateMatrixWorld(); };
    H.scene.add(moon);
  }

  // ---------- otsalamput ja valot ----------
  function lampMats() {
    const G = T();
    return {
      band: new G.MeshStandardMaterial({ color: 0x343a40, roughness: 0.7 }),
      lens: new G.MeshStandardMaterial({ color: 0xfff3bf, emissive: 0xfff3bf, emissiveIntensity: 0.05, roughness: 0.3 }),
    };
  }
  function makeHeadlamp(p) {
    const G = T(), grp = p && p.group; if (!G || !grp) return null;
    const head = grp.children[1];
    const hy = head && head.geometry && head.geometry.type === 'SphereGeometry' ? head.position.y : 1.48;
    const hr = head && head.geometry && head.geometry.parameters && head.geometry.parameters.radius || 0.26;
    const m = lampMats(), g = new G.Group();
    g.name = 'otsalamppu';
    const band = new G.Mesh(new G.TorusGeometry(hr * 1.02, 0.028, 6, 20), m.band);
    band.rotation.x = Math.PI / 2; band.position.y = hy + hr * 0.25; g.add(band);
    const box = new G.Mesh(new G.BoxGeometry(0.15, 0.1, 0.07), m.band); box.position.set(0, hy + hr * 0.25, hr * 0.98); g.add(box);
    const lens = new G.Mesh(new G.CylinderGeometry(0.045, 0.045, 0.03, 12), m.lens); lens.rotation.x = Math.PI / 2; lens.position.set(0, hy + hr * 0.25, hr * 0.98 + 0.045); g.add(lens);
    // pieni valokeila (halpa, ei valonlähde)
    const beam = new G.Mesh(new G.ConeGeometry(0.55, 2.4, 10, 1, true), new G.MeshStandardMaterial({ color: 0x000000, emissive: 0xfff3bf, emissiveIntensity: 0.9, transparent: true, opacity: 0.12, depthWrite: false, blending: 2, side: 2 }));
    beam.rotation.x = -Math.PI / 2; beam.position.set(0, hy + hr * 0.2, hr + 1.25); g.add(beam);
    const mask = (grp.children[0] && grp.children[0].layers.mask) || 1;
    g.traverse(o => { o.layers.mask = mask; o.castShadow = false; });
    g.visible = false;
    g.userData = { lens, beam, mats: m };
    grp.add(g);
    return g;
  }
  function makeLamps() {
    lamps = []; heads = []; lampOn = [];
    const G = T(); if (!G || !H.scene) return;
    const ps = H.players || [];
    for (let i = 0; i < Math.max(1, ps.length); i++) {
      const L = new G.PointLight(0xfff1d0, 0, 16, 1.5);
      L.castShadow = false; L.visible = false;
      H.scene.add(L);
      lamps[i] = L;
      heads[i] = ps[i] ? makeHeadlamp(ps[i]) : null;
      lampOn[i] = false;
    }
  }
  function makeBeams() {
    const G = T(); if (!G) return;
    beams.forEach(b => b && b.parent && b.parent.remove(b)); beams = [];
    beamGeo = beamGeo || new G.ConeGeometry(2.3, 9, 14, 1, true);
    beamMat = new G.MeshStandardMaterial({ color: 0x000000, emissive: 0xfff3bf, emissiveIntensity: 1, transparent: true, opacity: 0.13, depthWrite: false, blending: 2, side: 2 });
    (H.cars || []).forEach((c, k) => {
      const b = new G.Mesh(beamGeo, beamMat);
      b.rotation.order = 'YXZ'; b.visible = false; b.frustumCulled = true; b.castShadow = false;
      b.userData.car = k; H.scene.add(b); beams[k] = b;
    });
  }

  function offWorld(p) { return !!(p && (p.moon || p.rocket || p._bodyId)); }
  function interior(p) {
    if (!p) return true;
    const i = p.index;
    try {
      if (p._forceFP) return true;
      if (H.circus?.inside?.(i) || H.hatch?.inside?.(i) || H.salaluola?.inside?.(i) || H.gym?.inBase?.(i)) return true;
      if (H.homes?.seated?.(i)) return true;
    } catch (e) {}
    return false;
  }
  function anyOffWorld() { return (H.players || []).some(offWorld); }

  let last = { dark: 0, tw: 0, u: 0 };
  function applySky(viewP) {
    if (!base) cacheLights();
    const u = phase();
    const off = viewP ? offWorld(viewP) : anyOffWorld();
    let dark = (!enabled || off || spaceSky) ? 0 : darkOf(u);
    let tw = (!enabled || spaceSky || off) ? 0 : twilight(u);
    if (!viewP) last = { dark, tw, u };
    // sisätiloissa (sirkus, luola, kellari, sali, sohva) yö näkyy vain vähän – ei pimeää sisätilaa
    if (viewP && interior(viewP)) { dark *= 0.3; tw = 0; }
    if (!base || !C) return { dark, nightNow: dark > 0.45, u, tw };
    if (hemi) {
      hemi.intensity = base.hemi * (1 - dark * 0.45);   // minimi ~55 % – kuunsininen, ei pimeä
      if (hemi.color && base.hemiS) { hemi.color.copy(base.hemiS).lerp(C.hemiN, dark * 0.6); }
    }
    if (dir) {
      dir.intensity = base.dir * (1 - dark * 0.72) * (1 - tw * 0.25);
      if (dir.color && base.dirC) { dir.color.copy(base.dirC).lerp(C.dirWarm, tw * 0.7).lerp(C.dirN, dark * 0.8); }
    }
    if (fog && fog.color && base.fogC) fog.color.copy(base.fogC).lerp(C.warmBg, tw * 0.45).lerp(C.fogN, dark * 0.75);
    if (bgObj && base.bgC && !spaceSky) bgObj.copy(base.bgC).lerp(C.warmBg, tw * 0.5).lerp(C.bgN, dark * 0.8);
    if (dome && base.domeC && dome.material && dome.material.emissive) dome.material.emissive.copy(base.domeC).lerp(C.warm, tw * 0.55).lerp(C.domeN, dark * 0.85);
    // auringon ja kuun suunta (varjot seuraavat H.__sun.userData.off -vektoria)
    const L = H.__sun;
    const dayLen = 1 - (SUNRISE - SUNSET), sd = ((u - SUNRISE) % 1 + 1) % 1;
    if (L && base.off && enabled && !spaceSky) {
      const len = base.off.length();
      let x, y, z;
      if (sd < dayLen) { const s = sd / dayLen, a = Math.PI * s; x = Math.cos(a); y = 0.22 + Math.sin(a) * 1.25; z = 0.45; }
      else { const s = (sd - dayLen) / (1 - dayLen), a = Math.PI * s; x = -Math.cos(a) * 0.8; y = 0.7 + Math.sin(a) * 0.6; z = -0.45; }
      const n = Math.hypot(x, y, z) || 1;
      L.userData.off.set(x / n * len, y / n * len, z / n * len);
      if (moon) { const md = moon.userData.dir; if (sd < dayLen) md.set(-x, Math.max(0.2, y * 0.6), -z).normalize(); else md.set(x, y, z).normalize(); }
    } else if (L && base.off && !enabled) L.userData.off.copy(base.off);
    if (sunSpr && !spaceSky) sunSpr.visible = dark < 0.55;
    if (moon) { moon.visible = !spaceSky && dark > 0.15; moon.material.opacity = Math.min(1, dark * 1.3); }
    if (stars && stars.material) {
      stars.visible = spaceSky || dark > 0.25;
      stars.material.opacity = spaceSky ? 0.95 : Math.max(0, (dark - 0.2) * 1.2);
    }
    return viewP ? { dark: last.dark, nightNow: last.dark > 0.45, u, tw: last.tw } : { dark, nightNow: dark > 0.45, u, tw };
  }

  const _f = { x: 0, z: 0 };
  function updLamps(dark) {
    if (!lamps.length) { try { makeLamps(); } catch (e) {} }
    if (beams.length !== (H.cars || []).length) { try { makeBeams(); } catch (e) {} }
    const cheap = H.gfx === 'matala' || H.gfx === 'mobiili' || (H.perfLevel || 0) >= 3;
    const night = enabled && dark > 0.45 && !spaceSky;
    const ps = H.players || [];
    for (let i = 0; i < lamps.length; i++) {
      const L = lamps[i], p = ps[i], hd = heads[i];
      if (p && !hd && p.group) heads[i] = makeHeadlamp(p);
      const inCar = p && p.car != null;
      const use = night && p && !offWorld(p) && !interior(p);
      lampOn[i] = !!(use && !inCar);
      const h = heads[i];
      if (h) {
        h.visible = !!(enabled && dark > 0.3 && p && !offWorld(p));     // otsalamppu päässä illalla ja yöllä
        h.userData.lens.material.emissiveIntensity = lampOn[i] ? 2.2 : 0.05;
        h.userData.beam.visible = lampOn[i];
      }
      const lit = use && !cheap;
      L.visible = !!lit;
      L.intensity = lit ? (inCar ? 2.2 : 1.3 + dark * 0.4) : 0;
      if (!lit) continue;
      if (inCar) {
        const c = H.cars[p.car]; _f.x = -Math.sin(c.yaw); _f.z = -Math.cos(c.yaw);
        L.distance = 24; L.position.set(c.pos.x + _f.x * 5, (c.y || 0) + 1.2, c.pos.z + _f.z * 5);
      } else {
        _f.x = -Math.sin(p.yaw || 0); _f.z = -Math.cos(p.yaw || 0);
        L.distance = 16; L.position.set(p.pos.x + _f.x * 1.6, (p.pos.y || 0) + 1.5, p.pos.z + _f.z * 1.6);
      }
    }
    // autojen ajovalot: keilat kaikille autoille yöllä (ei valonlähdettä)
    const cars = H.cars || [];
    for (let k = 0; k < beams.length; k++) {
      const b = beams[k], c = cars[k];
      const on = night && c && c.group && c.group.visible !== false && (c.y || 0) < 30 && Math.hypot(c.pos.x, c.pos.z) < 600;
      b.visible = !!on;
      if (!on) continue;
      const fx = -Math.sin(c.yaw), fz = -Math.cos(c.yaw);
      b.rotation.set(Math.PI / 2, c.yaw, 0);
      b.position.set(c.pos.x + fx * (1.9 + 4.5), (c.y || 0) + 0.75, c.pos.z + fz * (1.9 + 4.5));
    }
  }

  function updClock(u, dark) {
    if (!clock || !clock.isConnected) {
      if (!document.querySelector('.stage')) return;
      clock = document.createElement('div'); clock.id = 'hyyte-clock';
      clock.style.cssText = 'position:fixed;left:50%;top:6px;transform:translateX(-50%);z-index:40;pointer-events:none;font:700 14px system-ui,sans-serif;color:#fff;background:rgba(20,30,55,.55);padding:3px 10px;border-radius:12px;text-shadow:0 1px 2px #000';
      document.body.appendChild(clock);
    }
    clock.style.display = enabled && !spaceSky ? '' : 'none';
    const h = hourOf(u), hh = Math.floor(h), mm = Math.floor((h - hh) * 60 / 10) * 10;
    const ic = dark > 0.45 ? '🌙' : (twilight(u) > 0.3 ? (h < 12 ? '🌅' : '🌇') : '☀️');
    const t = ic + ' ' + String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
    if (clock.textContent !== t) clock.textContent = t;
  }

  function setPhase(u) {
    u = Math.max(0, Math.min(0.999, +u || 0));
    offset = u * DAY - (H.time || 0);
    const s = applySky();
    updLamps(s.dark);
    return s;
  }
  function setEnabled(on) {
    enabled = !!on;
    try { localStorage.setItem('hyyte-daycycle', enabled ? '1' : '0'); } catch (e) {}
    if (active) { const s = applySky(); updLamps(s.dark); }
    H.emit?.('daycycle', enabled);
    return enabled;
  }
  function setDayMinutes(m) {
    const u = phase();
    dayMin = Math.max(1, Math.min(180, +m || 20)); DAY = dayMin * 60;
    try { localStorage.setItem('hyyte-day-min', String(dayMin)); } catch (e) {}
    if (enabled) setPhase(u);
    return dayMin;
  }

  H.onStart(() => {
    active = !H.challenge; spaceSky = false; base = null;
    enabled = store('hyyte-daycycle', '1') !== '0';
    offset = 0.12 * DAY - (H.time || 0); // peli alkaa aamupäivästä
    lamps = []; heads = []; lampOn = []; beams = []; stars = null; moon = null; hemi = null; dir = null;
    if (!active) return;
    wrapSkyNight();
    setTimeout(() => {
      if (!active) return;
      try { cacheLights(); buildStars(); makeLamps(); makeBeams(); applySky(); } catch (e) { console.warn('night', e); }
    }, 120);
  });
  H.onStop(() => {
    active = false;
    if (stars && stars.parent) stars.parent.remove(stars);
    if (moon && moon.parent) moon.parent.remove(moon);
    lamps.forEach(L => L && L.parent && L.parent.remove(L));
    heads.forEach(h => h && h.parent && h.parent.remove(h));
    beams.forEach(b => b && b.parent && b.parent.remove(b));
    if (H.__sun && base && base.off) try { H.__sun.userData.off.copy(base.off); } catch (e) {}
    lamps = []; heads = []; beams = []; stars = null; moon = null; base = null;
    if (clock) { clock.remove(); clock = null; }
  });

  H.onUpdate(() => {
    if (!active) return;
    const s = applySky();
    updLamps(s.dark);
    const now = performance.now();
    if (now - clockT > 500) { clockT = now; updClock(s.u, s.dark); }
  });

  H.night = {
    get DAY() { return DAY; }, phase, dark: () => (enabled ? darkOf(phase()) : 0),
    isNight: () => enabled && darkOf(phase()) > 0.45,
    setPhase, setEnabled, setDayMinutes,
    get enabled() { return enabled; }, get dayMinutes() { return dayMin; },
    hour: () => hourOf(phase()), nightShare: () => { let n = 0; for (let k = 0; k < 1000; k++) if (darkOf(k / 1000) > 0.45) n++; return n / 1000; },
    headlamp: (i) => !!lampOn[i],
    headlampVisible: (i) => !!(heads[i] && heads[i].visible),
    carLights: () => beams.filter(b => b && b.visible).length,
    lights: () => lamps.filter(L => L && L.visible).length,
    _debug: () => ({ n: lamps.length, on: lampOn.slice(), vis: lamps.map(L => !!(L && L.visible)), beams: beams.length, spaceSky, gfx: H.gfx, enabled, DAY }),
    stars: () => !!(stars && stars.visible),
    moon: () => !!(moon && moon.visible),
    sky: () => ({ bg: bgObj ? '#' + bgObj.getHexString() : null, dome: dome ? '#' + dome.material.emissive.getHexString() : null, hemi: hemi && hemi.intensity, dir: dir && dir.intensity, off: H.__sun && H.__sun.userData.off && H.__sun.userData.off.toArray().map(v => +v.toFixed(1)) }),
  };
  H.define?.('night', H.night);
})();
