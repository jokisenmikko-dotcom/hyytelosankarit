// silhouette318.js – 3.18: pelaajahahmon siluettiviivat esteiden (talot, tunnelit, seinät) läpi.
// Renderöidään vain siellä missä hahmo on esteen takana (FrontSide + scale 1.035 + depthFunc: GreaterDepth).
// Avoimella paikalla z_sil < z_hahmo -> täysin näkymätön; esteen takana z_sil > z_seinä -> kirkas siluettiääriviiva!
(function () {
  const H = window.HYYTE;
  if (!H) return;

  const FALLBACK_COLORS = [
    '#ff6b4a', '#339af0', '#51cf66', '#cc5de8',
    '#fcc419', '#22b8cf', '#ff922b', '#f06595',
    '#94d82d', '#748ffc', '#20c997', '#ffa8a8',
  ];

  let enabled = true;
  let rigs = [];

  function accentOf(p) {
    const T = H.THREE;
    const raw = (p && p.color) || FALLBACK_COLORS[(p && p.index) % FALLBACK_COLORS.length] || '#ff6b4a';
    try {
      const c = new T.Color(raw);
      const hsl = { h: 0, s: 0, l: 0 };
      c.getHSL(hsl);
      c.setHSL(hsl.h, Math.min(1, Math.max(0.9, hsl.s)), Math.min(0.65, Math.max(0.54, hsl.l)));
      return c;
    } catch (e) {
      return new T.Color(0xff6b4a);
    }
  }

  function collectHeroMeshes(p) {
    if (!p || !p.group) return [];
    const out = [];
    const skip = new Set();
    if (p.weaponGroup) skip.add(p.weaponGroup);
    if (p.bar) skip.add(p.bar);
    const walk = (obj) => {
      if (!obj || skip.has(obj) || obj.userData?.isSilhouette318) return;
      if (obj.isMesh && obj.geometry) out.push(obj);
      if (obj.children) for (const ch of obj.children) walk(ch);
    };
    const roots = Array.isArray(p.group.userData?.heroKids) && p.group.userData.heroKids.length
      ? p.group.userData.heroKids
      : p.group.children;
    for (const r of roots) walk(r);
    return out;
  }

  function buildRig(p) {
    const T = H.THREE;
    if (!T || !p || !p.group) return null;
    const layer = 10 + p.index;
    const col = accentOf(p);
    const rimCol = col.clone().lerp(new T.Color(0xffffff), 0.35);
    const GREATER = T.GreaterDepth ?? 6;
    const FRONT = T.FrontSide ?? 0;

    let mat;
    if (T.ShaderMaterial) {
      mat = new T.ShaderMaterial({
        uniforms: {
          uColor: { value: col },
          uRimColor: { value: rimCol },
        },
        vertexShader: [
          'varying vec3 vN;',
          'varying vec3 vV;',
          'void main() {',
          '  vec4 mv = modelViewMatrix * vec4(position, 1.0);',
          '  vN = normalize(normalMatrix * normal);',
          '  vV = normalize(-mv.xyz);',
          '  gl_Position = projectionMatrix * mv;',
          '}',
        ].join('\n'),
        fragmentShader: [
          'uniform vec3 uColor;',
          'uniform vec3 uRimColor;',
          'varying vec3 vN;',
          'varying vec3 vV;',
          'void main() {',
          '  float ndv = abs(dot(normalize(vN), normalize(vV)));',
          '  float rim = smoothstep(0.22, 0.72, 1.0 - ndv);',
          '  vec3 c = mix(uColor, uRimColor, rim);',
          '  float a = clamp(0.16 + rim * 0.84, 0.0, 1.0);',
          '  gl_FragColor = vec4(c, a);',
          '}',
        ].join('\n'),
        side: FRONT,
        depthTest: true,
        depthFunc: GREATER,
        depthWrite: false,
        transparent: true,
        toneMapped: false,
        fog: false,
      });
    } else {
      mat = new T.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 1.35,
        roughness: 1,
        metalness: 0,
        side: FRONT,
        depthTest: true,
        depthFunc: GREATER,
        depthWrite: false,
        transparent: true,
        opacity: 0.92,
        toneMapped: false,
        fog: false,
      });
      // Fresnel-siluettiviiva suoraan standard-shaderiin
      mat.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <dithering_fragment>',
          [
            '{',
            '  float _ndv = abs(dot(normalize(vNormal), normalize(vViewPosition)));',
            '  float _rim = smoothstep(0.20, 0.72, 1.0 - _ndv);',
            '  gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.0), _rim * 0.35);',
            '  gl_FragColor.a = clamp(0.14 + _rim * 0.86, 0.0, 1.0);',
            '}',
            '#include <dithering_fragment>',
          ].join('\n')
        );
      };
    }

    const root = new T.Group();
    root.name = 'silhouette318_p' + p.index;
    root.userData.isSilhouette318 = true;
    root.layers.set(layer);

    const meshes = collectHeroMeshes(p);
    const pairs = [];

    for (const src of meshes) {
      const holder = new T.Group();
      holder.userData.isSilhouette318 = true;
      holder.layers.set(layer);

      const silMesh = new T.Mesh(src.geometry, mat);
      // scale 1.035 FrontSide: etupinta on hieman lähempänä kameraa kuin itse hahmo ->
      // avoimella paikalla z_sil < z_hahmo (GreaterDepth = FALSE -> täysin näkymätön),
      // seinän takana z_sil > z_seinä (GreaterDepth = TRUE -> kirkas siluettiviiva!)
      silMesh.scale.setScalar(1.035);
      silMesh.renderOrder = 950;
      silMesh.frustumCulled = false;
      silMesh.userData.isSilhouette318 = true;
      silMesh.layers.set(layer);
      holder.add(silMesh);

      root.add(holder);
      pairs.push({ src, holder, hull: silMesh });
    }

    p.group.add(root);
    return { p, root, pairs, mats: [mat] };
  }

  function syncRig(rig) {
    if (!rig || !rig.p || !rig.p.group) return;
    const p = rig.p;
    const show = enabled && p.group.visible && !p.pending && !(p.down > 0) && p.car == null;
    rig.root.visible = show;
    if (!show) return;

    p.group.updateMatrixWorld(true);
    const M4 = p.group.matrixWorld.constructor;
    const invParent = new M4().copy(p.group.matrixWorld).invert();
    const rel = new M4();

    for (const pair of rig.pairs) {
      const src = pair.src;
      if (!src.visible) {
        pair.holder.visible = false;
        continue;
      }
      pair.holder.visible = true;
      rel.multiplyMatrices(invParent, src.matrixWorld);
      rel.decompose(pair.holder.position, pair.holder.quaternion, pair.holder.scale);
    }
  }

  function disposeAll() {
    for (const rig of rigs) {
      if (!rig) continue;
      try { rig.root.parent && rig.root.parent.remove(rig.root); } catch (e) {}
      for (const m of rig.mats) { try { m.dispose(); } catch (e) {} }
    }
    rigs = [];
  }

  function rebuild() {
    disposeAll();
    if (!H.players || !H.THREE) return;
    rigs = H.players.map((p) => buildRig(p));
    for (const rig of rigs) syncRig(rig);
  }

  H.onStart(() => {
    setTimeout(rebuild, 80);
  });

  H.onStop(() => {
    disposeAll();
  });

  H.onUpdate(() => {
    if (!rigs.length && H.players && H.players.length) rebuild();
    for (const rig of rigs) syncRig(rig);
  });

  H.silhouette = {
    enabled: () => enabled,
    setEnabled: (v) => { enabled = !!v; for (const r of rigs) syncRig(r); },
    rebuild,
    rigs: () => rigs,
    info: () => rigs.map((r, i) => !r ? null : ({
      player: i,
      visible: r.root.visible,
      layer: 10 + i,
      parts: r.pairs.length,
      depthTest: r.mats[0].depthTest,
      depthFunc: r.mats[0].depthFunc,
      depthWrite: r.mats[0].depthWrite,
      renderOrder: r.pairs[0]?.hull?.renderOrder ?? null,
    })),
  };
})();
