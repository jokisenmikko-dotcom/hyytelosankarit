// palapeli318.js – 3.18: Palapelikoju kylässä (3 pelityyppiä, 8–256 palaa, pelin valokuvat + 8 kuvitusta,
// lapsiystävälliset asetukset, vaikeustason mukaiset kolikot/pisteet, kosketus + hiiri + näppäimistö + ohjain).
(function () {
  const H = window.HYYTE;
  if (!H) return;

  const STALL = { x: 18, z: 52 };
  const STORAGE_KEY = 'hyyte-palapeli318';
  const PRESETS = [8, 12, 16, 24, 36, 48, 64, 100, 144, 196, 256];

  const MODES = [
    { id: 'jigsaw', name: 'Palapeli', icon: '🧩', desc: 'Aseta palat oikeille paikoilleen laudalle' },
    { id: 'sliding', name: 'Liukupeli', icon: '🔀', desc: 'Liu’uta paloja tyhjään ruutuun kunnes kuva on eheä' },
    { id: 'rotate', name: 'Kääntöpeli', icon: '🔄', desc: 'Käännä sekaisin olevat palat oikein päin' },
  ];

  const PICTURES = [
    { id: 'pads', name: 'Kikkailuradan hyppypatjat', emoji: '🤸', tag: 'Valokuva pelistä', src: 'course/pads.jpg' },
    { id: 'net', name: 'Kikkailuradan verkko', emoji: '🕸️', tag: 'Valokuva pelistä', src: 'course/net.jpg' },
    { id: 'space', name: 'Avaruusmatka & Saturnus', emoji: '🚀', tag: 'Avaruus' },
    { id: 'spacecat', name: 'Avaruuskissa Tähtipartio', emoji: '🐱', tag: 'Kissat' },
    { id: 'racecar', name: 'Kilpa-auto & vauhtirata', emoji: '🏎️', tag: 'Vauhti' },
    { id: 'reef', name: 'Koralliriutta & aarre', emoji: '🐠', tag: 'Meri' },
    { id: 'dragon', name: 'Lohikäärmelinna', emoji: '🐉', tag: 'Seikkailu' },
    { id: 'forest', name: 'Metsän revontulet', emoji: '🦊', tag: 'Luonto' },
    { id: 'dino', name: 'Dinolaakso', emoji: '🦕', tag: 'Dinosaurukset' },
    { id: 'jelly', name: 'Hyytelösankarit kylässä', emoji: '🦸', tag: 'Kylä' },
  ];

  const DIFF_PRESETS = {
    easy:   { label: 'Helppo',   pieces: 8,   ghost: 'on',  rotation: false, edgesFirst: true,  magnet: 'soft',   timer: 'relaxed' },
    normal: { label: 'Normaali', pieces: 24,  ghost: 'dim', rotation: false, edgesFirst: true,  magnet: 'normal', timer: 'relaxed' },
    hard:   { label: 'Vaikea',   pieces: 64,  ghost: 'off', rotation: false, edgesFirst: true,  magnet: 'normal', timer: 'timed' },
    master: { label: 'Mestari',  pieces: 144, ghost: 'off', rotation: true,  edgesFirst: false, magnet: 'tight',  timer: 'timed' },
  };

  // ---------- tallennus ----------
  function loadStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (d && typeof d === 'object') {
          return {
            solved: d.solved | 0,
            totalPoints: d.totalPoints | 0,
            totalCoins: d.totalCoins | 0,
            bestTimes: d.bestTimes && typeof d.bestTimes === 'object' ? d.bestTimes : {},
            prefs: d.prefs && typeof d.prefs === 'object' ? d.prefs : {},
          };
        }
      }
    } catch (e) {}
    return { solved: 0, totalPoints: 0, totalCoins: 0, bestTimes: {}, prefs: {} };
  }
  function saveStore(s) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch (e) {}
  }

  // ---------- ruudukkomatematiikka (8..256) ----------
  function gridFor(target, mode) {
    const n = Math.max(8, Math.min(256, Math.round(Number(target) || 16)));
    if (mode === 'sliding') {
      // Liukupelissä 1 ruutu on tyhjä -> paloja on cols*rows - 1 (min 3x3 = 8 palaa, max 16x16 = 255 palaa)
      const wantCells = Math.max(9, Math.min(256, n + 1));
      let best = { cols: 3, rows: 3, diff: 999, ratioErr: 999 };
      for (let cols = 3; cols <= 16; cols++) {
        for (let rows = 3; rows <= 16; rows++) {
          const cells = cols * rows;
          if (cells < 9 || cells > 256) continue;
          const diff = Math.abs((cells - 1) - n);
          const ratio = cols / rows;
          const ratioErr = Math.abs(ratio - 1.15);
          if (diff < best.diff || (diff === best.diff && ratioErr < best.ratioErr)) {
            best = { cols, rows, diff, ratioErr };
          }
        }
      }
      return { cols: best.cols, rows: best.rows, pieces: best.cols * best.rows - 1, cells: best.cols * best.rows };
    }
    // Palapeli & Kääntöpeli: 8..256 palaa
    const sq = Math.round(Math.sqrt(n));
    if (sq * sq === n && sq >= 3 && sq <= 16) {
      return { cols: sq, rows: sq, pieces: n, cells: n };
    }
    let best = { cols: 4, rows: 2, diff: 999, ratioErr: 999 };
    for (let cols = 2; cols <= 16; cols++) {
      for (let rows = 2; rows <= 16; rows++) {
        const cells = cols * rows;
        if (cells < 8 || cells > 256) continue;
        const diff = Math.abs(cells - n);
        const ratio = cols / rows;
        const ratioErr = Math.abs(ratio - 4 / 3);
        if (cols < rows) continue; // maisemakuva 4:3
        if (diff < best.diff || (diff === best.diff && ratioErr < best.ratioErr)) {
          best = { cols, rows, diff, ratioErr };
        }
      }
    }
    return { cols: best.cols, rows: best.rows, pieces: best.cols * best.rows, cells: best.cols * best.rows };
  }

  function calcReward(cfg, hintsUsed = 0, elapsedSec = 0) {
    const g = gridFor(cfg.pieces, cfg.mode);
    const base = 15 + g.pieces * 2.2;
    const modeMul = cfg.mode === 'sliding' ? 1.25 : cfg.mode === 'rotate' ? 0.85 : 1.0;
    const ghostMul = cfg.ghost === 'off' ? 1.25 : cfg.ghost === 'dim' ? 1.1 : 1.0;
    const rotMul = cfg.mode === 'jigsaw' && cfg.rotation ? 1.25 : 1.0;
    const magMul = cfg.mode === 'jigsaw' && cfg.magnet === 'tight' ? 1.1 : 1.0;
    const speedBonus = (cfg.timer === 'timed' && elapsedSec > 0 && elapsedSec < g.pieces * 4.5) ? 1.15 : 1.0;
    const hintPenalty = Math.max(0.6, 1 - (hintsUsed || 0) * 0.08);
    const points = Math.max(15, Math.round(base * modeMul * ghostMul * rotMul * magMul * speedBonus * hintPenalty));
    const coins = Math.max(5, Math.round(points * 0.4));
    return { points, coins, pieces: g.pieces, cols: g.cols, rows: g.rows };
  }

  // ---------- liukupelin ratkeavuustarkistus ----------
  function isSolvableSliding(tiles, cols, rows) {
    const arr = tiles.filter((v) => v >= 0);
    let inv = 0;
    for (let i = 0; i < arr.length; i++) {
      for (let j = i + 1; j < arr.length; j++) if (arr[i] > arr[j]) inv++;
    }
    if (cols % 2 === 1) return inv % 2 === 0;
    const emptyIdx = tiles.indexOf(-1);
    const emptyRowFromBottom = rows - Math.floor(emptyIdx / cols);
    return (emptyRowFromBottom % 2 === 1) ? (inv % 2 === 0) : (inv % 2 === 1);
  }

  function shuffleSliding(cols, rows) {
    const n = cols * rows;
    const tiles = Array.from({ length: n }, (_, k) => (k === n - 1 ? -1 : k));
    let empty = n - 1;
    let prev = -1;
    const steps = Math.min(1200, Math.max(48, n * 12));
    for (let s = 0; s < steps; s++) {
      const er = Math.floor(empty / cols), ec = empty % cols;
      const nb = [];
      if (er > 0) nb.push(empty - cols);
      if (er < rows - 1) nb.push(empty + cols);
      if (ec > 0) nb.push(empty - 1);
      if (ec < cols - 1) nb.push(empty + 1);
      const cand = nb.filter((x) => x !== prev);
      const pick = cand[Math.floor(Math.random() * cand.length)] ?? nb[0];
      tiles[empty] = tiles[pick];
      tiles[pick] = -1;
      prev = empty;
      empty = pick;
    }
    // Varmistetaan ettei lauta ole valmiiksi ratkaistu
    let solved = true;
    for (let k = 0; k < n - 1; k++) if (tiles[k] !== k) { solved = false; break; }
    if (solved) {
      const pick = empty > 0 ? empty - 1 : 1;
      tiles[empty] = tiles[pick];
      tiles[pick] = -1;
    }
    return tiles;
  }

  // ---------- kuvien generointi ja lataus (800x600) ----------
  const picCache = new Map();

  function drawStar(ctx, x, y, r, pts = 5) {
    ctx.beginPath();
    for (let i = 0; i < pts * 2; i++) {
      const a = (i * Math.PI) / pts - Math.PI / 2;
      const rad = i % 2 === 0 ? r : r * 0.45;
      if (i === 0) ctx.moveTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
      else ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
  }

  function renderProcedural(id) {
    const cv = document.createElement('canvas');
    cv.width = 800; cv.height = 600;
    const c = cv.getContext('2d');
    const W = 800, Hh = 600;

    if (id === 'space') {
      const bg = c.createLinearGradient(0, 0, W, Hh);
      bg.addColorStop(0, '#0b1026'); bg.addColorStop(0.5, '#1b1d4d'); bg.addColorStop(1, '#301b52');
      c.fillStyle = bg; c.fillRect(0, 0, W, Hh);
      // Sumupilvet
      for (const [x, y, r, col] of [[180, 140, 170, 'rgba(99,102,241,0.28)'], [620, 440, 200, 'rgba(236,72,153,0.24)'], [420, 260, 190, 'rgba(34,211,238,0.18)']]) {
        const g = c.createRadialGradient(x, y, 10, x, y, r);
        g.addColorStop(0, col); g.addColorStop(1, 'transparent');
        c.fillStyle = g; c.fillRect(0, 0, W, Hh);
      }
      // Tähdet
      for (let i = 0; i < 85; i++) {
        c.fillStyle = i % 5 === 0 ? '#ffe066' : i % 3 === 0 ? '#a5f3fc' : '#ffffff';
        const sx = (i * 97 + 43) % W, sy = (i * 61 + 29) % Hh;
        if (i % 9 === 0) drawStar(c, sx, sy, 7);
        else { c.beginPath(); c.arc(sx, sy, (i % 3) + 1.5, 0, Math.PI * 2); c.fill(); }
      }
      // Saturnus ja renkaat
      c.save(); c.translate(560, 210); c.rotate(-0.28);
      c.strokeStyle = '#ffd166'; c.lineWidth = 22;
      c.beginPath(); c.ellipse(0, 0, 175, 44, 0, Math.PI, Math.PI * 2); c.stroke();
      const sg = c.createRadialGradient(-25, -25, 15, 0, 0, 95);
      sg.addColorStop(0, '#ffe8a3'); sg.addColorStop(0.55, '#f4a261'); sg.addColorStop(1, '#b5651d');
      c.fillStyle = sg; c.beginPath(); c.arc(0, 0, 92, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#f9c74f'; c.lineWidth = 18;
      c.beginPath(); c.ellipse(0, 0, 175, 44, 0, 0, Math.PI); c.stroke();
      c.strokeStyle = '#fff3b0'; c.lineWidth = 6;
      c.beginPath(); c.ellipse(0, 0, 150, 34, 0, 0, Math.PI); c.stroke();
      c.restore();
      // Kuu vasemmalla ylhäällä
      c.fillStyle = '#fef08a'; c.beginPath(); c.arc(125, 120, 56, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#eab308';
      for (const [cx, cy, cr] of [[108, 106, 11], [142, 134, 15], [134, 96, 8]]) {
        c.beginPath(); c.arc(cx, cy, cr, 0, Math.PI * 2); c.fill();
      }
      // Sini-vihreä planeetta alhaalla vasemmalla
      c.fillStyle = '#38bdf8'; c.beginPath(); c.arc(150, 470, 74, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#4ade80';
      c.beginPath(); c.arc(125, 455, 28, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(178, 492, 24, 0, Math.PI * 2); c.fill();
      // Raketti keskellä
      c.save(); c.translate(310, 330); c.rotate(0.45);
      // Liekki
      c.fillStyle = '#ff6b00'; c.beginPath(); c.moveTo(-26, 80); c.lineTo(0, 165); c.lineTo(26, 80); c.fill();
      c.fillStyle = '#ffe066'; c.beginPath(); c.moveTo(-14, 80); c.lineTo(0, 135); c.lineTo(14, 80); c.fill();
      // Siivet
      c.fillStyle = '#ef4444';
      c.beginPath(); c.moveTo(-36, 30); c.lineTo(-72, 92); c.lineTo(-26, 78); c.fill();
      c.beginPath(); c.moveTo(36, 30); c.lineTo(72, 92); c.lineTo(26, 78); c.fill();
      // Runko
      c.fillStyle = '#f8fafc'; c.beginPath(); c.ellipse(0, 0, 42, 92, 0, 0, Math.PI * 2); c.fill();
      // Kärki
      c.fillStyle = '#ef4444'; c.beginPath(); c.moveTo(-34, -46); c.quadraticCurveTo(0, -118, 34, -46); c.closePath(); c.fill();
      // Ikkuna
      c.fillStyle = '#0ea5e9'; c.beginPath(); c.arc(0, -8, 22, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#94a3b8'; c.lineWidth = 6; c.stroke();
      c.fillStyle = '#bae6fd'; c.beginPath(); c.arc(-7, -14, 7, 0, Math.PI * 2); c.fill();
      c.restore();
      // Pieni UFO
      c.save(); c.translate(650, 480);
      c.fillStyle = '#a7f3d0'; c.beginPath(); c.arc(0, -12, 30, Math.PI, 0); c.fill();
      c.fillStyle = '#94a3b8'; c.beginPath(); c.ellipse(0, 0, 62, 18, 0, 0, Math.PI * 2); c.fill();
      for (let k = -2; k <= 2; k++) { c.fillStyle = k % 2 ? '#fde047' : '#f472b6'; c.beginPath(); c.arc(k * 20, 2, 6, 0, Math.PI * 2); c.fill(); }
      c.restore();
    } else if (id === 'spacecat') {
      // Avaruuskissa Tähtipartio!
      const bg = c.createLinearGradient(0, 0, 0, Hh);
      bg.addColorStop(0, '#101538'); bg.addColorStop(0.55, '#2a1d5e'); bg.addColorStop(1, '#4c1d95');
      c.fillStyle = bg; c.fillRect(0, 0, W, Hh);
      // Tähdet + tähdenlennot
      for (let i = 0; i < 70; i++) {
        c.fillStyle = i % 4 === 0 ? '#fde047' : '#ffffff';
        drawStar(c, (i * 113 + 31) % W, (i * 71 + 19) % Hh, (i % 4 === 0) ? 7 : 3.5);
      }
      c.strokeStyle = 'rgba(254,240,138,0.8)'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(90, 90); c.lineTo(220, 145); c.stroke();
      c.beginPath(); c.moveTo(610, 80); c.lineTo(730, 125); c.stroke();
      // Lankakeräplaneetta oikealla
      c.fillStyle = '#f472b6'; c.beginPath(); c.arc(650, 200, 76, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#fbcfe8'; c.lineWidth = 5;
      for (let a = -0.8; a <= 0.8; a += 0.35) { c.beginPath(); c.ellipse(650, 200, 72, 26, a, 0, Math.PI * 2); c.stroke(); }
      // Kalatähtikuvio vasemmalla
      c.strokeStyle = '#7dd3fc'; c.lineWidth = 3;
      const fishPts = [[95, 290], [150, 255], [205, 290], [150, 325], [95, 290], [65, 260], [65, 320], [95, 290]];
      c.beginPath(); fishPts.forEach(([x, y], idx) => idx === 0 ? c.moveTo(x, y) : c.lineTo(x, y)); c.stroke();
      fishPts.forEach(([x, y]) => { c.fillStyle = '#e0f2fe'; c.beginPath(); c.arc(x, y, 5, 0, Math.PI * 2); c.fill(); });
      // Avaruuskissa keskellä!
      // Avaruuspuku
      c.fillStyle = '#f8fafc'; c.beginPath(); c.ellipse(400, 465, 118, 125, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#38bdf8'; c.fillRect(345, 420, 110, 52);
      c.fillStyle = '#fbbf24'; c.beginPath(); c.arc(375, 446, 11, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#f43f5e'; c.beginPath(); c.arc(410, 446, 11, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#4ade80'; c.beginPath(); c.arc(440, 446, 8, 0, Math.PI * 2); c.fill();
      // Punainen viitta
      c.fillStyle = '#ef4444';
      c.beginPath(); c.moveTo(295, 390); c.quadraticCurveTo(210, 480, 240, 580); c.lineTo(320, 540); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(505, 390); c.quadraticCurveTo(590, 480, 560, 580); c.lineTo(480, 540); c.closePath(); c.fill();
      // Kissan pää
      c.fillStyle = '#fb923c';
      c.beginPath(); c.moveTo(318, 225); c.lineTo(342, 140); c.lineTo(385, 200); c.fill();
      c.beginPath(); c.moveTo(482, 225); c.lineTo(458, 140); c.lineTo(415, 200); c.fill();
      c.fillStyle = '#fda4af';
      c.beginPath(); c.moveTo(330, 215); c.lineTo(346, 160); c.lineTo(374, 200); c.fill();
      c.beginPath(); c.moveTo(470, 215); c.lineTo(454, 160); c.lineTo(426, 200); c.fill();
      c.fillStyle = '#fb923c'; c.beginPath(); c.arc(400, 265, 92, 0, Math.PI * 2); c.fill();
      // Raidat otsassa
      c.fillStyle = '#c2410c';
      c.fillRect(388, 178, 8, 28); c.fillRect(404, 178, 8, 28); c.fillRect(372, 186, 8, 22); c.fillRect(420, 186, 8, 22);
      // Silmät
      c.fillStyle = '#1e293b';
      c.beginPath(); c.arc(365, 258, 17, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(435, 258, 17, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath(); c.arc(359, 252, 6, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(429, 252, 6, 0, Math.PI * 2); c.fill();
      // Nenä, suu & viikset
      c.fillStyle = '#fb7185'; c.beginPath(); c.moveTo(390, 282); c.lineTo(410, 282); c.lineTo(400, 294); c.closePath(); c.fill();
      c.strokeStyle = '#7c2d12'; c.lineWidth = 4;
      c.beginPath(); c.arc(389, 298, 11, 0, Math.PI); c.stroke();
      c.beginPath(); c.arc(411, 298, 11, 0, Math.PI); c.stroke();
      for (const dy of [-8, 2, 12]) {
        c.beginPath(); c.moveTo(320, 282 + dy); c.lineTo(364, 286 + dy * 0.4); c.stroke();
        c.beginPath(); c.moveTo(480, 282 + dy); c.lineTo(436, 286 + dy * 0.4); c.stroke();
      }
      // Kuplakypärä
      c.strokeStyle = '#bae6fd'; c.lineWidth = 9;
      c.fillStyle = 'rgba(186,230,253,0.16)';
      c.beginPath(); c.arc(400, 255, 132, 0, Math.PI * 2); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.65)'; c.lineWidth = 7;
      c.beginPath(); c.arc(400, 255, 114, -2.5, -1.7); c.stroke();
    } else if (id === 'racecar') {
      const sky = c.createLinearGradient(0, 0, 0, 310);
      sky.addColorStop(0, '#1d4ed8'); sky.addColorStop(0.55, '#f97316'); sky.addColorStop(1, '#fde047');
      c.fillStyle = sky; c.fillRect(0, 0, W, 310);
      c.fillStyle = '#fffbeb'; c.beginPath(); c.arc(640, 125, 58, 0, Math.PI * 2); c.fill();
      // Kukkulat & katsomo
      c.fillStyle = '#15803d'; c.beginPath(); c.moveTo(0, 310); c.quadraticCurveTo(220, 190, 440, 310); c.fill();
      c.fillStyle = '#16a34a'; c.beginPath(); c.moveTo(320, 310); c.quadraticCurveTo(590, 175, 800, 310); c.fill();
      // Kuumailmapallot
      for (const [bx, by, bc] of [[150, 110, '#ef4444'], [265, 145, '#a855f7'], [480, 95, '#06b6d4']]) {
        c.fillStyle = bc; c.beginPath(); c.arc(bx, by, 26, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#78350f'; c.fillRect(bx - 7, by + 30, 14, 10);
      }
      // Nurmikko ja asfalttirata
      c.fillStyle = '#22c55e'; c.fillRect(0, 310, W, 290);
      c.fillStyle = '#334155';
      c.beginPath(); c.moveTo(0, 560); c.quadraticCurveTo(380, 340, 800, 385); c.lineTo(800, 575); c.quadraticCurveTo(420, 540, 0, 600); c.closePath(); c.fill();
      // Kanttarit (puna-valkoinen)
      for (let i = 0; i < 16; i++) {
        c.fillStyle = i % 2 ? '#ef4444' : '#ffffff';
        c.fillRect(i * 52, 375 + Math.sin(i * 0.4) * 14, 52, 12);
      }
      // Ruutulippuviiva
      for (let r = 0; r < 6; r++) for (let k = 0; k < 2; k++) {
        c.fillStyle = (r + k) % 2 ? '#0f172a' : '#ffffff';
        c.fillRect(640 + k * 18, 405 + r * 24, 18, 24);
      }
      // Vauhtiviivat
      c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 5;
      for (const y of [430, 465, 500]) { c.beginPath(); c.moveTo(35, y); c.lineTo(145, y); c.stroke(); }
      // Punainen kilpa-auto
      c.save(); c.translate(370, 470);
      c.fillStyle = 'rgba(15,23,42,0.35)'; c.beginPath(); c.ellipse(0, 54, 195, 22, 0, 0, Math.PI * 2); c.fill();
      // Takasiipi
      c.fillStyle = '#facc15'; c.fillRect(-195, -52, 54, 16); c.fillRect(-175, -38, 16, 46);
      // Kori
      c.fillStyle = '#dc2626';
      c.beginPath(); c.moveTo(-180, 26); c.lineTo(-155, -24); c.lineTo(-55, -34); c.lineTo(25, -72); c.lineTo(110, -28); c.lineTo(195, 6); c.lineTo(195, 36); c.lineTo(-180, 36); c.closePath(); c.fill();
      // Keltainen raita + numero 1
      c.fillStyle = '#facc15'; c.fillRect(-165, 2, 345, 14);
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(-20, -4, 24, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#0f172a'; c.font = 'bold 30px system-ui'; c.textAlign = 'center'; c.fillText('1', -20, 7);
      // Ohjaamo
      c.fillStyle = '#38bdf8'; c.beginPath(); c.moveTo(-30, -32); c.lineTo(24, -62); c.lineTo(88, -32); c.closePath(); c.fill();
      // Pyörät
      for (const wx of [-110, 115]) {
        c.fillStyle = '#0f172a'; c.beginPath(); c.arc(wx, 34, 38, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#cbd5e1'; c.beginPath(); c.arc(wx, 34, 18, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#ef4444'; c.beginPath(); c.arc(wx, 34, 7, 0, Math.PI * 2); c.fill();
      }
      c.restore();
    } else if (id === 'reef') {
      const sea = c.createLinearGradient(0, 0, 0, Hh);
      sea.addColorStop(0, '#06b6d4'); sea.addColorStop(0.5, '#0284c7'); sea.addColorStop(1, '#1e3a8a');
      c.fillStyle = sea; c.fillRect(0, 0, W, Hh);
      // Valonsäteet
      c.fillStyle = 'rgba(255,255,255,0.12)';
      for (let i = 0; i < 4; i++) {
        c.beginPath(); c.moveTo(100 + i * 190, 0); c.lineTo(210 + i * 190, 0); c.lineTo(120 + i * 190, 480); c.lineTo(20 + i * 190, 480); c.fill();
      }
      // Hiekkapohja
      c.fillStyle = '#fde68a'; c.beginPath(); c.moveTo(0, 470); c.quadraticCurveTo(400, 430, 800, 485); c.lineTo(800, 600); c.lineTo(0, 600); c.fill();
      // Korallit ja merilevä
      for (const [x, h, col] of [[65, 190, '#10b981'], [110, 150, '#34d399'], [690, 210, '#10b981'], [740, 160, '#059669']]) {
        c.strokeStyle = col; c.lineWidth = 18; c.lineCap = 'round';
        c.beginPath(); c.moveTo(x, 540); c.quadraticCurveTo(x - 28, 540 - h / 2, x + 16, 540 - h); c.stroke();
      }
      for (const [x, y, col] of [[180, 500, '#f43f5e'], [235, 515, '#fb923c'], [600, 505, '#e879f9']]) {
        c.fillStyle = col;
        for (let k = -2; k <= 2; k++) { c.beginPath(); c.arc(x + k * 20, y - Math.abs(k) * 14, 24, 0, Math.PI * 2); c.fill(); }
      }
      // Aarrearkku pohjalla
      c.fillStyle = '#92400e'; c.fillRect(320, 455, 160, 88);
      c.fillStyle = '#78350f'; c.beginPath(); c.moveTo(315, 455); c.lineTo(340, 405); c.lineTo(490, 415); c.lineTo(480, 455); c.closePath(); c.fill();
      c.fillStyle = '#facc15';
      for (let k = 0; k < 12; k++) { c.beginPath(); c.arc(342 + k * 11, 452 - (k % 3) * 8, 12, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = '#fbbf24'; c.fillRect(390, 478, 22, 26);
      // Mustekala
      c.fillStyle = '#a855f7'; c.beginPath(); c.arc(590, 220, 62, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#a855f7'; c.lineWidth = 16;
      for (let t = -3; t <= 3; t++) { c.beginPath(); c.moveTo(590 + t * 14, 265); c.quadraticCurveTo(590 + t * 28, 325, 590 + t * 20, 365); c.stroke(); }
      c.fillStyle = '#fff'; c.beginPath(); c.arc(568, 212, 13, 0, Math.PI * 2); c.arc(612, 212, 13, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#0f172a'; c.beginPath(); c.arc(568, 212, 6, 0, Math.PI * 2); c.arc(612, 212, 6, 0, Math.PI * 2); c.fill();
      // Kalat
      for (const [fx, fy, fc, sc] of [[195, 190, '#fb923c', 1.2], [350, 145, '#facc15', 0.95], [270, 315, '#f472b6', 1.05]]) {
        c.save(); c.translate(fx, fy); c.scale(sc, sc);
        c.fillStyle = fc; c.beginPath(); c.ellipse(0, 0, 48, 28, 0, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.moveTo(-42, 0); c.lineTo(-76, -26); c.lineTo(-76, 26); c.closePath(); c.fill();
        c.fillStyle = '#ffffff'; c.fillRect(-8, -26, 12, 52);
        c.fillStyle = '#0f172a'; c.beginPath(); c.arc(24, -6, 6, 0, Math.PI * 2); c.fill();
        c.restore();
      }
      // Kuplat
      c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 3;
      for (let i = 0; i < 18; i++) { c.beginPath(); c.arc((i * 89 + 55) % W, (i * 53 + 40) % 440, 5 + (i % 4) * 4, 0, Math.PI * 2); c.stroke(); }
    } else if (id === 'dragon') {
      const sky = c.createLinearGradient(0, 0, 0, Hh);
      sky.addColorStop(0, '#38bdf8'); sky.addColorStop(0.6, '#bae6fd'); sky.addColorStop(1, '#dcfce7');
      c.fillStyle = sky; c.fillRect(0, 0, W, Hh);
      // Sateenkaari
      const rCols = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#a855f7'];
      rCols.forEach((col, idx) => {
        c.strokeStyle = col; c.lineWidth = 14;
        c.beginPath(); c.arc(410, 470, 340 - idx * 14, Math.PI, 0); c.stroke();
      });
      // Aurinko & pilvet
      c.fillStyle = '#fde047'; c.beginPath(); c.arc(110, 105, 52, 0, Math.PI * 2); c.fill();
      for (const [cx, cy] of [[250, 95], [640, 115]]) {
        c.fillStyle = '#ffffff';
        c.beginPath(); c.arc(cx, cy, 32, 0, Math.PI * 2); c.arc(cx + 32, cy - 8, 38, 0, Math.PI * 2); c.arc(cx + 68, cy, 30, 0, Math.PI * 2); c.fill();
      }
      // Vihreät kukkulat
      c.fillStyle = '#4ade80'; c.beginPath(); c.arc(200, 620, 290, Math.PI, 0); c.fill();
      c.fillStyle = '#22c55e'; c.beginPath(); c.arc(620, 640, 310, Math.PI, 0); c.fill();
      // Linna
      c.fillStyle = '#cbd5e1'; c.fillRect(290, 270, 220, 210);
      c.fillStyle = '#94a3b8'; c.fillRect(255, 220, 64, 260); c.fillRect(480, 220, 64, 260); c.fillRect(365, 185, 70, 295);
      // Tornien katot
      c.fillStyle = '#2563eb';
      for (const [tx, ty, tw] of [[250, 220, 74], [475, 220, 74], [358, 185, 84]]) {
        c.beginPath(); c.moveTo(tx, ty); c.lineTo(tx + tw / 2, ty - 75); c.lineTo(tx + tw, ty); c.closePath(); c.fill();
      }
      // Portti ja ikkunat
      c.fillStyle = '#78350f'; c.beginPath(); c.arc(400, 480, 44, Math.PI, 0); c.fill();
      c.fillStyle = '#fef08a';
      for (const [wx, wy] of [[280, 275], [505, 275], [393, 240], [345, 340], [442, 340]]) { c.fillRect(wx, wy, 16, 28); }
      // Ystävällinen vihreä lohikäärme taivaalla
      c.save(); c.translate(615, 225);
      c.fillStyle = '#10b981';
      c.beginPath(); c.ellipse(0, 0, 68, 34, -0.2, 0, Math.PI * 2); c.fill();
      // Siivet
      c.fillStyle = '#059669';
      c.beginPath(); c.moveTo(-10, -20); c.lineTo(-65, -95); c.lineTo(25, -45); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(15, -18); c.lineTo(65, -88); c.lineTo(48, -12); c.closePath(); c.fill();
      // Pää ja tulilieska
      c.fillStyle = '#10b981'; c.beginPath(); c.arc(-78, -22, 28, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fde047'; c.beginPath(); c.arc(-86, -28, 6, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#f97316'; c.beginPath(); c.moveTo(-105, -20); c.lineTo(-162, -38); c.lineTo(-148, -8); c.closePath(); c.fill();
      c.restore();
    } else if (id === 'forest') {
      const sky = c.createLinearGradient(0, 0, 0, 390);
      sky.addColorStop(0, '#020617'); sky.addColorStop(0.5, '#0f172a'); sky.addColorStop(1, '#1e293b');
      c.fillStyle = sky; c.fillRect(0, 0, W, Hh);
      // Revontulet
      for (const [y0, col] of [[110, 'rgba(52,211,153,0.45)'], [155, 'rgba(167,139,250,0.42)'], [195, 'rgba(34,211,238,0.35)']]) {
        c.strokeStyle = col; c.lineWidth = 42;
        c.beginPath(); c.moveTo(0, y0); c.bezierCurveTo(220, y0 - 70, 520, y0 + 80, 800, y0 - 30); c.stroke();
      }
      for (let i = 0; i < 60; i++) {
        c.fillStyle = '#fff'; c.beginPath(); c.arc((i * 83 + 17) % W, (i * 47 + 11) % 310, (i % 2) + 1.5, 0, Math.PI * 2); c.fill();
      }
      // Luminen maa
      c.fillStyle = '#e2e8f0'; c.beginPath(); c.moveTo(0, 390); c.quadraticCurveTo(400, 355, 800, 405); c.lineTo(800, 600); c.lineTo(0, 600); c.fill();
      // Kuuset
      for (const [tx, ty, sc] of [[85, 420, 1.15], [165, 400, 0.9], [655, 415, 1.2], [735, 430, 1.0], [560, 395, 0.8]]) {
        c.fillStyle = '#78350f'; c.fillRect(tx - 10 * sc, ty, 20 * sc, 45 * sc);
        c.fillStyle = '#065f46';
        for (let k = 0; k < 3; k++) {
          c.beginPath(); c.moveTo(tx - (54 - k * 12) * sc, ty - k * 38 * sc); c.lineTo(tx, ty - (72 + k * 38) * sc); c.lineTo(tx + (54 - k * 12) * sc, ty - k * 38 * sc); c.closePath(); c.fill();
        }
      }
      // Hirsimökki lämpimillä ikkunoilla
      c.fillStyle = '#92400e'; c.fillRect(300, 315, 185, 120);
      c.fillStyle = '#dc2626'; c.beginPath(); c.moveTo(280, 320); c.lineTo(392, 240); c.lineTo(505, 320); c.closePath(); c.fill();
      c.fillStyle = '#fde047'; c.fillRect(326, 348, 42, 42); c.fillRect(422, 348, 42, 42);
      c.fillStyle = '#78350f'; c.fillRect(378, 368, 32, 67);
      // Kettu etualalla
      c.fillStyle = '#ea580c'; c.beginPath(); c.ellipse(230, 515, 52, 28, 0, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(276, 488, 24, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(172, 505, 36, 15, -0.35, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(146, 496, 12, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#0f172a'; c.beginPath(); c.arc(286, 484, 4, 0, Math.PI * 2); c.fill();
      // Pöllö oikealla oksalla
      c.fillStyle = '#a16207'; c.beginPath(); c.ellipse(655, 290, 26, 34, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fef08a'; c.beginPath(); c.arc(646, 278, 9, 0, Math.PI * 2); c.arc(664, 278, 9, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#0f172a'; c.beginPath(); c.arc(646, 278, 4, 0, Math.PI * 2); c.arc(664, 278, 4, 0, Math.PI * 2); c.fill();
    } else if (id === 'dino') {
      const sky = c.createLinearGradient(0, 0, 0, 380);
      sky.addColorStop(0, '#7c3aed'); sky.addColorStop(0.45, '#f97316'); sky.addColorStop(1, '#fde047');
      c.fillStyle = sky; c.fillRect(0, 0, W, 380);
      c.fillStyle = '#fff7ed'; c.beginPath(); c.arc(200, 150, 62, 0, Math.PI * 2); c.fill();
      // Tulivuori
      c.fillStyle = '#57534e'; c.beginPath(); c.moveTo(430, 390); c.lineTo(560, 145); c.lineTo(635, 145); c.lineTo(775, 390); c.closePath(); c.fill();
      c.fillStyle = '#ef4444'; c.beginPath(); c.moveTo(565, 145); c.lineTo(598, 220); c.lineTo(625, 145); c.closePath(); c.fill();
      for (const [x, y, r, col] of [[595, 115, 32, '#f97316'], [570, 75, 28, '#94a3b8'], [625, 65, 34, '#cbd5e1']]) {
        c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
      }
      // Laakso ja joki
      c.fillStyle = '#65a30d'; c.fillRect(0, 375, W, 225);
      c.fillStyle = '#0ea5e9'; c.beginPath(); c.moveTo(360, 375); c.quadraticCurveTo(470, 480, 340, 600); c.lineTo(490, 600); c.quadraticCurveTo(560, 480, 425, 375); c.closePath(); c.fill();
      // Palmut
      for (const [px, py] of [[105, 470], [715, 495]]) {
        c.strokeStyle = '#92400e'; c.lineWidth = 22;
        c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + 20, py - 90, px - 5, py - 180); c.stroke();
        c.fillStyle = '#16a34a';
        for (let a = 0; a < 6; a++) {
          const ang = (a / 6) * Math.PI * 2;
          c.beginPath(); c.ellipse(px - 5 + Math.cos(ang) * 42, py - 180 + Math.sin(ang) * 26, 48, 14, ang, 0, Math.PI * 2); c.fill();
        }
      }
      // Pitkäkaulainen dino
      c.fillStyle = '#15803d';
      c.beginPath(); c.ellipse(250, 470, 95, 52, 0, 0, Math.PI * 2); c.fill();
      c.fillRect(185, 505, 24, 65); c.fillRect(285, 505, 24, 65);
      c.strokeStyle = '#15803d'; c.lineWidth = 28; c.lineCap = 'round';
      c.beginPath(); c.moveTo(318, 445); c.quadraticCurveTo(365, 340, 395, 260); c.stroke();
      c.beginPath(); c.moveTo(165, 475); c.quadraticCurveTo(95, 495, 65, 460); c.stroke();
      c.fillStyle = '#15803d'; c.beginPath(); c.ellipse(408, 255, 28, 18, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fef08a'; c.beginPath(); c.arc(418, 250, 5, 0, Math.PI * 2); c.fill();
      // Pieni oranssi triceratops oikealla
      c.fillStyle = '#d97706'; c.beginPath(); c.ellipse(595, 500, 68, 38, 0, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(532, 486, 30, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fef3c7';
      c.beginPath(); c.moveTo(510, 474); c.lineTo(485, 456); c.lineTo(515, 488); c.fill();
    } else {
      // 'jelly' – Hyytelösankarit kylässä
      const sky = c.createLinearGradient(0, 0, 0, 360);
      sky.addColorStop(0, '#0ea5e9'); sky.addColorStop(1, '#bae6fd');
      c.fillStyle = sky; c.fillRect(0, 0, W, 360);
      c.fillStyle = '#fde047'; c.beginPath(); c.arc(680, 95, 54, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#22c55e'; c.fillRect(0, 355, W, 245);
      // Tie
      c.fillStyle = '#64748b'; c.fillRect(0, 445, W, 62);
      c.fillStyle = '#f8fafc'; for (let x = 20; x < W; x += 72) c.fillRect(x, 472, 38, 8);
      // Kylätalot
      for (const [hx, col, roof] of [[70, '#fef08a', '#ef4444'], [250, '#bae6fd', '#2563eb'], [565, '#fbcfe8', '#9333ea']]) {
        c.fillStyle = col; c.fillRect(hx, 255, 130, 115);
        c.fillStyle = roof; c.beginPath(); c.moveTo(hx - 14, 260); c.lineTo(hx + 65, 190); c.lineTo(hx + 144, 260); c.closePath(); c.fill();
        c.fillStyle = '#38bdf8'; c.fillRect(hx + 22, 285, 32, 32); c.fillRect(hx + 76, 285, 32, 32);
        c.fillStyle = '#78350f'; c.fillRect(hx + 50, 320, 30, 50);
      }
      // Hyytelösankarit etualalla!
      const heroes = [
        { x: 210, col: '#ff6b4a', cape: '#facc15' },
        { x: 355, col: '#339af0', cape: '#f43f5e' },
        { x: 500, col: '#51cf66', cape: '#a855f7' },
        { x: 640, col: '#cc5de8', cape: '#38bdf8' },
      ];
      for (const h of heroes) {
        c.fillStyle = h.cape; c.beginPath(); c.moveTo(h.x - 36, 475); c.lineTo(h.x - 62, 558); c.lineTo(h.x + 28, 550); c.closePath(); c.fill();
        c.fillStyle = h.col; c.beginPath(); c.roundRect(h.x - 38, 415, 76, 125, 36); c.fill();
        c.fillStyle = '#ffffff'; c.beginPath(); c.arc(h.x - 14, 456, 11, 0, Math.PI * 2); c.arc(h.x + 14, 456, 11, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#0f172a'; c.beginPath(); c.arc(h.x - 12, 456, 5, 0, Math.PI * 2); c.arc(h.x + 16, 456, 5, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#0f172a'; c.lineWidth = 4; c.beginPath(); c.arc(h.x, 476, 12, 0.15, Math.PI - 0.15); c.stroke();
      }
      // Kultakolikot taivaalla
      for (const [cx, cy] of [[155, 130], [425, 115], [475, 150]]) {
        c.fillStyle = '#facc15'; c.beginPath(); c.arc(cx, cy, 20, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#ca8a04'; c.lineWidth = 4; c.stroke();
      }
    }
    return cv;
  }

  function loadPictureCanvas(picId) {
    if (picCache.has(picId)) return Promise.resolve(picCache.get(picId));
    const pic = PICTURES.find((p) => p.id === picId) || PICTURES[0];
    if (!pic.src) {
      const cv = renderProcedural(pic.id);
      picCache.set(pic.id, cv);
      return Promise.resolve(cv);
    }
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const cv = document.createElement('canvas');
        cv.width = 800; cv.height = 600;
        const ctx = cv.getContext('2d');
        // Keskity rajattu 4:3-kuva
        const ir = img.width / Math.max(1, img.height);
        const tr = 800 / 600;
        let sx = 0, sy = 0, sw = img.width, sh = img.height;
        if (ir > tr) { sw = img.height * tr; sx = (img.width - sw) / 2; }
        else { sh = img.width / tr; sy = (img.height - sh) / 2; }
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, 800, 600);
        picCache.set(pic.id, cv);
        resolve(cv);
      };
      img.onerror = () => {
        const cv = renderProcedural('jelly');
        picCache.set(pic.id, cv);
        resolve(cv);
      };
      img.src = pic.src;
    });
  }

  // ---------- 3D-koju kylässä ----------
  let active = false, stallObj = null, emblemMesh = null;

  function buildStall() {
    const T = H.THREE;
    if (!T || !H.scene) return;
    const M = (c, o = {}) => new T.MeshStandardMaterial({
      color: c, roughness: o.r ?? 0.75, metalness: o.m ?? 0.05,
      emissive: o.e ?? 0, emissiveIntensity: o.ei ?? 0,
    });
    const g = new T.Group();
    const box = (w, h, d, m, x, y, z) => {
      const o = new T.Mesh(new T.BoxGeometry(w, h, d), m);
      o.position.set(x, y, z); g.add(o); return o;
    };
    // Alusta ja puutiski
    box(5.6, 0.14, 3.8, M(0xced4da), 0, 0.07, 0);
    box(5.0, 1.15, 1.2, M(0xb07d4f), 0, 0.65, 0.9);
    box(5.2, 0.14, 1.45, M(0xf8f9fa), 0, 1.28, 0.9);
    // Takaseinä
    box(5.0, 2.8, 0.25, M(0xfff3bf), 0, 1.5, -1.35);
    // Pylväät
    for (const px of [-2.35, 2.35]) {
      for (const pz of [-1.25, 1.35]) box(0.18, 3.1, 0.18, M(0x8d5524), px, 1.6, pz);
    }
    // Värikäs raidallinen katos
    const stripes = [0xff6b6b, 0x20c997, 0xfcc419, 0x845ef7, 0x339af0, 0xff922b];
    stripes.forEach((col, k) => {
      const sx = -2.25 + k * 0.9;
      const roof = box(0.9, 0.18, 3.4, M(col, { r: 0.5 }), sx, 3.25, 0.1);
      roof.rotation.x = 0.14;
    });
    // Pyörivä 3D-palapelikoriste katolla
    const emb = new T.Group();
    const pMat = M(0xfcc419, { e: 0xf59f00, ei: 0.25, r: 0.35 });
    const core = new T.Mesh(new T.BoxGeometry(1.1, 1.1, 0.24), pMat);
    const tab1 = new T.Mesh(new T.SphereGeometry(0.28, 10, 8), pMat); tab1.position.set(0, 0.62, 0);
    const tab2 = new T.Mesh(new T.SphereGeometry(0.28, 10, 8), pMat); tab2.position.set(0.62, 0, 0);
    emb.add(core, tab1, tab2);
    emb.position.set(0, 4.35, 0.3);
    g.add(emb);
    emblemMesh = emb;

    // Pienet kuvataulut kojun takaseinällä (pelin omat valokuvat!)
    try {
      const loader = new T.TextureLoader();
      [[-1.35, 'course/pads.jpg'], [1.35, 'course/net.jpg']].forEach(([tx, src]) => {
        const tex = loader.load(src);
        tex.colorSpace = T.SRGBColorSpace;
        const picM = new T.Mesh(new T.PlaneGeometry(1.8, 1.25), new T.MeshStandardMaterial({ map: tex, roughness: 0.6 }));
        picM.position.set(tx, 2.05, -1.2);
        g.add(picM);
      });
    } catch (e) {}

    // Hohtava seisomalaatta kojun edessä
    const pad = new T.Mesh(
      new T.CylinderGeometry(1.5, 1.5, 0.08, 20),
      M(0x845ef7, { e: 0x845ef7, ei: 0.35, r: 0.5 })
    );
    pad.position.set(0, 0.06, 2.65);
    g.add(pad);

    const lbl = H.makeLabel('🧩 Palapelikoju', { scale: 2.8, bg: '#5f3dc4' });
    lbl.position.set(0, 5.45, 0.3);
    g.add(lbl);

    g.position.set(STALL.x, 0, STALL.z);
    H.scene.add(g);
    stallObj = g;

    // Esteet vain kojun rungolle (edusta vapaa)
    try {
      H.obstacle?.(STALL.x - 1.5, STALL.z, 1.4, 3.2);
      H.obstacle?.(STALL.x + 1.5, STALL.z, 1.4, 3.2);
    } catch (e) {}
    try {
      if (H.mapMarkers && !H.mapMarkers.some((m) => m && m.label === '🧩 Palapelikoju')) {
        H.mapMarkers.push({ x: STALL.x, z: STALL.z, label: '🧩 Palapelikoju' });
      }
    } catch (e) {}
  }

  // ---------- äänet ----------
  function sfx(kind) {
    if (!ui || !ui.cfg.sound) return;
    try {
      if (kind === 'snap') { H.beep?.(740, 0.07, 'triangle', 0.05); setTimeout(() => H.beep?.(1046, 0.09, 'triangle', 0.05), 55); }
      else if (kind === 'move') H.beep?.(440, 0.045, 'sine', 0.035);
      else if (kind === 'wrong') H.beep?.(220, 0.09, 'sawtooth', 0.03);
      else if (kind === 'hint') H.beep?.(620, 0.08, 'sine', 0.045);
      else if (kind === 'win') {
        [523, 659, 784, 1046].forEach((f, idx) => setTimeout(() => H.beep?.(f, 0.14, 'triangle', 0.06), idx * 95));
      }
    } catch (e) {}
  }

  // ---------- CSS ----------
  function ensureStyles() {
    if (document.getElementById('palapeli318-css')) return;
    const st = document.createElement('style');
    st.id = 'palapeli318-css';
    st.textContent = `
      #palapeli318-ov {
        position: fixed; inset: 0; z-index: 9800;
        background: rgba(11, 16, 36, 0.88);
        backdrop-filter: blur(6px);
        display: flex; align-items: center; justify-content: center;
        padding: 10px; box-sizing: border-box;
        font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
        color: #f8fafc;
        user-select: none; -webkit-user-select: none;
      }
      #palapeli318-ov * { box-sizing: border-box; }
      .p318-card {
        width: min(1080px, 100%); max-height: 96dvh;
        background: linear-gradient(160deg, #17203d 0%, #1e1b4b 100%);
        border: 2px solid rgba(148, 163, 184, 0.35);
        border-radius: 18px;
        box-shadow: 0 20px 60px rgba(0,0,0,0.55);
        display: flex; flex-direction: column; overflow: hidden;
      }
      .p318-head {
        display: flex; align-items: center; justify-content: space-between; gap: 10px;
        padding: 10px 14px; background: rgba(15, 23, 42, 0.72);
        border-bottom: 1px solid rgba(148, 163, 184, 0.2);
        flex-wrap: wrap;
      }
      .p318-title { font-weight: 900; font-size: 18px; display: flex; align-items: center; gap: 8px; }
      .p318-stats { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 13px; font-weight: 700; }
      .p318-pill { background: rgba(99, 102, 241, 0.28); border: 1px solid rgba(165, 180, 252, 0.35); padding: 4px 10px; border-radius: 999px; }
      .p318-body { padding: 12px 14px; overflow-y: auto; flex: 1; min-height: 0; }
      .p318-btn {
        background: #334155; color: #f8fafc; border: 1px solid rgba(255,255,255,0.18);
        border-radius: 10px; padding: 7px 12px; font-weight: 800; font-size: 13px;
        cursor: pointer; transition: transform .08s, background .12s;
      }
      .p318-btn:hover { background: #475569; }
      .p318-btn:active { transform: scale(0.97); }
      .p318-btn.primary { background: linear-gradient(135deg, #22c55e, #16a34a); border-color: #86efac; color: #052e16; font-size: 15px; padding: 10px 20px; }
      .p318-btn.accent { background: #6366f1; border-color: #a5b4fc; }
      .p318-btn.active { background: #f59e0b; border-color: #fde68a; color: #1c1917; }
      .p318-btn.danger { background: #dc2626; border-color: #fca5a5; }
      .p318-sec { margin-bottom: 12px; }
      .p318-sec-lbl { font-size: 12px; text-transform: uppercase; letter-spacing: .06em; color: #cbd5e1; font-weight: 800; margin-bottom: 6px; }
      .p318-pics { display: grid; grid-template-columns: repeat(auto-fill, minmax(145px, 1fr)); gap: 8px; }
      .p318-pic {
        background: rgba(15, 23, 42, 0.65); border: 2px solid transparent; border-radius: 12px;
        padding: 6px; cursor: pointer; text-align: left; color: #f8fafc;
        display: flex; flex-direction: column; gap: 4px;
      }
      .p318-pic.sel { border-color: #fbbf24; background: rgba(251, 191, 36, 0.16); }
      .p318-pic canvas, .p318-pic img { width: 100%; aspect-ratio: 4/3; object-fit: cover; border-radius: 8px; display: block; background: #0f172a; }
      .p318-pic-name { font-size: 12px; font-weight: 800; line-height: 1.2; }
      .p318-pic-tag { font-size: 10px; color: #93c5fd; font-weight: 700; }
      .p318-row { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
      .p318-settings { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 8px; }
      .p318-setbox { background: rgba(15, 23, 42, 0.55); border: 1px solid rgba(148, 163, 184, 0.22); border-radius: 12px; padding: 8px 10px; }
      .p318-reward {
        display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
        background: rgba(250, 204, 21, 0.14); border: 1px solid rgba(250, 204, 21, 0.45);
        border-radius: 12px; padding: 10px 14px; margin-top: 8px;
      }
      .p318-play {
        display: flex; gap: 12px; align-items: stretch; justify-content: center;
        flex: 1; min-height: 0; overflow: hidden; padding: 10px 12px;
      }
      .p318-board-wrap {
        flex: 1 1 auto; display: flex; align-items: center; justify-content: center;
        position: relative; min-width: 0; min-height: 0;
      }
      .p318-canvas {
        max-width: 100%; max-height: 100%;
        border-radius: 12px; background: #0f172a;
        border: 2px solid rgba(148, 163, 184, 0.35);
        touch-action: none; display: block;
      }
      .p318-tray-wrap {
        width: 260px; flex: 0 0 260px;
        background: rgba(15, 23, 42, 0.65); border: 1px solid rgba(148, 163, 184, 0.25);
        border-radius: 12px; padding: 8px; display: flex; flex-direction: column; gap: 6px;
        min-height: 0;
      }
      .p318-tray-cv { width: 100%; flex: 1; min-height: 140px; touch-action: none; border-radius: 8px; background: #111827; display: block; }
      .p318-win {
        position: absolute; inset: 0; background: rgba(15, 23, 42, 0.86);
        display: flex; align-items: center; justify-content: center; padding: 16px; border-radius: 12px;
      }
      .p318-win-box {
        background: linear-gradient(160deg, #1e293b, #312e81);
        border: 2px solid #fbbf24; border-radius: 16px; padding: 18px 22px;
        text-align: center; max-width: 420px; width: 100%;
      }
      @media (max-width: 780px) {
        .p318-play { flex-direction: column; }
        .p318-tray-wrap { width: 100%; flex: 0 0 185px; }
        .p318-pics { grid-template-columns: repeat(auto-fill, minmax(115px, 1fr)); }
      }
    `;
    document.head.appendChild(st);
  }

  // ---------- UI & Pelitila ----------
  let ui = null; // { owner, el, screen:'menu'|'play', cfg, game, keyFn, padPrev, padRep }

  function defaultCfg() {
    const store = loadStore();
    return Object.assign({
      pic: 'pads',
      mode: 'jigsaw',
      pieces: 16,
      ghost: 'dim',
      rotation: false,
      edgesFirst: true,
      magnet: 'normal',
      timer: 'relaxed',
      sound: true,
    }, store.prefs || {});
  }

  function savePrefs(cfg) {
    const st = loadStore();
    st.prefs = {
      pic: cfg.pic, mode: cfg.mode, pieces: cfg.pieces, ghost: cfg.ghost,
      rotation: !!cfg.rotation, edgesFirst: !!cfg.edgesFirst,
      magnet: cfg.magnet, timer: cfg.timer, sound: !!cfg.sound,
    };
    saveStore(st);
  }

  function makeTabs(cols, rows) {
    // Palapelin lukitusulokkeet: h[r][c] = oikea reuna (+1 ulos, -1 sisään), v[r][c] = alareuna
    const h = Array.from({ length: rows }, (_, r) =>
      Array.from({ length: cols }, (_, c) => (c < cols - 1 ? (((r * 7 + c * 13) % 2) ? 1 : -1) : 0))
    );
    const v = Array.from({ length: rows }, (_, r) =>
      Array.from({ length: cols }, (_, c) => (r < rows - 1 ? (((r * 11 + c * 5) % 2) ? 1 : -1) : 0))
    );
    return { h, v };
  }

  function traceJigsawCell(ctx, x, y, w, h, top, right, bottom, left) {
    const t = Math.min(w, h) * 0.16;
    ctx.beginPath();
    ctx.moveTo(x, y);
    // Yläreuna
    if (top) {
      ctx.lineTo(x + w * 0.36, y);
      ctx.bezierCurveTo(x + w * 0.36, y - top * t, x + w * 0.64, y - top * t, x + w * 0.64, y);
    }
    ctx.lineTo(x + w, y);
    // Oikea reuna
    if (right) {
      ctx.lineTo(x + w, y + h * 0.36);
      ctx.bezierCurveTo(x + w + right * t, y + h * 0.36, x + w + right * t, y + h * 0.64, x + w, y + h * 0.64);
    }
    ctx.lineTo(x + w, y + h);
    // Alareuna
    if (bottom) {
      ctx.lineTo(x + w * 0.64, y + h);
      ctx.bezierCurveTo(x + w * 0.64, y + h + bottom * t, x + w * 0.36, y + h + bottom * t, x + w * 0.36, y + h);
    }
    ctx.lineTo(x, y + h);
    // Vasen reuna
    if (left) {
      ctx.lineTo(x, y + h * 0.64);
      ctx.bezierCurveTo(x - left * t, y + h * 0.64, x - left * t, y + h * 0.36, x, y + h * 0.36);
    }
    ctx.closePath();
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    return m + ':' + String(s % 60).padStart(2, '0');
  }

  function isOpen() { return !!ui; }

  function close() {
    if (!ui) return;
    const owner = ui.owner;
    if (ui.keyFn) window.removeEventListener('keydown', ui.keyFn, true);
    if (ui.timerInt) clearInterval(ui.timerInt);
    try { ui.el.remove(); } catch (e) {}
    ui = null;
    try { delete document.body.dataset.palapeliOpen; } catch (e) {}
    const p = H.players && H.players[owner];
    if (p) { p.lock = false; p.enterLock = 0.35; }
  }

  function open(ownerIndex = 0) {
    if (ui) close();
    ensureStyles();
    const p = H.players && H.players[ownerIndex];
    if (p) { p.lock = true; p.vx = p.vz = p.speed = 0; }
    const ov = document.createElement('div');
    ov.id = 'palapeli318-ov';
    ov.innerHTML = '<div class="p318-card"></div>';
    document.body.appendChild(ov);
    try { document.body.dataset.palapeliOpen = '1'; } catch (e) {}

    ui = {
      owner: ownerIndex,
      el: ov,
      card: ov.querySelector('.p318-card'),
      screen: 'menu',
      cfg: defaultCfg(),
      game: null,
      padPrev: { a: true, b: true, x: true, y: true, dx: 0, dy: 0 },
      padRep: 0,
      timerInt: null,
    };

    ui.keyFn = (ev) => {
      if (!ui) return;
      if (ev.code === 'Escape') {
        ev.preventDefault(); ev.stopPropagation();
        if (ui.screen === 'play') renderMenu();
        else close();
        return;
      }
      if (ui.screen === 'play' && ui.game && !ui.game.won) {
        handlePlayKey(ev);
      }
    };
    window.addEventListener('keydown', ui.keyFn, true);
    renderMenu();
  }

  // ---------- Asetus- ja valintavalikko ----------
  function renderMenu() {
    if (!ui) return;
    if (ui.timerInt) { clearInterval(ui.timerInt); ui.timerInt = null; }
    ui.screen = 'menu';
    ui.game = null;
    const cfg = ui.cfg;
    const g = gridFor(cfg.pieces, cfg.mode);
    const rew = calcReward(cfg, 0, 0);
    const store = loadStore();

    ui.card.innerHTML = `
      <div class="p318-head">
        <div class="p318-title">🧩 Palapelikoju</div>
        <div class="p318-stats">
          <span class="p318-pill">✅ Ratkaistu: ${store.solved}</span>
          <span class="p318-pill">🪙 Kolikot: ${store.totalCoins}</span>
          <button class="p318-btn danger" id="p318-close">✖️ Sulje (Esc)</button>
        </div>
      </div>
      <div class="p318-body">
        <div class="p318-sec">
          <div class="p318-sec-lbl">1. Valitse pelityyppi</div>
          <div class="p318-row" id="p318-modes">
            ${MODES.map((m) => `<button class="p318-btn ${cfg.mode === m.id ? 'active' : ''}" data-mode="${m.id}" title="${m.desc}">${m.icon} ${m.name}</button>`).join('')}
            <span style="font-size:12px;color:#cbd5e1;margin-left:4px">${(MODES.find((m) => m.id === cfg.mode) || MODES[0]).desc}</span>
          </div>
        </div>

        <div class="p318-sec">
          <div class="p318-sec-lbl">2. Valitse kuva (pelin valokuvat + 8 kuvitusta)</div>
          <div class="p318-pics" id="p318-pics">
            ${PICTURES.map((p) => `
              <button class="p318-pic ${cfg.pic === p.id ? 'sel' : ''}" data-pic="${p.id}">
                <canvas width="200" height="150" data-thumb="${p.id}"></canvas>
                <div class="p318-pic-name">${p.emoji} ${p.name}</div>
                <div class="p318-pic-tag">${p.tag}</div>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="p318-sec">
          <div class="p318-sec-lbl">3. Palojen määrä (min 8 – max 256) & pikavalinnat</div>
          <div class="p318-row" style="margin-bottom:6px">
            ${Object.entries(DIFF_PRESETS).map(([k, d]) => `<button class="p318-btn accent" data-diff="${k}">⚡ ${d.label}</button>`).join('')}
          </div>
          <div class="p318-row" style="margin-bottom:6px">
            <input id="p318-slider" type="range" min="8" max="256" value="${cfg.pieces}" style="flex:1;min-width:160px;accent-color:#fbbf24" />
            <span class="p318-pill" id="p318-grid-lbl">${g.cols}×${g.rows} = ${g.pieces} palaa${cfg.mode === 'sliding' ? ' + tyhjä' : ''}</span>
          </div>
          <div class="p318-row">
            ${PRESETS.map((n) => `<button class="p318-btn ${cfg.pieces === n ? 'active' : ''}" data-pcs="${n}">${n}</button>`).join('')}
          </div>
        </div>

        <div class="p318-sec">
          <div class="p318-sec-lbl">4. Asetukset</div>
          <div class="p318-settings">
            <div class="p318-setbox">
              <div class="p318-sec-lbl">Haamukuva (tausta)</div>
              <div class="p318-row">
                ${[['on', 'Päällä'], ['dim', 'Himmeä'], ['off', 'Pois']].map(([v, l]) => `<button class="p318-btn ${cfg.ghost === v ? 'active' : ''}" data-ghost="${v}">${l}</button>`).join('')}
              </div>
            </div>
            <div class="p318-setbox">
              <div class="p318-sec-lbl">Palojen kierto (Palapeli)</div>
              <div class="p318-row">
                <button class="p318-btn ${!cfg.rotation ? 'active' : ''}" data-rot="0">Pois</button>
                <button class="p318-btn ${cfg.rotation ? 'active' : ''}" data-rot="1">Päällä (+25%)</button>
              </div>
            </div>
            <div class="p318-setbox">
              <div class="p318-sec-lbl">Reunapalat ensin</div>
              <div class="p318-row">
                <button class="p318-btn ${cfg.edgesFirst ? 'active' : ''}" data-edges="1">Päällä</button>
                <button class="p318-btn ${!cfg.edgesFirst ? 'active' : ''}" data-edges="0">Pois</button>
              </div>
            </div>
            <div class="p318-setbox">
              <div class="p318-sec-lbl">Magneettiapu</div>
              <div class="p318-row">
                ${[['soft', 'Pehmeä'], ['normal', 'Normaali'], ['tight', 'Tarkka']].map(([v, l]) => `<button class="p318-btn ${cfg.magnet === v ? 'active' : ''}" data-mag="${v}">${l}</button>`).join('')}
              </div>
            </div>
            <div class="p318-setbox">
              <div class="p318-sec-lbl">Ajastin & äänet</div>
              <div class="p318-row">
                <button class="p318-btn ${cfg.timer === 'relaxed' ? 'active' : ''}" data-timer="relaxed">Rento</button>
                <button class="p318-btn ${cfg.timer === 'timed' ? 'active' : ''}" data-timer="timed">⏱️ Ota aika</button>
                <button class="p318-btn ${cfg.sound ? 'active' : ''}" data-snd="toggle">${cfg.sound ? '🔊 Äänet' : '🔇 Hiljaa'}</button>
              </div>
            </div>
          </div>
        </div>

        <div class="p318-reward">
          <div>
            <div style="font-weight:900;font-size:15px" id="p318-rew-txt">🏆 Palkinto: +${rew.coins} kolikkoa · +${rew.points} pistettä</div>
            <div style="font-size:12px;color:#fde68a">Enemmän paloja ja vaikeammat asetukset antavat isomman pistesaaliin!</div>
          </div>
          <button class="p318-btn primary" id="p318-start">▶️ Aloita peli</button>
        </div>
      </div>
    `;

    // Piirretään pikkukuvat
    PICTURES.forEach((p) => {
      const th = ui.card.querySelector(`canvas[data-thumb="${p.id}"]`);
      if (!th) return;
      loadPictureCanvas(p.id).then((srcCv) => {
        if (!ui || !th.isConnected) return;
        const tctx = th.getContext('2d');
        tctx.drawImage(srcCv, 0, 0, th.width, th.height);
      });
    });

    ui.card.querySelector('#p318-close').onclick = close;
    ui.card.querySelector('#p318-start').onclick = () => startGame(ui.cfg);
    ui.card.querySelectorAll('[data-mode]').forEach((b) => b.onclick = () => { cfg.mode = b.dataset.mode; savePrefs(cfg); renderMenu(); });
    ui.card.querySelectorAll('[data-pic]').forEach((b) => b.onclick = () => { cfg.pic = b.dataset.pic; savePrefs(cfg); renderMenu(); });
    ui.card.querySelectorAll('[data-pcs]').forEach((b) => b.onclick = () => { cfg.pieces = Number(b.dataset.pcs); savePrefs(cfg); renderMenu(); });
    ui.card.querySelectorAll('[data-diff]').forEach((b) => b.onclick = () => {
      const d = DIFF_PRESETS[b.dataset.diff];
      if (d) Object.assign(cfg, { pieces: d.pieces, ghost: d.ghost, rotation: d.rotation, edgesFirst: d.edgesFirst, magnet: d.magnet, timer: d.timer });
      savePrefs(cfg); renderMenu();
    });
    ui.card.querySelectorAll('[data-ghost]').forEach((b) => b.onclick = () => { cfg.ghost = b.dataset.ghost; savePrefs(cfg); renderMenu(); });
    ui.card.querySelectorAll('[data-rot]').forEach((b) => b.onclick = () => { cfg.rotation = b.dataset.rot === '1'; savePrefs(cfg); renderMenu(); });
    ui.card.querySelectorAll('[data-edges]').forEach((b) => b.onclick = () => { cfg.edgesFirst = b.dataset.edges === '1'; savePrefs(cfg); renderMenu(); });
    ui.card.querySelectorAll('[data-mag]').forEach((b) => b.onclick = () => { cfg.magnet = b.dataset.mag; savePrefs(cfg); renderMenu(); });
    ui.card.querySelectorAll('[data-timer]').forEach((b) => b.onclick = () => { cfg.timer = b.dataset.timer; savePrefs(cfg); renderMenu(); });
    ui.card.querySelector('[data-snd]').onclick = () => { cfg.sound = !cfg.sound; savePrefs(cfg); renderMenu(); };

    const slider = ui.card.querySelector('#p318-slider');
    slider.oninput = () => {
      cfg.pieces = Number(slider.value);
      const ng = gridFor(cfg.pieces, cfg.mode);
      const nr = calcReward(cfg, 0, 0);
      const gl = ui.card.querySelector('#p318-grid-lbl');
      const rt = ui.card.querySelector('#p318-rew-txt');
      if (gl) gl.textContent = `${ng.cols}×${ng.rows} = ${ng.pieces} palaa${cfg.mode === 'sliding' ? ' + tyhjä' : ''}`;
      if (rt) rt.textContent = `🏆 Palkinto: +${nr.coins} kolikkoa · +${nr.points} pistettä`;
    };
    slider.onchange = () => { savePrefs(cfg); renderMenu(); };
  }

  // ---------- Pelin käynnistys ----------
  async function startGame(cfgOverride) {
    if (!ui) return;
    if (cfgOverride) Object.assign(ui.cfg, cfgOverride);
    savePrefs(ui.cfg);
    const cfg = { ...ui.cfg };
    const imgCv = await loadPictureCanvas(cfg.pic);
    if (!ui) return;

    const g = gridFor(cfg.pieces, cfg.mode);
    const picMeta = PICTURES.find((p) => p.id === cfg.pic) || PICTURES[0];
    const modeMeta = MODES.find((m) => m.id === cfg.mode) || MODES[0];

    const game = {
      cfg, imgCv, cols: g.cols, rows: g.rows, pieces: g.pieces, cells: g.cells,
      t0: performance.now(), elapsed: 0, moves: 0, hintsUsed: 0,
      preview: false, won: false, hintCell: -1, hintUntil: 0,
      cursor: 0, // näppäimistö/ohjain-osoitin laudalla
      selected: -1, // valittu pala (jigsaw: tray-palan id)
      drag: null,
      trayPage: 0,
      trayPerPage: 20,
    };

    if (cfg.mode === 'jigsaw') {
      game.tabs = makeTabs(g.cols, g.rows);
      const items = [];
      for (let r = 0; r < g.rows; r++) {
        for (let c = 0; c < g.cols; c++) {
          const id = r * g.cols + c;
          const isEdge = r === 0 || c === 0 || r === g.rows - 1 || c === g.cols - 1;
          items.push({
            id, r, c, isEdge,
            placed: false,
            rot: cfg.rotation ? (Math.floor(Math.random() * 4) * 90) : 0,
          });
        }
      }
      // Sekoitus (Fisher-Yates)
      for (let i = items.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [items[i], items[j]] = [items[j], items[i]];
      }
      if (cfg.edgesFirst) {
        items.sort((a, b) => (b.isEdge ? 1 : 0) - (a.isEdge ? 1 : 0));
      }
      game.jigsaw = items; // unplaced order
      game.jigsawById = new Map(items.map((it) => [it.id, it]));
      game.selected = items[0] ? items[0].id : -1;
    } else if (cfg.mode === 'sliding') {
      game.tiles = shuffleSliding(g.cols, g.rows);
      game.cursor = Math.max(0, game.tiles.indexOf(-1) - 1);
    } else {
      // rotate
      game.rots = Array.from({ length: g.cells }, () => (1 + Math.floor(Math.random() * 3)) * 90);
      // 25% aloittaa jo suorassa jotta alku on mukava
      for (let k = 0; k < g.cells; k++) if (Math.random() < 0.22) game.rots[k] = 0;
      if (game.rots.every((v) => v === 0)) game.rots[0] = 90;
    }

    ui.screen = 'play';
    ui.game = game;

    ui.card.innerHTML = `
      <div class="p318-head">
        <div class="p318-title">${modeMeta.icon} ${picMeta.emoji} ${picMeta.name} <span style="font-size:13px;color:#93c5fd">(${g.cols}×${g.rows})</span></div>
        <div class="p318-stats">
          <span class="p318-pill" id="p318-prog">0 / ${g.pieces}</span>
          ${cfg.timer === 'timed' ? '<span class="p318-pill" id="p318-time">⏱️ 0:00</span>' : ''}
          <button class="p318-btn" id="p318-prev">👁️ Esikatselu</button>
          <button class="p318-btn" id="p318-hint">💡 Vihje</button>
          ${cfg.mode === 'jigsaw' && cfg.rotation ? '<button class="p318-btn" id="p318-rotbtn">🔄 Käännä (R)</button>' : ''}
          <button class="p318-btn" id="p318-menu">⚙️ Valikko</button>
          <button class="p318-btn danger" id="p318-close2">✖️ Sulje</button>
        </div>
      </div>
      <div class="p318-play">
        <div class="p318-board-wrap" id="p318-bwrap">
          <canvas class="p318-canvas" id="p318-board" width="720" height="540"></canvas>
        </div>
        ${cfg.mode === 'jigsaw' ? `
          <div class="p318-tray-wrap">
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:800">
              <span>🧩 Palat</span>
              <span id="p318-page-lbl">1/1</span>
            </div>
            <canvas class="p318-tray-cv" id="p318-tray" width="244" height="440"></canvas>
            <div class="p318-row" style="justify-content:space-between">
              <button class="p318-btn" id="p318-p-prev">◀</button>
              <button class="p318-btn" id="p318-p-next">▶</button>
            </div>
          </div>
        ` : ''}
      </div>
    `;

    game.boardCv = ui.card.querySelector('#p318-board');
    game.trayCv = ui.card.querySelector('#p318-tray');

    ui.card.querySelector('#p318-close2').onclick = close;
    ui.card.querySelector('#p318-menu').onclick = renderMenu;
    ui.card.querySelector('#p318-prev').onclick = () => { game.preview = !game.preview; drawPlay(); };
    ui.card.querySelector('#p318-hint').onclick = () => useHint();
    const rotBtn = ui.card.querySelector('#p318-rotbtn');
    if (rotBtn) rotBtn.onclick = () => rotateSelectedJigsaw();
    const pp = ui.card.querySelector('#p318-p-prev');
    const pn = ui.card.querySelector('#p318-p-next');
    if (pp) pp.onclick = () => { game.trayPage = Math.max(0, game.trayPage - 1); drawPlay(); };
    if (pn) pn.onclick = () => {
      const unp = game.jigsaw.filter((x) => !x.placed);
      const maxP = Math.max(0, Math.ceil(unp.length / game.trayPerPage) - 1);
      game.trayPage = Math.min(maxP, game.trayPage + 1);
      drawPlay();
    };

    bindPlayPointer(game);
    if (ui.timerInt) clearInterval(ui.timerInt);
    ui.timerInt = setInterval(() => {
      if (!ui || !ui.game || ui.game.won) return;
      ui.game.elapsed = (performance.now() - ui.game.t0) / 1000;
      const te = ui.card.querySelector('#p318-time');
      if (te) te.textContent = '⏱️ ' + formatTime(ui.game.elapsed);
      if (ui.game.hintUntil && performance.now() > ui.game.hintUntil) {
        ui.game.hintCell = -1; ui.game.hintUntil = 0; drawPlay();
      }
    }, 250);

    drawPlay();
  }

  function rotateSelectedJigsaw() {
    const g = ui && ui.game;
    if (!g || g.cfg.mode !== 'jigsaw' || !g.cfg.rotation || g.won) return;
    const it = g.jigsawById.get(g.selected);
    if (!it || it.placed) return;
    it.rot = (it.rot + 90) % 360;
    sfx('move');
    drawPlay();
  }

  function useHint() {
    const g = ui && ui.game;
    if (!g || g.won) return;
    g.hintsUsed++;
    sfx('hint');
    if (g.cfg.mode === 'jigsaw') {
      const it = g.jigsawById.get(g.selected) || g.jigsaw.find((x) => !x.placed);
      if (it && !it.placed) {
        g.selected = it.id;
        g.hintCell = it.id;
        g.hintUntil = performance.now() + 2600;
      }
    } else if (g.cfg.mode === 'rotate') {
      const idx = g.rots.findIndex((r) => r !== 0);
      if (idx >= 0) {
        g.rots[idx] = 0;
        g.moves++;
        g.hintCell = idx;
        g.hintUntil = performance.now() + 1200;
        checkWin();
      }
    } else if (g.cfg.mode === 'sliding') {
      // Korostaa yhden väärällä paikalla olevan viereisen palan
      const emp = g.tiles.indexOf(-1);
      const er = Math.floor(emp / g.cols), ec = emp % g.cols;
      const nb = [];
      if (er > 0) nb.push(emp - g.cols);
      if (er < g.rows - 1) nb.push(emp + g.cols);
      if (ec > 0) nb.push(emp - 1);
      if (ec < g.cols - 1) nb.push(emp + 1);
      const pick = nb.find((idx) => g.tiles[idx] !== idx) ?? nb[0];
      g.hintCell = pick;
      g.hintUntil = performance.now() + 2200;
    }
    drawPlay();
  }

  function tryPlaceJigsaw(pieceId, targetRow, targetCol) {
    const g = ui && ui.game;
    if (!g || g.cfg.mode !== 'jigsaw' || g.won) return false;
    const it = g.jigsawById.get(pieceId);
    if (!it || it.placed) return false;
    const tol = g.cfg.magnet === 'soft' ? 1 : 0;
    const dr = Math.abs(it.r - targetRow), dc = Math.abs(it.c - targetCol);
    const okPos = (dr === 0 && dc === 0) || (tol > 0 && dr <= tol && dc <= tol);
    const okRot = !g.cfg.rotation || (it.rot % 360 === 0);
    g.moves++;
    if (okPos && okRot) {
      it.placed = true;
      sfx('snap');
      const next = g.jigsaw.find((x) => !x.placed);
      g.selected = next ? next.id : -1;
      g.hintCell = -1;
      checkWin();
      drawPlay();
      return true;
    }
    sfx('wrong');
    return false;
  }

  function slideTileAt(idx) {
    const g = ui && ui.game;
    if (!g || g.cfg.mode !== 'sliding' || g.won) return false;
    const emp = g.tiles.indexOf(-1);
    if (idx === emp || idx < 0 || idx >= g.cells) return false;
    const tr = Math.floor(idx / g.cols), tc = idx % g.cols;
    const er = Math.floor(emp / g.cols), ec = emp % g.cols;
    if (tr !== er && tc !== ec) return false;
    // Liu'utetaan koko rivi/sarake tyhjään ruutuun
    if (tr === er) {
      const step = tc < ec ? -1 : 1;
      for (let c = ec; c !== tc; c += step) {
        g.tiles[er * g.cols + c] = g.tiles[er * g.cols + (c + step)];
      }
      g.tiles[idx] = -1;
    } else {
      const step = tr < er ? -1 : 1;
      for (let r = er; r !== tr; r += step) {
        g.tiles[r * g.cols + ec] = g.tiles[(r + step) * g.cols + ec];
      }
      g.tiles[idx] = -1;
    }
    g.moves++;
    sfx('move');
    checkWin();
    drawPlay();
    return true;
  }

  function rotateTileAt(idx, delta = 90) {
    const g = ui && ui.game;
    if (!g || g.cfg.mode !== 'rotate' || g.won) return false;
    if (idx < 0 || idx >= g.cells) return false;
    g.rots[idx] = (g.rots[idx] + delta + 360) % 360;
    g.moves++;
    sfx(g.rots[idx] === 0 ? 'snap' : 'move');
    checkWin();
    drawPlay();
    return true;
  }

  function progressCount(g) {
    if (!g) return 0;
    if (g.cfg.mode === 'jigsaw') return g.jigsaw.filter((x) => x.placed).length;
    if (g.cfg.mode === 'rotate') return g.rots.filter((r) => r === 0).length;
    let ok = 0;
    for (let k = 0; k < g.cells - 1; k++) if (g.tiles[k] === k) ok++;
    return ok;
  }

  function checkWin() {
    const g = ui && ui.game;
    if (!g || g.won) return false;
    let done = false;
    if (g.cfg.mode === 'jigsaw') done = g.jigsaw.every((x) => x.placed);
    else if (g.cfg.mode === 'rotate') done = g.rots.every((r) => r === 0);
    else {
      done = true;
      for (let k = 0; k < g.cells - 1; k++) if (g.tiles[k] !== k) { done = false; break; }
      if (g.tiles[g.cells - 1] !== -1) done = false;
    }
    if (!done) return false;

    g.won = true;
    g.elapsed = (performance.now() - g.t0) / 1000;
    const rew = calcReward(g.cfg, g.hintsUsed, g.elapsed);
    g.reward = rew;
    sfx('win');

    // Kolikot ja pisteet peliin!
    const i = ui.owner;
    try {
      if (H.wallet?.earn) H.wallet.earn(i, rew.coins, 'Palapeli');
      else if (H.money?.add) H.money.add(i, rew.coins, 'Palapeli');
    } catch (e) {}
    try {
      const p = H.players && H.players[i];
      if (p) p.score = (p.score || 0) + rew.points;
      H.emit?.('puzzle', i, g.cfg.mode, rew.points, { pieces: g.pieces, pic: g.cfg.pic, coins: rew.coins });
      H.toast?.(i, `🧩 Palapeli valmis! +${rew.coins} kolikkoa · +${rew.points} p`);
    } catch (e) {}

    // Ennätykset localStorageen
    const st = loadStore();
    st.solved = (st.solved || 0) + 1;
    st.totalPoints = (st.totalPoints || 0) + rew.points;
    st.totalCoins = (st.totalCoins || 0) + rew.coins;
    const key = `${g.cfg.mode}_${g.pieces}`;
    const sec = Math.max(1, Math.round(g.elapsed));
    const isNewBest = !st.bestTimes[key] || sec < st.bestTimes[key];
    if (isNewBest) st.bestTimes[key] = sec;
    saveStore(st);

    const bwrap = ui.card.querySelector('#p318-bwrap');
    if (bwrap) {
      const wEl = document.createElement('div');
      wEl.className = 'p318-win';
      wEl.innerHTML = `
        <div class="p318-win-box">
          <div style="font-size:38px">🎉🧩🏆</div>
          <div style="font-size:22px;font-weight:900;margin:4px 0">Hienoa! Kuva on valmis!</div>
          <div style="font-size:15px;color:#fde68a;font-weight:800;margin:8px 0">
            +${rew.coins} kolikkoa · +${rew.points} pistettä
          </div>
          <div style="font-size:13px;color:#cbd5e1;margin-bottom:14px">
            Siirtoja: ${g.moves} · Aika: ${formatTime(g.elapsed)}${isNewBest ? ' · ⭐ Uusi ennätys!' : ''}
          </div>
          <div class="p318-row" style="justify-content:center">
            <button class="p318-btn primary" id="p318-again">🔁 Uusi palapeli</button>
            <button class="p318-btn" id="p318-done">✅ Takaisin kylään</button>
          </div>
        </div>
      `;
      bwrap.appendChild(wEl);
      wEl.querySelector('#p318-again').onclick = renderMenu;
      wEl.querySelector('#p318-done').onclick = close;
    }
    return true;
  }

  // ---------- Piirto (Board + Tray) ----------
  function drawPlay() {
    if (!ui || !ui.game) return;
    const g = ui.game;
    const prog = ui.card.querySelector('#p318-prog');
    if (prog) prog.textContent = `${progressCount(g)} / ${g.pieces}`;

    const cv = g.boardCv;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const W = cv.width, Hh = cv.height;
    const cw = W / g.cols, ch = Hh / g.rows;
    const sw = g.imgCv.width / g.cols, sh = g.imgCv.height / g.rows;

    ctx.clearRect(0, 0, W, Hh);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, W, Hh);

    if (g.preview || g.won) {
      ctx.drawImage(g.imgCv, 0, 0, W, Hh);
      if (g.preview && !g.won) {
        ctx.fillStyle = 'rgba(15,23,42,0.72)';
        ctx.fillRect(10, 10, 180, 28);
        ctx.fillStyle = '#fde68a'; ctx.font = 'bold 14px system-ui';
        ctx.fillText('👁️ Esikatselu päällä', 20, 29);
      }
      return;
    }

    if (g.cfg.mode === 'jigsaw') {
      // Haamukuva
      if (g.cfg.ghost !== 'off') {
        ctx.save();
        ctx.globalAlpha = g.cfg.ghost === 'on' ? 0.38 : 0.16;
        ctx.drawImage(g.imgCv, 0, 0, W, Hh);
        ctx.restore();
      }
      // Ruudukon ääriviivat
      ctx.strokeStyle = 'rgba(148,163,184,0.28)';
      ctx.lineWidth = g.cols >= 12 ? 0.8 : 1.3;
      for (let r = 0; r < g.rows; r++) {
        for (let c = 0; c < g.cols; c++) {
          const top = r > 0 ? -g.tabs.v[r - 1][c] : 0;
          const right = g.tabs.h[r][c];
          const bottom = g.tabs.v[r][c];
          const left = c > 0 ? -g.tabs.h[r][c - 1] : 0;
          traceJigsawCell(ctx, c * cw, r * ch, cw, ch, top, right, bottom, left);
          ctx.stroke();
        }
      }
      // Asetetut palat
      for (const it of g.jigsaw) {
        if (!it.placed) continue;
        const r = it.r, c = it.c;
        const top = r > 0 ? -g.tabs.v[r - 1][c] : 0;
        const right = g.tabs.h[r][c];
        const bottom = g.tabs.v[r][c];
        const left = c > 0 ? -g.tabs.h[r][c - 1] : 0;
        ctx.save();
        traceJigsawCell(ctx, c * cw, r * ch, cw, ch, top, right, bottom, left);
        ctx.clip();
        ctx.drawImage(g.imgCv, 0, 0, W, Hh);
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,255,255,0.25)';
        ctx.lineWidth = 1;
        traceJigsawCell(ctx, c * cw, r * ch, cw, ch, top, right, bottom, left);
        ctx.stroke();
      }
      // Vihjekorostus
      if (g.hintCell >= 0) {
        const hr = Math.floor(g.hintCell / g.cols), hc = g.hintCell % g.cols;
        ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 4;
        ctx.strokeRect(hc * cw + 2, hr * ch + 2, cw - 4, ch - 4);
      }
      // Kursori
      const kr = Math.floor(g.cursor / g.cols), kc = g.cursor % g.cols;
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3;
      ctx.strokeRect(kc * cw + 2, kr * ch + 2, cw - 4, ch - 4);
      // Vedettävä pala
      if (g.drag && g.drag.onBoard) {
        const it = g.jigsawById.get(g.drag.id);
        if (it && !it.placed) {
          ctx.save();
          ctx.translate(g.drag.bx, g.drag.by);
          ctx.rotate((it.rot * Math.PI) / 180);
          ctx.globalAlpha = 0.92;
          ctx.drawImage(g.imgCv, it.c * sw, it.r * sh, sw, sh, -cw / 2, -ch / 2, cw, ch);
          ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3;
          ctx.strokeRect(-cw / 2, -ch / 2, cw, ch);
          ctx.restore();
        }
      }
      drawTray(g);
    } else if (g.cfg.mode === 'sliding') {
      if (g.cfg.ghost !== 'off') {
        ctx.save();
        ctx.globalAlpha = g.cfg.ghost === 'on' ? 0.25 : 0.1;
        ctx.drawImage(g.imgCv, 0, 0, W, Hh);
        ctx.restore();
      }
      for (let idx = 0; idx < g.cells; idx++) {
        const tile = g.tiles[idx];
        const r = Math.floor(idx / g.cols), c = idx % g.cols;
        const x = c * cw, y = r * ch;
        if (tile < 0) {
          ctx.fillStyle = 'rgba(15,23,42,0.75)';
          ctx.fillRect(x + 1, y + 1, cw - 2, ch - 2);
          continue;
        }
        const sr = Math.floor(tile / g.cols), sc = tile % g.cols;
        ctx.drawImage(g.imgCv, sc * sw, sr * sh, sw, sh, x + 1, y + 1, cw - 2, ch - 2);
        ctx.strokeStyle = tile === idx ? 'rgba(74,222,128,0.65)' : 'rgba(255,255,255,0.45)';
        ctx.lineWidth = g.cols >= 12 ? 1 : 2;
        ctx.strokeRect(x + 1, y + 1, cw - 2, ch - 2);
        if (g.cfg.ghost === 'on' && g.cols <= 10) {
          ctx.fillStyle = 'rgba(15,23,42,0.72)';
          ctx.fillRect(x + 4, y + 4, 24, 18);
          ctx.fillStyle = '#fde68a'; ctx.font = 'bold 12px system-ui';
          ctx.fillText(String(tile + 1), x + 8, y + 17);
        }
      }
      if (g.hintCell >= 0) {
        const hr = Math.floor(g.hintCell / g.cols), hc = g.hintCell % g.cols;
        ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 4;
        ctx.strokeRect(hc * cw + 3, hr * ch + 3, cw - 6, ch - 6);
      }
      const kr = Math.floor(g.cursor / g.cols), kc = g.cursor % g.cols;
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3;
      ctx.strokeRect(kc * cw + 2, kr * ch + 2, cw - 4, ch - 4);
    } else {
      // Kääntöpeli
      for (let idx = 0; idx < g.cells; idx++) {
        const r = Math.floor(idx / g.cols), c = idx % g.cols;
        const x = c * cw, y = r * ch;
        const rot = g.rots[idx];
        ctx.save();
        ctx.translate(x + cw / 2, y + ch / 2);
        ctx.rotate((rot * Math.PI) / 180);
        ctx.drawImage(g.imgCv, c * sw, r * sh, sw, sh, -cw / 2 + 1, -ch / 2 + 1, cw - 2, ch - 2);
        ctx.restore();
        ctx.strokeStyle = rot === 0 ? 'rgba(74,222,128,0.5)' : 'rgba(255,255,255,0.45)';
        ctx.lineWidth = g.cols >= 12 ? 1 : 2;
        ctx.strokeRect(x + 1, y + 1, cw - 2, ch - 2);
      }
      const kr = Math.floor(g.cursor / g.cols), kc = g.cursor % g.cols;
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3;
      ctx.strokeRect(kc * cw + 2, kr * ch + 2, cw - 4, ch - 4);
    }
  }

  function drawTray(g) {
    const tcv = g.trayCv;
    if (!tcv) return;
    const ctx = tcv.getContext('2d');
    const W = tcv.width, Hh = tcv.height;
    ctx.clearRect(0, 0, W, Hh);
    ctx.fillStyle = '#111827'; ctx.fillRect(0, 0, W, Hh);

    const unp = g.jigsaw.filter((x) => !x.placed);
    const cols = 4, rows = 5;
    g.trayPerPage = cols * rows;
    const pages = Math.max(1, Math.ceil(unp.length / g.trayPerPage));
    if (g.trayPage >= pages) g.trayPage = pages - 1;
    const pl = ui.card.querySelector('#p318-page-lbl');
    if (pl) pl.textContent = `${g.trayPage + 1}/${pages} (${unp.length} jäljellä)`;

    const slice = unp.slice(g.trayPage * g.trayPerPage, (g.trayPage + 1) * g.trayPerPage);
    const cellW = W / cols, cellH = Hh / rows;
    const sw = g.imgCv.width / g.cols, sh = g.imgCv.height / g.rows;
    g.trayRects = [];

    slice.forEach((it, idx) => {
      const r = Math.floor(idx / cols), c = idx % cols;
      const x = c * cellW + 4, y = r * cellH + 4, w = cellW - 8, h = cellH - 8;
      g.trayRects.push({ id: it.id, x, y, w, h });
      ctx.save();
      ctx.translate(x + w / 2, y + h / 2);
      ctx.rotate((it.rot * Math.PI) / 180);
      ctx.drawImage(g.imgCv, it.c * sw, it.r * sh, sw, sh, -w / 2, -h / 2, w, h);
      ctx.restore();
      const sel = it.id === g.selected;
      ctx.strokeStyle = sel ? '#fbbf24' : (g.cfg.edgesFirst && it.isEdge ? '#38bdf8' : 'rgba(255,255,255,0.28)');
      ctx.lineWidth = sel ? 3.5 : 1.5;
      ctx.strokeRect(x, y, w, h);
    });
  }

  // ---------- Osoitin- ja kosketusohjaus ----------
  function canvasCoords(cv, ev) {
    const r = cv.getBoundingClientRect();
    return {
      x: ((ev.clientX - r.left) / Math.max(1, r.width)) * cv.width,
      y: ((ev.clientY - r.top) / Math.max(1, r.height)) * cv.height,
    };
  }

  function bindPlayPointer(g) {
    const bcv = g.boardCv;
    bcv.oncontextmenu = (ev) => {
      ev.preventDefault();
      if (g.cfg.mode === 'rotate') {
        const pt = canvasCoords(bcv, ev);
        const c = Math.floor(pt.x / (bcv.width / g.cols)), r = Math.floor(pt.y / (bcv.height / g.rows));
        rotateTileAt(r * g.cols + c, -90);
      } else if (g.cfg.mode === 'jigsaw') rotateSelectedJigsaw();
    };
    bcv.onpointerdown = (ev) => {
      if (g.won || ev.button === 2) return;
      const pt = canvasCoords(bcv, ev);
      const c = Math.max(0, Math.min(g.cols - 1, Math.floor(pt.x / (bcv.width / g.cols))));
      const r = Math.max(0, Math.min(g.rows - 1, Math.floor(pt.y / (bcv.height / g.rows))));
      const idx = r * g.cols + c;
      g.cursor = idx;
      if (g.cfg.mode === 'sliding') slideTileAt(idx);
      else if (g.cfg.mode === 'rotate') rotateTileAt(idx, 90);
      else if (g.cfg.mode === 'jigsaw' && g.selected >= 0) tryPlaceJigsaw(g.selected, r, c);
    };

    if (g.trayCv) {
      g.trayCv.onpointerdown = (ev) => {
        if (g.won) return;
        const pt = canvasCoords(g.trayCv, ev);
        const hit = (g.trayRects || []).find((rc) => pt.x >= rc.x && pt.x <= rc.x + rc.w && pt.y >= rc.y && pt.y <= rc.y + rc.h);
        if (!hit) return;
        if (g.selected === hit.id && g.cfg.rotation) {
          rotateSelectedJigsaw();
        } else {
          g.selected = hit.id;
          sfx('move');
          drawPlay();
        }
        g.drag = { id: hit.id, onBoard: false, bx: 0, by: 0 };
      };
      const onMove = (ev) => {
        if (!ui || !ui.game || !ui.game.drag) return;
        const br = bcv.getBoundingClientRect();
        if (ev.clientX >= br.left && ev.clientX <= br.right && ev.clientY >= br.top && ev.clientY <= br.bottom) {
          const pt = canvasCoords(bcv, ev);
          ui.game.drag.onBoard = true; ui.game.drag.bx = pt.x; ui.game.drag.by = pt.y;
          drawPlay();
        } else if (ui.game.drag.onBoard) {
          ui.game.drag.onBoard = false; drawPlay();
        }
      };
      const onUp = (ev) => {
        if (!ui || !ui.game || !ui.game.drag) return;
        const dr = ui.game.drag;
        ui.game.drag = null;
        if (dr.onBoard) {
          const pt = canvasCoords(bcv, ev);
          const c = Math.max(0, Math.min(g.cols - 1, Math.floor(pt.x / (bcv.width / g.cols))));
          const r = Math.max(0, Math.min(g.rows - 1, Math.floor(pt.y / (bcv.height / g.rows))));
          tryPlaceJigsaw(dr.id, r, c);
        }
        drawPlay();
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      const origClose = close;
      // Siivotaan pointer-kuuntelijat kun overlay poistuu (tarkistetaan ui.game)
      const cleanup = () => { window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); };
      ui.el.addEventListener('DOMNodeRemoved', cleanup, { once: true });
    }
  }

  // ---------- Näppäimistö & Peliohjain ----------
  function moveCursor(dx, dy) {
    const g = ui && ui.game;
    if (!g || g.won) return;
    if (g.cfg.mode === 'sliding') {
      // Nuolinäppäin liu'uttaa viereisen palan tyhjään ruutuun
      const emp = g.tiles.indexOf(-1);
      const er = Math.floor(emp / g.cols), ec = emp % g.cols;
      const tr = er - dy, tc = ec - dx;
      if (tr >= 0 && tr < g.rows && tc >= 0 && tc < g.cols) {
        slideTileAt(tr * g.cols + tc);
        g.cursor = emp;
      }
      return;
    }
    const r = Math.floor(g.cursor / g.cols), c = g.cursor % g.cols;
    const nr = (r + dy + g.rows) % g.rows, nc = (c + dx + g.cols) % g.cols;
    g.cursor = nr * g.cols + nc;
    drawPlay();
  }

  function actAtCursor() {
    const g = ui && ui.game;
    if (!g || g.won) return;
    const r = Math.floor(g.cursor / g.cols), c = g.cursor % g.cols;
    if (g.cfg.mode === 'jigsaw') tryPlaceJigsaw(g.selected, r, c);
    else if (g.cfg.mode === 'rotate') rotateTileAt(g.cursor, 90);
    else if (g.cfg.mode === 'sliding') slideTileAt(g.cursor);
  }

  function handlePlayKey(ev) {
    const code = ev.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Enter', 'KeyR', 'KeyH', 'KeyP'].includes(code)) {
      ev.preventDefault(); ev.stopPropagation();
    }
    if (code === 'ArrowUp') moveCursor(0, -1);
    else if (code === 'ArrowDown') moveCursor(0, 1);
    else if (code === 'ArrowLeft') moveCursor(-1, 0);
    else if (code === 'ArrowRight') moveCursor(1, 0);
    else if (code === 'Enter' || code === 'Space') actAtCursor();
    else if (code === 'KeyR') rotateSelectedJigsaw();
    else if (code === 'KeyH') useHint();
    else if (code === 'KeyP') { ui.game.preview = !ui.game.preview; drawPlay(); }
  }

  function tickPad(dt) {
    if (!ui || !H.padState) return;
    const st = H.padState(ui.owner);
    if (!st) return;
    const a = !!st.a, b = !!st.b, x = !!st.x, y = !!st.y;
    const dx = Math.abs(st.lx || 0) > 0.5 ? Math.sign(st.lx) : (st.right ? 1 : st.left ? -1 : 0);
    const dy = Math.abs(st.ly || 0) > 0.5 ? Math.sign(st.ly) : (st.down ? 1 : st.up ? -1 : 0);
    const p = ui.padPrev;

    if (b && !p.b) {
      if (ui.screen === 'play') renderMenu();
      else close();
    } else if (ui.screen === 'menu') {
      if (a && !p.a) startGame(ui.cfg);
    } else if (ui.screen === 'play' && ui.game && !ui.game.won) {
      if (a && !p.a) actAtCursor();
      if (y && !p.y) { if (ui.game.cfg.mode === 'jigsaw' && ui.game.cfg.rotation) rotateSelectedJigsaw(); else useHint(); }
      if (x && !p.x) { ui.game.preview = !ui.game.preview; drawPlay(); }
      if (dx !== 0 || dy !== 0) {
        if (dx !== p.dx || dy !== p.dy) { moveCursor(dx, dy); ui.padRep = 0.34; }
        else { ui.padRep -= dt; if (ui.padRep <= 0) { moveCursor(dx, dy); ui.padRep = 0.13; } }
      } else ui.padRep = 0;
    }
    ui.padPrev = { a, b, x, y, dx, dy };
  }

  // ---------- Kontekstivihje & Pelisilmukka ----------
  const KL = (i) => { try { return H.keyLabel?.(i, 'interact') || 'E'; } catch (e) { return 'E'; } };

  function nearStall(p) {
    if (!active || !p || p.moon || p._bodyId || p.car != null || p.rocket || p.pending) return false;
    return Math.hypot(p.pos.x - STALL.x, p.pos.z - (STALL.z + 2.2)) < 4.2;
  }

  function ctxLabel(p) {
    if (nearStall(p) && !isOpen()) return 'Avaa Palapelikoju';
    return null;
  }
  (H.ctxHints = H.ctxHints || []).push(ctxLabel);

  H.onStart(() => {
    active = !H.challenge;
    stallObj = null; emblemMesh = null;
    if (!active) return;
    setTimeout(() => { if (active) buildStall(); }, 120);
  });

  H.onStop(() => {
    active = false;
    close();
    stallObj = null; emblemMesh = null;
  });

  H.onUpdate((dt) => {
    if (emblemMesh) emblemMesh.rotation.y += dt * 1.1;
    if (ui) {
      tickPad(dt);
      return;
    }
    if (!active || !H.players) return;
    for (const p of H.players) {
      const i = p.index;
      if (nearStall(p) && !(p.lock && !p.lockHint) && !H.menuPad?.open) {
        H.hud?.(i, '<span style="background:#5f3dc4e6;color:#fff;padding:6px 10px;border-radius:10px;font-weight:800">🧩 Palapelikoju – paina ' + KL(i) + ': pelaa palapelejä</span>', 'pala318');
        try {
          if (H.pressed?.(i, 'interact')) { open(i); break; }
        } catch (e) {}
      } else {
        H.hud?.(i, '', 'pala318');
      }
    }
  });

  H.palapeli = {
    STALL,
    PICTURES,
    MODES,
    PRESETS,
    gridFor,
    calcReward,
    isSolvableSliding,
    open,
    close,
    isOpen,
    startGame,
    state: () => ui ? {
      owner: ui.owner,
      screen: ui.screen,
      cfg: { ...ui.cfg },
      game: ui.game ? {
        cols: ui.game.cols, rows: ui.game.rows, pieces: ui.game.pieces,
        moves: ui.game.moves, hintsUsed: ui.game.hintsUsed, won: ui.game.won,
        progress: progressCount(ui.game),
        tiles: ui.game.tiles ? ui.game.tiles.slice() : null,
        rots: ui.game.rots ? ui.game.rots.slice() : null,
        reward: ui.game.reward || calcReward(ui.game.cfg, ui.game.hintsUsed, ui.game.elapsed),
      } : null,
    } : null,
    // Testiapurit: ratkaise yksi pala tai koko peli laillisin siirroin
    slideTileAt,
    rotateTileAt,
    tryPlaceJigsaw,
    best: () => loadStore(),
    stallBuilt: () => !!stallObj,
  };
})();
