// weaponTune320.js – 3.20: Jokaisen aseen ominaisuuksien ja värin muokkaus (pelaajakohtainen, localStorage).
(function () {
  const H = window.HYYTE;
  if (!H) return;

  const BODY_SWATCHES = [
    { id: '', label: 'Oletus' },
    { id: '#7c7e80', label: 'Harmaa' },
    { id: '#e03131', label: 'Punainen' },
    { id: '#1c7ed6', label: 'Sininen' },
    { id: '#2f9e44', label: 'Vihreä' },
    { id: '#f59f00', label: 'Kulta' },
    { id: '#ff6b2b', label: 'Oranssi' },
    { id: '#9c36b5', label: 'Violetti' },
    { id: '#20c997', label: 'Turkoosi' },
    { id: '#e64980', label: 'Pinkki' },
    { id: '#212529', label: 'Musta' },
    { id: '#f1f3f5', label: 'Valkoinen' },
  ];

  const PROJ_SWATCHES = [
    '#22b8cf', '#39d353', '#ff5a36', '#ffd43b', '#3aa0ff',
    '#be4bdb', '#e64980', '#ff922b', '#74c0fc', '#ffffff',
  ];

  // Parametrimääritykset jokaiselle aseelle. Oletusarvot vastaavat täsmälleen nykyistä peliä.
  const pSpeed = (def, min, max, step = 1, label = 'Lentonopeus') =>
    ({ key: 'speed', label, type: 'range', min, max, step, def, unit: ' m/s' });
  const pSize = (def, min, max, step = 0.1, label = 'Paksuus / koko') =>
    ({ key: 'size', label, type: 'range', min, max, step, def, unit: '×' });
  const pRate = (def, min, max, step = 0.1, label = 'Tulinopeus') =>
    ({ key: 'rate', label, type: 'range', min, max, step, def, unit: '×' });
  const pDur = (def, min, max, step = 0.5, label = 'Vaikutusaika') =>
    ({ key: 'duration', label, type: 'range', min, max, step, def, unit: ' s' });
  const pRange = (def, min, max, step = 1, label = 'Kantama') =>
    ({ key: 'range', label, type: 'range', min, max, step, def, unit: ' m' });
  const pPower = (def, min, max, step = 0.1, label = 'Voima') =>
    ({ key: 'power', label, type: 'range', min, max, step, def, unit: '×' });
  const pColor = (def, label = 'Ammuksen väri') =>
    ({ key: 'projColor', label, type: 'color', def });

  const SCHEMAS = {
    watergun: {
      defBody: '#7c7e80',
      params: [
        pSpeed(24, 10, 42, 1, 'Suihkun nopeus'),
        pSize(1.0, 0.5, 2.2, 0.1, 'Suihkun paksuus'),
        { key: 'stream', label: 'Pisaroita / laukaus', type: 'range', min: 1, max: 4, step: 1, def: 2, unit: ' kpl' },
        pColor('#22b8cf', 'Veden väri'),
      ],
    },
    slime: {
      defBody: '#39d353',
      params: [
        { key: 'viscosity', label: 'Liman sitkoisuus', type: 'range', min: 1, max: 10, step: 0.5, def: 4, unit: ' s' },
        pSpeed(15, 8, 30, 1, 'Lentonopeus'),
        pSize(1.0, 0.6, 2.2, 0.1, 'Möhkäleen paksuus'),
        pColor('#39d353', 'Liman väri'),
      ],
    },
    shield: {
      defBody: '#d0d4dc',
      params: [
        { key: 'reach', label: 'Torjunta-alue', type: 'range', min: 1.2, max: 3.5, step: 0.1, def: 2.0, unit: ' m' },
        pPower(1.0, 0.5, 2.2, 0.1, 'Tönäisyvoima'),
        pRate(1.0, 0.5, 2.0, 0.1, 'Käyttönopeus'),
      ],
    },
    bow: {
      defBody: '#8d5a32',
      params: [
        pSpeed(16, 8, 34, 1, 'Nuolen nopeus'),
        { key: 'arc', label: 'Kaaren korkeus', type: 'range', min: 1, max: 9, step: 0.5, def: 4, unit: '' },
        pSize(1.0, 0.6, 2.2, 0.1, 'Nuolen paksuus'),
        pColor('#ffd43b', 'Nuolen väri'),
      ],
    },
    pistol: {
      defBody: '#222222',
      params: [
        pSpeed(28, 14, 52, 1),
        pSize(1.0, 0.6, 2.4, 0.1, 'Ammuksen paksuus'),
        pRate(1.0, 0.5, 2.2, 0.1),
        pColor('#ffd43b'),
      ],
    },
    shotgun: {
      defBody: '#222222',
      params: [
        { key: 'pellets', label: 'Kuulien määrä', type: 'range', min: 3, max: 9, step: 2, def: 5, unit: ' kpl' },
        pSpeed(22, 12, 42, 1),
        pSize(1.0, 0.6, 2.0, 0.1, 'Kuulan paksuus'),
        pColor('#ff922b'),
      ],
    },
    axe: {
      defBody: '#d0d4dc',
      params: [
        { key: 'reach', label: 'Iskun ulottuvuus', type: 'range', min: 1.0, max: 3.2, step: 0.1, def: 1.6, unit: ' m' },
        pPower(1.0, 0.5, 2.2, 0.1, 'Tönäisyvoima'),
        pRate(1.0, 0.5, 2.0, 0.1, 'Iskunopeus'),
      ],
    },
    minigun: {
      defBody: '#222222',
      params: [
        pSpeed(32, 16, 56, 1),
        pRate(1.0, 0.5, 1.8, 0.1),
        pSize(1.0, 0.6, 2.0, 0.1, 'Ammuksen paksuus'),
        pColor('#ffd43b'),
      ],
    },
    rifle: {
      defBody: '#222222',
      params: [
        pSpeed(36, 18, 60, 1),
        pSize(1.0, 0.6, 2.2, 0.1, 'Ammuksen paksuus'),
        pRate(1.0, 0.5, 2.0, 0.1),
        pColor('#ffd43b'),
      ],
    },
    scope: {
      defBody: '#222222',
      params: [
        pSpeed(48, 24, 72, 2),
        pSize(1.0, 0.6, 2.2, 0.1, 'Ammuksen paksuus'),
        pRate(1.0, 0.5, 2.0, 0.1),
        pColor('#ff5a36'),
      ],
    },
    boomerang: {
      defBody: '#e67e22',
      params: [
        pSpeed(12, 6, 26, 1),
        pSize(1.0, 0.6, 2.2, 0.1, 'Bumerangin koko'),
        pColor('#ff6b2b', 'Liekin väri'),
      ],
    },
    star: {
      defBody: '#f1c40f',
      params: [
        pSpeed(20, 10, 40, 1),
        pSize(1.0, 0.6, 2.2, 0.1, 'Tähden koko'),
        pRate(1.0, 0.5, 2.2, 0.1, 'Heittonopeus'),
        pColor('#ff5a36', 'Liekin väri'),
      ],
    },
    lighter: {
      defBody: '#d0d4dc',
      params: [
        pSpeed(9, 5, 20, 1, 'Liekin nopeus'),
        pSize(1.0, 0.6, 2.2, 0.1, 'Liekin paksuus'),
        pColor('#ff5a36', 'Liekin väri'),
      ],
    },
    ball: {
      defBody: '#ff3b30',
      params: [
        pSpeed(11, 5, 26, 1, 'Heittonopeus'),
        { key: 'bounce', label: 'Pomppukorkeus', type: 'range', min: 3, max: 13, step: 0.5, def: 6.4, unit: '' },
        pSize(1.0, 0.6, 2.2, 0.1, 'Pallon koko'),
        pColor('#ff5a36', 'Pallon väri'),
      ],
    },
    katana: {
      defBody: '#e7eef8',
      params: [
        { key: 'reach', label: 'Viillon ulottuvuus', type: 'range', min: 2.0, max: 5.5, step: 0.2, def: 3.4, unit: ' m' },
        pPower(1.0, 0.5, 2.2, 0.1, 'Tönäisyvoima'),
        pRate(1.0, 0.5, 2.0, 0.1, 'Viiltonopeus'),
      ],
    },
    rocket: {
      defBody: '#ff5a36',
      params: [
        pSpeed(26, 12, 48, 1, 'Raketin nopeus'),
        pSize(1.0, 0.6, 2.2, 0.1, 'Raketin paksuus'),
        pColor('#ff5a36', 'Kipinöiden väri'),
      ],
    },
    banana: {
      defBody: '#ffe14a',
      params: [
        pSize(1.0, 0.6, 2.2, 0.1, 'Kuoren koko'),
        pRate(1.0, 0.5, 2.0, 0.1, 'Heittonopeus'),
      ],
    },
    wrench: {
      defBody: '#f4f7fb',
      params: [
        pPower(1.0, 0.5, 2.2, 0.1, 'Korjausvoima'),
        pRate(1.0, 0.5, 2.0, 0.1, 'Heilautusnopeus'),
      ],
    },
    oil: {
      defBody: '#2b2b33',
      params: [
        pSize(1.0, 0.6, 2.2, 0.1, 'Läikän koko'),
        pRate(1.0, 0.5, 2.0, 0.1, 'Käyttönopeus'),
      ],
    },
    can: {
      defBody: '#e03131',
      params: [
        pDur(2.0, 1.0, 5.0, 0.5, 'Typpivauhdin kesto'),
        pPower(1.0, 0.6, 1.8, 0.1, 'Lisävauhti'),
      ],
    },
    spikes: {
      defBody: '#868e96',
      params: [
        pSize(1.0, 0.6, 2.2, 0.1, 'Naulamaton koko'),
        pRate(1.0, 0.5, 2.0, 0.1, 'Heittonopeus'),
      ],
    },
    laser: {
      defBody: '#ff1f2a',
      params: [
        pSize(1.0, 0.5, 2.5, 0.1, 'Säteen paksuus'),
        pRate(1.0, 0.5, 2.2, 0.1, 'Latausnopeus'),
        pColor('#ff5a36', 'Säteen väri'),
      ],
    },
    boost: {
      defBody: '#228be6',
      params: [
        pSize(1.0, 0.6, 2.2, 0.1, 'Lätäkön koko'),
        pRate(1.0, 0.5, 2.0, 0.1, 'Käyttönopeus'),
      ],
    },
    plasma: {
      defBody: '#be4bdb',
      params: [
        pSpeed(18, 8, 36, 1),
        pSize(1.0, 0.6, 2.4, 0.1, 'Kuplan koko'),
        pColor('#be4bdb', 'Plasman väri'),
      ],
    },
    gravity: {
      defBody: '#7950f2',
      params: [
        pRange(10, 5, 22, 1, 'Vetokantama'),
        pPower(1.0, 0.5, 2.5, 0.1, 'Vetovoima'),
        pRate(1.0, 0.5, 2.0, 0.1, 'Käyttönopeus'),
      ],
    },
    freeze: {
      defBody: '#74c0fc',
      params: [
        pSpeed(22, 10, 42, 1),
        pSize(1.0, 0.6, 2.2, 0.1, 'Säteen paksuus'),
        pColor('#74c0fc', 'Jään väri'),
      ],
    },
    tether: {
      defBody: '#f6c445',
      params: [
        pPower(1.0, 0.5, 2.0, 0.1, 'Vetovoima'),
        pRate(1.0, 0.5, 2.0, 0.1, 'Käyttönopeus'),
      ],
    },
    floatgun: {
      defBody: '#74c0fc',
      params: [pDur(10, 3, 18, 1, 'Leijunta-aika'), pRange(12, 6, 35, 1)],
    },
    blind: {
      defBody: '#adb5bd',
      params: [pDur(6, 2, 12, 1, 'Sumun kesto'), pRange(12, 6, 35, 1)],
    },
    shrink: {
      defBody: '#ff8787',
      params: [pDur(8, 3, 16, 1, 'Kutistusaika'), pRange(12, 6, 35, 1)],
    },
    bubble: {
      defBody: '#a5f3fc',
      params: [pDur(4, 2, 12, 1, 'Kuplan kesto'), pRange(12, 6, 35, 1)],
    },
    swapgun: {
      defBody: '#da77f2',
      params: [pRange(12, 6, 40, 1, 'Vaihtokantama'), pRate(1.0, 0.5, 2.0, 0.1, 'Käyttönopeus')],
    },
    slowmo: {
      defBody: '#9775fa',
      params: [pDur(7, 2, 14, 1, 'Hidastusaika'), pRange(12, 6, 35, 1)],
    },
    jelly: {
      defBody: '#69db7c',
      params: [pDur(8, 2, 14, 1, 'Liima-aika'), pRange(12, 6, 35, 1)],
    },
    magnet: {
      defBody: '#ff6b6b',
      params: [pRange(20, 8, 45, 1, 'Vetokantama'), pPower(1.0, 0.5, 2.2, 0.1, 'Vetovoima')],
    },
    tornado: {
      defBody: '#ced4da',
      params: [pDur(3.5, 1.5, 8, 0.5, 'Pyörteen kesto'), pRange(12, 6, 35, 1)],
    },
    reverse: {
      defBody: '#ff922b',
      params: [pDur(8, 2, 14, 1, 'Kääntöaika'), pRange(12, 6, 35, 1)],
    },
    sheepgun: {
      defBody: '#f8f9fa',
      params: [
        pSpeed(10, 5, 24, 1, 'Lampaan nopeus'),
        pSize(1.0, 0.6, 2.2, 0.1, 'Lampaan koko'),
        pColor('#ffffff', 'Villan väri'),
      ],
    },
    mirror: {
      defBody: '#a5f3fc',
      params: [pSize(1.0, 0.7, 2.0, 0.1, 'Peilin koko'), pRate(1.0, 0.5, 2.0, 0.1, 'Käyttönopeus')],
    },
    teleport: {
      defBody: '#7950f2',
      params: [pRate(1.0, 0.5, 2.0, 0.1, 'Latausnopeus'), pColor('#7950f2', 'Hehkun väri')],
    },
    blaster: {
      defBody: '#339af0',
      params: [
        pRange(28, 12, 55, 2, 'Kantama'),
        pSize(1.0, 0.6, 2.2, 0.1, 'Keilan leveys'),
        pColor('#3aa0ff', 'Salaman väri'),
      ],
    },
    railgun: {
      defBody: '#15aabf',
      params: [
        pRange(55, 25, 90, 5, 'Säteen kantama'),
        pSize(1.0, 0.6, 2.4, 0.1, 'Säteen paksuus'),
        pColor('#22b8cf', 'Säteen väri'),
      ],
    },
    hypermag: {
      defBody: '#e64980',
      params: [
        pRange(20, 8, 45, 1, 'Vetokantama'),
        pPower(1.0, 0.5, 2.4, 0.1, 'Vetovoima'),
      ],
    },
  };

  function schemaOf(weaponId) {
    return SCHEMAS[weaponId] || {
      defBody: '#555555',
      params: [pPower(1.0, 0.5, 2.0, 0.1), pRate(1.0, 0.5, 2.0, 0.1)],
    };
  }

  const keyFor = (pIdx) => 'hyyte-wtune-p' + ((Number(pIdx) || 0) + 1);
  const cache = {};

  function loadAll(pIdx) {
    const k = keyFor(pIdx);
    if (cache[k]) return cache[k];
    let d = {};
    try {
      const raw = localStorage.getItem(k);
      if (raw) d = JSON.parse(raw) || {};
    } catch (e) { d = {}; }
    if (!d || typeof d !== 'object') d = {};
    cache[k] = d;
    return d;
  }

  function saveAll(pIdx) {
    const k = keyFor(pIdx);
    try { localStorage.setItem(k, JSON.stringify(cache[k] || {})); } catch (e) {}
  }

  function clampHex(v, fallback) {
    return (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)) ? v.toLowerCase() : fallback;
  }

  function clampParam(p, val) {
    if (p.type === 'color') return clampHex(val, p.def);
    const n = Number(val);
    if (!Number.isFinite(n)) return p.def;
    const clamped = Math.max(p.min, Math.min(p.max, n));
    const prec = String(p.step || 1).includes('.') ? String(p.step).split('.')[1].length : 0;
    const snapped = Math.round((clamped - p.min) / (p.step || 1)) * (p.step || 1) + p.min;
    return Number(Math.max(p.min, Math.min(p.max, snapped)).toFixed(prec));
  }

  function get(pIdx, weaponId) {
    const sc = schemaOf(weaponId);
    const stored = (loadAll(pIdx)[weaponId]) || {};
    const out = {
      bodyColor: clampHex(stored.bodyColor, ''),
      defBody: sc.defBody,
    };
    for (const p of sc.params) {
      out[p.key] = stored[p.key] !== undefined ? clampParam(p, stored[p.key]) : p.def;
    }
    return out;
  }

  function isCustomized(pIdx, weaponId) {
    const sc = schemaOf(weaponId);
    const cur = get(pIdx, weaponId);
    if (cur.bodyColor && cur.bodyColor.toLowerCase() !== sc.defBody.toLowerCase()) return true;
    for (const p of sc.params) {
      if (String(cur[p.key]).toLowerCase() !== String(p.def).toLowerCase()) return true;
    }
    return false;
  }

  function set(pIdx, weaponId, patch) {
    const sc = schemaOf(weaponId);
    const all = loadAll(pIdx);
    const cur = { ...(all[weaponId] || {}) };
    if ('bodyColor' in patch) {
      cur.bodyColor = patch.bodyColor ? clampHex(patch.bodyColor, '') : '';
    }
    for (const p of sc.params) {
      if (p.key in patch) cur[p.key] = clampParam(p, patch[p.key]);
    }
    all[weaponId] = cur;
    saveAll(pIdx);
    return get(pIdx, weaponId);
  }

  function reset(pIdx, weaponId) {
    const all = loadAll(pIdx);
    delete all[weaponId];
    saveAll(pIdx);
    return get(pIdx, weaponId);
  }

  function applyModelColor(group, weaponId, pIdx) {
    if (!group || pIdx == null) return group;
    const cfg = get(pIdx, weaponId);
    if (!cfg.bodyColor) return group;
    const G = H.THREE;
    if (!G) return group;
    const col = new G.Color(cfg.bodyColor);
    let tagged = 0;
    group.traverse((o) => {
      if (o.isMesh && o.userData && o.userData.weaponBody && o.material && o.material.color) {
        o.material = o.material.clone();
        o.material.color.copy(col);
        tagged++;
      }
    });
    if (tagged > 0) return group;
    // Generic weapons built in game.js: tint the primary mesh material(s)
    let first = true;
    group.traverse((o) => {
      if (!o.isMesh || !o.material || !o.material.color) return;
      // Skip tiny emissive sparks or secondary handle details if already colored first
      if (first || group.children.length <= 2) {
        o.material = o.material.clone();
        o.material.color.copy(col);
        if (o.material.emissive && o.material.emissiveIntensity > 0) {
          o.material.emissive.copy(col).multiplyScalar(0.45);
        }
        first = false;
      }
    });
    return group;
  }

  // ---------- Lobby UI: ⚙️-nappi asevalintataulukkoon + muokkausikkuna ----------
  function ensureCss() {
    if (document.getElementById('hyyte-wtune-css')) return;
    const s = document.createElement('style');
    s.id = 'hyyte-wtune-css';
    s.textContent = `
      .lobby .pick[data-kind="weapon"]{position:relative;padding-right:34px}
      .wtune-btn{position:absolute;top:4px;right:4px;width:26px;height:26px;min-width:26px !important;min-height:26px !important;
        padding:0 !important;border-radius:8px;border:2px solid #2b4a60;background:#102430e0;color:#fff6e8;
        font:700 13px/1 system-ui,sans-serif;cursor:pointer;display:flex;align-items:center;justify-content:center;z-index:2}
      .wtune-btn:hover,.wtune-btn:focus-visible{background:#f6c445;color:#102430;border-color:#fff6e8;outline:none}
      .wtune-btn.tuned{background:#20c997;color:#102430;border-color:#fff6e8}
      .wtune-dot{position:absolute;bottom:4px;right:6px;width:10px;height:10px;border-radius:50%;border:1.5px solid #fff6e8;pointer-events:none}
      .wg-icon{position:relative;display:inline-flex;align-items:center;justify-content:center;width:82px;height:42px;flex:0 0 auto;vertical-align:middle}
      .wg-icon img{width:100%;height:100%;object-fit:contain;display:block;pointer-events:none}
      .wg-icon .wg-tint{position:absolute;inset:0;pointer-events:none;mix-blend-mode:color;
        -webkit-mask-image:url(icons/watergun_mask.png);mask-image:url(icons/watergun_mask.png);
        -webkit-mask-size:contain;mask-size:contain;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;
        -webkit-mask-position:center;mask-position:center}
      .wtune-backdrop{position:fixed;inset:0;z-index:9999;background:rgba(10,20,30,.78);
        display:flex;align-items:center;justify-content:center;padding:12px;backdrop-filter:blur(4px)}
      .wtune-modal{width:min(460px,100%);max-height:92vh;overflow-y:auto;background:#132a3a;color:#fff6e8;
        border:3px solid #f6c445;border-radius:20px;padding:16px 18px;box-shadow:0 16px 40px #000a;
        font-family:system-ui,sans-serif}
      .wtune-head{display:flex;align-items:center;gap:12px;margin-bottom:12px;border-bottom:2px solid #24465c;padding-bottom:10px}
      .wtune-head .wtune-prev{width:76px;height:44px;border-radius:12px;background:#0d1e2b;border:2px solid #2b4a60;
        display:flex;align-items:center;justify-content:center;flex:0 0 auto;padding:4px}
      .wtune-head .wtune-prev .wg-icon{width:98px;height:50px}
      .wtune-head .wtune-prev svg{width:38px;height:38px}
      .wtune-head h3{margin:0;font-size:19px;color:#f6c445}
      .wtune-head small{display:block;opacity:.82;font-size:13px}
      .wtune-row{margin:10px 0;padding:8px 10px;border-radius:12px;background:#0f2230;border:1.5px solid #234257}
      .wtune-row.pad-focus{border-color:#f6c445;box-shadow:0 0 0 2px #f6c44580}
      .wtune-row label{display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:14px;margin-bottom:6px}
      .wtune-row label b{color:#f6c445;font-variant-numeric:tabular-nums}
      .wtune-row input[type="range"]{width:100%;accent-color:#f6c445;height:28px;cursor:pointer}
      .wtune-swatches{display:flex;flex-wrap:wrap;gap:6px}
      .wtune-sw{width:28px;height:28px;min-width:28px !important;min-height:28px !important;border-radius:50%;
        border:2px solid #2b4a60;cursor:pointer;padding:0;display:inline-flex;align-items:center;justify-content:center;
        font:800 12px system-ui,sans-serif;color:#fff6e8;background:#1b3a4a}
      .wtune-sw.on{border-color:#fff;box-shadow:0 0 0 2.5px #f6c445;transform:scale(1.1)}
      .wtune-foot{display:flex;gap:10px;justify-content:space-between;margin-top:14px;flex-wrap:wrap}
      .wtune-foot button{min-height:44px;padding:8px 16px;border-radius:14px;border:2px solid #2b4a60;
        font:800 15px system-ui,sans-serif;cursor:pointer}
      .wtune-reset{background:#233e50;color:#fff6e8}
      .wtune-done{background:#f6c445;color:#102430;border-color:#fff6e8 !important;flex:1}
    `;
    document.head.appendChild(s);
  }

  function decorateCard(btn) {
    const who = btn.dataset.who;
    const weaponId = btn.dataset.id;
    if (!who || !weaponId) return;
    const pIdx = Math.max(0, Number(String(who).slice(1)) - 1);
    const cfg = get(pIdx, weaponId);
    const tuned = isCustomized(pIdx, weaponId);

    // Update watergun icon tint if present
    const wgIcon = btn.querySelector('.wg-icon');
    if (wgIcon) {
      let tint = wgIcon.querySelector('.wg-tint');
      if (cfg.bodyColor && cfg.bodyColor.toLowerCase() !== '#7c7e80') {
        if (!tint) { tint = document.createElement('span'); tint.className = 'wg-tint'; wgIcon.appendChild(tint); }
        tint.style.background = cfg.bodyColor;
      } else if (tint) {
        tint.remove();
      }
    } else if (cfg.bodyColor) {
      const svg = btn.querySelector('svg');
      if (svg) {
        const shape = svg.querySelector('rect,circle,ellipse,path,polygon');
        if (shape) {
          if (!shape.dataset.origFill) shape.dataset.origFill = shape.getAttribute('fill') || '';
          if (shape.dataset.origFill && shape.dataset.origFill !== 'none') shape.setAttribute('fill', cfg.bodyColor);
          else shape.setAttribute('stroke', cfg.bodyColor);
        }
      }
    }

    // Color dot indicator
    let dot = btn.querySelector('.wtune-dot');
    if (cfg.bodyColor) {
      if (!dot) { dot = document.createElement('i'); dot.className = 'wtune-dot'; btn.appendChild(dot); }
      dot.style.background = cfg.bodyColor;
    } else if (dot) {
      dot.remove();
    }

    // Gear edit button
    let gear = btn.querySelector('.wtune-btn');
    if (!gear) {
      gear = document.createElement('span');
      gear.className = 'wtune-btn';
      gear.setAttribute('role', 'button');
      gear.setAttribute('tabindex', '0');
      gear.setAttribute('aria-label', 'Muokkaa asetta ' + weaponId);
      gear.dataset.wtuneEdit = weaponId;
      gear.dataset.wtunePlayer = String(pIdx);
      gear.textContent = '⚙';
      const openIt = (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        openModal(pIdx, weaponId, btn);
      };
      gear.addEventListener('click', openIt);
      gear.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') openIt(ev);
      });
      btn.appendChild(gear);
    }
    gear.classList.toggle('tuned', tuned);
    gear.title = tuned ? 'Muokattu – klikkaa säätääksesi' : 'Muokkaa aseen ominaisuuksia';
  }

  function enhanceLobby() {
    const lobby = document.querySelector('.lobby');
    if (!lobby) return;
    ensureCss();
    lobby.querySelectorAll('.pick[data-kind="weapon"]').forEach(decorateCard);
  }

  let modalEl = null, modalState = null, padRaf = 0;

  function closeModal() {
    if (padRaf) { cancelAnimationFrame(padRaf); padRaf = 0; }
    if (modalEl) { modalEl.remove(); modalEl = null; }
    modalState = null;
    window.__wtuneModalOpen = false;
    enhanceLobby();
  }

  function openModal(pIdx, weaponId, sourceBtn) {
    closeModal();
    ensureCss();
    const sc = schemaOf(weaponId);
    const wName = sourceBtn?.querySelector('b')?.textContent || weaponId;
    const wBlurb = sourceBtn?.querySelector('small')?.textContent || '';

    const bd = document.createElement('div');
    bd.className = 'wtune-backdrop';
    bd.id = 'hyyte-wtune-modal';
    bd.dataset.player = String(pIdx);
    bd.dataset.weapon = weaponId;

    const box = document.createElement('div');
    box.className = 'wtune-modal';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Muokkaa asetta: ' + wName);
    bd.appendChild(box);

    const render = () => {
      const cfg = get(pIdx, weaponId);
      const prevHtml = weaponId === 'watergun'
        ? (H.watergun?.iconHtml ? H.watergun.iconHtml(cfg.bodyColor) : '<span class="wg-icon"><img src="icons/watergun.png" alt="Vesipyssy"></span>')
        : (sourceBtn?.querySelector('svg')?.outerHTML || '<span>🔧</span>');

      const bodyHtml = BODY_SWATCHES.map((sw) => {
        const active = (cfg.bodyColor || '').toLowerCase() === sw.id.toLowerCase();
        const bg = sw.id || sc.defBody;
        return `<button type="button" class="wtune-sw${active ? ' on' : ''}" data-body-col="${sw.id}" style="background:${bg}" title="${sw.label}" aria-label="${sw.label}">${sw.id ? '' : '↺'}</button>`;
      }).join('');

      const paramsHtml = sc.params.map((p) => {
        const val = cfg[p.key];
        if (p.type === 'color') {
          const cols = [p.def, ...PROJ_SWATCHES.filter(c => c.toLowerCase() !== p.def.toLowerCase())];
          const sws = cols.map((c) => {
            const on = String(val).toLowerCase() === c.toLowerCase();
            return `<button type="button" class="wtune-sw${on ? ' on' : ''}" data-param-col="${p.key}" data-val="${c}" style="background:${c}" aria-label="${p.label} ${c}"></button>`;
          }).join('');
          return `<div class="wtune-row" data-row-key="${p.key}"><label><span>${p.label}</span><b>${val}</b></label><div class="wtune-swatches">${sws}</div></div>`;
        }
        return `<div class="wtune-row" data-row-key="${p.key}">
          <label><span>${p.label}</span><b data-val-out="${p.key}">${val}${p.unit || ''}</b></label>
          <input type="range" data-param-range="${p.key}" min="${p.min}" max="${p.max}" step="${p.step}" value="${val}" aria-label="${p.label}">
        </div>`;
      }).join('');

      box.innerHTML = `
        <div class="wtune-head">
          <div class="wtune-prev">${prevHtml}</div>
          <div>
            <h3>⚙ ${wName} <small style="display:inline;color:#fff6e8;opacity:.7">· Pelaaja ${pIdx + 1}</small></h3>
            <small>${wBlurb}</small>
          </div>
        </div>
        <div class="wtune-row" data-row-key="bodyColor">
          <label><span>Aseen pääväri</span><b>${cfg.bodyColor || 'Oletus'}</b></label>
          <div class="wtune-swatches">${bodyHtml}</div>
        </div>
        ${paramsHtml}
        <div class="wtune-foot">
          <button type="button" class="wtune-reset" id="wtune-reset">↺ Palauta oletukset</button>
          <button type="button" class="wtune-done" id="wtune-done">✓ Valmis</button>
        </div>
      `;

      // Tint SVG preview if non-watergun
      if (weaponId !== 'watergun' && cfg.bodyColor) {
        const svg = box.querySelector('.wtune-prev svg');
        const sh = svg?.querySelector('rect,circle,ellipse,path,polygon');
        if (sh) {
          if (sh.getAttribute('fill') && sh.getAttribute('fill') !== 'none') sh.setAttribute('fill', cfg.bodyColor);
          else sh.setAttribute('stroke', cfg.bodyColor);
        }
      }

      box.querySelectorAll('[data-body-col]').forEach((b) => {
        b.addEventListener('click', () => { set(pIdx, weaponId, { bodyColor: b.dataset.bodyCol }); render(); enhanceLobby(); });
      });
      box.querySelectorAll('[data-param-col]').forEach((b) => {
        b.addEventListener('click', () => { set(pIdx, weaponId, { [b.dataset.paramCol]: b.dataset.val }); render(); enhanceLobby(); });
      });
      box.querySelectorAll('[data-param-range]').forEach((inp) => {
        const key = inp.dataset.paramRange;
        const pDef = sc.params.find(x => x.key === key);
        inp.addEventListener('input', () => {
          const updated = set(pIdx, weaponId, { [key]: Number(inp.value) });
          const out = box.querySelector(`[data-val-out="${key}"]`);
          if (out) out.textContent = updated[key] + (pDef?.unit || '');
          enhanceLobby();
        });
      });
      box.querySelector('#wtune-reset')?.addEventListener('click', () => { reset(pIdx, weaponId); render(); enhanceLobby(); });
      box.querySelector('#wtune-done')?.addEventListener('click', closeModal);
      highlightPadRow();
    };

    const highlightPadRow = () => {
      if (!modalState) return;
      const rows = [...box.querySelectorAll('.wtune-row, .wtune-foot button')];
      rows.forEach((r, idx) => r.classList.toggle('pad-focus', idx === modalState.row));
    };

    bd.addEventListener('click', (ev) => { if (ev.target === bd) closeModal(); });
    const onKey = (ev) => {
      if (!modalEl) { window.removeEventListener('keydown', onKey); return; }
      if (ev.key === 'Escape') { ev.preventDefault(); closeModal(); }
    };
    window.addEventListener('keydown', onKey);

    modalEl = bd;
    modalState = { pIdx, weaponId, row: 0, lastMove: 0 };
    window.__wtuneModalOpen = true;
    document.body.appendChild(bd);
    render();
    box.querySelector('#wtune-done')?.focus();

    // Gamepad navigation inside modal (D-pad / stick up-down selects row, left-right adjusts slider/swatch, B closes)
    const padStep = () => {
      if (!modalEl || !modalState) return;
      const P = window.HYYTE_PAD;
      if (P && P.state) {
        const st = P.state(pIdx) || P.state(0);
        const now = performance.now();
        if (st && now - modalState.lastMove > 180) {
          const rows = [...box.querySelectorAll('.wtune-row, .wtune-foot button')];
          if (st.drift) { closeModal(); return; }
          if (st.navY > 0.5 || st.camIn) {
            modalState.row = (modalState.row - 1 + rows.length) % rows.length;
            modalState.lastMove = now; highlightPadRow();
          } else if (st.navY < -0.5 || st.camOut) {
            modalState.row = (modalState.row + 1) % rows.length;
            modalState.lastMove = now; highlightPadRow();
          } else if (Math.abs(st.navX) > 0.5) {
            const dir = st.navX < 0 ? 1 : -1; // navX = -lx
            const el = rows[modalState.row];
            const inp = el?.querySelector('input[type="range"]');
            if (inp) {
              const step = Number(inp.step) || 1;
              inp.value = String(Number(inp.value) + dir * step);
              inp.dispatchEvent(new Event('input', { bubbles: true }));
              modalState.lastMove = now;
            } else if (el) {
              const sws = [...el.querySelectorAll('.wtune-sw')];
              if (sws.length) {
                const cur = Math.max(0, sws.findIndex(x => x.classList.contains('on')));
                sws[(cur + dir + sws.length) % sws.length].click();
                modalState.lastMove = now;
              }
            }
          } else if (st.jump) {
            const el = rows[modalState.row];
            if (el && el.tagName === 'BUTTON') { el.click(); modalState.lastMove = now; }
          }
        }
      }
      padRaf = requestAnimationFrame(padStep);
    };
    padRaf = requestAnimationFrame(padStep);
  }

  // Observe lobby DOM changes to attach edit buttons automatically
  const mo = typeof MutationObserver !== 'undefined' ? new MutationObserver(() => enhanceLobby()) : null;
  const startObs = () => {
    const r = document.getElementById('root');
    if (r && mo) mo.observe(r, { childList: true, subtree: true });
    enhanceLobby();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startObs);
  else startObs();

  const api = {
    SCHEMAS, BODY_SWATCHES, PROJ_SWATCHES,
    schemaOf, get, set, reset, isCustomized,
    applyModelColor, enhanceLobby, openModal, closeModal,
  };
  H.weaponTune = api;
  H.define?.('weaponTune', api);
})();
