// mathbank.js – 3.9: laaja, dedupattava kysymyspankki (perus + edistynyt)
(function () {
  const root = typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : {});
  const H = root.HYYTE || (root.HYYTE = {});
  const STORE = 'tvgames';
  const ROUND = 5;
  const SEEN_CAP = 100;

  function randInt(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(arr) { return arr[randInt(0, arr.length - 1)]; }
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = randInt(0, i); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function uniq(xs) { return [...new Set(xs)]; }
  function gcd(a, b) { a = Math.abs(a | 0); b = Math.abs(b | 0); while (b) { const t = a % b; a = b; b = t; } return a || 1; }
  function simp(a, b) { const g = gcd(a, b); return [a / g, b / g]; }
  function frac(a, b) { const s = simp(a, b); return s[1] === 1 ? String(s[0]) : s[0] + '/' + s[1]; }
  function fi(n) {
    if (typeof n === 'number') {
      if (!Number.isFinite(n)) return String(n);
      if (Number.isInteger(n)) return String(n);
      return String(Math.round(n * 10000) / 10000).replace('.', ',');
    }
    return String(n).replace('.', ',');
  }
  function normText(s) {
    return String(s || '').toLowerCase()
      .replace(/[−–—]/g, '-')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function normAns(s) {
    return String(s ?? '')
      .replace(/[−–—]/g, '-')
      .replace(/\s+/g, '')
      .replace('.', ',')
      .toLowerCase();
  }
  function normKey(q) { return normText(q && q.text) + '|' + normAns(q && q.answer); }

  function mcq(text, answer, wrongs, extra) {
    const ans = fi(answer);
    const opts = shuffle(uniq([ans, ...(wrongs || []).map(fi)])).slice(0, 4);
    if (!opts.includes(ans)) opts[0] = ans;
    // 3.14: täyttö ilman kaksoiskappaleita (ennen esim. "4x" → täyte "4" kahdesti)
    const pm = String(ans).match(/^([−-]?\d+(?:,\d+)?)(.*)$/);
    const base = pm ? Number(pm[1].replace(',', '.').replace('−', '-')) : 0, sfx = pm ? pm[2] : '';
    for (let d = 1; opts.length < 4 && d < 60; d++) { const c = fi(base + (d % 2 ? 1 : -1) * Math.ceil(d / 2)) + sfx; if (!opts.includes(c)) opts.push(c); }
    const q = Object.assign({ text, answer: ans, options: shuffle(opts).slice(0, 4), unit: '', entry: false, hint: '' }, extra || {});
    if (!q.meta) q.meta = {};
    if (q.meta.expected == null) q.meta.expected = ans;
    return q;
  }
  function entryQ(text, answer, extra) {
    const ans = fi(answer);
    const q = Object.assign({ text, answer: ans, options: null, unit: '', entry: true, hint: '' }, extra || {});
    if (!q.meta) q.meta = {};
    if (q.meta.expected == null) q.meta.expected = ans;
    return q;
  }

  function fmtSet(arr) { return '{' + arr.slice().sort((a, b) => a - b).join(', ') + '}'; }
  function parseSet(s) {
    return String(s).replace(/[{}]/g, '').split(',').map(x => x.trim()).filter(Boolean).map(Number).filter(n => !Number.isNaN(n)).sort((a, b) => a - b);
  }
  function setsEq(a, b) {
    const A = Array.isArray(a) ? a : parseSet(a), B = Array.isArray(b) ? b : parseSet(b);
    return A.length === B.length && A.every((v, i) => v === B[i]);
  }
  function randSet(n, max) {
    const s = new Set();
    n = Math.min(n, max);
    while (s.size < n) s.add(randInt(1, max));
    return [...s].sort((a, b) => a - b);
  }
  function union(a, b) { return uniq(a.concat(b)).sort((x, y) => x - y); }
  function inter(a, b) { const B = new Set(b); return a.filter(x => B.has(x)); }
  function diff(a, b) { const B = new Set(b); return a.filter(x => !B.has(x)); }

  const NAMES = ['Liisa', 'Matti', 'Aino', 'Eero', 'Sofia', 'Onni', 'Emma', 'Elias', 'Venla', 'Leo'];
  const ITEMS = ['karkkia', 'tarraa', 'kynää', 'kirjaa', 'kuulaa', 'korttia', 'nappia', 'helmeä'];

  // 3.14: mathvar.js tuo uudet pohjat (≈10× vaihtelu); loput v3.9-pohjista. Lopuksi siistitään:
  // syöttötehtävä vain kokonaisluvuille (TV:n näppäimistössä ei ole pilkkua/miinusta) ja harhautus ≠ vastaus.
  function genOnce(topic) {
    const V = H.mathvar;
    let q = null;
    if (V && V.has(topic) && Math.random() < V.share(topic)) q = V.gen(topic);
    if (!q) q = genOld(topic);
    return tidy(q);
  }
  function tidy(q) {
    if (!q) return q;
    if (q.entry && !/^\d+$/.test(String(q.answer))) {
      const n = Number(String(q.answer).replace(',', '.').replace(/[−–]/g, '-'));
      const w = Number.isFinite(n) ? [n + 1, n - 1, n * 10, n / 10, n + 0.1, n - 0.1, -n].map(fi) : [];
      const opts = shuffle(uniq([q.answer, ...w.filter(x => !eqv(x, q.answer))]).slice(0, 4));
      if (opts.length === 4) { q.entry = false; q.options = opts; }
    }
    if (q.options) {
      const out = [q.answer];
      for (const o of q.options) if (o !== q.answer && !out.some(x => eqv(x, o))) out.push(o);
      let k = 1; const base = Number(String(q.answer).replace(',', '.').replace(/[−–]/g, '-'));
      while (out.length < 4 && Number.isFinite(base) && k < 30) { const c = fi(base + (k % 2 ? 1 : -1) * Math.ceil(k / 2)); if (!out.some(x => eqv(x, c))) out.push(c); k++; }
      if (out.length >= 4) { const same = out.length === q.options.length && out.every(o => q.options.includes(o)); if (!same) q.options = shuffle(out.slice(0, 4)); }
    }
    return q;
  }
  function eqv(a, b) {
    if (normAns(a) === normAns(b)) return true;
    const V = H.mathvar; if (V && V.equiv) return V.equiv(a, b);
    return false;
  }
  function genOld(topic) {
    if (topic === 'kertotaulut') return genKertotaulut();
    if (topic === 'plusmiinus') return genPlusmiinus();
    if (topic === 'jako') return genJako();
    if (topic === 'murtoluvut') return genMurtoluvut();
    if (topic === 'mitat') return genMitat();
    if (topic === 'geometria') return genGeometria();
    if (topic === 'sanalliset') return genSanalliset();
    if (topic === 'murtoluvut2') return genMurtoluvut2();
    if (topic === 'desimaalit') return genDesimaalit();
    if (topic === 'prosentit') return genProsentit();
    if (topic === 'negatiiviset') return genNegatiiviset();
    if (topic === 'potenssit') return genPotenssit();
    if (topic === 'juuret') return genJuuret();
    if (topic === 'lausekkeet') return genLausekkeet();
    if (topic === 'yhtalot') return genYhtalot();
    if (topic === 'yhtaloparit') return genYhtaloparit();
    if (topic === 'funktiot') return genFunktiot();
    if (topic === 'polynomit') return genPolynomit();
    if (topic === 'pintaalat') return genPintaalat();
    if (topic === 'pythagoras') return genPythagoras();
    if (topic === 'trigonometria') return genTrigonometria();
    if (topic === 'joukot') return genJoukot();
    return mcq('1 + 1 = ?', 2, [0, 1, 3], { meta: { op: 'add', a: 1, b: 1 } });
  }

  function genKertotaulut() {
    const k = randInt(0, 3);
    const a = randInt(2, 10), b = randInt(2, 10), ans = a * b;
    const meta = { op: 'mul', a, b, expected: ans };
    if (k === 0) return mcq(`${a} · ${b} = ?`, ans, [ans + a, ans - b, a * (b + 1), (a + 1) * b, ans + 1], { hint: `${a} lisätään ${b} kertaa.`, meta });
    if (k === 1) return mcq(`Kuinka paljon on ${a} kertaa ${b}?`, ans, [ans + a, a + b, a * (b - 1) || ans + 2], { hint: 'Kertolasku: ' + a + ' · ' + b + '.', meta });
    if (k === 2) return mcq(`Laske tulo ${a} · ${b}.`, ans, [ans + b, a + b, ans - a], { hint: `${a} · ${b} = ${ans}.`, meta });
    return mcq(`${a} · ? = ${ans}. Mikä luku kuuluu tyhjään kohtaan?`, b, [a, ans, b + 1, b - 1 || a + 1], { hint: `${ans} : ${a} = ${b}.`, meta: { op: 'div', a: ans, b: a, expected: b } });
  }

  function genPlusmiinus() {
    const k = randInt(0, 4);
    if (k === 0) {
      const a = randInt(15, 480), b = randInt(11, 190), ans = a + b;
      return mcq(`${a} + ${b} = ?`, ans, [ans + 10, ans - 10, a + b - 100 > 0 ? a + b - 100 : ans + 20, Math.abs(a - b)], { hint: 'Laske yhteen huolellisesti, muista limitys.', meta: { op: 'add', a, b, expected: ans } });
    }
    if (k === 1) {
      const a = randInt(80, 700), b = randInt(15, Math.min(180, a - 1)), ans = a - b;
      return mcq(`${a} − ${b} = ?`, ans, [ans + 10, ans - 10, a + b, Math.abs(b - a)], { hint: 'Vähennyslasku: ' + a + ' − ' + b + '.', meta: { op: 'sub', a, b, expected: ans } });
    }
    if (k === 2) {
      const b = randInt(12, 80), ans = randInt(20, 90), a = ans + b;
      return mcq(`${a} − ? = ${ans}. Mikä luku puuttuu?`, b, [ans, a - ans + 1, a, b + 10], { hint: `${a} − ${ans} = ${b}.`, meta: { op: 'sub', a, b: ans, expected: b } });
    }
    if (k === 3) {
      const a = randInt(20, 150), b = randInt(20, 150), ans = a + b;
      return mcq(`Laske summa: ${a} + ${b}.`, ans, [ans + 10, Math.abs(a - b), ans - 20], { hint: 'Summa on yhteenlaskun tulos.', meta: { op: 'add', a, b, expected: ans } });
    }
    const a = randInt(200, 650), b = randInt(25, 180), ans = a - b;
    return entryQ(`${a} − ${b} = ?`, ans, { hint: 'Vähennä paikkapaikalta.', meta: { op: 'sub', a, b, expected: ans } });
  }

  function genJako() {
    const k = randInt(0, 3);
    const b = randInt(2, 10), q = randInt(3, 12), a = b * q;
    const meta = { op: 'div', a, b, expected: q };
    if (k === 0) return mcq(`${a} : ${b} = ?`, q, [q + 1, q - 1, b, a - b], { hint: `${b} · ${q} = ${a}.`, meta });
    if (k === 1) return mcq(`Jaa ${a} tasan ${b} osaan. Paljonko tulee yhteen osaan?`, q, [q + 1, b, a - b, q - 1 || q + 2], { hint: 'Jakolasku: ' + a + ' : ' + b + '.', meta });
    if (k === 2) return mcq(`Kuinka monta kertaa ${b} sisältyy lukuun ${a}?`, q, [q + 1, b, a, q * 2], { hint: `${a} : ${b} = ${q}.`, meta });
    return entryQ(`${a} : ${b} = ?`, q, { hint: `${b} · ? = ${a}.`, meta });
  }

  function genMurtoluvut() {
    const k = randInt(0, 7);
    if (k === 0) {
      let n = randInt(2, 10), m = randInt(2, 10);
      if (n === m) m = n === 10 ? 8 : n + 1;
      const bigger = n < m ? '1/' + n : '1/' + m;
      const smaller = n < m ? '1/' + m : '1/' + n;
      return mcq(`Kumpi on suurempi, 1/${n} vai 1/${m}?`, bigger, [smaller, 'yhtä suuret', '1/' + (n + m)], { hint: 'Yksikkömurtoluvussa pienempi nimittäjä tarkoittaa isompaa osaa.', meta: { op: 'cmpUnit', a: n, b: m, expected: bigger } });
    }
    if (k === 1) {
      const n = pick([3, 4, 5, 6, 8, 10]);
      return mcq(`Montako ${n === 3 ? 'kolmasosaa' : n === 4 ? 'neljäsosaa' : n === 5 ? 'viidesosaa' : n === 6 ? 'kuudesosaa' : n === 8 ? 'kahdeksasosaa' : 'kymmenesosaa'} on yhdessä kokonaisessa?`, n, [n - 1, n + 2, 2, 1], { hint: 'Kokonainen jaetaan ' + n + ' yhtä suureen osaan.', meta: { op: 'wholes', a: n, expected: n } });
    }
    if (k === 2) {
      const n = pick([3, 4, 5, 6, 8, 10]);
      const a = randInt(1, n - 1), b = randInt(1, n - a);
      const ans = frac(a + b, n);
      return mcq(`${a}/${n} + ${b}/${n} = ?`, ans, [frac(a + b, n * 2), frac(Math.max(1, a + b - 1), n), frac(a, b + n)], { hint: 'Samannimiset: laske osoittajat yhteen, nimittäjä pysyy.', meta: { op: 'fracAdd', a, b, n, expected: ans } });
    }
    if (k === 3) {
      const n = pick([3, 4, 5, 6, 8]);
      const a = randInt(2, n), b = randInt(1, a - 1);
      const ans = frac(a - b, n);
      return mcq(`${a}/${n} − ${b}/${n} = ?`, ans, [frac(a - b, n * 2), frac(a + b, n), frac(a, n)], { hint: 'Samannimiset: vähennä osoittajat, nimittäjä pysyy.', meta: { op: 'fracSub', a, b, n, expected: ans } });
    }
    if (k === 4) {
      const pairs = [[1, 2, 2, 4], [1, 2, 3, 6], [1, 2, 4, 8], [1, 3, 2, 6], [1, 3, 3, 9], [1, 4, 2, 8], [2, 4, 1, 2], [3, 6, 1, 2], [2, 6, 1, 3], [2, 8, 1, 4], [3, 9, 1, 3], [4, 8, 1, 2], [2, 10, 1, 5], [4, 10, 2, 5], [3, 12, 1, 4]];
      const [a, b, c, d] = pick(pairs);
      const ans = frac(c, d);
      return mcq(`Mikä on yhtä suuri kuin ${a}/${b}?`, ans, [frac(a, b * 2 === d ? b + 1 : b * 2), frac(a + 1, b), frac(c, d + b)], { hint: 'Laajenna tai supista samalla luvulla osoittaja ja nimittäjä.', meta: { op: 'equiv', expected: ans } });
    }
    if (k === 5) {
      const n = pick([3, 4, 5, 6, 8]);
      const eaten = randInt(1, n - 1);
      const ans = frac(n - eaten, n);
      return mcq(`Pitsasta on syöty ${eaten}/${n}. Kuinka suuri osa on jäljellä?`, ans, [frac(eaten, n), frac(n - eaten, n * 2), '1'], { hint: 'Jäljellä on 1 − ' + eaten + '/' + n + ' = ' + (n - eaten) + '/' + n + '.', meta: { op: 'fracSub', a: n, b: eaten, n, expected: ans } });
    }
    if (k === 6) {
      const a = pick([3, 4, 5]);
      const b = a === 3 ? pick([4, 5, 7]) : a === 4 ? pick([5, 6, 7]) : pick([6, 7, 8]);
      const bigger = '2/' + a; // 2/a vs 2/b, smaller denom is larger
      const left = '2/' + a, right = '2/' + b;
      const ans = a < b ? left : right;
      const other = ans === left ? right : left;
      return mcq(`Kumpi on suurempi, ${left} vai ${right}?`, ans, [other, 'yhtä suuret', '2/' + (a + b)], { hint: 'Sama osoittaja: pienempi nimittäjä on suurempi osa.', meta: { op: 'cmpNum', expected: ans } });
    }
    const n = pick([3, 4, 5, 6, 8, 10]);
    return mcq(`1 = ? / ${n}. Mikä luku kuuluu osoittajaan?`, n, [1, n - 1, n + 1, 2], { hint: 'Kokonainen on n/n, tässä ' + n + '/' + n + '.', meta: { op: 'wholes', a: n, expected: n } });
  }

  function genMitat() {
    const k = randInt(0, 9);
    if (k === 0) { const m = randInt(1, 12); return mcq(`Kuinka monta senttimetriä on ${m} metriä?`, m * 100, [m * 10, m, m * 100 + 50, m * 20], { unit: 'cm', hint: '1 m = 100 cm.', meta: { op: 'mul', a: m, b: 100, expected: m * 100 } }); }
    if (k === 1) { const cm = randInt(2, 15); return mcq(`${cm} cm = ? millimetriä`, cm * 10, [cm, cm * 100, cm * 5], { unit: 'mm', hint: '1 cm = 10 mm.', meta: { op: 'mul', a: cm, b: 10, expected: cm * 10 } }); }
    if (k === 2) { const km = randInt(1, 8); return mcq(`${km} kilometriä = ? metriä`, km * 1000, [km * 100, km * 10, km], { unit: 'm', hint: '1 km = 1000 m.', meta: { op: 'mul', a: km, b: 1000, expected: km * 1000 } }); }
    if (k === 3) { const l = randInt(1, 9); return mcq(`${l} litraa = ? desilitraa`, l * 10, [l, l * 100, l * 2], { unit: 'dl', hint: '1 l = 10 dl.', meta: { op: 'mul', a: l, b: 10, expected: l * 10 } }); }
    if (k === 4) { const l = randInt(1, 5); return mcq(`${l} litraa = ? millilitraa`, l * 1000, [l * 100, l * 10, 1000], { unit: 'ml', hint: '1 l = 1000 ml.', meta: { op: 'mul', a: l, b: 1000, expected: l * 1000 } }); }
    if (k === 5) { const kg = randInt(1, 8); return mcq(`${kg} kilogrammaa = ? grammaa`, kg * 1000, [kg * 100, kg * 10, 1000], { unit: 'g', hint: '1 kg = 1000 g.', meta: { op: 'mul', a: kg, b: 1000, expected: kg * 1000 } }); }
    if (k === 6) { const h = randInt(2, 8); return mcq(`Kuinka monta minuuttia on ${h} tunnissa?`, h * 60, [h * 24, 60, h * 100], { unit: 'min', hint: '1 h = 60 min.', meta: { op: 'mul', a: h, b: 60, expected: h * 60 } }); }
    if (k === 7) { const min = pick([2, 3, 4, 5, 6]); return mcq(`${min} minuuttia = ? sekuntia`, min * 60, [min * 100, 60, min * 10], { unit: 's', hint: '1 min = 60 s.', meta: { op: 'mul', a: min, b: 60, expected: min * 60 } }); }
    if (k === 8) { const d = randInt(2, 6); return mcq(`${d} vuorokautta = ? tuntia`, d * 24, [d * 60, 24, d * 10], { unit: 'h', hint: '1 vrk = 24 h.', meta: { op: 'mul', a: d, b: 24, expected: d * 24 } }); }
    const m = randInt(2, 15); return mcq(`${m * 100} cm = ? metriä`, m, [m * 10, m * 100, m + 1], { unit: 'm', hint: '100 cm = 1 m, joten jaa sadalla.', meta: { op: 'div', a: m * 100, b: 100, expected: m } });
  }

  function genGeometria() {
    const k = randInt(0, 6);
    if (k === 0) {
      const a = randInt(3, 12), b = randInt(3, 12), ans = 2 * (a + b);
      return mcq(`Suorakulmion sivut ovat ${a} cm ja ${b} cm. Mikä on piiri?`, ans, [a + b, a * b, 2 * a + b], { unit: 'cm', hint: 'Piiri = 2 · (pituus + leveys).', meta: { op: 'perim', a, b, expected: ans } });
    }
    if (k === 1) {
      const a = randInt(3, 12), b = randInt(3, 11), ans = a * b;
      return mcq(`Suorakulmion sivut ovat ${a} cm ja ${b} cm. Mikä on pinta-ala?`, ans, [2 * (a + b), a + b, a * b * 2], { unit: 'cm²', hint: 'A = kanta · korkeus.', meta: { op: 'mul', a, b, expected: ans } });
    }
    if (k === 2) {
      const s = randInt(3, 12), ans = s * s;
      return mcq(`Neliön sivu on ${s} cm. Mikä on pinta-ala?`, ans, [4 * s, s + s, s * 2], { unit: 'cm²', hint: 'Neliön ala on sivu².', meta: { op: 'mul', a: s, b: s, expected: ans } });
    }
    if (k === 3) {
      const s = randInt(3, 14), ans = 4 * s;
      return mcq(`Neliön sivu on ${s} cm. Mikä on piiri?`, ans, [s * s, 2 * s, s + 4], { unit: 'cm', hint: 'Neliöllä on neljä yhtä pitkää sivua.', meta: { op: 'mul', a: 4, b: s, expected: ans } });
    }
    if (k === 4) {
      const map = { kolmiolla: 3, neliöllä: 4, suorakulmiolla: 4, viisikulmiolla: 5, kuusikulmiolla: 6 };
      const name = pick(Object.keys(map)), ans = map[name];
      return mcq(`Montako kulmaa on ${name}?`, ans, [ans + 1, ans - 1, 8, 2], { hint: 'Kulmia on yhtä monta kuin sivuja.', meta: { expected: ans } });
    }
    if (k === 5) {
      const map = { kolmiolla: 3, neliöllä: 4, viisikulmiolla: 5, kuusikulmiolla: 6, kahdeksankulmiolla: 8 };
      const name = pick(Object.keys(map)), ans = map[name];
      return mcq(`Montako sivua on ${name}?`, ans, [ans + 1, ans - 1, 4], { hint: 'Säännöllisen monikulmion nimi kertoo sivujen määrän.', meta: { expected: ans } });
    }
    const a = pick([4, 6, 8, 10, 12]), h = pick([3, 4, 5, 6, 8]);
    const ans = (a * h) / 2;
    return mcq(`Kolmion kanta on ${a} cm ja korkeus ${h} cm. Mikä on pinta-ala?`, ans, [a * h, a + h, 2 * a + h], { unit: 'cm²', hint: 'Kolmion ala = kanta · korkeus / 2.', meta: { op: 'triArea', a, b: h, expected: ans } });
  }

  function genSanalliset() {
    const name = pick(NAMES), item = pick(ITEMS), k = randInt(0, 4);
    if (k === 0) {
      const a = randInt(18, 60), b = randInt(5, 16);
      const ans = a - b;
      return mcq(`${name}${name === `Elias` ? `i` : ``}lla on ${a} ${item}. Hän antaa ${b} kaverille. Montako jää?`, ans, [a + b, ans + 1, b], { hint: 'Vähennä annetut jäljellä olevista.', meta: { op: 'sub', a, b, expected: ans } });
    }
    if (k === 1) {
      const r = randInt(3, 9), t = randInt(4, 10), ans = r * t;
      return mcq(`Luokassa on ${r} riviä, kussakin ${t} tuolia. Montako tuolia on yhteensä?`, ans, [r + t, r * (t - 1), 2 * (r + t)], { hint: 'Kertolasku: rivit · tuolit.', meta: { op: 'mul', a: r, b: t, expected: ans } });
    }
    if (k === 2) {
      const pack = pick([4, 5, 6, 8, 10]), n = randInt(3, 9), ans = pack * n;
      return mcq(`Yhdessä paketissa on ${pack} ${item}. Montako on ${n} paketissa?`, ans, [pack + n, pack * (n - 1), n], { hint: `${pack} · ${n} = ${ans}.`, meta: { op: 'mul', a: pack, b: n, expected: ans } });
    }
    if (k === 3) {
      const p = randInt(4, 10), kpl = randInt(2, 6), tot = p * kpl, ans = kpl;
      return mcq(`${p} lasta jakaa ${tot} ${item} tasan. Montako saa kukin?`, ans, [p, ans + 1, tot], { hint: `${tot} : ${p} = ${ans}.`, meta: { op: 'div', a: tot, b: p, expected: ans } });
    }
    const a = randInt(8, 25), b = randInt(6, 20), c = randInt(4, 15), ans = a + b + c;
    return mcq(`${name} keräsi maanantaina ${a}, tiistaina ${b} ja keskiviikkona ${c} ${item}. Montako yhteensä?`, ans, [a + b, a + c, ans - 1], { hint: 'Laske kolme määrää yhteen.', meta: { op: 'add3', a, b, c, expected: ans } });
  }

  function genMurtoluvut2() {
    const k = randInt(0, 6);
    if (k === 0) {
      const n = pick([4, 5, 6, 8, 10, 12]);
      const a = randInt(1, n - 2), b = randInt(1, n - a);
      const ans = frac(a + b, n);
      return mcq(`${a}/${n} + ${b}/${n} = ?`, ans, [frac(a + b, n * 2), frac(a, n), frac(Math.max(1, a + b - 1), n)], { hint: 'Samannimiset: osoittajat yhteen.', meta: { op: 'fracAdd', a, b, n, expected: ans } });
    }
    if (k === 1) {
      const n = pick([5, 6, 8, 10, 12]);
      const a = randInt(2, n), b = randInt(1, a - 1);
      const ans = frac(a - b, n);
      return mcq(`${a}/${n} − ${b}/${n} = ?`, ans, [frac(a + b, n), frac(a - b, 2 * n), frac(a, n)], { hint: 'Samannimiset: vähennä osoittajat.', meta: { op: 'fracSub', a, b, n, expected: ans } });
    }
    if (k === 2) {
      const pairs = [[1, 2, 1, 4], [1, 2, 1, 6], [1, 2, 1, 8], [1, 3, 1, 6], [2, 3, 1, 6], [1, 4, 1, 2], [1, 5, 1, 10], [3, 10, 1, 5]];
      const [a, b, c, d] = pick(pairs);
      const num = a * d + c * b, den = b * d;
      const ans = frac(num, den);
      return mcq(`${a}/${b} + ${c}/${d} = ?`, ans, [frac(a + c, b + d), frac(a + c, den), frac(num, den * 2)], { hint: 'Yhteinen nimittäjä ' + den + ': muunna samannimisiksi ja laske osoittajat.', meta: { op: 'fracAdd2', expected: ans } });
    }
    if (k === 3) {
      const pairs = [[1, 2, 1, 4], [3, 4, 1, 2], [5, 6, 1, 3], [7, 8, 1, 4], [2, 3, 1, 6]];
      const [a, b, c, d] = pick(pairs);
      const num = a * d - c * b, den = b * d;
      const ans = frac(num, den);
      return mcq(`${a}/${b} − ${c}/${d} = ?`, ans, [frac(a - c, b), frac(Math.abs(num) + 1, den), frac(a, d)], { hint: 'Yhteinen nimittäjä ' + den + '.', meta: { op: 'fracSub2', expected: ans } });
    }
    if (k === 4) {
      const a = pick([2, 3, 4, 6, 8, 9, 10, 12, 14, 15, 16, 18]), b = pick([4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20]);
      if (gcd(a, b) === 1 || a >= b) return genMurtoluvut2();
      const ans = frac(a, b);
      return mcq(`Supista ${a}/${b}.`, ans, [frac(a, b * 2), a + '/' + (b / 2), frac(a + 1, b)], { hint: 'Jaa osoittaja ja nimittäjä suurimmalla yhteisellä tekijällä.', meta: { op: 'simp', expected: ans } });
    }
    if (k === 5) {
      const wholes = randInt(1, 4), n = pick([2, 3, 4, 5]), part = randInt(1, n - 1);
      const ans = frac(wholes * n + part, n);
      return mcq(`Muuta murtoluvuksi: ${wholes} ${part}/${n}.`, ans, [frac(wholes + part, n), frac(wholes * n, n), String(wholes) + '/' + n], { hint: `${wholes} kokonaista = ${wholes * n}/${n}, lisää ${part}/${n}.`, meta: { expected: ans } });
    }
    const n = pick([2, 3, 4, 5]), a = randInt(1, n), kpl = randInt(2, 6);
    const ans = frac(a * kpl, n);
    return mcq(`${a}/${n} · ${kpl} = ?`, ans, [frac(a, n * kpl), frac(a + kpl, n), String(kpl)], { hint: 'Kerro osoittaja: ' + a + ' · ' + kpl + '/' + n + '.', meta: { expected: ans } });
  }

  function genDesimaalit() {
    const k = randInt(0, 5);
    if (k === 0) {
      const a = randInt(5, 45) / 10, b = randInt(3, 20) / 10, ans = Math.round((a + b) * 10) / 10;
      return mcq(`${fi(a)} + ${fi(b)} = ?`, fi(ans), [fi(ans + 0.1), fi(ans - 0.2), fi(Math.round((a + b) * 10) / 100)], { hint: 'Laske kymmenesosat ja muista limitys.', meta: { op: 'add', a, b, expected: fi(ans) } });
    }
    if (k === 1) {
      const a = randInt(20, 80) / 10, b = randInt(5, 19) / 10, ans = Math.round((a - b) * 10) / 10;
      if (ans <= 0) return genDesimaalit();
      return mcq(`${fi(a)} − ${fi(b)} = ?`, fi(ans), [fi(ans + 0.2), fi(a + b), fi(Math.abs(ans) + 1)], { hint: 'Aseta pilkut allekkain.', meta: { op: 'sub', a, b, expected: fi(ans) } });
    }
    if (k === 2) {
      const pairs = [['0,5', '1/2'], ['0,25', '1/4'], ['0,75', '3/4'], ['0,2', '1/5'], ['0,1', '1/10'], ['0,125', '1/8'], ['1,5', '3/2'], ['0,4', '2/5'], ['2,5', '5/2']];
      const [dec, fr] = pick(pairs);
      return mcq(`${dec} on sama kuin…`, fr, [frac(1, 3), frac(2, 3), dec.replace(',', '/')], { hint: 'Muuta desimaali murtoluvuksi ja supista.', meta: { expected: fr } });
    }
    if (k === 3) {
      const a = randInt(11, 49) / 10, b = randInt(11, 49) / 10;
      if (a === b) return genDesimaalit();
      const ans = a > b ? fi(a) : fi(b);
      const other = a > b ? fi(b) : fi(a);
      return mcq(`Kumpi on suurempi, ${fi(a)} vai ${fi(b)}?`, ans, [other, 'yhtä suuret', fi(a + b)], { hint: 'Vertaa ensin kokonaisosa, sitten kymmenesosat.', meta: { expected: ans } });
    }
    if (k === 4) {
      const a = randInt(105, 490) / 100, b = randInt(15, 90) / 100, ans = Math.round((a + b) * 100) / 100;
      return entryQ(`${fi(a)} + ${fi(b)} = ?`, fi(ans), { hint: 'Sadasosat allekkain.', meta: { op: 'add', a, b, expected: fi(ans) } });
    }
    const a = randInt(200, 800) / 100, b = randInt(25, 150) / 100, ans = Math.round((a - b) * 100) / 100;
    if (ans <= 0) return genDesimaalit();
    return mcq(`${fi(a)} − ${fi(b)} = ?`, fi(ans), [fi(ans + 0.1), fi(a + b), fi(ans - 0.1)], { hint: 'Vähennä sadasosat paikkapaikalta.', meta: { op: 'sub', a, b, expected: fi(ans) } });
  }

  function genProsentit() {
    const k = randInt(0, 4);
    if (k === 0) {
      const a = pick([20, 25, 40, 50, 60, 80, 100, 120, 200, 250]);
      const p = pick([5, 10, 20, 25, 50, 1, 2]);
      if ((a * p) % 100 !== 0) return genProsentit();
      const ans = a * p / 100;
      return mcq(`Mikä on ${p} % luvusta ${a}?`, ans, [p, a - p, ans * 2, a / 10], { hint: `${p} % = ${fi(p / 100)}. Kerro: ${fi(p / 100)} · ${a}.`, meta: { op: 'pctOf', a, p, expected: ans } });
    }
    if (k === 1) {
      const whole = pick([20, 25, 40, 50, 80, 100, 200]);
      const p = pick([10, 20, 25, 40, 50]);
      const part = whole * p / 100;
      if (!Number.isInteger(part)) return genProsentit();
      return mcq(`Kuinka monta prosenttia on ${part} luvusta ${whole}?`, p + ' %', [String(part) + ' %', (100 - p) + ' %', (p / 10) + ' %'], { hint: '(osa : koko) · 100 %.', meta: { expected: p + ' %' } });
    }
    if (k === 2) {
      const price = pick([20, 40, 48, 50, 60, 80, 100]);
      const p = pick([10, 20, 25, 50]);
      const off = price * p / 100;
      if (!Number.isInteger(off)) return genProsentit();
      const ans = price - off;
      return mcq(`Tuote maksaa ${price} € ja on ${p} % alennuksessa. Mikä on uusi hinta?`, ans, [off, price + off, price - p], { unit: '€', hint: 'Alennus on ' + off + ' €, joten hinta on ' + price + ' − ' + off + '.', meta: { expected: ans } });
    }
    if (k === 3) {
      const pairs = [['1/4', '25 %'], ['1/2', '50 %'], ['1/5', '20 %'], ['1/10', '10 %'], ['3/4', '75 %'], ['1/1', '100 %'], ['1/8', '12,5 %']];
      const [fr, pct] = pick(pairs);
      return mcq(`Kuinka monta prosenttia on ${fr}?`, pct, ['4 %', '14 %', '40 %', '5 %'], { hint: 'Muuta murtoluku sadasosiksi.', meta: { expected: pct } });
    }
    const a = pick([30, 40, 50, 80, 100]), p = pick([10, 20, 25]);
    const ans = a + a * p / 100;
    return mcq(`Luku ${a} kasvaa ${p} %. Mikä on uusi arvo?`, ans, [a * p / 100, a - a * p / 100, a + p], { hint: 'Uusi arvo = alkuperäinen + lisäys, eli ' + a + ' + ' + (a * p / 100) + '.', meta: { expected: ans } });
  }

  function genNegatiiviset() {
    const k = randInt(0, 5);
    if (k === 0) {
      const a = randInt(2, 12), b = randInt(a + 1, 18), ans = b - a;
      return mcq(`−${a} + ${b} = ?`, ans, [-(b - a), a + b, -(a + b)], { hint: `Lähde luvusta −${a} ja kulje ${b} askelta oikealle.`, meta: { op: 'add', a: -a, b, expected: ans } });
    }
    if (k === 1) {
      const a = randInt(3, 12), b = randInt(a + 1, 18), ans = a - b;
      return mcq(`${a} − ${b} = ?`, ans, [b - a, a + b, -(a + b)], { hint: 'Tulos on negatiivinen, koska ' + b + ' on suurempi.', meta: { op: 'sub', a, b, expected: ans } });
    }
    if (k === 2) {
      const a = randInt(2, 9), b = randInt(2, 9), ans = -(a + b);
      return mcq(`−${a} + (−${b}) = ?`, ans, [a + b, a - b, -(a - b)], { hint: 'Kaksi liikettä vasemmalle: summaa itseisarvot ja pidä miinus.', meta: { op: 'add', a: -a, b: -b, expected: ans } });
    }
    if (k === 3) {
      const a = randInt(2, 9);
      return mcq(`−(−${a}) = ?`, a, [-a, 0, -2 * a], { hint: 'Kaksi miinusta kumoavat toisensa.', meta: { expected: a } });
    }
    if (k === 4) {
      const t1 = randInt(1, 8), t2 = randInt(2, 10), ans = -t1 - t2;
      return mcq(`Lämpötila on −${t1} °C ja laskee vielä ${t2} astetta. Mikä on uusi lukema?`, ans, [-(t1 - t2), t1 + t2, -t2], { hint: '−' + t1 + ' − ' + t2 + ' = −' + (t1 + t2) + '.', meta: { op: 'add', a: -t1, b: -t2, expected: ans } });
    }
    const a = randInt(4, 12), b = randInt(1, 8), ans = -a + b;
    return entryQ(`−${a} + ${b} = ?`, ans, { hint: 'Kulje lukusuoralla ' + b + ' askelta oikealle kohdasta −' + a + '.', meta: { op: 'add', a: -a, b, expected: ans } });
  }

  function genPotenssit() {
    const k = randInt(0, 5);
    if (k === 0) {
      const a = pick([2, 3, 4, 5, 6, 7, 8, 9, 10]);
      const n = a >= 6 ? 2 : pick([2, 3]);
      if (a === 2 && Math.random() < 0.4) {
        const n2 = pick([2, 3, 4, 5]);
        return mcq(`2${n2 === 2 ? '²' : n2 === 3 ? '³' : n2 === 4 ? '⁴' : '⁵'} = ?`, 2 ** n2, [2 * n2, 2 ** n2 + 2, n2 * n2], { hint: '2 kerrotaan itsellään ' + n2 + ' kertaa.', meta: { op: 'pow', a: 2, b: n2, expected: 2 ** n2 } });
      }
      const ans = a ** n;
      const sup = n === 2 ? '²' : '³';
      return mcq(`${a}${sup} = ?`, ans, [a * n, a + n, a ** 2 === ans ? a * a + a : a ** 2], { hint: `${a} kerrotaan itsellään ${n} kertaa.`, meta: { op: 'pow', a, b: n, expected: ans } });
    }
    if (k === 1) {
      const n = randInt(1, 4), ans = 10 ** n;
      return mcq(`10${n === 1 ? '¹' : n === 2 ? '²' : n === 3 ? '³' : '⁴'} = ?`, ans, [10 * n, 10 ** (n - 1) || 1, 10 ** n * 10], { hint: 'Kymmenen potenssit: 10, 100, 1000, 10 000.', meta: { op: 'pow', a: 10, b: n, expected: ans } });
    }
    if (k === 2) {
      const a = pick([2, 3, 4, 5, 7, 9, 12]);
      return mcq(`${a}⁰ = ?`, 1, [0, a, 10], { hint: 'Mikä tahansa nollasta poikkeava luku potenssiin 0 on 1.', meta: { expected: 1 } });
    }
    if (k === 3) {
      const a = pick([2, 3, 5, 10]), m = randInt(1, 3), n = randInt(1, 3);
      if (a ** (m + n) > 1000) return genPotenssit();
      const ans = a ** (m + n);
      return mcq(`${a}${supOf(m)} · ${a}${supOf(n)} = ?`, ans, [a ** (m * n), a * (m + n), a ** m + a ** n], { hint: 'Sama kanta: laske eksponentit yhteen, ' + a + ' potenssiin ' + (m + n) + '.', meta: { op: 'pow', a, b: m + n, expected: ans } });
    }
    if (k === 4) {
      const a = pick([2, 3, 4, 5, 6]);
      return mcq(`${a}¹ = ?`, a, [1, a + 1, a * a], { hint: 'Luku potenssiin 1 on luku itse.', meta: { expected: a } });
    }
    const a = pick([2, 3, 4, 5]), ans = a * a * a;
    return entryQ(`${a}³ = ?`, ans, { hint: a + ' · ' + a + ' · ' + a + '.', meta: { op: 'pow', a, b: 3, expected: ans } });
  }
  function supOf(n) { return n === 1 ? '¹' : n === 2 ? '²' : n === 3 ? '³' : n === 4 ? '⁴' : '^' + n; }

  function genJuuret() {
    const squares = [4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144];
    const cubes = [[8, 2], [27, 3], [64, 4], [125, 5], [1, 1]];
    const k = randInt(0, 4);
    if (k === 0) {
      const s = pick(squares), ans = Math.sqrt(s);
      return mcq(`√${s} = ?`, ans, [s / 2, ans + 1, s - 1], { hint: `Mikä luku kertaa itsensä on ${s}?`, meta: { op: 'sqrt', a: s, expected: ans } });
    }
    if (k === 1) {
      const a = pick([4, 9, 16, 25, 36]), b = pick([4, 9, 16, 25]);
      const ans = Math.sqrt(a) * Math.sqrt(b);
      return mcq(`√(${a} · ${b}) = ?`, ans, [Math.sqrt(a) + Math.sqrt(b), a * b, ans + 1], { hint: '√(a·b) = √a · √b, kun a,b ≥ 0.', meta: { expected: ans } });
    }
    if (k === 2) {
      const [c, r] = pick(cubes);
      return mcq(`∛${c} = ?`, r, [c / 2, r + 1, c - r], { hint: r + ' · ' + r + ' · ' + r + ' = ' + c + '.', meta: { expected: r } });
    }
    if (k === 3) {
      const s = pick(squares);
      return entryQ(`√${s} = ?`, Math.sqrt(s), { hint: Math.sqrt(s) + ' · ' + Math.sqrt(s) + ' = ' + s + '.', meta: { op: 'sqrt', a: s, expected: Math.sqrt(s) } });
    }
    const r = pick([3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    return mcq(`${r}² = ?`, r * r, [2 * r, r * r + r, r + r], { hint: 'Neliö ja neliöjuuri ovat käänteisiä.', meta: { op: 'pow', a: r, b: 2, expected: r * r } });
  }

  function genLausekkeet() {
    const k = randInt(0, 4);
    if (k === 0) {
      const a = randInt(2, 8), b = randInt(1, 12), x = randInt(2, 10), ans = a * x + b;
      return entryQ(`Sijoita x = ${x} lausekkeeseen ${a}x + ${b}. Mikä arvo saadaan?`, ans, { hint: `Laske ${a} · ${x} + ${b}.`, meta: { op: 'axpb', a, b, x, expected: ans } });
    }
    if (k === 1) {
      const a = randInt(2, 9), b = randInt(1, 8), ans = a + b;
      return mcq(`Yhdistä termit: ${a}x + ${b}x = ?`, `${ans}x`, [`${ans}`, `${a}x${b}x`, `${a * b}x`, `${ans}x²`], { hint: 'Samanmuotoiset termit: kertoimet yhteen, x säilyy.', meta: { expected: ans + 'x' } });
    }
    if (k === 2) {
      const a = randInt(2, 7), b = randInt(2, 9);
      return mcq(`Supista: ${a}(x + ${b}) = ?`, `${a}x + ${a * b}`, [`${a}x + ${b}`, `x + ${a * b}`, `${a}x + ${a}`], { hint: `Osittelu: ${a} · x ja ${a} · ${b}.`, meta: { expected: a + 'x + ' + (a * b) } });
    }
    if (k === 3) {
      const a = randInt(2, 6), b = randInt(1, 5), c = randInt(1, 8);
      return mcq(`Yhdistä: ${a}x + ${c} + ${b}x = ?`, `${a + b}x + ${c}`, [`${a + b + c}x`, `${a}x + ${b + c}`, `${a + c}x + ${b}`], { hint: `x-termit: ${a} + ${b} = ${a + b}. Vakio ${c} jää.`, meta: { expected: (a + b) + 'x + ' + c } });
    }
    const a = randInt(2, 6), b = randInt(2, 8), x = randInt(2, 7), ans = a * x - b;
    return entryQ(`Sijoita x = ${x} lausekkeeseen ${a}x − ${b}.`, ans, { hint: `${a} · ${x} − ${b}.`, meta: { expected: ans } });
  }

  function genYhtalot() {
    const k = randInt(0, 4);
    if (k === 0) {
      const a = randInt(3, 20), x = randInt(2, 16);
      return entryQ(`x + ${a} = ${a + x}. Mikä on x?`, x, { hint: `Vähennä ${a} molemmilta puolilta.`, meta: { expected: x } });
    }
    if (k === 1) {
      const a = randInt(2, 9), x = randInt(2, 14);
      return entryQ(`${a}x = ${a * x}. Mikä on x?`, x, { hint: `Jaa molemmat puolet luvulla ${a}.`, meta: { expected: x } });
    }
    if (k === 2) {
      const a = randInt(2, 7), b = randInt(2, 18), x = randInt(2, 12);
      return entryQ(`${a}x + ${b} = ${a * x + b}. Mikä on x?`, x, { hint: `Vähennä ensin ${b}, saat ${a}x = ${a * x}. Jaa luvulla ${a}.`, meta: { expected: x } });
    }
    if (k === 3) {
      const a = randInt(2, 6), x = randInt(2, 10);
      return entryQ(`${a}(x + 1) = ${a * (x + 1)}. Mikä on x?`, x, { hint: `Jaa ensin luvulla ${a}: x + 1 = ${x + 1}.`, meta: { expected: x } });
    }
    const a = randInt(2, 8), b = randInt(1, 10), x = randInt(3, 12);
    return entryQ(`${a}x − ${b} = ${a * x - b}. Mikä on x?`, x, { hint: `Lisää ${b} molemmille, jaa sitten luvulla ${a}.`, meta: { expected: x } });
  }

  function genYhtaloparit() {
    const k = randInt(0, 3);
    if (k === 0) {
      const y = randInt(2, 9), d = randInt(1, 7), x = y + d, s = x + y;
      return entryQ(`x + y = ${s} ja x = y + ${d}. Mikä on y?`, y, { hint: `Sijoita x: (y + ${d}) + y = ${s} → y = ${y}.`, meta: { expected: y } });
    }
    if (k === 1) {
      const y = randInt(1, 8), x = randInt(y + 1, 12), s = x + y, d = x - y;
      return mcq(`x + y = ${s} ja x − y = ${d}. Mikä on pari (x, y)?`, `(${x}, ${y})`, [`(${y}, ${x})`, `(${s}, ${d})`, `(${x}, ${d})`], { hint: `Laske yhtälöt yhteen: 2x = ${s + d} → x = ${x}.`, meta: { expected: '(' + x + ', ' + y + ')' } });
    }
    if (k === 2) {
      const y = randInt(1, 8), x = randInt(2, 10);
      return entryQ(`x + y = ${x + y} ja y = ${y}. Mikä on x?`, x, { hint: `Sijoita y = ${y} ensimmäiseen yhtälöön.`, meta: { expected: x } });
    }
    const x = randInt(2, 9), y = randInt(2, 9);
    return entryQ(`x + y = ${x + y} ja x − y = ${x - y}. Mikä on x?`, x, { hint: 'Laske yhtälöt yhteen, jolloin y häviää: 2x = ' + (2 * x) + '.', meta: { expected: x } });
  }

  function genFunktiot() {
    const k = randInt(0, 4);
    if (k === 0) {
      const a = randInt(2, 6), b = randInt(0, 9), x = randInt(0, 8), ans = a * x + b;
      return entryQ(`f(x) = ${a}x + ${b}. Mikä on f(${x})?`, ans, { hint: `Sijoita x = ${x}: ${a}·${x} + ${b}.`, meta: { op: 'axpb', a, b, x, expected: ans } });
    }
    if (k === 1) {
      const a = randInt(-5, 6) || 2, b = randInt(0, 9);
      return mcq(`Suoralla y = ${a}x + ${b} kulmakerroin on…`, a, [b, a + b, -a === a ? a + 1 : -a], { hint: 'Muodossa y = kx + b luku k on kulmakerroin.', meta: { expected: a } });
    }
    if (k === 2) {
      const a = randInt(2, 6), b = randInt(-4, 8);
      return mcq(`Missä kohdassa y = ${a}x + ${b} leikkaa y-akselin?`, b, [a, 0, a + b], { hint: 'Y-akseli: x = 0, joten y = b.', meta: { expected: b } });
    }
    if (k === 3) {
      const a = randInt(2, 5), b = randInt(1, 6), x = pick([3, 4, 5, 6]), ans = a * x + b;
      return entryQ(`y = ${a}x + ${b}. Mikä on y, kun x = ${x}?`, ans, { hint: `y = ${a}·${x} + ${b}.`, meta: { expected: ans } });
    }
    const a = randInt(2, 5), b = randInt(1, 7);
    return mcq(`Taulukossa x kasvaa yhdellä ja y kasvaa ${a}:lla, ja kun x = 0, y = ${b}. Mikä on suoran yhtälö?`, `y = ${a}x + ${b}`, [`y = ${b}x + ${a}`, `y = ${a}x`, `y = x + ${a + b}`], { hint: 'Kulmakerroin k = ' + a + ', vakiotermi b = ' + b + '.', meta: { expected: 'y = ' + a + 'x + ' + b } });
  }

  function genPolynomit() {
    const k = randInt(0, 4);
    if (k === 0) {
      const items = [
        ['2x² + 3x − 5', 2],
        ['x³ + 4x + 1', 3],
        ['7x + 2', 1],
        ['5', 0],
        ['x⁴ − x', 4],
        ['3x² − 1', 2],
        ['4x³ + x² + x', 3],
      ];
      const [poly, deg] = pick(items);
      return mcq(`Mikä on polynomin ${poly} aste?`, deg, [deg + 1, Math.max(0, deg - 1), 5], { hint: 'Aste on korkein eksponentti.', meta: { expected: deg } });
    }
    if (k === 1) {
      const a = randInt(1, 5), b = randInt(1, 5), c = randInt(1, 4), d = randInt(1, 4);
      return mcq(`(${a}x² + ${c}x) + (${b}x² + ${d}x) = ?`, `${a + b}x² + ${c + d}x`, [`${a + b}x² + ${c}x`, `${a}x² + ${b}x`, `${a + b}x³`], { hint: `Yhdistä x²-termit ${a}+${b} ja x-termit ${c}+${d}.`, meta: { expected: (a + b) + 'x² + ' + (c + d) + 'x' } });
    }
    if (k === 2) {
      const a = randInt(1, 6), b = randInt(1, 6);
      return mcq(`(x + ${a})(x + ${b}) = ?`, `x² + ${a + b}x + ${a * b}`, [`x² + ${a * b}x + ${a + b}`, `x² + ${a + b}`, `x² + ${a}x + ${b}`], { hint: `Osittelu: x² + ${b}x + ${a}x + ${a * b}.`, meta: { expected: 'x² + ' + (a + b) + 'x + ' + (a * b) } });
    }
    if (k === 3) {
      const items = [['x³ + 4x + 1', 1], ['2x² − 5', -5], ['x + 7', 7], ['3x² + 2x − 4', -4], ['5x − 2', -2]];
      const [poly, c] = pick(items);
      return mcq(`Mikä on polynomin ${poly} vakiotermi?`, c, [c + 1, 0, Math.abs(c) + 2], { hint: 'Vakiotermi on termi ilman x:ää.', meta: { expected: c } });
    }
    const a = randInt(2, 5);
    return mcq(`(x + ${a})(x − ${a}) = ?`, `x² − ${a * a}`, [`x² + ${a * a}`, `x² − ${a}`, `x² + ${2 * a}x − ${a * a}`], { hint: 'Muistikaava (x+a)(x−a) = x² − a².', meta: { expected: 'x² − ' + (a * a) } });
  }

  function genPintaalat() {
    const k = randInt(0, 5);
    if (k === 0) {
      const a = randInt(3, 14), b = randInt(3, 13), ans = a * b;
      return mcq(`Suorakulmion sivut ${a} cm ja ${b} cm. Pinta-ala?`, ans, [2 * (a + b), a + b, a * b * 2], { unit: 'cm²', hint: 'A = kanta · korkeus.', meta: { op: 'mul', a, b, expected: ans } });
    }
    if (k === 1) {
      const a = pick([4, 6, 8, 10, 12, 14]), h = pick([3, 4, 5, 6, 7, 8]), ans = (a * h) / 2;
      return mcq(`Kolmion kanta ${a} cm, korkeus ${h} cm. Pinta-ala?`, ans, [a * h, a + h, 2 * a + h], { unit: 'cm²', hint: 'Kolmion ala on kanta · korkeus / 2.', meta: { op: 'triArea', a, b: h, expected: ans } });
    }
    if (k === 2) {
      const s = randInt(3, 14), ans = s * s;
      return mcq(`Neliön sivu on ${s} cm. Pinta-ala?`, ans, [4 * s, 2 * s, s * s * 2], { unit: 'cm²', hint: 'Neliön ala on sivu².', meta: { op: 'mul', a: s, b: s, expected: ans } });
    }
    if (k === 3) {
      const a = randInt(2, 6), b = randInt(2, 5), c = randInt(2, 6), ans = a * b * c;
      return mcq(`Laatikon sivut ${a} m, ${b} m ja ${c} m. Tilavuus?`, ans, [a * b, 2 * (a * b + b * c + a * c), a + b + c], { unit: 'm³', hint: 'V = pituus · leveys · korkeus.', meta: { op: 'mul3', a, b, c, expected: ans } });
    }
    if (k === 4) {
      const r = pick([1, 2, 3, 4, 5, 10]);
      const ans = Math.round(3.14 * r * r * 100) / 100;
      return mcq(`Ympyrän säde on ${r} cm. Pinta-ala (käytä π ≈ 3,14)?`, fi(ans), [fi(2 * 3.14 * r), r * r, fi(3.14 * r)], { unit: 'cm²', hint: 'A = πr² ≈ 3,14 · ' + r + '².', meta: { expected: fi(ans) } });
    }
    const r = pick([1, 2, 3, 4, 5, 6, 10]);
    const ans = Math.round(2 * 3.14 * r * 100) / 100;
    return mcq(`Ympyrän säde on ${r} cm. Piiri (π ≈ 3,14)?`, fi(ans), [fi(3.14 * r * r), fi(3.14 * r), 2 * r], { unit: 'cm', hint: 'P = 2πr ≈ 2 · 3,14 · ' + r + '.', meta: { expected: fi(ans) } });
  }

  const TRIPLES = (function () {
    const base = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [12, 16, 20], [9, 12, 15], [6, 8, 10], [9, 40, 41], [10, 24, 26], [18, 24, 30], [15, 20, 25], [15, 36, 39]];
    return base;
  })();

  function genPythagoras() {
    const [a, b, c] = pick(TRIPLES);
    const k = randInt(0, 3);
    if (k === 0) return entryQ(`Suorakulmaisen kolmion kateetit ovat ${a} ja ${b}. Kuinka pitkä on hypotenuusa?`, c, { hint: `${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}, joten c = ${c}.`, meta: { op: 'hyp', a, b, expected: c } });
    if (k === 1) return entryQ(`Kateetti on ${a} ja hypotenuusa ${c}. Kuinka pitkä on toinen kateetti?`, b, { hint: `b² = ${c}² − ${a}² = ${c * c} − ${a * a} = ${b * b}, joten b = ${b}.`, meta: { expected: b } });
    if (k === 2) return entryQ(`Kateetti on ${b} ja hypotenuusa ${c}. Kuinka pitkä on toinen kateetti?`, a, { hint: `a² = ${c}² − ${b}² = ${a * a}.`, meta: { expected: a } });
    if (Math.random() < 0.55) {
      return mcq(`Onko kolmio, jonka sivut ovat ${a}, ${b} ja ${c}, suorakulmainen?`, 'kyllä', ['ei', 'vain jos 3-4-5', 'ei voi tietää'], { hint: `Tarkista a² + b² = c²: ${a * a} + ${b * b} = ${c * c}.`, meta: { expected: 'kyllä' } });
    }
    const x = a, y = b, z = c + pick([1, 2, 3]);
    return mcq(`Onko kolmio, jonka sivut ovat ${x}, ${y} ja ${z}, suorakulmainen?`, 'ei', ['kyllä', 'vain jos kateetit vaihdetaan', 'ei voi tietää'], { hint: `${x}² + ${y}² = ${x * x + y * y}, mutta ${z}² = ${z * z}.`, meta: { expected: 'ei' } });
  }

  function genTrigonometria() {
    const k = randInt(0, 6);
    if (k === 0) return mcq('sin α on…', 'vastainen / hypotenuusa', ['viereinen / hypotenuusa', 'vastainen / viereinen', 'hypotenuusa / vastainen'], { hint: 'Sini = vastainen kateetti jaettuna hypotenuusalla.', meta: { expected: 'vastainen / hypotenuusa' } });
    if (k === 1) return mcq('cos α on…', 'viereinen / hypotenuusa', ['vastainen / hypotenuusa', 'vastainen / viereinen', 'viereinen / vastainen'], { hint: 'Kosini = viereinen kateetti jaettuna hypotenuusalla.', meta: { expected: 'viereinen / hypotenuusa' } });
    if (k === 2) return mcq('tan α on…', 'vastainen / viereinen', ['vastainen / hypotenuusa', 'viereinen / hypotenuusa', 'viereinen / vastainen'], { hint: 'Tangentti = vastainen jaettuna viereisellä.', meta: { expected: 'vastainen / viereinen' } });
    const [a, b, c] = pick(TRIPLES.filter(t => t[2] <= 30));
    if (k === 3) {
      const ans = fi(a / c);
      return mcq(`Hypotenuusa ${c}, vastainen kateetti ${a}. Mikä on sin α?`, ans, [fi(b / c), fi(a / b), String(a)], { hint: 'sin α = vastainen / hypotenuusa = ' + a + '/' + c + '.', meta: { expected: ans } });
    }
    if (k === 4) {
      const ans = fi(b / c);
      return mcq(`Viereinen kateetti ${b}, hypotenuusa ${c}. Mikä on cos α?`, ans, [fi(a / c), fi(a / b), String(b)], { hint: 'cos α = viereinen / hypotenuusa = ' + b + '/' + c + '.', meta: { expected: ans } });
    }
    if (k === 5) {
      const ans = fi(a / b);
      return mcq(`Vastainen kateetti ${a}, viereinen ${b}. Mikä on tan α?`, ans, [fi(a / c), fi(b / c), fi(b / a)], { hint: 'tan α = vastainen / viereinen = ' + a + '/' + b + '.', meta: { expected: ans } });
    }
    const ans = a;
    return mcq(`sin α = ${fi(a / c)} ja hypotenuusa on ${c}. Mikä on vastainen kateetti?`, ans, [b, c, a + 1], { hint: 'vastainen = sin α · hypotenuusa = ' + fi(a / c) + ' · ' + c + '.', meta: { expected: ans } });
  }

  function genJoukot() {
    const k = randInt(0, 5);
    const na = randInt(3, 5), nb = randInt(3, 5);
    let A = randSet(na, 9), B = randSet(nb, 9);
    if (inter(A, B).length === 0 && Math.random() < 0.6) {
      B = uniq(B.concat(A[0])).sort((x, y) => x - y);
    }
    if (k === 0) {
      const ans = fmtSet(inter(A, B));
      const empty = inter(A, B).length === 0;
      return mcq(`A = ${fmtSet(A)}, B = ${fmtSet(B)}. Mikä on A ∩ B?`, empty ? '∅' : ans, [fmtSet(union(A, B)), fmtSet(diff(A, B)), fmtSet(B)], { hint: 'Leikkaus = alkiot, jotka kuuluvat molempiin.', venn: true, meta: { expected: empty ? '∅' : ans, set: true } });
    }
    if (k === 1) {
      const ans = fmtSet(union(A, B));
      return mcq(`A = ${fmtSet(A)}, B = ${fmtSet(B)}. Mikä on A ∪ B?`, ans, [fmtSet(inter(A, B)), fmtSet(diff(A, B)), fmtSet(A)], { hint: 'Yhdiste kokoaa kaikki alkiot ilman toistoa.', venn: true, meta: { expected: ans, set: true } });
    }
    if (k === 2) {
      const ans = fmtSet(diff(A, B));
      const empty = diff(A, B).length === 0;
      return mcq(`A = ${fmtSet(A)}, B = ${fmtSet(B)}. Mikä on A \\ B?`, empty ? '∅' : ans, [fmtSet(diff(B, A)), fmtSet(inter(A, B)), fmtSet(union(A, B))], { hint: 'Erotus A \\ B = A:n alkiot, jotka eivät ole B:ssä.', venn: true, meta: { expected: empty ? '∅' : ans, set: true } });
    }
    if (k === 3) {
      const sub = A.slice(0, randInt(1, A.length));
      const isSub = sub.every(x => A.includes(x));
      return mcq(`Onko ${fmtSet(sub)} ⊆ ${fmtSet(A)}?`, isSub ? 'kyllä' : 'ei', [isSub ? 'ei' : 'kyllä', 'vain jos järjestys on sama', 'ei voi tietää'], { hint: 'Osajoukko: jokainen alkio kuuluu isompaan joukkoon.', meta: { expected: isSub ? 'kyllä' : 'ei' } });
    }
    if (k === 4) {
      const a = A.length, b = B.length, i = inter(A, B).length, ans = a + b - i;
      return mcq(`|A| = ${a}, |B| = ${b}, |A ∩ B| = ${i}. Mikä on |A ∪ B|?`, ans, [a + b, Math.abs(a - b), a + b + i], { hint: '|A ∪ B| = |A| + |B| − |A ∩ B|.', meta: { expected: ans } });
    }
    const x = pick(uniq(A.concat(B).concat([randInt(1, 12)])));
    const inn = A.includes(x);
    return mcq(`A = ${fmtSet(A)}. Onko ${x} ∈ A?`, inn ? 'kyllä' : 'ei', [inn ? 'ei' : 'kyllä', 'vain jos A on järjestetty', 'ei voi tietää'], { hint: '∈ tarkoittaa „kuuluu joukkoon”.', meta: { expected: inn ? 'kyllä' : 'ei' } });
  }

  function asNum(s) { return Number(String(s).replace(',', '.').replace(/[−–—]/g, '-')); }
  function numEq(a, b) {
    const x = typeof a === 'number' ? a : asNum(a);
    const y = typeof b === 'number' ? b : asNum(b);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
    return Math.abs(x - y) <= 1e-8;
  }
  function verify(q) {
    if (!q || q.answer == null || q.answer === '') return false;
    const m = q.meta || {};
    if (m.check && H.mathvar && H.mathvar.check) { const r = H.mathvar.check(q); if (r != null) return r; }
    const exp = m.expected != null ? m.expected : q.answer;
    if (m.set) {
      const ae = normAns(q.answer), be = normAns(exp);
      if (ae === '∅' || ae === '{}') return be === '∅' || be === '{}' || parseSet(exp).length === 0;
      return setsEq(q.answer, exp);
    }
    if (m.op === 'add') return numEq(q.answer, m.a + m.b);
    if (m.op === 'sub') return numEq(q.answer, m.a - m.b);
    if (m.op === 'mul') return numEq(q.answer, m.a * m.b);
    if (m.op === 'div') return numEq(q.answer, m.a / m.b);
    if (m.op === 'pow') return numEq(q.answer, m.a ** m.b);
    if (m.op === 'sqrt') return numEq(q.answer, Math.sqrt(m.a));
    if (m.op === 'add3') return numEq(q.answer, m.a + m.b + m.c);
    if (m.op === 'mul3') return numEq(q.answer, m.a * m.b * m.c);
    if (m.op === 'triArea') return numEq(q.answer, (m.a * m.b) / 2);
    if (m.op === 'axpb') return numEq(q.answer, m.a * m.x + m.b);
    if (m.op === 'pctOf') return numEq(q.answer, m.a * m.p / 100);
    if (m.op === 'perim') return numEq(q.answer, 2 * (m.a + m.b));
    if (m.op === 'hyp') return numEq(q.answer, Math.sqrt(m.a * m.a + m.b * m.b));
    if (m.op === 'fracAdd') return normAns(q.answer) === normAns(frac(m.a + m.b, m.n));
    if (m.op === 'fracSub') return normAns(q.answer) === normAns(frac(m.a - m.b, m.n));
    if (typeof exp === 'number' || /^-?\d+(,\d+)?$/.test(String(exp))) return numEq(q.answer, exp) || normAns(q.answer) === normAns(exp);
    return normAns(q.answer) === normAns(exp);
  }

  let storeCache = null;
  function loadStore() {
    if (storeCache && storeCache.math && storeCache.math.seen) return storeCache;
    let d = {};
    try { d = (H.load && H.load(STORE, null)) || {}; } catch (_) { d = {}; }
    if (!d || typeof d !== 'object') d = {};
    if (!d.math || typeof d.math !== 'object') d.math = {};
    if (!d.math.seen || typeof d.math.seen !== 'object') d.math.seen = {};
    storeCache = d;
    return d;
  }
  function saveStore(d, persist) {
    storeCache = d;
    if (persist === false) return;
    try { H.save && H.save(STORE, d); } catch (_) {}
  }
  function seenList(playerKey, topic) {
    const d = loadStore();
    const p = d.math.seen[playerKey] || {};
    return Array.isArray(p[topic]) ? p[topic].slice() : [];
  }
  function writeSeen(playerKey, topic, arr, persist) {
    const d = loadStore();
    if (!d.math.seen[playerKey]) d.math.seen[playerKey] = {};
    const cap = SEEN_CAP;
    const out = arr.slice(-cap);
    d.math.seen[playerKey][topic] = out;
    saveStore(d, persist);
  }
  function remember(playerKey, topic, key, persist) {
    const arr = seenList(playerKey, topic).filter(k => k !== key);
    arr.push(key);
    writeSeen(playerKey, topic, arr, persist);
  }
  function resetSeen(playerKey, topic, persist) {
    const d = loadStore();
    if (playerKey == null) { d.math.seen = {}; saveStore(d, persist); return; }
    if (!d.math.seen[playerKey]) return;
    if (topic) delete d.math.seen[playerKey][topic];
    else delete d.math.seen[playerKey];
    saveStore(d, persist);
  }

  function tryMake(topic, banned) {
    for (let i = 0; i < 90; i++) {
      const q = genOnce(topic);
      const k = normKey(q);
      if (!banned.has(k)) return { q, k };
    }
    return null;
  }

  function pickQuestion(topic, opts) {
    opts = opts || {};
    const playerKey = opts.playerKey || opts.player || '_';
    const roundKeys = opts.roundKeys || new Set();
    const avoidRecent = opts.avoidRecent !== false;
    const recent = avoidRecent ? seenList(playerKey, topic) : [];
    let hit = tryMake(topic, new Set([...roundKeys, ...recent]));
    if (!hit) {
      // Keep the previous complete round (not this round's already-recorded keys)
      // so consecutive rounds never overlap after a reshuffle.
      const prev = [];
      for (let i = recent.length - 1; i >= 0 && prev.length < ROUND; i--) {
        if (!roundKeys.has(recent[i])) prev.push(recent[i]);
      }
      writeSeen(playerKey, topic, prev.concat([...roundKeys]), opts.persist);
      hit = tryMake(topic, new Set([...roundKeys, ...prev]));
    }
    if (!hit) hit = tryMake(topic, roundKeys);
    if (!hit) {
      const q = genOnce(topic);
      hit = { q, k: normKey(q) };
    }
    hit.q._key = hit.k;
    if (opts.record !== false) {
      roundKeys.add(hit.k);
      if (avoidRecent) remember(playerKey, topic, hit.k, opts.persist);
    }
    return hit.q;
  }

  function probe(topic, n) {
    n = n || 2500;
    const keys = new Set();
    let bad = 0, samples = [];
    for (let i = 0; i < n; i++) {
      const q = genOnce(topic);
      keys.add(normKey(q));
      if (!verify(q)) { bad++; if (samples.length < 5) samples.push({ text: q.text, answer: q.answer, meta: q.meta }); }
    }
    return { topic, distinct: keys.size, bad, samples };
  }

  function allTopics() {
    return ['kertotaulut', 'plusmiinus', 'jako', 'murtoluvut', 'mitat', 'geometria', 'sanalliset',
      'murtoluvut2', 'desimaalit', 'prosentit', 'negatiiviset', 'potenssit', 'juuret',
      'lausekkeet', 'yhtalot', 'yhtaloparit', 'funktiot', 'polynomit', 'pintaalat',
      'pythagoras', 'trigonometria', 'joukot'];
  }

  const api = {
    gen: pickQuestion, genOnce, normKey, verify, probe, resetSeen, seenList,
    remember, allTopics, ROUND, pickQuestion, fi, frac, genOld, eqv,
  };
  H.mathbank = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
