// mobile.js – 3.10: kosketusohjaus, isot toimintanapit, Mobiili-grafiikka, vaakavihje ja PWA-apu.
(function () {
  const H = window.HYYTE;
  if (!H) return;

  function coarse() {
    try { if (window.matchMedia && matchMedia('(pointer: coarse)').matches) return true; } catch (e) {}
    return (navigator.maxTouchPoints || 0) > 0 || 'ontouchstart' in window;
  }
  function isPhone() {
    const s = Math.min(screen.width || 0, screen.height || 0) || Math.min(innerWidth, innerHeight);
    return coarse() && s > 0 && s < 700;
  }
  function isTablet() {
    const s = Math.min(screen.width || 0, screen.height || 0) || Math.min(innerWidth, innerHeight);
    return coarse() && s >= 700;
  }
  function portrait() {
    try { return !!(window.matchMedia && matchMedia('(orientation: portrait)').matches); } catch (e) {}
    return innerHeight > innerWidth;
  }

  const st = Array.from({ length: 12 }, () => ({
    f: 0, turn: 0, jump: false, fire: false, interact: false, camera: false,
    wallet: false, swap: false, drift: false, eat: false, run: false,
    orbit: 0, camUp: false, camDown: false, lookX: 0, lookY: 0,
  }));
  let root = null, active = false, look = [];

  if (coarse() && !H.load('gfx-manual', false)) {
    try { H.gfx = 'mobiili'; } catch (e) {}
  }

  function css() {
    if (document.getElementById('hyyte-mobile-css')) {
      const el = document.getElementById('hyyte-mobile-css');
      if (el && el.dataset.v === '3.20') return;
      if (el) el.remove();
    }
    const s = document.createElement('style');
    s.id = 'hyyte-mobile-css';
    s.dataset.v = '3.20';
    s.textContent = `
      .hyyte-touch{position:fixed;inset:0;z-index:80;pointer-events:none;
        padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}
      .hyyte-touch .stick-base{position:absolute;width:148px;height:148px;border-radius:50%;
        background:rgba(16,36,48,.38);border:3px solid rgba(255,246,232,.7);pointer-events:auto;touch-action:none;
        box-shadow:0 4px 14px rgba(0,0,0,.28)}
      .hyyte-touch .stick-knob{position:absolute;width:64px;height:64px;border-radius:50%;
        background:rgba(255,246,232,.95);border:3px solid #102430;left:42px;top:42px;pointer-events:none}
      .hyyte-touch .acts{position:absolute;display:flex;flex-direction:row;flex-wrap:wrap-reverse;gap:8px;
        width:auto;max-width:280px;pointer-events:auto;justify-content:flex-end;align-content:flex-end;align-items:flex-end}
      .hyyte-touch .acts button{min-width:72px;min-height:58px;width:auto !important;height:auto !important;
        padding:8px 12px;border-radius:18px;white-space:nowrap;overflow:visible;
        border:3px solid #102430;background:rgba(246,196,69,.88);color:#102430;
        font:800 14px system-ui,sans-serif;touch-action:none;user-select:none;-webkit-user-select:none;
        box-shadow:0 3px 0 #102430aa;pointer-events:auto;line-height:1.15}
      .hyyte-touch .acts button[hidden]{display:none !important}
      .hyyte-touch .acts button[data-touch-btn="jump"]{background:rgba(255,90,54,.92);color:#fff;min-width:96px;min-height:72px;font-size:17px}
      .hyyte-touch .acts button[data-touch-btn="interact"]{background:rgba(47,158,68,.92);color:#fff;min-width:96px;min-height:72px;font-size:16px}
      .hyyte-touch .acts button[data-touch-btn="stand"]{background:rgba(58,160,255,.94);color:#fff;min-width:108px;min-height:72px;font-size:16px;order:-1}
      .hyyte-touch .acts button[data-touch-btn="channel"]{background:rgba(190,75,219,.9);color:#fff}
      .hyyte-touch .acts button[data-touch-btn="menu"]{background:rgba(255,246,232,.9)}
      .hyyte-touch .acts button[data-touch-btn="fire"]{background:rgba(230,73,128,.9);color:#fff}
      .hyyte-touch .acts button[data-touch-btn="run"]{background:rgba(21,170,191,.9);color:#fff}
      .hyyte-touch .acts button[data-touch-btn="run"].run-on{background:#f08c00;box-shadow:0 0 0 3px #fff6e8,0 0 14px #f08c00}
      .hyyte-touch .acts button[data-touch-btn="drift"]{background:rgba(253,126,20,.92);color:#fff}
      .hyyte-touch .acts button[data-touch-btn="eat"]{background:rgba(130,201,30,.92);color:#102430}
      .hyyte-touch .acts button[data-touch-btn="swap"]{background:rgba(121,80,242,.9);color:#fff}
      .hyyte-touch .acts button.is-held{filter:brightness(1.15);transform:translateY(2px);box-shadow:none}
      .hyyte-orient{position:fixed;inset:0;z-index:40;display:none;align-items:center;justify-content:center;
        background:rgba(14,26,36,.92);color:#fff6e8;text-align:center;padding:24px;font:800 22px system-ui,sans-serif}
      .hyyte-orient.show{display:flex;flex-direction:column;gap:12px}
      .hyyte-orient b{font-size:48px}
      .hyyte-fs-lobby{margin-left:8px}
      body.hyyte-touch-on .back{display:none !important}
      body.hyyte-touch-on .fsbtn{top:10px;right:10px;bottom:auto}
      @media (pointer: coarse){
        .lobby button,.lobby .mode,.lobby .go,.lobby .pick{min-height:48px;min-width:48px;font-size:16px}
        .lobby .go{min-height:56px;padding:12px 28px;font-size:20px}
        .hyyte-menu-list button,.hyyte-menu-grid button{min-height:52px;font-size:16px;padding:10px 12px}
        .pad{display:none !important}
      }
      /* puhelin vaaka: vähän tiiviimpi, iso hyppy ja käytä säilyvät */
      @media (max-height: 500px){
        .hyyte-touch .stick-base{width:120px;height:120px}
        .hyyte-touch .stick-knob{width:54px;height:54px;left:33px;top:33px}
        .hyyte-touch .acts{max-width:240px;gap:6px}
        .hyyte-touch .acts button{min-width:64px;min-height:52px;font-size:13px;padding:5px 8px}
        .hyyte-touch .acts button[data-touch-btn="jump"],
        .hyyte-touch .acts button[data-touch-btn="interact"],
        .hyyte-touch .acts button[data-touch-btn="stand"]{min-width:84px;min-height:62px;font-size:15px}
      }
      @media (min-width: 1000px) and (min-height: 650px){
        .hyyte-touch .stick-base{width:160px;height:160px}
        .hyyte-touch .stick-knob{width:70px;height:70px;left:45px;top:45px}
        .hyyte-touch .acts button{min-width:80px;min-height:64px;font-size:15px}
        .hyyte-touch .acts button[data-touch-btn="jump"],
        .hyyte-touch .acts button[data-touch-btn="interact"],
        .hyyte-touch .acts button[data-touch-btn="stand"]{min-width:112px;min-height:80px;font-size:18px}
      }
      /* 3.11: TV-näppäinpaneeli + ohjaintila */
      /* 3.12: TV-nauha = ohut kaistale pelaajan oman näkymän alareunassa; TV-ruutu päättyy sen yläpuolelle */
      .hyyte-touch .tvkeys{position:fixed;display:flex;flex-wrap:nowrap;align-items:center;justify-content:center;gap:6px;z-index:81;pointer-events:auto;box-sizing:border-box;padding:4px 6px;overflow-x:auto;background:#0b1424f0;border-top:2px solid #f6c445;scrollbar-width:none}
      .hyyte-touch .tvkeys[hidden]{display:none}
      .hyyte-touch .tvkeys button{flex:0 1 auto;min-width:48px;height:100%;max-height:52px;padding:0 10px;border-radius:12px;border:2px solid #f6c445;background:#1b2b48;color:#fff;font:800 15px system-ui,sans-serif;white-space:nowrap;touch-action:none}
      .hyyte-touch .tvkeys button.is-held{background:#f6c445;color:#102030}
      .hyyte-touch .tvkeys button[data-wide]{min-width:86px}
      .hyyte-touch .tvkeys button[data-touch-btn="tv-stand"]{background:#1c7ed6;border-color:#a5d8ff;margin-left:auto}
      .hyyte-touch .tvkeys.tight{gap:4px;padding:4px}
      .hyyte-touch .tvkeys.tight button{min-width:44px;padding:0 6px;font-size:17px}
      .hyyte-touch .tvkeys.tight button[data-wide]{min-width:52px}
      .hyyte-touch .tvkeys .sp{flex:1 1 4px;min-width:4px}
      .hyyte-touch .padmode{opacity:0 !important;pointer-events:none !important;transform:scale(.72);transform-origin:bottom center;transition:opacity .2s,transform .2s}
      /* 3.20.1: Kännykän kaksinpeli vaaka-asennossa – ultratiivis kosketusasettelu + tiivis split-HUD */
      .hyyte-touch.phone2p .stick-base{width:80px !important;height:80px !important;border-width:2px;background:rgba(16,36,48,.32)}
      .hyyte-touch.phone2p .stick-knob{width:36px !important;height:36px !important;border-width:2px}
      .hyyte-touch.phone2p .acts{gap:3px !important;max-width:calc(50vw - 92px) !important}
      .hyyte-touch.phone2p .acts button{min-width:42px !important;min-height:30px !important;padding:2px 5px !important;border-radius:10px !important;border-width:2px !important;font-size:10.5px !important;opacity:.88}
      .hyyte-touch.phone2p .acts button[data-touch-btn="jump"],
      .hyyte-touch.phone2p .acts button[data-touch-btn="interact"],
      .hyyte-touch.phone2p .acts button[data-touch-btn="stand"]{min-width:52px !important;min-height:36px !important;font-size:11.5px !important}
      @media (max-height: 500px), (max-width: 900px){
        .stage.n2 .vp .hudstack{left:4px !important;top:3px !important;max-width:calc(100% - 8px) !important;gap:2px !important}
        .stage.n2 .vp.v1 .hudstack{left:44px !important;max-width:calc(100% - 50px) !important}
        .stage.n2 .clock{top:2px !important;font-size:9.5px !important;padding:1px 5px !important}
        .stage.n2 .hud{font-size:9.5px !important;padding:2px 6px !important;line-height:1.12 !important}
        .stage.n2 .note{font-size:8.5px !important;padding:1px 5px !important;line-height:1.12 !important}
        .stage.n2 .hyyte-hud{display:flex !important;flex-direction:row !important;flex-wrap:wrap !important;gap:2px 3px !important;align-items:center !important;max-width:100% !important}
        .stage.n2 .hyyte-hud>div{font-size:8.5px !important;padding:1px 5px !important;line-height:1.1 !important}
        .stage.n2 .hyyte-hud .hgr{gap:3px !important}.stage.n2 .hyyte-hud .hgr b{width:46px !important;height:7px !important;border-width:1.5px !important}
        .stage.n2 .hyyte-toast{font-size:12px !important;padding:3px 9px !important}
      }
      /* 3.20: PS4-ohjainvinkki aulassa + ohjeikkuna */
      .ps4-hint-btn{display:block;width:min(720px,100%);margin:10px auto 6px;padding:10px 14px;border-radius:16px;
        border:2px solid #38b8a6;background:linear-gradient(135deg,#133246,#18465a);color:#fff6e8;
        font:700 15px/1.35 system-ui,sans-serif;cursor:pointer;text-align:center;box-shadow:0 4px 12px #0004}
      .ps4-hint-btn:hover,.ps4-hint-btn:focus-visible{border-color:#f6c445;background:#1a4b63;outline:none}
      .ps4-backdrop{position:fixed;inset:0;z-index:9999;background:rgba(10,20,30,.78);
        display:flex;align-items:center;justify-content:center;padding:14px;backdrop-filter:blur(4px)}
      .ps4-modal{width:min(520px,100%);max-height:90vh;overflow-y:auto;background:#132a3a;color:#fff6e8;
        border:3px solid #38b8a6;border-radius:20px;padding:18px 20px;box-shadow:0 16px 40px #000a;
        font:600 15px/1.5 system-ui,sans-serif}
      .ps4-modal h3{margin:0 0 10px;font-size:20px;color:#f6c445}
      .ps4-modal ol{margin:8px 0 12px;padding-left:22px}
      .ps4-modal li{margin:6px 0}
      .ps4-modal .ps4-note{background:#0f2230;border:1.5px solid #2b4a60;border-radius:12px;padding:10px 12px;margin:10px 0 14px;font-size:14px}
      .ps4-modal .ps4-close{width:100%;min-height:46px;border-radius:14px;border:2px solid #fff6e8;
        background:#f6c445;color:#102430;font:900 16px system-ui,sans-serif;cursor:pointer}
    `;
    document.head.appendChild(s);
  }
  // 3.11: virtuaalinäppäimet (TV-pelit lukevat isKeyDown → myös nämä)
  const vk = H.vkeys = H.vkeys || new Set();
  const vkT = new Map();
  // 3.12: TV-nauhan näppäimet menevät vain oman pelaajan TV:hen (H.vkp[i]), eivät yhteiseen H.vkeys-joukkoon
  const vkp = i => (H.vkp && H.vkp[i]) || vk;
  function vkDown(code, i) { vkp(i || 0).add(code); vkT.set(i + ':' + code, performance.now()); }
  function vkUp(code, i) { const set = vkp(i || 0), d = performance.now() - (vkT.get(i + ':' + code) || 0); if (d >= 90) set.delete(code); else setTimeout(() => set.delete(code), 90 - d); }
  const lastTouch = Array(12).fill(0);
  // 3.12: vain kanavan oikeasti tarvitsemat napit. [id, label, vkey, st-kenttä, kanavat ('*' = kaikki), ohjaus]
  // Ristinolla ja Matikka: kaikki valinnat kosketetaan suoraan ruudulta → nauhassa vain kanavanvaihto + Nouse.
  const TV_KEYS = [
    ['chprev', '◀ Kanava', null, null, '*'], ['chnext', 'Kanava ▶', null, null, '*'],
    ['left', '◀', null, null, 'peli ford', ['turn', 1]], ['up', '▲', null, null, 'ford', ['f', 1]],
    ['down', '▼', null, null, 'ford', ['f', -1]], ['right', '▶', null, null, 'peli ford', ['turn', -1]],
    ['djump', 'Hyppy', 'Space', 'jump', 'dash'],
    ['fshoot', '💦 Ammu', 'Space', 'jump', 'ford'], ['fwall', '🧱 Seinä', 'KeyE', 'interact', 'ford'], ['framp', '📐 Ramppi', 'KeyQ', 'drift', 'ford'],
    ['kbd', '⌨️ Näppäimistö', null, null, 'keyboard'], ['back', 'Takaisin', 'Escape', null, 'keyboard'],
    ['stand', 'Nouse', null, null, '*'],
  ];
  const SHORT = { chprev: '◀📺', chnext: '📺▶', fshoot: '💦', fwall: '🧱', framp: '📐', kbd: '⌨️', back: '↩', stand: 'Nouse' };
  const STRIP_H = () => (innerHeight <= 500 ? 46 : 56);
  function tvChannelOf(i) { try { return H.homes.playerChannel(i) || 'ristinolla'; } catch (e) { return 'ristinolla'; } }
  function buildTvKeys(i) {
    const box = document.createElement('div');
    box.className = 'tvkeys'; box.dataset.touchTv = String(i); box.hidden = true;
    TV_KEYS.forEach(([id, lab, code, field, chs, axis]) => {
      const b = document.createElement('button'); b.type = 'button';
      b.dataset.touchBtn = 'tv-' + id; b.dataset.player = String(i); b.dataset.ch = chs; b.textContent = lab;
      b.dataset.lab = lab; b.dataset.short = SHORT[id] || lab; b.setAttribute('aria-label', lab);
      if (id === 'chprev' || id === 'chnext' || id === 'kbd') b.dataset.wide = '1';
      const down = (ev) => {
        ev.preventDefault(); ev.stopPropagation(); b.classList.add('is-held'); lastTouch[i] = performance.now();
        if (id === 'chprev' || id === 'chnext') { switchTvChannel(i, id === 'chprev' ? -1 : 1); return; }
        if (id === 'stand') { standUp(i); return; }
        if (id === 'kbd') { try { H.tvplus?.focusKeyboard?.(i); } catch (e) {} return; }
        if (axis) st[i][axis[0]] = axis[1];
        if (code) vkDown(code, i); if (field) st[i][field] = true;
      };
      const up = (ev) => {
        if (ev) ev.stopPropagation(); b.classList.remove('is-held');
        if (axis && st[i][axis[0]] === axis[1]) st[i][axis[0]] = 0;
        if (code) vkUp(code, i); if (field) setTimeout(() => { st[i][field] = false; }, 90);
      };
      b.addEventListener('pointerdown', down); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', (ev) => { if (b.classList.contains('is-held')) up(ev); });
      box.appendChild(b);
    });
    return box;
  }
  function stripOn(i) {
    if (!root) return false;
    const box = root.querySelector('[data-touch-tv="' + i + '"]');
    return !!(box && !box.hidden);
  }
  function updateTvKeys(i, seated) {
    const box = root && root.querySelector('[data-touch-tv="' + i + '"]'); if (!box) return;
    box.hidden = !seated; if (!seated) return;
    const ch = tvChannelOf(i);
    let nVis = 0;
    box.querySelectorAll('button[data-ch]').forEach(b => { const c = b.dataset.ch; b.hidden = !(c === '*' || c.split(' ').includes(ch)); if (!b.hidden) nVis++; });
    const r0 = H.vpRect ? H.vpRect(i) : { width: innerWidth };
    const tight = r0.width < nVis * 92;
    if (box._tight !== tight || box._ch !== ch) { box._tight = tight; box._ch = ch; box.classList.toggle('tight', tight); box.querySelectorAll('button[data-ch]').forEach(b => { b.textContent = tight ? b.dataset.short : b.dataset.lab; }); }
    const r = H.vpRect ? H.vpRect(i) : { left: 0, top: 0, width: innerWidth, height: innerHeight };
    const h = STRIP_H();
    const k = [r.left, r.top, r.width, r.height, h].map(Math.round).join(',');
    if (box._rk !== k) {
      box._rk = k;
      Object.assign(box.style, { left: r.left + 'px', width: r.width + 'px', top: (r.top + r.height - h) + 'px', height: h + 'px', right: 'auto', bottom: 'auto', transform: '' });
    }
  }
  function padActive(i) {
    try { const ms = window.HYYTE_PAD?.idleMs?.(i); if (!(ms < 20000)) return false; return performance.now() - ms > lastTouch[i]; } catch (e) { return false; }
  }
  document.addEventListener('pointerdown', (ev) => {
    if (ev.pointerType === 'mouse' || !root) return;
    const tgt = ev.target && ev.target.closest && ev.target.closest('[data-player],[data-touch-stick],[data-touch-acts]');
    const k = tgt ? Number(tgt.dataset.player ?? tgt.dataset.touchStick ?? tgt.dataset.touchActs) || 0 : null;
    if (k != null) lastTouch[k] = performance.now(); else lastTouch.fill(performance.now());
  }, true);

  function orientBanner() {
    let el = document.getElementById('hyyte-orient');
    if (!el) {
      el = document.createElement('div');
      el.id = 'hyyte-orient';
      el.className = 'hyyte-orient';
      el.innerHTML = '<b>📱↻</b><div>Käännä laite vaakaan – peli on suunniteltu vaakasuuntaan.</div>';
      document.body.appendChild(el);
    }
    const show = coarse() && portrait();
    el.classList.toggle('show', show);
    return show;
  }

  function openPs4HelpModal() {
    const prev = document.getElementById('hyyte-ps4-modal');
    if (prev) prev.remove();
    css();
    const bd = document.createElement('div');
    bd.className = 'ps4-backdrop';
    bd.id = 'hyyte-ps4-modal';
    const box = document.createElement('div');
    box.className = 'ps4-modal';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'PS4-ohjainten liittäminen Android-puhelimeen');
    box.innerHTML = `
      <h3>🎮 PS4-ohjaimet kännykkään Bluetoothilla</h3>
      <p>Kaksi PlayStation 4 -ohjainta voi liittää Android-puhelimeen langattomasti kaksinpelejä varten (vaatii <b>Android 10 tai uudemman</b>):</p>
      <ol>
        <li>Pidä PS4-ohjaimen <b>Share</b>- ja <b>PS</b>-painikkeita pohjassa yhtä aikaa, kunnes ohjaimen valopalkki alkaa vilkkua nopeasti.</li>
        <li>Avaa puhelimen <b>Bluetooth-asetukset</b> ja valitse paritettavaksi <b>"Wireless Controller"</b>.</li>
        <li>Toista sama toiselle PS4-ohjaimelle, jotta molemmat ovat yhdistettyinä.</li>
        <li>Avaa <b>Hyytelösankarit Chromessa</b> ja paina jotain nappia kummallakin ohjaimella, jotta peli huomaa ne.</li>
      </ol>
      <div class="ps4-note">
        <b>💡 Ohjainten jako aulassa:</b> Peli jakaa yhdistetyt ohjaimet yleensä automaattisesti (Ohjain 1 → Pelaaja 1, Ohjain 2 → Pelaaja 2). Jos haluat vaihtaa jakoa, avaa aulassa <b>🎮 Ohjaimet ja näppäimistö</b> ja valitse kummallekin pelaajalle oma ohjain. Pelatessa kosketusnapit piiloutuvat automaattisesti, kun käytät ohjaimia!
      </div>
      <button type="button" class="ps4-close" id="ps4-modal-close">✓ Selvä! Sulje ohje</button>
    `;
    bd.appendChild(box);
    let rafId = 0;
    const close = () => {
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      window.__wtuneModalOpen = false;
      window.removeEventListener('keydown', onKey);
      bd.remove();
    };
    const onKey = (ev) => { if (ev.key === 'Escape') { ev.preventDefault(); close(); } };
    window.addEventListener('keydown', onKey);
    bd.addEventListener('click', (ev) => { if (ev.target === bd) close(); });
    box.querySelector('#ps4-modal-close')?.addEventListener('click', close);
    window.__wtuneModalOpen = true;
    document.body.appendChild(bd);
    box.querySelector('#ps4-modal-close')?.focus();
    const padCheck = () => {
      if (!document.getElementById('hyyte-ps4-modal')) return;
      try {
        const P = window.HYYTE_PAD;
        const st0 = P?.state?.(0), st1 = P?.state?.(1);
        if (st0?.drift || st1?.drift) { close(); return; }
      } catch (e) {}
      rafId = requestAnimationFrame(padCheck);
    };
    rafId = requestAnimationFrame(padCheck);
  }

  function lobbyBits() {
    const lobby = document.querySelector('.lobby');
    if (!lobby || lobby._mobDone) return;
    lobby._mobDone = true;
    // 3.20: PS4-ohjainvinkki kaikille laitteille aulassa (hiiri, kosketus, näppäimistö, peliohjain)
    if (!document.getElementById('hyyte-ps4-hint')) {
      css();
      const hb = document.createElement('button');
      hb.type = 'button';
      hb.id = 'hyyte-ps4-hint';
      hb.className = 'ps4-hint-btn';
      hb.textContent = '🎮 Pojat, pleikan ohjaimet voi liittää kännykkään peliohjaimiksi kaksinpeleihin :) (lue ohje)';
      hb.addEventListener('click', openPs4HelpModal);
      const target = lobby.querySelector('.modes') || lobby.querySelector('.setup19');
      if (target) target.before(hb); else lobby.prepend(hb);
    }
    if (!coarse()) return;
    const go = lobby.querySelector('#go') || lobby.querySelector('.go');
    if (go && !document.getElementById('hyyte-fs-lobby')) {
      const b = document.createElement('button');
      b.type = 'button'; b.id = 'hyyte-fs-lobby'; b.className = 'hyyte-fs-lobby mode';
      b.textContent = '⛶ Kokoruutu';
      b.addEventListener('click', () => {
        const el = document.documentElement;
        const fn = el.requestFullscreen || el.webkitRequestFullscreen;
        if (fn) fn.call(el);
      });
      go.after(b);
    }
    if (isTablet() || isPhone()) {
      const hint = document.createElement('p');
      hint.className = 'uutta-hint';
      hint.textContent = isPhone()
        ? 'Puhelimella voit pelata 2 pelaajaa vaaka-asennossa joko kosketusohjaimilla (molemmilla oma tatti) tai kahdella Bluetooth-ohjaimella (esim. PS4).'
        : 'Tabletissa voit valita 2 pelaajaa: kumpikin saa oman puolen kosketusohjaimet ja toimintanapit. Ohjaimet toimivat silti.';
      (lobby.querySelector('.pcount') || go)?.after(hint);
    }
  }

  function clearLook(i) { st[i].lookX = 0; st[i].lookY = 0; st[i].orbit = 0; st[i].camUp = false; st[i].camDown = false; }

  function isPhone2p(halves) {
    return !!halves && (isPhone() || innerWidth < 900 || innerHeight <= 500);
  }
  function stickMetrics(phone2p) {
    if (phone2p || (root && root.classList.contains('phone2p'))) {
      return { size: 80, knob: 36, inset: 22, max: 24 };
    }
    const compact = innerHeight <= 500;
    const large = innerWidth >= 1000 && innerHeight >= 650;
    const size = compact ? 120 : large ? 160 : 148;
    const knob = compact ? 54 : large ? 70 : 64;
    const inset = (size - knob) / 2;
    return { size, knob, inset, max: size * 0.3 };
  }

  function bindStick(el, i) {
    const knob = el.querySelector('.stick-knob');
    const end = () => {
      st[i].f = 0; st[i].turn = 0;
      const m = stickMetrics();
      if (knob) { knob.style.left = m.inset + 'px'; knob.style.top = m.inset + 'px'; }
    };
    const move = (ev) => {
      ev.preventDefault();
      const r = el.getBoundingClientRect();
      const t = ev.changedTouches ? ev.changedTouches[0] : ev;
      const m = stickMetrics();
      let dx = t.clientX - (r.left + r.width / 2);
      let dy = t.clientY - (r.top + r.height / 2);
      const max = m.max;
      const len = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, len / max);
      const nx = dx / len * k, ny = dy / len * k;
      st[i].turn = -nx;
      st[i].f = -ny;
      if (knob) { knob.style.left = (m.inset + nx * max) + 'px'; knob.style.top = (m.inset + ny * max) + 'px'; }
    };
    el.addEventListener('pointerdown', (ev) => { el.setPointerCapture(ev.pointerId); move(ev); });
    el.addEventListener('pointermove', (ev) => { if (el.hasPointerCapture?.(ev.pointerId) || ev.buttons) move(ev); });
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('touchstart', move, { passive: false });
    el.addEventListener('touchmove', move, { passive: false });
    el.addEventListener('touchend', end);
  }

  // 3.15.1: Juokse-nappi: napautus lukitsee juoksun päälle (kuten ohjaimen L3), pitkä painallus toimii pitona.
  // Lukitus pois: napauta uudelleen tai kun tatti on ollut vapaana 2 sekuntia. (Ennen: vain pito, napautus ei tehnyt mitään.)
  const runLatch = {};
  function runDown(i, el, ts) {
    const L = runLatch[i] || (runLatch[i] = { on: false, t0: 0, idle: 0, fresh: false });
    if (L.on) { L.on = false; L.fresh = false; st[i].run = false; el.classList.remove('run-on'); return; }
    st[i].run = true; L.t0 = ts; L.fresh = true;
  }
  function runUp(i, el, ts) {
    const L = runLatch[i]; if (!L) { st[i].run = false; return; }
    if (L.on) return;
    if (L.fresh && ts - L.t0 < 900) { L.on = true; L.at = performance.now(); el.classList.add('run-on'); }
    else st[i].run = false;
    L.fresh = false;
  }
  setInterval(() => {
    const now = performance.now();
    for (const k in runLatch) {
      const L = runLatch[k]; if (!L.on) continue;
      const s = st[k]; if (!s) continue;
      if (s.f || s.turn || !L.at) L.at = now;
      if (now - L.at > 2000) { L.on = false; s.run = false; document.querySelectorAll(`[data-touch-btn="run"][data-player="${k}"]`).forEach((b) => b.classList.remove('run-on')); }
    }
  }, 250);
  function bindBtn(el, i, name) {
    const down = (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      if (name === 'run') { if (el._pdAt != null && Math.abs(ev.timeStamp - el._pdAt) < 50) return; el._pdAt = ev.timeStamp; el.classList.add('is-held'); runDown(i, el, ev.timeStamp); return; }
      el.classList.add('is-held');
      if (name === 'stand') { standUp(i); return; }
      if (name === 'channel') { switchTvChannel(i); return; }
      if (name === 'map') { st[i].map = true; H._mapTouchOpen = true; openMap(i); H._mapTouchOpen = false; return; }
      if (name === 'menu') { st[i].menu = true; openMenu(); return; }
      st[i][name] = true;
    };
    const up = (ev) => {
      if (ev) ev.stopPropagation();
      el.classList.remove('is-held');
      if (name === 'stand' || name === 'channel') return;
      if (name === 'run') { if (el._puAt != null && Math.abs((ev ? ev.timeStamp : 0) - el._puAt) < 50) return; el._puAt = ev ? ev.timeStamp : 0; runUp(i, el, ev ? ev.timeStamp : performance.now()); return; }
      st[i][name] = false;
    };
    el.addEventListener('pointerdown', (ev) => { try { el.setPointerCapture(ev.pointerId); } catch (e) {} down(ev); });
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('touchstart', down, { passive: false });
    el.addEventListener('touchend', up);
  }

  function openMap(i) {
    const p = H.players && H.players[i];
    if (H.teleport && H.teleport.open && p) H.teleport.open(p);
    else H.toast?.(i, 'Teleporttikartta');
  }
  function openMenu() {
    const b = document.getElementById('back');
    if (b) b.click();
  }
  function standUp(i) {
    try { H.homes && H.homes.stand && H.homes.stand(i); } catch (e) {}
  }
  function switchTvChannel(i, dir = 1) {
    try {
      if (!H.homes || !H.homes.setPlayerChannel) return;
      const cur = H.homes.playerChannel && H.homes.playerChannel(i);
      const chs = H.homes.CHANNELS || ['ristinolla', 'matikka', 'peli', 'dash'];
      const ix = Math.max(0, chs.indexOf(cur));
      const next = chs[(ix + (dir < 0 ? chs.length - 1 : 1)) % chs.length];
      if (next) H.homes.setPlayerChannel(i, next);
    } catch (e) {}
  }

  function nearVehicle(p) {
    if (!p || !p.pos || p.car != null || p.rocket) return false;
    const cars = H.cars || [];
    for (let c of cars) {
      if (!c) continue;
      const x = (c.pos && c.pos.x != null) ? c.pos.x : c.x;
      const z = (c.pos && c.pos.z != null) ? c.pos.z : c.z;
      if (x == null || z == null) continue;
      if ((x - p.pos.x) ** 2 + (z - p.pos.z) ** 2 < 7) return true;
    }
    return false;
  }

  function inObservatory(i) {
    const el = document.querySelector('.hyyte-obs');
    if (el && getComputedStyle(el).display !== 'none' && el.style.display !== 'none') {
      // overlay is shared; assume if visible and this player is looking
      const p = H.players && H.players[i];
      return !!(p && (p.obs || p.telescope || p.lock) && !H.homes?.seated?.(i));
    }
    return false;
  }

  function updateContext() {
    if (!root || !active) return;
    root.querySelectorAll('[data-touch-acts]').forEach((acts) => {
      const i = Number(acts.dataset.touchActs) || 0;
      const p = H.players && H.players[i];
      const seated = !!(H.homes && H.homes.seated && H.homes.seated(i));
      const inCar = !!(p && p.car != null);
      const hungry = !!(H.hunger && typeof H.hunger.get === 'function' && H.hunger.get(i) < 40);
      const obs = inObservatory(i);
      const interact = acts.querySelector('[data-touch-btn="interact"]');
      const stand = acts.querySelector('[data-touch-btn="stand"]');
      const ch = acts.querySelector('[data-touch-btn="channel"]');
      const drift = acts.querySelector('[data-touch-btn="drift"]');
      const eat = acts.querySelector('[data-touch-btn="eat"]');
      if (interact) {
        let lab = 'Käytä';
        if (inCar) lab = 'Poistu';
        else if (p && p.rocket) lab = 'Poistu';
        else if (obs) lab = 'Poistu';
        else if (nearVehicle(p)) lab = 'Nouse kyytiin';
        else for (const f of (H.ctxHints || [])) { try { const l = f(i); if (l) { lab = l; break; } } catch (e) {} }
        if (interact.textContent !== lab) interact.textContent = lab;
      }
      if (stand) stand.hidden = true; // 3.12: Nouse on TV-nauhassa
      if (ch) ch.hidden = true; // 3.11: kanavat TV-paneelissa
      updateTvKeys(i, seated);
      // 3.12: sohvalla tatti ja maailman toimintanapit pois – ne eivät saa peittää TV-ruutua
      const pend = !!(p && p.pending); // 3.12: aulassa vielä valitseva pelaaja – ei maailman ohjaimia
      acts.style.visibility = (seated || pend) ? 'hidden' : '';
      { const sk = root.querySelector('[data-touch-stick="' + i + '"]'); if (sk) sk.style.visibility = (seated || pend) ? 'hidden' : ''; }
      const pm = padActive(i), stick = root.querySelector('[data-touch-stick="' + i + '"]');
      acts.classList.toggle('padmode', pm); if (stick) stick.classList.toggle('padmode', pm);
      const tvb = root.querySelector('[data-touch-tv="' + i + '"]'); if (tvb) tvb.classList.toggle('padmode', pm);
      if (drift) drift.hidden = !inCar;
      if (eat) eat.hidden = !hungry;
      const worldCombat = !seated;
      acts.querySelectorAll('[data-touch-btn="fire"],[data-touch-btn="run"],[data-touch-btn="swap"]').forEach((b) => { b.hidden = !worldCombat; });
    });
  }

  function bindLook(canvas, halves) {
    const start = (ev) => {
      if (ev.target && ev.target.closest && ev.target.closest('.hyyte-touch,.pad,.back,.fsbtn,.hyyte-menu-wrap,#hyyte-wallet-wrap,#hyyte-tp-map,#hyyte-tvgame')) return;
      const t = ev.changedTouches ? ev.changedTouches[0] : ev;
      const x = t.clientX, y = t.clientY;
      let i = 0;
      if (halves && innerWidth) i = x > innerWidth / 2 ? 1 : 0;
      look[i] = { id: ev.pointerId != null ? ev.pointerId : (t.identifier ?? 0), x, y };
      try { canvas.setPointerCapture && ev.pointerId != null && canvas.setPointerCapture(ev.pointerId); } catch (e) {}
    };
    const move = (ev) => {
      const t = ev.changedTouches ? ev.changedTouches[0] : ev;
      const id = ev.pointerId != null ? ev.pointerId : (t.identifier ?? 0);
      const slot = look.findIndex((L) => L && L.id === id);
      if (slot < 0) return;
      ev.preventDefault();
      const dx = t.clientX - look[slot].x, dy = t.clientY - look[slot].y;
      look[slot].x = t.clientX; look[slot].y = t.clientY;
      const p = H.players && H.players[slot];
      if (p) {
        p.yaw -= dx * 0.008;
        if (p.firstPerson) p.pitch = Math.max(-1.2, Math.min(1.1, (p.pitch || 0) + dy * 0.006));
        else p.camLift = Math.max(1.15, Math.min(10, (p.camLift || 4.4) + dy * 0.03));
        st[slot].orbit = Math.max(-1, Math.min(1, -dx * 0.02));
      }
    };
    const end = (ev) => {
      const t = ev.changedTouches ? ev.changedTouches[0] : ev;
      const id = ev.pointerId != null ? ev.pointerId : (t && t.identifier);
      look = look.map((L) => (L && (id == null || L.id === id) ? null : L));
      look.forEach((L, i) => { if (!L) clearLook(i); });
    };
    canvas.addEventListener('pointerdown', start);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('touchstart', start, { passive: false });
    canvas.addEventListener('touchmove', move, { passive: false });
    canvas.addEventListener('touchend', end);
  }

  const CORE_BTNS = [
    ['jump', 'Hyppy'],
    ['interact', 'Käytä'],
    ['stand', 'Nouse'],
    ['channel', 'Kanava'],
    ['wallet', 'Lompakko'],
    ['map', 'Kartta'],
    ['camera', 'Kamera'],
    ['menu', 'Valikko'],
    ['run', 'Juokse'],
    ['fire', 'Ase'],
    ['swap', 'Vaihda'],
    ['drift', 'Liuku'],
    ['eat', 'Syö'],
  ];

  function layoutActs(acts, stick, i, halves) {
    const p2p = isPhone2p(halves);
    const compact = innerHeight <= 500;
    const gap = p2p ? 6 : 14;
    const stickW = stickMetrics(p2p).size;
    if (halves) {
      const side = i === 0 ? 'left' : 'right';
      stick.style.bottom = p2p ? '6px' : (compact ? '10px' : '16px');
      stick.style.left = stick.style.right = '';
      stick.style[side] = p2p ? '6px' : '12px';
      if (p2p) {
        // Kännykän 2P vaaka: napit tatin viereen sisäänpäin oman ruudun alareunaan, ei yläosan tielle!
        acts.style.bottom = '6px';
        acts.style.left = acts.style.right = '';
        acts.style[side] = (stickW + 10) + 'px';
        acts.style.justifyContent = i === 0 ? 'flex-start' : 'flex-end';
        acts.style.maxWidth = 'calc(50vw - ' + (stickW + 16) + 'px)';
      } else {
        // Tabletti: napit tatin YLÄPUOLELLE kulmaan, ei TV-ruudun päälle sisäänpäin
        acts.style.bottom = (12 + stickW + gap) + 'px';
        acts.style.left = acts.style.right = '';
        acts.style[side] = '12px';
        acts.style.maxWidth = compact ? '200px' : '230px';
      }
    } else {
      stick.style.bottom = (compact ? '10px' : '18px');
      stick.style.left = '16px';
      stick.style.right = '';
      // oikea peukalo: toimintanapit siellä missä oikea tatti olisi
      acts.style.bottom = (compact ? '10px' : '18px');
      acts.style.right = '16px';
      acts.style.left = '';
      acts.style.maxWidth = compact ? '240px' : (innerWidth >= 1000 ? '300px' : '260px');
    }
  }

  function mount() {
    unmount();
    if (!coarse()) return;
    css();
    const stage = document.querySelector('.stage');
    if (!stage) return;
    const n = Math.min(2, Number(stage.dataset.n) || (H.players || []).length || 1);
    const halves = n >= 2;
    const p2p = isPhone2p(halves);
    root = document.createElement('div');
    root.className = 'hyyte-touch' + (halves ? ' split' : '') + (p2p ? ' phone2p' : '');
    root.setAttribute('data-touch-ui', '1');
    const players = halves ? [0, 1] : [0];
    players.forEach((i) => {
      const stick = document.createElement('div');
      stick.className = 'stick-base';
      stick.dataset.touchStick = String(i);
      stick.setAttribute('aria-label', 'Liikutatti');
      stick.innerHTML = '<div class="stick-knob"></div>';
      const m = stickMetrics(p2p);
      stick.style.width = m.size + 'px';
      stick.style.height = m.size + 'px';
      const knob = stick.querySelector('.stick-knob');
      if (knob) {
        knob.style.width = m.knob + 'px';
        knob.style.height = m.knob + 'px';
        knob.style.left = m.inset + 'px';
        knob.style.top = m.inset + 'px';
      }
      const acts = document.createElement('div');
      acts.className = 'acts';
      acts.dataset.touchActs = String(i);
      CORE_BTNS.forEach(([id, lab]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.touchBtn = id;
        b.dataset.player = String(i);
        b.textContent = lab;
        if (id === 'stand' || id === 'channel' || id === 'drift' || id === 'eat') b.hidden = true;
        acts.appendChild(b);
        bindBtn(b, i, id);
      });
      layoutActs(acts, stick, i, halves);
      root.appendChild(stick);
      root.appendChild(acts);
      root.appendChild(buildTvKeys(i));
      bindStick(stick, i);
    });
    document.body.appendChild(root);
    document.body.classList.add('hyyte-touch-on');
    const canvas = document.getElementById('view') || stage.querySelector('canvas');
    if (canvas) bindLook(canvas, halves);
    stage.querySelectorAll('.pad').forEach((p) => { p.style.display = 'none'; });
    active = true;
    updateContext();
  }
  function unmount() {
    if (root && root.parentNode) root.parentNode.removeChild(root);
    root = null; active = false;
    document.body.classList.remove('hyyte-touch-on');
    vk.clear(); (H.vkp || []).forEach((v) => v.clear());
    st.forEach((s) => { Object.keys(s).forEach((k) => { s[k] = typeof s[k] === 'boolean' ? false : 0; }); });
  }

  function remountIfNeeded() {
    if (!active) return;
    const stage = document.querySelector('.stage');
    if (!stage) return;
    const n = Math.min(2, Number(stage.dataset.n) || (H.players || []).length || 1);
    const halves = n === 2 && (isTablet() || innerWidth >= 900);
    const now = !!(root && root.classList.contains('split'));
    if (now !== halves) mount();
    else if (root) {
      root.querySelectorAll('[data-touch-stick]').forEach((stick) => {
        const i = Number(stick.dataset.touchStick) || 0;
        const acts = root.querySelector('[data-touch-acts="' + i + '"]');
        if (acts) layoutActs(acts, stick, i, halves);
      });
    }
  }

  H.onStart(() => { try { css(); orientBanner(); mount(); } catch (e) { console.warn('touch', e); } });
  H.onStop(() => { unmount(); });

  const tick = () => { try { orientBanner(); lobbyBits(); updateContext(); } catch (e) {} };
  if (typeof requestAnimationFrame === 'function') {
    const loop = () => { tick(); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
  document.addEventListener('DOMContentLoaded', () => { css(); lobbyBits(); orientBanner(); });
  window.addEventListener('orientationchange', () => { orientBanner(); remountIfNeeded(); });
  window.addEventListener('resize', () => { orientBanner(); remountIfNeeded(); });

  function visibleButtons(i) {
    i = i == null ? 0 : i;
    if (!root) return [];
    return [...root.querySelectorAll('[data-touch-btn][data-player="' + i + '"]')].filter((b) => {
      if (b.hidden) return false;
      const cs = getComputedStyle(b);
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;
      const r = b.getBoundingClientRect();
      return r.width >= 32 && r.height >= 32 && r.right > 4 && r.bottom > 4 && r.left < innerWidth - 4 && r.top < innerHeight - 4;
    }).map((b) => ({
      id: b.dataset.touchBtn,
      label: b.textContent.trim(),
      x: Math.round(b.getBoundingClientRect().left),
      y: Math.round(b.getBoundingClientRect().top),
      w: Math.round(b.getBoundingClientRect().width),
      h: Math.round(b.getBoundingClientRect().height),
    }));
  }

  H.touch = {
    active: () => !!active,
    coarse, isPhone, isTablet,
    state: (i) => st[i] || st[0],
    mount, unmount,
    visibleButtons,
    _press: (i, name, on) => { if (st[i]) st[i][name] = !!on; },
    _stick: (i, f, turn) => { if (st[i]) { st[i].f = f; st[i].turn = turn; } },
    _update: updateContext,
    padActive, openPs4Help: openPs4HelpModal, _touchAt: (i) => { lastTouch[i] = performance.now(); },
    TV_KEYS: TV_KEYS.map(k => k[0]),
    tvStripH: (i) => (active && stripOn(i) ? STRIP_H() : 0),
  };
  H.define?.('touch', H.touch);
})();
