// planets315.js – 3.15: planeettojen sisältö: maisemasirotelma lohkoina (LOD), mielikuvitusolennot puhekuplineen,
// luolat (50–500 m) lapioineen ja aarteineen, reppu (tallentuu) + kodin aarrekaappi, sekä teemahauskuudet.
(function () {
  const H = window.HYYTE;
  if (!H) return;
  const T = () => H.THREE;
  const matC = new Map();
  const M = (c, e) => { const k = c + '|' + (e || 0); if (!matC.has(k)) matC.set(k, new (T().MeshStandardMaterial)({ color: c, roughness: 0.75, emissive: e ? c : 0, emissiveIntensity: e || 0 })); return matC.get(k); };
  const mesh = (geo, m, x, y, z, p) => { const o = new (T().Mesh)(geo, m); o.position.set(x, y, z); p && p.add(o); return o; };
  const sp = (r, c, x, y, z, p, e) => mesh(new (T().SphereGeometry)(r, 10, 8), M(c, e), x, y, z, p);
  const bx = (w, h, d, c, x, y, z, p, e) => mesh(new (T().BoxGeometry)(w, h, d), M(c, e), x, y, z, p);
  const cy = (rt, rb, h, c, x, y, z, p, e, seg = 10) => mesh(new (T().CylinderGeometry)(rt, rb, h, seg), M(c, e), x, y, z, p);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = L => L[Math.floor(Math.random() * L.length)];
  const KL = (i) => { try { return H.keyLabel(i, 'interact'); } catch (e) { return 'E'; } };
  const hud = (i, html) => { try { const pp = H.players && H.players[i]; if (pp) pp._p315on = !!html; H.hud(i, html ? `<span style="background:#1c2541e6;color:#fff;padding:6px 10px;border-radius:10px;font-weight:800">${html}</span>` : '', 'p315'); } catch (e) {} };
  const bodies = () => (H.bodies && H.bodies.list) || {};
  const onBody = (p) => p && p._bodyId && p._bodyId !== 'moon' && bodies()[p._bodyId] ? p._bodyId : null;

  // ---------------- olennot ----------------
  const CREATURES = {
    mercury: [{ id: 'kraatterikonna', name: 'Kraatterikonna', c: 0xffa94d, ears: true, lines: ['Täällä päivä kestää kauemmin kuin vuosi!', 'Varo, kivet ovat kuumia kuin pannu!', 'Kraatterit ovat meidän uima-altaita – ilman vettä.', 'Aurinko näyttää täältä kolme kertaa isommalta!'] }, { id: 'kuumasiili', name: 'Kuumasiili', c: 0xe8590c, spikes: true, lines: ['Yöllä täällä on −180 astetta, brrr!', 'Minä rullaan kraatterista toiseen!'] }],
    venus: [{ id: 'usvahiippari', name: 'Usvahiippari', c: 0xffd43b, wings: true, lines: ['Usva on niin paksua, etten näe omia varpaitani!', 'Täällä sataa happoa – onneksi minulla on sateenvarjoiho.', 'Venus pyörii takaperin, tiesitkö?'] }, { id: 'tulivuorivarsa', name: 'Tulivuorivarsa', c: 0xd9480f, horn: true, lines: ['Tulivuoria on täällä tuhansia!', 'Hirn-hirn! Kuuma maa kutittaa kavioita!'] }],
    mars: [{ id: 'punapupu', name: 'Punapupu', c: 0xc0392b, ears: true, lines: ['Punainen hiekka on ruostetta – ihan totta!', 'Olympus-vuori on kolme kertaa Mount Everestin korkuinen!', 'Täällä on kaksi pientä kuuta: Phobos ja Deimos.'] }, { id: 'polypyorre', name: 'Pölypyörrekissa', c: 0xe67e22, tail: true, lines: ['Pyörin kuin pölypyörre!', 'Mönkijät ovat minun kavereita!'] }],
    jupiter: [{ id: 'painopallero', name: 'Painopallero', c: 0xd35400, big: 1.4, lines: ['Uff! Täällä kaikki painaa kaksi ja puoli kertaa enemmän!', 'Suuri punainen pilkku on myrsky, joka on isompi kuin Maa!', 'Jupiterilla on yli 90 kuuta!'] }],
    saturn: [{ id: 'rengasrusakko', name: 'Rengasrusakko', c: 0xf4d03f, ring: true, lines: ['Renkaat ovat jäätä ja kiveä!', 'Saturnus kelluisi vedessä, jos löytyisi tarpeeksi iso amme!', 'Pyörin renkaassani – katso!'] }],
    uranus: [{ id: 'jaapingviini', name: 'Kylkipingviini', c: 0x48c9b0, wings: true, lines: ['Uranus pyörii kyljellään – siksi minäkin kävelen vinossa!', 'Täällä on tosi kylmää ja tuulista.', 'Uranuksen väri tulee metaanista.'] }],
    neptune: [{ id: 'myrskymetku', name: 'Myrskymetku', c: 0x3b5bdb, tail: true, lines: ['Täällä tuulee nopeimmin koko aurinkokunnassa!', 'Sanotaan, että syvällä sataa timantteja!', 'Yksi vuosi täällä kestää 165 Maan vuotta!'] }],
    europa: [{ id: 'jaakalaotus', name: 'Jääkalaötökkä', c: 0xa5d8ff, antenna: true, lines: ['Jään alla on valtava meri!', 'Kuulin, että jään alla voi asua jotain elävää…', 'Liu\'un jäällä kuin luistelija!'] }],
    titan: [{ id: 'metaanimato', name: 'Metaanimato', c: 0xe67e22, antenna: true, lines: ['Täällä järvissä on metaania, ei vettä!', 'Oranssi usva on paksumpaa kuin Maan ilma.', 'Titanilla voisi lentää käsiin kiinnitetyillä siivillä!'] }],
    sun: [{ id: 'liekkiliero', name: 'Liekkiliero', c: 0xffd43b, e: 0.8, spikes: true, lines: ['Pidä aurinkolasit päässä!', 'Pintaa on 5 500 astetta kuuma!', 'Auringon valolla kestää 8 minuuttia matkata Maahan.'] }],
  };
  // ---------------- aarteet ----------------
  const TREASURES = [
    { id: 'kraatterihelmi', name: 'Kraatterihelmi', e: '🔮', body: 'mercury' }, { id: 'aurinkokivi', name: 'Kuuma aurinkokivi', e: '🪨', body: 'mercury' }, { id: 'rautameteoriitti', name: 'Rautameteoriitti', e: '☄️', body: 'mercury' },
    { id: 'happokristalli', name: 'Happokristalli', e: '💎', body: 'venus' }, { id: 'usvapullo', name: 'Pullo keltaista usvaa', e: '🧪', body: 'venus' }, { id: 'laavalasi', name: 'Laavalasi', e: '🔶', body: 'venus' },
    { id: 'marsrobotti', name: 'Ikivanha minirobotti', e: '🤖', body: 'mars' }, { id: 'ruostepiikki', name: 'Ruosteinen piikkikivi', e: '🌵', body: 'mars' }, { id: 'jaannosvesi', name: 'Mars-jääpala', e: '🧊', body: 'mars' },
    { id: 'pilvipallo', name: 'Raidallinen pilvipallo', e: '🟠', body: 'jupiter' }, { id: 'myrskysilma', name: 'Myrskyn silmä -kivi', e: '🌀', body: 'jupiter' }, { id: 'raskaskolikko', name: 'Supraskas kolikko', e: '🪙', body: 'jupiter' },
    { id: 'rengasjaa', name: 'Renkaan jääsiru', e: '❄️', body: 'saturn' }, { id: 'rengasrengas', name: 'Kultainen minirengas', e: '💍', body: 'saturn' }, { id: 'kelluvakivi', name: 'Kelluva kivi', e: '🫧', body: 'saturn' },
    { id: 'vinokompassi', name: 'Vino kompassi', e: '🧭', body: 'uranus' }, { id: 'metaanijaa', name: 'Sininen metaanijää', e: '🔷', body: 'uranus' },
    { id: 'timanttipisara', name: 'Timanttipisara', e: '💠', body: 'neptune' }, { id: 'tuulikello', name: 'Myrskyn tuulikello', e: '🎐', body: 'neptune' },
    { id: 'jaafossiili', name: 'Outo jääfossiili', e: '🐚', body: 'europa' }, { id: 'merikuplapullo', name: 'Jäämeren kupla', e: '🫙', body: 'europa' },
    { id: 'oranssikide', name: 'Oranssi usvakide', e: '🟧', body: 'titan' }, { id: 'metaanisimpukka', name: 'Metaanisimpukka', e: '🦪', body: 'titan' },
    { id: 'tahtipolyhelmi', name: 'Tähtipölyhelmi', e: '✨', body: 'sun' }, { id: 'plasmapallo', name: 'Pikkuinen plasmapallo', e: '🟡', body: 'sun' },
    { id: 'avaruusmuna', name: 'Hehkuva avaruusmuna', e: '🥚', body: '*' }, { id: 'alieninhammas', name: 'Alienin maitohammas', e: '🦷', body: '*' }, { id: 'kosminenkello', name: 'Kosminen taskukello', e: '⏱️', body: '*' },
    { id: 'tahtikartta', name: 'Ikivanha tähtikartta', e: '🗺️', body: '*' }, { id: 'kultaraketti', name: 'Kultainen pienoisraketti', e: '🚀', body: '*', rare: true }, { id: 'kruunu', name: 'Avaruuskuninkaan kruunu', e: '👑', body: '*', rare: true },
  ];
  const TBY = Object.fromEntries(TREASURES.map(t => [t.id, t]));
  function rollTreasure(bodyId) {
    const L = TREASURES.filter(t => (t.body === bodyId || t.body === '*') && !t.reward && (!t.rare || Math.random() < 0.15));
    return pick(L.length ? L : TREASURES);
  }
  // ---------------- reppu (tallennus) ----------------
  // hyyte-reppu: { v:1, p: { "0": { aarteenId: määrä }, ... }, found: { "0": kokonaismäärä } }
  function bag() { const b = H.load('reppu', null); return b && b.v === 1 ? b : { v: 1, p: {}, found: {} }; }
  function addToBag(i, id) {
    const b = bag(); const m = b.p[i] || (b.p[i] = {}); m[id] = (m[id] || 0) + 1; b.found[i] = (b.found[i] || 0) + 1; H.save('reppu', b);
    try { H.emit?.('treasure', i, id); } catch (e) {}
    return m[id];
  }
  // 3.17: siirrot ilman 'löydetty'-laskuria (varasto, lahjat)
  function addRaw(i, id, n) { const b = bag(); const m = b.p[i] || (b.p[i] = {}); m[id] = (m[id] || 0) + (n || 1); H.save('reppu', b); return m[id]; }
  function removeFromBag(i, id, n) { n = n || 1; const b = bag(); const m = b.p[i] || {}; if (!((m[id] || 0) >= n)) return false; m[id] -= n; if (m[id] <= 0) delete m[id]; b.p[i] = m; H.save('reppu', b); return true; }
  const bagOf = i => Object.assign({}, bag().p[i] || {});
  const bagCount = i => Object.values(bagOf(i)).reduce((a, b) => a + b, 0);
  function openBag(i) {
    const m = bagOf(i), ids = Object.keys(m);
    const items = ids.length ? ids.map(id => { const t = TBY[id] || { e: '❓', name: id }; const b = bodies()[t.body]; return { id, html: `${t.e} <b>${t.name}</b> ×${m[id]} <small style="opacity:.75">${b ? '· ' + b.name : '· avaruus'}</small>` }; })
      : [{ id: 'none', html: 'Reppu on tyhjä – etsi aarteita planeettojen luolista!', disabled: true }];
    items.push({ id: 'close', html: '✅ Sulje reppu' });
    if (H.menuPad) H.menuPad.show({ owner: i, title: `🎒 Reppu – ${bagCount(i)} aarretta`, items, onSelect: () => {} });
  }

  // ---------------- planeetan rakennus ----------------
  const worlds = {}; // bodyId -> { chunks, creatures, caves, fun }
  const FUN = {
    mercury: [{ k: 'bounce', name: 'Kraatteritrampoliini', c: 0xffd43b, fact: 'Merkuriuksessa painovoima on pieni – pomppu lentää korkealle!' }, { k: 'info', name: 'Jättilämpömittari', c: 0xff6b6b, fact: 'Päivällä +430 °C, yöllä −180 °C!' }, { k: 'spin', name: 'Aurinkokello-karuselli', c: 0xffa94d, fact: 'Merkurius kiertää Auringon 88 päivässä.' }],
    venus: [{ k: 'bounce', name: 'Tulivuoripomppu', c: 0xd9480f, fact: 'Venuksessa on enemmän tulivuoria kuin millään muulla planeetalla.' }, { k: 'info', name: 'Happosadevarjo-kioski', c: 0xffe066, fact: 'Venuksen pilvet ovat rikkihappoa – varjo mukaan!' }, { k: 'geyser', name: 'Kaasugeysir', c: 0xf08c00, fact: 'Venus on aurinkokunnan kuumin planeetta: 465 °C.' }],
    mars: [{ k: 'spin', name: 'Pölypyörre', c: 0xe67e22, fact: 'Marsin pölypyörteet voivat olla kilometrin korkuisia!' }, { k: 'bounce', name: 'Olympus-minimäki', c: 0xc0392b, fact: 'Olympus Mons on aurinkokunnan korkein tulivuori (n. 22 km).' }, { k: 'info', name: 'Mönkijän jäljet', c: 0x868e96, fact: 'Oikeat mönkijät, kuten Perseverance, tutkivat Marsia juuri nyt!' }],
    jupiter: [{ k: 'spin', name: 'Suuren punaisen pilkun karuselli', c: 0xc92a2a, fact: 'Suuri punainen pilkku on myrsky, joka on raivonnut satoja vuosia.' }, { k: 'info', name: 'Jättivaaka', c: 0x495057, fact: 'Jos painat Maassa 30 kg, Jupiterissa painaisit noin 75 kg!' }, { k: 'geyser', name: 'Io-tulivuoren näköistaideteos', c: 0xffd43b, fact: 'Jupiterin kuu Io on täynnä tulivuoria.' }],
    saturn: [{ k: 'spin', name: 'Rengaskaruselli', c: 0xf4d03f, fact: 'Saturnuksen renkaat ovat 280 000 km leveät mutta vain kymmeniä metrejä paksut.' }, { k: 'bounce', name: 'Kelluva kumiankka', c: 0xffe066, fact: 'Saturnus on niin kevyt, että se kelluisi vedessä!' }, { k: 'info', name: 'Kuu-opaste: Titan', c: 0xe67e22, fact: 'Saturnuksella on yli 140 kuuta.' }],
    uranus: [{ k: 'spin', name: 'Kyljellään pyörivä karuselli', c: 0x48c9b0, fact: 'Uranus pyörii kyljellään – sitä on ehkä tönäissyt jättiläistörmäys.' }, { k: 'bounce', name: 'Jääpomppulinna', c: 0xa5d8ff, fact: 'Uranus on jääjättiläinen: −224 °C.' }, { k: 'info', name: 'Vino lipputanko', c: 0x868e96, fact: 'Uranuksella talvi voi kestää 21 vuotta!' }],
    neptune: [{ k: 'geyser', name: 'Myrskytuulitunneli', c: 0x748ffc, fact: 'Neptunuksen tuulet puhaltavat yli 2 000 km/h.' }, { k: 'spin', name: 'Sininen pyörremyrsky', c: 0x3b5bdb, fact: 'Neptunus löydettiin laskemalla, ennen kuin kukaan näki sitä!' }, { k: 'info', name: 'Timanttisadekyltti', c: 0xe7f5ff, fact: 'Syvällä Neptunuksessa voi sataa timantteja.' }],
    europa: [{ k: 'geyser', name: 'Vesigeysir', c: 0xa5d8ff, fact: 'Europan jään raoista voi suihkuta vettä avaruuteen.' }, { k: 'fish', name: 'Jääkalastusreikä', c: 0x1c7ed6, fact: 'Kukaan ei tiedä, mitä Europan meressä ui…' }, { k: 'bounce', name: 'Jäätrampoliini', c: 0xdbe4ee, fact: 'Europan pinta on sileämpää kuin minkään muun kappaleen.' }],
    titan: [{ k: 'fish', name: 'Metaanilampi', c: 0x8b5a2b, fact: 'Titanilla on järviä ja jokia – mutta nestemäistä metaania!' }, { k: 'bounce', name: 'Siipiloikka-alusta', c: 0xe67e22, fact: 'Titanilla ihminen voisi lentää siivillä, koska ilma on paksua ja painovoima pieni.' }, { k: 'info', name: 'Huygens-luotaimen muistomerkki', c: 0xadb5bd, fact: 'Huygens-luotain laskeutui Titanille vuonna 2005.' }],
    sun: [{ k: 'geyser', name: 'Plasmasuihkulähde', c: 0xffd43b, fact: 'Auringon pinnalta purkautuu valtavia plasmakaaria.' }, { k: 'spin', name: 'Auringonpilkkukaruselli', c: 0xe8590c, fact: 'Auringonpilkut ovat viileämpiä (ja tummempia) alueita.' }, { k: 'info', name: 'Aurinkoenergiapaneeli', c: 0x1c7ed6, fact: 'Aurinko on niin iso, että siihen mahtuisi miljoona Maata.' }],
  };
  // luolien pituudet (m), kolme per planeetta – vähintään 50, enintään 500, osa isoja (kammiot)
  const CAVE_LEN = { mercury: [60, 180, 320], venus: [90, 240, 450], mars: [50, 200, 500], jupiter: [120, 300, 480], saturn: [80, 260, 420], uranus: [70, 150, 380], neptune: [100, 280, 460], europa: [55, 160, 300], titan: [75, 220, 400], sun: [65, 190, 350] };
  const BODY_IDX = ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'europa', 'titan', 'sun'];
  const CAVE_X0 = -3200, CAVE_Z0 = 2000;
  const caveList = []; // { body, k, len, mouth:{x,z}, ix, iz0, built, root, shovel, items, digs }

  function creatureMesh(def) {
    const g = new (T().Group)(), s = def.big || 1;
    sp(0.55 * s, def.c, 0, 0.6 * s, 0, g, def.e);
    sp(0.16 * s, 0xffffff, -0.2 * s, 0.85 * s, 0.42 * s, g); sp(0.16 * s, 0xffffff, 0.2 * s, 0.85 * s, 0.42 * s, g);
    sp(0.08 * s, 0x111111, -0.2 * s, 0.86 * s, 0.56 * s, g); sp(0.08 * s, 0x111111, 0.2 * s, 0.86 * s, 0.56 * s, g);
    if (def.ears) { bx(0.12, 0.5, 0.08, def.c, -0.22 * s, 1.25 * s, 0, g); bx(0.12, 0.5, 0.08, def.c, 0.22 * s, 1.25 * s, 0, g); }
    if (def.horn) mesh(new (T().ConeGeometry)(0.1, 0.45, 8), M(0xfff3bf), 0, 1.25 * s, 0.25, g);
    if (def.antenna) { cy(0.02, 0.02, 0.5, 0x333333, -0.15, 1.3 * s, 0, g); cy(0.02, 0.02, 0.5, 0x333333, 0.15, 1.3 * s, 0, g); sp(0.07, 0xffe066, -0.15, 1.55 * s, 0, g, 0.8); sp(0.07, 0xffe066, 0.15, 1.55 * s, 0, g, 0.8); }
    if (def.wings) { const a = bx(0.7, 0.05, 0.35, def.c, -0.65 * s, 0.7 * s, -0.1, g); const b = bx(0.7, 0.05, 0.35, def.c, 0.65 * s, 0.7 * s, -0.1, g); g.userData.wings = [a, b]; }
    if (def.tail) { const t = cy(0.06, 0.12, 0.8, def.c, 0, 0.5 * s, -0.7 * s, g); t.rotation.x = 1.0; }
    if (def.spikes) for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; const c = mesh(new (T().ConeGeometry)(0.09, 0.35, 6), M(0x5c3d1e), Math.cos(a) * 0.4 * s, 0.95 * s, Math.sin(a) * 0.4 * s - 0.1, g); c.rotation.z = -Math.cos(a) * 0.6; c.rotation.x = Math.sin(a) * 0.6; }
    if (def.ring) { const r = mesh(new (T().TorusGeometry)(0.8 * s, 0.05, 6, 24), M(0xffe8cc, 0.3), 0, 0.6 * s, 0, g); r.rotation.x = Math.PI / 2.3; g.userData.ring = r; }
    for (const x of [-0.25, 0.25]) cy(0.08 * s, 0.1 * s, 0.25 * s, def.c, x * s, 0.12 * s, 0.1, g);
    return g;
  }
  function bubble(text) {
    if (H.makeBubble) { const b = H.makeBubble(text); b.material.depthTest = false; b.renderOrder = 999; return b; }
    const lab = H.makeLabel('💬 ' + text, { w: 1400, h: 150, size: 46, scale: 7.5, bg: '#ffffff', color: '#1c2541', border: '#1c2541' });
    lab.material.depthTest = false; lab.renderOrder = 999; return lab;
  }

  function scatter(id, W) {
    // tasaisesti levitetty maasto 8×3 lohkossa (sektori × rengas); jokainen lohko yhdistetään yhdeksi meshiksi/materiaali
    const b = bodies()[id], R = b.R, chunks = [];
    const ground = b.ground || 0x888888, acc = b.accent || 0x74c0fc;
    for (let ring = 0; ring < 4; ring++) for (let sec = 0; sec < 12; sec++) {
      const g = new (T().Group)(); g.name = 'p315-chunk';
      const r0 = 48 + ring * (R - 54) / 4, r1 = 48 + (ring + 1) * (R - 54) / 4 - 4;
      const n = 9 + ring * 4;
      let cx = 0, cz = 0;
      for (let k = 0; k < n; k++) {
        const a = (sec + Math.random()) / 12 * Math.PI * 2, r = rnd(r0, r1), x = b.mx + Math.cos(a) * r, z = b.mz + Math.sin(a) * r;
        cx += x; cz += z;
        const t = Math.random();
        if (t < 0.55) { const s = rnd(0.6, 2.4); const o = sp(s, ground, x, s * 0.25, z, g); o.scale.set(1, 0.55, rnd(0.8, 1.3)); }
        else if (t < 0.8) { const h = rnd(1, 3.5); mesh(new (T().ConeGeometry)(rnd(0.3, 0.7), h, 6), M(acc, 0.5), x, h / 2, z, g); }
        else { const s = rnd(3, 7); const o = sp(s, ground, x, 0.1, z, g); o.scale.y = 0.25; }
      }
      W.root.add(g);
      try { H.mergeStatic?.(g, new Set()); } catch (e) {}
      chunks.push({ g, x: cx / n, z: cz / n });
    }
    return chunks;
  }

  function buildPlanet(id, info) {
    if (worlds[id]) return;
    const b = bodies()[id]; if (!b) return;
    const W = worlds[id] = { id, root: new (T().Group)(), creatures: [], caves: [], fun: [], chunks: [] };
    W.root.name = 'p315-' + id; info.root.add(W.root);
    W.chunks = scatter(id, W);
    // olennot
    const defs = CREATURES[id] || [];
    const N = Math.max(8, Math.round(b.R / 45));
    for (let k = 0; k < N; k++) {
      const def = defs[k % defs.length]; if (!def) break;
      const c = { def, g: creatureMesh(def), x: 0, z: 0, yaw: rnd(0, 6.28), t: rnd(1, 4), state: 'roam', talkCd: 0, ph: rnd(0, 6) };
      const a = rnd(0, 6.28), r = k < 3 ? rnd(22, 45) : rnd(40, b.R - 20); c.x = b.mx + Math.cos(a) * r; c.z = b.mz + Math.sin(a) * r;
      c.g.position.set(c.x, 0, c.z); W.root.add(c.g); W.creatures.push(c);
    }
    // luolat: suuaukko kehällä eri suuntiin (ensimmäinen lähellä laskeutumispaikkaa)
    const lens = CAVE_LEN[id] || [60, 200, 400], bi = BODY_IDX.indexOf(id);
    lens.forEach((len, k) => {
      const ang = -Math.PI / 2 + k * 2.1 + 0.35, rr = k === 0 ? 55 : Math.min(b.R - 50, 140 + k * 110);
      const mx = b.mx + Math.cos(ang) * rr, mz = b.mz + Math.sin(ang) * rr;
      const cv = { body: id, k, len, mouth: { x: mx, z: mz }, yaw: Math.atan2(b.mx - mx, b.mz - mz), ix: CAVE_X0 - (bi * 3 + k) * 40, iz0: CAVE_Z0, big: len >= 250, root: null, items: [], digs: [] };
      // suuaukko: kiviholvi + musta aukko, kyltti ja lapio edessä
      const g = new (T().Group)();
      const arch = sp(5, (b.ground || 0x888888), 0, 0, 0, g); arch.scale.set(1.3, 0.9, 1.0);
      const hole = mesh(new (T().CircleGeometry)(2.4, 20), new (T().MeshStandardMaterial)({ color: 0x050505, roughness: 1 }), 0, 1.6, 4.4, g);
      const lab = H.makeLabel(`🕳️ Luola ${len} m`, { scale: 4.2, bg: '#343a40' }); lab.position.set(0, 6, 3); g.add(lab);
      g.position.set(mx, 0, mz); g.rotation.y = cv.yaw; W.root.add(g);
      const fx = Math.sin(cv.yaw), fz = Math.cos(cv.yaw);
      cv.entry = { x: mx + fx * 5.2, z: mz + fz * 5.2 };
      cv.shovelPos = { x: mx + fx * 7.5 + fz * 1.6, z: mz + fz * 7.5 - fx * 1.6 };
      cv.shovel = shovelMesh(); cv.shovel.position.set(cv.shovelPos.x, 0.15, cv.shovelPos.z); cv.shovel.rotation.z = Math.PI / 2; W.root.add(cv.shovel);
      try { cv.obs = H.obstacle(mx, mz, 3.6, 4); } catch (e) {}
      W.caves.push(cv); caveList.push(cv);
    });
    // teemahauskuudet
    (FUN[id] || []).forEach((f, k) => {
      const ang = Math.PI / 2 + k * 1.3 - 0.4, rr = 34 + k * 9;
      const x = b.mx + Math.cos(ang) * rr, z = b.mz + Math.sin(ang) * rr;
      const g = new (T().Group)();
      if (f.k === 'bounce') { cy(2.4, 2.4, 0.5, 0x212529, 0, 0.25, 0, g); cy(2.2, 2.2, 0.08, f.c, 0, 0.52, 0, g, 0.3, 24); }
      else if (f.k === 'spin') { cy(3, 3, 0.3, f.c, 0, 0.15, 0, g, 0.25, 24); cy(0.2, 0.2, 3, 0xdee2e6, 0, 1.5, 0, g); const top = cy(3.2, 0.3, 0.6, f.c, 0, 3.1, 0, g, 0.3, 16); g.userData.spin = top; }
      else if (f.k === 'geyser') { cy(1.6, 2, 0.6, 0x495057, 0, 0.3, 0, g); const jet = cy(0.5, 0.9, 6, f.c, 0, 3.3, 0, g, 0.7); jet.visible = false; g.userData.jet = jet; }
      else if (f.k === 'fish') { mesh(new (T().CircleGeometry)(2.6, 24), M(f.c, 0.2), 0, 0.06, 0, g).rotation.x = -Math.PI / 2; }
      else { bx(0.3, 3.2, 0.3, 0x868e96, 0, 1.6, 0, g); bx(2.6, 1.4, 0.2, f.c, 0, 3.0, 0, g, 0.25); }
      const lab = H.makeLabel(f.name, { scale: 5, w: 900, size: 54, bg: '#5f3dc4' }); lab.position.set(0, 4.8, 0); g.add(lab);
      g.position.set(x, 0, z); W.root.add(g);
      W.fun.push(Object.assign({ x, z, g, t: rnd(0, 4), cd: 0 }, f));
      if (f.k === 'info') try { H.obstacle(x, z, 0.6, 3); } catch (e) {}
    });
  }
  function shovelMesh() {
    const g = new (T().Group)();
    cy(0.05, 0.05, 1.3, 0x8b5a2b, 0, 0.65, 0, g); bx(0.4, 0.45, 0.05, 0xadb5bd, 0, 0, 0, g).position.set(0, -0.1, 0); bx(0.3, 0.06, 0.06, 0x8b5a2b, 0, 1.3, 0, g);
    g.name = 'p315-shovel'; return g;
  }

  // ---------------- luolan sisäosa ----------------
  // Luola on erillinen käytävä (x ≈ −3200 …), joka "menee planeetan sisään": syvyys kasvaa matkan mukana.
  function caveWidthAt(cv, d) { if (cv.big) { const m = d % 120; if (d > 40 && m > 70 && m < 110) return 18; } return d < 6 ? 7 : 6.5; }
  function inCave(cv, x, z) { const d = z - cv.iz0; if (d < -2 || d > cv.len) return false; return Math.abs(x - cv.ix) < caveWidthAt(cv, Math.max(0, d)) / 2 - 0.4; }
  function caveAt(x, z) { if (x > CAVE_X0 + 20 || x < CAVE_X0 - 30 * 40 || z < CAVE_Z0 - 10 || z > CAVE_Z0 + 520) return null; for (const cv of caveList) if (Math.abs(x - cv.ix) < 12 && z >= cv.iz0 - 4 && z <= cv.iz0 + cv.len + 2) return cv; return null; }
  H.outHooks = H.outHooks || [];
  H.outHooks.push((x, z) => { const cv = caveAt(x, z); if (!cv) return null; return !inCave(cv, x, z); });

  function buildCaveInterior(cv) {
    if (cv.root) return;
    const b = bodies()[cv.body], g = new (T().Group)(); g.name = 'p315-cave';
    const wall = b.ground || 0x6b5b4b;
    for (let d = -2; d < cv.len; d += 10) {
      const w = caveWidthAt(cv, d + 5), L = Math.min(10, cv.len - d);
      const zc = cv.iz0 + d + L / 2;
      bx(w + 2, 0.4, L, 0x3b2f2a, cv.ix, -0.2, zc, g);
      bx(1, 6, L, wall, cv.ix - w / 2 - 0.5, 3, zc, g); bx(1, 6, L, wall, cv.ix + w / 2 + 0.5, 3, zc, g);
      bx(w + 2, 0.6, L, 0x2a211d, cv.ix, 6.1, zc, g);
      if (Math.random() < 0.7) { const s = Math.random() < 0.5 ? -1 : 1; const h = rnd(0.5, 1.4); mesh(new (T().ConeGeometry)(0.25, h, 6), M(b.accent || 0x74c0fc, 0.9), cv.ix + s * (w / 2 - 0.2), h / 2, zc + rnd(-3, 3), g); }
    }
    bx(8, 6, 1, wall, cv.ix, 3, cv.iz0 + cv.len + 0.5, g);
    bx(8, 6, 1, wall, cv.ix, 3, cv.iz0 - 2.5, g);
    try { H.mergeStatic?.(g, new Set()); } catch (e) {}
    const ex = H.makeLabel('⬆️ Ulos luolasta', { scale: 4, bg: '#2b8a3e' }); ex.position.set(cv.ix, 4, cv.iz0); g.add(ex);
    const lamp = new (T().PointLight)(0xffe8b0, 2.5, 30, 1.5); lamp.position.set(cv.ix, 4.5, cv.iz0 + 4); g.add(lamp); cv.lamp = lamp;
    H.scene.add(g); cv.root = g;
  }
  function stockCave(cv) {
    // joka käynnillä uudet aarteet: näkyvät artefaktit + kaivettavat kohdat
    (cv.items || []).forEach(t => t.g.parent && t.g.parent.remove(t.g)); (cv.digs || []).forEach(t => t.g.parent && t.g.parent.remove(t.g));
    cv.items = []; cv.digs = [];
    const nI = 2 + Math.floor(cv.len / 120) + Math.floor(Math.random() * 2), nD = 2 + Math.floor(cv.len / 100);
    for (let k = 0; k < nI; k++) {
      const d = rnd(12, cv.len - 4), w = caveWidthAt(cv, d), x = cv.ix + rnd(-w / 2 + 1.2, w / 2 - 1.2), z = cv.iz0 + d;
      const g = new (T().Group)(); const gem = mesh(new (T().OctahedronGeometry)(0.45), M(pick([0xffd43b, 0xe599f7, 0x63e6be, 0x74c0fc, 0xff8787]), 0.9), 0, 1.0, 0, g);
      cy(0.5, 0.6, 0.4, 0x495057, 0, 0.2, 0, g); g.position.set(x, 0, z); cv.root.add(g);
      cv.items.push({ g, gem, x, z, t: rollTreasure(cv.body) });
    }
    for (let k = 0; k < nD; k++) {
      const d = rnd(8, cv.len - 3), w = caveWidthAt(cv, d), x = cv.ix + rnd(-w / 2 + 1, w / 2 - 1), z = cv.iz0 + d;
      const g = new (T().Group)(); const m = sp(0.9, 0x5c4033, 0, 0, 0, g); m.scale.y = 0.35; sp(0.12, 0xffffff, 0.2, 0.35, 0.1, g, 1); sp(0.1, 0xffe066, -0.25, 0.3, -0.15, g, 1);
      g.position.set(x, 0, z); cv.root.add(g); cv.digs.push({ g, x, z });
    }
  }
  const inside = []; // pelaaja -> cave
  function enterCave(p, cv) {
    buildCaveInterior(cv); stockCave(cv); cv.root.visible = true;
    inside[p.index] = cv; p._cave = cv;
    p.pos.set(cv.ix, 0.1, cv.iz0 + 2.5); p.yaw = Math.PI; p.vy = 0; p.speed = 0; p.enterLock = 0.4; p.camS = null;
    H.toast(p.index, `🕳️ Luola ${cv.len} m – etsi aarteita!${p._shovel ? ' Kaiva lapiolla ✨-kohdista.' : ''}`);
  }
  function leaveCave(p) {
    const cv = inside[p.index]; if (!cv) return; inside[p.index] = null; p._cave = null;
    const fx = Math.sin(cv.yaw), fz = Math.cos(cv.yaw);
    p.pos.set(cv.mouth.x + fx * 9, 0.1, cv.mouth.z + fz * 9); p.yaw = Math.atan2(fx, fz); p.enterLock = 0.4; p.camS = null;
    if (!inside.some(c => c === cv) && cv.root) cv.root.visible = false;
    H.toast(p.index, `☀️ Ulkona! 🎒 Repussa ${bagCount(p.index)} aarretta`);
  }
  function setShovel(p, on) {
    p._shovel = !!on;
    let m = p.group && p.group.getObjectByName('p315-held-shovel');
    if (on && p.group && !m) { m = shovelMesh(); m.name = 'p315-held-shovel'; m.scale.setScalar(0.55); m.position.set(0.45, 0.2, -0.2); m.rotation.x = 0.4; p.group.add(m); }
    if (m) m.visible = !!on;
  }

  // ---------------- päivitys ----------------
  let lodT = 0;
  function tick(dt) {
    dt = Math.min(dt || 0.016, 0.1);
    const players = H.players || [];
    const active = new Set();
    for (const p of players) { const id = onBody(p); if (id) active.add(id); else if (p && (p._shovel || inside[p.index])) { inside[p.index] = null; p._cave = null; setShovel(p, false); } }
    // 3.15.1: planeetan vihje ei jää päälle Maahan/Kuuhun palattaessa
    for (const p of players) if (p && p._p315on && !onBody(p) && !p._p315cab) { hud(p.index, ''); }
    lodT -= dt;
    for (const id of active) {
      const W = worlds[id]; if (!W) continue;
      const ps = players.filter(p => onBody(p) === id);
      // LOD: kaukaiset lohkot piiloon (renderöinti pysyy kevyenä isollakin kartalla)
      if (lodT <= 0) for (const c of W.chunks) c.g.visible = ps.some(p => !inside[p.index] && Math.hypot(p.pos.x - c.x, p.pos.z - c.z) < 230);
      tickCreatures(W, ps, dt); tickFun(W, ps, dt);
      for (const p of ps) tickPlayer(W, p, dt);
    }
    if (lodT <= 0) lodT = 0.4;
  }
  // 3.16: kuplan irrotus olennosta maailman juureen; jäljellä oleva aika kuluu siellä
  function dropBub(c) { if (c.bub) { c.bub.parent && c.bub.parent.remove(c.bub); c.bub = null; } if (c.lb) { c.lb.s.parent && c.lb.s.parent.remove(c.lb.s); c.lb = null; } }
  function detachBub(W, c) {
    if (!c.bub) return;
    const s = c.bub; s.parent && s.parent.remove(c.bub); c.bub = null;
    s.position.set(c.x, 2.6 * (c.def.big || 1) + 0.3, c.z);
    W.root.add(s); c.lb = { s, t: Math.max(2.5, (c.bubDur || 7) - (c.bubDur ? Math.min(4.5, c.bubDur * 0.55) : 3.4)) };
  }
  function tickCreatures(W, ps, dt) {
    const b = bodies()[W.id];
    for (const c of W.creatures) {
      c.ph += dt; c.talkCd -= dt;
      if (c.lb) { c.lb.t -= dt; if (c.lb.t <= 0) { c.lb.s.parent && c.lb.s.parent.remove(c.lb.s); c.lb = null; } }
      if (c.state === 'gone') { c.t -= dt; if (c.t <= 0) { const a = rnd(0, 6.28), r = rnd(30, b.R - 20); c.x = b.mx + Math.cos(a) * r; c.z = b.mz + Math.sin(a) * r; c.state = 'roam'; c.g.visible = true; c.talkCd = 4; } continue; }
      if (!ps.some(p => !inside[p.index] && Math.hypot(p.pos.x - c.x, p.pos.z - c.z) < 120)) continue; // kaukana: ei päivitetä
      let sp = 1.2;
      if (c.state === 'talk') {
        c.t -= dt; sp = 0;
        const p = c.who; if (p) c.yaw = Math.atan2(p.pos.x - c.x, p.pos.z - c.z);
        if (c.t <= 0) { if (c.who && c.who._pw317 && c.who._pw317.friend) { c.state = 'roam'; c.t = 2; c.talkCd = 7; detachBub(W, c); } else { c.state = 'flee'; c.t = 3.2; detachBub(W, c); } } // 3.16: kupla jää paikalleen, ei lennä olennon mukana
      } else if (c.state === 'flee') {
        c.t -= dt; sp = 9; const p = c.who; if (p) c.yaw = Math.atan2(c.x - p.pos.x, c.z - p.pos.z);
        if (c.t <= 0) { c.state = 'gone'; c.g.visible = false; c.t = rnd(18, 35); dropBub(c); continue; }
      } else {
        c.t -= dt; if (c.t <= 0) { c.t = rnd(2, 5); c.yaw += rnd(-1.5, 1.5); }
        { const fp = ps.find(p => p._pw317 && p._pw317.friend && !inside[p.index] && Math.hypot(p.pos.x - c.x, p.pos.z - c.z) < 16); if (fp) { const dd = Math.hypot(fp.pos.x - c.x, fp.pos.z - c.z); if (dd > 3) { c.yaw = Math.atan2(fp.pos.x - c.x, fp.pos.z - c.z); sp = 2.4; } else sp = 0; } } // 3.17: Kissan kulkunen – otukset tulevat luo
        if (c.talkCd <= 0) for (const p of ps) {
          if (inside[p.index] || Math.hypot(p.pos.x - c.x, p.pos.z - c.z) > (p._pw317 && p._pw317.friend ? 6.5 : 5)) continue;
          c.state = 'talk'; c.who = p; c.talkCd = 8;
          const line = pick(c.def.lines); c.said = line;
          dropBub(c);
          c.bubDur = H.bubbleTime ? H.bubbleTime(line) : 7; c.t = Math.min(4.5, c.bubDur * 0.55);
          c.bub = bubble(`${c.def.name}: ${line}`); c.bub.position.set(0, 2.6 * (c.def.big || 1), 0); c.g.add(c.bub);
          try { H.beep?.(880, 0.08, 'sine', 0.04); } catch (e) {}
          break;
        }
      }
      if (sp) {
        let nx = c.x + Math.sin(c.yaw) * sp * dt, nz = c.z + Math.cos(c.yaw) * sp * dt;
        if (Math.hypot(nx - b.mx, nz - b.mz) > b.R - 6) { c.yaw = Math.atan2(b.mx - c.x, b.mz - c.z); nx = c.x; nz = c.z; }
        c.x = nx; c.z = nz;
      }
      c.g.position.set(c.x, Math.abs(Math.sin(c.ph * (sp > 2 ? 14 : 5))) * 0.25, c.z); c.g.rotation.y = c.yaw;
      const wg = c.g.userData.wings; if (wg) wg.forEach((m, k) => { m.rotation.z = (k ? -1 : 1) * Math.sin(c.ph * 10) * 0.4; });
      if (c.g.userData.ring) c.g.userData.ring.rotation.z += dt * 2;
    }
  }
  function tickFun(W, ps, dt) {
    for (const f of W.fun) {
      f.t += dt; f.cd -= dt;
      if (f.g.userData.spin) f.g.userData.spin.rotation.y += dt * 1.5;
      if (f.g.userData.jet) f.g.userData.jet.visible = (f.t % 6) < 1.6;
      for (const p of ps) {
        if (inside[p.index] || p.car != null) continue;
        const d = Math.hypot(p.pos.x - f.x, p.pos.z - f.z);
        if (f.k === 'bounce' && d < 2.3 && p.pos.y < 0.9 && (p.vy || 0) <= 0.5) { p.vy = 15; p.grounded = false; p.air = 'jump'; if (f.cd <= 0) { H.toast(p.index, `🤸 ${f.name}! ${f.fact}`); f.cd = 6; } try { H.emit?.('p315fun', p.index, f.k); } catch (e) {} }
        else if (f.k === 'spin' && d < 3) { p.yaw += dt * 2.5; if (f.cd <= 0) { H.toast(p.index, `🌀 ${f.name}! ${f.fact}`); f.cd = 6; try { H.emit?.('p315fun', p.index, f.k); } catch (e) {} } }
        else if (f.k === 'geyser' && d < 1.9 && (f.t % 6) < 1.6 && p.pos.y < 1) { p.vy = 18; p.grounded = false; p.air = 'jump'; if (f.cd <= 0) { H.toast(p.index, `💨 ${f.name}! ${f.fact}`); f.cd = 6; } try { H.emit?.('p315fun', p.index, f.k); } catch (e) {} }
      }
    }
  }
  function nearFun(W, p, kinds, r) { return W.fun.find(f => kinds.includes(f.k) && Math.hypot(p.pos.x - f.x, p.pos.z - f.z) < r); }
  function tickPlayer(W, p, dt) {
    const i = p.index, cv = inside[i];
    const press = () => { try { return H.pressed(i, 'interact'); } catch (e) { return false; } };
    if (cv) {
      const d = p.pos.z - cv.iz0, depth = Math.round(d * 0.4);
      if (cv.lamp) cv.lamp.position.set(p.pos.x, 4.5, p.pos.z);
      if (p._digT > 0) {
        p._digT -= dt; p.lock = true; p.lockHint = '⛏️ Kaivetaan…';
        if (p._digT <= 0) { p.lock = false; p.lockHint = null; const t = rollTreasure(cv.body); addToBag(i, t.id); H.toast(i, `✨ Kaivoit aarteen: ${t.e} ${t.name}! 🎒`); }
        return;
      }
      const it = cv.items.find(t => Math.hypot(p.pos.x - t.x, p.pos.z - t.z) < 1.8);
      const dg = cv.digs.find(t => Math.hypot(p.pos.x - t.x, p.pos.z - t.z) < 1.7);
      cv.items.forEach(t => { t.gem.rotation.y += dt * 2; t.gem.position.y = 1 + Math.sin(t.gem.rotation.y) * 0.15; });
      let msg = `🕳️ Luola ${cv.len} m · syvyys −${depth} m · 🎒 ${bagCount(i)}`;
      if (d < 3) msg = `⬆️ Paina ${KL(i)}: ulos luolasta`;
      else if (it) msg = `✨ Paina ${KL(i)}: ota aarre!`;
      else if (dg) msg = p._shovel ? `⛏️ Paina ${KL(i)}: kaiva lapiolla!` : '⛏️ Tähän tarvitaan lapio – se on luolan suulla.';
      hud(i, msg);
      if (press()) {
        if (d < 3) leaveCave(p);
        else if (it) { cv.items.splice(cv.items.indexOf(it), 1); it.g.parent && it.g.parent.remove(it.g); addToBag(i, it.t.id); H.toast(i, `🎒 Löysit: ${it.t.e} ${it.t.name}!`); }
        else if (dg && p._shovel) { cv.digs.splice(cv.digs.indexOf(dg), 1); dg.g.parent && dg.g.parent.remove(dg.g); p._digT = 1.2; }
      }
      return;
    }
    // pinnalla: luolan suu ja lapio
    let msg = '';
    const cvN = W.caves.find(c => Math.hypot(p.pos.x - c.entry.x, p.pos.z - c.entry.z) < 3.2);
    const shN = W.caves.find(c => c.shovel.visible && Math.hypot(p.pos.x - c.shovelPos.x, p.pos.z - c.shovelPos.z) < 2);
    const fishN = nearFun(W, p, ['fish', 'info'], 3.2);
    // 3.15.1: näytä vain lähin toiminto (lapio / luola / kalastus-info), ei kaikkia kerralla
    const dd = (o) => Math.hypot(p.pos.x - o.x, p.pos.z - o.z);
    const cand = [];
    if (shN && !p._shovel) cand.push({ d: dd(shN.shovelPos), k: 'sh' });
    if (cvN) cand.push({ d: dd(cvN.entry), k: 'cv' });
    if (fishN) cand.push({ d: dd(fishN), k: 'fi' });
    cand.sort((a, b) => a.d - b.d);
    const top = cand[0] && cand[0].k;
    if (top === 'sh') msg = `🪏 Paina ${KL(i)}: ota lapio mukaan`;
    else if (top === 'cv') msg = `🕳️ Paina ${KL(i)}: mene luolaan (${cvN.len} m)`;
    else if (top === 'fi') msg = fishN.k === 'fish' ? `🎣 Paina ${KL(i)}: ${fishN.name} – kalasta!` : `ℹ️ Paina ${KL(i)}: lue – ${fishN.name}`;
    else { const pf = nearFun(W, p, ['bounce', 'spin', 'geyser'], 3.5); if (pf) msg = `🎪 ${pf.name}`; }
    hud(i, msg);
    if (msg && press()) {
      if (top === 'sh') { setShovel(p, true); shN.shovel.visible = false; setTimeout(() => { shN.shovel.visible = true; }, 3000); H.toast(i, '🪏 Lapio mukana! Kaiva luolassa ✨-kohdista.'); }
      else if (top === 'cv') enterCave(p, cvN);
      else if (top === 'fi' && fishN.k === 'fish') { if (Math.random() < 0.3) { const t = rollTreasure(W.id); addToBag(i, t.id); H.toast(i, `🎣 Nappasi! Saalis: ${t.e} ${t.name} 🎒`); } else H.toast(i, `🎣 ${pick(['Plop… ei mitään.', 'Joku nykäisi siimaa – mutta karkasi!', 'Saalis: vanha avaruussukka. Heität sen takaisin.'])} ${fishN.fact}`); }
      else if (top === 'fi') H.toast(i, `ℹ️ ${fishN.name}: ${fishN.fact}`);
    }
  }

  // ---------------- kodin aarrekaappi ----------------
  let cabinets = [];
  function buildCabinets() {
    cabinets = [];
    try {
      (H.homes?.list?.() || []).forEach((h) => {
        const x = h.x - 0.8, z = h.z + 14.5, g = new (T().Group)(); // 3.15: kauempana kotiraketista (sen E-alue 3 m)
        bx(1.6, 1.8, 0.6, 0x8b5a2b, 0, 0.9, 0, g); bx(1.4, 0.06, 0.5, 0xffe066, 0, 1.2, 0.05, g, 0.6); bx(1.4, 0.06, 0.5, 0xffe066, 0, 0.6, 0.05, g, 0.6);
        const lab = H.makeLabel('🏆 Aarrekaappi', { scale: 3, bg: '#5f3dc4' }); lab.position.set(0, 2.5, 0); g.add(lab);
        H.addObject(g, x, 0, z); const o = H.obstacle(x, z, 0.7, 1.8);
        cabinets.push({ i: h.i, x, z, g, o });
      });
    } catch (e) { console.warn('p315 cabinets', e); }
  }
  function tickHome(dt) {
    if (H.treasure317) return; // 3.17: kodin aarrevarastot hoitaa treasure317.js
    for (const p of H.players || []) {
      if (!p || onBody(p) || p.moon || p.car != null || p.lock) continue;
      const c = cabinets.find(c => Math.hypot(p.pos.x - c.x, p.pos.z - c.z) < 2.3);
      if (!c) { if (p._p315cab) { hud(p.index, ''); p._p315cab = false; } continue; }
      p._p315cab = true;
      hud(p.index, `🎒 Paina ${KL(p.index)}: avaa reppu / aarrekaappi (${bagCount(p.index)} aarretta)`);
      try { if (H.pressed(p.index, 'interact')) openBag(p.index); } catch (e) {}
    }
  }

  H.on('bodyBuilt', (id, info) => { try { buildPlanet(id, info); } catch (e) { console.warn('planets315', id, e); } });
  H.onStart(() => { setTimeout(buildCabinets, 200); });
  H.onUpdate((dt) => { try { tick(dt); tickHome(dt); } catch (e) { console.warn('planets315 tick', e); } });
  H.onStop(() => {
    for (const id of Object.keys(worlds)) delete worlds[id];
    caveList.forEach(cv => { if (cv.root && cv.root.parent) cv.root.parent.remove(cv.root); }); caveList.length = 0; inside.length = 0; cabinets = [];
  });
  H.planets315 = {
    CREATURES, TREASURES, TBY, FUN, CAVE_LEN, worlds: () => worlds, caves: (id) => caveList.filter(c => !id || c.body === id),
    enterCave: (i, cv) => enterCave(H.players[i], cv), leaveCave: (i) => leaveCave(H.players[i]), inCave: (i) => inside[i] || null,
    setShovel: (i, on) => setShovel(H.players[i], on), openBag, bag: bagOf, bagCount, addToBag, addRaw, removeFromBag, cabinets: () => cabinets,
    creatureCount: () => Object.values(CREATURES).reduce((a, L) => a + L.length, 0),
  };
})();
