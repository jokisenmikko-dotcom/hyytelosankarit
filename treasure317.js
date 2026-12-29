// treasure317.js – 3.17: aarremekaniikka kuntoon.
//  • Kodin aarrearkku, aarrekaappi ja aarrehylly: aarteita voi jättää ja ottaa takaisin (näkyvät esineinä, tallentuvat)
//  • Yllätyslahjat kaverille (toinen pelaaja): paketti aukeaa kaverin ruudulla
//  • Voimat: kun aarre on repussa, siitä saa erikoiskyvyn (ei nälkää, painottomuus, vauhti, tähtivalo, kissanystävä, magneetti, tuplakolikot)
//  • Aarrepussin pääsy: pidä Käytä-nappia pohjassa (0,9 s) tai lompakon 🎒-nappi
(function () {
  const H = window.HYYTE;
  if (!H) return;
  const T = () => H.THREE;
  const KL = (i, a) => { try { return H.keyLabel(i, a || 'interact'); } catch (e) { return 'E'; } };
  const P = () => H.planets315;
  const tby = (id) => (P() && P().TBY && P().TBY[id]) || (P() && P().TREASURES.find(t => t.id === id)) || { e: '❓', name: id };

  // ---------------- voimat ----------------
  // aarteen id -> voima. Voima on päällä kun aarretta on KANTAMASSA (repussa); varastoitu aarre ei anna voimaa.
  const POWERS = {
    avaruusmuna:   { id: 'nalka',   icon: '🍽️', name: 'Ei nälkää',      desc: 'Hehkuva avaruusmuna pitää vatsan täynnä – nälkä ei tule lainkaan, vaikka juoksisit koko päivän.' },
    kelluvakivi:   { id: 'paino',   icon: '🫧', name: 'Painottomuus',   desc: 'Kelluva kivi nostaa sinut kevyeksi: hypyt ovat korkeita ja leijuvia, ja putoat hitaasti kuin höyhen.' },
    tuulikello:    { id: 'vauhti',  icon: '💨', name: 'Tuulenvauhti',   desc: 'Myrskyn tuulikello puhaltaa vauhtia jalkoihin: juokset ja kävelet 25 % nopeammin.' },
    plasmapallo:   { id: 'valo',    icon: '🔆', name: 'Tähtivalo',      desc: 'Plasmapallo hehkuu mukanasi: luolat valaistuvat kirkkaiksi ja yöllä näet kauemmas.' },
    kissankello:   { id: 'ystava',  icon: '🐱', name: 'Kissanystävä',   desc: 'Kissan kulkunen kilisee: planeettojen otukset eivät pelkää sinua, vaan tulevat luo juttelemaan eivätkä pakene.' },
    rautameteoriitti: { id: 'magneetti', icon: '🧲', name: 'Aarremagneetti', desc: 'Rautameteoriitti vetää luolan aarteita puoleensa: ne liukuvat luoksesi ja hyppäävät reppuun itse.' },
    rengasrengas:  { id: 'kolikko', icon: '🪙', name: 'Onnenrengas',    desc: 'Kultainen minirengas tuo onnea: maasta poimimasi kolikot ovat tuplia.' },
  };
  const powerOf = (id) => POWERS[id] || null;
  function powersOfBag(i) {
    const m = P() ? P().bag(i) : {}; const out = [];
    for (const id of Object.keys(m)) if (m[id] > 0 && POWERS[id]) out.push({ treasure: id, ...POWERS[id] });
    return out;
  }

  // ---------------- varasto (arkku/kaappi/hylly), per koti ----------------
  // hyyte-varasto317: { v:1, h: { "0": { chest:{id:n}, cabinet:{id:n}, shelf:{id:n} } } }
  const CAP = { chest: 60, cabinet: 12, shelf: 8 };
  const NAMES = { chest: '📦 Aarrearkku', cabinet: '🏆 Aarrekaappi', shelf: '📚 Aarrehylly' };
  function vault() { const v = H.load('varasto317', null); return v && v.v === 1 && v.h ? v : { v: 1, h: {} }; }
  function slotOf(home, kind) { const v = vault(); const h = v.h[home] || {}; return Object.assign({}, h[kind] || {}); }
  const countOf = (m) => Object.values(m).reduce((a, b) => a + b, 0);
  function writeSlot(home, kind, m) { const v = vault(); const h = v.h[home] || (v.h[home] = {}); h[kind] = m; H.save('varasto317', v); }
  /** Siirto reppu -> varasto. Atominen: jos ei mahdu, mitään ei tapahdu. */
  function deposit(i, home, kind, id) {
    const Pl = P(); if (!Pl) return false;
    const m = slotOf(home, kind); if (countOf(m) >= CAP[kind]) return false;
    if (!Pl.removeFromBag(i, id)) return false;
    m[id] = (m[id] || 0) + 1; writeSlot(home, kind, m); refreshDisplay(home); return true;
  }
  function withdraw(i, home, kind, id) {
    const Pl = P(); if (!Pl) return false;
    const m = slotOf(home, kind); if (!(m[id] > 0)) return false;
    m[id]--; if (m[id] <= 0) delete m[id]; writeSlot(home, kind, m); Pl.addRaw(i, id, 1); refreshDisplay(home); return true;
  }

  // ---------------- lahjat ----------------
  const nameOf = (q) => (q && (q.name || q.nick)) || ('Pelaaja ' + ((q ? q.index : 0) + 1));
  const friends = (i) => (H.players || []).filter(q => q && q.index !== i && !q.pending);
  const GIFT_MSG = ['Yllätys! 🎉', 'Hurraa, lahja! 🥳', 'Vau, mitä paketista paljastuu? ✨', 'Sinulla on hyvä kaveri! 💜', 'Kiitos ei tarvita – kuka arvaa kuka antoi? 🎈'];
  function gift(i, to, id) {
    const Pl = P(); const q = H.players[to]; if (!Pl || !q || to === i || q.pending) return false;
    if (!Pl.removeFromBag(i, id)) return false;
    Pl.addRaw(to, id, 1);
    const t = tby(id), pw = powerOf(id);
    H.toast(i, '🎁 Annoit lahjan: ' + t.e + ' ' + t.name + ' → ' + nameOf(q));
    showGift(to, i, id);
    try { H.emit?.('gift317', i, to, id); } catch (e) {}
    return true;
  }
  function showGift(to, from, id) {
    try {
      const vp = document.querySelector('.stage .vp.v' + to) || document.querySelector('.stage'); if (!vp) return;
      const t = tby(id), pw = powerOf(id), f = H.players[from];
      const el = document.createElement('div'); el.className = 'gift317'; el.dataset.gift = id;
      el.innerHTML = '<span class="box">🎁</span><span class="it">' + t.e + '</span><div class="msg">' + GIFT_MSG[Math.floor(Math.random() * GIFT_MSG.length)] + '</div><div><b>' + nameOf(f) + '</b> antoi sinulle lahjan:</div><div style="font-size:24px">' + t.e + ' ' + t.name + '</div>' + (pw ? '<small>' + pw.icon + ' Voima: ' + pw.name + ' – ' + pw.desc + '</small>' : '');
      vp.appendChild(el);
      // 0,9 s pomppua → paketti aukeaa
      setTimeout(() => { el.classList.add('open'); try { H.beep(880, 0.12, 'triangle', 0.06); setTimeout(() => H.beep(1175, 0.15, 'triangle', 0.06), 120); } catch (e) {} }, 900);
      try { H.beep(523, 0.1, 'triangle', 0.05); } catch (e) {}
      setTimeout(() => el.remove(), 6400);
    } catch (e) { console.warn('gift317', e); }
  }

  // ---------------- valikot ----------------
  const tLine = (id, n, extra) => { const t = tby(id), pw = powerOf(id); return t.e + ' <b>' + t.name + '</b>' + (n != null ? ' ×' + n : '') + (pw ? ' <span style="background:#5f3dc4;border-radius:8px;padding:0 6px;font-size:12px">' + pw.icon + ' ' + pw.name + '</span>' : '') + (extra || ''); };
  function bagList(i) { const m = P().bag(i); return Object.keys(m).filter(id => m[id] > 0).sort(); }
  let curMenu = null;
  /** st: { f?: furniture, view, idx, item } */
  function menu(i, st) {
    const Pl = P(); if (!Pl || !H.menuPad) return;
    st = Object.assign({ view: 'top', idx: 0 }, st);
    const f = st.f, bagN = Pl.bagCount(i), items = [];
    let title = '🎒 Reppu – ' + bagN + ' aarretta';
    const own = f ? f.home === i : true;
    const go = (v, o) => () => menu(i, Object.assign({}, st, { view: v, idx: 0, item: null }, o || {}));
    const again = (o) => menu(i, Object.assign({}, st, o || {}));
    const cats = H.cats316 && H.cats316.total && H.cats316.total() ? '  ·  🐱 ' + H.cats316.found(i).length + '/' + H.cats316.total() : '';
    if (st.view === 'top') {
      title = (f ? NAMES[f.kind] + (own ? '' : ' (kaverin)') + ' · ' + countOf(slotOf(f.home, f.kind)) + '/' + CAP[f.kind] + ' · Reppu ' + bagN + ' aarretta' : '🎒 Reppu – ' + bagN + ' aarretta') + cats;
      if (f) {
        items.push({ id: 'put', html: '📥 Jätä aarre tähän', disabled: !own || !bagN || countOf(slotOf(f.home, f.kind)) >= CAP[f.kind], act: go('put') });
        items.push({ id: 'take', html: '📤 Ota aarre takaisin reppuun', disabled: !own || !countOf(slotOf(f.home, f.kind)), act: go('take') });
      }
      items.push({ id: 'powers', html: powersHtml(i), disabled: true });
      items.push({ id: 'bag', html: '🎒 Reppu: katso aarteet ja voimat', disabled: false, act: go('bag') });
      items.push({ id: 'gift', html: '🎁 Anna aarre lahjaksi kaverille', disabled: !bagN || !friends(i).length, act: go('gift') });
      if (!friends(i).length) items.push({ id: 'hint', html: '<small>Lahjan voi antaa kun toinen pelaaja on mukana pelissä.</small>', disabled: true });
      items.push({ id: 'close', html: '✅ Sulje', act: () => H.menuPad.close() });
    } else if (st.view === 'bag') {
      title = '🎒 Reppu – ' + bagN + ' aarretta' + cats;
      const ids = bagList(i), m = Pl.bag(i);
      items.push({ id: 'powers', html: powersHtml(i), disabled: true });
      if (!ids.length) items.push({ id: 'none', html: 'Reppu on tyhjä – etsi aarteita planeettojen luolista!', disabled: true });
      ids.forEach(id => { const pw = powerOf(id), t = tby(id), b = H.bodies && H.bodies.list && H.bodies.list[t.body]; items.push({ id: 'i:' + id, html: tLine(id, m[id]) + '<br><small style="opacity:.8">' + (pw ? pw.icon + ' ' + pw.desc : (b ? 'Löytyi: ' + b.name : 'Löytyi avaruudesta')) + '</small>', disabled: true }); });
      items.push({ id: 'back', html: '↩️ Takaisin', act: go('top') });
    } else if (st.view === 'put' || st.view === 'take') {
      const put = st.view === 'put', m = put ? Pl.bag(i) : slotOf(f.home, f.kind), ids = Object.keys(m).filter(id => m[id] > 0).sort();
      title = (put ? '📥 Jätä: ' : '📤 Ota: ') + NAMES[f.kind] + ' ' + countOf(slotOf(f.home, f.kind)) + '/' + CAP[f.kind];
      if (!ids.length) items.push({ id: 'none', html: put ? 'Reppu on tyhjä.' : 'Täällä ei ole mitään.', disabled: true });
      ids.forEach(id => items.push({ id: 'i:' + id, html: (put ? '📥 ' : '📤 ') + tLine(id, m[id]), act: () => {
        const okk = put ? deposit(i, f.home, f.kind, id) : withdraw(i, f.home, f.kind, id);
        if (okk) { try { H.beep(put ? 440 : 660, 0.08, 'triangle', 0.05); } catch (e) {} }
        else H.toast(i, put ? 'Ei mahdu enää!' : 'Ei löydy', true);
        const left = (put ? Pl.bag(i) : slotOf(f.home, f.kind))[id] > 0;
        again({ view: st.view, idx: left ? st.curIdx : 0 });
      } }));
      items.push({ id: 'back', html: '↩️ Takaisin', act: go('top') });
    } else if (st.view === 'gift') {
      title = '🎁 Mitä annat lahjaksi?';
      const m = Pl.bag(i); bagList(i).forEach(id => items.push({ id: 'i:' + id, html: '🎁 ' + tLine(id, m[id]), act: go('giftto', { item: id }) }));
      if (!items.length) items.push({ id: 'none', html: 'Reppu on tyhjä.', disabled: true });
      items.push({ id: 'back', html: '↩️ Takaisin', act: go('top') });
    } else if (st.view === 'giftto') {
      const t = tby(st.item); title = '🎁 Kenelle: ' + t.e + ' ' + t.name + '?';
      friends(i).forEach(q => items.push({ id: 'to:' + q.index, html: '🎁 ' + nameOf(q) + ' (P' + (q.index + 1) + ')', act: () => { const okk = gift(i, q.index, st.item); if (!okk) H.toast(i, 'Lahja ei onnistunut', true); H.menuPad.close(); } }));
      if (!items.length) items.push({ id: 'none', html: 'Ei kaveria mukana.', disabled: true });
      items.push({ id: 'back', html: '↩️ Takaisin', act: go('gift') });
    }
    curMenu = { i, st };
    H.menuPad.show({ owner: i, title, items, idx: st.idx, keepOpen: true,
      onSelect: (it, idx) => { st.curIdx = idx; if (it.act) { const a = it.act; a(); } },
      onClose: () => { if (curMenu && curMenu.i === i && curMenu.st === st) curMenu = null; } });
    return true;
  }
  // menu() kutsuu show():ta uudelleen valinnan sisällä; keepOpen estää sulkemisen, ja uusi show korvaa vanhan.
  function openBag(i) { return menu(i, { view: 'bag' }); }
  function openAt(i, f) { return menu(i, { f, view: 'top' }); }

  // ---------------- huonekalut (3D) ----------------
  const matC = new Map();
  const M = (c, e) => { const k = c + '|' + (e || 0); if (!matC.has(k)) matC.set(k, new (T().MeshStandardMaterial)({ color: c, roughness: 0.75, emissive: e ? c : 0, emissiveIntensity: e || 0 })); return matC.get(k); };
  const bx = (w, h, d, c, x, y, z, p, e) => { const o = new (T().Mesh)(new (T().BoxGeometry)(w, h, d), M(c, e)); o.position.set(x, y, z); p && p.add(o); return o; };
  const emojiTex = new Map();
  function emojiSprite(e, scale) {
    if (!emojiTex.has(e)) {
      const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
      g.font = '96px system-ui,"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, 64, 70);
      const tex = new (T().CanvasTexture)(c); tex.colorSpace = T().SRGBColorSpace; emojiTex.set(e, tex);
    }
    const s = new (T().Sprite)(new (T().SpriteMaterial)({ map: emojiTex.get(e), transparent: true, depthWrite: false }));
    s.scale.set(scale, scale, 1); return s;
  }
  let furn = []; // { home, kind, x, z, g, slots:[{x,y,z}], disp:[], lid?, lab }
  function flat(m) { const out = []; Object.keys(m).sort().forEach(id => { for (let k = 0; k < m[id]; k++) out.push(id); }); return out; }
  function refreshDisplay(home) {
    for (const f of furn) {
      if (f.home !== home) continue;
      f.disp.forEach(s => s.parent && s.parent.remove(s)); f.disp = [];
      const m = slotOf(f.home, f.kind), list = flat(m).slice(0, f.slots.length);
      list.forEach((id, k) => { const s = emojiSprite(tby(id).e, f.kind === 'cabinet' ? 0.3 : 0.5); const sl = f.slots[k]; s.position.set(sl.x, sl.y, sl.z); s.userData.base = sl.y; s.userData.ph = k; f.g.add(s); f.disp.push(s); });
      if (f.lab) { /* otsikko pysyy */ }
      f.count = countOf(m);
    }
  }
  function freeSpot(x, z) {
    const tries = [[0, 0], [0, 1.5], [1.5, 0], [-1.5, 0], [0, 3]];
    for (const [dx, dz] of tries) { try { if (H.isWalkable(x + dx, z + dz)) return { x: x + dx, z: z + dz }; } catch (e) {} }
    return { x, z };
  }
  function build() {
    furn = [];
    try {
      const cabs = (P() && P().cabinets && P().cabinets()) || [];
      (H.homes?.list?.() || []).forEach((h) => {
        const cab = cabs.find(c => c.i === h.i);
        const cx = cab ? cab.x : h.x - 0.8, cz = cab ? cab.z : h.z + 14.5;
        // kaappi (planets315 rakentaa kuoren) – lisätään esittelypaikat
        if (cab) {
          const slots = []; for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) slots.push({ x: -0.55 + c * 0.22, y: (r ? 1.45 : 0.82), z: 0.34 });
          furn.push({ home: h.i, kind: 'cabinet', x: cab.x, z: cab.z, g: cab.g, slots, disp: [], r: 2.3 });
        }
        // arkku
        const ca = { x: cx + 2.6, z: cz };
        const g1 = new (T().Group)();
        bx(1.5, 0.7, 0.9, 0x8f5420, 0, 0.35, 0, g1); bx(1.5, 0.1, 0.9, 0xfcc419, 0, 0.72, 0, g1, 0.25); // sisus kullanvärinen
        const lid = new (T().Group)(); lid.position.set(0, 0.75, -0.45); bx(1.56, 0.16, 0.96, 0x6b4423, 0, 0.08, 0.48, lid); g1.add(lid);
        bx(0.2, 0.25, 0.05, 0xfcc419, 0, 0.55, 0.47, g1, 0.4);
        const lab1 = H.makeLabel('📦 Aarrearkku', { scale: 2.0, bg: '#8f5420' }); lab1.position.set(0, 2.1, 0); g1.add(lab1);
        const s1 = freeSpot(ca.x, ca.z);
        H.addObject(g1, s1.x, 0, s1.z); H.obstacle(s1.x, s1.z, 0.8, 1);
        const slots1 = []; for (let k = 0; k < 5; k++) slots1.push({ x: -0.55 + k * 0.275, y: 1.15 + (k % 2) * 0.12, z: 0 });
        furn.push({ home: h.i, kind: 'chest', x: s1.x, z: s1.z, g: g1, lid, slots: slots1, disp: [], r: 2.2, lab: lab1 });
        // hylly
        const g2 = new (T().Group)();
        bx(2.4, 1.9, 0.08, 0x5a3b1a, 0, 0.95, -0.28, g2);
        [0.05, 0.75, 1.45, 1.9].forEach(y => bx(2.4, 0.07, 0.6, 0x8b5a2b, 0, y, 0, g2));
        [-1.2, 1.2].forEach(x => bx(0.08, 1.95, 0.6, 0x8b5a2b, x, 0.97, 0, g2));
        const lab2 = H.makeLabel('📚 Aarrehylly', { scale: 2.0, bg: '#5f3dc4' }); lab2.position.set(0, 2.6, 0); g2.add(lab2);
        const s2 = freeSpot(cx - 3.4, cz);
        H.addObject(g2, s2.x, 0, s2.z); H.obstacle(s2.x, s2.z, 1.1, 1.9);
        const slots2 = []; for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) slots2.push({ x: -0.8 + c * 0.53, y: (r ? 1.2 : 0.5), z: 0.05 });
        furn.push({ home: h.i, kind: 'shelf', x: s2.x, z: s2.z, g: g2, slots: slots2, disp: [], r: 2.3, lab: lab2 });
        refreshDisplay(h.i);
      });
    } catch (e) { console.warn('treasure317 build', e); }
  }

  // ---------------- voimien soveltaminen ----------------
  const lights = {};
  const holdT = {}, armed = {};
  const lastHud = {};
  function applyPowers(p, dt) {
    const i = p.index, list = p.pending ? [] : powersOfBag(i), set = {};
    list.forEach(pw => { set[pw.id] = true; });
    const prev = p._pw317 || {};
    // 3.23: _pw317 tallentaa kissanystävän 'friend'- ja onnenrenkaan 'coin'-avaimella → edellinen tila luetaan samoilla avaimilla.
    // Ennen vertailu prev.ystava / prev.kolikko oli aina tyhjä, joten "… päällä!" -ilmoitus luotiin uudelleen joka päivityksellä (laatikot värisivät keskellä ruutua).
    const was = { nalka: !!prev.nalka, paino: !!prev.paino, vauhti: !!prev.vauhti, valo: !!prev.valo, ystava: !!prev.friend, magneetti: !!prev.magneetti, kolikko: !!prev.coin };
    // ilmoitus kun voima tulee/menee
    for (const pw of Object.values(POWERS)) {
      if (set[pw.id] && !was[pw.id]) { if (p._pw317init) { try { H.beep(660, 0.1, 'triangle', 0.05); } catch (e) {} } } // 3.23: ei enää "… päällä!" -laatikkoa; voima näkyy kuvakkeena yläpalkin alla
      else if (!set[pw.id] && was[pw.id] && p._pw317init) H.toast(i, pw.icon + ' ' + pw.name + ' loppui');
    }
    p._pw317init = true;
    p._pw317 = { nalka: !!set.nalka, paino: !!set.paino, vauhti: !!set.vauhti, valo: !!set.valo, friend: !!set.ystava, magneetti: !!set.magneetti, coin: !!set.kolikko };
    const pw = p._pw317;
    // nälkä
    p._noHunger = pw.nalka;
    if (pw.nalka && H.hunger && H.hunger.get(i) < 40) H.hunger.set(i, 40);
    // painottomuus
    const onBody = !!(p.moon);
    if (pw.paino) { p.jumpMul = onBody ? 1 : 1.15; p.gravMul = onBody ? 0.7 : 0.4; p._pwGrav = true; if (!p.grounded && p.air === 'none' && p.car == null && p.vy < -3.2) p.vy = -3.2; }
    else if (p._pwGrav) { p.jumpMul = 1; p.gravMul = 1; p._pwGrav = false; }
    // vauhti
    if (pw.vauhti) { const base = p._pwLast === p.speedMul && p._pwBase != null ? p._pwBase : (p.speedMul ?? 1); p._pwBase = base; p.speedMul = base * 1.25; p._pwLast = p.speedMul; }
    else if (p._pwLast != null) { if (p._pwLast === p.speedMul && p._pwBase != null) p.speedMul = p._pwBase; p._pwLast = null; p._pwBase = null; }
    // tähtivalo
    let L = lights[i];
    if (pw.valo) {
      if (!L && H.scene) { L = lights[i] = new (T().PointLight)(0xfff1b8, 1.4, 18, 1.6); H.scene.add(L); }
      if (L) { L.visible = true; L.position.set(p.pos.x, p.pos.y + 2.6, p.pos.z); }
      if (p._cave && p._cave.lamp) { p._cave.lamp.intensity = 6; p._cave.lamp.distance = 75; p._caveLit = p._cave; }
    } else {
      if (L) L.visible = false;
      if (p._caveLit && p._caveLit.lamp) { p._caveLit.lamp.intensity = 2.5; p._caveLit.lamp.distance = 30; p._caveLit = null; }
    }
    if (p._caveLit && p._caveLit !== p._cave && p._caveLit.lamp) { p._caveLit.lamp.intensity = 2.5; p._caveLit.lamp.distance = 30; p._caveLit = null; }
    // magneetti: luolan aarteet liukuvat luo
    const nowT = performance.now(), rdt = Math.min(0.25, Math.max(0, (nowT - (p._pwT || nowT)) / 1000)); p._pwT = nowT;
    if (pw.magneetti && p._cave && P()) {
      const cv = p._cave;
      for (const it of cv.items.slice()) {
        const dx = p.pos.x - it.x, dz = p.pos.z - it.z, d = Math.hypot(dx, dz);
        if (d < 9) { const st = Math.min(d, 8 * rdt); if (d > 0.01) { it.x += dx / d * st; it.z += dz / d * st; } try { it.g.position.x = it.x; it.g.position.z = it.z; } catch (e) {} }
        if (d < 1.2) { cv.items.splice(cv.items.indexOf(it), 1); it.g.parent && it.g.parent.remove(it.g); P().addToBag(i, it.t.id); H.toast(i, '🧲 Magneetti poimi: ' + it.t.e + ' ' + it.t.name + '!'); }
      }
    }
    // HUD-kuvakkeet
    const key = list.map(x => x.id).join(',') + '|' + P().bagCount(i) + '|' + KL(i);
    if (lastHud[i] !== key) {
      lastHud[i] = key;
      const n = P().bagCount(i);
      const html = n ? ('<span class="bagchip" title="Aarrepussi: pidä ' + KL(i) + ' pohjassa">🎒 ' + n + '</span>') : '';
      H.hud(i, html, 'pw317');
      showPowerIcons(i, list, !p.pending);
    }
  }


  // ---------------- 3.23: voimakuvakkeet yläpalkin alla (vain kuvakkeet, paikallaan) ----------------
  const iconKey = {};
  function showPowerIcons(i, list, playing) {
    try {
      const vp = document.querySelector('.stage .vp.v' + i); if (!vp) return;
      const stack = vp.querySelector('.hudstack');
      let row = vp.querySelector('.pwicons323');
      if (!playing || !list.length) { if (row) row.remove(); delete iconKey[i]; return; }
      if (!stack) return;
      if (!row) { row = document.createElement('div'); row.className = 'pwicons323'; row.setAttribute('aria-label', 'Voimat'); }
      // heti yläpalkin (pinon ylimmän tietolaatikon) alle; pino siirtää muut rivit alemmas, joten mikään ei mene päällekkäin
      const hud = stack.querySelector(':scope > .hud');
      const want = hud ? hud.nextSibling : stack.firstChild;
      if (row.parentNode !== stack || (hud && hud.nextSibling !== row)) stack.insertBefore(row, want === row ? row.nextSibling : want);
      const key = list.map(x => x.id).join(',');
      if (iconKey[i] !== key || !row.children.length) {
        iconKey[i] = key;
        row.innerHTML = list.map(x => '<span class="pwicon323" data-power="' + x.id + '" title="' + x.name + '" aria-label="' + x.name + '">' + x.icon + '</span>').join('');
      }
    } catch (e) {}
  }
  function powersHtml(i) {
    const list = P() ? powersOfBag(i) : [];
    if (!list.length) return '<div class="pwlist323" data-powers="0"><b>✨ Voimat:</b> ei voimia – jotkin aarteet repussa antavat voiman.</div>';
    return '<div class="pwlist323" data-powers="' + list.length + '"><b>✨ Voimat päällä (' + list.length + '):</b>' + list.map(x => '<div class="pwrow323" data-power="' + x.id + '"><span class="ic">' + x.icon + '</span><span><b>' + x.name + '</b> – ' + x.desc + '</span></div>').join('') + '</div>';
  }

  // ---------------- päivitys ----------------
  function tick(dt) {
    if (!H.players || !P()) return;
    for (const p of H.players) {
      if (!p) continue;
      const i = p.index;
      applyPowers(p, dt);
      if (p.pending) continue;
      // lähellä oleva huonekalu
      let near = null;
      if (!p.moon && p.car == null && !p.rocket && !(p.lock && !p.lockHint)) near = furn.filter(f => Math.hypot(p.pos.x - f.x, p.pos.z - f.z) < f.r).sort((a, b) => Math.hypot(p.pos.x - a.x, p.pos.z - a.z) - Math.hypot(p.pos.x - b.x, p.pos.z - b.z))[0] || null;
      p._p317near = near;
      if (near) {
        const own = near.home === i, n = countOf(slotOf(near.home, near.kind));
        const txt = near.kind === 'cabinet'
          ? '🏆 Paina ' + KL(i) + ': avaa reppu / aarrekaappi (' + P().bagCount(i) + ' aarretta repussa, ' + n + ' kaapissa)'
          : (NAMES[near.kind] + ' (' + n + '/' + CAP[near.kind] + ') · Paina ' + KL(i) + ': ' + (own ? 'jätä / ota aarteita' : 'katso kaverin aarteita'));
        H.hud(i, '<span style="background:#1c2541e6;color:#fff;padding:6px 10px;border-radius:10px;font-weight:800">' + txt + '</span>', 'tr317');
        try { if (H.pressed(i, 'interact') && !H.menuPad.open) openAt(i, near); } catch (e) {}
        near.lidT = 0.4;
      } else H.hud(i, '', 'tr317');
      // lahjavihje kaverin lähellä
      const fr = friends(i).find(q => Math.hypot(q.pos.x - p.pos.x, q.pos.z - p.pos.z) < 4);
      const bagN = P().bagCount(i);
      H.hud(i, fr && bagN && !near ? '<span style="background:#5f3dc4e6;color:#fff;padding:5px 9px;border-radius:10px;font-weight:800">🎁 Kaveri lähellä – pidä ' + KL(i) + ' pohjassa: anna lahja</span>' : '', 'giftHint317');
      // pitkä Käytä = aarrepussi (vain jos ei ole auto/raketti/lukko)
      let inter = false; try { inter = !!H.input(i).interact; } catch (e) {}
      if (inter && !H.menuPad.open && p.car == null && !p.rocket && !p.lock) {
        if (!holdT[i]) holdT[i] = performance.now();
        if (performance.now() - holdT[i] > 900 && armed[i] !== false) { armed[i] = false; menu(i, { view: 'top' }); }
      } else if (!inter) { holdT[i] = 0; armed[i] = true; }
    }
    // arkun kansi ja esineiden keinunta
    const now = performance.now() / 1000;
    for (const f of furn) {
      if (f.lid) { const tgt = (f.lidT || 0) > 0 ? -1.15 : 0; f.lid.rotation.x += (tgt - f.lid.rotation.x) * Math.min(1, dt * 8); }
      if (f.lidT > 0) f.lidT -= dt;
      f.disp.forEach(s => { s.position.y = s.userData.base + Math.sin(now * 2 + s.userData.ph) * 0.03; });
    }
  }

  // ---------------- HUD-pinon korkeus kosketusnappien yläpuolelle ----------------
  function clampStacks() {
    try {
      const touch = [...document.querySelectorAll('.hyyte-touch [data-touch-btn],.hyyte-touch .stick-base')].map(e => e.getBoundingClientRect()).filter(r => r.width > 10 && r.height > 10);
      document.querySelectorAll('.stage .vp').forEach((vp) => {
        const st = vp.querySelector('.hudstack'); if (!st) return;
        if (!touch.length) { if (st.style.maxHeight) st.style.maxHeight = ''; return; }
        const vr = vp.getBoundingClientRect(), left = vr.left + 10, right = vr.right - 10; let lim = Infinity;
        // pino on aina vasemmassa reunassa: leveys = sen sisällön leveys
        const sr = st.getBoundingClientRect(), x0 = sr.left, x1 = Math.max(sr.right, sr.left + 120);
        for (const r of touch) { if (r.right < x0 + 2 || r.left > x1 - 2) continue; if (r.bottom < vr.top + 40 || r.top > vr.bottom) continue; lim = Math.min(lim, r.top); }
        const v = lim < Infinity ? Math.max(70, Math.floor(lim - vr.top - 14)) + 'px' : '';
        if (st.style.maxHeight !== v) st.style.maxHeight = v;
      });
    } catch (e) {}
  }
  setInterval(clampStacks, 400);
  H.onStart(() => { setTimeout(() => { try { build(); } catch (e) { console.warn('t317', e); } const Pl = P(); if (Pl) { Pl.openBag = openBag; } }, 450); });
  H.onUpdate((dt) => { try { tick(dt); } catch (e) { console.warn('treasure317 tick', e); } });
  H.onStop(() => { furn = []; for (const k of Object.keys(lights)) { try { lights[k].parent && lights[k].parent.remove(lights[k]); } catch (e) {} delete lights[k]; } });

  H.treasure317 = {
    POWERS, CAP, powerOf, powersOf: powersOfBag, deposit, withdraw, gift, store: slotOf, vault, furniture: () => furn.map(f => ({ home: f.home, kind: f.kind, x: f.x, z: f.z, shown: f.disp.length })),
    openBag, openAt, menu, nameOf, friends, powersHtml,
  };
  H.define?.('treasure317', H.treasure317);
})();
