// reina.js – 3.11: Ravintola Reina. Maailman paras pizza Amerikano, juomat (Kokis, Vesi, Maito) ja jälkiruoaksi tikkari.
// Maksu lompakosta (H.wallet.pay), syöminen nälkämittariin (H.hunger.eat).
(function () {
  const H = window.HYYTE;
  const T = () => H.THREE;
  const M = (c, o = {}) => new (T().MeshStandardMaterial)({ color: c, roughness: o.r ?? 0.75, metalness: o.m ?? 0, emissive: o.e ?? 0, emissiveIntensity: o.ei ?? 0 });
  const R = { x: 0, z: -40, x0: -8, x1: 8, z0: -6, z1: 6 };
  const MENU = [
    { id: 'amerikano', name: 'Amerikano-pizza', emoji: '🍕', price: 8, food: 60, kind: 'Pizza', note: 'maailman paras pizza!' },
    { id: 'kokis', name: 'Kokis', emoji: '🥤', price: 2, food: 6, kind: 'Juoma' },
    { id: 'vesi', name: 'Vesi', emoji: '💧', price: 0, food: 4, kind: 'Juoma' },
    { id: 'maito', name: 'Maito', emoji: '🥛', price: 1, food: 7, kind: 'Juoma' },
    { id: 'tikkari', name: 'Tikkari', emoji: '🍭', price: 1, food: 5, kind: 'Jälkiruoka' },
  ];
  // 3.13: ei alkupalaa eikä leipää – ruokalista on vain Amerikano, Kokis, Vesi, Maito ja tikkari
  for (let k = MENU.length - 1; k >= 0; k--) if (/leip|bread|alkupala/i.test(MENU[k].id + MENU[k].name)) MENU.splice(k, 1);
  const COUNTER = { x: R.x, z: R.z - 3.6 };
  let active = false, open = Array(12).fill(null), orders = Array.from({ length: 12 }, () => []);

  const box = (w, h, d, m, x, y, z, p) => { const o = new (T().Mesh)(new (T().BoxGeometry)(w, h, d), m); o.position.set(x, y, z); p && p.add(o); return o; };
  const cyl = (rt, rb, h, m, x, y, z, p, seg = 16) => { const o = new (T().Mesh)(new (T().CylinderGeometry)(rt, rb, h, seg), m); o.position.set(x, y, z); p && p.add(o); return o; };

  function build() {
    const g = new (T().Group)();
    const wall = M(0xfff3bf), red = M(0xc92a2a), green = M(0x2b8a3e), wood = M(0x8f5420), tile = M(0xf1f3f5, { r: 0.5 });
    box(R.x1 - R.x0, 0.06, R.z1 - R.z0, tile, 0, 0.03, 0, g);
    const seg = (x1, z1, x2, z2, m) => {
      const alongX = Math.abs(z1 - z2) < 1e-3, len = Math.hypot(x2 - x1, z2 - z1);
      box(alongX ? len : 0.3, 3.2, alongX ? 0.3 : len, m || wall, (x1 + x2) / 2, 1.6, (z1 + z2) / 2, g);
      H.addWallSeg(R.x + x1, R.z + z1, R.x + x2, R.z + z2, 3.2, 0.3, 'reina');
    };
    seg(R.x0, R.z0, R.x1, R.z0); seg(R.x0, R.z0, R.x0, R.z1); seg(R.x1, R.z0, R.x1, R.z1);
    seg(R.x0, R.z1, -1.6, R.z1); seg(1.6, R.z1, R.x1, R.z1);
    // markiisi: punavalkoinen raita oven yläpuolella
    for (let k = 0; k < 8; k++) box(2, 0.12, 1.4, k % 2 ? M(0xffffff) : red, R.x0 + 1 + k * 2, 3.25, R.z1 + 0.6, g);
    const sign = H.makeLabel('🍕 Ravintola Reina', { scale: 4.2, bg: '#c92a2a' }); sign.position.set(0, 4.6, R.z1 + 0.4); g.add(sign);
    const sub = H.makeLabel('Maailman paras pizza: Amerikano!', { scale: 2.6, bg: '#2b8a3e' }); sub.position.set(0, 3.8, R.z1 + 0.9); g.add(sub);
    // tiski + kassa + pizzauuni
    box(6, 1.1, 0.9, wood, 0, 0.55, -3.6 + 0.0, g); box(6.1, 0.08, 1.0, M(0x212529), 0, 1.12, -3.6, g);
    const ov = new (T().Mesh)(new (T().SphereGeometry)(1.2, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), M(0xb08968)); ov.position.set(-5.5, 0.9, -4.6); g.add(ov);
    box(2.6, 0.9, 1.8, M(0x868e96), -5.5, 0.45, -4.6, g);
    box(0.8, 0.5, 0.06, M(0xff922b, { e: 0xff6b00, ei: 0.8 }), -5.5, 1.3, -3.55, g);
    const ml = H.makeLabel('🧾 Tilaa tiskiltä', { scale: 2.0, bg: '#343a40' }); ml.position.set(0, 2.5, -3.6); g.add(ml);
    H.addWallSeg(R.x - 3, R.z - 3.6, R.x + 3, R.z - 3.6, 1.1, 0.9, 'reina');
    H.addWallSeg(R.x - 6.8, R.z - 4.6, R.x - 4.2, R.z - 4.6, 1.6, 1.8, 'reina');
    // pöydät ja tuolit (punaruutuliina)
    [[-4.5, 1.5], [0, 2], [4.5, 1.5], [4.8, -2]].forEach(([x, z]) => {
      cyl(0.9, 0.9, 0.08, M(0xffe3e3), x, 0.78, z, g); cyl(0.08, 0.08, 0.75, M(0x495057), x, 0.38, z, g, 8);
      [[1.2, 0], [-1.2, 0]].forEach(([dx, dz]) => { box(0.5, 0.06, 0.5, green, x + dx, 0.48, z + dz, g); box(0.06, 0.5, 0.5, green, x + dx + Math.sign(dx) * 0.25, 0.75, z + dz, g); });
      H.obstacle(R.x + x, R.z + z, 0.95, 0.9);
      const pz = cyl(0.42, 0.42, 0.04, M(0xffa94d), x, 0.84, z, g); pz.visible = false; pz.userData.pizzaSpot = true;
    });
    H.addObject(g, R.x, 0, R.z);
    H.addFootprint(R.x + R.x0, R.z + R.z0, R.x + R.x1, R.z + R.z1, 'reina');
    H.mapMarkers?.push?.({ x: R.x, z: R.z, label: '🍕 Reina' });
  }

  function menuHtml(i) {
    const o = open[i], w = H.money?.get?.(i) ?? H.money?.of?.(i) ?? '';
    const rows = MENU.concat([{ id: 'done', name: 'Valmis – kiitos!', emoji: '🚪', price: null }]).map((m, k) => {
      const sel = k === o.cur;
      const price = m.price == null ? '' : m.price === 0 ? 'ilmainen' : m.price + ' 🪙';
      return `<div style="display:flex;justify-content:space-between;gap:18px;padding:6px 10px;border-radius:10px;${sel ? 'background:#f6c445;color:#102030' : ''}"><span>${sel ? '▶ ' : ''}${m.emoji} ${m.name}${m.note ? ' <small>– ' + m.note + '</small>' : ''}</span><b>${price}</b></div>`;
    }).join('');
    const ate = orders[i].length ? `<div style="margin-top:6px;font-size:13px;opacity:.9">Tänään syöty: ${orders[i].map(id => (MENU.find(m => m.id === id) || {}).emoji).join(' ')}</div>` : '';
    return `<div data-reina-menu="${i}" style="background:#fffdf5;color:#212529;border:3px solid #c92a2a;border-radius:16px;padding:10px 12px;min-width:300px;font:700 16px system-ui,sans-serif;box-shadow:0 8px 24px #0006">
      <div style="font:900 20px system-ui;color:#c92a2a">🍕 Ravintola Reina ${w !== '' ? '<small style="float:right;color:#212529">🪙 ' + w + '</small>' : ''}</div>
      <div style="font-size:12px;margin-bottom:6px">Ylös/alas = valitse · ${H.keyLabel?.(i, 'interact') || 'E'} tai ${H.keyLabel?.(i, 'jump') || 'Välilyönti'} = tilaa</div>${rows}${ate}</div>`;
  }
  function openMenu(p) {
    open[p.index] = { cur: 0, f: 0, sel: true, t: 0 };
    p.lock = true; p.lockHint = '🍕 Reina: valitse ruoka';
    H.hud(p.index, menuHtml(p.index), 'reina');
    H.beep(660, 0.08, 'triangle', 0.04);
  }
  function closeMenu(p) {
    open[p.index] = null; p.lock = false; p.lockHint = null; p.enterLock = 0.4;
    H.hud(p.index, '', 'reina');
    H.toast(p.index, '🍕 Kiitos käynnistä Reinassa!');
  }
  function buy(i, id) {
    const m = MENU.find(x => x.id === id); if (!m) return false;
    const pay = H.wallet?.pay ? H.wallet.pay(i, 'reina', m.price, 'Reina: ' + m.name) : (m.price <= 0 || H.money?.spend?.(i, m.price));
    if (!pay) return false;
    H.hunger?.eat?.(i, m.id);
    orders[i].push(m.id);
    if (m.id === 'amerikano') {
      H.toast(i, '🍕 Amerikano – maailman paras pizza! Kinkkua, ananasta ja juustoa. 😋');
      let spot = null; H.scene?.traverse?.(o => { if (!spot && o.userData && o.userData.pizzaSpot && !o.visible) spot = o; }); if (spot) spot.visible = true;
    }
    if (m.id === 'tikkari') H.toast(i, '🍭 Jälkiruoaksi tikkari – makeaa!');
    return true;
  }
  (H.ctxHints = H.ctxHints || []).push(i => {
    const p = H.players[i]; if (!p) return null;
    if (open[i]) return 'Tilaa';
    return p.car == null && Math.hypot(p.pos.x - COUNTER.x, p.pos.z - (COUNTER.z + 1.2)) < 2.4 ? 'Tilaa ruokaa' : null;
  });

  H.onStart(() => {
    active = !H.challenge; open = Array(12).fill(null); orders = Array.from({ length: 12 }, () => []);
    if (!active) return;
    const hung = H.hunger;
    if (hung && hung.FOODS) MENU.forEach(m => { if (!hung.FOODS.find(f => f.id === m.id)) hung.FOODS.push({ id: m.id, name: m.name, emoji: m.emoji, price: 0, food: m.food }); if (!hung.ITEMS[m.id]) hung.ITEMS[m.id] = { name: m.name, emoji: m.emoji }; });
    try { build(); } catch (e) { console.warn('reina', e); }
  });
  H.onStop(() => { active = false; });
  H.onUpdate(() => {
    if (!active) return;
    for (const p of H.players) {
      const i = p.index, o = open[i];
      if (!o) {
        if (p.car == null && !p.lock && !p.rocket && (p.enterLock || 0) <= 0 && Math.hypot(p.pos.x - COUNTER.x, p.pos.z - (COUNTER.z + 1.2)) < 2.4 && H.pressed(i, 'interact')) openMenu(p);
        continue;
      }
      const inp = H.input(i) || {};
      const f = inp.f > 0.5 ? 1 : inp.f < -0.5 ? -1 : 0, sel = !!(inp.interact || inp.jump);
      let ch = false;
      if (f && f !== o.f) { o.cur = (o.cur + (f > 0 ? -1 : 1) + MENU.length + 1) % (MENU.length + 1); ch = true; H.beep(520, 0.03, 'square', 0.02); }
      o.f = f;
      if (sel && !o.sel) { if (o.cur === MENU.length) { closeMenu(p); continue; } buy(i, MENU[o.cur].id); ch = true; }
      o.sel = sel;
      if (H.keyPressed?.('Escape') || H.keyPressed?.('Backspace')) { closeMenu(p); continue; }
      if (ch) H.hud(i, menuHtml(i), 'reina');
    }
  });
  H.reina = { R, MENU, COUNTER, buy, openMenu: i => openMenu(H.players[i]), closeMenu: i => closeMenu(H.players[i]), isOpen: i => !!open[i], orders: i => orders[i].slice(), cursor: i => open[i] && open[i].cur };
  H.define?.('reina', H.reina);
})();
