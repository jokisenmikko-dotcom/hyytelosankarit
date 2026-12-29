// watergun320.js – 3.20: Cheetah-vesipyssy (3D-malli kuvan mukaan + valintakuvake + vesisuihku & roiskeet).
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

  let decalTex = null;
  function getDecalTex() {
    if (decalTex) return decalTex;
    const G = T();
    const cv = document.createElement('canvas');
    cv.width = 512; cv.height = 160;
    const g = cv.getContext('2d');
    g.clearRect(0, 0, 512, 160);
    // Teal tech notches (front upper)
    g.fillStyle = '#48c9b8';
    g.fillRect(34, 24, 18, 6);
    g.fillRect(56, 24, 10, 6);
    g.fillRect(70, 24, 6, 6);
    g.fillStyle = 'rgba(20,36,44,0.55)';
    g.font = '700 11px system-ui,sans-serif';
    g.fillText('WATER GUN', 82, 31);
    // Orange triangle/A logo
    g.fillStyle = '#e85d2a';
    g.beginPath();
    g.moveTo(76, 84); g.lineTo(90, 58); g.lineTo(104, 84); g.closePath();
    g.fill();
    g.fillStyle = '#7c7e80';
    g.beginPath();
    g.moveTo(85, 84); g.lineTo(90, 72); g.lineTo(95, 84); g.closePath();
    g.fill();
    // Bold dark CHEETAH lettering
    g.fillStyle = '#2b2d30';
    g.font = '900 26px system-ui,sans-serif';
    g.fillText('C H E E T A H', 112, 82);
    // Rear teal accent lines (like photo right side)
    g.fillStyle = '#48c9b8';
    g.fillRect(330, 54, 118, 4);
    g.fillRect(365, 62, 46, 6);
    g.fillRect(416, 62, 32, 3);
    decalTex = new G.CanvasTexture(cv);
    decalTex.colorSpace = G.SRGBColorSpace;
    return decalTex;
  }

  function makeExtrude(pts, holes, depth, mat) {
    const G = T();
    const sh = new G.Shape();
    pts.forEach(([x, y], i) => (i === 0 ? sh.moveTo(x, y) : sh.lineTo(x, y)));
    sh.closePath();
    if (holes) {
      for (const hPts of holes) {
        const hp = new G.Path();
        hPts.forEach(([x, y], i) => (i === 0 ? hp.moveTo(x, y) : hp.lineTo(x, y)));
        hp.closePath();
        sh.holes.push(hp);
      }
    }
    const geo = new G.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 2 });
    geo.translate(0, 0, -depth / 2);
    const m = new G.Mesh(geo, mat);
    m.rotation.y = -Math.PI / 2; // local +X -> +Z (piippu eteen)
    m.castShadow = true;
    return m;
  }

  /** Rakentaa 3D-mallin kuvan Cheetah-vesipyssystä (suunta +Z). */
  function buildModel(bodyColorHex) {
    const G = T();
    const group = new G.Group();
    const bodyCol = (bodyColorHex && /^#[0-9a-f]{6}$/i.test(bodyColorHex)) ? bodyColorHex : '#7c7e80';

    const mBody = new G.MeshStandardMaterial({ color: bodyCol, roughness: 0.42, metalness: 0.14 });
    const mWhite = new G.MeshStandardMaterial({ color: '#eef1f4', roughness: 0.35, metalness: 0.06 });
    const mTeal = new G.MeshStandardMaterial({ color: '#38b8a6', roughness: 0.32, metalness: 0.12 });
    const mSilver = new G.MeshStandardMaterial({ color: '#cfd4da', roughness: 0.22, metalness: 0.72 });

    // 1. Päärunko (harmaa / muokattava pääväri) – pitkä kulmikas siluetti
    // x = taakse (-0.28) .. eteen (+0.64), y = ala (-0.12) .. ylä (+0.13)
    const bodyPts = [
      [-0.22, -0.14], // takakulma alhaalla
      [-0.14, 0.02],  // kädensijan yläkaari
      [0.06, 0.00],   // liipaisimen yläpuoli
      [0.54, -0.04],  // eturungon alaviiste
      [0.62, 0.02],   // etunokka ala
      [0.62, 0.11],   // etunokka ylä
      [0.56, 0.14],   // etupään ylänurkka
      [0.22, 0.14],   // etu-yläreuna loppuu ennen hopeakiskoa
      [0.14, 0.085],  // porras hopeakiskon alle
      [-0.22, 0.085], // takayläreuna
      [-0.24, -0.02],
    ];
    const bodyMesh = makeExtrude(bodyPts, null, 0.106, mBody);
    bodyMesh.userData.weaponBody = true;
    group.add(bodyMesh);

    // 2. Turkoosi suutin edessä (+Z)
    const muzzlePts = [
      [0.60, -0.03],
      [0.66, -0.015],
      [0.67, 0.045],
      [0.65, 0.105],
      [0.60, 0.115],
    ];
    const muzzle = makeExtrude(muzzlePts, null, 0.090, mTeal);
    group.add(muzzle);

    // 3. Hopeinen / läpikuultava yläkisko (vesisäiliö) + turkoosi täyttökorkki
    const rail = new G.Mesh(new G.BoxGeometry(0.086, 0.052, 0.42), mSilver);
    rail.position.set(0, 0.112, -0.03);
    rail.castShadow = true;
    group.add(rail);

    const cap = new G.Mesh(new G.BoxGeometry(0.056, 0.028, 0.095), mTeal);
    cap.position.set(0, 0.146, -0.04);
    cap.castShadow = true;
    group.add(cap);

    // 4. Valkoinen alarunko + avoin kahva-aukko + valkoinen takaperä
    const lowerPts = [
      [-0.28, -0.10], // takaperän ala
      [-0.20, -0.15], // takakulma
      [-0.04, -0.22], // kahvan pohja
      [0.01, -0.22],
      [0.03, -0.11],  // kahvan etuosa
      [0.14, -0.07],  // liipaisinkaaren etuosa
      [0.48, -0.05],  // etu-alakisko
      [0.50, -0.025],
      [0.08, -0.005], // liipaisimen ylä
      [-0.14, 0.015], // kahvan ylä
      [-0.22, -0.12],
      [-0.24, 0.095], // takaperä ylös
      [-0.29, 0.085],
      [-0.31, 0.01],
    ];
    // Yksinkertainen siisti valkoinen alarunko + kahvalenkki + takaperä
    const gripOuter = [
      [-0.22, -0.15],
      [-0.04, -0.23],
      [0.02, -0.22],
      [0.05, -0.09],
      [0.17, -0.07],
      [0.48, -0.05],
      [0.50, -0.025],
      [-0.14, 0.015],
    ];
    const thumbHole = [
      [-0.16, -0.11],
      [-0.04, -0.17],
      [-0.01, -0.09],
      [-0.09, -0.02],
      [-0.15, -0.03],
    ];
    const lowerMesh = makeExtrude(gripOuter, [thumbHole], 0.088, mWhite);
    group.add(lowerMesh);

    // Valkoinen takaperä (buttplate)
    const buttPts = [
      [-0.22, -0.14],
      [-0.29, -0.08],
      [-0.31, 0.03],
      [-0.28, 0.11],
      [-0.22, 0.11],
      [-0.24, -0.02],
    ];
    const buttMesh = makeExtrude(buttPts, null, 0.096, mWhite);
    group.add(buttMesh);

    // 5. Turkoosi liipaisin & kahvan otepinta
    const trig = new G.Mesh(new G.BoxGeometry(0.038, 0.046, 0.052), mTeal);
    trig.position.set(0, -0.042, 0.115);
    group.add(trig);

    const gripPad = new G.Mesh(new G.BoxGeometry(0.078, 0.095, 0.042), mTeal);
    gripPad.position.set(0, -0.125, -0.005);
    gripPad.rotation.x = 0.42;
    group.add(gripPad);

    // 6. CHEETAH-kylkitekstit & oranssi kolmiologo molemmille puolille
    const dMat = new G.MeshStandardMaterial({ map: getDecalTex(), transparent: true, depthWrite: false });
    const dGeo = new G.PlaneGeometry(0.68, 0.21);
    const dR = new G.Mesh(dGeo, dMat);
    dR.rotation.y = Math.PI / 2;
    dR.position.set(0.064, 0.042, 0.20);
    group.add(dR);
    const dL = new G.Mesh(dGeo, dMat);
    dL.rotation.y = -Math.PI / 2;
    dL.position.set(-0.064, 0.042, 0.20);
    group.add(dL);

    group.position.set(0, 0.04, 0.08);
    group.scale.setScalar(1.85);
    return group;
  }

  function iconHtml(bodyColor) {
    const tint = (bodyColor && bodyColor.toLowerCase() !== '#7c7e80')
      ? `<span class="wg-tint" style="background:${bodyColor}"></span>`
      : '';
    return `<span class="wg-icon"><img src="icons/watergun.png" alt="Vesipyssy">${tint}</span>`;
  }

  // ---------- Vesisuihku & roiskeet ----------
  const drops = [];
  const splashes = [];
  let active = false;

  function spawnSplash(x, y, z, color, scale) {
    const G = T();
    if (!H.scene || !G) return;
    const mat = new G.MeshStandardMaterial({ color, transparent: true, opacity: 0.78, side: G.DoubleSide, depthWrite: false });
    const ring = new G.Mesh(ringGeo323(G, 0.14 * scale, 0.40 * scale, 14), mat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, Math.max(0.06, y), z);
    H.scene.add(ring);
    splashes.push({ mesh: ring, life: 0.35, maxLife: 0.35, scale });
    if (splashes.length > 48) {
      const old = splashes.shift();
      H.scene.remove(old.mesh);
      old.mesh.geometry?.dispose?.();
      old.mesh.material?.dispose?.();
    }
  }

  function fire(e, dir) {
    const G = T();
    if (!H.scene || !G) return false;
    const cfg = H.weaponTune?.get ? H.weaponTune.get(e.index, 'watergun') : { speed: 24, size: 1.0, stream: 2, projColor: '#22b8cf' };
    e.cd = 0.095;
    e.swing = 0.35;
    const spd = cfg.speed || 24;
    const sz = cfg.size || 1.0;
    const count = Math.max(1, Math.min(4, Math.round(cfg.stream || 2)));
    const col = cfg.projColor || '#22b8cf';

    try { H.game?.beep?.(640 + Math.random() * 140, 0.04, 'sine', 0.03); } catch (err) {}

    const baseR = 0.16 * sz;
    const geo = new G.SphereGeometry(baseR, 8, 6);
    const mat = new G.MeshStandardMaterial({
      color: col,
      emissive: col,
      emissiveIntensity: 0.58,
      roughness: 0.08,
      metalness: 0.12,
      transparent: true,
      opacity: 0.94,
    });
    const rx = dir.rx != null ? dir.rx : Math.cos(e.yaw || 0);
    const rz = dir.rz != null ? dir.rz : -Math.sin(e.yaw || 0);

    for (let k = 0; k < count; k++) {
      const spread = (count === 1 ? 0 : (k / (count - 1) - 0.5) * 0.09) + (Math.random() - 0.5) * 0.025;
      const ca = Math.cos(spread), sa = Math.sin(spread);
      const fx = dir.fx * ca - dir.fz * sa;
      const fz = dir.fx * sa + dir.fz * ca;
      const mesh = new G.Mesh(geo, mat);
      const startOff = 1.15 + k * 0.24;
      mesh.position.set(
        e.pos.x + rx * 0.36 + fx * startOff,
        (e.pos.y || 0) + 1.22 + (Math.random() - 0.5) * 0.05,
        e.pos.z + rz * 0.36 + fz * startOff
      );
      mesh.scale.set(0.95, 0.95, 2.75);
      mesh.rotation.y = Math.atan2(fx, fz);
      H.scene.add(mesh);
      drops.push({
        mesh,
        vx: fx * spd,
        vy: 2.1 + (Math.random() - 0.5) * 0.5,
        vz: fz * spd,
        life: 1.15,
        owner: e.index,
        color: col,
        size: sz,
      });
    }
    while (drops.length > 90) {
      const old = drops.shift();
      H.scene.remove(old.mesh);
    }
    return true;
  }

  // Hook into H.v21Fire chain
  const prevFire = H.v21Fire;
  H.v21Fire = function (e, r, n) {
    if (r === 'watergun') return fire(e, n);
    return prevFire ? prevFire(e, r, n) : false;
  };

  function clearAll() {
    for (const d of drops) H.scene?.remove(d.mesh);
    drops.length = 0;
    for (const s of splashes) H.scene?.remove(s.mesh);
    splashes.length = 0;
  }

  H.onStart(() => { active = true; clearAll(); });
  H.onStop(() => { active = false; clearAll(); });

  H.onUpdate((dt) => {
    if (!active || !H.scene) return;
    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i];
      d.life -= dt;
      d.vy -= 9.5 * dt;
      d.mesh.position.x += d.vx * dt;
      d.mesh.position.y += d.vy * dt;
      d.mesh.position.z += d.vz * dt;

      let hit = false;
      const px = d.mesh.position.x, py = d.mesh.position.y, pz = d.mesh.position.z;

      // Hit home yard balloons!
      if (H.homeyard?.popAt && H.homeyard.popAt(px, py, pz, 0.75 * d.size, d.owner)) {
        hit = true;
      }

      // Hit other players (playful water splash + small push)
      if (!hit && H.players) {
        for (const p of H.players) {
          if (!p || p.index === d.owner || p.pending) continue;
          const dx = p.pos.x - px, dz = p.pos.z - pz, dy = (p.pos.y + 1.0) - py;
          const r = 0.85 + 0.25 * d.size;
          if (dx * dx + dz * dz + dy * dy < r * r) {
            const len = Math.hypot(d.vx, d.vz) || 1;
            p.pos.x += (d.vx / len) * 0.22 * d.size;
            p.pos.z += (d.vz / len) * 0.22 * d.size;
            if (p.hurt <= 0) {
              try { H.game?.damage?.(p, 3, H.players[d.owner]); } catch (err) {}
            }
            if (H.players[d.owner]) H.players[d.owner].score = (H.players[d.owner].score || 0) + 1;
            try { H.game?.beep?.(320, 0.06, 'sine', 0.04); } catch (err) {}
            hit = true;
            break;
          }
        }
      }

      if (hit || py <= 0.08 || d.life <= 0) {
        spawnSplash(px, Math.max(0.06, py), pz, d.color, d.size);
        H.scene.remove(d.mesh);
        drops.splice(i, 1);
      }
    }

    for (let i = splashes.length - 1; i >= 0; i--) {
      const s = splashes[i];
      s.life -= dt;
      if (s.life <= 0) {
        H.scene.remove(s.mesh);
        s.mesh.geometry?.dispose?.();
        s.mesh.material?.dispose?.();
        splashes.splice(i, 1);
      } else {
        const t = 1 - s.life / s.maxLife;
        const sc = 1 + t * 2.4;
        s.mesh.scale.set(sc, sc, 1);
        s.mesh.material.opacity = 0.75 * (1 - t);
      }
    }
  });

  const api = {
    buildModel,
    iconHtml,
    fire,
    dropCount: () => drops.length,
    splashCount: () => splashes.length,
  };
  H.watergun = api;
  H.define?.('watergun', api);
})();
