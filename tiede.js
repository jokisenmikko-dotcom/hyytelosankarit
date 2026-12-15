// tiede.js – 3.13: kodin TV:n kanava 7 "Tiede-taiat" (fysiikka- ja kemiatemppuja, 8–10-vuotiaille).
// Ideat: YouTube-lyhyt "fysiikka & kemia -taikaa" (nuoli kääntyy vesilasin läpi, väri vaihtuu lasissa,
// kelluva esine vedessä, vesisuihku + staattinen ilmapallo, kolakuohu/vaahto, kynttilä lasin alla, värikerrokset lasissa).
// Jokaisessa kokeessa: arvaus (Mitä luulet tapahtuvan?) → koe tehdään itse → Miksi näin käy? → pieni tietovisa → pisteet.
// Ohjaus: kosketus/hiiri (kaikki napit ruudulla), nuolet/tatti + OK (Enter/Space/A), E = takaisin valikkoon.
(function () {
  const H = window.HYYTE;
  const OW = 960, OH = 600;
  const SC = { x: 30, y: 70, w: 510, h: 430 }, PN = { x: 560, y: 70, w: 370, h: 430 };
  const lerp = (a, b, k) => a + (b - a) * Math.max(0, Math.min(1, k));
  const mix = (c1, c2, k) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const A = p(c1), B = p(c2); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); };
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); };
  const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  function wrap(c, text, maxW) {
    const out = []; let line = '';
    for (const w of String(text).split(' ')) { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; }
    if (line) out.push(line); return out;
  }
  // lasi: leikkaa nesteen lasin sisään; fn(piirto) saa lasin sisäosan
  function glass(c, x, y, w, h, fn) {
    const path = () => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 6, y + h - 14); c.quadraticCurveTo(x + 8, y + h, x + 24, y + h); c.lineTo(x + w - 24, y + h); c.quadraticCurveTo(x + w - 8, y + h, x + w - 6, y + h - 14); c.lineTo(x + w, y); };
    c.save(); path(); c.closePath(); c.clip(); c.fillStyle = 'rgba(255,255,255,.10)'; c.fillRect(x, y, w, h); fn && fn(); c.restore();
    path(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 5; c.lineJoin = 'round'; c.stroke();
  }
  const stream = (c, x1, y1, x2, y2, col, wd) => { c.strokeStyle = col; c.lineWidth = wd || 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
  const emoji = (c, e, x, y, s) => { c.font = `${s || 44}px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(e, x, y); };
  const pouring = (a, k) => a[k] > 0.03 && a[k] < 0.97;

  // ---------- kokeet ----------
  const EXPS = [
    { id: 'tiheys', name: 'Sateenkaarilasi', emoji: '🍯', adult: false,
      intro: 'Kaadetaan lasiin kolme nestettä: hunajaa, värjättyä vettä ja ruokaöljyä.',
      steps: [{ label: 'Kaada hunajaa', e: '🍯' }, { label: 'Kaada värjättyä vettä', e: '💧' }, { label: 'Kaada öljyä', e: '🫒' }],
      predict: { q: 'Mitä luulet tapahtuvan? Mikä neste jää lasissa ylimmäksi?', opts: ['Hunaja', 'Vesi', 'Öljy'], ans: 2 },
      why: 'Nesteet ovat eri painoisia: hunaja on tiheintä ja painaa eniten, joten se painuu pohjalle. Öljy on kevyintä ja nousee päälle. Nesteet muodostavat kerroksia.',
      quiz: { q: 'Miksi hunaja jää lasin pohjalle?', opts: ['Se on painavampaa (tiheämpää)', 'Se on kylmempää', 'Se on makeampaa'], ans: 0 },
      scene(c, a, t) {
        glass(c, 175, 60, 160, 300, () => {
          let y = 360; const L = [['#e8a317', 85], ['#4dabf7', 105], ['#ffe066', 85]];
          L.forEach(([col, h], k) => { const hh = h * a[k]; c.fillStyle = col; c.fillRect(175, y - hh, 160, hh); y -= hh; if (k === 2 && a[2] > 0.5) { c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(175, y, 160, 5); } });
        });
        [['#e8a317', 0], ['#4dabf7', 1], ['#ffe066', 2]].forEach(([col, k]) => { if (pouring(a, k)) { stream(c, 255, 18, 255, 360 - (k ? 120 + k * 60 : 20) * a[k] - 20, col, 9); emoji(c, ['🍯', '💧', '🫒'][k], 300, 22, 46); } });
      } },
    { id: 'muna', name: 'Kelluva muna', emoji: '🥚', adult: false,
      intro: 'Muna pudotetaan lasilliseen vettä. Sitten veteen sekoitetaan suolaa, lusikallinen kerrallaan.',
      steps: [{ label: 'Pudota muna veteen', e: '🥚' }, { label: 'Lisää suolaa', e: '🧂', n: 3 }],
      predict: { q: 'Mitä luulet tapahtuvan, kun veteen sekoitetaan paljon suolaa?', opts: ['Muna uppoaa syvemmälle', 'Muna nousee kellumaan', 'Ei tapahdu mitään'], ans: 1 },
      why: 'Suolavesi on tiheämpää kuin tavallinen vesi. Suolavesi jaksaa kannatella munaa, joten muna nousee ylös ja kelluu.',
      quiz: { q: 'Missä on helpompi kellua?', opts: ['Makeassa vedessä', 'Suolaisessa vedessä', 'Ei ole eroa'], ans: 1 },
      scene(c, a, t) {
        glass(c, 170, 60, 170, 300, () => { c.fillStyle = mix('#a5d8ff', '#74c0fc', a[1]); c.fillRect(170, 110, 170, 250);
          if (pouring(a, 1)) for (let k = 0; k < 14; k++) { c.fillStyle = '#fff'; c.fillRect(185 + rnd(k) * 140, 110 + ((t * 120 + k * 37) % 220), 4, 4); } });
        const bottom = 322, top = 140, y = a[1] > 0 ? bottom - a[1] * (bottom - top) : lerp(20, bottom, a[0] * 1.15);
        if (a[0] > 0) { c.fillStyle = '#fff3d6'; c.strokeStyle = '#d9b77e'; c.lineWidth = 3; c.beginPath(); c.ellipse(255, Math.min(y, bottom), 30, 38, 0, 0, 7); c.fill(); c.stroke(); }
        emoji(c, '🧂', 410, 100 + Math.sin(t * 6) * (pouring(a, 1) ? 6 : 0), 54); c.fillStyle = '#fff'; c.font = '800 26px system-ui,sans-serif'; c.textAlign = 'center'; c.fillText('suolaa ' + Math.round(a[1] * 3) + '/3', 410, 150);
      } },
    { id: 'staattinen', name: 'Taikapallo', emoji: '🎈', adult: false,
      intro: 'Ilmapalloa hierotaan hiuksiin, ja sitten se viedään vesihanan suihkun viereen.',
      steps: [{ label: 'Hankaa palloa hiuksiin', e: '🎈', n: 4 }, { label: 'Vie pallo suihkun viereen', e: '🚰' }],
      predict: { q: 'Mitä luulet tapahtuvan ohuelle vesisuihkulle, kun hierottu ilmapallo tuodaan viereen?', opts: ['Suihku taipuu palloa kohti', 'Suihku taipuu pois päin', 'Ei tapahdu mitään'], ans: 0 },
      why: 'Hankaus siirtää pieniä sähkövarauksia ilmapalloon. Se on staattista sähköä. Varattu pallo vetää vettä puoleensa, joten suihku taipuu.',
      quiz: { q: 'Mikä taivuttaa vesisuihkun?', opts: ['Staattinen sähkö', 'Tuuli', 'Magneetti'], ans: 0 },
      scene(c, a, t) {
        const bx = lerp(430, 250, a[1]), by = 230 - a[1] * 10;
        emoji(c, '🚰', 90, 60, 64);
        const bend = a[1]; c.strokeStyle = '#4dabf7'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath();
        for (let y = 100; y <= 380; y += 10) { const u = (y - 100) / 280; const x = 100 + bend * 150 * Math.pow(u, 1.6); y === 100 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke();
        c.fillStyle = '#ff6b6b'; c.strokeStyle = '#c92a2a'; c.lineWidth = 3; c.beginPath(); c.ellipse(bx, by, 52, 64, 0, 0, 7); c.fill(); c.stroke();
        c.strokeStyle = '#868e96'; c.beginPath(); c.moveTo(bx, by + 64); c.lineTo(bx - 4, by + 140); c.stroke();
        c.fillStyle = '#fff'; c.font = '900 26px system-ui,sans-serif'; c.textAlign = 'center'; const nm = Math.round(a[0] * 6); for (let k = 0; k < nm; k++) c.fillText('−', bx - 30 + (k % 3) * 30, by - 20 + Math.floor(k / 3) * 34);
        if (a[1] === 0) emoji(c, '👱', 450, 330, 60);
      } },
    { id: 'pippuri', name: 'Pippuri ja saippua', emoji: '🌶️', adult: false,
      intro: 'Lautasellisen veden pinnalle ripotellaan pippuria. Sitten vettä kosketetaan saippuaisella sormella.',
      steps: [{ label: 'Ripottele pippuria', e: '🌶️' }, { label: 'Kosketa saippuasormella', e: '🧼' }],
      predict: { q: 'Mitä luulet tapahtuvan pippurille, kun saippua koskettaa vettä?', opts: ['Pippuri uppoaa pohjaan', 'Pippuri pakenee reunoille', 'Pippuri tarttuu sormeen'], ans: 1 },
      why: 'Veden pinta on kuin ohut, venyvä kalvo. Saippua heikentää kalvoa sormen kohdalla, ja vahvempi kalvo vetää pippurin reunoille. Se näyttää taikatempulta!',
      quiz: { q: 'Mikä saa pippurin pakenemaan?', opts: ['Saippua heikentää veden pintaa', 'Saippua on kuumaa', 'Pippuri pelkää vettä'], ans: 0 },
      scene(c, a, t) {
        c.fillStyle = '#f1f3f5'; c.beginPath(); c.ellipse(255, 220, 230, 140, 0, 0, 7); c.fill();
        c.fillStyle = '#a5d8ff'; c.beginPath(); c.ellipse(255, 220, 200, 118, 0, 0, 7); c.fill();
        c.fillStyle = '#212529'; const N = Math.round(70 * a[0]);
        for (let k = 0; k < N; k++) { const ang = rnd(k) * 6.283, r0 = rnd(k + 90) * 60, R = 150 + rnd(k + 5) * 40, r = lerp(r0, R, a[1]); c.fillRect(255 + Math.cos(ang) * r - 2, 220 + Math.sin(ang) * r * 0.6 - 2, 5, 5); }
        if (a[0] > 0.1) emoji(c, a[1] > 0.02 ? '👆' : '🌶️', 255, a[1] > 0.02 ? 190 : 40 + a[0] * 20, 56);
      } },
    { id: 'tulivuori', name: 'Tulivuori', emoji: '🌋', adult: true,
      intro: 'Pienen tulivuoren kraatteriin laitetaan ruokasoodaa ja kaadetaan päälle etikkaa.',
      steps: [{ label: 'Lisää ruokasoodaa', e: '🥄' }, { label: 'Kaada etikkaa', e: '🧴' }],
      predict: { q: 'Mitä luulet tapahtuvan, kun etikka kohtaa ruokasoodan?', opts: ['Se vaahtoaa ja kuplii', 'Se jäätyy', 'Se muuttuu kiveksi'], ans: 0 },
      why: 'Etikka on happoa ja ruokasooda emäs. Kun ne kohtaavat, syntyy hiilidioksidikaasua. Kaasu tekee paljon kuplia, ja vaahto purkautuu kuin tulivuoresta.',
      quiz: { q: 'Mikä kaasu saa vaahdon kuplimaan?', opts: ['Hiilidioksidi', 'Helium', 'Savu'], ans: 0 },
      scene(c, a, t) {
        c.fillStyle = '#7b4a2b'; c.beginPath(); c.moveTo(85, 380); c.lineTo(205, 170); c.lineTo(305, 170); c.lineTo(425, 380); c.closePath(); c.fill();
        c.fillStyle = '#5c3a21'; c.fillRect(205, 164, 100, 12);
        if (a[0] > 0) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(255, 168, 34 * a[0], 9, 0, 0, 7); c.fill(); }
        const p = a[1]; if (p > 0.02) { c.fillStyle = mix('#ff8787', '#ffe3e3', 0.5);
          for (let k = 0; k < 50; k++) { const s = rnd(k), up = p * (60 + s * 110) * (0.4 + 0.6 * Math.sin(Math.min(1, p * 1.2) * 3.14)), x = 255 + (rnd(k + 9) - 0.5) * (60 + p * 150) * (0.4 + s), y = 170 - up + (rnd(k + 3) * 40 * p); c.beginPath(); c.arc(x, y, 8 + s * 12 * p, 0, 7); c.fill(); }
          c.fillStyle = '#ffa8a8'; c.beginPath(); c.moveTo(205, 170); c.quadraticCurveTo(150, 250, 110 - 10 * p, 380 - (1 - p) * 210); c.lineTo(180, 380 - (1 - p) * 210); c.quadraticCurveTo(220, 270, 235, 190); c.fill(); }
        if (pouring(a, 1) || (a[0] > 0 && a[1] === 0)) emoji(c, pouring(a, 1) ? '🧴' : '🥄', 255, 60 + (pouring(a, 1) ? Math.sin(t * 8) * 4 : 0), 54);
      } },
    { id: 'kynttila', name: 'Kynttilä ja vesi', emoji: '🕯️', adult: true,
      intro: 'Lautasella on vettä ja kynttilä. Kynttilän päälle lasketaan tyhjä lasi.',
      steps: [{ label: 'Sytytä kynttilä', e: '🔥' }, { label: 'Laske lasi kynttilän päälle', e: '🥛' }],
      predict: { q: 'Mitä luulet tapahtuvan lautasen vedelle, kun liekki sammuu lasin alla?', opts: ['Vesi nousee lasin sisään', 'Vesi laskee alas', 'Vesi pysyy paikallaan'], ans: 0 },
      why: 'Liekki lämmittää lasin ilmaa. Kun liekki sammuu, ilma jäähtyy ja vie vähemmän tilaa. Ulkoilma painaa veden lasiin. Tuli tarvitsee myös happea.',
      quiz: { q: 'Mitä liekki tarvitsee palaakseen?', opts: ['Happea', 'Vettä', 'Sokeria'], ans: 0 },
      scene(c, a, t) {
        c.fillStyle = '#e9ecef'; c.beginPath(); c.ellipse(255, 345, 220, 40, 0, 0, 7); c.fill();
        const lg = 80 * Math.max(0, (a[1] - 0.5) * 2);
        c.fillStyle = '#74c0fc'; c.beginPath(); c.ellipse(255, 342, 200, 28, 0, 0, 7); c.fill();
        c.fillStyle = '#ffe8cc'; c.fillRect(240, 250, 30, 92);
        const lit = a[0] > 0.5 && a[1] < 0.55; if (lit) { const fl = 1 - a[1] * 0.8; c.fillStyle = '#ff922b'; c.beginPath(); c.ellipse(255, 236, 10 * fl, 22 * fl + Math.sin(t * 12) * 2, 0, 0, 7); c.fill(); c.fillStyle = '#ffe066'; c.beginPath(); c.ellipse(255, 240, 5 * fl, 12 * fl, 0, 0, 7); c.fill(); }
        else if (a[0] > 0.5) { c.strokeStyle = 'rgba(200,200,200,.6)'; c.lineWidth = 4; c.beginPath(); for (let k = 0; k < 20; k++) c.lineTo(255 + Math.sin(t * 3 + k * 0.5) * (4 + k), 240 - k * 5); c.stroke(); }
        const gy = lerp(0, 150, a[1]);
        glass(c, 175, 35 + gy, 160, 195, () => { c.fillStyle = '#74c0fc'; c.fillRect(175, 342 - lg, 160, 90); });
        if (a[0] < 0.1) emoji(c, '🔥', 420, 120, 54); else if (a[0] < 1 || a[1] < 0.02) emoji(c, '🥛', 420, 120, 54);
      } },
    { id: 'nuoli', name: 'Kääntyvä nuoli', emoji: '➡️', adult: false,
      intro: 'Paperille on piirretty nuoli, joka osoittaa vasemmalle. Sen eteen asetetaan tyhjä lasi, ja lasiin kaadetaan vettä.',
      steps: [{ label: 'Kaada vettä lasiin', e: '💧' }],
      predict: { q: 'Mitä luulet tapahtuvan nuolelle, kun sitä katsotaan vesilasin läpi?', opts: ['Se osoittaa samaan suuntaan', 'Se kääntyy vastakkaiseen suuntaan', 'Se katoaa'], ans: 1 },
      why: 'Valo taipuu, kun se kulkee veden läpi. Vesilasi toimii kuin suurennuslasi, joka kääntää kuvan toisinpäin. Siksi nuoli näyttää osoittavan toiseen suuntaan.',
      quiz: { q: 'Mikä muuttaa nuolen suunnan?', opts: ['Valo taipuu vedessä', 'Vesi värjää paperin', 'Lasi on painava'], ans: 0 },
      scene(c, a, t) {
        const arrow = (x0, x1, y) => { c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + 60, y - 44); c.lineTo(x0 + 60, y - 20); c.lineTo(x1, y - 20); c.lineTo(x1, y + 20); c.lineTo(x0 + 60, y + 20); c.lineTo(x0 + 60, y + 44); c.closePath(); c.fill(); };
        c.fillStyle = '#fff9db'; rr(c, 30, 200, 450, 120, 10); c.fill();
        c.fillStyle = '#e8590c'; arrow(60, 450, 260);
        const top = 360 - a[0] * 190, flipped = a[0] > 0.68, sx = a[0] < 0.68 ? 1 : Math.max(-1, 1 - (a[0] - 0.68) * 2 / 0.1);
        glass(c, 175, 150, 160, 220, () => { c.fillStyle = 'rgba(116,192,252,.55)'; c.fillRect(175, top, 160, 370 - top);
          if (flipped || a[0] > 0.68) { c.save(); c.beginPath(); c.rect(175, Math.max(top, 200), 160, 150); c.clip(); c.fillStyle = '#fff9db'; c.fillRect(175, 200, 160, 120); c.fillStyle = '#e8590c'; c.translate(255, 0); c.scale(sx, 1); c.translate(-255, 0); arrow(60, 450, 260); c.restore(); } });
        if (pouring(a, 0)) { stream(c, 255, 20, 255, top, '#74c0fc', 9); emoji(c, '🫗', 330, 40, 50); }
      } },
    { id: 'kaali', name: 'Värinvaihtomehu', emoji: '🟣', adult: true,
      intro: 'Punakaalimehu on violettia. Siihen lisätään ensin etikkaa ja sitten ruokasoodaa.',
      steps: [{ label: 'Kaada punakaalimehua', e: '🟣' }, { label: 'Lisää etikkaa', e: '🍋' }, { label: 'Lisää ruokasoodaa', e: '🥄' }],
      predict: { q: 'Mitä luulet tapahtuvan värille, kun violettiin mehuun lisätään etikkaa?', opts: ['Se muuttuu punaisen pinkiksi', 'Se muuttuu keltaiseksi', 'Se muuttuu mustaksi'], ans: 0 },
      why: 'Punakaalimehu kertoo, onko neste happo vai emäs. Etikka on happoa, joten mehu muuttuu pinkiksi. Ruokasooda on emäs, joten väri kääntyy sinivihreäksi.',
      quiz: { q: 'Mitä punakaalimehun väri kertoo?', opts: ['Onko neste happo vai emäs', 'Onko neste kuuma', 'Onko neste suolaista'], ans: 0 },
      scene(c, a, t) {
        const col = a[2] > 0 ? mix('#f06595', '#20c997', a[2]) : a[1] > 0 ? mix('#9c36b5', '#f06595', a[1]) : '#9c36b5';
        glass(c, 175, 80, 160, 280, () => { const h = 110 * a[0] + 25 * a[1] + 25 * a[2]; c.fillStyle = col; c.fillRect(175, 360 - h, 160, h);
          if (pouring(a, 2) || (a[2] > 0.03 && a[2] < 0.97)) for (let k = 0; k < 14; k++) { c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(190 + rnd(k) * 130, 360 - ((t * 60 + k * 31) % (h + 4)), 4 + rnd(k + 2) * 5, 0, 7); c.fill(); } });
        [0, 1, 2].forEach(k => { if (pouring(a, k)) { stream(c, 255, 30, 255, 340 - 90 * a[k] - 30 * (k > 0), k ? '#fff' : '#9c36b5', k ? 5 : 9); emoji(c, ['🟣', '🍋', '🥄'][k], 340, 36, 46); } });
      } },
  ];

  // ---------- tila ----------
  function fresh() { return { kind: 'tiede', mode: 'menu', cur: 0, ex: null, cnt: [], a: [], pred: null, quiz: null, predOk: false, settle: 0, t: 0, done: {}, total: 0, msg: '', _d: { x: 0, y: 0 } }; }
  const exOf = st => (st.ex == null ? null : EXPS[st.ex]);
  function reset(st, idx) { st.ex = idx; const ex = EXPS[idx]; st.cnt = ex.steps.map(() => 0); st.a = ex.steps.map(() => 0); st.pred = null; st.quiz = null; st.predOk = false; st.settle = 0; st.msg = ''; st.cur = 0; }
  const nextStep = st => { const ex = exOf(st); return ex ? ex.steps.findIndex((s, k) => st.cnt[k] < (s.n || 1)) : -1; };
  function award(st, pts, kind, data, msg) {
    const i = st._pi || 0; if (pts <= 0) return; st.total += pts;
    try { H.toast && H.toast(i, '🔬 ' + msg + ' +' + pts + ' p'); H.emit && H.emit('tiede', i, kind, pts, data || {}); } catch (e) {}
  }
  // painikkeet (sama lista piirtoon, kosketukseen ja ohjaimelle)
  function btns(st) {
    const L = [], ex = exOf(st), m = st.mode;
    const add = (x, y, w, h, label, act, o = {}) => L.push(Object.assign({ x, y, w, h, label, act }, o));
    if (m === 'menu') EXPS.forEach((e, k) => add(30 + (k % 4) * 227, 100 + Math.floor(k / 4) * 215, 212, 200, e.name, () => { reset(st, k); st.mode = 'intro'; }, { card: k }));
    else if (m === 'intro') add(PN.x, 410, PN.w, 76, '▶ Aloita koe', () => { st.mode = 'predict'; st.cur = 0; });
    else if (m === 'predict') ex.predict.opts.forEach((o, k) => add(PN.x, 220 + k * 92, PN.w, 82, o, () => { st.pred = k; st.predOk = k === ex.predict.ans; st.mode = 'do'; st.cur = 0; }, { opt: k }));
    else if (m === 'do') { const k = nextStep(st); if (k >= 0) { const s = ex.steps[k], n = s.n || 1; add(PN.x, 410, PN.w, 76, s.e + ' ' + s.label + (n > 1 ? ' (' + (st.cnt[k] + 1) + '/' + n + ')' : ''), () => { st.cnt[k]++; H.beep && H.beep(400 + 90 * k + 40 * st.cnt[k], 0.06, 'triangle', 0.03); }); } else add(PN.x, 410, PN.w, 76, 'Katso miksi ▶', () => toResult(st)); }
    else if (m === 'result') add(PN.x, 410, PN.w, 76, '❓ Pieni tietovisa ▶', () => { st.mode = 'quiz'; st.cur = 0; });
    else if (m === 'quiz') ex.quiz.opts.forEach((o, k) => add(PN.x, 200 + k * 96, PN.w, 86, o, () => answer(st, k), { opt: k }));
    else if (m === 'end') { add(PN.x, 330, PN.w, 76, '🔬 Toinen koe ▶', () => { st.mode = 'menu'; st.cur = (st.ex + 1) % EXPS.length; st.ex = null; }); }
    return L;
  }
  function toResult(st) {
    const ex = exOf(st); st.mode = 'result'; st.cur = 0;
    const first = !st.done[ex.id]; const pts = (first ? 4 : 1) + (st.predOk ? (first ? 3 : 1) : 0);
    st._rp = pts; award(st, pts, 'done', { id: ex.id, pred: st.predOk, first }, ex.name + (st.predOk ? ' · oikea arvaus' : ''));
  }
  function answer(st, k) {
    const ex = exOf(st); st.quiz = k; const ok = k === ex.quiz.ans, first = !st.done[ex.id]; st.done[ex.id] = (st.done[ex.id] || 0) + 1;
    st._qp = ok ? (first ? 3 : 1) : 0; award(st, st._qp, 'quiz', { id: ex.id, ok, first }, ok ? 'Tietovisa oikein' : '');
    st.mode = 'end'; st.cur = 0;
  }
  function menu(st) { st.mode = 'menu'; st.cur = st.ex || 0; st.ex = null; }
  function press(st) { const L = btns(st); const b = L[Math.max(0, Math.min(L.length - 1, st.cur))]; b && b.act(); return b ? b.label : null; }
  const backRect = { x: 740, y: 12, w: 190, h: 44 };
  function pointer(st, x, y) {
    if (st.mode !== 'menu' && x >= backRect.x && x <= backRect.x + backRect.w && y >= backRect.y && y <= backRect.y + backRect.h) { menu(st); return; }
    const L = btns(st);
    for (let k = 0; k < L.length; k++) { const b = L[k]; if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { st.cur = k; b.act(); return; } }
  }
  const kd = (i, c) => { try { return H.tvKey ? H.tvKey(i, c) : !!(H.game && H.game.isKeyDown(c)); } catch (e) { return false; } };
  function update(st, i, dt) {
    st._pi = i; const now0 = performance.now(); dt = Math.min(0.1, Math.max(dt || 0, st._rt ? (now0 - st._rt) / 1000 : 0)); st._rt = now0; st.t += dt; // oikea kello: toimii myös hitaalla ruudunpäivityksellä
    const p = (() => { try { return H.input(i) || {}; } catch (e) { return {}; } })();
    const mx = -(p.turn || 0) + (kd(i, 'ArrowRight') ? 1 : 0) - (kd(i, 'ArrowLeft') ? 1 : 0), my = -(p.f || 0) + (kd(i, 'ArrowDown') ? 1 : 0) - (kd(i, 'ArrowUp') ? 1 : 0);
    const dx = mx > 0.5 ? 1 : mx < -0.5 ? -1 : 0, dy = my > 0.5 ? 1 : my < -0.5 ? -1 : 0, pv = st._d, now = { ok: !!(p.jump || p.fire || kd(i, 'Enter') || kd(i, 'Space')), back: !!(p.interact || kd(i, 'KeyE')) };
    const pe = st._pe || {}; st._pe = now;
    const L = btns(st);
    if ((dx && dx !== pv.x) || (dy && dy !== pv.y)) { const n = L.length; if (n > 1) st.mode === 'menu' ? (st.cur = Math.max(0, Math.min(n - 1, st.cur + (dx || 0) + (dy || 0) * 4))) : (st.cur = (st.cur + (dy || dx) + n) % n); }
    st._d = { x: dx, y: dy };
    if (now.ok && !pe.ok) press(st);
    if (now.back && !pe.back && st.mode !== 'menu') menu(st);
    const ex = exOf(st);
    if (ex) {
      ex.steps.forEach((s, k) => { const tg = (st.cnt[k] || 0) / (s.n || 1); st.a[k] += (tg - st.a[k]) * Math.min(1, dt * 2.2); if (Math.abs(tg - st.a[k]) < 0.004) st.a[k] = tg; });
      if (st.mode === 'do' && nextStep(st) < 0 && st.a[ex.steps.length - 1] >= 0.985) { st._fin = st._fin || performance.now(); if (performance.now() - st._fin > 2300) toResult(st); } else st._fin = 0;
    }
    return st;
  }

  // ---------- piirto ----------
  function draw(c, W, Hh, st) {
    c.save(); c.scale(W / OW, Hh / OH);
    const ex = exOf(st), m = st.mode, cur = st.cur;
    c.fillStyle = '#10243a'; c.fillRect(0, 0, OW, OH);
    c.fillStyle = '#0b1830'; c.fillRect(0, 0, OW, 62);
    c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#ffd43b'; c.font = '900 32px system-ui,sans-serif';
    c.fillText('🔬 Tiede-taiat' + (ex && m !== 'menu' ? ' · ' + ex.name : ''), 24, 32);
    if (m === 'menu') { c.textAlign = 'right'; c.fillStyle = '#e7f5ff'; c.font = '800 26px system-ui,sans-serif'; c.fillText('Pisteet: ' + st.total + ' p', 936, 32); }
    else { c.fillStyle = '#364fc7'; rr(c, backRect.x, backRect.y, backRect.w, backRect.h, 12); c.fill(); c.fillStyle = '#fff'; c.font = '800 24px system-ui,sans-serif'; c.textAlign = 'center'; c.fillText('◀ Valikkoon', backRect.x + backRect.w / 2, backRect.y + backRect.h / 2); }
    const L = btns(st);
    const button = (b, k) => {
      const sel = k === cur; c.fillStyle = sel ? '#ffd43b' : '#2b4c7e'; rr(c, b.x, b.y, b.w, b.h, 16); c.fill(); c.lineWidth = 4; c.strokeStyle = sel ? '#fff' : '#74c0fc'; c.stroke();
      c.fillStyle = sel ? '#10243a' : '#fff'; c.font = '800 25px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      const lines = wrap(c, b.label, b.w - 26), lh = 30, y0 = b.y + b.h / 2 - (lines.length - 1) * lh / 2; lines.forEach((l, q) => c.fillText(l, b.x + b.w / 2, y0 + q * lh));
    };
    const text = (s, x, y, w, size, col, bold) => { c.font = `${bold ? 900 : 700} ${size}px system-ui,sans-serif`; c.fillStyle = col || '#e7f5ff'; c.textAlign = 'left'; c.textBaseline = 'top'; const ls = wrap(c, s, w); ls.forEach((l, q) => c.fillText(l, x, y + q * (size + 7))); return y + ls.length * (size + 7); };
    const adult = y => { c.fillStyle = '#e8590c'; rr(c, PN.x, y, PN.w, 92, 14); c.fill(); text('⚠️ Kokeile oikeasti aikuisen kanssa!', PN.x + 14, y + 10, PN.w - 28, 22, '#fff', true); };
    if (m === 'menu') {
      L.forEach((b, k) => { const e = EXPS[b.card], sel = k === cur; c.fillStyle = sel ? '#ffd43b' : '#1d3a63'; rr(c, b.x, b.y, b.w, b.h, 18); c.fill(); c.lineWidth = 4; c.strokeStyle = sel ? '#fff' : '#4dabf7'; c.stroke();
        c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '70px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif'; c.fillStyle = '#fff'; c.fillText(e.emoji, b.x + b.w / 2, b.y + 62);
        c.fillStyle = sel ? '#10243a' : '#fff'; c.font = '800 25px system-ui,sans-serif'; wrap(c, e.name, b.w - 16).forEach((l, q) => c.fillText(l, b.x + b.w / 2, b.y + 130 + q * 28));
        if (st.done[e.id]) { c.font = '800 22px system-ui,sans-serif'; c.fillStyle = sel ? '#2b8a3e' : '#8ce99a'; c.fillText('✅ tehty ' + st.done[e.id] + '×', b.x + b.w / 2, b.y + b.h - 22); }
        else if (e.adult) { c.font = '700 20px system-ui,sans-serif'; c.fillStyle = sel ? '#c92a2a' : '#ffc078'; c.fillText('aikuinen mukaan', b.x + b.w / 2, b.y + b.h - 22); } });
    } else if (ex) {
      c.save(); c.beginPath(); rr(c, SC.x, SC.y, SC.w, SC.h, 18); c.clip(); c.fillStyle = '#d0ebff'; c.fillRect(SC.x, SC.y, SC.w, SC.h); c.fillStyle = '#b2d8f5'; c.fillRect(SC.x, SC.y + 372, SC.w, 58); c.translate(SC.x, SC.y);
      ex.scene(c, st.a, st.t); c.restore();
      if (m === 'result' || m === 'quiz' || m === 'end' || (m === 'do' && nextStep(st) < 0 && st.a[ex.steps.length - 1] > 0.9)) for (let k = 0; k < 8; k++) { const ang = st.t * 1.4 + k * 0.785; emoji(c, '✨', SC.x + 255 + Math.cos(ang) * 215, SC.y + 215 + Math.sin(ang) * 180, 30); }
      let y = PN.y;
      if (m === 'intro') { y = text(ex.intro, PN.x, y, PN.w, 25, '#e7f5ff') + 14; if (ex.adult) adult(y); else text('✅ Tämän kokeen voi tehdä turvallisesti kotona.', PN.x, y, PN.w, 21, '#8ce99a'); }
      else if (m === 'predict') y = text('🤔 ' + ex.predict.q, PN.x, y, PN.w, 24, '#ffd43b', true);
      else if (m === 'do') { y = text('🧪 ' + (nextStep(st) < 0 ? 'Katso, mitä tapahtui!' : 'Tee koe: ' + ex.steps[nextStep(st)].label), PN.x, y, PN.w, 26, '#ffd43b', true) + 8; ex.steps.forEach((s, k) => { y = text((st.cnt[k] >= (s.n || 1) ? '✅ ' : '▫️ ') + s.label, PN.x, y, PN.w, 22, st.cnt[k] >= (s.n || 1) ? '#8ce99a' : '#e7f5ff'); }); }
      else if (m === 'result') { y = text(st.pred == null ? '' : st.predOk ? '✅ Arvasit oikein!' : '🤔 Ei aivan, mutta nyt tiedät!', PN.x, y, PN.w, 28, st.predOk ? '#8ce99a' : '#ffc078', true) + 4; y = text('Miksi näin käy?', PN.x, y, PN.w, 26, '#ffd43b', true) + 2; y = text(ex.why, PN.x, y, PN.w, 23, '#fff') + 6; if (ex.adult) adult(Math.min(y, 310)); text('+' + (st._rp || 0) + ' p', PN.x + PN.w - 90, PN.y + 360, 90, 28, '#ffd43b', true); }
      else if (m === 'quiz') y = text('❓ ' + ex.quiz.q, PN.x, y, PN.w, 25, '#ffd43b', true);
      else if (m === 'end') { const ok = st.quiz === ex.quiz.ans; y = text(ok ? '✅ Oikein! Hienoa!' : '🤔 Oikea vastaus: ' + ex.quiz.opts[ex.quiz.ans], PN.x, y, PN.w, 28, ok ? '#8ce99a' : '#ffc078', true) + 10; y = text('Tiede-pisteet yhteensä: ' + st.total + ' p', PN.x, y, PN.w, 24, '#fff'); }
      L.forEach((b, k) => button(b, k));
    }
    c.fillStyle = '#8fa8c8'; c.font = '700 20px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(m === 'menu' ? 'Valitse koe: napauta, nuolet/tatti + OK' : 'Napauta, tai nuolet/tatti + OK · E = takaisin valikkoon', OW / 2, 548);
    c.fillText('C = vaihda kanavaa · Backspace = nouse sohvalta', OW / 2, 576);
    c.restore();
  }

  H.tiede = { EXPS, fresh, update, draw, pointer, btns, press, menu, reset, toResult, answer, exOf, nextStep };
  H.define && H.define('tiede', H.tiede);
})();
