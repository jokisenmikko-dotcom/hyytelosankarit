// tvgames.js – 3.6: TV-pelit Ristinolla ja Matikkapeli (näppäimistö, ohjain, kosketus)
(function () {
  const H = window.HYYTE;
  const OW = 960, OH = 600;
  const states = new Map(); // home index -> state
  const PRAISE = ['Hienosti tehty! 🌟', 'Loistavaa!', 'Juuri näin!', 'Mahtavaa työtä!', 'Hyvin päätelty!'];
  const TRY_AGAIN = ['Melkein! Kokeile vielä kerran.', 'Hyvä yritys – mieti rauhassa.', 'Olet lähellä, kokeile uudestaan.'];
  const TOGETHER = ['Katsotaan yhdessä: oikea vastaus on ', 'Ei haittaa – vastaus on '];

  function randInt(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(arr) { return arr[randInt(0, arr.length - 1)]; }
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = randInt(0, i); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function uniq(xs) { return [...new Set(xs)]; }

  // 3.12: jokaisella pelaajalla oma TV-overlay omassa näkymässään (P1: legacy-id:t hyyte-tvgame / hyyte-math-*)
  const ovs = [];
  function ensureOverlay(pi) {
    pi = pi || 0;
    if (ovs[pi]) return ovs[pi];
    const sfx = pi ? '-p' + pi : '';
    const wrap = document.createElement('div');
    wrap.id = 'hyyte-tvgame' + sfx; wrap.className = 'hyyte-tvgame';
    wrap.setAttribute('data-tvgame', '1'); wrap.dataset.player = String(pi);
    wrap.style.cssText = 'display:none;position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:45;background:rgba(8,14,28,.78);align-items:center;justify-content:center;pointer-events:none;box-sizing:border-box;';
    const box = document.createElement('div');
    box.className = 'tv-canvas-box';
    box.style.cssText = 'width:min(960px,84vw);height:min(600px,82vh);border-radius:18px;overflow:hidden;box-shadow:0 12px 40px #0008;border:3px solid #f6c445;background:#102030;pointer-events:auto;box-sizing:border-box;';
    const cv = document.createElement('canvas');
    cv.width = OW; cv.height = OH;
    cv.style.cssText = 'width:100%;height:100%;display:block;touch-action:none;';
    box.appendChild(cv); wrap.appendChild(box);
    const frame = document.createElement('div');
    frame.className = 'tv-frame';
    frame.id = 'hyyte-math-frame' + sfx;
    frame.style.display = 'none';
    frame.innerHTML = '<div class="tv-top"><span class="tv-who">📺 Hyytelö-TV</span><small>Matikkapeli – iso opiskeluruutu</small></div><div class="tv-screen" id="hyyte-math-screen' + sfx + '"></div><div class="tv-bottom"><span>C = vaihda kanavaa · Backspace = nouse sohvalta</span></div>';
    wrap.appendChild(frame);
    document.body.appendChild(wrap);
    const o = { pi, wrap, box, cv, ctx: cv.getContext('2d'), frame, screen: frame.querySelector('.tv-screen'), st: null };
    cv.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      const r = cv.getBoundingClientRect();
      const x = (ev.clientX - r.left) * (OW / r.width), y = (ev.clientY - r.top) * (OH / r.height);
      if (o.st) handlePointer(o.st, x, y, o);
    });
    ovs[pi] = o;
    return o;
  }
  function placeOv(o) {
    if (!o || o.wrap.style.display === 'none' || !H.placeTv) return;
    const r = H.placeTv(o.wrap, o.pi);
    const k = Math.round(r.width) + 'x' + Math.round(r.height);
    if (o._sk === k) return; o._sk = k;
    o.wrap.classList.toggle('tvsmall', r.height < 320);
    const w = Math.max(160, Math.min(960, r.width - 16, (r.height - 16) * OW / OH));
    o.box.style.width = w + 'px'; o.box.style.height = (w * OH / OW) + 'px';
    o.frame.style.width = Math.max(200, Math.min(1180, r.width - 10)) + 'px';
    o.frame.style.height = o.frame.style.maxHeight = Math.max(90, Math.min(980, r.height - (r.height < 320 ? 6 : 12))) + 'px';
  }
  function showOverlay(pi, on, kind) {
    const o = ensureOverlay(pi);
    o.wrap.style.display = on ? 'flex' : 'none';
    const study = !!(on && kind === 'matikka');
    o.wrap.classList.toggle('study', study);
    o.frame.style.display = study ? 'flex' : 'none';
    o.box.style.display = study ? 'none' : '';
    if (on) { o._sk = ''; o.wrap._rk = ''; placeOv(o); const w = o.frame.querySelector('.tv-who'); if (w) w.textContent = '📺 Hyytelö-TV' + ((H.players.length || 1) > 1 ? ' · P' + (pi + 1) : ''); }
    if (study) {
      try { H.mathstudy && H.mathstudy.ensureCss(); } catch (_) {}
      if (o.st && o.st.kind === 'matikka') paintStudy(o.st);
    }
  }
  function syncOpen() { for (const st of states.values()) st._open = ovs.some((o) => o && o.st === st); }
  function drawTo(st) {
    for (const o of ovs) {
      if (!o || o.st !== st) continue;
      placeOv(o);
      if (st.kind === 'ristinolla') drawTic(o.ctx, OW, OH, st);
      else { drawMath(o.ctx, OW, OH, st); paintStudy(st, o); }
    }
  }

  function defaultTic() {
    return {
      kind: 'ristinolla', mode: 'menu', vsCpu: false,
      board: [0, 0, 0, 0, 0, 0, 0, 0, 0], turn: 1, cursor: 4,
      winner: 0, cpuWait: 0, edge: {},
    };
  }
  function defaultMath() {
    return {
      kind: 'matikka', mode: 'menu', area: 'perus', topic: null,
      qIndex: 0, qTotal: 5, question: null, cursor: 0,
      tries: 0, correct: 0, feedback: null, feedbackT: 0,
      lesson: null, edge: {}, typed: '',
    };
  }
  function stateOf(h, kind) {
    const k = (h && h.i) + ':' + kind;
    let st = states.get(k);
    if (!st || st.kind !== kind) { st = kind === 'matikka' ? defaultMath() : defaultTic(); states.set(k, st); }
    st._key = k; st._home = h;
    return st;
  }

  // ---------- input ----------
  function inp(i) { try { return H.input(i) || {}; } catch (_) { return {}; } }
  function down(st, name) { return !!st._now[name]; }
  function press(st, name) { return !!st._now[name] && !st.edge[name]; }
  function gather(i) {
    const p = inp(i);
    const now = {
      left: p.turn > 0.4, right: p.turn < -0.4, up: p.f > 0.4, down: p.f < -0.4,
      ok: !!(p.jump || p.interact || p.fire),
    };
    try {
      const kd = H.tvKey ? (c) => H.tvKey(i, c) : (H.game && H.game.isKeyDown);
      if (kd) {
        if (kd('ArrowLeft') || kd('KeyA')) now.left = true;
        if (kd('ArrowRight') || kd('KeyD')) now.right = true;
        if (kd('ArrowUp') || kd('KeyW')) now.up = true;
        if (kd('ArrowDown') || kd('KeyS')) now.down = true;
        if (kd('Enter') || kd('Space') || kd('NumpadEnter')) now.ok = true;
        for (let d = 0; d <= 9; d++) if (kd('Digit' + d) || kd('Numpad' + d)) now['d' + d] = true;
        if (kd('Backspace')) now.bs = true;
        if (kd('Escape')) now.back = true;
      }
    } catch (_) {}
    return now;
  }
  function tickEdges(st, i) {
    st._now = gather(i);
    const ev = {};
    for (const k of Object.keys(st._now)) ev[k] = press(st, k);
    // after computing press, store current as edge prev
    const prev = st.edge;
    st.edge = Object.assign({}, st._now);
    return ev;
  }

  // ---------- ristinolla ----------
  const WINS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  function winnerOf(b) {
    for (const [a, c, d] of WINS) if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
    if (b.every(Boolean)) return 3; // draw
    return 0;
  }
  function empties(b) { const e = []; for (let i = 0; i < 9; i++) if (!b[i]) e.push(i); return e; }
  function minimax(b, turn, depth) {
    const w = winnerOf(b);
    if (w === 2) return 10 - depth;
    if (w === 1) return depth - 10;
    if (w === 3) return 0;
    let best = turn === 2 ? -999 : 999;
    for (const i of empties(b)) {
      b[i] = turn;
      const v = minimax(b, turn === 2 ? 1 : 2, depth + 1);
      b[i] = 0;
      best = turn === 2 ? Math.max(best, v) : Math.min(best, v);
    }
    return best;
  }
  function cpuMove(b) {
    const e = empties(b);
    if (!e.length) return -1;
    // 3.6: voitettavissa – 55 % paras siirto, muuten satunnainen laillinen
    if (Math.random() > 0.55 && e.length > 1) return pick(e);
    let best = -999, choice = e[0];
    for (const i of e) {
      b[i] = 2;
      const v = minimax(b, 1, 0);
      b[i] = 0;
      if (v > best) { best = v; choice = i; }
    }
    return choice;
  }
  function newTicGame(st, vsCpu) {
    st.mode = 'play'; st.vsCpu = vsCpu; st.board = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    st.turn = 1; st.cursor = 4; st.winner = 0; st.cpuWait = 0;
  }
  function place(st, i) {
    if (st.mode !== 'play' || st.winner || st.board[i]) return;
    if (st.vsCpu && st.turn === 2) return;
    st.board[i] = st.turn;
    st.winner = winnerOf(st.board);
    if (!st.winner) {
      st.turn = st.turn === 1 ? 2 : 1;
      if (st.vsCpu && st.turn === 2) st.cpuWait = 0.45;
    }
    try { H.beep(st.winner ? 784 : 620, 0.08, 'triangle', 0.04); } catch (_) {}
  }
  function updTic(st, ev, dt) {
    if (st.mode === 'menu') {
      if (ev.left || ev.right || ev.up || ev.down) st.cursor = st.cursor === 0 ? 1 : 0;
      if (ev.ok) newTicGame(st, st.cursor === 1);
      return;
    }
    if (st.mode === 'result') {
      if (ev.ok) st.mode = 'menu';
      return;
    }
    if (st.vsCpu && st.turn === 2 && !st.winner) {
      st.cpuWait -= dt;
      if (st.cpuWait <= 0) {
        const m = cpuMove(st.board);
        if (m >= 0) { st.board[m] = 2; st.winner = winnerOf(st.board); st.turn = 1; st.cursor = m; try { H.beep(540, 0.08, 'sine', 0.03); } catch (_) {} }
      }
    }
    if (st.winner) { st.mode = 'result'; return; }
    if (ev.left) st.cursor = [0, 3, 6].includes(st.cursor) ? st.cursor + 2 : st.cursor - 1;
    if (ev.right) st.cursor = [2, 5, 8].includes(st.cursor) ? st.cursor - 2 : st.cursor + 1;
    if (ev.up) st.cursor = st.cursor < 3 ? st.cursor + 6 : st.cursor - 3;
    if (ev.down) st.cursor = st.cursor > 5 ? st.cursor - 6 : st.cursor + 3;
    for (let d = 1; d <= 9; d++) if (ev['d' + d]) place(st, d - 1);
    if (ev.ok) place(st, st.cursor);
  }
  function handleTicPointer(st, x, y) {
    if (st.mode === 'menu') {
      if (y > 250 && y < 340 && x > 180 && x < 780) newTicGame(st, x > 480);
      return;
    }
    if (st.mode === 'result') {
      if (y > 430 && y < 520) { st.mode = 'menu'; st.cursor = 0; }
      return;
    }
    const ox = 210, oy = 80, s = 140;
    if (x >= ox && x <= ox + s * 3 && y >= oy && y <= oy + s * 3) {
      const c = Math.floor((x - ox) / s), r = Math.floor((y - oy) / s);
      const i = r * 3 + c;
      st.cursor = i; place(st, i);
    }
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function btn(c, x, y, w, h, label, on, fill) {
    c.save();
    roundRect(c, x, y, w, h, 14);
    c.fillStyle = fill || (on ? '#f6c445' : '#1c3d5a');
    c.fill(); c.strokeStyle = on ? '#fff' : '#74c0fc'; c.lineWidth = on ? 4 : 2; c.stroke();
    c.fillStyle = on ? '#102430' : '#fff';
    c.font = '800 26px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(label, x + w / 2, y + h / 2);
    c.restore();
    return { x, y, w, h };
  }
  function drawTic(c, W, Hh, st) {
    const g = c.createLinearGradient(0, 0, 0, Hh);
    g.addColorStop(0, '#1a4a6e'); g.addColorStop(1, '#0b2a40');
    c.fillStyle = g; c.fillRect(0, 0, W, Hh);
    c.fillStyle = '#ffd43b'; c.font = '900 36px system-ui,sans-serif'; c.textAlign = 'center';
    c.fillText('Ristinolla', W / 2, 42);
    c.fillStyle = '#e7f5ff'; c.font = '700 16px system-ui,sans-serif';
    c.fillText('C = vaihda kanavaa · Backspace = nouse', W / 2, Hh - 18);
    if (st.mode === 'menu') {
      c.fillStyle = '#fff'; c.font = '700 22px system-ui,sans-serif';
      c.fillText('Valitse pelitapa', W / 2, 160);
      btn(c, 180, 250, 280, 90, 'Kaksi pelaajaa', st.cursor === 0);
      btn(c, 500, 250, 280, 90, 'Tietokonetta vastaan', st.cursor === 1);
      c.fillStyle = '#c5e3f6'; c.font = '600 16px system-ui,sans-serif';
      c.fillText('Nuolet tai tatti valitsevat · A / Enter / kosketus aloittaa', W / 2, 400);
      return;
    }
    const ox = W * 0.22, oy = 70, s = W * 0.145;
    c.strokeStyle = '#fff'; c.lineWidth = 6; c.lineCap = 'round';
    for (let k = 1; k < 3; k++) {
      c.beginPath(); c.moveTo(ox + k * s, oy + 8); c.lineTo(ox + k * s, oy + s * 3 - 8); c.stroke();
      c.beginPath(); c.moveTo(ox + 8, oy + k * s); c.lineTo(ox + s * 3 - 8, oy + k * s); c.stroke();
    }
    for (let i = 0; i < 9; i++) {
      const col = i % 3, row = Math.floor(i / 3);
      const cx = ox + col * s + s / 2, cy = oy + row * s + s / 2;
      if (st.cursor === i && st.mode === 'play') {
        c.fillStyle = 'rgba(255,212,59,.22)';
        c.fillRect(ox + col * s + 8, oy + row * s + 8, s - 16, s - 16);
      }
      if (st.board[i] === 1) {
        c.strokeStyle = '#ff6b6b'; c.lineWidth = 8;
        const m = s * 0.22;
        c.beginPath(); c.moveTo(cx - m, cy - m); c.lineTo(cx + m, cy + m);
        c.moveTo(cx + m, cy - m); c.lineTo(cx - m, cy + m); c.stroke();
      } else if (st.board[i] === 2) {
        c.strokeStyle = '#74c0fc'; c.lineWidth = 8;
        c.beginPath(); c.arc(cx, cy, s * 0.22, 0, Math.PI * 2); c.stroke();
      }
    }
    const who = st.turn === 1 ? 'Risti (X)' : (st.vsCpu ? 'Nolla (tietokone)' : 'Nolla (O)');
    c.fillStyle = '#fff'; c.font = '700 20px system-ui,sans-serif';
    if (st.mode === 'play') c.fillText('Vuoro: ' + who, W / 2, Hh - 52);
    if (st.mode === 'result') {
      const msg = st.winner === 3 ? 'Tasapeli – hyvin pelattu!'
        : st.winner === 1 ? 'Risti voitti! 🎉' : (st.vsCpu ? 'Nolla voitti – hyvin pelattu!' : 'Nolla voitti! 🎉');
      c.fillStyle = 'rgba(16,24,48,.75)'; c.fillRect(80, 200, W - 160, 220);
      c.fillStyle = '#ffd43b'; c.font = '900 32px system-ui,sans-serif';
      c.fillText(msg, W / 2, 280);
      btn(c, W / 2 - 140, 340, 280, 64, 'Uusi peli', true);
    }
  }

  // ---------- matikka ----------
  const PERUS = [
    { id: 'kertotaulut', name: 'Kertotaulut' },
    { id: 'plusmiinus', name: 'Yhteen- ja vähennys' },
    { id: 'jako', name: 'Jakolasku' },
    { id: 'murtoluvut', name: 'Murtolukujen alkeet' },
    { id: 'mitat', name: 'Mittayksiköt' },
    { id: 'geometria', name: 'Geometria' },
    { id: 'sanalliset', name: 'Sanalliset tehtävät' },
  ];
  const EDIST = [
    { id: 'murtoluvut2', name: 'Murtoluvut', lesson: 'Murtoluku kertoo, kuinka suuri osa kokonaisuudesta on kyseessä. 1/2 on puolet, 1/4 neljäsosa. Samannimiset murtoluvut lasketaan yhteen osoittajat yhteenlaskemalla: 1/5 + 2/5 = 3/5.' },
    { id: 'desimaalit', name: 'Desimaalit', lesson: 'Desimaaliluku merkitsee osia kymmenjärjestelmässä. 0,5 on sama kuin 1/2 ja 0,25 on 1/4. Pilkun paikka kertoo, onko kyse kymmenesosista vai sadasosista.' },
    { id: 'prosentit', name: 'Prosentit', lesson: 'Prosentti tarkoittaa sadasosaa: 1 % = 1/100. 20 % luvusta 50 on 0,20 · 50 = 10. Prosenttiosuus saadaan jakamalla osa kokonaisuudella ja kertomalla sadalla.' },
    { id: 'negatiiviset', name: 'Negatiiviset luvut', lesson: 'Negatiiviset luvut ovat nollaa pienempiä, esimerkiksi −3. Lukusuoralla ne ovat nollan vasemmalla puolella. −3 + 8 = 5, koska kahdeksan askelta oikealle nollan yli.' },
    { id: 'yhtalot', name: 'Yhtälöt', lesson: 'Yhtälössä yhtäsuuruusmerkin molemmin puolin on yhtä paljon. Jos x + 7 = 15, vähennetään molemmilta puolilta 7, jolloin x = 8. Tavoite on selvittää tuntematon.' },
    { id: 'potenssit', name: 'Potenssit', lesson: 'Potenssi on lyhyt tapa merkitä toistoa: 2³ = 2 · 2 · 2 = 8. Kymmenen potenssit kasvavat nopeasti: 10² = 100 ja 10³ = 1000.' },
    { id: 'pintaalat', name: 'Geometria ja pinta-alat', lesson: 'Suorakulmion pinta-ala on kanta · korkeus. Kolmion pinta-ala on kanta · korkeus / 2. Neliön pinta-ala on sivun neliö, s · s.' },
  ];

  function mcq(text, answer, wrongs, unit) {
    const opts = shuffle(uniq([answer, ...wrongs]).map(String)).slice(0, 4);
    if (!opts.includes(String(answer))) opts[0] = String(answer);
    const options = shuffle(opts);
    while (options.length < 4) options.push(String(Number(answer) + options.length));
    return { text, answer: String(answer), options: options.slice(0, 4), unit: unit || '', entry: false };
  }
  function entryQ(text, answer, unit) {
    return { text, answer: String(answer).replace('.', ','), options: null, unit: unit || '', entry: true };
  }

  function genPerus(topic) {
    if (topic === 'kertotaulut') {
      const a = randInt(2, 10), b = randInt(2, 10), ans = a * b;
      return mcq(`${a} · ${b} = ?`, ans, [ans + a, ans - b, a * (b + 1), (a + 1) * b, ans + 1]);
    }
    if (topic === 'plusmiinus') {
      if (Math.random() < 0.5) {
        const a = randInt(120, 480), b = randInt(30, 180), ans = a + b;
        return mcq(`${a} + ${b} = ?`, ans, [ans + 10, ans - 10, a + b - 100, a - b]);
      }
      const a = randInt(200, 700), b = randInt(40, 180), ans = a - b;
      return mcq(`${a} − ${b} = ?`, ans, [ans + 10, ans - 10, a + b, Math.abs(b - a)]);
    }
    if (topic === 'jako') {
      const b = randInt(2, 10), q = randInt(3, 12), a = b * q;
      return mcq(`${a} : ${b} = ?`, q, [q + 1, q - 1, b, a - b]);
    }
    if (topic === 'murtoluvut') {
      const kind = randInt(0, 2);
      if (kind === 0) return mcq('Kumpi on suurempi, 1/2 vai 1/4?', '1/2', ['1/4', 'yhtä suuret', '1/8']);
      if (kind === 1) return mcq('Montako neljäsosaa on yhdessä kokonaisessa?', 4, [2, 3, 8, 1]);
      return mcq('1/3 + 1/3 = ?', '2/3', ['1/3', '1/6', '2/6', '1']);
    }
    if (topic === 'mitat') {
      const kind = randInt(0, 3);
      if (kind === 0) return mcq('Kuinka monta senttimetriä on 2 metriä?', 200, [20, 2, 100, 250], 'cm');
      if (kind === 1) return mcq('3 litraa = ? desilitraa', 30, [3, 300, 10, 13], 'dl');
      if (kind === 2) return mcq('1 kilogramma = ? grammaa', 1000, [100, 10, 500, 2000], 'g');
      return mcq('Kuinka monta minuuttia on 2 tunnissa?', 120, [60, 24, 90, 200], 'min');
    }
    if (topic === 'geometria') {
      const kind = randInt(0, 2);
      if (kind === 0) {
        const a = randInt(3, 9), b = randInt(4, 10);
        return mcq(`Suorakulmion sivut ovat ${a} cm ja ${b} cm. Mikä on piiri?`, 2 * (a + b), [a + b, a * b, 2 * a + b], 'cm');
      }
      if (kind === 1) {
        const s = randInt(3, 10);
        return mcq(`Neliön sivu on ${s} cm. Mikä on pinta-ala?`, s * s, [4 * s, s + s, s * 2], 'cm²');
      }
      return mcq('Montako kulmaa on kolmiolla?', 3, [4, 5, 2, 6]);
    }
    // sanalliset
    const kind = randInt(0, 3);
    if (kind === 0) {
      const a = randInt(18, 40), b = randInt(5, 12);
      return mcq(`Liisalla on ${a} karkkia. Hän antaa ${b} kaverille. Montako jää?`, a - b, [a + b, a - b + 1, b]);
    }
    if (kind === 1) {
      const r = randInt(3, 8), t = randInt(5, 9);
      return mcq(`Luokassa on ${r} riviä, kussakin ${t} tuolia. Montako tuolia on yhteensä?`, r * t, [r + t, r * (t - 1), 2 * (r + t)]);
    }
    if (kind === 2) {
      const pack = 6, n = randInt(3, 7);
      return mcq(`Yhdessä paketissa on ${pack} kynää. Montako kynää on ${n} paketissa?`, pack * n, [pack + n, pack * (n - 1), n]);
    }
    const p = randInt(4, 9), k = randInt(2, 5);
    return mcq(`${p} lasta jakaa ${p * k} tarraa tasan. Montako tarraa saa kukin?`, k, [p, k + 1, p * k]);
  }

  function genEdist(topic) {
    if (topic === 'murtoluvut2') {
      const kind = randInt(0, 2);
      if (kind === 0) return mcq('1/4 + 2/4 = ?', '3/4', ['2/4', '3/8', '1/2', '1']);
      if (kind === 1) return mcq('2/5 + 1/5 = ?', '3/5', ['3/10', '1/5', '2/5']);
      return mcq('Mikä on yhtä suuri kuin 2/4?', '1/2', ['1/4', '2/2', '1/3']);
    }
    if (topic === 'desimaalit') {
      const kind = randInt(0, 2);
      if (kind === 0) return mcq('1,5 + 0,7 = ?', '2,2', ['1,12', '2,12', '1,2', '2,5']);
      if (kind === 1) return mcq('0,25 on sama kuin…', '1/4', ['1/2', '1/5', '2/5', '1/25']);
      return mcq('3,4 − 1,2 = ?', '2,2', ['2,6', '4,6', '2,1', '1,2']);
    }
    if (topic === 'prosentit') {
      const kind = randInt(0, 2);
      if (kind === 0) return mcq('Mikä on 20 % luvusta 50?', 10, [20, 5, 25, 15]);
      if (kind === 1) return mcq('Mikä on 10 % luvusta 80?', 8, [10, 18, 70, 800]);
      return mcq('Kuinka monta prosenttia on 1/4?', '25 %', ['4 %', '14 %', '40 %', '20 %']);
    }
    if (topic === 'negatiiviset') {
      const kind = randInt(0, 2);
      if (kind === 0) return mcq('−3 + 8 = ?', 5, [11, -5, -11, 3]);
      if (kind === 1) return mcq('5 − 9 = ?', -4, [4, -5, 14, -14]);
      return mcq('−2 + (−4) = ?', -6, [2, 6, -2, 8]);
    }
    if (topic === 'yhtalot') {
      const a = randInt(4, 16), x = randInt(3, 14);
      return entryQ(`x + ${a} = ${a + x}. Mikä on x?`, x);
    }
    if (topic === 'potenssit') {
      const kind = randInt(0, 2);
      if (kind === 0) return mcq('2³ = ?', 8, [6, 9, 16, 5]);
      if (kind === 1) return mcq('10² = ?', 100, [20, 10, 1000, 12]);
      return mcq('3² = ?', 9, [6, 8, 27, 5]);
    }
    // pinta-alat
    const kind = randInt(0, 2);
    if (kind === 0) {
      const a = randInt(4, 10), b = randInt(5, 12);
      return mcq(`Suorakulmion sivut ${a} cm ja ${b} cm. Pinta-ala?`, a * b, [2 * (a + b), a + b, a * b * 2], 'cm²');
    }
    if (kind === 1) {
      const a = [6, 8, 10, 12][randInt(0, 3)], h = [4, 5, 6, 8][randInt(0, 3)];
      return mcq(`Kolmion kanta ${a} cm, korkeus ${h} cm. Pinta-ala?`, (a * h) / 2, [a * h, a + h, 2 * a + h], 'cm²');
    }
    const s = randInt(4, 9);
    return mcq(`Neliön sivu on ${s} cm. Pinta-ala?`, s * s, [4 * s, 2 * s, s * s * 2], 'cm²');
  }


  function edistList() { return (H.mathstudy && H.mathstudy.edistTopics && H.mathstudy.edistTopics()) || EDIST; }
  function playerKeyOf(st) {
    try {
      const names = H.stats && H.stats.names && H.stats.names();
      const keyOf = H.stats && H.stats.keyOf;
      const n = names && names[st && st._pi];
      return (keyOf ? keyOf(n) : String(n || '').trim().toLowerCase()) || '_';
    } catch (_) { return '_'; }
  }
  function genFor(st) {
    if (!st._roundKeys) st._roundKeys = new Set();
    const opts = { playerKey: playerKeyOf(st), roundKeys: st._roundKeys, record: true, avoidRecent: true };
    if (H.mathstudy && H.mathstudy.gen) return H.mathstudy.gen(st.topic, opts);
    if (H.mathbank && H.mathbank.gen) return H.mathbank.gen(st.topic, opts);
    return st.area === 'edistynyt' ? genEdist(st.topic) : genPerus(st.topic);
  }
  function studySig(st) {
    return [st.mode, st.area, st.topic, st.qIndex, st.feedback, st.lessonPage, st.showHint, st.cursor, st.typed, st._pass, st._award && st._award.points].join('|');
  }
  function paintStudy(st, o) {
    if (!H.mathstudy || !H.mathstudy.render) return;
    o = o || ovs[st._pi || 0] || ensureOverlay(st._pi || 0);
    st._screen = o.screen;
    const sig = studySig(st);
    if (st._studySig === sig && st._paintedTo === o.screen && o.screen.childElementCount) return;
    st._studySig = sig; st._paintedTo = o.screen;
    H.mathstudy.render(st, studyHandlers(st));
  }
  function studyHandlers(st) {
    return {
      refresh() { paintStudy(st); },
      pick(id) {
        if (id === 'edistynyt') { st.area = 'edistynyt'; st.cursor = 0; }
        else if (id === 'takaisin') { st.area = 'perus'; st.cursor = 0; }
        else startTopic(st, id, st.area === 'edistynyt' ? 'edistynyt' : 'perus');
      },
      startTest() { beginTest(st, true); },
      answer(val) { submitAnswer(st, val); },
      continueFb() {
        if (st._pass) nextQuestion(st);
        else { st.mode = 'question'; st.feedback = null; }
      },
      toMenu() { st.mode = 'menu'; st.cursor = 0; st.question = null; },
      peekLesson() {
        if (st.area !== 'edistynyt') return;
        st._peek = true;
        st.mode = 'lesson';
        const meta = edistList().find((t) => t.id === st.topic);
        st.lesson = (H.mathstudy && H.mathstudy.lessonOf && H.mathstudy.lessonOf(st.topic)) || (meta && meta.lesson) || st.lesson;
        st.lessonName = (meta && meta.name) || st.lessonName;
        st.lessonPage = 0;
      },
    };
  }
  function award(st, ev) {
    try { return H.stats && H.stats.awardMath ? H.stats.awardMath(st._pi, ev) : { points: 0, total: 0, badges: [] }; }
    catch (_) { return { points: 0, total: 0, badges: [] }; }
  }
  function beginTest(st, fromLesson) {
    if (fromLesson && st.topic && !st._lessonAwarded) {
      award(st, { type: 'lesson', topic: st.topic, area: st.area });
      st._lessonAwarded = true;
    }
    if (st._peek && st.question && st.mode === 'lesson') {
      st._peek = false;
      st.mode = 'question';
      return;
    }
    st.mode = 'question';
    st.question = genFor(st);
    st.cursor = 0;
    st.typed = '';
    st.feedback = null;
    st.showHint = false;
  }
  function startTopic(st, topic, area) {
    st.area = area; st.topic = topic; st.qIndex = 0; st.qTotal = 5; st.correct = 0;
    st.tries = 0; st.typed = ''; st.feedback = null; st.showHint = false;
    st._lessonAwarded = false; st._award = null; st._peek = false; st.lessonPage = 0;
    st._roundKeys = new Set();
    const list = area === 'edistynyt' ? edistList() : PERUS;
    const meta = list.find((t) => t.id === topic);
    const lesson = (H.mathstudy && H.mathstudy.lessonOf && H.mathstudy.lessonOf(topic)) || (meta && meta.lesson);
    if (lesson) { st.mode = 'lesson'; st.lesson = lesson; st.lessonName = (meta && meta.name) || topic; }
    else { st.mode = 'question'; st.question = genFor(st); st.cursor = 0; }
  }
  function nextQuestion(st) {
    st.qIndex += 1;
    st.showHint = false;
    if (st.qIndex >= st.qTotal) {
      st.mode = 'done';
      st._award = award(st, { type: 'test', topic: st.topic, area: st.area, correct: st.correct, total: st.qTotal });
      return;
    }
    st.tries = 0; st.typed = ''; st.feedback = null;
    st.question = genFor(st);
    st.cursor = 0; st.mode = 'question';
  }
  function submitAnswer(st, val) {
    if (!st.question || st.mode !== 'question') return;
    const got = String(val).trim().replace('.', ',');
    const ans = String(st.question.answer).replace('.', ',');
    const ok = got === ans;
    if (ok) {
      st.correct += 1;
      award(st, { type: 'correct', topic: st.topic, firstTry: st.tries === 0 });
      st.feedback = pick(PRAISE);
      st.feedbackT = 1.15; st.mode = 'feedback'; st._pass = true;
      try { H.beep(784, 0.12, 'triangle', 0.04); } catch (_) {}
    } else {
      st.tries += 1;
      award(st, { type: 'wrong', topic: st.topic });
      if (st.tries < 2) {
        st.feedback = pick(TRY_AGAIN);
        st.feedbackT = 1.0; st.mode = 'feedback'; st._pass = false;
        try { H.beep(392, 0.1, 'sine', 0.03); } catch (_) {}
      } else {
        st.feedback = pick(TOGETHER) + ans + (st.question.unit ? ' ' + st.question.unit : '') + '. Hyvä, että yritit!';
        st.feedbackT = 1.8; st.mode = 'feedback'; st._pass = true; // move on, no harsh fail
        try { H.beep(440, 0.12, 'triangle', 0.03); } catch (_) {}
      }
    }
  }
  function menuItems(st) {
    if (st.mode === 'menu' && st.area === 'edistynyt') return edistList().concat([{ id: 'takaisin', name: '← Takaisin perusosioon' }]);
    return PERUS.concat([{ id: 'edistynyt', name: 'Edistynyt · yläkoulu (7.–9. lk)' }]);
  }
  function updMath(st, ev, dt) {
    if (st.mode === 'feedback') {
      st.feedbackT -= dt;
      if (st.feedbackT <= 0 || ev.ok) {
        if (st._pass) nextQuestion(st);
        else { st.mode = 'question'; st.feedback = null; }
      }
      return;
    }
    if (st.mode === 'lesson') {
      const pages = (H.mathstudy && H.mathstudy.pagesOf && H.mathstudy.pagesOf(st.topic)) || [1];
      const i = st.lessonPage || 0;
      if (ev.left && i > 0) st.lessonPage = i - 1;
      else if (ev.ok || ev.right) {
        if (i < pages.length - 1) st.lessonPage = i + 1;
        else beginTest(st, true);
      }
      return;
    }
    if (st.mode === 'done') {
      if (ev.ok) { st.mode = 'menu'; st.area = st.area === 'edistynyt' ? 'edistynyt' : 'perus'; st.cursor = 0; }
      return;
    }
    if (st.mode === 'menu') {
      const items = menuItems(st);
      if (ev.up) st.cursor = (st.cursor + items.length - 1) % items.length;
      if (ev.down) st.cursor = (st.cursor + 1) % items.length;
      if (ev.ok) {
        const it = items[st.cursor];
        if (it.id === 'edistynyt') { st.area = 'edistynyt'; st.cursor = 0; }
        else if (it.id === 'takaisin') { st.area = 'perus'; st.cursor = 0; }
        else startTopic(st, it.id, st.area === 'edistynyt' ? 'edistynyt' : 'perus');
      }
      return;
    }
    if (st.mode === 'question' && st.question) {
      const q = st.question;
      if (q.entry) {
        for (let d = 0; d <= 9; d++) if (ev['d' + d]) st.typed += String(d);
        if (ev.bs) st.typed = st.typed.slice(0, -1);
        if (ev.left) { /* ignore */ }
        if (ev.ok && st.typed.length) submitAnswer(st, st.typed);
      } else {
        if (ev.left) st.cursor = (st.cursor + 3) % 4;
        if (ev.right) st.cursor = (st.cursor + 1) % 4;
        if (ev.up) st.cursor = (st.cursor + 2) % 4;
        if (ev.down) st.cursor = (st.cursor + 2) % 4;
        if (ev.ok) submitAnswer(st, q.options[st.cursor]);
      }
    }
  }
  function handleMathPointer(st, x, y) {
    if (st.mode === 'menu') {
      const items = menuItems(st);
      const top = 150, rowH = 46;
      const i = Math.floor((y - top) / rowH);
      if (i >= 0 && i < items.length && x > 160 && x < 800) {
        st.cursor = i;
        const it = items[i];
        if (it.id === 'edistynyt') { st.area = 'edistynyt'; st.cursor = 0; }
        else if (it.id === 'takaisin') { st.area = 'perus'; st.cursor = 0; }
        else startTopic(st, it.id, st.area === 'edistynyt' ? 'edistynyt' : 'perus');
      }
      return;
    }
    if (st.mode === 'lesson' || st.mode === 'done' || st.mode === 'feedback') {
      if (st.mode === 'lesson') beginTest(st, true);
      else if (st.mode === 'done') { st.mode = 'menu'; st.cursor = 0; }
      else if (st.mode === 'feedback') {
        if (st._pass) nextQuestion(st); else { st.mode = 'question'; st.feedback = null; }
      }
      return;
    }
    if (st.mode === 'question' && st.question) {
      const q = st.question;
      if (q.entry) {
        const keys = ['1','2','3','4','5','6','7','8','9','0','⌫','OK'];
        const ox = 200, oy = 360, s = 80;
        for (let i = 0; i < 12; i++) {
          const col = i % 4, row = Math.floor(i / 4);
          const x0 = ox + col * (s + 12), y0 = oy + row * (s + 10);
          if (x >= x0 && x <= x0 + s && y >= y0 && y <= y0 + s) {
            const k = keys[i];
            if (k === '⌫') st.typed = st.typed.slice(0, -1);
            else if (k === 'OK') { if (st.typed) submitAnswer(st, st.typed); }
            else st.typed += k;
          }
        }
      } else {
        const ox = 80, oy = 300, bw = 380, bh = 80;
        for (let i = 0; i < 4; i++) {
          const col = i % 2, row = Math.floor(i / 2);
          const x0 = ox + col * (bw + 30), y0 = oy + row * (bh + 20);
          if (x >= x0 && x <= x0 + bw && y >= y0 && y <= y0 + bh) {
            st.cursor = i; submitAnswer(st, q.options[i]);
          }
        }
      }
    }
  }
  function wrapText(c, text, x, y, maxW, lineH) {
    const words = String(text).split(' ');
    let line = '', yy = y;
    for (const w of words) {
      const t = line ? line + ' ' + w : w;
      if (c.measureText(t).width > maxW && line) { c.fillText(line, x, yy); line = w; yy += lineH; }
      else line = t;
    }
    if (line) c.fillText(line, x, yy);
    return yy;
  }
  function drawMath(c, W, Hh, st) {
    const g = c.createLinearGradient(0, 0, 0, Hh);
    g.addColorStop(0, '#ebfbee'); g.addColorStop(1, '#d3f9d8');
    c.fillStyle = g; c.fillRect(0, 0, W, Hh);
    c.fillStyle = '#2b8a3e'; c.fillRect(0, 0, W, 64);
    c.fillStyle = '#fff'; c.font = '900 30px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(st.area === 'edistynyt' ? 'Matikkapeli · Edistynyt' : 'Matikkapeli · luokat 3–4', W / 2, 32);
    c.fillStyle = '#2b8a3e'; c.font = '600 14px system-ui,sans-serif';
    c.fillText('C = vaihda kanavaa · Backspace = nouse', W / 2, Hh - 16);
    c.textBaseline = 'alphabetic';
    if (st.mode === 'menu') {
      c.fillStyle = '#186429'; c.font = '700 22px system-ui,sans-serif'; c.textAlign = 'center';
      c.fillText(st.area === 'edistynyt' ? 'Oppitunnit ja testit · yläkoulu 7.–9. lk' : 'Hauskoja testejä (8–10 v)', W / 2, 110);
      const items = menuItems(st);
      items.forEach((it, i) => {
        const y = 150 + i * 46;
        const on = st.cursor === i;
        roundRect(c, 180, y, W - 360, 42, 12);
        c.fillStyle = on ? '#37b24d' : 'rgba(255,255,255,.85)'; c.fill();
        c.strokeStyle = on ? '#2b8a3e' : '#8ce99a'; c.lineWidth = 2; c.stroke();
        c.fillStyle = on ? '#fff' : '#186429';
        c.font = '800 20px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(it.name, W / 2, y + 21);
      });
      return;
    }
    if (st.mode === 'lesson') {
      c.fillStyle = '#186429'; c.font = '900 28px system-ui,sans-serif'; c.textAlign = 'center';
      c.fillText(st.lessonName || 'Oppitunti', W / 2, 130);
      c.font = '700 22px system-ui,sans-serif'; c.textAlign = 'left';
      wrapText(c, st.lesson, 80, 180, W - 160, 34);
      btn(c, W / 2 - 160, 470, 320, 70, 'Aloita testi', true, '#37b24d');
      return;
    }
    if (st.mode === 'done') {
      c.fillStyle = '#186429'; c.font = '900 34px system-ui,sans-serif'; c.textAlign = 'center';
      c.fillText('Hienosti jaksoit loppuun!', W / 2, 200);
      c.font = '800 24px system-ui,sans-serif';
      c.fillText(`Sait ${st.correct} / ${st.qTotal} oikein ensimmäisellä tai toisella yrityksellä.`, W / 2, 270);
      c.fillStyle = '#2b8a3e'; c.font = '700 20px system-ui,sans-serif';
      c.fillText('Jokainen yritys opettaa. Uusi aihe odottaa!', W / 2, 330);
      btn(c, W / 2 - 160, 400, 320, 70, 'Takaisin valikkoon', true, '#37b24d');
      return;
    }
    if (st.mode === 'feedback') {
      c.fillStyle = st._pass ? '#2b8a3e' : '#e67700';
      c.font = '900 32px system-ui,sans-serif'; c.textAlign = 'center';
      wrapText(c, st.feedback, 80, 220, W - 160, 40);
      c.fillStyle = '#186429'; c.font = '700 18px system-ui,sans-serif';
      c.fillText('Jatketaan…', W / 2, 420);
      return;
    }
    if (st.mode === 'question' && st.question) {
      const q = st.question;
      c.fillStyle = '#2b8a3e'; c.font = '700 16px system-ui,sans-serif'; c.textAlign = 'left';
      c.fillText(`Tehtävä ${st.qIndex + 1} / ${st.qTotal}`, 40, 100);
      c.fillStyle = '#102430'; c.font = '800 28px system-ui,sans-serif'; c.textAlign = 'center';
      wrapText(c, q.text, 50, 160, W - 100, 36);
      if (q.entry) {
        roundRect(c, 220, 260, 520, 70, 12);
        c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#37b24d'; c.lineWidth = 3; c.stroke();
        c.fillStyle = '#102430'; c.font = '800 32px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(st.typed || '…', 480, 295);
        const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '⌫', 'OK'];
        const ox = 200, oy = 360, s = 80;
        keys.forEach((k, i) => {
          const col = i % 4, row = Math.floor(i / 4);
          btn(c, ox + col * (s + 12), oy + row * (s + 10), s, s, k, k === 'OK', k === 'OK' ? '#37b24d' : '#fff');
        });
      } else {
        const ox = 80, oy = 300, bw = 380, bh = 80;
        (q.options || []).forEach((opt, i) => {
          const col = i % 2, row = Math.floor(i / 2);
          btn(c, ox + col * (bw + 30), oy + row * (bh + 20), bw, bh, opt, st.cursor === i, st.cursor === i ? '#f6c445' : '#fff');
        });
      }
    }
  }

  // ---------- public ----------
  function update(h, pi, dt, kind) {
    const st = stateOf(h, kind);
    const ev = tickEdges(st, pi);
    // 3.11: Takaisin (Esc / kosketusnappi) → valikkoon
    if (ev.back && st.mode !== 'menu') { st.mode = 'menu'; st.feedback = null; st._studySig = ''; }
    else if (kind === 'ristinolla') updTic(st, ev, dt);
    else updMath(st, ev, dt);
    if (st._open) drawTo(st);
    return st;
  }
  function drawTv(h, c, W, Hh) {
    const ch = (h.channel === 'matikka') ? 'matikka' : 'ristinolla';
    const st = stateOf(h, ch);
    if (ch === 'matikka') drawMath(c, W, Hh, st);
    else drawTic(c, W, Hh, st);
  }
  function open(h, pi, kind) {
    const st = stateOf(h, kind);
    st._pi = pi;
    const o = ensureOverlay(pi);
    o.st = st; syncOpen();
    showOverlay(pi, true, kind);
    st._studySig = '';
    drawTo(st);
    return st;
  }
  function close(pi) {
    for (const o of ovs) {
      if (!o || (pi != null && o.pi !== pi)) continue;
      o.st = null; o.wrap.style.display = 'none'; o.wrap.classList.remove('study');
    }
    syncOpen();
  }
  function handlePointer(st, x, y) {
    if (st.kind === 'matikka') handleMathPointer(st, x, y);
    else handleTicPointer(st, x, y);
    drawTo(st);
  }

  const api = {
    update, drawTv, open, close,
    state: (h, kind) => stateOf(h, kind),
    names: () => ({ ristinolla: 'Ristinolla', matikka: 'Matikkapeli' }),
    perusTopics: () => PERUS.slice(),
    edistTopics: () => edistList().map((t) => ({ id: t.id, name: t.name, hasLesson: !!t.lesson || !!(H.mathstudy && H.mathstudy.lessonOf && H.mathstudy.lessonOf(t.id)), group: t.group })),
    // test helpers
    _newTic: (h, vsCpu) => { const st = stateOf(h, 'ristinolla'); newTicGame(st, vsCpu); return st; },
    _place: (h, i) => { const st = stateOf(h, 'ristinolla'); place(st, i); return st; },
    _winnerOf: winnerOf,
    _startTopic: (h, topic, area) => { const st = stateOf(h, 'matikka'); startTopic(st, topic, area); return st; },
    _submit: (h, val) => { const st = stateOf(h, 'matikka'); submitAnswer(st, val); return st; },
    _reset: (h, kind) => { const st = kind === 'matikka' ? defaultMath() : defaultTic(); const k = (h && h.i) + ':' + kind; states.set(k, st); return st; },
    _paint: (h, kind) => { const st = stateOf(h, kind || 'matikka'); st._studySig = ''; if (kind === 'ristinolla') { /* no */ } else paintStudy(st); return st; },
    overlay: (pi) => ovs[pi || 0] || null,
  };
  H.tvgames = api;
  H.define?.('tvgames', api);
})();
