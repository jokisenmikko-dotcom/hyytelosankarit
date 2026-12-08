// mathvar.js – 3.14: noin 10× enemmän vaihtelua TV-matikkaan (Perus ja Edistynyt).
// Lisää jokaiseen aiheeseen uusia pohjia ja muotoja: puuttuva luku, vertailu (suurin/pienin), "mikä väite on totta",
// "mikä lasku antaa tuloksen", sanalliset tehtävät vaihtuvilla nimillä ja tilanteilla sekä kuvalliset laskut.
// Väärät vaihtoehdot tulevat tyypillisistä virheistä (limitys, väärä laskutoimitus, osoittajat+nimittäjät yhteen …).
// Jokainen kysymys kantaa meta.check-tarkistuksen, jonka mathbank.verify laskee itsenäisesti uudelleen.
(function () {
  const root = typeof window !== 'undefined' ? window : globalThis;
  const H = root.HYYTE || (root.HYYTE = {});

  // ---------- apurit ----------
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const P = (arr) => arr[R(0, arr.length - 1)];
  const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const lcm = (a, b) => a / gcd(a, b) * b;
  function fi(n) {
    if (typeof n === 'number') {
      if (!Number.isFinite(n)) return null;
      const r = Math.round(n * 10000) / 10000;
      return (Object.is(r, -0) ? '0' : String(r)).replace('.', ',').replace('-', '−');
    }
    return n == null ? null : String(n);
  }
  function frac(n, d) {
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d); n /= g; d /= g;
    const s = d === 1 ? String(Math.abs(n)) : Math.abs(n) + '/' + d;
    return (n < 0 ? '−' : '') + s;
  }
  const sup = (n) => String(n).split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c] || c).join('');
  const norm = (s) => String(s ?? '').replace(/[−–—]/g, '-').replace(/\s+/g, '').replace(/\./g, ',').toLowerCase();

  // turvallinen lausekelaskin näytetyille lausekkeille (· : − , ² ³ √ sulut murtoluvut)
  function evalExpr(s) {
    if (s == null) return NaN;
    let e = String(s).trim();
    if (/[=<>a-zA-Zäöå]/.test(e.replace(/√/g, ''))) return NaN;
    e = e.replace(/−/g, '-').replace(/·/g, '*').replace(/×/g, '*').replace(/:/g, '/').replace(/(\d),(\d)/g, '$1.$2')
      .replace(/([\d)])\s*([²³⁴⁵])/g, (m, a, p) => a + '**' + ('²³⁴⁵'.indexOf(p) + 2))
      .replace(/√\(/g, 'Math.sqrt(').replace(/√(\d+(?:\.\d+)?)/g, 'Math.sqrt($1)');
    if (!/^[\d+\-*/().\s]*(Math\.sqrt\([\d+\-*/().\s]*\)[\d+\-*/().\s]*)*$/.test(e.replace(/\*\*/g, '*'))) return NaN;
    try { const v = Function('"use strict";return (' + e + ')')(); return typeof v === 'number' ? v : NaN; } catch (_) { return NaN; }
  }
  const numOf = (s) => { if (typeof s === 'number') return s; const t = String(s).replace(/\s*(%|€|cm²|cm³|m²|cm|mm|km|kg|g|dl|ml|l|min|s|h|°C|°|m|v|kpl)$/, ''); return evalExpr(t); };
  const near = (a, b) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
  /** Ovatko kaksi vastausvaihtoehtoa sama asia (teksti tai luku). */
  function equiv(a, b) {
    if (norm(a) === norm(b)) return true;
    const x = numOf(a), y = numOf(b);
    return near(x, y);
  }

  // ---------- kysymysten rakentajat ----------
  function mc(text, ans, wrongs, check, extra) {
    const A = fi(ans); if (A == null || A === '') return null;
    const out = [];
    for (const w of wrongs || []) {
      const s = typeof w === 'string' && !/klo /.test(w) ? w.replace(/(\d)\.(\d)/g, '$1,$2') : fi(w);
      if (s == null || s === '' || /NaN|Infinity/.test(s)) continue;
      if (equiv(s, A) || out.some(o => norm(o) === norm(s) || equiv(o, s))) continue;
      out.push(s); if (out.length === 3) break;
    }
    const base = numOf(A);
    if (out.length < 3 && Number.isFinite(base) && /^[−-]?\d+(,\d+)?$/.test(A)) {
      const st = Number.isInteger(base) ? 1 : 0.1;
      for (let k = 1; out.length < 3 && k < 40; k++) {
        const v = base + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * st;
        if (v < 0 && base >= 0) continue;
        const s = fi(v); if (!out.some(o => equiv(o, s)) && !equiv(s, A)) out.push(s);
      }
    }
    if (out.length < 3) return null;
    return Object.assign({ text, answer: A, options: shuffle([A, ...out]), unit: '', entry: false, hint: '', meta: { expected: A, check } }, extra || {});
  }
  function en(text, ans, check, extra) {
    const A = fi(ans);
    if (A == null || !/^\d+$/.test(A)) return null;    // TV:n numeronäppäimistössä on vain numerot
    return Object.assign({ text, answer: A, options: null, unit: '', entry: true, hint: '', meta: { expected: A, check } }, extra || {});
  }
  const num = (v) => ({ k: 'num', v });

  /** "Mikä lasku antaa tuloksen T?" – yksi lauseke oikein, muut lähellä mutta väärin. */
  function pickExpr(target, good, bads, extra) {
    const wr = bads.filter(b => Number.isFinite(evalExpr(b)) && !near(evalExpr(b), target));
    if (!near(evalExpr(good), target) || wr.length < 3) return null;
    return mc(P([`Mikä lasku antaa tuloksen ${fi(target)}?`, `Minkä laskun vastaus on ${fi(target)}?`, `Valitse lasku, jonka tulos on ${fi(target)}.`]), good, shuffle(wr), { k: 'pick', target }, extra);
  }
  /** "Mikä väite on totta?" – tasan yksi tosi yhtälö. */
  function truthQ(lhs, val, wrongVals, extra) {
    if (!near(evalExpr(lhs), val)) return null;
    const ws = wrongVals.filter(v => Number.isFinite(v) && !near(v, val)).map(v => `${lhs} = ${fi(v)}`);
    return mc(P(['Mikä väite on totta?', 'Mikä yhtälö pitää paikkansa?', 'Totta vai tarua – mikä näistä on oikein?']), `${lhs} = ${fi(val)}`, shuffle(ws), { k: 'truth' }, extra);
  }
  /** Suurin/pienin neljästä lausekkeesta (yksikäsitteinen). */
  function extremeQ(exprs, wantMax, extra) {
    const vals = exprs.map(evalExpr);
    if (vals.some(v => !Number.isFinite(v))) return null;
    const best = wantMax ? Math.max(...vals) : Math.min(...vals);
    if (vals.filter(v => near(v, best)).length !== 1) return null;
    const i = vals.findIndex(v => near(v, best));
    return mc(wantMax ? P(['Mikä näistä on suurin?', 'Mikä luku on suurin?', 'Mikä näistä on isoin?']) : P(['Mikä näistä on pienin?', 'Mikä luku on pienin?', 'Mikä näistä on vähiten?']),
      exprs[i], exprs.filter((_, k) => k !== i), { k: wantMax ? 'max' : 'min' }, extra);
  }

  // ---------- nimet, esineet, tilanteet ----------
  const NAMES = ['Aino', 'Eero', 'Sofia', 'Onni', 'Emma', 'Venla', 'Leo', 'Liisa', 'Ella', 'Lumi', 'Helmi', 'Iida', 'Oona', 'Veeti', 'Eetu', 'Niilo',
    'Hilla', 'Pihla', 'Aada', 'Lilja', 'Juho', 'Väinö', 'Ilmari', 'Toivo', 'Nelli', 'Siiri', 'Aatu', 'Kalle', 'Ronja', 'Eino', 'Vilja', 'Milla',
    'Jussi', 'Ville', 'Elli', 'Akseli', 'Oskari', 'Emilia', 'Inka', 'Sara', 'Noora', 'Joona', 'Saana', 'Elsa', 'Otso', 'Sohvi', 'Alvar', 'Selma'];
  const back = (w) => /[aou]/i.test(w);
  const stem = (n) => n + (/[aeiouyäö]$/i.test(n) ? '' : 'i');
  const ade = (n) => stem(n) + (back(n) ? 'lla' : 'llä');
  const all = (n) => stem(n) + 'lle';
  const gen = (n) => stem(n) + 'n';
  const capPlace = () => { const w = P(PLACES); return w[0].toUpperCase() + w.slice(1); };
  const two = () => { const a = P(NAMES); let b = P(NAMES); while (b === a) b = P(NAMES); return [a, b]; };
  const ITEMS = [['omenaa', '🍎'], ['päärynää', '🍐'], ['banaania', '🍌'], ['mansikkaa', '🍓'], ['kirsikkaa', '🍒'], ['porkkanaa', '🥕'], ['keksiä', '🍪'],
    ['karkkia', '🍬'], ['palloa', '⚽'], ['kirjaa', '📚'], ['kynää', '✏️'], ['tarraa', '⭐'], ['korttia', '🃏'], ['kuulaa', '🔵'], ['helmeä', '⚪'], ['nappia', '🔘'],
    ['simpukkaa', '🐚'], ['kiveä', '🪨'], ['lehteä', '🍁'], ['kukkaa', '🌸'], ['sientä', '🍄'], ['mustikkaa', '🫐'], ['munaa', '🥚'], ['leikkiautoa', '🚗'],
    ['legopalikkaa', '🧱'], ['kolikkoa', '🪙'], ['ilmapalloa', '🎈'], ['kalaa', '🐟'], ['käpyä', '🌰'], ['sydäntarraa', '❤️']];
  const item = () => P(ITEMS);
  const GIVE = ['antaa', 'lahjoittaa', 'jakaa pois'];
  const GET = ['saa mummolta', 'saa kaverilta', 'löytää metsästä', 'ostaa kaupasta', 'voittaa arpajaisista', 'saa synttärilahjaksi'];
  const LOSE = ['syö', 'antaa pikkuveljelle', 'hukkaa matkalla', 'antaa naapurille', 'vie kouluun'];
  const PLACES = ['koulun pihalla', 'kirjastossa', 'uimahallissa', 'eläintarhassa', 'mökillä', 'leirikoulussa', 'jalkapallotreeneissä', 'kaupan kassalla', 'puistossa', 'tiedekeskuksessa'];

  // ---------- virhepohjaiset harhautukset ----------
  function noBorrowSub(a, b) { // vähennetään pienempi numero isommasta joka sarakkeessa (tyypillinen virhe)
    const A = String(a).split('').reverse(), B = String(b).split('').reverse(); let s = '';
    for (let i = 0; i < A.length; i++) s = Math.abs((+A[i] || 0) - (+B[i] || 0)) + s;
    return +s;
  }
  function noCarryAdd(a, b) { // unohdettu muistinumero
    const A = String(a).split('').reverse(), B = String(b).split('').reverse(); let s = '';
    for (let i = 0; i < Math.max(A.length, B.length); i++) s = (((+A[i] || 0) + (+B[i] || 0)) % 10) + s;
    return +s;
  }

  // =================== PERUS ===================
  function kertotaulut() {
    const k = R(0, 9);
    let a = R(0, 10), b = R(1, 10);
    if (k === 0) { // puuttuva tekijä eri muodoissa
      a = R(2, 10); b = R(2, 10); const c = a * b;
      const f = P([`? · ${b} = ${c}`, `${a} · ? = ${c}`, `${c} = ${a} · ?`, `${c} = ? · ${b}`]);
      const want = f.indexOf('?') < f.indexOf('·') && !f.startsWith(String(c)) ? a : (f.startsWith(String(c)) && f.indexOf('?') > f.indexOf('·')) ? b : f.startsWith(String(c)) ? a : b;
      const ans = f.startsWith('?') || f.startsWith(c + ' = ?') ? a : b;
      return mc(`Mikä luku puuttuu? ${f}`, ans, [ans + 1, ans - 1, c - (ans === a ? b : a), c / 2, ans * 2], num(c / (ans === a ? b : a)), { hint: 'Käytä jakolaskua: tulo jaettuna tunnetulla tekijällä.' });
    }
    if (k === 1) { // kuvallinen ryhmittely
      const g = R(2, 5), n = R(2, 6), it = item();
      const row = Array.from({ length: g }, () => it[1].repeat(n)).join('  ');
      return mc(`${row}\nKuinka monta ${it[0].replace(/a$|ä$/, (m) => m)} on yhteensä?`, g * n, [g + n, g * (n + 1), (g - 1) * n, g * n + 1], num(g * n), { hint: `${g} ryhmää, joissa kussakin ${n}: ${g} · ${n}.` });
    }
    if (k === 2) { // sanallinen
      const [x] = two(), it = item(); a = R(2, 9); b = R(3, 10);
      const t = P([
        `${x} ostaa ${a} pussia. Jokaisessa pussissa on ${b} ${it[0]}. Montako ${it[0]} hänellä on?`,
        `Hyllyssä on ${a} riviä ja jokaisella rivillä ${b} ${it[0]}. Montako ${it[0]} hyllyssä on?`,
        `${x} saa ${b} ${it[0]} joka päivä ${a} päivän ajan. Montako ${it[0]} hän saa yhteensä?`,
        `${PLACES[R(0, PLACES.length - 1)][0].toUpperCase() + P(PLACES).slice(1)} on ${a} pöytää ja jokaisen ääressä ${b} lasta. Montako lasta on yhteensä?`,
      ]);
      return mc(t, a * b, [a + b, a * (b - 1), (a + 1) * b, a * b + 10], num(a * b), { hint: `Kertolasku: ${a} · ${b}.` });
    }
    if (k === 3) { a = R(2, 10); b = R(2, 10); return truthQ(`${a} · ${b}`, a * b, [a * b + a, a * b - b, a * b + 1, (a + 1) * (b + 1), a + b], { hint: 'Laske jokainen tulo mielessäsi.' }); }
    if (k === 4) { // valitse lasku
      a = R(2, 10); b = R(2, 10); const t = a * b;
      return pickExpr(t, `${a} · ${b}`, [`${a} · ${b + 1}`, `${a + 1} · ${b}`, `${a} + ${b}`, `${a - 1} · ${b}`, `${t} : ${a === 1 ? 2 : 1} · 2`], { hint: 'Kerro jokaisen vaihtoehdon luvut.' });
    }
    if (k === 5) { // vertailu
      const L = new Set(); while (L.size < 4) { const x = R(2, 10), y = R(2, 10); L.add(`${x} · ${y}`); }
      return extremeQ([...L], Math.random() < 0.5, { hint: 'Laske tulot ja vertaa.' });
    }
    if (k === 6) { // 0, 1 ja 10 -säännöt sekä kymmenet
      const t = R(0, 3);
      if (t === 0) { a = R(2, 99); return mc(`${a} · 0 = ?`, 0, [a, 1, 10], num(0), { hint: 'Nollalla kerrottaessa tulos on aina 0.' }); }
      if (t === 1) { a = R(11, 99); return mc(`1 · ${a} = ?`, a, [a + 1, 1, a * 10], num(a), { hint: 'Ykkösellä kerrottaessa luku ei muutu.' }); }
      if (t === 2) { a = R(2, 9); b = R(2, 9) * 10; return mc(`${a} · ${b} = ?`, a * b, [a * b / 10, a * b + 10, (a + 1) * b, a + b], num(a * b), { hint: `${a} · ${b / 10} = ${a * b / 10}, lisää nolla.` }); }
      a = R(2, 12); return mc(`${a} · 10 = ?`, a * 10, [a + 10, a * 100, a, a * 10 + 1], num(a * 10), { hint: 'Kymmenellä kerrottaessa lisätään loppuun nolla.' });
    }
    if (k === 7) { // vaihdannaisuus / tuplaus
      a = R(2, 10); b = R(2, 10); const c = a * b;
      return mc(`Jos ${a} · ${b} = ${c}, paljonko on ${b} · ${a}?`, c, [c + a, c - b, a + b, c * 2], num(b * a), { hint: 'Tulo ei muutu, vaikka tekijöiden järjestystä vaihdetaan.' });
    }
    if (k === 8) { a = R(2, 10); b = R(2, 10); return en(P([`${a} · ${b} = ?`, `Laske ${a} kertaa ${b}.`, `Paljonko on ${b} · ${a}?`]), a * b, num(a * b), { hint: `${a} lisätään ${b} kertaa.` }); }
    // kertotaulun jono
    a = R(2, 10); const s = R(1, 6); const seq = [s, s + 1, s + 2, s + 3].map(v => v * a);
    return mc(`Mikä luku jatkaa ${a}:n kertotaulua? ${seq.join(', ')}, ?`, (s + 4) * a, [(s + 4) * a + 1, (s + 3) * a + 1, (s + 5) * a, seq[3] + 1], num((s + 4) * a), { hint: `Lisää aina ${a}.` });
  }

  function plusmiinus() {
    const k = R(0, 9);
    if (k === 0) { // puuttuva yhteenlaskettava
      const a = R(12, 480), b = R(11, 300), c = a + b;
      return mc(P([`${a} + ? = ${c}`, `? + ${b} = ${c}`]).includes('? +') ? `? + ${b} = ${c}. Mikä luku puuttuu?` : `${a} + ? = ${c}. Mikä luku puuttuu?`, null, [], null);
    }
    if (k === 1) { const a = R(120, 950), b = R(15, Math.min(400, a - 5)); return mc(`${a} − ${b} = ?`, a - b, [noBorrowSub(a, b), a - b + 10, a - b - 10, a + b], num(a - b), { hint: 'Muista lainaaminen naapurisarakkeesta.' }); }
    if (k === 2) { const a = R(105, 690), b = R(15, 300); return mc(`${a} + ${b} = ?`, a + b, [noCarryAdd(a, b), a + b + 10, a + b - 1, a - b], num(a + b), { hint: 'Muista muistinumero (limitys).' }); }
    if (k === 3) { // sanallinen
      const [x, y] = two(), it = item(), a = R(15, 95), b = R(5, 60), t = R(0, 3);
      if (t === 0) return mc(`${ade(x)} on ${a} ${it[0]}. Hän ${P(GET)} ${b} lisää. Montako ${it[0]} ${ade(x).toLowerCase() === ade(x) ? '' : ''}hänellä on nyt?`, a + b, [a - b, a + b + 10, a + b - 1, noCarryAdd(a, b)], num(a + b), { hint: 'Saaminen lisää: yhteenlasku.' });
      if (t === 1) { const A = a + b; return mc(`${ade(x)} on ${A} ${it[0]}. Hän ${P(LOSE)} ${b}. Montako jää jäljelle?`, A - b, [A + b, A - b + 1, b, noBorrowSub(A, b)], num(A - b), { hint: 'Pois antaminen vähentää: vähennyslasku.' }); }
      if (t === 2) { const A = a + b; return mc(`${ade(x)} on ${A} ${it[0]} ja ${ade(y)} ${a}. Kuinka monta enemmän ${ade(x)} on?`, b, [A + a, A, a, b + 1], num(A - a), { hint: 'Erotus kertoo, kuinka paljon enemmän: isompi − pienempi.' }); }
      return mc(`${x} ja ${y} keräsivät ${P(PLACES)} yhteensä ${a + b} ${it[0]}. ${x} keräsi ${a}. Montako ${y} keräsi?`, b, [a + b + a, a, b + 10, b - 1], num(a + b - a), { hint: 'Yhteensä − toisen osuus = toisen osuus.' });
    }
    if (k === 4) { const a = R(20, 90), b = R(20, 90), c = R(5, 50); return mc(`${a} + ${b} − ${c} = ?`, a + b - c, [a + b + c, a - b + c, a + b - c + 10, a + b - c - 1], { k: 'expr', e: `${a} + ${b} − ${c}` }, { hint: 'Laske vasemmalta oikealle.' }); }
    if (k === 5) { const a = R(30, 400), b = R(10, 200); return truthQ(`${a} + ${b}`, a + b, [a + b + 10, a + b - 10, noCarryAdd(a, b), a + b + 1, a + b + 100], { hint: 'Tarkista yhteenlasku sarake kerrallaan.' }); }
    if (k === 6) { const t = R(40, 500), a = R(10, t - 10); return pickExpr(t, `${a} + ${t - a}`, [`${a} + ${t - a + 10}`, `${a} + ${t - a - 1}`, `${t + a} − ${a + 10}`, `${t} − ${a}`, `${a + 1} + ${t - a + 1}`], { hint: 'Laske jokainen vaihtoehto.' }); }
    if (k === 7) { const L = new Set(); while (L.size < 4) { const a = R(20, 300), b = R(10, 150); L.add(Math.random() < 0.5 ? `${a} + ${b}` : `${a + b} − ${R(5, a)}`); } return extremeQ([...L], Math.random() < 0.5, { hint: 'Laske ensin jokainen lasku.' }); }
    if (k === 8) { const a = R(100, 900), b = R(10, 99); return Math.random() < 0.5 ? en(`${a} + ${b} = ?`, a + b, num(a + b), { hint: 'Muista muistinumero.' }) : en(`${a + b} − ${b} = ?`, a, num(a + b - b), { hint: 'Vähennä sarake kerrallaan.' }); }
    // kymppiparit ja satapari
    const t = P([10, 20, 50, 100, 1000]), a = R(1, t - 1);
    return mc(`Mikä luku täydentää luvun ${a} lukuun ${t}?`, t - a, [t - a + 1, t - a - 1, t + a, a], num(t - a), { hint: `${t} − ${a}.` });
  }
  // korjataan plusmiinus k===0 (puuttuva yhteenlaskettava) erillisenä, selkeämpänä
  function plusmiinus0() {
    const a = R(12, 480), b = R(11, 300), c = a + b, left = Math.random() < 0.5;
    const ans = left ? a : b;
    return mc(left ? `? + ${b} = ${c}. Mikä luku puuttuu?` : `${a} + ? = ${c}. Mikä luku puuttuu?`, ans, [c + (left ? b : a), ans + 10, ans - 1, c], num(c - (left ? b : a)), { hint: 'Puuttuva yhteenlaskettava = summa − tunnettu luku.' });
  }
  function plusmiinusX() { const u = Math.random(); const q = u < 0.05 ? plusmiinus0() : u < 0.75 ? plusBig() : plusmiinus(); return q && q.answer ? q : plusmiinus0(); }
  // 3.14b: tuhatluvut ja uudet tehtävämuodot (puuttuva vähennettävä/vähentäjä, ketjut, vertailu, sanalliset tilanteet)
  function plusBig() {
    const k = R(0, 15), [x, y] = two();
    if (k === 0) { const a = R(1000, 49999), b = R(100, 50000 - a); return mc(P([`${a} + ${b} = ?`, `Laske yhteen: ${a} + ${b}`, `Mikä on lukujen ${a} ja ${b} summa?`]), a + b, [noCarryAdd(a, b), a + b + 10, a + b - 100, a + b + 1], num(a + b), { hint: 'Laske sarake kerrallaan ykkösistä alkaen.' }); }
    if (k === 1) { const a = R(2000, 99999), b = R(100, a - 100); return mc(P([`${a} − ${b} = ?`, `Laske erotus: ${a} − ${b}`, `Kuinka paljon on ${a} miinus ${b}?`]), a - b, [noBorrowSub(a, b), a - b + 10, a - b - 100, a + b], num(a - b), { hint: 'Muista lainaaminen naapurisarakkeesta.' }); }
    if (k === 2) { const a = R(300, 9000), b = R(20, a - 10), t = R(0, 2); const f = [`${a} − ? = ${a - b}`, `? − ${b} = ${a - b}`, `${a} − ${b} = ?`][t], ans = [b, a, a - b][t];
      return mc(P([`Mikä luku puuttuu? ${f}`, `Täydennä: ${f}`]), ans, [ans + 10, ans - 1, a + b, ans + 100], num(ans), { hint: 'Tarkista vähennyslasku yhteenlaskulla.' }); }
    if (k === 3) { const a = R(100, 5000), b = R(50, 3000), c = R(10, a + b - 1); return mc(`${a} + ${b} − ${c} = ?`, a + b - c, [a + b + c, a - b - c, a + b - c + 10, a + b - c - 1], { k: 'expr', e: `${a} + ${b} − ${c}` }, { hint: 'Laske vasemmalta oikealle.' }); }
    if (k === 4) { const n = R(200, 5000), m = R(50, 4000), d = R(10, 900);
      return mc(`${P(['Linja-autossa', 'Kirjastossa', 'Koulun salissa', 'Elokuvateatterissa', 'Uimahallissa'])} on ${n} ${P(['ihmistä', 'kävijää', 'henkilöä'])}. Sisään tulee ensin ${m} ${P(['henkilöä', 'ihmistä'])} ja sitten vielä ${d}. Montako heitä on lopuksi?`, n + m + d,
        [n + m - d, n - m - d, n + m + d + 1, n + d], { k: 'expr', e: `${n} + ${m} + ${d}` }, { hint: 'Seuraa muutoksia järjestyksessä.' }); }
    if (k === 5) { const a = R(100, 4000), b = R(100, 4000), c = R(100, 4000); if (a + b === c || Math.abs(a + b - c) < 5) return null; const big = a + b > c;
      return mc(`Kumpi on suurempi: ${a} + ${b} vai ${c}?`, big ? `${a} + ${b}` : `${c}`, [big ? `${c}` : `${a} + ${b}`, 'Yhtä suuret', `${Math.abs(a - b)}`], { k: 'cmpQ', a: a + b, b: c, la: `${a} + ${b}`, lb: `${c}` }, { hint: 'Laske ensin summa.' }); }
    if (k === 6) { const h = R(110, 170), d = R(1, 30); return mc(P([`${x} on ${h} cm pitkä ja ${y} on ${h - d} cm pitkä. Kuinka monta senttimetriä ${x} on pidempi?`, `${x} on ${h} cm ja ${y} ${h - d} cm. Mikä on pituuksien erotus?`]), d, [h + d, d + 1, h - d, 2 * d], num(h - (h - d)), { unit: 'cm', hint: 'Erotus = pidempi − lyhyempi.' }); }
    if (k === 7) { const a = R(1200, 9000), b = R(300, 1100); const A = a; return mc(`${ade(x)} on ${A} € säästössä. Hän haluaa ostaa ${P(['polkupyörän', 'tietokoneen', 'soittimen', 'lautapelin'])}, joka maksaa ${A + b} €. Paljonko rahaa puuttuu?`, b, [A + b, A - b > 0 ? A - b : b + 2, b + 100, b - 10], num(A + b - A), { unit: '€', hint: 'Hinta − säästöt.' }); }
    if (k === 8) { const t = P([100, 1000, 10000]), a = R(1, t - 1); return mc(P([`Mikä luku täydentää luvun ${a} lukuun ${t}?`, `${a} + ? = ${t}. Mikä luku puuttuu?`, `Kuinka paljon puuttuu luvusta ${a} lukuun ${t}?`]), t - a, [t - a + 1, t - a - 1, t + a, a], num(t - a), { hint: `${t} − ${a}.` }); }
    if (k === 9) { const a = R(10000, 999999), b = R(1000, 999999); const s = a + b;
      return mc(P([`${a} + ${b} = ?`, `Laske yhteen: ${a} + ${b}`, `Mikä on lukujen ${a} ja ${b} summa?`]), s, [noCarryAdd(a, b), s + 100, s - 1000, s + 1], num(s), { hint: 'Laske allekkain, muista muistinumerot.' }); }
    if (k === 10) { const a = R(10000, 999999), b = R(1000, a - 1000); return mc(P([`${a} − ${b} = ?`, `Laske erotus: ${a} − ${b}`]), a - b, [noBorrowSub(a, b), a - b + 100, a - b - 1000, a + b], num(a - b), { hint: 'Muista lainaaminen.' }); }
    if (k === 11) { const a = R(20, 999), b = R(3, 99); return mc(P([`${a} · ${b} = ?`, `Laske tulo: ${a} · ${b}`, `Mikä on lukujen ${a} ja ${b} tulo?`]), a * b, [a * (b + 1), a * b + a, a + b, a * b - b], num(a * b), { hint: 'Kerro ensin kymmenillä, sitten ykkösillä.' }); }
    if (k === 12) { const a = R(100, 9999), b = R(100, 9999), c = R(10, 999); const s = a + b + c;
      return mc(P([`${a} + ${b} + ${c} = ?`, `Laske summa: ${a} + ${b} + ${c}`]), s, [a + b - c, s + 10, s - 100, s + 1], num(s), { hint: 'Laske kaksi ensimmäistä ja lisää kolmas.' }); }
    if (k === 13) { const a = R(1000, 99999); const t = P([10, 100, 1000]); const up = Math.random() < 0.5; const r = up ? Math.ceil(a / t) * t : Math.floor(a / t) * t; if (r === a) return null;
      return mc(`Pyöristä luku ${a} ${t === 10 ? 'kymmenien' : t === 100 ? 'satojen' : 'tuhansien'} tarkkuuteen ${up ? 'ylöspäin' : 'alaspäin'}.`, r, [a, r + t, r - t, Math.round(a / t) * t === r ? r + 2 * t : Math.round(a / t) * t], { k: 'roundDir', a, t, up }, { hint: up ? 'Ylöspäin: seuraavaan kymmeneen/sataan/tuhanteen.' : 'Alaspäin: edelliseen kymmeneen/sataan/tuhanteen.' }); }
    if (k === 14) { const a = R(1000, 99999), b = R(1000, 99999); if (a === b) return null; const big = a > b;
      return mc(P([`Kumpi on suurempi: ${a} vai ${b}?`, `Kumpi luku on suurempi, ${a} vai ${b}?`]), big ? a : b, [big ? b : a, 'Yhtä suuret', a + b], { k: 'max2', a, b }, { hint: 'Vertaa numeroita vasemmalta.' }); }
    const a = R(1000, 5000), b = R(100, 3000); return truthQ(`${a} − ${b}`, a - b, [a - b + 10, a - b - 100, noBorrowSub(a, b), a + b], { hint: 'Tarkista vähennyslasku.' });
  }

  function jako() {
    const k = R(0, 15);
    let b = R(2, 10), q = R(1, 12), a = b * q;
    if (k === 0) { const it = item(), [x] = two(); return mc(P([
      `${x} jakaa ${a} ${it[0]} tasan ${b} kaverille. Montako ${it[0]} kukin saa?`,
      `${a} ${it[0]} pakataan pusseihin, ${b} kuhunkin pussiin. Montako pussia tarvitaan?`,
      `${capPlace()} ${a} lasta jaetaan ${b} yhtä suureen joukkueeseen. Montako lasta on joukkueessa?`]), q, [q + 1, q - 1, a - b, b, q * 2], num(a / b), { hint: `${a} : ${b}.` }); }
    if (k === 1) { // jakojäännös
      const r = R(1, b - 1), A = a + r;
      return mc(`${A} : ${b} = ? ja jakojäännös ${r}. Mikä on osamäärä?`, q, [q + 1, q - 1, A - b, r], { k: 'divrem', a: A, b, r }, { hint: `${b} · ${q} = ${a}, ja ${A} − ${a} = ${r}.` });
    }
    if (k === 2) { const f = P([`? : ${b} = ${q}`, `${a} : ? = ${q}`]); const ans = f.startsWith('?') ? a : b; return mc(`Mikä luku puuttuu? ${f}`, ans, [ans + b, ans - 1, q, a + q], f.startsWith('?') ? num(b * q) : num(a / q), { hint: 'Jakolaskun voi tarkistaa kertolaskulla.' }); }
    if (k === 3) { const g = Math.min(b, 5), n = R(2, 5), it = item(); const row = Array.from({ length: g }, () => it[1].repeat(n)).join('  ');
      return mc(`${row}\nNämä jaetaan tasan ${g} lapselle. Montako kukin saa?`, n, [n + 1, g * n, g, n - 1], num(g * n / g), { hint: 'Kukin saa yhden ryhmän.' }); }
    if (k === 4) return truthQ(`${a} : ${b}`, q, [q + 1, q - 1, a - b, b, q + 2], { hint: 'Tarkista kertolaskulla: jakaja · osamäärä.' });
    if (k === 5) return pickExpr(q, `${a} : ${b}`, [`${a} : ${b + 1 > 10 ? b - 1 : b + 1}`, `${a + b} : ${b}`, `${a} − ${b}`, `${a - b} : ${b}`].filter(e => e !== `${a} : ${b}`), { hint: 'Laske jokainen jakolasku.' });
    if (k === 6) { const L = new Set(); while (L.size < 4) { const bb = R(2, 10), qq = R(2, 12); L.add(`${bb * qq} : ${bb}`); } return extremeQ([...L], Math.random() < 0.5, { hint: 'Laske osamäärät.' }); }
    if (k === 7) { b = P([10, 100]); q = R(2, 60); a = b * q; return mc(`${a} : ${b} = ?`, q, [q * 10, a / 10 === q ? q + 1 : a / 10, q + 1, a - b], num(a / b), { hint: b === 10 ? 'Kymmenellä jaettaessa poistetaan loppunolla.' : 'Sadalla jaettaessa poistetaan kaksi loppunollaa.' }); }
    if (k === 8) return en(P([`${a} : ${b} = ?`, `Paljonko on ${a} jaettuna ${b}:llä?`, `Montako kertaa ${b} mahtuu lukuun ${a}?`]), q, num(a / b), { hint: `${b} · ? = ${a}.` });
    if (k === 9) { const r = R(1, b - 1), A = a + r;
      return mc(P([`${A} : ${b} = ? (vastaa muodossa osamäärä ja jakojäännös)`, `Jaa ${A} : ${b} ja ilmoita jakojäännös.`]), `${q} jää ${r}`, [`${q + 1} jää ${r}`, `${q} jää ${r + 1}`, `${q - 1} jää ${r}`, `${q} jää 0`], { k: 'divremAns', q, r }, { hint: `${b} · ${q} = ${a}, ja ${A} − ${a} = ${r}.` }); }
    if (k === 10) { const r = R(1, b - 1), A = a + r, [x] = two();
      return mc(`${x} jakaa ${A} ${item()[0]} tasan ${b} kaverille. Montako jää yli?`, r, [q, b - r === r ? r + 1 : b - r, r + 1, b], { k: 'num', v: r }, { hint: `${b} · ${q} = ${a}. Yli jää ${A} − ${a}.` }); }
    if (k === 11) { const d = P([2, 3, 4, 5, 6, 8, 9]); let m = R(10, 999); while (m % d === 0) m++;
      const yes = Math.random() < 0.5; if (yes) m = m - (m % d); if (m % d === 0 && !yes) m++;
      return mc(P([`Onko luku ${m} jaollinen luvulla ${d}?`, `Meneekö ${d} tasan lukuun ${m}?`]), m % d === 0 ? 'kyllä' : 'ei', [m % d === 0 ? 'ei' : 'kyllä', 'vain jos luku on parillinen', 'ei voi tietää'], { k: 'divBy', m, d }, { hint: `Kokeile jakolaskua ${m} : ${d}.` }); }
    if (k === 12) { const e = R(1, 9); const s = Array.from({ length: e }, () => String(b)).join(' + ');
      return mc(P([`Kirjoita jakolaskuna: ${s} = ?`, `Kuinka monta kertaa ${b} on summassa ${s}?`]), `${b * e} : ${b} = ${e}`, [`${b * e} : ${e} = ${b + 1}`, `${b + e} : ${b} = ${e}`, `${b * e} : ${b} = ${e + 1}`], { k: 'divEq', b, e }, { hint: 'Yhteenlasku saman luvun kanssa on kertolasku, ja kertolaskun käänteisoperaatio on jakolasku.' }); }
    if (k === 13) { const rows = R(2, 9), per = R(2, 12), tot = rows * per;
      return mc(P([`${tot} oppilasta jaetaan ryhmiin, joissa on ${per} oppilasta. Montako ryhmää tulee?`, `${tot} tuolia asetetaan riveihin, ${per} tuolia kuhunkin riviin. Montako riviä tulee?`]), rows, [per, tot - per, rows + 1, rows - 1 || rows + 2], num(tot / per), { hint: `${tot} : ${per}.` }); }
    if (k === 14) { const [word, d] = P([['puolet', 2], ['kolmasosa', 3], ['neljäsosa', 4], ['viidesosa', 5], ['kymmenesosa', 10], ['kahdeksasosa', 8]]); const m = R(2, 150), tot = m * d;
      return mc(P([`Mikä on ${word} luvusta ${tot}?`, `Laske ${word} luvusta ${tot}.`]), m, [tot, m + d, tot - d, m * d * d], num(tot / d), { hint: `${word[0].toUpperCase() + word.slice(1)} = jaa luvulla ${d}.` }); }
    const p = P([2, 3, 4, 5]), whole = p * R(2, 12);
    return mc(`Mikä on ${['', '', 'puolet', 'kolmasosa', 'neljäsosa', 'viidesosa'][p]} luvusta ${whole}?`, whole / p, [whole / p + 1, whole * p, whole - p, whole / p * 2], num(whole / p), { hint: `Jaa ${p}:lla.` });
  }

  const OSA = { 2: 'puolikasta', 7: 'seitsemäsosaa', 9: 'yhdeksäsosaa', 12: 'kahdestoistaosaa', 3: 'kolmasosaa', 4: 'neljäsosaa', 5: 'viidesosaa', 6: 'kuudesosaa', 8: 'kahdeksasosaa', 10: 'kymmenesosaa' };
  function murtoluvut() {
    const k = R(0, 9);
    const n = P([2, 3, 4, 5, 6, 8, 10]);
    if (k === 0) { const a = R(1, n - 1); const pie = '🟧'.repeat(a) + '⬜'.repeat(n - a);
      return mc(`${pie}\nKuinka suuri osa ruuduista on oranssina?`, `${a}/${n}`, [`${n - a}/${n}`, `${a}/${n - a || 1}`, `${n}/${a}`, `1/${n}`], { k: 'fracStr', n: a, d: n }, { hint: 'Osoittaja = väritetyt, nimittäjä = kaikki osat.' }); }
    if (k === 1) { const it = item(), [x] = two(), tot = n * R(2, 6), a = R(1, n - 1);
      return mc(`${ade(x)} on ${tot} ${it[0]}. Hän antaa niistä ${a}/${n} kaverille. Montako ${it[0]} hän antaa?`, tot / n * a, [tot / n, tot - tot / n * a, tot / a, tot / n * a + 1], num(tot * a / n), { hint: `Ensin 1/${n} = ${tot / n}, sitten kerro ${a}:lla.` }); }
    if (k === 2) { const a = R(1, n - 1), b = R(1, n - 1); if (a === b) return null; return extremeQ([`${a}/${n}`, `${b}/${n}`, `${n}/${n}`, `0/${n}`].map(x => x), Math.random() < 0.5); }
    if (k === 3) { const a = R(1, n - 1), b = R(1, n - a); return mc(`${a}/${n} + ${b}/${n} = ?`, `${a + b}/${n}`, [`${a + b}/${n + n}`, `${a + b - 1}/${n}`, `${a * b}/${n}`, `${a}/${n + b}`], { k: 'fracStr', n: a + b, d: n }, { hint: 'Samannimiset: osoittajat yhteen, nimittäjä pysyy.' }); }
    if (k === 4) { const a = R(2, n), b = R(1, a - 1); return mc(`${a}/${n} − ${b}/${n} = ?`, `${a - b}/${n}`, [`${a - b}/0`.includes('/0') ? `${a + b}/${n}` : '', `${a - b}/${n - n || n * 2}`, `${a + b}/${n}`, `${b}/${n}`, `${a}/${n}`], { k: 'fracStr', n: a - b, d: n }, { hint: 'Vähennä osoittajat, nimittäjä pysyy.' }); }
    if (k === 5) { const m = R(1, 4); return mc(`Montako ${OSA[n]} on ${m === 1 ? 'yhdessä kokonaisessa' : m + ' kokonaisessa'}?`, n * m, [n, n + m, m, n * m + 1], num(n * m), { hint: `Yhdessä kokonaisessa on ${n} ${OSA[n]}.` }); }
    if (k === 6) { const a = R(1, n - 1), [x, y] = two(); const b = n - a; const food = P(['pizzasta', 'kakusta', 'piirakasta', 'suklaalevystä', 'lettukakusta']);
      return mc(`${x} söi ${a}/${n} ${food} ja ${y} loput. Kuinka suuren osan ${y} söi?`, `${b}/${n}`, [`${a}/${n}`, `${b}/${a}`, `1/${n}`, `${n}/${b}`], { k: 'fracStr', n: b, d: n }, { hint: `Kokonainen on ${n}/${n}.` }); }
    if (k === 7) { const a = R(1, n - 1); return truthQ(`${a}/${n} + ${n - a}/${n}`, 1, [a / n, 2, (n - a) / n, 0], {}); }
    if (k === 8) { const m = P([2, 3, 4]), a = R(1, n - 1); return mc(`${a}/${n} = ?/${n * m}. Mikä luku puuttuu?`, a * m, [a, a + m, n * m, a * m + 1], num(a * m), { hint: `Nimittäjä kerrottiin ${m}:lla, joten kerro myös osoittaja.` }); }
    const a = R(1, 9), b = R(1, 9); if (a === b) return null;
    return mc(`Kumpi on suurempi: 1/${a + 1} vai 1/${b + 1}?`, a < b ? `1/${a + 1}` : `1/${b + 1}`, [a < b ? `1/${b + 1}` : `1/${a + 1}`, `1/${a + b + 2}`, `${a + 1}/${b + 1}`], { k: 'max2', a: 1 / (a + 1), b: 1 / (b + 1) }, { hint: 'Mitä pienempi nimittäjä, sitä isompi osa.' });
  }

  const CONV = [ // [yksikkö1, yksikkö2, kerroin, nimi1, nimi2]
    ['m', 'cm', 100], ['cm', 'mm', 10], ['km', 'm', 1000], ['m', 'mm', 1000], ['dm', 'cm', 10], ['m', 'dm', 10],
    ['l', 'dl', 10], ['l', 'ml', 1000], ['dl', 'ml', 100], ['kg', 'g', 1000], ['t', 'kg', 1000],
    ['h', 'min', 60], ['min', 's', 60], ['vrk', 'h', 24], ['vk', 'vrk', 7], ['v', 'kk', 12], ['€', 'snt', 100],
  ];
  function mitat() {
    const k = R(0, 9);
    const [u1, u2, f] = P(CONV);
    if (k === 0) { const a = R(2, 25); return mc(`${a} ${u1} = ? ${u2}`, a * f, [a * f / 10, a * f * 10, a + f, a * f + f], num(a * f), { unit: u2, hint: `1 ${u1} = ${f} ${u2}.` }); }
    if (k === 1) { const a = R(2, 30); return mc(`${a * f} ${u2} = ? ${u1}`, a, [a * 10, a * f, a + 1, a * f / 10 === a ? a * 2 : a * f / 10], num(a * f / f), { unit: u1, hint: `Jaa ${f}:llä.` }); }
    if (k === 2) { const a = R(1, 9), b = R(1, f - 1); const s = `${a} ${u1} ${b} ${u2}`;
      return mc(`${s} = ? ${u2}`, a * f + b, [a + b, a * f, a * 10 + b, a * f + b * 10], num(a * f + b), { unit: u2, hint: `${a} ${u1} = ${a * f} ${u2}, lisää ${b}.` }); }
    if (k === 3) { // vertailu
      const a = R(1, 9), b = R(1, f - 1), alt = a * f + b + P([-1, 1]) * R(1, Math.max(1, Math.floor(f / 4)));
      if (alt <= 0) return null;
      const A = `${a} ${u1} ${b} ${u2}`, B = `${alt} ${u2}`, va = a * f + b;
      return mc(`Kumpi on enemmän: ${A} vai ${B}?`, va > alt ? A : B, [va > alt ? B : A, 'Yhtä paljon', `${a + b} ${u2}`], { k: 'cmpQ', a: va, b: alt, la: A, lb: B }, { hint: `Muuta molemmat yksikköön ${u2}.` });
    }
    if (k === 4) { // kellonajat
      const h = R(7, 20), m = P([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]), d = P([15, 20, 25, 30, 35, 40, 45, 50, 55, 65, 75, 90, 95, 105, 120]);
      const t = h * 60 + m + d, H2 = Math.floor(t / 60) % 24, M2 = t % 60, f2 = (x, y) => `${x}.${String(y).padStart(2, '0')}`;
      const what = P(['Elokuva', 'Jalkapallotreeni', 'Uintitunti', 'Bussimatka', 'Kakun paisto', 'Synttärijuhla', 'Piirustuskerho']);
      return mc(`${what} alkaa kello ${f2(h, m)} ja kestää ${d} minuuttia. Mihin aikaan se loppuu?`, `klo ${f2(H2, M2)}`, [`klo ${f2((h + 1) % 24, m)}`, `klo ${f2(H2, (M2 + 10) % 60)}`, `klo ${f2(Math.floor((h * 100 + m + d) / 100) % 24, (m + d) % 100 % 60)}`, `klo ${f2((H2 + 1) % 24, M2)}`], { k: 'clock', h, m, d }, { hint: '1 tunti = 60 minuuttia.' });
    }
    if (k === 5) { // raha
      const [x] = two(), p1 = R(1, 9) * 10 + P([0, 5, 50, 90]), p2 = R(1, 6) * 100 + P([0, 20, 50]), pay = Math.ceil((p1 + p2) / 500) * 500 + P([0, 500]);
      const eur = (c) => `${Math.floor(c / 100)},${String(c % 100).padStart(2, '0')} €`;
      const ch = pay - p1 - p2;
      return mc(`${x} ostaa ${P(['mehun', 'sämpylän', 'banaanin', 'jäätelön', 'karkkipussin'])} (${eur(p1)}) ja ${P(['kirjan', 'pallon', 'sukat', 'kynäpenaalin', 'lehden'])} (${eur(p2)}). Hän maksaa ${eur(pay)}. Paljonko hän saa takaisin?`,
        eur(ch), [eur(ch + 100), eur(Math.abs(ch - 50)), eur(p1 + p2), eur(ch + 10)], { k: 'money', v: ch / 100 }, { hint: 'Vaihtoraha = maksettu − hinnat yhteensä.' });
    }
    if (k === 6) { // yksikön valinta
      const L = [['kynän pituus', 'cm', ['km', 't', 'l']], ['koulumatka', 'km', ['mm', 'g', 'dl']], ['maitopurkin tilavuus', 'l', ['km', 'g', 'mm']], ['omenan massa', 'g', ['t', 'km', 'l']],
        ['norsun massa', 't', ['g', 'ml', 'cm']], ['muurahaisen pituus', 'mm', ['km', 'kg', 'l']], ['lusikallinen lääkettä', 'ml', ['km', 't', 'm']], ['jalkapallo-ottelun kesto', 'min', ['s', 'v', 'mm']],
        ['kesäloman pituus', 'vk', ['s', 'mm', 'g']], ['huoneen korkeus', 'm', ['km', 'ml', 'g']], ['vesilasin tilavuus', 'dl', ['km', 't', 'h']], ['perunan massa', 'g', ['t', 'km', 'ml']]];
      const [w, u, bad] = P(L);
      return mc(`Millä yksiköllä on järkevintä mitata ${w}?`, u, bad, { k: 'text', v: u }, { hint: 'Mieti, kuinka suuri asia on.' });
    }
    if (k === 7) { const a = R(2, 40), b = R(2, 40); const S = (a + b) * f; return mc(`${a} ${u1} + ${b * f} ${u2} = ? ${u2}`, S, [a + b * f, (a + b), a * f + b, S + f], num(a * f + b * f), { unit: u2, hint: `Muuta ensin ${a} ${u1} = ${a * f} ${u2}.` }); }
    if (k === 8) { const a = R(2, 20); return en(`${a} ${u1} = ? ${u2}`, a * f, num(a * f), { unit: u2, hint: `1 ${u1} = ${f} ${u2}.` }); }
    const L = new Set(); while (L.size < 4) { const a = R(1, 5), b = R(0, f - 1); L.add(Math.random() < 0.5 ? `${a * f + b} ${u2}` : `${a} ${u1} ${b} ${u2}`); }
    const vals = [...L].map(s => { const m = s.match(/^(\d+) (\S+)(?: (\d+) \S+)?$/); return m[3] != null ? +m[1] * f + +m[3] : (m[2] === u1 ? +m[1] * f : +m[1]); });
    const mx = Math.max(...vals); if (vals.filter(v => v === mx).length !== 1) return null;
    const i = vals.indexOf(mx), arr = [...L];
    return mc('Mikä näistä on suurin?', arr[i], arr.filter((_, j) => j !== i), { k: 'unitMax', f, u1, u2 }, { hint: `Muuta kaikki yksikköön ${u2}.` });
  }

  function geometria() {
    const k = R(0, 9);
    const a = R(2, 15), b = R(2, 15);
    if (k === 0) { const [x] = two(), w = P(['puutarha', 'kasvimaa', 'leikkipaikka', 'akvaario', 'piirustuspaperi', 'matto', 'jalkapallokenttä pienoismallina']);
      return mc(`${gen(x)} ${w} on suorakulmion muotoinen, ${a} m × ${b} m. Kuinka pitkä aita tarvitaan ympärille?`, 2 * (a + b), [a + b, a * b, 2 * a + b, 4 * a], num(2 * (a + b)), { unit: 'm', hint: 'Piiri = kaikki sivut yhteen.' }); }
    if (k === 1) return mc(`Laatoitetaan lattia, jonka mitat ovat ${a} m ja ${b} m. Montako 1 m²:n laattaa tarvitaan?`, a * b, [2 * (a + b), a + b, a * b + a, (a + 1) * b], num(a * b), { unit: 'kpl', hint: 'Pinta-ala = pituus · leveys.' });
    if (k === 2) { const s = R(2, 25); const t = P([3, 4, 5, 6]); const nm = { 3: 'tasasivuisen kolmion', 4: 'neliön', 5: 'säännöllisen viisikulmion', 6: 'säännöllisen kuusikulmion' }[t];
      return mc(`Mikä on ${nm} piiri, kun sivu on ${s} cm?`, t * s, [s * s, s + t, (t - 1) * s, t * s + s], num(t * s), { unit: 'cm', hint: `${t} yhtä pitkää sivua.` }); }
    if (k === 3) { const P1 = 2 * (a + b); return mc(`Suorakulmion piiri on ${P1} cm ja yksi sivu ${a} cm. Kuinka pitkä on viereinen sivu?`, b, [P1 - a, P1 / 2, P1 - 2 * a, b + 1], num(P1 / 2 - a), { unit: 'cm', hint: 'Puolet piiristä = pituus + leveys.' }); }
    if (k === 4) { const A = a * b; return mc(`Suorakulmion pinta-ala on ${A} cm² ja leveys ${a} cm. Mikä on pituus?`, b, [A - a, b + 1, A / 2, a], num(A / a), { unit: 'cm', hint: 'Pituus = ala : leveys.' }); }
    if (k === 5) { const T = [['kuutiolla', 'tahkoa', 6], ['kuutiolla', 'särmää', 12], ['kuutiolla', 'kärkeä', 8], ['kolmiopohjaisella pyramidilla', 'tahkoa', 4], ['neliöpohjaisella pyramidilla', 'kärkeä', 5],
      ['neliöpohjaisella pyramidilla', 'tahkoa', 5], ['kolmiopohjaisella prismalla', 'tahkoa', 5], ['kolmiopohjaisella prismalla', 'kärkeä', 6], ['suorakulmaisella särmiöllä', 'särmää', 12], ['neliöpohjaisella pyramidilla', 'särmää', 8]];
      const [s, w, n] = P(T); return mc(`Montako ${w} on ${s}?`, n, [n + 1, n - 2, n * 2, n + 2], num(n), { hint: 'Kuvittele kappale ja laske järjestelmällisesti.' }); }
    if (k === 6) { const L = new Set(); while (L.size < 4) { const x = R(2, 9), y = R(2, 9); L.add(`${x} · ${y}`); } const arr = [...L];
      const vals = arr.map(evalExpr), mx = Math.max(...vals); if (vals.filter(v => v === mx).length > 1) return null; const lab = arr.map(s => s.replace(' · ', ' cm × ') + ' cm');
      return mc('Millä suorakulmiolla on suurin pinta-ala?', lab[vals.indexOf(mx)], lab.filter((_, i) => i !== vals.indexOf(mx)), { k: 'rectMax' }, { hint: 'Ala = pituus · leveys.' }); }
    if (k === 7) { const ang = P([[90, 'suora kulma'], [45, 'terävä kulma'], [30, 'terävä kulma'], [60, 'terävä kulma'], [120, 'tylppä kulma'], [150, 'tylppä kulma'], [180, 'oikokulma'], [135, 'tylppä kulma'], [75, 'terävä kulma'], [100, 'tylppä kulma']]);
      return mc(`Millainen on ${ang[0]}° kulma?`, ang[1], ['suora kulma', 'terävä kulma', 'tylppä kulma', 'oikokulma'].filter(x => x !== ang[1]), { k: 'angle', v: ang[0] }, { hint: 'Terävä < 90° = suora < tylppä < 180° = oikokulma.' }); }
    if (k === 8) { const s = R(2, 12); return en(P([`Neliön sivu on ${s} cm. Mikä on piiri senttimetreinä?`, `Neliön sivu on ${s} cm. Mikä on pinta-ala neliösenttimetreinä?`]).includes('piiri') ? `Neliön sivu on ${s} cm. Mikä on piiri senttimetreinä?` : `Neliön sivu on ${s} cm. Mikä on pinta-ala neliösenttimetreinä?`, null, null); }
    const x = R(1, 6), y = R(1, 6); const grid = Array.from({ length: y }, () => '🟦'.repeat(x)).join('\n');
    return mc(`${grid}\nMontako ruutua kuviossa on?`, x * y, [x + y, 2 * (x + y), x * y + x, x * (y - 1) || x * y + 2], num(x * y), { hint: 'Rivit · sarakkeet.' });
  }
  function geometriaX() { const q = geometria(); if (q && q.answer) return q; const s = R(2, 12), per = Math.random() < 0.5; return en(per ? `Neliön sivu on ${s} cm. Mikä on piiri senttimetreinä?` : `Neliön sivu on ${s} cm. Mikä on pinta-ala neliösenttimetreinä?`, per ? 4 * s : s * s, num(per ? 4 * s : s * s), { unit: per ? 'cm' : 'cm²' }); }

  function sanalliset() {
    const k = R(0, 9), [x, y] = two(), it = item();
    if (k === 0) { const a = R(3, 12), b = R(2, 9), c = R(1, a * b - 1); return mc(`${x} ostaa ${a} pakettia, joissa kussakin on ${b} ${it[0]}. Hän antaa ${all(y)} ${c}. Montako ${it[0]} ${all(x)} jää?`, a * b - c, [a * b + c, a + b - c, a * b, a * b - c + 1], num(a * b - c), { hint: 'Ensin kertolasku, sitten vähennys.' }); }
    if (k === 1) { const p = R(2, 9), n = R(2, 6), m = p * n + R(1, 20); return mc(`${x} ostaa ${n} ${P(['jäätelöä', 'mehua', 'pullaa', 'vihkoa', 'kynää'])}, jotka maksavat ${p} € kappale. Hänellä on ${m} €. Paljonko rahaa jää?`, m - p * n, [m - p - n, p * n, m - p, m - p * n + p], num(m - p * n), { unit: '€', hint: `Ostokset maksavat ${n} · ${p} €.` }); }
    if (k === 2) { const a = R(5, 40), b = R(5, 40); return mc(`${ade(x)} on ${a} ${it[0]}. ${ade(y)} on ${b} enemmän kuin ${ade(x)}. Montako ${it[0]} heillä on yhteensä?`, a + a + b, [a + b, a + a + b + 1, 2 * b + a, a + b + b], num(2 * a + b), { hint: `${y}: ${a} + ${b}. Sitten molemmat yhteen.` }); }
    if (k === 3) { const n = R(2, 6), each = R(3, 15), lost = R(1, each); return mc(`${n} kaverusta keräsi ${P(PLACES)} kukin ${each} ${it[0]}. Matkalla ${lost} hukkui. Montako jäi?`, n * each - lost, [n * each, n + each - lost, n * (each - lost), n * each - lost - 1], num(n * each - lost), { hint: 'Ensin yhteensä, sitten vähennys.' }); }
    if (k === 4) { const tot = R(4, 12) * 2; const d = R(1, tot / 2 - 1) * 2; const big = (tot + d) / 2;
      return mc(`${x} ja ${y} jakavat ${tot} ${it[0]} niin, että ${ade(x)} on ${d} enemmän. Montako ${it[0]} ${x} saa?`, big, [tot / 2, big - d, tot - d, big + 1], num((tot + d) / 2), { hint: `Ota ensin ${d} pois, jaa loput tasan ja lisää ${d} ${all(x)}.` }); }
    if (k === 5) { const km = R(2, 9), days = R(2, 7); return mc(`${x} pyöräilee kouluun ${km} km suuntaansa. Montako kilometriä hän ajaa ${days} koulupäivässä edestakaisin?`, km * 2 * days, [km * days, km * 2 + days, km * days + 2, km * 2 * days + km], num(km * 2 * days), { unit: 'km', hint: 'Edestakaisin = kaksi matkaa päivässä.' }); }
    if (k === 6) { const age = R(6, 12), d = R(2, 30); return mc(`${x} on ${age}-vuotias. ${gen(x)} ${P(['äiti', 'isä', 'täti', 'setä'])} on ${d + age} vuotta vanhempi kuin ${x}. Kuinka vanha hän on?`, d + 2 * age, [d + age, d, 2 * age, d + 2 * age + 1], num(age + d + age), { unit: 'v', hint: `${age} + ${d + age}.` }); }
    if (k === 7) { const per = R(3, 8), boxes = R(2, 9), extra = R(1, per - 1); return mc(`Laatikkoon mahtuu ${per} ${it[0]}. ${ade(x)} on ${per * boxes + extra} ${it[0]}. Montako täyttä laatikkoa saadaan?`, boxes, [boxes + 1, per * boxes, extra, boxes - 1], { k: 'divrem', a: per * boxes + extra, b: per, r: extra }, { hint: 'Jakolasku: vajaata laatikkoa ei lasketa.' }); }
    if (k === 8) { const a = R(10, 90), b = R(10, 90); return en(`${ade(x)} on ${a} ${it[0]} ja ${ade(y)} ${b}. Montako ${it[0]} heillä on yhteensä?`, a + b, num(a + b), { hint: 'Yhteenlasku.' }); }
    const n = R(3, 9), each = R(2, 9); return en(`${capPlace()} on ${n} ryhmää, ja jokaisessa ryhmässä on ${each} lasta. Montako lasta on yhteensä?`, n * each, num(n * each), { hint: 'Kertolasku.' });
  }

  // =================== EDISTYNYT ===================
  function murtoluvut2() {
    const k = R(0, 9);
    const D = [2, 3, 4, 5, 6, 8, 9, 10, 12];
    let b = P(D), d = P(D); if (b === d) d = P(D.filter(x => x !== b));
    const a = R(1, b - 1), c = R(1, d - 1), L = lcm(b, d);
    if (k === 0) { const n = a * (L / b) + c * (L / d); return mc(`${a}/${b} + ${c}/${d} = ?`, frac(n, L), [frac(a + c, b + d), frac(a + c, L), frac(n, L * 2), frac(a * c, b * d)], { k: 'frac', n, d: L }, { hint: `Yhteinen nimittäjä ${L}.` }); }
    if (k === 1) { const n = a * (L / b) - c * (L / d); if (n <= 0) return null; return mc(`${a}/${b} − ${c}/${d} = ?`, frac(n, L), [frac(a - c, Math.abs(b - d) || 1), frac(Math.abs(a - c), L), frac(n + 1, L), frac(a * d, b * c)], { k: 'frac', n, d: L }, { hint: `Laajenna nimittäjään ${L}.` }); }
    if (k === 2) return mc(`${a}/${b} · ${c}/${d} = ?`, frac(a * c, b * d), [frac(a * d, b * c), frac(a + c, b + d), frac(a * c, b + d), frac(a * c + 1, b * d)], { k: 'frac', n: a * c, d: b * d }, { hint: 'Osoittaja · osoittaja ja nimittäjä · nimittäjä.' });
    if (k === 3) return mc(`${a}/${b} : ${c}/${d} = ?`, frac(a * d, b * c), [frac(a * c, b * d), frac(b * c, a * d), frac(a * d + 1, b * c), frac(a, d)], { k: 'frac', n: a * d, d: b * c }, { hint: 'Jakaminen = kertominen käänteisluvulla.' });
    if (k === 4) { const w = R(1, 5), n = w * b + a; return mc(P([`Muuta sekaluvuksi: ${n}/${b}`, `Kirjoita ${n}/${b} sekalukuna.`]), `${w} ${frac(a, b)}`, [`${w + 1} ${frac(a, b)}`, `${w} ${frac(b - a, b)}`, `${a} ${frac(w, b)}`, `${w - 1 || w + 2} ${frac(a, b)}`], { k: 'mixed', n, d: b }, { hint: `${b} mahtuu ${n}:ään ${w} kertaa, jää ${a}.` }); }
    if (k === 5) { const m = R(2, 6), num0 = a * m, den = b * m; return mc(`Supista ${num0}/${den} mahdollisimman pitkälle.`, frac(num0, den), [`${num0 / m}/${den}`, `${num0}/${den / m}`, frac(num0 + 1, den), frac(num0, den + m)], { k: 'frac', n: num0, d: den }, { hint: 'Jaa osoittaja ja nimittäjä suurimmalla yhteisellä tekijällä.' }); }
    if (k === 6) { const arr = new Set(); while (arr.size < 4) { const bb = P(D), aa = R(1, bb - 1); arr.add(`${aa}/${bb}`); } return extremeQ([...arr], Math.random() < 0.5, { hint: 'Muuta samannimisiksi tai desimaaleiksi.' }); }
    if (k === 7) { const tot = L * R(1, 4) * 2, [x] = two(); const used = tot * a / b; if (!Number.isInteger(used)) return null;
      return mc(`${ade(x)} on ${tot} € säästössä. Hän käyttää ${a}/${b} rahoista ${P(['pyörään', 'peliin', 'lahjoihin', 'retkeen', 'kirjoihin'])}. Paljonko rahaa jää?`, tot - used, [used, tot - tot / b, tot / b, tot - used + a], num(tot - tot * a / b), { unit: '€', hint: `Käytetty: ${a}/${b} · ${tot}.` }); }
    if (k === 8) { const n = a * (L / b) + c * (L / d), lhs = `${a}/${b} + ${c}/${d}`; const ws = [frac(a + c, b + d), frac(a + c, L), frac(a * c, b * d), frac(n + 1, L)].filter(w => !near(evalExpr(w), n / L));
      return mc('Mikä väite on totta?', `${lhs} = ${frac(n, L)}`, ws.map(w => `${lhs} = ${w}`), { k: 'truth' }, { hint: `Yhteinen nimittäjä ${L}.` }); }
    const w = R(2, 9); return mc(`${w} · ${a}/${b} = ?`, frac(w * a, b), [frac(a, w * b), frac(w + a, b), frac(w * a, w * b), frac(w * a + 1, b)], { k: 'frac', n: w * a, d: b }, { hint: 'Kerro vain osoittaja.' });
  }

  function desimaalit() {
    const k = R(0, 9);
    const d1 = () => R(1, 99) / 10, d2 = () => R(1, 999) / 100;
    if (k === 0) { const a = d2(), b = d2(); return mc(`${fi(a)} + ${fi(b)} = ?`, a + b, [a + b + 0.1, Math.round(a * 10) / 10 + Math.round(b * 10) / 10 + 0.01, a + b - 0.01, a * 10 + b], { k: 'expr', e: `${fi(a)} + ${fi(b)}` }, { hint: 'Pilkut allekkain.' }); }
    if (k === 1) { const a = R(3, 99) / 10, b = R(1, 9); return mc(`${fi(a)} · ${b} = ?`, a * b, [a * b * 10, a + b, a * b / 10, a * (b + 1)], { k: 'expr', e: `${fi(a)} · ${b}` }, { hint: 'Kerro kuin kokonaisluvut, siirrä pilkku.' }); }
    if (k === 2) { const div = Math.random() < 0.5, a = d2(), p = div ? P([10, 100]) : P([10, 100, 1000]); return mc(div ? `${fi(a)} : ${p} = ?` : `${fi(a)} · ${p} = ?`, div ? a / p : a * p, div ? [a * p, a / p * 10, a / p / 10, a] : [a / p, a * p * 10, a * p / 10, a + p], { k: 'expr', e: div ? `${fi(a)} : ${p}` : `${fi(a)} · ${p}` }, { hint: `Pilkku siirtyy ${String(p).length - 1} askelta.` }); }
    if (k === 3) { const s = new Set(); while (s.size < 4) s.add(fi(R(1, 3) + R(0, 99) / 100 * (Math.random() < 0.5 ? 1 : 0.1))); return extremeQ([...s], Math.random() < 0.5, { hint: 'Vertaa kokonaisosa, sitten kymmenykset ja sadasosat.' }); }
    if (k === 4) { const a = R(11, 99) / 10; return mc(`Pyöristä ${fi(a + R(1, 9) / 100)} yhden desimaalin tarkkuuteen.`, null, [], null); }
    if (k === 5) { const [x] = two(), p = R(12, 89) / 10, n = R(2, 5); return mc(`${x} ostaa ${n} kg ${P(['omenoita', 'perunoita', 'banaaneja', 'porkkanoita'])} hintaan ${fi(p)} €/kg. Paljonko hän maksaa?`, p * n, [p + n, p * n + 1, p * (n - 1), p * n / 10], { k: 'expr', e: `${fi(p)} · ${n}` }, { unit: '€', hint: 'Kilohinta · kilot.' }); }
    if (k === 6) { const pairs = [['1/2', 0.5], ['1/4', 0.25], ['3/4', 0.75], ['1/5', 0.2], ['2/5', 0.4], ['3/5', 0.6], ['4/5', 0.8], ['1/10', 0.1], ['3/10', 0.3], ['7/10', 0.7], ['9/10', 0.9], ['1/8', 0.125], ['3/8', 0.375], ['1/20', 0.05], ['1/25', 0.04], ['3/20', 0.15], ['7/4', 1.75], ['5/2', 2.5], ['6/5', 1.2]];
      const [f, v] = P(pairs); return Math.random() < 0.5 ? mc(`Kirjoita ${f} desimaalilukuna.`, v, [v * 10, v / 10, v + 0.1, 1 / v], { k: 'expr', e: f }, { hint: 'Jaa osoittaja nimittäjällä.' })
        : mc(`Kirjoita ${fi(v)} murtolukuna.`, f, ['1/3', `${Math.round(v * 10)}/100`, `${String(v).split('.')[1] || 1}/10`, '2/3'].filter(z => z !== f), { k: 'fracVal', v }, { hint: 'Desimaalit ovat kymmenesosia, sadasosia…' }); }
    if (k === 7) { const a = d1() + R(1, 9), b = d1(); if (a <= b) return null; return mc(`${fi(a)} − ${fi(b)} = ?`, a - b, [a + b, a - b + 1, a - b - 0.1, Math.abs(Math.floor(a) - b)], { k: 'expr', e: `${fi(a)} − ${fi(b)}` }, { hint: 'Täydennä nollilla, jotta desimaaleja on yhtä monta.' }); }
    if (k === 8) { const a = d1(), b = d1(); return truthQ(`${fi(a)} + ${fi(b)}`, a + b, [a + b + 0.1, a + b - 0.1, a + b + 1, (Math.floor(a) + Math.floor(b))], {}); }
    const a = R(12, 98) / 10, b = P([2, 4, 5]); const q = a / b; if (Math.round(q * 1000) !== q * 1000) return null;
    return mc(`${fi(a)} : ${b} = ?`, q, [q * 10, a - b, q + 0.1, a * b], { k: 'expr', e: `${fi(a)} : ${b}` }, { hint: 'Jaa kuin kokonaisluku ja pidä pilkku paikallaan.' });
  }
  function desimaali4() { const a = R(100, 999) / 100; const r = Math.round(a * 10) / 10; const tr = Math.floor(a * 10) / 10;
    return mc(`Pyöristä ${fi(a)} yhden desimaalin tarkkuuteen.`, r, [tr === r ? r + 0.1 : tr, Math.round(a), r + 0.01 * (r < a ? -1 : 1) || r + 0.2, Math.round(a * 100) / 100 === r ? r + 0.2 : Math.round(a * 100) / 100], { k: 'round', v: a, d: 1 }, { hint: 'Katso sadasosaa: 5 tai yli → ylöspäin.' }); }

  function prosentit() {
    const k = R(0, 9);
    const p = P([1, 2, 5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 80, 90, 100, 150, 200]);
    const base = P([20, 40, 50, 60, 80, 100, 120, 150, 160, 200, 240, 250, 300, 400, 500, 600, 800, 1000, 1200, 2000]);
    const part = base * p / 100;
    if (k === 0) { if (!Number.isInteger(part)) return null; return mc(`Paljonko on ${p} % luvusta ${base}?`, part, [p, base - part, part * 10, base / p, part + p], num(base * p / 100), { hint: `${p} % = ${p}/100.` }); }
    if (k === 1) { if (!Number.isInteger(part) || p > 100) return null; return mc(`Kuinka monta prosenttia ${part} on luvusta ${base}?`, `${p} %`, [`${part} %`, `${100 - p} %`, `${Math.round(base / Math.max(1, part))} %`, `${p * 2} %`], { k: 'pct', v: part / base * 100 }, { hint: 'Osuus = osa : kokonainen · 100 %.' }); }
    if (k === 2) { const pr = P([20, 25, 30, 40, 45, 50, 60, 80, 90, 120, 150, 200, 250]), q = P([10, 20, 25, 30, 40, 50]); const off = pr * q / 100; if (!Number.isInteger(off)) return null; const [x] = two();
      const what = P(['Pyörä', 'Takki', 'Peli', 'Kypärä', 'Reppu', 'Kenkäpari', 'Lautapeli', 'Skeittilauta', 'Kuulokkeet']);
      return mc(`${what} maksaa ${pr} €. ${P(['Alennusmyynnissä', 'Kampanjassa', 'Ale-päivänä'])} hinnasta lähtee ${q} %. Mikä on uusi hinta?`, pr - off, [off, pr - q, pr + off, pr - off + 5], num(pr * (1 - q / 100)), { unit: '€', hint: `Alennus = ${q} % · ${pr} €.` }); }
    if (k === 3) { const pr = P([40, 50, 80, 100, 120, 200, 250, 400]), q = P([5, 10, 20, 25, 50]); const up = pr * q / 100; if (!Number.isInteger(up)) return null;
      return mc(`${P(['Lipun', 'Bussikortin', 'Harrastusmaksun', 'Vuokran'])} hinta ${pr} € nousee ${q} %. Mikä on uusi hinta?`, pr + up, [pr + q, up, pr - up, pr + up * 2], num(pr * (1 + q / 100)), { unit: '€', hint: 'Uusi hinta = vanha + korotus.' }); }
    if (k === 4) { if (!Number.isInteger(part) || p >= 100 || part === 0) return null; return mc(`${p} % luvusta on ${part}. Mikä on luku?`, base, [part * p, part + p, base / 2, base * 2], num(part * 100 / p), { hint: `1 % = ${fi(part / p)}, joten 100 % = ${base}.` }); }
    if (k === 5) { const [x, y] = two(), n = P([20, 25, 30, 40, 50]), a = R(1, n - 1); const pc = a / n * 100; if (!Number.isInteger(pc)) return null;
      return mc(`${gen(x)} luokassa on ${n} oppilasta. Heistä ${a} ${P(['pelaa jalkapalloa', 'harrastaa uintia', 'tulee kouluun pyörällä', 'soittaa pianoa', 'syö puuroa aamulla'])}. Kuinka monta prosenttia se on?`, `${pc} %`, [`${a} %`, `${100 - pc} %`, `${pc + 10} %`, `${Math.round(n / a)} %`], { k: 'pct', v: pc }, { hint: 'osa : kaikki · 100 %.' }); }
    if (k === 6) { const pairs = [['1/2', 50], ['1/4', 25], ['3/4', 75], ['1/5', 20], ['2/5', 40], ['3/5', 60], ['4/5', 80], ['1/10', 10], ['3/10', 30], ['7/10', 70], ['9/10', 90], ['1/20', 5], ['1/25', 4], ['1/50', 2], ['1/100', 1], ['3/20', 15], ['0,35', 35], ['0,08', 8], ['1,2', 120], ['0,5', 50]];
      const [f, v] = P(pairs); return mc(`Kirjoita ${f} prosentteina.`, `${v} %`, [`${v / 10} %`, `${v * 10} %`, `${100 - v} %`, `${v + 5} %`], { k: 'pct', v: evalExpr(f) * 100 }, { hint: 'Muuta sadasosiksi.' }); }
    if (k === 7) { const L = new Set(); while (L.size < 4) { const pp = P([10, 20, 25, 50, 75]), bb = P([40, 80, 100, 120, 200]); L.add(`${pp} % luvusta ${bb}`); } const arr = [...L];
      const vals = arr.map(s => { const m = s.match(/(\d+) % luvusta (\d+)/); return +m[1] * +m[2] / 100; }); const mx = Math.max(...vals); if (vals.filter(v => v === mx).length > 1) return null;
      return mc('Mikä näistä on suurin?', arr[vals.indexOf(mx)], arr.filter((_, i) => i !== vals.indexOf(mx)), { k: 'pctMax' }, { hint: 'Laske jokainen prosenttiosuus.' }); }
    if (k === 8) { if (!Number.isInteger(part)) return null; return en(`Paljonko on ${p} % luvusta ${base}?`, part, num(base * p / 100), { hint: `${p}/100 · ${base}.` }); }
    const a = P([10, 20, 25, 50]), b = P([10, 20, 25, 50]), pr = P([100, 200, 400, 800]); const v = pr * (1 - a / 100) * (1 - b / 100); if (!Number.isInteger(v)) return null;
    return mc(`Hintaa ${pr} € alennetaan ensin ${a} % ja sitten uudesta hinnasta vielä ${b} %. Mikä on lopullinen hinta?`, v, [pr * (1 - (a + b) / 100), pr * (1 - a / 100), pr - a - b, v + 10], num(pr * (100 - a) / 100 * (100 - b) / 100), { unit: '€', hint: 'Toinen alennus lasketaan uudesta hinnasta.' });
  }

  function negatiiviset() {
    const k = R(0, 9);
    const a = R(-20, 20), b = R(-20, 20); const s = (v) => v < 0 ? `(−${-v})` : String(v), s0 = (v) => v < 0 ? `−${-v}` : String(v);
    if (k === 0) return mc(`${s0(a)} + ${s(b)} = ?`, a + b, [a - b, -(a + b), Math.abs(a) + Math.abs(b), a + b + 1], { k: 'expr', e: `${s0(a)} + ${s(b)}` }, { hint: 'Kuvittele lukusuora.' });
    if (k === 1) return mc(`${s0(a)} − ${s(b)} = ?`, a - b, [a + b, b - a, -(Math.abs(a) + Math.abs(b)), a - b - 1], { k: 'expr', e: `${s0(a)} − ${s(b)}` }, { hint: 'Negatiivisen luvun vähentäminen = lisääminen.' });
    if (k === 2) { const x = R(-12, 12), y = R(-9, 9); return mc(`${s0(x)} · ${s(y)} = ?`, x * y, [-x * y, x + y, Math.abs(x * y) + 1, x * y - 1], { k: 'expr', e: `${s0(x)} · ${s(y)}` }, { hint: 'Samanmerkkiset → +, erimerkkiset → −.' }); }
    if (k === 3) { const y = R(1, 9) * P([-1, 1]), q = R(-12, 12), x = y * q; return mc(`${s0(x)} : ${s(y)} = ?`, q, [-q, q + 1, x - y, y], { k: 'expr', e: `${s0(x)} : ${s(y)}` }, { hint: 'Merkkisääntö kuin kertolaskussa.' }); }
    if (k === 4) { const t0 = R(-15, 5), d = R(2, 18), up = Math.random() < 0.5; const [x] = two();
      return mc(`Aamulla mittari näytti ${s0(t0)} °C. ${up ? `Päivällä lämpötila nousi ${d} astetta` : `Yöllä lämpötila laski ${d} astetta`}. Mikä on uusi lämpötila?`, `${s0(up ? t0 + d : t0 - d)} °C`, [`${s0(up ? t0 - d : t0 + d)} °C`, `${s0(-(up ? t0 + d : t0 - d)) } °C`, `${s0((up ? t0 + d : t0 - d) + 1)} °C`, `${s0(d)} °C`], { k: 'num', v: up ? t0 + d : t0 - d }, { hint: 'Nousu = +, lasku = −.' }); }
    if (k === 5) { const L = new Set(); while (L.size < 4) L.add(R(-30, 30)); return extremeQ([...L].map(s0), Math.random() < 0.5, { hint: 'Lukusuoralla vasemmalla oleva on pienempi.' }); }
    if (k === 6) { const fl = R(-3, 8), d = R(1, 10); return mc(`Hissi on kerroksessa ${s0(fl)}. Se menee ${d} kerrosta alaspäin. Missä kerroksessa se on?`, fl - d, [fl + d, d - fl, fl - d + 1, -(fl + d)], num(fl - d), { hint: 'Alaspäin = vähennys.' }); }
    if (k === 7) return truthQ(`${s0(a)} + ${s(b)}`, a + b, [a - b, -(a + b), a + b + 2, b - a]);
    if (k === 8) { const x = R(2, 15); return mc(`|${s0(-x)}| = ?`, x, [-x, 0, x + 1, 1], num(x), { hint: 'Itseisarvo on etäisyys nollasta.' }); }
    const x = R(-10, 10), y = R(-10, 10), z = R(-10, 10);
    return mc(`${s0(x)} + ${s(y)} − ${s(z)} = ?`, x + y - z, [x + y + z, x - y - z, -(x + y - z), x + y - z + 2], { k: 'expr', e: `${s0(x)} + ${s(y)} − ${s(z)}` }, { hint: 'Laske vasemmalta oikealle.' });
  }

  function potenssit() {
    const k = R(0, 16);
    const a = R(2, 12), n = a <= 3 ? R(2, 6) : a <= 5 ? R(2, 4) : a <= 10 ? R(2, 3) : 2;
    const A = a ** n;
    if (k === 0) return mc(`${a}${sup(n)} = ?`, A, [a * n, n ** a > 1e6 ? A + a : n ** a, a ** (n - 1), A + a, a + n], num(a ** n), { hint: `${a} kerrotaan itsellään ${n} kertaa.` });
    if (k === 1) { const p = R(2, 6), q = R(2, 6); return mc(`${a}${sup(p)} · ${a}${sup(q)} = ${a}^?`, p + q, [p * q, p + q + 1, Math.abs(p - q), p + q - 1], num(p + q), { hint: 'Sama kantaluku: eksponentit lasketaan yhteen.' }); }
    if (k === 2) { const p = R(5, 12), q = R(1, p - 1); return mc(`${a}${sup(p)} : ${a}${sup(q)} = ${a}^?`, p - q, [p + q, p / q, p - q + 1, q], num(p - q), { hint: 'Jakolaskussa eksponentit vähennetään.' }); }
    if (k === 3) { const p = R(2, 5), q = R(2, 4); return mc(`(${a}${sup(p)})${sup(q)} = ${a}^?`, p * q, [p + q, p ** q, p * q + 1, q], num(p * q), { hint: 'Potenssin potenssi: eksponentit kerrotaan.' }); }
    if (k === 4) { const m = R(1, 9), e = R(2, 7); return mc(`${m} · 10${sup(e)} = ?`, m * 10 ** e, [m * 10 ** (e - 1), m * 10 ** (e + 1), m * e * 10, m + 10 ** e], num(m * 10 ** e), { hint: `10${sup(e)} = 1 ja ${e} nollaa.` }); }
    if (k === 5) { const b = R(2, 9), e = R(2, 5), neg = (-b) ** e; return mc(`(−${b})${sup(e)} = ?`, neg, [-neg, b * e, -(b * e), neg + 1], num((-b) ** e), { hint: 'Parillinen eksponentti → positiivinen, pariton → negatiivinen.' }); }
    if (k === 6) { const L = new Set(); while (L.size < 4) { const x = R(2, 6), y = R(2, 4); L.add(`${x}${sup(y)}`); } return extremeQ([...L], Math.random() < 0.5, { hint: 'Laske potenssit.' }); }
    if (k === 7) return mc(`Mikä luku puuttuu? ${a}^? = ${A}`, n, [n + 1, n - 1 || n + 2, A / a, a], { k: 'num', v: Math.round(Math.log(A) / Math.log(a)) }, { hint: `Montako kertaa ${a} pitää kertoa itsellään?` });
    if (k === 8) { const b = R(2, 20); return Math.random() < 0.5 ? mc(`${b}⁰ = ?`, 1, [0, b, b * 10], num(1), { hint: 'Jokaisen luvun (paitsi 0) nollas potenssi on 1.' }) : mc(`${b}¹ = ?`, b, [1, 0, b * b], num(b), { hint: 'Ensimmäinen potenssi on luku itse.' }); }
    if (k === 9) { const p = R(2, 5), q = R(1, p - 1), r = R(1, 4); const e = p - q + r;
      return mc(`(${a}${sup(p)} : ${a}${sup(q)}) · ${a}${sup(r)} = ${a}^?`, e, [p - q - r, p + q + r, e + 1, p * q * r], num(e), { hint: 'Jaettaessa eksponentit vähennetään, kerrottaessa lisätään.' }); }
    if (k === 10) { const e = R(2, 5); return mc(P([`Kirjoita potenssina: ${Array(e).fill(a).join(' · ')}`, `Mikä potenssi tarkoittaa tuloa ${Array(e).fill(a).join(' · ')}?`]), `${a}${sup(e)}`, [`${e}${sup(a)}`, `${a * e}`, `${a}${sup(e + 1)}`, `${e}${sup(e)}`], { k: 'repPow', a, e }, { hint: 'Potenssi kertoo, montako kertaa kantaluku kerrotaan itsellään.' }); }
    if (k === 11) { const names = ['', 'yksi', 'kaksi', 'kolme', 'neljä', 'viisi', 'kuusi', 'seitsemän', 'kahdeksan', 'yhdeksän', 'kymmenen', 'yksitoista', 'kaksitoista'], ords = ['', '', 'toiseen', 'kolmanteen', 'neljänteen', 'viidenteen'];
      const b = R(2, 12), e = R(2, 5), ans = `${names[b]} ${ords[e]}`;
      const wrong = new Set(); while (wrong.size < 3) { const bb = R(2, 12), ee = R(2, 5); const w = `${names[bb]} ${ords[ee]}`; if (w !== ans) wrong.add(w); }
      return mc(P([`Miten luetaan potenssi ${b}${sup(e)}?`, `Miten potenssi ${b}${sup(e)} luetaan ääneen?`]), ans, [...wrong], { k: 'readPow', b, e }, { hint: 'Kantaluku ensin peruslukuna, sitten eksponentti järjestyslukuna.' }); }
    if (k === 12) { const e = R(2, 6); return mc(`Mikä luku puuttuu? ?${sup(e)} = ${a ** e}`, a, [a ** e / e, e, a + 1, a - 1 || a + 2], { k: 'num', v: a }, { hint: `Mikä luku korotettuna potenssiin ${e} antaa ${a ** e}?` }); }
    if (k === 13) { const e = R(2, 5), b = R(1, 9); return mc(`(${b} · 10${sup(e)}) = ?`, b * 10 ** e, [b * 10 ** (e - 1), b + 10 ** e, b * e * 10, b * 10 ** (e + 1)], num(b * 10 ** e), { hint: `10${sup(e)} on ykkönen ja ${e} nollaa.` }); }
    if (k === 14) { const u = P(['cm', 'm', 'dm']); return mc(P([`Kuution särmä on ${a} ${u}. Mikä on kuution tilavuus?`, `Kuutionmuotoisen laatikon särmä on ${a} ${u}. Kuinka paljon laatikkoon mahtuu?`]), `${a}${sup(3)} = ${a ** 3}`, [`${a} · 3 = ${a * 3}`, `${a}${sup(2)} = ${a * a}`, `3${sup(a)} = ${3 ** a}`], { k: 'cubePow', a }, { unit: u + '³', hint: 'V = s³ = s · s · s.' }); }
    if (k === 15) { const e = R(2, 4); return mc(`Kuinka monella nollalla luku 10${sup(e)} päättyy?`, e, [e - 1, e + 1, 10 ** e, e * 10], num(e), { hint: 'Eksponentti kertoo nollien määrän.' }); }
    return truthQ(`${a}${sup(n)}`, A, [a * n, A + a, a ** (n - 1), A * a]);
  }

  function juuret() {
    const k = R(0, 9);
    const r = R(1, 20), sq = r * r;
    if (k === 0) return mc(`√${sq} = ?`, r, [sq / 2, r + 1, r - 1 || r + 2, r * 2], num(Math.sqrt(sq)), { hint: `Mikä luku kerrottuna itsellään on ${sq}?` });
    if (k === 1) { let n = R(2, 200); while (Number.isInteger(Math.sqrt(n))) n++; const lo = Math.floor(Math.sqrt(n));
      return mc(`Minkä kokonaislukujen välissä √${n} on?`, `${lo} ja ${lo + 1}`, [`${lo - 1} ja ${lo}`, `${lo + 1} ja ${lo + 2}`, `${Math.floor(n / 2)} ja ${Math.floor(n / 2) + 1}`], { k: 'between', n, lo }, { hint: `${lo}² = ${lo * lo} ja ${lo + 1}² = ${(lo + 1) ** 2}.` }); }
    if (k === 2) { const c = R(1, 10); return mc(`∛${c ** 3} = ?`, c, [c * c, c + 1, (c ** 3) / 3, c - 1 || c + 2], num(Math.cbrt(c ** 3)), { hint: 'Mikä luku kolmesti itsellään kerrottuna?' }); }
    if (k === 3) return mc(`√? = ${r}. Mikä luku puuttuu?`, sq, [r * 2, sq + r, r, sq - 1], num(r * r), { hint: 'Neliöjuuren vastakohta on toinen potenssi.' });
    if (k === 4) { const a = R(2, 9), b = R(2, 9); return mc(`√${a * a} · √${b * b} = ?`, a * b, [a + b, a * a * b * b, a * b + 1, (a + b) * 2], { k: 'expr', e: `√${a * a} · √${b * b}` }, { hint: `√${a * a} = ${a}.` }); }
    if (k === 5) { const a = R(2, 12), b = R(2, 12); return mc(`√${a * a} + √${b * b} = ?`, a + b, [Math.round(Math.sqrt(a * a + b * b) * 100) / 100 === a + b ? a + b + 1 : Math.round(Math.sqrt(a * a + b * b) * 100) / 100, a * b, a * a + b * b, a + b + 1], { k: 'expr', e: `√${a * a} + √${b * b}` }, { hint: 'Laske juuret erikseen.' }); }
    if (k === 6) { const A = sq; const [x] = two(); return mc(`${gen(x)} neliönmuotoisen ${P(['huoneen', 'pihan', 'taulun', 'peiton', 'shakkilaudan'])} pinta-ala on ${A} m². Kuinka pitkä on sivu?`, r, [A / 4, A / 2, r + 1, r * 4], num(Math.sqrt(A)), { unit: 'm', hint: 'Sivu = √ala.' }); }
    if (k === 7) { const L = new Set(); while (L.size < 4) L.add(R(2, 15) ** 2); return extremeQ([...L].map(v => `√${v}`), Math.random() < 0.5); }
    if (k === 8) return en(`√${sq} = ?`, r, num(Math.sqrt(sq)), { hint: 'Etsi luku, jonka neliö on annettu luku.' });
    let n = R(2, 99); while (Number.isInteger(Math.sqrt(n))) n++;
    return mc(`Mikä kokonaisluku on lähimpänä lukua √${n}?`, Math.round(Math.sqrt(n)), [Math.round(n / 2), Math.round(Math.sqrt(n)) + 1, Math.round(Math.sqrt(n)) - 1, n], { k: 'nearestSqrt', n }, { hint: 'Vertaa lähimpiin neliölukuihin.' });
  }

  const V = ['x', 'y', 'a', 'b', 'n', 't'];
  const lin = (c, v) => c === 1 ? v : c === -1 ? '−' + v : `${c < 0 ? '−' + (-c) : c}${v}`;
  function lausekkeet() {
    const k = R(0, 9), v = P(V);
    const a = R(-9, 9) || 2, b = R(-9, 9) || 3, c = R(-12, 12), d = R(-12, 12);
    const term = (cc, dd) => `${lin(cc, v)} ${dd < 0 ? '− ' + (-dd) : '+ ' + dd}`;
    if (k === 0) { if (a + b === 0) return null; return mc(`Sievennä: ${lin(a, v)} + ${b < 0 ? '(' + lin(b, v) + ')' : lin(b, v)}`, lin(a + b, v), [lin(a * b, v), lin(a - b, v), `${a + b}`, `${lin(a + b, v)}²`], { k: 'linCoef', c: a + b, v }, { hint: 'Laske kertoimet yhteen.' }); }
    if (k === 1) { const x = R(-6, 6); return mc(`Laske ${term(a, c)}, kun ${v} = ${x < 0 ? '−' + -x : x}.`, a * x + c, [a + x + c, a * x - c, -(a * x + c), a * x], num(a * x + c), { hint: `Sijoita ${v} paikalleen ja laske kertolasku ensin.` }); }
    if (k === 2) { const m = R(2, 9); return mc(`Kerro sulut auki: ${m}(${term(a, c)})`, term(m * a, m * c), [term(m * a, c), term(a + m, c + m), term(m * a, m + c), term(a, m * c)], { k: 'linPair', a: m * a, b: m * c, v }, { hint: 'Kerro jokainen termi.' }); }
    if (k === 3) { if (a + b === 0 || c + d === 0) return null; return mc(`Sievennä: (${term(a, c)}) + (${term(b, d)})`, term(a + b, c + d), [term(a + b, c - d), term(a * b, c * d), term(a - b, c + d), term(a + b + 1, c + d)], { k: 'linPair', a: a + b, b: c + d, v }, { hint: 'Yhdistä samanlaiset termit.' }); }
    if (k === 4) { const p = R(2, 9), q = R(2, 15); const [x] = two(); return mc(`${x} ostaa ${v} kpl ${P(['kyniä', 'sämpylöitä', 'tarroja', 'mehuja'])} hintaan ${p} € ja yhden ${P(['vihon', 'kassin', 'lehden'])} hintaan ${q} €. Mikä lauseke kertoo hinnan?`, `${p}${v} + ${q}`, [`${p + q}${v}`, `${p} + ${q}${v}`, `${p}${v} · ${q}`, `${q}${v} + ${p}`], { k: 'text', v: `${p}${v} + ${q}` }, { hint: 'Kappalemäärä kerrotaan kappalehinnalla.' }); }
    if (k === 5) { const m = R(2, 6), e = R(2, 4); return mc(`Sievennä: ${m}${v} · ${R(2, 2) && e}${v}`, `${m * e}${v}²`, [`${m * e}${v}`, `${m + e}${v}²`, `${m + e}${v}`, `${m * e}${v}³`], { k: 'mono', c: m * e, p: 2, v }, { hint: 'Kerroin · kerroin ja ' + v + ' · ' + v + ' = ' + v + '².' }); }
    if (k === 6) { const x = R(1, 6); return truthQ(`${a} · ${x} ${c < 0 ? '− ' + -c : '+ ' + c}`.replace('· ', '· ').replace(/^(−?\d+)/, m => m.startsWith('-') ? m : m).replace(/^-/, '−'), a * x + c, [a * x - c, a + x + c, a * x + c + 1]); }
    if (k === 7) { const m = R(2, 9), e = R(1, 9); return mc(`Mikä on lausekkeen ${m}(${v} + ${e}) arvo, kun ${v} = ${e}?`, m * 2 * e, [m * e + e, m + 2 * e, m * e * e, 2 * m * e + 1], num(m * (e + e)), { hint: 'Laske ensin sulut.' }); }
    if (k === 8) { const x = R(1, 9), p = R(2, 9), q = R(1, 30); return en(`Laske ${p}${v} + ${q}, kun ${v} = ${x}.`, p * x + q, num(p * x + q), { hint: `${p} · ${x} + ${q}.` }); }
    const m = R(2, 9), e = R(2, 9); return mc(`Mikä lauseke on sama kuin ${m}${v} + ${m * e}?`, `${m}(${v} + ${e})`, [`${m}(${v} + ${m * e})`, `${m}${v}(${e})`, `${e}(${v} + ${m})`, `${m * e}(${v} + 1)`], { k: 'factor', m, e, v }, { hint: 'Ota yhteinen tekijä sulkujen eteen.' });
  }

  function yhtalot() {
    const k = R(0, 9), v = P(['x', 'x', 'y', 'n', 'a']);
    const x = R(-9, 15), a = R(2, 9), b = R(-20, 20), c = a * x + b;
    const sb = (n) => n < 0 ? `− ${-n}` : `+ ${n}`, sn = (n) => n < 0 ? `−${-n}` : String(n);
    if (k === 0) return mc(`Ratkaise ${a}${v} ${sb(b)} = ${sn(c)}`, `${v} = ${sn(x)}`, [`${v} = ${sn(x + 1)}`, `${v} = ${sn(-x)}`, `${v} = ${sn((c + b) / a === x ? x + 2 : Math.round((c + b) / a))}`, `${v} = ${sn(c - b)}`], { k: 'sol', a, b, c }, { hint: `Vähennä ${b} ja jaa ${a}:lla.` });
    if (k === 1) { const p = R(2, 6), q = R(1, 5); const X = R(-6, 10); if (p === q) return null; const r = R(-10, 10), s = (p - q) * X + r;
      return mc(`Ratkaise ${p}${v} ${sb(r)} = ${q}${v} ${sb(s)}`, `${v} = ${sn(X)}`, [`${v} = ${sn(X + 1)}`, `${v} = ${sn(-X)}`, `${v} = ${sn(X - 2)}`, `${v} = ${sn(s - r)}`], { k: 'sol2', p, q, r, s }, { hint: `Kerää ${v}:t toiselle puolelle.` }); }
    if (k === 2) { const m = R(2, 9), X = R(1, 12), t = m * X; return mc(`Ratkaise ${v}/${m} = ${X}`, `${v} = ${t}`, [`${v} = ${X + m}`, `${v} = ${frac(X, m)}`, `${v} = ${t + 1}`, `${v} = ${X}`], { k: 'solDiv', m, X }, { hint: `Kerro molemmat puolet ${m}:lla.` }); }
    if (k === 3) { const [n1] = two(), it = item(), per = R(2, 9), X = R(2, 15), extra = R(1, 20);
      return mc(`${ade(n1)} on ${extra} ${it[0]} ja hän saa vielä ${X} pussia, joissa kussakin on ${per}. Nyt ${ade(n1)} on ${extra + per * X} ${it[0]}. Mikä yhtälö kuvaa tilannetta (${v} = pussien määrä)?`, `${extra} + ${per}${v} = ${extra + per * X}`, [`${per} + ${extra}${v} = ${extra + per * X}`, `${extra}${v} + ${per} = ${extra + per * X}`, `${extra} − ${per}${v} = ${extra + per * X}`], { k: 'text', v: `${extra} + ${per}${v} = ${extra + per * X}` }, { hint: 'Alussa oleva määrä + pussit · kappaleet.' }); }
    if (k === 4) { const m = R(2, 6); const X = R(-5, 10), r = R(-9, 9); return mc(`Ratkaise ${m}(${v} ${sb(r)}) = ${sn(m * (X + r))}`, `${v} = ${sn(X)}`, [`${v} = ${sn(X + r)}`, `${v} = ${sn(m * (X + r) - r)}`, `${v} = ${sn(X - 1)}`, `${v} = ${sn(-X)}`], { k: 'sol3', m, r, c: m * (X + r) }, { hint: `Jaa ensin ${m}:lla.` }); }
    if (k === 5) { const L = [-3, -2, -1, 0, 1, 2, 3, 4, 5, 6].filter(t => t !== x); const opts = shuffle(L).slice(0, 3);
      return mc(`Mikä luku on yhtälön ${a}${v} ${sb(b)} = ${sn(c)} ratkaisu?`, x, opts, { k: 'num', v: (c - b) / a }, { hint: 'Kokeile sijoittamalla.' }); }
    if (k === 6) { const X = R(1, 20), b2 = R(1, 30); return en(`${v} + ${b2} = ${X + b2}. Mikä on ${v}?`, X, num(X + b2 - b2), { hint: `Vähennä ${b2}.` }); }
    if (k === 7) { const X = R(2, 12), m = R(2, 9); return en(`${m}${v} = ${m * X}. Mikä on ${v}?`, X, num(m * X / m), { hint: `Jaa ${m}:lla.` }); }
    if (k === 8) { const [n1, n2] = two(), X = R(3, 20), d = R(1, 10); return mc(`${n1} on ${d} vuotta vanhempi kuin ${n2}. Yhteensä he ovat ${2 * X + d} vuotta. Kuinka vanha ${n2} on?`, X, [X + d, 2 * X + d - d / 2 === X ? X + 1 : Math.round((2 * X + d) / 2), X - 1, 2 * X], num((2 * X + d - d) / 2), { unit: 'v', hint: `${v} + (${v} + ${d}) = ${2 * X + d}.` }); }
    const X = R(1, 9), p = R(2, 5); return mc(`Ratkaise ${v}² = ${X * X}, kun ${v} > 0.`, `${v} = ${X}`, [`${v} = ${X * X / 2}`, `${v} = ${-X}`, `${v} = ${X + 1}`, `${v} = ${X * 2}`].map(s => s.replace('-', '−')), { k: 'sqrSol', X }, { hint: 'Positiivinen neliöjuuri.' });
  }

  function yhtaloparit() {
    const k = R(0, 9);
    const x = R(-6, 12), y = R(-6, 12);
    const sb = (n) => n < 0 ? `− ${-n}` : `+ ${n}`, sn = (n) => n < 0 ? `−${-n}` : String(n);
    const ans = (X, Y) => `x = ${sn(X)}, y = ${sn(Y)}`;
    const wr = (X, Y) => [ans(Y, X), ans(X + 1, Y - 1), ans(-X, Y), ans(X, -Y), ans(X + 2, Y)].filter(s => s !== ans(X, Y));
    if (k === 0 || k === 1) { const s = x + y, d = x - y; return mc(`Ratkaise yhtälöpari: x + y = ${sn(s)} ja x − y = ${sn(d)}`, ans(x, y), wr(x, y), { k: 'pair', eqs: [[1, 1, s], [1, -1, d]], x, y }, { hint: 'Laske yhtälöt yhteen: 2x = ' + (s + d) + '.' }); }
    if (k === 2 || k === 3) { const a = R(1, 5), b = R(1, 5), c = R(1, 5), d = R(-5, 5) || 1; if (a * d - b * c === 0) return null; const e = a * x + b * y, f = c * x + d * y;
      return mc(`Ratkaise: ${lin(a, 'x')} ${b < 0 ? '−' : '+'} ${lin(Math.abs(b), 'y')} = ${sn(e)} ja ${lin(c, 'x')} ${d < 0 ? '−' : '+'} ${lin(Math.abs(d), 'y')} = ${sn(f)}`, ans(x, y), wr(x, y), { k: 'pair', eqs: [[a, b, e], [c, d, f]], x, y }, { hint: 'Eliminoi toinen muuttuja.' }); }
    if (k === 4) { const m = R(-3, 4) || 2, c = R(-8, 8); if (m === -1) return null; const Y = m * x + c; return mc(`Ratkaise: y = ${lin(m, 'x')} ${sb(c)} ja x + y = ${sn(x + Y)}`, ans(x, Y), wr(x, Y), { k: 'pair', eqs: [[-m, 1, c], [1, 1, x + Y]], x, y: Y }, { hint: 'Sijoita y toiseen yhtälöön.' }); }
    if (k === 5) { const p1 = R(1, 9), p2 = R(1, 9), X = R(1, 9), Y = R(1, 9); if (p1 === p2) return null; const it1 = P([['sämpylöitä', 'sämpylää'], ['mehuja', 'mehua'], ['banaaneja', 'banaania'], ['pullia', 'pullaa']]), it2 = P(['jäätelöitä', 'kirjoja', 'palloja', 'vihkoja']);
      const n = X + Y, tot = p1 * X + p2 * Y, [nm] = two();
      return mc(`${nm} ostaa yhteensä ${n} tuotetta: ${it1[0]} hintaan ${p1} € ja ${it2} hintaan ${p2} €. Hän maksaa ${tot} €. Montako ${it1[1]} hän ostaa?`, X, [Y, X + 1, n - X + 1, Math.round(tot / p1)], { k: 'pairX', p1, p2, n, tot }, { hint: 'Merkitse x + y = ' + n + ' ja ' + p1 + 'x + ' + p2 + 'y = ' + tot + '.' }); }
    if (k === 6) { const s = x + y, d = x - y; return mc(`Mikä lukupari toteuttaa yhtälöt x + y = ${sn(s)} ja x − y = ${sn(d)}?`, `(${sn(x)}, ${sn(y)})`, [`(${sn(y)}, ${sn(x)})`, `(${sn(x + 1)}, ${sn(y + 1)})`, `(${sn(s)}, ${sn(d)})`, `(${sn(-x)}, ${sn(-y)})`].filter(z => z !== `(${sn(x)}, ${sn(y)})`), { k: 'pairT', eqs: [[1, 1, s], [1, -1, d]], x, y }, { hint: 'Tarkista sijoittamalla molempiin.' }); }
    if (k === 7) { const [n1, n2] = two(), X = R(5, 40), Y = R(1, X - 1);
      return mc(`${ade(n1)} ja ${ade(n2)} on yhteensä ${X + Y} €. ${ade(n1)} on ${X - Y} € enemmän. Paljonko rahaa ${ade(n1)} on?`, X, [Y, X + Y, X - Y, X + 1], { k: 'pairX2', s: X + Y, d: X - Y }, { unit: '€', hint: 'x + y = summa, x − y = erotus.' }); }
    if (k === 8) { const s = x + y, d = x - y; return mc(`x + y = ${sn(s)} ja x − y = ${sn(d)}. Mikä on x?`, x, [y, s, d, x + 1], num((s + d) / 2), { hint: 'Laske yhtälöt yhteen ja jaa kahdella.' }); }
    const a = R(2, 5), s = a * x + y, d2 = x + y; return mc(`Ratkaise: ${a}x + y = ${sn(s)} ja x + y = ${sn(d2)}`, ans(x, y), wr(x, y), { k: 'pair', eqs: [[a, 1, s], [1, 1, d2]], x, y }, { hint: 'Vähennä jälkimmäinen yhtälö ensimmäisestä.' });
  }

  function funktiot() {
    const k = R(0, 9);
    const a = R(-6, 6) || 2, b = R(-12, 12), x = R(-6, 8), f = P(['f', 'g', 'h']);
    const sb = (n) => n < 0 ? `− ${-n}` : `+ ${n}`, sn = (n) => n < 0 ? `−${-n}` : String(n);
    const F = `${f}(x) = ${lin(a, 'x')} ${sb(b)}`;
    if (k === 0) return mc(`${F}. Laske ${f}(${sn(x)}).`, a * x + b, [a + x + b, a * x - b, -(a * x + b), a * (x + b)], num(a * x + b), { hint: 'Sijoita x.' });
    if (k === 1) { const y = a * x + b; return mc(`${F}. Millä x:n arvolla ${f}(x) = ${sn(y)}?`, x, [y, x + 1, -x || 1, y - b], num((y - b) / a), { hint: 'Ratkaise yhtälö.' }); }
    if (k === 2) return mc(`Mikä on suoran y = ${lin(a, 'x')} ${sb(b)} kulmakerroin?`, a, [b, -a, a + b, 1 / a === a ? a + 1 : -b], num(a), { hint: 'y = kx + b: kulmakerroin on k.' });
    if (k === 3) return mc(`Missä pisteessä suora y = ${lin(a, 'x')} ${sb(b)} leikkaa y-akselin?`, `(0, ${sn(b)})`, [`(${sn(b)}, 0)`, `(0, ${sn(a)})`, `(0, ${sn(-b)})`, `(${sn(a)}, ${sn(b)})`], { k: 'pt', x: 0, y: b }, { hint: 'y-akselilla x = 0.' });
    if (k === 4) { const x1 = R(-5, 5), x2 = x1 + R(1, 6), y1 = R(-8, 8), m = R(-4, 4) || 1, y2 = y1 + m * (x2 - x1);
      return mc(`Suora kulkee pisteiden (${sn(x1)}, ${sn(y1)}) ja (${sn(x2)}, ${sn(y2)}) kautta. Mikä on kulmakerroin?`, m, [-m, m + 1, (x2 - x1) / (y2 - y1 || 1) === m ? m + 2 : (x2 - x1) / (y2 - y1 || 1), y2 - y1], num((y2 - y1) / (x2 - x1)), { hint: 'k = Δy / Δx.' }); }
    if (k === 5) { const c = R(2, 9), s = R(5, 40), [n1] = two(), h = R(1, 9);
      return mc(`${n1} säästää ${c} € viikossa. Alussa hänellä on ${s} €. Paljonko hänellä on ${h} viikon jälkeen?`, s + c * h, [c * h, s + c + h, s * h, s + c * (h - 1)], num(s + c * h), { unit: '€', hint: 'f(x) = ' + c + 'x + ' + s + '.' }); }
    if (k === 6) { const xs = [R(-3, 0), R(1, 3), R(4, 6)]; const ys = xs.map(t => a * t + b); const q = R(7, 9);
      return mc(`Taulukko: x = ${xs.join(', ')} → y = ${ys.map(sn).join(', ')}. Mikä on y, kun x = ${q}?`, a * q + b, [a * q, a * q - b, ys[2] + a, a + q + b], num(a * q + b), { hint: 'Etsi sääntö y = kx + b.' }); }
    if (k === 7) { const p = R(-4, 4), q = R(-6, 6); return mc(`${f}(x) = x² ${p ? sb(p) + 'x' : ''} ${sb(q)}. Laske ${f}(${sn(x)}).`.replace(/\s+/g, ' '), x * x + p * x + q, [-x * x + p * x + q, 2 * x + p * x + q, x * x - p * x + q, x * x + p * x - q], num(x * x + p * x + q), { hint: 'Muista: (−a)² on positiivinen.' }); }
    if (k === 8) { if (a === 0) return null; const z = -b / a; if (!Number.isInteger(z)) return null; return mc(`Missä kohdassa funktion ${F} nollakohta on?`, z, [b, -z, a, z + 1], num(-b / a), { hint: 'Ratkaise ' + lin(a, 'x') + ' ' + sb(b) + ' = 0.' }); }
    const m = R(-4, 4) || 3, c = R(-6, 6), Y = m * x + c; const cand = [[x, Y + 1], [Y, x], [x + 1, Y - 1], [x - 1, Y + 2], [-x, Y], [x, -Y]].filter(([px, py]) => py !== m * px + c).map(([px, py]) => `(${sn(px)}, ${sn(py)})`);
    return mc(`Mikä piste on suoralla y = ${lin(m, 'x')} ${sb(c)}?`, `(${sn(x)}, ${sn(Y)})`, cand, { k: 'onLine', m, c }, { hint: 'Sijoita x ja tarkista y.' });
  }

  function polynomit() {
    const k = R(0, 9), v = P(['x', 'x', 'a', 'y']);
    const a = R(-6, 6) || 1, b = R(-9, 9), c = R(-6, 6) || 2, d = R(-9, 9);
    const sb = (n) => n < 0 ? `− ${-n}` : `+ ${n}`, sn = (n) => n < 0 ? `−${-n}` : String(n);
    const poly2 = (p, q, r) => [p ? `${lin(p, v)}²`.replace(`${v}²`, `${v}²`) : '', q ? (p ? (q < 0 ? ' − ' : ' + ') + lin(Math.abs(q), v) : lin(q, v)) : '', r ? ((p || q) ? (r < 0 ? ' − ' : ' + ') + Math.abs(r) : sn(r)) : ''].join('') || '0';
    if (k === 0) return mc(`Kerro auki: (${v} ${sb(b)})(${v} ${sb(d)})`, poly2(1, b + d, b * d), [poly2(1, b * d, b + d), poly2(1, 0, b * d), poly2(1, b + d, b + d), poly2(2, b + d, b * d)], { k: 'poly', p: [1, b + d, b * d], v }, { hint: 'Jokainen termi kerrotaan jokaisella.' });
    if (k === 1) return mc(`(${v} ${sb(b)})² = ?`, poly2(1, 2 * b, b * b), [poly2(1, 0, b * b), poly2(1, b, b * b), poly2(1, 2 * b, 2 * b), poly2(1, b * b, 2 * b)], { k: 'poly', p: [1, 2 * b, b * b], v }, { hint: '(a + b)² = a² + 2ab + b².' });
    if (k === 2) return mc(`Sievennä: (${poly2(a, b, c)}) + (${poly2(c, d, a)})`, poly2(a + c, b + d, c + a), [poly2(a * c, b + d, c + a), poly2(a + c, b - d, c + a), poly2(a + c, b + d, c - a), poly2(a + c + 1, b + d, c + a)], { k: 'poly', p: [a + c, b + d, c + a], v }, { hint: 'Yhdistä samanasteiset termit.' });
    if (k === 3) { const x = R(-4, 4); return mc(`Laske ${poly2(a, b, c)}, kun ${v} = ${sn(x)}.`, a * x * x + b * x + c, [-a * x * x + b * x + c, a * 2 * x + b * x + c, a * x * x - b * x + c, a * x * x + b * x - c], num(a * x * x + b * x + c), { hint: 'Potenssi ensin, sitten kertolasku.' }); }
    if (k === 4) { const m = R(2, 6); return mc(`${m}${v}(${v} ${sb(b)}) = ?`, poly2(m, m * b, 0), [poly2(m, b, 0), poly2(1, m * b, 0), poly2(m, m * b, m), poly2(0, m + m * b, 0)], { k: 'poly', p: [m, m * b, 0], v }, { hint: 'Kerro molemmat termit.' }); }
    if (k === 5) { const p = R(1, 9); return mc(`${v}² − ${p * p} = ?`, `(${v} − ${p})(${v} + ${p})`, [`(${v} − ${p})²`, `(${v} + ${p})²`, `(${v} − ${p * p})(${v} + 1)`, `${v}(${v} − ${p * p})`], { k: 'diffSq', p, v }, { hint: 'a² − b² = (a − b)(a + b).' }); }
    if (k === 6) { const e1 = R(2, 5), e2 = R(1, 4); return mc(`Mikä on polynomin ${a}${v}${sup(e1)} ${sb(b)}${v}${sup(e2)} ${sb(c)} asteluku?`, Math.max(e1, e2), [e1 + e2, Math.min(e1, e2), Math.max(e1, e2) + 1, a], num(Math.max(e1, e2)), { hint: 'Suurin eksponentti.' }); }
    if (k === 7) { const r1 = R(-6, 6), r2 = R(-6, 6); if (r1 === r2) return null; const B = -(r1 + r2), C = r1 * r2;
      return mc(`Mitkä ovat yhtälön ${poly2(1, B, C)} = 0 ratkaisut?`, `${v} = ${sn(Math.min(r1, r2))} tai ${v} = ${sn(Math.max(r1, r2))}`, [`${v} = ${sn(-Math.max(r1, r2))} tai ${v} = ${sn(-Math.min(r1, r2))}`, `${v} = ${sn(B)} tai ${v} = ${sn(C)}`, `${v} = ${sn(Math.min(r1, r2) + 1)} tai ${v} = ${sn(Math.max(r1, r2) + 1)}`].filter(s => s !== `${v} = ${sn(Math.min(r1, r2))} tai ${v} = ${sn(Math.max(r1, r2))}`),
        { k: 'roots', B, C }, { hint: 'Etsi luvut, joiden summa on ' + sn(-B) + ' ja tulo ' + sn(C) + '.' }); }
    if (k === 8) { const x = R(1, 5), p = R(1, 5), q = R(0, 9); return en(`Laske ${v}² + ${p}${v} + ${q}, kun ${v} = ${x}.`, x * x + p * x + q, num(x * x + p * x + q), { hint: `${x}² + ${p}·${x} + ${q}.` }); }
    return mc(`Sievennä: (${poly2(a, b, c)}) − (${poly2(c, d, a)})`, poly2(a - c, b - d, c - a), [poly2(a + c, b + d, c + a), poly2(a - c, b + d, c - a), poly2(a - c, b - d, c + a), poly2(a - c, d - b, c - a)], { k: 'poly', p: [a - c, b - d, c - a], v }, { hint: 'Miinus sulkujen edessä vaihtaa kaikkien merkit.' });
  }

  function pintaalat() {
    const k = R(0, 9), u = P(['cm', 'm', 'mm', 'dm']);
    const a = R(2, 20), b = R(2, 20), h = R(2, 15);
    if (k === 0) { const A = a * h; if (A % 2) return null; return mc(`Kolmion kanta on ${a} ${u} ja korkeus ${h} ${u}. Mikä on pinta-ala?`, A / 2, [A, a + h, A / 2 + a, (a + h) / 2], num(a * h / 2), { unit: u + '²', hint: 'A = kanta · korkeus / 2.' }); }
    if (k === 1) return mc(`Suunnikkaan kanta on ${a} ${u} ja korkeus ${h} ${u}. Mikä on pinta-ala?`, a * h, [a * h / 2, 2 * (a + h), a + h, a * (h + 1)], num(a * h), { unit: u + '²', hint: 'A = kanta · korkeus.' });
    if (k === 2) { const A = (a + b) * h; if (A % 2) return null; return mc(`Puolisuunnikkaan yhdensuuntaiset sivut ovat ${a} ${u} ja ${b} ${u}, korkeus ${h} ${u}. Pinta-ala?`, A / 2, [A, a * b * h / 2, (a + b) / 2, a * h / 2 + b], num((a + b) * h / 2), { unit: u + '²', hint: 'A = (a + b) · h / 2.' }); }
    if (k === 3) { const r = R(1, 12); return mc(`Ympyrän säde on ${r} ${u}. Mikä on pinta-ala (π ≈ 3,14)?`, Math.round(3.14 * r * r * 100) / 100, [Math.round(3.14 * 2 * r * 100) / 100, Math.round(3.14 * r * 100) / 100, r * r, Math.round(3.14 * (2 * r) ** 2 * 100) / 100], { k: 'expr', e: `3,14 · ${r} · ${r}` }, { unit: u + '²', hint: 'A = πr².' }); }
    if (k === 4) { const r = R(1, 15); return mc(`Ympyrän säde on ${r} ${u}. Mikä on piiri (π ≈ 3,14)?`, Math.round(6.28 * r * 100) / 100, [Math.round(3.14 * r * r * 100) / 100, Math.round(3.14 * r * 100) / 100, 2 * r, Math.round(6.28 * r * 100) / 100 + 1], { k: 'expr', e: `2 · 3,14 · ${r}` }, { unit: u, hint: 'p = 2πr.' }); }
    if (k === 5) { const c = R(2, 12); return mc(`Kuution särmä on ${c} ${u}. Mikä on tilavuus?`, c ** 3, [c * c, 6 * c * c, 12 * c, c * 3], num(c ** 3), { unit: u + '³', hint: 'V = s³.' }); }
    if (k === 6) { const c = R(2, 10); return mc(`Kuution särmä on ${c} ${u}. Mikä on kokonaispinta-ala?`, 6 * c * c, [c ** 3, 4 * c * c, c * c, 6 * c], num(6 * c * c), { unit: u + '²', hint: '6 tahkoa, kukin s².' }); }
    if (k === 7) { const c = R(2, 9); return mc(`Laatikon mitat ovat ${a} ${u}, ${b} ${u} ja ${c} ${u}. Mikä on tilavuus?`, a * b * c, [a + b + c, 2 * (a * b + b * c + a * c), a * b, a * b * c + a], num(a * b * c), { unit: u + '³', hint: 'V = pituus · leveys · korkeus.' }); }
    if (k === 8) { const A = a * b, cut = R(1, a - 1 || 1) * R(1, b - 1 || 1); if (cut >= A) return null;
      return mc(`${a} ${u} × ${b} ${u} kokoisesta levystä leikataan pois ${cut} ${u}²:n pala. Paljonko pinta-alaa jää?`, A - cut, [A + cut, 2 * (a + b) - cut, A, A - cut + 1], num(a * b - cut), { unit: u + '²', hint: 'Koko ala − poistettu ala.' }); }
    const A2 = a * b; return en(`Suorakulmion sivut ovat ${a} ${u} ja ${b} ${u}. Mikä on pinta-ala?`, A2, num(a * b), { unit: u + '²', hint: 'A = a · b.' });
  }

  const TRI = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [6, 8, 10]];
  function pythagoras() {
    const k = R(0, 9), [p, q, r] = P(TRI), m = R(1, P([3, 5, 8])), a = p * m, b = q * m, c = r * m, u = P(['cm', 'm', 'dm']);
    const [x, y] = Math.random() < 0.5 ? [a, b] : [b, a];
    if (k === 0 || k === 1) return mc(`Suorakulmaisen kolmion kateetit ovat ${x} ${u} ja ${y} ${u}. Kuinka pitkä on hypotenuusa?`, c, [x + y, x * x + y * y, Math.abs(x - y), c + 1], num(Math.sqrt(x * x + y * y)), { unit: u, hint: 'c² = a² + b².' });
    if (k === 2 || k === 3) return mc(`Suorakulmaisen kolmion hypotenuusa on ${c} ${u} ja toinen kateetti ${x} ${u}. Kuinka pitkä on toinen kateetti?`, y, [c - x, c + x, Math.round(Math.sqrt(c * c + x * x) * 10) / 10, y + 1], num(Math.sqrt(c * c - x * x)), { unit: u, hint: 'b² = c² − a².' });
    if (k === 4) { const what = P([['Tikkaat', 'nojaavat seinään', 'Tikkaiden alapää on', 'seinästä ja yläpää', 'korkeudella. Kuinka pitkät tikkaat ovat?'], ['Leija', 'lentää', 'Leija on', 'vaakasuoraan lennättäjästä ja', 'korkeudella. Kuinka pitkä on naru?']]);
      return mc(`${what[2]} ${x} ${u} ${what[3]} ${y} ${u} ${what[4]}`, c, [x + y, Math.abs(y - x), x * y, c + 2], num(Math.hypot(x, y)), { unit: u, hint: 'Muodostuu suorakulmainen kolmio.' }); }
    if (k === 5) return mc(`Suorakulmion sivut ovat ${x} ${u} ja ${y} ${u}. Kuinka pitkä on lävistäjä?`, c, [x + y, 2 * (x + y), x * y, c - 1], num(Math.hypot(x, y)), { unit: u, hint: 'Lävistäjä on hypotenuusa.' });
    if (k === 6) { const [n1] = two(); return mc(`${n1} kävelee ${x} m itään ja sitten ${y} m pohjoiseen. Kuinka kaukana hän on lähtöpisteestä linnuntietä?`, c, [x + y, Math.abs(x - y), c + x, c - 1], num(Math.hypot(x, y)), { unit: 'm', hint: 'Suunnat ovat kohtisuorassa.' }); }
    if (k === 7) { const ok = Math.random() < 0.5, s3 = ok ? c : c + R(1, 3); const ans = ok ? 'kyllä' : 'ei';
      return mc(`Onko kolmio, jonka sivut ovat ${x}, ${y} ja ${s3}, suorakulmainen?`, ans, [ok ? 'ei' : 'kyllä', 'vain jos sivut ovat kokonaislukuja', 'ei voi tietää'], { k: 'isRight', a: x, b: y, c: s3 }, { hint: 'Tarkista, onko a² + b² = c².' }); }
    if (k === 8) return en(`Kateetit ${x} ja ${y}. Hypotenuusa = ?`, c, num(Math.hypot(x, y)), { hint: '√(a² + b²).' });
    return mc(`${x > 60 || y > 60 ? 'Jalkapallokentän nurkasta nurkkaan: kenttä on' : 'Television kuvaruutu on'} ${x} × ${y} ${x > 60 || y > 60 ? 'metriä' : 'tuumaa'}. Kuinka pitkä on lävistäjä ${x > 60 || y > 60 ? 'metreinä' : 'tuumina'}?`, c, [x + y, c + 3, Math.max(x, y), x * y / 10], num(Math.hypot(x, y)), { hint: 'Lävistäjä² = leveys² + korkeus².' });
  }

  const TV = { 30: { sin: '1/2', cos: '√3/2', tan: '1/√3' }, 45: { sin: '√2/2', cos: '√2/2', tan: '1' }, 60: { sin: '√3/2', cos: '1/2', tan: '√3' }, 0: { sin: '0', cos: '1', tan: '0' }, 90: { sin: '1', cos: '0', tan: 'ei määritelty' } };
  function trigonometria() {
    const k = R(0, 9), [p, q, r] = P(TRI.slice(0, 6)), m = R(1, 6), [o, A] = Math.random() < 0.5 ? [p, q] : [q, p];
    const sides = { o: o * m, a: A * m, h: r * m }; const al = P(['α', 'β', 'θ']);
    const fn = P(['sin', 'cos', 'tan']);
    const val = { sin: [o, r], cos: [A, r], tan: [o, A] }[fn];
    if (k <= 2) { const wrongF = ['sin', 'cos', 'tan'].filter(f => f !== fn).map(f => ({ sin: [o, r], cos: [A, r], tan: [o, A] })[f]);
      return mc(`Suorakulmaisessa kolmiossa kulman ${al} vastainen kateetti on ${sides.o}, viereinen kateetti ${sides.a} ja hypotenuusa ${sides.h}. Mikä on ${fn} ${al}?`, frac(val[0], val[1]),
        [...wrongF.map(([n, d]) => frac(n, d)), frac(val[1], val[0])], { k: 'frac', n: val[0], d: val[1] }, { hint: 'sin = vastainen/hyp, cos = viereinen/hyp, tan = vastainen/viereinen.' }); }
    if (k === 3 || k === 4) { const ang = P([0, 30, 45, 60, 90]), f = P(['sin', 'cos', 'tan']); if (ang === 90 && f === 'tan') return null; const ans = TV[ang][f];
      const pool = ['0', '1', '1/2', '√2/2', '√3/2', '√3', '1/√3', '2'].filter(s => s !== ans && !(ans === '√2/2' && s === '1/√2'));
      return mc(`${f} ${ang}° = ?`, ans, shuffle(pool), { k: 'trigExact', f, ang }, { hint: 'Muista 30°–60°–90° ja 45°–45°–90° -kolmiot.' }); }
    if (k === 5) { const h = sides.h, ratio = frac(o, r); return mc(`Kolmion hypotenuusa on ${h} ja sin ${al} = ${ratio}. Kuinka pitkä on kulman ${al} vastainen kateetti?`, sides.o, [sides.a, h, sides.o + 1, Math.round(h / (o / r))], num(h * o / r), { hint: 'Vastainen = hyp · sin.' }); }
    if (k === 6) { const ratio = frac(A, r); return mc(`Kolmion hypotenuusa on ${sides.h} ja cos ${al} = ${ratio}. Kuinka pitkä on kulman ${al} viereinen kateetti?`, sides.a, [sides.o, sides.h, sides.a + 1, sides.h - sides.a], num(sides.h * A / r), { hint: 'Viereinen = hyp · cos.' }); }
    if (k === 7) { const ratio = frac(o, A); return mc(`Kulman ${al} viereinen kateetti on ${sides.a} ja tan ${al} = ${ratio}. Kuinka pitkä on vastainen kateetti?`, sides.o, [sides.h, sides.a, sides.o + 1, sides.a - sides.o === sides.o ? sides.o + 2 : Math.abs(sides.a - sides.o)], num(sides.a * o / A), { hint: 'Vastainen = viereinen · tan.' }); }
    if (k === 8) { const ang = R(10, 80); return mc(`Suorakulmaisen kolmion yksi terävä kulma on ${ang}°. Kuinka suuri on toinen terävä kulma?`, `${90 - ang}°`, [`${180 - ang}°`, `${ang}°`, `${90 + ang}°`, `${100 - ang}°`], { k: 'num', v: 90 - ang }, { hint: 'Kolmion kulmien summa on 180°, ja yksi kulma on 90°.' }); }
    const ang = P([30, 45, 60]), H2 = 2 * R(1, 20); const opp = ang === 30 ? H2 / 2 : null; if (!opp) { const s = R(2, 30); return mc(`Tasakylkisen suorakulmaisen kolmion kateetit ovat ${s}. Kuinka suuret ovat terävät kulmat?`, '45°', ['30°', '60°', '90°'], { k: 'text', v: '45°' }, { hint: 'Kulmat ovat yhtä suuret ja summa on 90°.' }); }
    return mc(`Hypotenuusa on ${H2} ja kulma 30°. Kuinka pitkä on kulman vastainen kateetti?`, opp, [H2, H2 * 2, opp + 1, Math.round(H2 * 0.866 * 10) / 10], num(H2 * 0.5), { hint: 'sin 30° = 1/2.' });
  }

  function joukot() {
    const k = R(0, 9);
    const mk = (n, max) => { const s = new Set(); while (s.size < n) s.add(R(1, max)); return [...s].sort((x, y) => x - y); };
    const fmt = (a) => a.length ? '{' + a.join(', ') + '}' : '∅';
    const A = mk(R(3, 6), 15), B = mk(R(3, 6), 15);
    const U = (x, y) => [...new Set([...x, ...y])].sort((p, q) => p - q), I = (x, y) => x.filter(v => y.includes(v)), D = (x, y) => x.filter(v => !y.includes(v));
    if (k === 0) { const ans = fmt(I(A, B)); return mc(`A = ${fmt(A)} ja B = ${fmt(B)}. A ∩ B = ?`, ans, [fmt(U(A, B)), fmt(D(A, B)), fmt(D(B, A)), fmt(A)].filter(s => s !== ans), { k: 'set', op: 'I', A, B }, { meta2: 1, hint: 'Leikkaus: molemmissa olevat.' }); }
    if (k === 1) { const ans = fmt(U(A, B)); return mc(`A = ${fmt(A)} ja B = ${fmt(B)}. A ∪ B = ?`, ans, [fmt(I(A, B)), fmt(D(A, B)), fmt(A), fmt(B)].filter(s => s !== ans), { k: 'set', op: 'U', A, B }, { hint: 'Yhdiste: kaikki alkiot kerran.' }); }
    if (k === 2) { const ans = fmt(D(B, A)); return mc(`A = ${fmt(A)} ja B = ${fmt(B)}. B \\ A = ?`, ans, [fmt(D(A, B)), fmt(I(A, B)), fmt(U(A, B)), fmt(B)].filter(s => s !== ans), { k: 'set', op: 'D', A: B, B: A }, { hint: 'Erotus: B:n alkiot, jotka eivät ole A:ssa.' }); }
    if (k === 3) { const n1 = R(10, 30), n2 = R(5, 25), both = R(1, Math.min(n1, n2) - 1), [nm] = two();
      const s1 = P(['pelaa jalkapalloa', 'ui', 'soittaa kitaraa', 'pitää koirista', 'pelaa shakkia']); let s2 = P(['harrastaa tanssia', 'lukee sarjakuvia', 'pitää kissoista', 'luistelee', 'laulaa kuorossa']);
      return mc(`${gen(nm)} koulussa ${n1} oppilasta ${s1} ja ${n2} ${s2}. Molempia tekee ${both}. Montako oppilasta tekee ainakin toista?`, n1 + n2 - both, [n1 + n2, n1 + n2 + both, Math.abs(n1 - n2), n1 + n2 - 2 * both], num(n1 + n2 - both), { hint: '|A ∪ B| = |A| + |B| − |A ∩ B|.' }); }
    if (k === 4) { const x = R(1, 16), ins = A.includes(x); return mc(`A = ${fmt(A)}. Mikä väite on totta?`, ins ? `${x} ∈ A` : `${x} ∉ A`, [ins ? `${x} ∉ A` : `${x} ∈ A`, `{${x}} = A`, `A ⊆ {${x}}`], { k: 'member', A, x, ins }, { hint: '∈ = kuuluu joukkoon.' }); }
    if (k === 5) { const n = R(2, 4); return mc(`Montako osajoukkoa on joukolla, jossa on ${n} alkiota?`, 2 ** n, [n * 2, n * n, 2 ** n - 1, n + 1], num(2 ** n), { hint: 'Jokainen alkio joko on tai ei ole mukana: 2ⁿ.' }); }
    if (k === 6) { const lim = R(8, 20), m = P([2, 3, 4, 5]); const S = []; for (let t = m; t <= lim; t += m) S.push(t);
      return mc(`Luettele joukko {x | x on luvun ${m} monikerta ja 0 < x ≤ ${lim}}.`, fmt(S), [fmt(S.slice(1)), fmt([...S, S[S.length - 1] + m]), fmt(S.map(v => v - 1)), fmt(S.map(v => v + 1))], { k: 'setList', m, lim }, { hint: `${m}, ${2 * m}, ${3 * m}, …` }); }
    if (k === 7) { const a = A.length, b = B.length, i = I(A, B).length; return mc(`|A| = ${a}, |B| = ${b} ja |A ∩ B| = ${i}. Mikä on |A ∪ B|?`, a + b - i, [a + b, a + b + i, Math.abs(a - b), a * b], num(a + b - i), { hint: '|A ∪ B| = |A| + |B| − |A ∩ B|.' }); }
    if (k === 8) { const sub = A.slice(0, R(1, A.length)), other = [...sub, 99]; const t = Math.random() < 0.5;
      return mc(`A = ${fmt(A)}. Mikä on A:n osajoukko?`, fmt(sub), [fmt(other), fmt([0]), fmt(A.map(v => v + 20).slice(0, 2))], { k: 'subset', A }, { hint: 'Osajoukon kaikki alkiot ovat myös A:ssa.' }); }
    const ans = I(A, B).length; return en(`A = ${fmt(A)} ja B = ${fmt(B)}. Montako alkiota on joukossa A ∩ B?`, ans, num(ans), { hint: 'Laske yhteiset alkiot.' });
  }

  // ---------- tarkistus (riippumaton laskenta) ----------
  function fracOf(s) { const t = String(s).replace(/−/g, '-').trim(); const m = t.match(/^(-?\d+)\/(\d+)$/); if (m) return [+m[1], +m[2]]; if (/^-?\d+$/.test(t)) return [+t, 1]; return null; }
  function check(q) {
    const c = q && q.meta && q.meta.check; if (!c) return null;
    const a = q.answer;
    const ev = (s) => evalExpr(s);
    switch (c.k) {
      case 'num': return near(numOf(a), c.v);
      case 'expr': return near(numOf(a), ev(c.e));
      case 'pick': return near(ev(a), c.target) && q.options.filter(o => o !== a).every(o => !near(ev(o), c.target));
      case 'repPow': { const m = String(a).match(/^(\d+)([²³⁴⁵])$/); return !!m && +m[1] === c.a && '²³⁴⁵'.indexOf(m[2]) + 2 === c.e && q.options.filter(o => o !== a).every(o => { const w = String(o).match(/^(\d+)([²³⁴⁵])$/); return !w || !(+w[1] === c.a && '²³⁴⁵'.indexOf(w[2]) + 2 === c.e); }); }
      case 'readPow': { const names = ['', 'yksi', 'kaksi', 'kolme', 'neljä', 'viisi', 'kuusi', 'seitsemän', 'kahdeksan', 'yhdeksän', 'kymmenen', 'yksitoista', 'kaksitoista'], ords = ['', '', 'toiseen', 'kolmanteen', 'neljänteen', 'viidenteen'];
        return a === `${names[c.b]} ${ords[c.e]}` && q.options.filter(o => o !== a).every(o => o !== a); }
      case 'cubePow': { const m = String(a).match(/^(\d+)³ = (\d+)$/); return !!m && +m[1] === c.a && +m[2] === c.a ** 3 && q.options.filter(o => o !== a).every(o => { const w = String(o).match(/= (\d+)$/); return !w || +w[1] !== c.a ** 3; }); }
      case 'isObtuse': return a === 'kyllä';
      case 'clockEnd': { const em = c.start + c.dur; const f = (h, m) => `klo ${h}.${String(m).padStart(2, '0')}`; const w = f(Math.floor(em / 60) % 24, em % 60); return a === w && q.options.filter(o => o !== a).every(o => o !== w); }
      case 'roundDir': { const r = c.up ? Math.ceil(c.a / c.t) * c.t : Math.floor(c.a / c.t) * c.t; return near(numOf(a), r) && q.options.filter(o => o !== a).every(o => !near(numOf(o), r)); }
      case 'divremAns': return a === `${c.q} jää ${c.r}` && q.options.filter(o => o !== a).every(o => o !== a);
      case 'divBy': return a === (c.m % c.d === 0 ? 'kyllä' : 'ei');
      case 'divEq': return a === `${c.b * c.e} : ${c.b} = ${c.e}` && q.options.filter(o => o !== a).every(o => o !== a);
      case 'angleKind': { const kind = c.ang < 90 ? 'terävä kulma' : c.ang === 90 ? 'suora kulma' : c.ang < 180 ? 'tylppä kulma' : 'oikokulma'; return a === kind; }
      case 'subsetYN': { const ok = c.A.every(v => c.B.includes(v)); return a === (ok ? 'kyllä' : 'ei'); }
      case 'setLit': return norm(a) === norm('{' + c.S.join(', ') + '}') && q.options.filter(o => o !== a).every(o => norm(o) !== norm(a));
      case 'round1': return near(numOf(a), Math.round(c.a * 10) / 10) && q.options.filter(o => o !== a).every(o => !near(numOf(o), Math.round(c.a * 10) / 10));
      case 'simpRoot': { const mm = String(a).match(/^(\d+)√(\d+)$/); return !!mm && +mm[1] * +mm[1] * +mm[2] === c.n && Number.isInteger(Math.sqrt(+mm[2])) === false && +mm[1] > 1 && q.options.filter(o => o !== a).every(o => { const w = String(o).match(/^(\d+)√(\d+)$/); return !w || +w[1] * +w[1] * +w[2] !== c.n; }); }
      case 'truth': { const t = (s) => { const [l, r] = String(s).split(' = '); return near(ev(l), numOf(r)); }; return t(a) && q.options.filter(o => o !== a).every(o => !t(o)); }
      case 'max': case 'min': { const vs = q.options.map(ev); const best = c.k === 'max' ? Math.max(...vs) : Math.min(...vs); return near(ev(a), best) && vs.filter(v => near(v, best)).length === 1; }
      case 'min2': return a === (c.a < c.b ? q.options.find(o => near(ev(o), c.a)) : q.options.find(o => near(ev(o), c.b)));
      case 'max2': return a === (c.a > c.b ? q.options.find(o => near(ev(o), c.a)) : q.options.find(o => near(ev(o), c.b)));
      case 'frac': { const f = fracOf(a); if (!f) return false; return f[0] * c.d === c.n * f[1] && gcd(f[0], f[1]) === 1; }
      case 'fracStr': return a === `${c.n}/${c.d}`;
      case 'fracVal': return near(ev(a), c.v);
      case 'mixed': { const m = String(a).match(/^(\d+) (\d+)\/(\d+)$/); return !!m && (+m[1] * +m[3] + +m[2]) * c.d === c.n * +m[3] && +m[2] < +m[3]; }
      case 'divrem': return Number(a) * c.b + c.r === c.a && c.r < c.b;
      case 'cmpQ': return a === (c.a > c.b ? c.la : c.lb) && c.a !== c.b;
      case 'clock': { const t = c.h * 60 + c.m + c.d; return a === `klo ${Math.floor(t / 60) % 24}.${String(t % 60).padStart(2, '0')}`; }
      case 'money': { const m = String(a).match(/^(\d+),(\d\d) €$/); return !!m && near(+m[1] + +m[2] / 100, c.v); }
      case 'text': return a === c.v;
      case 'unitMax': { const val = (s) => { const m = s.match(/^(\d+) (\S+)(?: (\d+) \S+)?$/); return m[3] != null ? +m[1] * c.f + +m[3] : (m[2] === c.u1 ? +m[1] * c.f : +m[1]); }; const vs = q.options.map(val), mx = Math.max(...vs); return val(a) === mx && vs.filter(v => v === mx).length === 1; }
      case 'rectMax': { const val = (s) => { const m = s.match(/(\d+) cm × (\d+) cm/); return +m[1] * +m[2]; }; const vs = q.options.map(val), mx = Math.max(...vs); return val(a) === mx && vs.filter(v => v === mx).length === 1; }
      case 'pctMax': { const val = (s) => { const m = s.match(/(\d+) % luvusta (\d+)/); return +m[1] * +m[2] / 100; }; const vs = q.options.map(val), mx = Math.max(...vs); return val(a) === mx && vs.filter(v => v === mx).length === 1; }
      case 'angle': { const v = c.v; const t = v < 90 ? 'terävä kulma' : v === 90 ? 'suora kulma' : v < 180 ? 'tylppä kulma' : 'oikokulma'; return a === t; }
      case 'round': return near(numOf(a), Math.round(c.v * 10 ** c.d + 1e-9) / 10 ** c.d);
      case 'pct': return near(numOf(String(a).replace(' %', '')), c.v);
      case 'linCoef': return a === lin(c.c, c.v);
      case 'linPair': { const m = String(a).match(new RegExp(`^(−?\\d*)${c.v} ([+−]) (\\d+)$`)); if (!m) return false; const co = m[1] === '' ? 1 : m[1] === '−' ? -1 : +m[1].replace('−', '-'); return co === c.a && (m[2] === '−' ? -m[3] : +m[3]) === c.b; }
      case 'mono': return a === `${c.c}${c.v}²`;
      case 'factor': return a === `${c.m}(${c.v} + ${c.e})`;
      case 'sol': { const x = numOf(String(a).split('= ')[1]); return near(c.a * x + c.b, c.c); }
      case 'sol2': { const x = numOf(String(a).split('= ')[1]); return near(c.p * x + c.r, c.q * x + c.s); }
      case 'sol3': { const x = numOf(String(a).split('= ')[1]); return near(c.m * (x + c.r), c.c); }
      case 'solDiv': { const x = numOf(String(a).split('= ')[1]); return near(x / c.m, c.X); }
      case 'sqrSol': { const x = numOf(String(a).split('= ')[1]); return x > 0 && near(x * x, c.X * c.X); }
      case 'pair': case 'pairT': { const RX = /(-?\d+)[^\d-]+?(-?\d+)\)?$/; const pr = (s) => { const t = String(s).replace(/−/g, '-'); const m = t.match(/x = (-?\d+), y = (-?\d+)/) || t.match(/\((-?\d+), (-?\d+)\)/); return m ? [+m[1], +m[2]] : null; };
        const A0 = pr(a); if (!A0) return false; const sat = (v) => c.eqs.every(([p, r, s]) => p * v[0] + r * v[1] === s); return sat(A0) && q.options.filter(o => o !== a).every(o => { const v = pr(o); return !v || !sat(v); }); }
      case 'pairX': { const X = +a, Y = c.n - X; return Y >= 0 && c.p1 * X + c.p2 * Y === c.tot; }
      case 'pairX2': return +a === (c.s + c.d) / 2;
      case 'pt': return a === `(${c.x}, ${c.y < 0 ? '−' + -c.y : c.y})`;
      case 'onLine': { const m = String(a).replace(/−/g, '-').match(/\((-?\d+), (-?\d+)\)/); return !!m && +m[2] === c.m * +m[1] + c.c && q.options.filter(o => o !== a).every(o => { const n = String(o).replace(/−/g, '-').match(/\((-?\d+), (-?\d+)\)/); return !n || +n[2] !== c.m * +n[1] + c.c; }); }
      case 'poly': { // vertaa kertoimia arvoilla x = 2, 3, 5
        const toFn = (s) => { const e = String(s).replace(new RegExp('(\\d)' + c.v + '²', 'g'), '$1*(X*X)').replace(new RegExp(c.v + '²', 'g'), '(X*X)').replace(new RegExp('(\\d)' + c.v, 'g'), '$1*X').replace(new RegExp(c.v, 'g'), 'X').replace(/−/g, '-').replace(/\s/g, ''); return (X) => { try { return Function('X', '"use strict";return (' + e + ')')(X); } catch (_) { return NaN; } }; };
        const f = toFn(a); return [2, 3, 5, -1].every(X => near(f(X), c.p[0] * X * X + c.p[1] * X + c.p[2])); }
      case 'diffSq': return a === `(${c.v} − ${c.p})(${c.v} + ${c.p})`;
      case 'roots': { const m = String(a).replace(/−/g, '-').match(/= (-?\d+) tai \S+ = (-?\d+)/); return !!m && [+m[1], +m[2]].every(r => r * r + c.B * r + c.C === 0) && +m[1] !== +m[2]; }
      case 'between': return a === `${Math.floor(Math.sqrt(c.n))} ja ${Math.floor(Math.sqrt(c.n)) + 1}`;
      case 'nearestSqrt': return +a === Math.round(Math.sqrt(c.n)) && Math.abs(Math.sqrt(c.n) - Math.round(Math.sqrt(c.n))) < 0.5;
      case 'isRight': return a === (c.a * c.a + c.b * c.b === c.c * c.c ? 'kyllä' : 'ei');
      case 'trigExact': { const tv = { sin: Math.sin, cos: Math.cos, tan: Math.tan }[c.f](c.ang * Math.PI / 180); const v = evalExpr(String(a).replace('1/√3', '1/√(3)').replace(/√(\d)\/(\d)/, '√($1)/$2')); return near(v, tv) || (Math.abs(tv) < 1e-12 && a === '0'); }
      case 'set': { const want = c.op === 'I' ? c.A.filter(v => c.B.includes(v)) : c.op === 'U' ? [...new Set([...c.A, ...c.B])].sort((x, y) => x - y) : c.A.filter(v => !c.B.includes(v)); return norm(a) === norm(want.length ? '{' + want.join(', ') + '}' : '∅'); }
      case 'member': return a === (c.A.includes(c.x) ? `${c.x} ∈ A` : `${c.x} ∉ A`);
      case 'setList': { const S = []; for (let t = c.m; t <= c.lim; t += c.m) S.push(t); return a === '{' + S.join(', ') + '}'; }
      case 'subset': { const m = String(a).replace(/[{}]/g, '').split(',').map(Number); return m.every(v => c.A.includes(v)) && q.options.filter(o => o !== a).every(o => String(o).replace(/[{}]/g, '').split(',').map(Number).some(v => !c.A.includes(v))); }
      default: return null;
    }
  }

  // ================= 3.14c: murtoluvut, geometria ja sanalliset – lisää pohjia =================
  function murMore() {
    const k = R(0, 15), n = P([2, 3, 4, 5, 6, 7, 8, 9, 10, 12]), [x, y] = two();
    if (k === 0) { const a = R(1, n - 1), row = Array.from({ length: n }, (_, i) => i < a ? '🍕' : '🍽️').join('');
      return mc(P([`${row}\nKuinka suuri osa pizzoista on syöty (🍕)?`, `${row}\nMikä murtoluku kertoo syötyjen pizzojen (🍕) osuuden?`]), `${a}/${n}`, [`${n - a}/${n}`, `${a}/${n - a || 1}`, `${n}/${a}`, `1/${n}`], { k: 'fracStr', n: a, d: n }, { hint: 'Osoittaja = 🍕, nimittäjä = kaikki.' }); }
    if (k === 1) { const a = R(1, n - 1); return mc(P([`Kirjoita murtolukuna: ${a} ${OSA[n]}.`, `Mikä murtoluku tarkoittaa "${a} ${OSA[n]}"?`]), `${a}/${n}`, [`${n}/${a}`, `${a}/${n + 1}`, `${a + 1}/${n}`, `${n - a}/${n}`].filter(z => z !== `${a}/${n}`), { k: 'fracStr', n: a, d: n }, { hint: 'Osoittaja kertoo osien määrän, nimittäjä osien koon.' }); }
    if (k === 2) { const a = R(1, n - 1), b = R(1, n - a), c = R(1, n - a - b + 1) || 1; if (a + b + c > n) return null; return mc(`${a}/${n} + ${b}/${n} + ${c}/${n} = ?`, `${a + b + c}/${n}`, [`${a + b + c}/${3 * n}`, `${a * b * c}/${n}`, `${a + b + c + 1}/${n}`, `${a + b}/${n}`].filter(z => z !== `${a + b + c}/${n}`), { k: 'fracStr', n: a + b + c, d: n }, { hint: 'Samannimiset: laske osoittajat yhteen.' }); }
    if (k === 3) { const tot = n * R(3, 12), a = R(1, n - 1); const left = tot - tot / n * a; return mc(P([`${ade(x)} on ${tot} ${P(['tarraa', 'korttia', 'karkkia', 'helmeä'])}. Hän antaa ${a}/${n} niistä ${all(y)}. Montako jää ${all(x)}?`, `${ade(x)} on ${tot} kolikkoa. Hän käyttää ${a}/${n} niistä. Montako kolikkoa jää?`]), left, [tot / n * a, tot / n, left + 1, left - 1], num(left), { hint: `Laske ensin ${a}/${n} luvusta ${tot} ja vähennä.` }); }
    if (k === 4) { const a = R(1, n - 1); return mc(P([`Kuinka suuri osa puuttuu murtoluvusta ${a}/${n} kokonaiseen?`, `Mikä murtoluku pitää lisätä lukuun ${a}/${n}, jotta saadaan 1?`]), `${n - a}/${n}`, [`${a}/${n}`, `${n}/${n - a || 1}`, `1/${n}`, `${n + a}/${n}`].filter(z => z !== `${n - a}/${n}`), { k: 'fracStr', n: n - a, d: n }, { hint: `Kokonainen on ${n}/${n}.` }); }
    if (k === 5) { const hr = Math.random() < 0.5, nn = hr ? P([2, 3, 4, 5, 6, 10]) : P([2, 4, 5, 10]), a = R(1, nn - 1), tot = hr ? 60 : 100;
      return mc(`Mikä on ${a}/${nn} ${hr ? 'tunnista minuutteina' : 'metristä senttimetreinä'}?`, tot / nn * a, [a, nn, tot / nn * a + 1, tot / nn], { k: 'expr', e: `${tot} : ${nn} · ${a}` }, { hint: `1 ${hr ? 'h = 60 min' : 'm = 100 cm'}. Jaa nimittäjällä ja kerro osoittajalla.` }); }
    if (k === 6) { const m = P([2, 3, 4, 5]), a = R(1, n - 1); return mc(P([`Laajenna: ${a}/${n} = ${a * m}/?`, `Mikä luku puuttuu? ${a}/${n} = ${a * m}/?`]), n * m, [n + m, n * m + 1, a * m, n], num(n * m), { hint: `Osoittaja kerrottiin ${m}:lla, joten kerro myös nimittäjä.` }); }
    if (k === 7) { const a = R(1, 9), b = R(1, 9); if (a === b) return null; return mc(P([`Kumpi on pienempi: 1/${a + 1} vai 1/${b + 1}?`, `Kumpi murtoluku on pienempi, 1/${a + 1} vai 1/${b + 1}?`]), a > b ? `1/${a + 1}` : `1/${b + 1}`, [a > b ? `1/${b + 1}` : `1/${a + 1}`, `1/${a + b + 2}`, `${a + 1}/${b + 1}`], { k: 'min2', a: 1 / (a + 1), b: 1 / (b + 1) }, { hint: 'Mitä suurempi nimittäjä, sitä pienempi osa.' }); }
    if (k === 8) { const g = R(2, 5), r = R(2, 6); const pie = Array.from({ length: g }, () => '🟩'.repeat(r)).join('  ');
      return mc(`${pie}\nMontako ruutua kuviossa on? (rivit · sarakkeet)`, g * r, [g + r, g * r + 1, g * r - 1, g * r + r], num(g * r), { hint: 'Laske rivit ja sarakkeet.' }); }
    if (k === 9) { const a = R(1, n - 1); return mc(P([`Murtoluku ${a}/${n}. Mikä on osoittaja?`, `Mikä on murtoluvun ${a}/${n} osoittaja?`]), a, [n, a + n, a + 1, n - a], num(a), { hint: 'Osoittaja on murtoviivan yläpuolella.' }); }
    if (k === 10) { const d = R(2, 9), w = R(1, 9), f = R(1, d - 1);
      return mc(P([`Sekaluku ${w} ${f}/${d}. Kuinka monta kokonaista siinä on?`, `Mikä on sekaluvun ${w} ${f}/${d} kokonaisosa?`]), w, [d, f, w + 1, w - 1 || w + 2], num(w), { hint: 'Kokonaisosa on murtoluvun edessä oleva luku.' }); }
    if (k === 11) { const a = R(1, n - 1), b = R(1, n - 1); if (a === b) return null; const big = a > b;
      return mc(P([`Kumpi on suurempi: ${a}/${n} vai ${b}/${n}?`, `Kumpi murtoluku on suurempi, ${a}/${n} vai ${b}/${n}?`]), big ? `${a}/${n}` : `${b}/${n}`, [big ? `${b}/${n}` : `${a}/${n}`, `${a + b}/${n}`, 'Yhtä suuret'], { k: 'max2', a: a / n, b: b / n }, { hint: 'Kun nimittäjät ovat samat, suurempi osoittaja → suurempi murtoluku.' }); }
    if (k === 12) { const a = R(1, n - 1), k2 = R(2, 6); return mc(P([`Kuinka monta ${OSA[n] || 'osaa'} on ${k2} kokonaisessa?`, `${k2} kokonaista = ?/${n}. Mikä luku puuttuu?`]), k2 * n, [k2 + n, k2 * n + 1, n, k2 * n - 1], { k: 'expr', e: `${k2} · ${n}` }, { hint: `Yhdessä kokonaisessa on ${n} osaa.` }); }
    if (k === 14) { const a = R(1, n - 1), b = R(1, n - 1); if (a + b >= n) return null; return mc(P([`${a}/${n} + ${b}/${n} = ?`, `Laske summa: ${a}/${n} + ${b}/${n}`]), `${a + b}/${n}`, [`${a + b}/${2 * n}`, `${Math.abs(a - b)}/${n}`, `${a + b + 1}/${n}`], { k: 'fracVal', v: (a + b) / n }, { hint: 'Samannimiset murtoluvut: laske osoittajat yhteen, nimittäjä pysyy.' }); }
    const a = R(1, n - 1); return en(`Täydennä kokonaiseksi: ${a}/${n} + ?/${n} = ${n}/${n}. Mikä luku puuttuu?`, n - a, num(n - a), { hint: `Osoittajien summa on ${n}.` });
  }
  function geoMore() {
    const k = R(0, 22), u = P(['cm', 'm', 'dm']), a = R(2, 20), b = R(2, 20), [x] = two();
    if (k === 0) return mc(P([`Suorakulmion sivut ovat ${a} ${u} ja ${b} ${u}. Mikä on piiri?`, `Laske suorakulmion piiri, kun sivut ovat ${a} ${u} ja ${b} ${u}.`]), 2 * (a + b), [a + b, a * b, 2 * a + b, 4 * a], num(2 * (a + b)), { unit: u, hint: 'Piiri = 2 · (pituus + leveys).' });
    if (k === 1) { const P1 = 4 * a; return mc(P([`Neliön piiri on ${P1} ${u}. Kuinka pitkä on sivu?`, `Neliönmuotoisen kehikon ympärysmitta on ${P1} ${u}. Mikä on yhden sivun pituus?`]), a, [P1 / 2, P1, a + 1, a * 2 + 1], num(P1 / 4), { unit: u, hint: 'Neliöllä on 4 yhtä pitkää sivua.' }); }
    if (k === 2) { const s = P([3, 5, 6, 8]); const nm = { 3: 'kolmion', 5: 'viisikulmion', 6: 'kuusikulmion', 8: 'kahdeksankulmion' }[s];
      const sides = [R(2, 9), R(2, 9), R(2, 9)].concat(Array.from({ length: s - 3 }, () => R(2, 9))); const sum = sides.reduce((p, q) => p + q, 0);
      return mc(`${nm[0].toUpperCase() + nm.slice(1)} sivut ovat ${sides.join(', ')} ${u}. Mikä on piiri?`, sum, [sum + 1, sum - 1, sum + s, sum - 2], num(sum), { unit: u, hint: 'Piiri = kaikki sivut yhteen.' }); }
    if (k === 3) { const c = R(20, 170), d = R(5, 175 - c); return mc(P([`Kolmion kaksi kulmaa ovat ${c}° ja ${d}°. Kuinka suuri on kolmas kulma?`, `Kolmiossa on kulmat ${c}° ja ${d}°. Laske kolmas kulma.`]), 180 - c - d, [180 - c, 360 - c - d, c + d, 180 - c - d + 1], num(180 - c - d), { hint: 'Kolmion kulmien summa on 180°.' }); }
    if (k === 4) { const c = R(20, 150), d = Math.min(c, 85); return mc(P([`Suorakulmaisen kolmion toinen terävä kulma on ${d}°. Kuinka suuri on jäljelle jäävä terävä kulma?`, `Suorakulmaisessa kolmiossa toinen terävä kulma on ${d}°. Mikä on toinen terävä kulma?`]), `${90 - d}°`, [`${180 - d}°`, `${d}°`, `${90 + d}°`, `${91 - d}°`], { k: 'num', v: 90 - d }, { hint: 'Suorakulma on 90°, ja kulmien summa on 180°.' }); }
    if (k === 5) { const L = R(4, 30), W = R(2, L - 1); return mc(`${gen(x)} huone on ${L} ${u} pitkä ja ${W} ${u} leveä. ${x} kävelee huoneen reunoja pitkin yhden kierroksen. Kuinka pitkän matkan hän kulkee?`, 2 * (L + W), [L + W, L * W, 2 * L + W, 2 * (L + W) + 1], num(2 * (L + W)), { unit: u, hint: 'Kierros reunoja pitkin = piiri.' }); }
    if (k === 6) { const s = R(1, 5), t = R(1, 5); const grid = Array.from({ length: s }, () => '🟨'.repeat(t)).join('\n');
      return mc(`${grid}\nMontako keltaista ruutua kuviossa on?`, s * t, [s + t, 2 * (s + t), s * t + 1, s * (t + 1)], num(s * t), { hint: 'Rivit · sarakkeet.' }); }
    if (k === 7) { const T = [['suorakulmiolla', 'sivua', 4], ['kolmiolla', 'kärkeä', 3], ['viisikulmiolla', 'sivua', 5], ['kuusikulmiolla', 'kärkeä', 6], ['ympyrällä', 'kärkeä', 0], ['kahdeksankulmiolla', 'sivua', 8]];
      const [s, w, n] = P(T); return mc(`Montako ${w} on ${s}?`, n, [n + 1, n + 2, n === 0 ? 3 : n - 1, n + 3], num(n), { hint: 'Kuvittele kuvio ja laske.' }); }
    if (k === 8) { const s = R(2, 20); return mc(P([`Tasasivuisen kolmion sivu on ${s} ${u}. Mikä on piiri?`, `Kolmion kaikki sivut ovat ${s} ${u}. Mikä on piiri?`]), 3 * s, [s * s, 2 * s, 4 * s, 3 * s + 1], num(3 * s), { unit: u, hint: 'Kolme yhtä pitkää sivua.' }); }
    if (k === 9) { const ang = R(5, 175); const kind = ang < 90 ? 'terävä kulma' : ang === 90 ? 'suora kulma' : ang < 180 ? 'tylppä kulma' : 'oikokulma';
      return mc(P([`Millainen on ${ang}° kulma?`, `Minkä niminen on ${ang}°:n kulma?`]), kind, ['terävä kulma', 'suora kulma', 'tylppä kulma', 'oikokulma', 'täyskulma'].filter(z => z !== kind), { k: 'angleKind', ang }, { hint: 'Alle 90° terävä, 90° suora, 90°–180° tylppä, 180° oikokulma.' }); }
    if (k === 10) { const s = R(3, 40); return mc(P([`Neliön sivu on ${s} ${u}. Mikä on piiri?`, `Laske neliön piiri, kun sivu on ${s} ${u}.`, `${gen(x)} piirsi neliön, jonka sivu on ${s} ${u}. Mikä on neliön piiri?`]), 4 * s, [s * s, 2 * s, 4 * s + 1, 3 * s], num(4 * s), { unit: u, hint: 'Neliöllä on 4 yhtä pitkää sivua.' }); }
    if (k === 11) { const s = P([4, 5, 6, 8]); const nm = { 4: 'nelikulmiolla', 5: 'viisikulmiolla', 6: 'kuusikulmiolla', 8: 'kahdeksankulmiolla' }[s];
      return mc(`Montako lävistäjää on ${nm}?`, s * (s - 3) / 2, [s, s * (s - 1) / 2, s * (s - 3) / 2 + 1, s - 3], { k: 'num', v: s * (s - 3) / 2 }, { hint: 'Lävistäjiä on n(n − 3) / 2.' }); }
    if (k === 12) { const a1 = R(20, 80), b1 = R(20, 80); if (a1 + b1 >= 175) return null; return mc(P([`Kolmiossa on kulmat ${a1}° ja ${b1}°. Kuinka suuri on kolmas kulma?`, `Kolmion kaksi kulmaa ovat ${a1}° ja ${b1}°. Laske kolmas kulma.`]), `${180 - a1 - b1}°`, [`${360 - a1 - b1}°`, `${a1 + b1}°`, `${181 - a1 - b1}°`], { k: 'num', v: 180 - a1 - b1 }, { hint: 'Kolmion kulmien summa on 180°.' }); }
    if (k === 13) { const s = R(2, 30); return mc(P([`Säännöllisen kuusikulmion sivu on ${s} ${u}. Mikä on piiri?`, `Tasasivuisen kuusikulmion jokainen sivu on ${s} ${u}. Kuinka pitkä on piiri?`]), 6 * s, [s * s, 5 * s, 6 * s + 1, 4 * s], num(6 * s), { unit: u, hint: 'Kuusikulmiossa on 6 sivua.' }); }
    if (k === 14) { const w = R(2, 20), l = R(w + 1, 40); return mc(P([`Suorakulmion pituus on ${l} ${u} ja leveys ${w} ${u}. Kuinka pitkä on piiri?`, P([`${gen(x)} puutarha on suorakulmion muotoinen, ${l} ${u} × ${w} ${u}. Mikä on piiri?`, `${gen(x)} piha on suorakulmion muotoinen, ${l} ${u} × ${w} ${u}. Mikä on piiri?`, `${gen(x)} tontti on suorakulmion muotoinen, ${l} ${u} × ${w} ${u}. Mikä on piiri?`])]), 2 * (l + w), [l * w, l + w, 2 * (l + w) + 1, 2 * l + w], num(2 * (l + w)), { unit: u, hint: 'Piiri = 2 · (pituus + leveys).' }); }
    if (k === 15) { const s = R(3, 25); return mc(P([`Säännöllisen kolmion sivu on ${s} ${u}. Mikä on piiri?`, `Tasasivuisen kolmion kaikki sivut ovat ${s} ${u}. Laske piiri.`]), 3 * s, [s * s, 2 * s, 3 * s + 1, 4 * s], num(3 * s), { unit: u, hint: 'Kolmiossa on 3 sivua.' }); }
    if (k === 16) { const S = [['kuutiolla', 6, 'tahkoa'], ['kuutiolla', 12, 'särmää'], ['kuutiolla', 8, 'kärkeä'], ['neliöpohjaisella pyramidilla', 5, 'tahkoa'], ['neliöpohjaisella pyramidilla', 8, 'särmää'], ['neliöpohjaisella pyramidilla', 5, 'kärkeä'], ['kolmiopohjaisella pyramidilla', 4, 'tahkoa'], ['kolmiopohjaisella pyramidilla', 6, 'särmää'], ['kolmiopohjaisella pyramidilla', 4, 'kärkeä'], ['suorakulmaisella särmiöllä', 6, 'tahkoa'], ['suorakulmaisella särmiöllä', 12, 'särmää']];
      const [nm, n, w] = P(S); return mc(P([`Montako ${w} on ${nm}?`, `Laske, montako ${w} on ${nm}.`]), n, [n + 1, n + 2, n - 1, n * 2], num(n), { hint: 'Laske tahkot, särmät ja kärjet huolellisesti.' }); }
    if (k === 17) { const ang = R(91, 179); return mc(P([`Kulma on ${ang}°. Onko se tylppä kulma?`, `Onko ${ang}°:n kulma tylppä?`]), 'kyllä', ['ei', 'se on suora kulma', 'se on terävä kulma'], { k: 'isObtuse', ang, want: true }, { hint: 'Tylppä kulma on yli 90° ja alle 180°.' }); }
    if (k === 18) { const ang = R(1, 89); return mc(P([`Kulma on ${ang}°. Onko se terävä kulma?`, `Onko ${ang}°:n kulma terävä?`]), 'kyllä', ['ei', 'se on suora kulma', 'se on tylppä kulma'], { k: 'isObtuse', ang, want: true }, { hint: 'Terävä kulma on alle 90°.' }); }
    if (k === 19) { const r = R(1, 30); return mc(P([`Ympyrän säde on ${r} ${u}. Mikä on halkaisija?`, `Ympyränmuotoisen pöydän säde on ${r} ${u}. Kuinka pitkä on halkaisija?`]), 2 * r, [r, r * r, 2 * r + 1, Math.round(3.14 * r)], num(2 * r), { unit: u, hint: 'Halkaisija = 2 · säde.' }); }
    if (k === 20) { const d = 2 * R(1, 30); return mc(P([`Ympyrän halkaisija on ${d} ${u}. Mikä on säde?`, `Ympyränmuotoisen altaan halkaisija on ${d} ${u}. Mikä on säde?`]), d / 2, [d, d * 2, d / 2 + 1, Math.round(3.14 * d)], num(d / 2), { unit: u, hint: 'Säde = halkaisija / 2.' }); }
    if (k === 21) { const n = P([3, 4, 5, 6, 8]); const nm = { 3: 'kolmion', 4: 'nelikulmion', 5: 'viisikulmion', 6: 'kuusikulmion', 8: 'kahdeksankulmion' }[n]; const s = (n - 2) * 180;
      return mc(P([`Mikä on ${nm} kulmien summa?`, `Kuinka suuri on ${nm} sisäkulmien summa?`]), `${s}°`, [`${n * 180}°`, `${s + 180}°`, `${s - 180}°`], { k: 'num', v: s }, { hint: 'Monikulmion kulmien summa on (n − 2) · 180°.' }); }
    const per = 2 * (a + b); return en(`Suorakulmion sivut ovat ${a} ${u} ja ${b} ${u}. Mikä on piiri?`, per, num(per), { unit: u, hint: 'Piiri = 2 · (a + b).' });
  }
  function sanaMore() {
    const k = R(0, 16), [x, y] = two(), it = item();
    if (k === 0) { const a = R(20, 400), b = R(10, 300), c = R(5, 200); return mc(`${P(['Kirjaston hyllyssä', 'Kaupan varastossa', 'Koulun varastossa', 'Kerhon kaapissa'])} on ${a} ${P(['kirjaa', 'peliä', 'laatikkoa', 'tuolia'])}. Sinne tuodaan ${b} lisää, ja sitten ${c} viedään pois. Montako jää?`, a + b - c, [a + b + c, a - b - c, a + b - c + 1, a + b], { k: 'expr', e: `${a} + ${b} − ${c}` }, { hint: 'Lisääminen = +, pois vieminen = −.' }); }
    if (k === 1) { const n = R(2, 9), p = R(2, 15), m = n * p + R(1, 40); return mc(`${ade(x)} on ${m} €. Hän ostaa ${n} ${P(['vihkoa', 'kirjaa', 'peliä', 'lippua', 'elokuvalippua'])}, jotka maksavat ${p} € kappale. Paljonko rahaa jää?`, m - n * p, [m - n - p, n * p, m - p, m - n * p + p], num(m - n * p), { unit: '€', hint: `Ostokset maksavat ${n} · ${p} €.` }); }
    if (k === 2) { const rows = R(3, 15), seats = R(4, 20), empty = R(1, rows * seats - 1); return mc(`${P(['Elokuvateatterissa', 'Linja-autossa', 'Junan vaunussa', 'Juhlasalissa'])} on ${rows} riviä ja joka rivillä ${seats} paikkaa. Paikoista ${empty} on tyhjiä. Montako paikkaa on varattu?`, rows * seats - empty, [rows * seats, rows + seats - empty, rows * seats + empty, rows * seats - empty + 1], num(rows * seats - empty), { hint: 'Kaikki paikat = rivit · paikat rivillä.' }); }
    if (k === 3) { const d = R(2, 9), per = R(3, 12); return mc(`${x} lukee ${per} sivua päivässä. Montako sivua hän lukee ${d} päivässä?${Math.random() < 0.5 ? ` ${y} lukee saman verran.` : ''}`.replace(` ${y} lukee saman verran.`, ''), d * per, [d + per, d * per + d, d * per - per, per], num(d * per), { hint: 'Kertolasku: päivät · sivut.' }); }
    if (k === 4) { const a = R(10, 90), b = R(2, 9); const tot = a * b; return mc(`${ade(x)} on ${tot} ${it[0]}. Hän jakaa ne tasan ${b} kaverille. Montako ${it[0]} kukin saa?`, a, [tot - b, a + 1, a - 1, b], num(tot / b), { hint: `${tot} : ${b}.` }); }
    if (k === 5) { const a = R(100, 900), b = R(50, 600); return mc(`${x} säästää ${P(['polkupyörää', 'peliä', 'puhelinta', 'lautapeliä'])} varten. Tavoite on ${a + b} €, ja säästössä on ${a} €. Paljonko puuttuu?`, b, [a + b, a - b > 0 ? a - b : b + 3, b + 10, b - 10], num(a + b - a), { unit: '€', hint: 'Tavoite − säästöt.' }); }
    if (k === 6) { const n = R(2, 6), each = R(2, 9), more = R(1, 20); return mc(`${n} ${P(['laatikossa', 'korissa', 'pussissa'])} on kussakin ${each} ${it[0]}, ja lisäksi pöydällä on ${more} ${it[0]}. Montako ${it[0]} on yhteensä?`, n * each + more, [n + each + more, n * each, n * (each + more), n * each + more + 1], num(n * each + more), { hint: 'Kerro ensin laatikot, lisää sitten loput.' }); }
    if (k === 7) { const start = R(6, 11), len = R(1, 5), end = start + len; return mc(`${P(['Elokuva', 'Jalkapallo-ottelu', 'Konsertti', 'Retki'])} alkaa kello ${start} ja loppuu kello ${end}. Kuinka monta tuntia se kestää?`, len, [start + end, len + 1, end, start], num(len), { unit: 'h', hint: 'Loppuaika − alkuaika.' }); }
    if (k === 8) { const a = R(3, 20), b = R(3, 20); return mc(`${x} ja ${y} keräävät ${P(['pulloja', 'käpyjä', 'tarroja'])}. ${ade(x)} on ${a * 2} ja ${ade(y)} ${b * 2}. Montako niistä heillä on yhteensä?`, a * 2 + b * 2, [a * 2 - b * 2 > 0 ? a * 2 - b * 2 : a + b, a * 2 + b * 2 + 2, a + b, a * b], num(2 * a + 2 * b), { hint: 'Laske molemmat yhteen.' }); }
    if (k === 9) { const p = R(2, 50), n = R(2, 30), one = Math.random() < 0.5;
      return one ? mc(`Yksi ${P(['lippu', 'vihko', 'peli', 'kirja'])} maksaa ${p} €. Paljonko maksaa ${n} kappaletta?`, p * n, [p + n, p * (n + 1), p * n - n, p * n + 1], num(p * n), { hint: 'Kerro hinta määrällä.' })
        : mc(`${n} samanlaista ${P(['lippua', 'vihkoa', 'kirjaa'])} maksaa yhteensä ${p * n} €. Paljonko maksaa yksi?`, p, [p * n - n, p + 1, p * n, n], num((p * n) / n), { hint: 'Jaa kokonaishinta määrällä.' }); }
    if (k === 10) { const a = R(100, 5000), b = R(50, 3000); return mc(`${x} ja ${y} keräävät yhdessä rahaa. ${x} keräsi ${a} € ja ${y} keräsi ${b} €. Paljonko he keräsivät yhteensä?`, a + b, [Math.abs(a - b), a + b + 10, a + b - 100, a], num(a + b), { hint: 'Laske yhteen.' }); }
    if (k === 11) { const v = R(20, 120), t = R(2, 8), s = v * t;
      return mc(`${P(['Juna', 'Auto', 'Linja-auto', 'Pyöräilijä'])} kulkee ${v} km tunnissa. Kuinka pitkän matkan se kulkee ${t} tunnissa?`, s, [v + t, s + v, s - v, v * (t + 1)], num(s), { unit: 'km', hint: 'Matka = nopeus · aika.' }); }
    if (k === 12) { const n = R(2, 12), per = R(3, 25), eaten = R(1, n * per - 1);
      return mc(`${n} ${P(['laatikossa', 'korissa', 'pussissa', 'purkissa'])} on kussakin ${per} ${it[0]}. ${P(["Otettiin pois", "Annettiin pois", "Myytiin"])} ${eaten}. Montako jäi?`, n * per - eaten, [n * per + eaten, n + per - eaten, n * per, n * per - eaten + 1], num(n * per - eaten), { hint: 'Laske ensin kaikki ja vähennä.' }); }
    if (k === 13) { const a = R(5, 60), b = R(2, 20), c = R(1, 10); const tot = (a + b) * c;
      return mc(`${P(['Luokassa', 'Kerhossa', 'Joukkueessa'])} on ${a} tyttöä ja ${b} poikaa. Jokainen saa ${c} ${it[0]}. Montako ${it[0]} tarvitaan yhteensä?`, tot, [(a + b) + c, a * c + b, tot + c, a * b * c], num(tot), { hint: 'Laske ensin lapset yhteensä ja kerro.' }); }
    if (k === 14) { const sh = R(6, 20), sm = R(0, 11) * 5, dur = R(1, 30) * 5; const em = sh * 60 + sm + dur, eh = Math.floor(em / 60) % 24, emin = em % 60; if (Math.floor(em / 60) > 23) return null;
      const f = (h, m) => `klo ${h}.${String(m).padStart(2, "0")}`;
      return mc(P([`${P(['Elokuva', 'Konsertti', 'Ottelu', 'Retki'])} alkaa kello ${f(sh, sm)} ja kestää ${dur} minuuttia. Mihin aikaan se loppuu?`, `Kello on ${f(sh, sm)}. Kuinka paljon kello on ${dur} minuutin kuluttua?`]), f(eh, emin), [f(eh, (emin + 5) % 60), f(eh + 1, emin), f(sh, dur % 60)].filter(z => z !== f(eh, emin)), { k: 'clockEnd', start: sh * 60 + sm, dur }, { hint: 'Lisää minuutit. 60 minuuttia = 1 tunti.' }); }
    if (k === 15) { const a = R(10, 500), b = R(2, 9); const tot = a * b;
      return mc(`${tot} ${it[0]} jaetaan tasan ${b} lapselle. Montako ${it[0]} kukin saa?`, a, [tot - b, a + 1, a - 1 || a + 2, b], num(tot / b), { hint: `${tot} : ${b}.` }); }
    const n = R(3, 12), each = R(2, 12); return en(`${capPlace()} on ${n} pöytää, ja jokaisen pöydän ääressä on ${each} lasta. Montako lasta on yhteensä?`, n * each, num(n * each), { hint: 'Kertolasku.' });
  }
  const mix = (p, extra, base) => { if (Math.random() < p) { const q = extra(); if (q && q.answer) return q; } return base(); };
  // ================= 3.14b: lisää pohjia aiheisiin, joiden pohjamäärä jäi alle 10× =================
  function desMore() {
    const k = R(0, 15), [x] = two();
    const d3 = () => R(1, 99999) / 1000, c2 = () => R(1, 999) / 100;
    if (k === 0) { const a = d3(), b = d3(); return mc(P([`${fi(a)} + ${fi(b)} = ?`, `Laske summa: ${fi(a)} + ${fi(b)}`]), a + b, [a + b + 0.001, a + b + 0.1, a + b - 0.01, a * 10 + b], { k: 'expr', e: `${fi(a)} + ${fi(b)}` }, { hint: 'Pilkut allekkain: tuhannesosat tuhannesosien alle.' }); }
    if (k === 1) { const a = R(1000, 9999) / 1000, b = R(1, 999) / 1000; if (a <= b) return null; return mc(P([`${fi(a)} − ${fi(b)} = ?`, `Laske erotus: ${fi(a)} − ${fi(b)}`]), a - b, [a + b, a - b + 0.001, a - b - 0.01, a - b + 0.1], { k: 'expr', e: `${fi(a)} − ${fi(b)}` }, { hint: 'Täydennä nollilla, jotta desimaaleja on yhtä monta.' }); }
    if (k === 2) { const a = c2(), b = P([2, 3, 4, 5, 6, 7, 8, 9]); return mc(P([`${fi(a)} · ${b} = ?`, `Laske tulo: ${fi(a)} · ${b}`]), a * b, [a * b * 10, a * b / 10, a + b, a * (b + 1)], { k: 'expr', e: `${fi(a)} · ${b}` }, { hint: 'Kerro kuin kokonaisluvut ja siirrä pilkku.' }); }
    if (k === 3) { const a = c2(), b = c2(); const q = a * b; if (Math.round(q * 10000) !== q * 10000) return null; return mc(`${fi(a)} · ${fi(b)} = ?`, q, [q * 10, q / 10, a + b, q + 0.01], { k: 'expr', e: `${fi(a)} · ${fi(b)}` }, { hint: 'Desimaalien määrä tulossa = tekijöiden desimaalit yhteensä.' }); }
    if (k === 4) { const b = P([2, 4, 5, 8]), q = R(1, 999) / 100, a = q * b; if (Math.round(a * 1000) !== a * 1000) return null; return mc(P([`${fi(a)} : ${b} = ?`, `Jaa: ${fi(a)} : ${b}`]), q, [q * 10, q / 10, a - b, a * b], { k: 'expr', e: `${fi(a)} : ${b}` }, { hint: 'Jaa kuin kokonaisluku ja pidä pilkku paikallaan.' }); }
    if (k === 5) { const a = c2(), b = R(1, 99) / 10, sum = a + b; return mc(`Mikä luku puuttuu? ${fi(a)} + ? = ${fi(sum)}`, b, [sum + a, b + 0.1, b - 0.01, a], num(sum - a), { hint: 'Puuttuva yhteenlaskettava = summa − tunnettu.' }); }
    if (k === 6) { const m = R(5, 200) / 10, n = R(1, 40) / 10; return mc(P([`${x} juoksi ${fi(m)} km ja käveli ${fi(n)} km. Montako kilometriä yhteensä?`, `${x} osti ${fi(m)} kg omenoita ja ${fi(n)} kg päärynöitä. Montako kiloa yhteensä?`]), m + n, [m + n + 0.1, m - n, m + n - 0.1, m + n + 1], { k: 'expr', e: `${fi(m)} + ${fi(n)}` }, { hint: 'Yhteenlasku, pilkut allekkain.' }); }
    if (k === 7) { const a = R(20, 90) / 10, b = R(20, 90) / 10; if (a === b) return null; const big = Math.max(a, b), small = Math.min(a, b);
      return mc(P([`Kumpi on suurempi: ${fi(a)} vai ${fi(b)}?`, `Kumpi desimaaliluku on suurempi, ${fi(a)} vai ${fi(b)}?`]), fi(big), [fi(small), 'Yhtä suuret', fi(a + b)], { k: 'cmpQ', a: big === a ? a : b + 1e-12, b: big === a ? b : a, la: fi(big), lb: fi(small) }, { hint: 'Vertaa ensin kokonaisosa, sitten kymmenesosat.' }); }
    if (k === 8) { const a = d3(); return truthQ(`${fi(a)} · 100`, a * 100, [a * 10, a * 1000, a / 100, a * 100 + 0.1], { hint: 'Kerrottaessa 100:lla pilkku siirtyy kaksi askelta oikealle.' }); }
    if (k === 9) { const p = P([10, 100, 1000]), a = R(1, 9999) / 100; const div = Math.random() < 0.5;
      return mc(P([`${fi(a)} ${div ? ':' : '·'} ${p} = ?`, `Laske: ${fi(a)} ${div ? ':' : '·'} ${p}`]), div ? a / p : a * p, [div ? a * p : a / p, div ? a / p * 10 : a * p / 10, a + p, div ? a / p + 0.01 : a * p + 1], { k: 'expr', e: `${fi(a)} ${div ? ':' : '·'} ${p}` }, { hint: 'Pilkku siirtyy ' + String(p).length + ' askelta ' + (div ? 'vasemmalle.' : 'oikealle.') }); }
    if (k === 10) { const e = R(-50, 80) / 10, c = R(1, 60) / 10, up = Math.random() < 0.5; const r = Math.round((up ? e + c : e - c) * 10) / 10;
      return mc(`Aamulla lämpötila oli ${fi(e)} °C. Päivän aikana se ${up ? 'nousi' : 'laski'} ${fi(c)} astetta. Mikä oli lämpötila sitten?`, r, [up ? e - c : e + c, r + 0.1, r - 1, c], { k: 'num', v: r }, { hint: up ? 'Nousu = yhteenlasku.' : 'Lasku = vähennyslasku.' }); }
    if (k === 11) { const a = R(1, 99) / 10, b = R(1, 99) / 100; const s = Math.round((a + b) * 100) / 100;
      return mc(P([`${x} juoksi ${fi(a)} km aamulla ja ${fi(b)} km illalla. Montako kilometriä yhteensä?`, `${x} osti ${fi(a)} kg omenoita ja ${fi(b)} kg päärynöitä. Montako kiloa hedelmiä yhteensä?`, `Nauhan pituus on ${fi(a)} m ja toisen ${fi(b)} m. Kuinka pitkiä ne ovat yhteensä?`]), s, [s + 0.1, s - 0.01, a - b, s + 1], { k: 'num', v: s }, { hint: 'Kohdista pilkut allekkain.' }); }
    if (k === 12) { const e = R(1, 9), t = R(1, 9), h = R(0, 9); if (t === h) return null; const v = e + t / 10 + h / 100;
      return mc(P([`Kirjoita desimaalilukuna: ${e} kokonaista, ${t} kymmenesosaa ja ${h} sadasosaa.`, `Mikä desimaaliluku muodostuu: ${e} ykköstä, ${t} kymmenesosaa ja ${h} sadasosaa?`]), v, [e + h / 10 + t / 100, e + t / 10, e * 10 + t + h / 10, v + 0.1], { k: 'num', v }, { hint: 'Kymmenesosat pilkun jälkeen ensimmäisenä.' }); }
    if (k === 13) { const a = R(10, 999) / 100; return mc(P([`Pyöristä luku ${fi(a)} yhden desimaalin tarkkuuteen.`, `Pyöristä ${fi(a)} kymmenesosien tarkkuuteen.`]), Math.round(a * 10) / 10, [Math.round(a), a + 0.01, Math.round(a * 10) / 10 + 0.1, Math.floor(a * 10) / 10 - 0.1].filter(v => Math.round(v * 10) !== Math.round(Math.round(a * 10))), { k: 'round1', a }, { hint: 'Katso sadasosien numeroa.' }); }
    if (k === 13) { const a = R(11, 999) / 100; if (Math.round(a * 100) % 10 === 5) return null; const r = Math.round(a * 10) / 10;
      return mc(P([`Pyöristä luku ${fi(a)} yhden desimaalin tarkkuuteen.`, `Pyöristä ${fi(a)} kymmenesosien tarkkuuteen.`]), r, [Math.floor(a * 10) / 10 === r ? r + 0.1 : Math.floor(a * 10) / 10, Math.round(a), r + 0.2, a + 0.01], { k: 'round1', a }, { hint: 'Katso sadasosien numeroa: 5 tai enemmän pyöristää ylöspäin.' }); }
    if (k === 14) { const n = P([2, 3, 4, 5]), a = R(2, 40) / 10, tot = Math.round(a * n * 10) / 10, one = Math.random() < 0.5;
      return one ? mc(`Yksi ${P(['mehu', 'maito', 'limonadi', 'jäätelö'])} maksaa ${fi(a)} €. Paljonko maksaa ${n} kappaletta?`, tot, [a + n, tot + a, tot - a, a * (n + 1)], { k: 'num', v: tot }, { hint: 'Kerro hinta määrällä.' })
        : mc(`${n} samanlaista ${P(['vihkoa', 'kynää', 'palloa', 'korttia'])} maksaa yhteensä ${fi(tot)} €. Paljonko maksaa yksi?`, a, [tot - n, a + 0.1, tot, a * n + n], { k: 'num', v: a }, { hint: 'Jaa kokonaishinta määrällä.' }); }
    const a = d3(), b = d3(); return extremeQ([fi(a), fi(b), fi(a + 0.01), fi(b - 0.001)], Math.random() < 0.5, { hint: 'Vertaa desimaaleja paikoittain.' });
  }
  function joukMore() {
    const k = R(0, 14);
    const mk = (n, max) => { const s = new Set(); while (s.size < n) s.add(R(1, max)); return [...s].sort((x, y) => x - y); };
    const fmt = (a) => a.length ? '{' + a.join(', ') + '}' : '∅';
    const A = mk(R(3, 10), 300), B = mk(R(3, 10), 300);
    const U = (x, y) => [...new Set([...x, ...y])].sort((p, q) => p - q), I = (x, y) => x.filter(v => y.includes(v)), D = (x, y) => x.filter(v => !y.includes(v));
    if (k === 0) { const ans = fmt(D(A, B)); return mc(P([`A = ${fmt(A)} ja B = ${fmt(B)}. A \\ B = ?`, `A = ${fmt(A)} ja B = ${fmt(B)}. Mikä on erotus A \\ B?`]), ans, [fmt(D(B, A)), fmt(I(A, B)), fmt(U(A, B)), fmt(A)].filter(s => s !== ans), { k: 'set', op: 'D', A, B }, { hint: 'Erotus: A:n alkiot, jotka eivät ole B:ssä.' }); }
    if (k === 1) { const C = mk(R(2, 5), 90); const ans = fmt(I(U(A, B), C)); return mc(`A = ${fmt(A)}, B = ${fmt(B)} ja C = ${fmt(C)}. (A ∪ B) ∩ C = ?`, ans, [fmt(U(I(A, B), C)), fmt(U(A, B)), fmt(C), fmt(I(A, C))].filter(s => s !== ans), { k: 'set', op: 'I', A: U(A, B), B: C }, { hint: 'Muodosta ensin yhdiste A ∪ B.' }); }
    if (k === 2) { const n = R(2, 10); const S = Array.from({ length: n }, (_, i) => i + 1); return mc(`Montako alkiota on joukossa {x | x on kokonaisluku ja 1 ≤ x ≤ ${n}}?`, n, [n + 1, n - 1, 2 * n, n + 2], num(n), { hint: 'Luettele alkiot: 1, 2, …' }); }
    if (k === 3) { const n = R(1, 6); return mc(`Montako aitoa osajoukkoa on joukolla, jossa on ${n} alkiota?`, 2 ** n - 1, [2 ** n, n * 2, 2 ** n - 2, n + 1], num(2 ** n - 1), { hint: 'Osajoukkoja on 2ⁿ, ja joukko itse ei ole aito osajoukko.' }); }
    if (k === 4) { const n = R(5, 40), a = R(2, n - 2), b = R(2, n - 2), i = R(0, Math.min(a, b, a + b - n < 0 ? Math.min(a, b) : a + b - n));
      return mc(`Luokalla on ${n} oppilasta. Heistä ${a} harrastaa musiikkia ja ${b} kuvataidetta. Molempia harrastaa ${i}. Montako oppilasta ei harrasta kumpaakaan?`, n - (a + b - i), [n - a - b, a + b - i, n - (a + b - i) + 1, n - i], num(n - (a + b - i)), { hint: 'Ainakin toista = a + b − molemmat. Loput eivät harrasta kumpaakaan.' }); }
    if (k === 5) { const x = R(1, 45), ins = A.includes(x); return mc(`A = ${fmt(A)}. Kuuluuko luku ${x} joukkoon A?`, ins ? `${x} ∈ A` : `${x} ∉ A`, [ins ? `${x} ∉ A` : `${x} ∈ A`, `{${x}} = A`, `A ⊆ {${x}}`], { k: 'member', A, x, ins }, { hint: '∈ = kuuluu, ∉ = ei kuulu.' }); }
    if (k === 6) { const p = R(2, 9), n = R(1, 5); return mc(`Luettele joukko {x | x = ${p}k, k = 1, 2, …, ${n}}.`, fmt(Array.from({ length: n }, (_, i) => p * (i + 1))), [fmt(Array.from({ length: n }, (_, i) => p * (i + 1) + 1)), fmt(Array.from({ length: n + 1 }, (_, i) => p * (i + 1))), fmt(Array.from({ length: n }, (_, i) => p + i))], { k: 'setList', m: p, lim: p * n }, { hint: `Kerro ${p} luvuilla 1…${n}.` }); }
    if (k === 7) { const ans = fmt(I(A, B)); return mc(P([`Mitkä alkiot kuuluvat sekä joukkoon A = ${fmt(A)} että joukkoon B = ${fmt(B)}?`, `A = ${fmt(A)}, B = ${fmt(B)}. Mitkä alkiot ovat yhteisiä?`]), ans, [fmt(U(A, B)), fmt(D(A, B)), fmt(D(B, A)), fmt(A)].filter(s => s !== ans), { k: 'set', op: 'I', A, B }, { hint: 'Yhteiset alkiot = leikkaus.' }); }
    if (k === 8) { const a = A.length, b = B.length, u = U(A, B).length; return mc(`|A| = ${a}, |B| = ${b} ja |A ∪ B| = ${u}. Mikä on |A ∩ B|?`, a + b - u, [a + b + u, u, Math.abs(a - b), a + b - u + 1], num(a + b - u), { hint: '|A ∩ B| = |A| + |B| − |A ∪ B|.' }); }
    if (k === 9) { const ans = fmt(U(A, B)); return mc(P([`A = ${fmt(A)} ja B = ${fmt(B)}. A ∪ B = ?`, `Muodosta joukkojen A = ${fmt(A)} ja B = ${fmt(B)} yhdiste.`]), ans, [fmt(I(A, B)), fmt(D(A, B)), fmt(D(B, A)), fmt(A)].filter(s => s !== ans), { k: 'set', op: 'U', A, B }, { hint: 'Yhdisteeseen tulevat kaikki alkiot, jotka ovat ainakin toisessa joukossa.' }); }
    if (k === 10) { const sub = Math.random() < 0.5; const Bs = sub ? [...new Set([...A, ...mk(R(1, 3), 90)])].sort((p, q) => p - q) : A.slice(0, Math.max(1, A.length - 1));
      const ok = A.every(v => Bs.includes(v));
      return mc(P([`A = ${fmt(A)}, B = ${fmt(Bs)}. Onko A joukon B osajoukko?`, `Onko ${fmt(A)} ⊆ ${fmt(Bs)}?`]), ok ? 'kyllä' : 'ei', [ok ? 'ei' : 'kyllä', 'vain jos joukot ovat yhtä suuret', 'ei voi päätellä'], { k: 'subsetYN', A, B: Bs }, { hint: 'Osajoukko: jokainen A:n alkio kuuluu B:hen.' }); }
    if (k === 11) { const n = R(2, 7); return mc(P([`Montako osajoukkoa on joukolla, jossa on ${n} alkiota?`, `Joukossa on ${n} alkiota. Montako osajoukkoa sillä on (tyhjä joukko mukaan lukien)?`]), 2 ** n, [2 ** n - 1, n * 2, 2 ** n + 1, n ** 2], num(2 ** n), { hint: 'Osajoukkoja on 2ⁿ.' }); }
    if (k === 12) { const p = R(2, 6); const S = Array.from({ length: R(3, 6) }, (_, i) => p * (i + 1)); const w = S.map(v => v + 1);
      return mc(P([`Mikä seuraavista joukoista on {${S.join(', ')}}?`, `Luettele joukko, jonka alkiot ovat luvun ${p} monikertoja: ${S.join(', ')}.`]), fmt(S), [fmt(w), fmt(S.slice(1)), fmt([...S, S[S.length - 1] + p + 1])], { k: 'setLit', S }, { hint: `Monikerta = ${p} · kokonaisluku.` }); }
    if (k === 13) { const i = I(A, B).length; return mc(`A = ${fmt(A)} ja B = ${fmt(B)}. Montako yhteistä alkiota joukoilla on?`, i, [i + 1, A.length, B.length, U(A, B).length === i ? i + 2 : U(A, B).length], num(i), { hint: 'Yhteinen alkio on molemmissa joukoissa.' }); }
    const ans = U(A, B).length; return en(`A = ${fmt(A)} ja B = ${fmt(B)}. Montako alkiota on joukossa A ∪ B?`, ans, num(ans), { hint: 'Laske kaikki alkiot kerran.' });
  }
  function negMore() {
    const k = R(0, 14), s0 = (v) => v < 0 ? `−${-v}` : String(v), s = (v) => v < 0 ? `(−${-v})` : String(v);
    const a = R(-50, 50), b = R(-50, 50);
    if (k === 0) return mc(P([`${s0(a)} + ${s(b)} = ?`, `Laske: ${s0(a)} + ${s(b)}`]), a + b, [a - b, -(a + b), Math.abs(a) + Math.abs(b), a + b + 1], { k: 'expr', e: `${s0(a)} + ${s(b)}` }, { hint: 'Kuvittele lukusuora.' });
    if (k === 1) return mc(P([`${s0(a)} − ${s(b)} = ?`, `Laske erotus: ${s0(a)} − ${s(b)}`]), a - b, [a + b, b - a, -(Math.abs(a) + Math.abs(b)), a - b - 1], { k: 'expr', e: `${s0(a)} − ${s(b)}` }, { hint: 'Negatiivisen luvun vähentäminen = lisääminen.' });
    if (k === 2) { const t1 = R(-30, -1), t2 = R(1, 30); return mc(`Yöllä lämpötila oli ${s0(t1)} °C ja päivällä ${t2} °C. Kuinka monta astetta lämpötila nousi?`, t2 - t1, [t2 + t1, t1 - t2, t2 - t1 + 1, t2], num(t2 - t1), { hint: 'Nousu = päivän lämpötila − yön lämpötila.' }); }
    if (k === 3) { const bal = R(-40, 20), pay = R(5, 60); return mc(`${ade(P(NAMES))} on tilillä ${s0(bal)} €. Tilille tulee ${pay} €. Mikä on uusi saldo?`.replace(/(\w)n tilillä/, '$1n tilillä'), bal + pay, [bal - pay, -(bal + pay), bal + pay + 1, pay - bal], num(bal + pay), { unit: '€', hint: 'Tilille tuleva raha lisää saldoa.' }); }
    if (k === 4) { const x = R(-20, 20), y = R(-20, 20); if (x === y) return null; const big = x > y; return mc(P([`Kumpi on suurempi: ${s0(x)} vai ${s0(y)}?`, `Kumpi luku on suurempi, ${s0(x)} vai ${s0(y)}?`]), s0(big ? x : y), [s0(big ? y : x), 'Yhtä suuret', s0(x + y)], { k: 'cmpQ', a: x, b: y, la: s0(x), lb: s0(y) }, { hint: 'Lukusuoralla oikealla oleva on suurempi.' }); }
    if (k === 5) { const x = R(-30, 30), d = R(1, 30); return mc(`Mikä luku on ${d} pienempi kuin ${s0(x)}?`, x - d, [x + d, d - x, x - d - 1, d], num(x - d), { hint: 'Pienempi = vähennä.' }); }
    if (k === 6) { const x = R(-9, 9) || 3, y = R(-9, 9) || -2, z = R(-9, 9) || 4; return mc(`${s0(x)} · ${s(y)} · ${s(z)} = ?`, x * y * z, [-x * y * z, x + y + z, x * y * z + 1, x * y - z], { k: 'expr', e: `${s0(x)} · ${s(y)} · ${s(z)}` }, { hint: 'Laske merkit pareittain.' }); }
    if (k === 7) { const x = R(-15, 15), y = R(-15, 15); return mc(`Mikä on lukujen ${s0(x)} ja ${s0(y)} etäisyys lukusuoralla?`, Math.abs(x - y), [x + y, -Math.abs(x - y), Math.abs(x - y) + 1, Math.abs(x) - Math.abs(y)], num(Math.abs(x - y)), { hint: 'Etäisyys = suurempi − pienempi.' }); }
    if (k === 8) { const fl = R(-4, 3), up = R(1, 12); return mc(`Hissi on kerroksessa ${s0(fl)}. Se nousee ${up} kerrosta. Missä kerroksessa se on?`, fl + up, [fl - up, -(fl + up), fl + up + 1, up], num(fl + up), { hint: 'Ylöspäin = yhteenlasku. Kerros 0 on katutaso.' }); }
    if (k === 9) { const x = R(-9, 9) || 2, y = R(-9, 9) || -3; if (y === 0) return null; const pr = x * y, dv = Math.random() < 0.5;
      return dv ? mc(P([`${s0(pr)} : ${s(x)} = ?`, `Laske osamäärä: ${s0(pr)} : ${s(x)}`]), y, [-y, pr * x, y + 1, x - y], { k: 'expr', e: `${s0(pr)} : ${s(x)}` }, { hint: 'Samanmerkkiset → positiivinen, erimerkkiset → negatiivinen.' })
        : mc(P([`${s0(x)} · ${s(y)} = ?`, `Laske tulo: ${s0(x)} · ${s(y)}`]), pr, [-pr, x + y, pr + 1, x - y], { k: 'expr', e: `${s0(x)} · ${s(y)}` }, { hint: 'Samanmerkkiset → positiivinen, erimerkkiset → negatiivinen.' }); }
    if (k === 10) { const x = R(-20, 20), o = R(-20, 20); if (x === 0) return null; return mc(P([`Mikä on luvun ${s(x)} vastaluku?`, `Mikä luku on luvun ${s0(x)} vastaluku?`]), -x, [x, Math.abs(x) + 1, -x + 1, o === -x || o === x ? o + 2 : o], num(-x), { hint: 'Vastaluvut ovat yhtä kaukana nollasta eri puolilla.' }); }
    if (k === 11) { const x = R(-40, 40); if (x === 0) return null; return mc(P([`|${s0(x)}| = ?`, `Mikä on luvun ${s0(x)} itseisarvo?`]), Math.abs(x), [-Math.abs(x), Math.abs(x) + 1, 0, Math.abs(x) - 1], num(Math.abs(x)), { hint: 'Itseisarvo on etäisyys nollasta, aina ≥ 0.' }); }
    if (k === 12) { const t1 = R(-25, 5), d = R(2, 20); return mc(P([`Aamulla lämpötila oli ${s0(t1)} °C. Päivällä se laski ${d} astetta. Mikä oli lämpötila päivällä?`, `Ulkona oli ${s0(t1)} °C. Yöllä lämpötila laski ${d} astetta. Mikä oli lämpötila yöllä?`]), t1 - d, [t1 + d, -(t1 - d), t1 - d - 1, d], num(t1 - d), { hint: 'Lasku = vähennä.' }); }
    if (k === 13) { const L = new Set(); while (L.size < 4) L.add(R(-30, 30)); const arr = [...L].map(s0); return extremeQ(arr, Math.random() < 0.5, { hint: 'Lukusuoralla oikealla oleva luku on suurempi.' }); }
    return truthQ(`${s0(a)} − ${s(b)}`, a - b, [a + b, b - a, a - b + 2, -(a - b)], {});
  }
  function trigMore() {
    const k = R(0, 9), [p, q, r] = P(TRI), m = R(1, 8), [o, A] = Math.random() < 0.5 ? [p, q] : [q, p];
    const so = o * m, sa = A * m, sh = r * m, al = P(['α', 'β', 'θ']);
    if (k === 0) { const ratio = frac(o, r); return mc(`Kulman ${al} vastainen kateetti on ${so} ja sin ${al} = ${ratio}. Kuinka pitkä on hypotenuusa?`, sh, [so, sa, sh + 1, sh - 1], num(so / (o / r)), { hint: 'Hypotenuusa = vastainen : sin.' }); }
    if (k === 1) { const ratio = frac(A, r); return mc(`Kulman ${al} viereinen kateetti on ${sa} ja cos ${al} = ${ratio}. Kuinka pitkä on hypotenuusa?`, sh, [so, sa, sh + 2, sh - 2], num(sa / (A / r)), { hint: 'Hypotenuusa = viereinen : cos.' }); }
    if (k === 2) { const ratio = frac(o, A); return mc(`Kulman ${al} vastainen kateetti on ${so} ja tan ${al} = ${ratio}. Kuinka pitkä on viereinen kateetti?`, sa, [sh, so, sa + 1, so + sa], num(so / (o / A)), { hint: 'Viereinen = vastainen : tan.' }); }
    if (k === 3) { const fn = P(['sin', 'cos', 'tan']); const v = { sin: [o, r], cos: [A, r], tan: [o, A] }[fn];
      const all = [frac(o, r), frac(A, r), frac(o, A), frac(r, o), frac(r, A), frac(A, o)]; const good = frac(v[0], v[1]);
      return mc(`Suorakulmaisen kolmion kulman ${al} vastainen kateetti on ${so}, viereinen kateetti ${sa} ja hypotenuusa ${sh}. Mikä on ${fn} ${al}?`, good, all.filter(w => w !== good), { k: 'frac', n: v[0], d: v[1] }, { hint: 'sin = vastainen/hyp, cos = viereinen/hyp, tan = vastainen/viereinen.' }); }
    if (k === 4) { const ang = R(5, 85); return mc(P([`Kulma on ${ang}°. Mikä on sen komplementtikulma?`, `Mikä kulma täydentää kulman ${ang}° suoraksi kulmaksi?`]), `${90 - ang}°`, [`${180 - ang}°`, `${ang}°`, `${90 + ang}°`, `${100 - ang}°`], { k: 'num', v: 90 - ang }, { hint: 'Komplementtikulmien summa on 90°.' }); }
    if (k === 5) { const ang = R(5, 175); return mc(`Kulma on ${ang}°. Mikä on sen suplementtikulma?`, `${180 - ang}°`, [`${90 - ang > 0 ? 90 - ang : 270 - ang}°`, `${ang}°`, `${180 + ang}°`, `${360 - ang}°`], { k: 'num', v: 180 - ang }, { hint: 'Suplementtikulmien summa on 180°.' }); }
    if (k === 6) { const H2 = 2 * R(1, 30); return mc(P([`Hypotenuusa on ${H2} ja kulma 30°. Kuinka pitkä on kulman viereinen kateetti?`, `Suorakulmaisessa kolmiossa hypotenuusa on ${H2} ja toinen terävä kulma 60°. Kuinka pitkä on 60°:n kulman viereinen kateetti?`]), H2 / 2, [H2, H2 * 2, H2 / 2 + 1, Math.round(H2 * 0.866 * 10) / 10], num(H2 * 0.5), { hint: 'cos 60° = 1/2 ja sin 30° = 1/2.' }); }
    if (k === 7) { const c = R(2, 20), o = R(5, 45); return mc(`Kulman ${al} vastainen kateetti on ${o} ja hypotenuusa ${c + o}. Mikä on sin ${al}?`, frac(o, c + o), [frac(c + o, o), frac(c, c + o), frac(o, c), frac(o + 1, c + o)].filter(w => w !== frac(o, c + o)), { k: 'frac', n: o, d: c + o }, { hint: 'sin = vastainen kateetti / hypotenuusa.' }); }
    if (k === 8) { const [n1] = two(), d = R(2, 30), h = R(2, 20); return mc(`${n1} seisoo ${d} m päässä ${P(['puusta', 'lipputangosta', 'tornista'])}. ${P(['Puun', 'Lipputangon', 'Tornin'])} huippu näkyy kulmassa, jonka tangentti on ${h}/${d}. Kuinka korkea kohde on?`, h, [d, h + d, h + 1, d - h > 0 ? d - h : h + 2], num(d * h / d), { unit: 'm', hint: 'Korkeus = etäisyys · tan.' }); }
    const ang = P([30, 45, 60]); const f = P(['sin', 'cos']); const ans = TV[ang][f]; const pool = ['0', '1', '1/2', '√2/2', '√3/2', '√3', '1/√3'].filter(z => z !== ans);
    return mc(P([`Mikä on ${f} ${ang}°:n tarkka arvo?`, `Anna tarkka arvo: ${f} ${ang}°`]), ans, shuffle(pool), { k: 'trigExact', f, ang }, { hint: 'Muista 30°–60°–90° ja 45°–45°–90° -kolmiot.' });
  }
  function juurMore() {
    const k = R(0, 13), r = R(2, 30), sq = r * r;
    if (k === 0) return mc(P([`√${sq} = ?`, `Laske neliöjuuri: √${sq}`, `Mikä on luvun ${sq} neliöjuuri?`]), r, [sq / 2, r + 1, r - 1, r * 2], num(Math.sqrt(sq)), { hint: `Mikä luku kerrottuna itsellään on ${sq}?` });
    if (k === 1) { const a = R(2, 12), b = R(2, 12); return mc(`√${a * a} · √${b * b} = ?`, a * b, [a + b, a * a * b * b, a * b + 1, (a + b) * 2], { k: 'expr', e: `√${a * a} · √${b * b}` }, { hint: 'Ota juuret erikseen ja kerro.' }); }
    if (k === 2) { let a = R(2, 12), b = R(2, 12); if (a === b) b = a + 1; const q = a / b; return mc(`√${a * a} : √${b * b} = ?`, a % b === 0 ? a / b : frac(a, b), [frac(b, a), `${a * a}/${b * b}`, `${a + 1}/${b}`, `${a}/${b + 1}`].filter(z => z !== frac(a, b)), { k: 'fracVal', v: q }, { hint: 'Ota juuret erikseen ja jaa.' }); }
    if (k === 3) { const a = R(2, 15); return mc(`√${a * a}${sup(2)} = ?`, a * a, [a, 2 * a * a, a ** 4, a * a + 1], num(a * a), { hint: 'Neliöjuuri ja neliö kumoavat toisensa.' }); }
    if (k === 4) { const [x] = two(), A = sq; return mc(`${gen(x)} neliönmuotoisen ${P(['puutarhan', 'maton', 'ikkunan', 'hiekkalaatikon'])} pinta-ala on ${A} ${P(['m²', 'dm²'])}. Kuinka pitkä on yksi sivu?`, r, [A / 4, A / 2, r + 1, r * 2], num(Math.sqrt(A)), { hint: 'Sivu = √ala.' }); }
    if (k === 5) { const c = R(2, 12); return mc(P([`∛${c ** 3} = ?`, `Mikä on luvun ${c ** 3} kuutiojuuri?`]), c, [c * c, c + 1, c ** 3 / 3, c - 1], num(Math.cbrt(c ** 3)), { hint: 'Mikä luku kolmesti itsellään kerrottuna?' }); }
    if (k === 6) { const L = new Set(); while (L.size < 4) { const x = R(2, 20); L.add(x * x); } return extremeQ([...L].map(v => `√${v}`), Math.random() < 0.5, { hint: 'Suurempi luku → suurempi juuri.' }); }
    if (k === 7) { const a = R(2, 15); return mc(P([`(√${a * a})² = ?`, `Mikä on luvun √${a * a} neliö?`]), a * a, [a, 2 * a * a, a ** 4, a * a + 1], num(a * a), { hint: 'Juuri ja neliö kumoavat toisensa.' }); }
    if (k === 8) { const a = R(2, 20), b = R(1, a * a - 1); return mc(P([`√${a * a} + √${b * b} = ?`, `Laske: √${a * a} + √${b * b}`]), a + b, [Math.sqrt(a * a + b * b), a * b, a + b + 1, Math.abs(a - b)], { k: 'expr', e: `√${a * a} + √${b * b}` }, { hint: 'Ota juuret erikseen ja laske yhteen.' }); }
    if (k === 9) { const k2 = R(2, 6), m = P([2, 3, 5, 6, 7, 10, 11, 13]), n = k2 * k2 * m; return mc(P([`Sievennä: √${n} = ?`, `Kirjoita muodossa k√m: √${n} = ?`]), `${k2}√${m}`, [`${k2 * m}√${k2}`, `${m}√${k2}`, `${k2 + 1}√${m}`, `${k2}√${m + 1}`], { k: 'simpRoot', n }, { hint: `Etsi suurin neliö, joka jakaa luvun ${n}: ${k2 * k2}·${m}.` }); }
    if (k === 10) { let a = R(2, 12), b = R(2, 12); if (a === b) b = a + 1; const q = a / b; return mc(`√(${a * a}/${b * b}) = ?`, a % b === 0 ? a / b : frac(a, b), [frac(b, a), `${a * a}/${b * b}`, `${a + 1}/${b}`, `${a}/${b + 1}`].filter(z => z !== frac(a, b)), { k: 'fracVal', v: q }, { hint: 'Ota juuri osoittajasta ja nimittäjästä.' }); }
    if (k === 11) { const a = R(2, 12); return truthQ(`(√${a * a})²`, a * a, [a, 2 * a, a ** 4, a * a + 1], { hint: 'Neliö kumoaa neliöjuuren.' }); }
    if (k === 12) { const S = P([25, 36, 49, 64, 81, 100, 144, 196, 225, 256, 400]); const r = Math.sqrt(S), u = P(['m', 'cm', 'dm']);
      return mc(P([`Neliön pinta-ala on ${S} ${u}². Kuinka pitkä on neliön sivu?`, `Neliönmuotoisen ${P(['laatan', 'kankaan', 'ikkunan'])} pinta-ala on ${S} ${u}². Mikä on sivun pituus?`]), r, [S / 4, S / 2, r + 1, 2 * r], num(r), { unit: u, hint: 'Sivu = √pinta-ala.' }); }
    let n = R(2, 400); while (Number.isInteger(Math.sqrt(n))) n++; const lo = Math.floor(Math.sqrt(n));
    return mc(P([`Minkä kokonaislukujen välissä √${n} on?`, `Minkä kahden peräkkäisen kokonaisluvun välissä √${n} on?`]), `${lo} ja ${lo + 1}`, [`${lo - 1} ja ${lo}`, `${lo + 1} ja ${lo + 2}`, `${Math.floor(n / 2)} ja ${Math.floor(n / 2) + 1}`], { k: 'between', n, lo }, { hint: `${lo}² = ${lo * lo} ja ${lo + 1}² = ${(lo + 1) ** 2}.` });
  }
  function pintMore() {
    const k = R(0, 7), u = P(['cm', 'm', 'mm', 'dm']), a = R(2, 30), b = R(2, 30), h = R(2, 20);
    if (k === 0) { const A = a * h; if (A % 2) return null; return mc(P([`Kolmion kanta on ${a} ${u} ja korkeus ${h} ${u}. Mikä on pinta-ala?`, `Laske kolmion pinta-ala, kun kanta on ${a} ${u} ja korkeus ${h} ${u}.`]), A / 2, [A, a + h, A / 2 + a, (a + h) / 2], num(a * h / 2), { unit: u + '²', hint: 'A = kanta · korkeus / 2.' }); }
    if (k === 1) { const A = a * h; return mc(`Suunnikkaan pinta-ala on ${A} ${u}² ja kanta ${a} ${u}. Mikä on korkeus?`, h, [A - a, A / 2, h + 1, a], num(A / a), { unit: u, hint: 'Korkeus = ala : kanta.' }); }
    if (k === 2) { const r = R(1, 20), d = 2 * r; return mc(P([`Ympyrän halkaisija on ${d} ${u}. Mikä on pinta-ala (π ≈ 3,14)?`, `Ympyränmuotoisen pöydän halkaisija on ${d} ${u}. Mikä on pöytälevyn pinta-ala (π ≈ 3,14)?`]), Math.round(3.14 * r * r * 100) / 100, [Math.round(3.14 * d * d * 100) / 100, Math.round(3.14 * d * 100) / 100, r * r, Math.round(6.28 * r * 100) / 100], { k: 'expr', e: `3,14 · ${r} · ${r}` }, { hint: 'Säde on puolet halkaisijasta.' }); }
    if (k === 3) { const r = R(1, 25), d = 2 * r; return mc(`Ympyrän halkaisija on ${d} ${u}. Mikä on piiri (π ≈ 3,14)?`, Math.round(3.14 * d * 100) / 100, [Math.round(3.14 * r * 100) / 100, Math.round(3.14 * d * d * 100) / 100, d, Math.round(3.14 * d * 100) / 100 + 1], { k: 'expr', e: `3,14 · ${d}` }, { hint: 'Piiri = π · halkaisija.' }); }
    if (k === 4) { const c = R(2, 15); return mc(P([`Kuution särmä on ${c} ${u}. Mikä on tilavuus?`, `Kuutionmuotoisen laatikon särmä on ${c} ${u}. Kuinka paljon laatikkoon mahtuu?`]), c ** 3, [c * c, 6 * c * c, 12 * c, c * 3], num(c ** 3), { unit: u + '³', hint: 'V = s³.' }); }
    if (k === 5) { const V = a * b * h; return mc(`Suorakulmaisen särmiön tilavuus on ${V} ${u}³, pohjan sivut ${a} ${u} ja ${b} ${u}. Mikä on korkeus?`, h, [V - a - b, a * b, h + 1, V / (a + b)], num(V / (a * b)), { unit: u, hint: 'Korkeus = tilavuus : pohjan ala.' }); }
    if (k === 6) { const A = (a + b) * h; if (A % 2) return null; return mc(P([`Puolisuunnikkaan yhdensuuntaiset sivut ovat ${a} ${u} ja ${b} ${u}, korkeus ${h} ${u}. Mikä on pinta-ala?`, `Laske puolisuunnikkaan ala: yhdensuuntaiset sivut ${a} ${u} ja ${b} ${u}, korkeus ${h} ${u}.`]), A / 2, [A, a * b, (a + b) / 2, a * h], num((a + b) * h / 2), { unit: u + '²', hint: 'A = (a + b) · h / 2.' }); }
    const A2 = a * b; return en(P([`Suorakulmion sivut ovat ${a} ${u} ja ${b} ${u}. Mikä on pinta-ala?`, `Huone on ${a} ${u} × ${b} ${u}. Mikä on lattian pinta-ala?`]), A2, num(a * b), { unit: u + '²', hint: 'A = a · b.' });
  }
  function pythMore() {
    const k = R(0, 7), [p, q, r] = P(TRI), m = R(1, 10), a = p * m, b = q * m, c = r * m, u = P(['cm', 'm', 'dm']);
    const [x, y] = Math.random() < 0.5 ? [a, b] : [b, a];
    if (k === 0) return mc(P([`Suorakulmaisen kolmion kateetit ovat ${x} ${u} ja ${y} ${u}. Kuinka pitkä on hypotenuusa?`, `Laske hypotenuusa, kun kateetit ovat ${x} ${u} ja ${y} ${u}.`]), c, [x + y, x * x + y * y, Math.abs(x - y), c + 1], num(Math.hypot(x, y)), { unit: u, hint: 'c² = a² + b².' });
    if (k === 1) return mc(`Suorakulmion lävistäjä on ${c} ${u} ja toinen sivu ${x} ${u}. Kuinka pitkä on toinen sivu?`, y, [c - x, c + x, Math.round(Math.sqrt(c * c + x * x) * 10) / 10, y + 1], num(Math.sqrt(c * c - x * x)), { unit: u, hint: 'Lävistäjä ja sivut muodostavat suorakulmaisen kolmion.' });
    if (k === 2) { const [n1] = two(); return mc(`${n1} lähtee kotoa, kävelee ${x} m pohjoiseen ja sitten ${y} m itään. Kuinka pitkä matka on takaisin kotiin linnuntietä?`, c, [x + y, Math.abs(x - y), c + 2, x * y], num(Math.hypot(x, y)), { unit: 'm', hint: 'Reitti muodostaa suorakulmaisen kolmion.' }); }
    if (k === 3) return mc(`${x} ${u} korkean seinän yläreunaan nojaa ${c} ${u} pitkä tikas. Kuinka kaukana seinästä tikkaiden alapää on?`, y, [c - x, c + x, Math.round(Math.sqrt(c * c + x * x) * 10) / 10, y + 1], num(Math.sqrt(c * c - x * x)), { unit: u, hint: 'Seinä, maa ja tikas muodostavat suorakulmaisen kolmion.' });
    if (k === 4) { const ok = Math.random() < 0.5, s3 = ok ? c : c + R(1, 4); const ans = ok ? 'kyllä' : 'ei';
      return mc(P([`Onko kolmio, jonka sivut ovat ${x}, ${y} ja ${s3}, suorakulmainen?`, `Toteuttavatko sivut ${x}, ${y} ja ${s3} Pythagoraan lauseen?`]), ans, [ok ? 'ei' : 'kyllä', 'vain jos sivut ovat kokonaislukuja', 'ei voi tietää'], { k: 'isRight', a: x, b: y, c: s3 }, { hint: 'Tarkista, onko a² + b² = c².' }); }
    if (k === 5) return mc(`Suorakulmaisen kolmion kateetti on ${x} ${u} ja hypotenuusa ${c} ${u}. Mikä on toisen kateetin neliö?`, y * y, [c * c + x * x, y, c * c, y * y + 1], num(c * c - x * x), { unit: u + '²', hint: 'b² = c² − a².' });
    if (k === 6) return en(`Kateetit ${x} ja ${y}. Hypotenuusan neliö = ?`, c * c, num(x * x + y * y), { hint: 'c² = a² + b².' });
    return mc(`Neliön sivu on ${x} ${u}. Kuinka pitkä on neliön lävistäjä? (vastaus muodossa a√2)`, `${x}√2`, [`${x}`, `${2 * x}`, `${x}√2 + 1`], { k: 'text', v: `${x}√2` }, { hint: 'Lävistäjä = sivu · √2.' });
  }
  const GEN = {
    kertotaulut, plusmiinus: plusmiinusX, jako, murtoluvut: () => mix(0.5, murMore, murtoluvut), mitat, geometria: () => mix(0.6, geoMore, geometriaX), sanalliset: () => mix(0.75, sanaMore, sanalliset),
    murtoluvut2, desimaalit: () => mix(0.8, desMore, () => (Math.random() < 0.1 ? desimaali4() : desimaalit())), prosentit, negatiiviset: () => mix(0.5, negMore, negatiiviset), potenssit, juuret: () => mix(0.45, juurMore, juuret),
    lausekkeet, yhtalot, yhtaloparit, funktiot, polynomit, pintaalat: () => mix(0.45, pintMore, pintaalat), pythagoras: () => mix(0.45, pythMore, pythagoras), trigonometria: () => mix(0.5, trigMore, trigonometria), joukot: () => mix(0.8, joukMore, joukot),
  };
  // osuus uusista pohjista (loput v3.9-pohjista); pienen pohjan aiheissa uusia enemmän
  const SHARE = { kertotaulut: 0.8, jako: 0.8, murtoluvut: 0.8, mitat: 0.85, geometria: 0.85, potenssit: 0.85, juuret: 0.85, pythagoras: 0.85, trigonometria: 0.85, prosentit: 0.85,
    yhtaloparit: 0.8, pintaalat: 0.85, polynomit: 0.8, funktiot: 0.8, lausekkeet: 0.8, murtoluvut2: 0.8, negatiiviset: 0.8, yhtalot: 0.75, plusmiinus: 0.85, sanalliset: 0.85, desimaalit: 0.85, joukot: 0.85 };
  function genTopic(topic) {
    const g = GEN[topic]; if (!g) return null;
    for (let i = 0; i < 40; i++) {
      let q = null; try { q = g(); } catch (e) { q = null; }
      if (!q || !q.answer || (q.options && (q.options.length !== 4 || new Set(q.options.map(norm)).size !== 4))) continue;
      const ok = check(q); if (ok === false) continue;
      q.meta.v314 = true;
      return q;
    }
    return null;
  }
  H.mathvar = { _raw: (t) => GEN[t](), gen: genTopic, has: (t) => !!GEN[t], share: (t) => SHARE[t] ?? 0.7, check, equiv, evalExpr, numOf, topics: () => Object.keys(GEN), NAMES, ITEMS };
  if (typeof module !== 'undefined' && module.exports) module.exports = H.mathvar;
})();
