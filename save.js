// save.js – 3.7: versioitu tallennuskerros, pysyvä tallennus, vienti/tuonti (yhdistäminen)
// Säilyttää olemassa olevat hyyte-* -avaimet; H.load lukee sekä vanhan että kääretyn muodon.
(function () {
  const H = window.HYYTE;
  const SCHEMA = 1;
  const FORMAT = 'hyytelosankarit-save';
  const PREFIX = 'hyyte-';
  const META_KEY = 'save-index';
  const DEVICE_KEY = 'save-device';
  const ENVELOPE = '_hyyte';
  // Avaimet joita game.js / homes.js lukevat raakana merkkijonona — ei kääritä paikallisesti.
  const RAW = new Set([
    'players', 'devices', 'hunger-min', 'run-kmh', 'arcade', 'dash-diff',
    'rope-color', 'fullscreen', 'save-index', 'save-device',
  ]);
  for (let i = 1; i <= 12; i++) RAW.add('p' + i);

  let deviceId = null;
  let persistState = { status: 'tuntematon', persisted: false, supported: false, tried: false, msg: '' };

  function now() { return Date.now(); }
  function iso(t) { try { return new Date(t || now()).toISOString(); } catch (_) { return '' + (t || now()); } }
  function rawGet(full) { try { return localStorage.getItem(full); } catch (_) { return null; } }
  function rawSet(full, val) { try { localStorage.setItem(full, val); return true; } catch (_) { return false; } }
  function rawRemove(full) { try { localStorage.removeItem(full); } catch (_) {} }

  function isEnvelope(p) {
    return !!(p && typeof p === 'object' && !Array.isArray(p) && p[ENVELOPE] === 1 && 'data' in p);
  }
  function parseRaw(str) {
    if (str == null) return { ok: false, raw: true, data: null };
    try {
      const p = JSON.parse(str);
      if (isEnvelope(p)) return { ok: true, raw: false, data: p.data, updatedAt: p.updatedAt | 0, deviceId: p.deviceId, schemaVersion: p.schemaVersion || 1 };
      return { ok: true, raw: true, data: p, updatedAt: 0 };
    } catch (_) {
      return { ok: true, raw: true, data: str, updatedAt: 0, asString: true };
    }
  }

  function ensureDeviceId() {
    if (deviceId) return deviceId;
    let id = rawGet(PREFIX + DEVICE_KEY);
    if (id && typeof id === 'string' && id.length >= 8 && id.length < 80) {
      deviceId = id;
      return id;
    }
    try { id = (crypto.randomUUID && crypto.randomUUID()) || null; } catch (_) { id = null; }
    if (!id) id = 'dev-' + now().toString(16) + '-' + Math.random().toString(16).slice(2, 10);
    deviceId = id;
    rawSet(PREFIX + DEVICE_KEY, id);
    return id;
  }

  function loadIndex() {
    try {
      const p = JSON.parse(rawGet(PREFIX + META_KEY) || 'null');
      if (p && typeof p === 'object' && p.keys && typeof p.keys === 'object') return p;
    } catch (_) {}
    return { schemaVersion: SCHEMA, deviceId: ensureDeviceId(), keys: {} };
  }
  function storeIndex(idx) {
    idx.schemaVersion = SCHEMA;
    idx.deviceId = ensureDeviceId();
    idx.updatedAt = now();
    rawSet(PREFIX + META_KEY, JSON.stringify(idx));
  }
  function touchMeta(shortKey, updatedAt, wrapped) {
    const idx = loadIndex();
    const prev = idx.keys[shortKey] || {};
    idx.keys[shortKey] = {
      updatedAt: updatedAt || now(),
      wrapped: wrapped != null ? wrapped : !!prev.wrapped,
      deviceId: ensureDeviceId(),
    };
    storeIndex(idx);
  }

  function unwrapLoad(key, def) {
    const str = rawGet(PREFIX + key);
    if (str == null) return def;
    const p = parseRaw(str);
    if (!p.ok) return def;
    return p.data === undefined ? def : p.data;
  }
  function wrapSave(key, val) {
    const at = now();
    const wrap = !RAW.has(key);
    if (wrap) {
      const rec = { [ENVELOPE]: 1, schemaVersion: SCHEMA, updatedAt: at, deviceId: ensureDeviceId(), data: val };
      if (!rawSet(PREFIX + key, JSON.stringify(rec))) return false;
    } else {
      const out = typeof val === 'string' ? val : JSON.stringify(val);
      if (!rawSet(PREFIX + key, out)) return false;
    }
    touchMeta(key, at, wrap);
    return true;
  }

  // --- kääri H.save / H.load (api.js on jo ladattu) ---
  function installHooks() {
    if (!H || H._saveLayer) return;
    H.load = function (key, def) { try { return unwrapLoad(key, def); } catch (_) { return def; } };
    H.save = function (key, val) { try { wrapSave(key, val); } catch (_) {} };
    H._saveLayer = true;
  }

  function listHyyteKeys() {
    const out = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(PREFIX)) out.push(k);
      }
    } catch (_) {}
    return out.sort();
  }

  function shortOf(full) { return full.startsWith(PREFIX) ? full.slice(PREFIX.length) : full; }

  function migrateAll() {
    const notes = [];
    ensureDeviceId();
    const idx = loadIndex();
    const keys = listHyyteKeys();
    for (const full of keys) {
      const short = shortOf(full);
      if (short === META_KEY || short === DEVICE_KEY) continue;
      const str = rawGet(full);
      if (str == null) continue;
      const p = parseRaw(str);
      if (!p.ok) continue;
      const already = isEnvelope((() => { try { return JSON.parse(str); } catch (_) { return null; } })());
      if (!already && !RAW.has(short) && !p.asString) {
        // Kääri vanha JSON-arvo, data säilyy samana H.loadille.
        const at = (idx.keys[short] && idx.keys[short].updatedAt) || now();
        const rec = { [ENVELOPE]: 1, schemaVersion: SCHEMA, updatedAt: at, deviceId: ensureDeviceId(), data: p.data };
        if (rawSet(full, JSON.stringify(rec))) {
          notes.push(short);
          touchMeta(short, at, true);
        }
      } else {
        const at = p.updatedAt || (idx.keys[short] && idx.keys[short].updatedAt) || now();
        if (!idx.keys[short]) touchMeta(short, at, already);
      }
    }
    const idx2 = loadIndex();
    idx2.schemaVersion = SCHEMA;
    idx2.migratedAt = now();
    storeIndex(idx2);
    return { migrated: notes, schemaVersion: SCHEMA, deviceId: ensureDeviceId(), n: keys.length };
  }

  function kindOf(key) {
    if (key === 'stats') return 'stats';
    if (key === 'names') return 'names';
    if (/^money-p\d+$/.test(key)) return 'money';
    if (/^wallet-x-p\d+$/.test(key)) return 'wallet';
    if (/^bag-p\d+$/.test(key)) return 'bag';
    if (/^shop-p\d+$/.test(key)) return 'shop';
    if (/^home-p\d+$/.test(key)) return 'home';
    if (/^fridge-p\d+$/.test(key) || /^cookshelf-p\d+$/.test(key)) return 'kitchen';
    if (/^palikka-p\d+$/.test(key)) return 'palikka-inv';
    if (key === 'palikka-maailma-v22') return 'world';
    if (key === 'village-chest') return 'chest';
    if (/^p\d+$/.test(key) || key === 'devices' || key === 'players') return 'setup';
    if (key === 'tvgames' || key === 'math' || key === 'ristinolla') return 'tvgames';
    return 'settings';
  }

  function recordOf(short) {
    const str = rawGet(PREFIX + short);
    if (str == null) return null;
    const p = parseRaw(str);
    if (!p.ok) return null;
    const idx = loadIndex();
    const meta = idx.keys[short] || {};
    return {
      key: short,
      kind: kindOf(short),
      updatedAt: p.updatedAt || meta.updatedAt || 0,
      deviceId: p.deviceId || meta.deviceId || ensureDeviceId(),
      schemaVersion: p.schemaVersion || SCHEMA,
      data: p.data,
    };
  }

  function exportData() {
    migrateAll();
    const recs = {};
    for (const full of listHyyteKeys()) {
      const short = shortOf(full);
      if (short === META_KEY) continue;
      if (short === DEVICE_KEY) continue;
      const r = recordOf(short);
      if (r) recs[short] = r;
    }
    return {
      format: FORMAT,
      schemaVersion: SCHEMA,
      exportedAt: iso(now()),
      deviceId: ensureDeviceId(),
      records: recs,
    };
  }

  function maxNum(a, b) {
    const x = Number(a), y = Number(b);
    const xf = Number.isFinite(x) ? x : 0, yf = Number.isFinite(y) ? y : 0;
    return xf >= yf ? (Number.isFinite(x) ? a : xf) : (Number.isFinite(y) ? b : yf);
  }
  function minPos(a, b) {
    const xs = [a, b].map(Number).filter(n => Number.isFinite(n) && n > 0);
    if (!xs.length) return a || b || 0;
    return Math.min(...xs);
  }
  function unionArr(a, b, cap) {
    const out = [];
    const seen = new Set();
    for (const x of [].concat(Array.isArray(a) ? a : [], Array.isArray(b) ? b : [])) {
      const k = typeof x === 'string' || typeof x === 'number' ? String(x) : JSON.stringify(x);
      if (seen.has(k)) continue;
      seen.add(k);
      out.push(x);
      if (cap && out.length >= cap) break;
    }
    return out;
  }

  function mergeStats(local, inc) {
    if (!local) return { data: inc, changes: ['tilastot (uudet)'] };
    if (!inc) return { data: local, changes: [] };
    const lp = (local.players && typeof local.players === 'object') ? local.players : {};
    const ip = (inc.players && typeof inc.players === 'object') ? inc.players : {};
    const names = new Set([...Object.keys(lp), ...Object.keys(ip)]);
    const players = {};
    const changes = [];
    const scoreFields = ['games', 'playSec', 'earned', 'spent', 'bestSession', 'food', 'help', 'walk', 'drive', 'jobFail'];
    for (const k of names) {
      const a = lp[k], b = ip[k];
      if (a && !b) { players[k] = a; continue; }
      if (b && !a) { players[k] = b; changes.push((b.name || k) + ' (uusi pelaaja)'); continue; }
      const r = Object.assign({}, a);
      let bumped = false;
      for (const f of scoreFields) {
        const v = maxNum(a[f], b[f]);
        if (v !== a[f]) bumped = true;
        r[f] = v;
      }
      r.jobs = Object.assign({}, a.jobs || {});
      for (const j of Object.keys(Object.assign({}, a.jobs || {}, b.jobs || {}))) {
        r.jobs[j] = maxNum((a.jobs || {})[j], (b.jobs || {})[j]);
      }
      r.mine = Object.assign({}, a.mine || {});
      for (const j of Object.keys(Object.assign({}, a.mine || {}, b.mine || {}))) r.mine[j] = maxNum((a.mine || {})[j], (b.mine || {})[j]);
      r.kikka = Object.assign({}, a.kikka || {});
      const kb = b.kikka || {}, ka = a.kikka || {};
      for (const j of Object.keys(Object.assign({}, ka, kb))) {
        if (j === 'bestLap') r.kikka[j] = minPos(ka[j], kb[j]);
        else r.kikka[j] = maxNum(ka[j], kb[j]);
      }
      r.duel = Object.assign({}, a.duel || {});
      const db = b.duel || {}, da = a.duel || {};
      for (const j of Object.keys(Object.assign({}, da, db))) {
        if (j === 'hist') r.duel.hist = unionArr(da.hist, db.hist, 20);
        else r.duel[j] = maxNum(da[j], db[j]);
      }
      r.math = Object.assign({}, a.math || {});
      const mb = b.math || {}, ma = a.math || {};
      const mathNums = ['points', 'tests', 'lessons', 'correct', 'streak', 'bestStreak', 'perfect'];
      for (const j of mathNums) r.math[j] = maxNum(ma[j], mb[j]);
      r.math.badges = unionArr(ma.badges, mb.badges, 40);
      r.math.topics = Object.assign({}, ma.topics || {});
      const tKeys = new Set([...Object.keys(ma.topics || {}), ...Object.keys(mb.topics || {})]);
      for (const tk of tKeys) {
        const ta = (ma.topics || {})[tk] || {}, tb = (mb.topics || {})[tk] || {};
        r.math.topics[tk] = { lessons: maxNum(ta.lessons, tb.lessons), tests: maxNum(ta.tests, tb.tests), best: maxNum(ta.best, tb.best), attempts: maxNum(ta.attempts, tb.attempts) };
      }
      r.first = Math.min(a.first || b.first || now(), b.first || a.first || now());
      r.last = Math.max(a.last || 0, b.last || 0);
      if (b.name && b.name !== a.name && (!a.name || /^Pelaaja\s+\d+$/.test(a.name))) r.name = b.name;
      else r.name = a.name || b.name;
      players[k] = r;
      if (bumped) changes.push((r.name || k) + ': parhaat tulokset säilytetty');
    }
    return { data: { v: Math.max(local.v || 1, inc.v || 1), players }, changes };
  }

  function mergeByKind(kind, local, inc, locAt, incAt) {
    const changes = [];
    if (inc == null) return { data: local, changes };
    if (local == null) return { data: inc, changes: ['lisätty'] };
    if (kind === 'stats') return mergeStats(local, inc);
    if (kind === 'names') {
      const a = Array.isArray(local) ? local.slice() : [];
      const b = Array.isArray(inc) ? inc.slice() : [];
      const n = Math.max(12, a.length, b.length);
      const out = [];
      const def = /^Pelaaja\s+\d+$/;
      for (let i = 0; i < n; i++) {
        const x = a[i], y = b[i];
        if (y && (!x || def.test(x)) && !def.test(String(y))) { out[i] = y; changes.push('nimi ' + (i + 1)); }
        else if (x && y && x !== y && incAt > locAt && !def.test(String(y))) { out[i] = y; changes.push('nimi ' + (i + 1)); }
        else out[i] = x || y || '';
      }
      return { data: out, changes };
    }
    if (kind === 'money') {
      const v = maxNum(local, inc);
      if (v !== local) changes.push('raha ' + local + ' → ' + v);
      return { data: v, changes };
    }
    if (kind === 'wallet') {
      const out = Object.assign({}, local, inc);
      out.piggy = maxNum(local.piggy, inc.piggy);
      out.stickers = unionArr(local.stickers, inc.stickers, 12);
      out.receipts = unionArr(local.receipts, inc.receipts, 8);
      out.card = !!(local.card || inc.card);
      if (inc.photo && (!local.photo || local.photo === '👨‍👩‍👧‍👦') && inc.photo !== local.photo) out.photo = inc.photo;
      else out.photo = local.photo || inc.photo;
      out.piggyT = maxNum(local.piggyT, inc.piggyT);
      if (out.piggy !== local.piggy) changes.push('possu ' + (local.piggy | 0) + ' → ' + out.piggy);
      return { data: out, changes };
    }
    if (kind === 'bag') {
      const hunger = maxNum(local.hunger, inc.hunger);
      const bag = unionArr(local.bag, inc.bag, 40);
      if (bag.length !== (local.bag || []).length) changes.push('reppu');
      return { data: { hunger, bag }, changes };
    }
    if (kind === 'shop') {
      const out = Object.assign({}, local);
      for (const k of Object.keys(inc || {})) {
        if (Array.isArray(inc[k])) out[k] = unionArr(local[k], inc[k], 80);
        else if (typeof inc[k] === 'number') out[k] = maxNum(local[k], inc[k]);
        else if (out[k] == null) out[k] = inc[k];
      }
      changes.push('kauppa');
      return { data: out, changes };
    }
    if (kind === 'home') {
      const chest = unionArr(local.chest, inc.chest, 30);
      if (chest.length !== (local.chest || []).length) changes.push('kodin arkku');
      return { data: Object.assign({}, local, inc, { chest }), changes };
    }
    if (kind === 'kitchen') {
      const items = unionArr(local.items, inc.items, 40);
      if (items.length !== (local.items || []).length) changes.push('keittiö');
      return { data: Object.assign({}, local, inc, { items }), changes };
    }
    if (kind === 'palikka-inv') {
      const out = Object.assign({}, local);
      for (const k of Object.keys(inc || {})) {
        if (typeof inc[k] === 'number') out[k] = maxNum(local[k], inc[k]);
        else if (out[k] == null) out[k] = inc[k];
      }
      changes.push('palikkareppu');
      return { data: out, changes };
    }
    if (kind === 'world') {
      const ld = (local && local.d) ? String(local.d).length : 0;
      const id = (inc && inc.d) ? String(inc.d).length : 0;
      const takeInc = incAt > locAt || (incAt === locAt && id > ld);
      if (takeInc) changes.push('Palikkamaan maailma (uudempi tai laajempi)');
      return { data: takeInc ? inc : local, changes };
    }
    if (kind === 'chest') {
      const items = unionArr(local, inc, 40);
      if (items.length !== (Array.isArray(local) ? local.length : 0)) changes.push('kylän arkku');
      return { data: items, changes };
    }
    if (kind === 'tvgames') {
      const out = Object.assign({}, local || {});
      for (const k of Object.keys(inc || {})) {
        if (k === 'math') continue;
        if (typeof inc[k] === 'number') out[k] = maxNum(local && local[k], inc[k]);
        else if (out[k] == null) out[k] = inc[k];
      }
      const lm = (local && local.math && typeof local.math === 'object') ? local.math : {};
      const im = (inc && inc.math && typeof inc.math === 'object') ? inc.math : {};
      if (lm.seen || im.seen || Object.keys(lm).length || Object.keys(im).length) {
        const seenL = (lm.seen && typeof lm.seen === 'object') ? lm.seen : {};
        const seenI = (im.seen && typeof im.seen === 'object') ? im.seen : {};
        const seen = {};
        const players = new Set(Object.keys(seenL).concat(Object.keys(seenI)));
        for (const p of players) {
          seen[p] = {};
          const a = seenL[p] && typeof seenL[p] === 'object' ? seenL[p] : {};
          const b = seenI[p] && typeof seenI[p] === 'object' ? seenI[p] : {};
          const topics = new Set(Object.keys(a).concat(Object.keys(b)));
          for (const tp of topics) {
            const arrA = Array.isArray(a[tp]) ? a[tp] : [];
            const arrB = Array.isArray(b[tp]) ? b[tp] : [];
            const outArr = arrA.slice();
            const have = new Set(outArr);
            for (const key of arrB) {
              if (!have.has(key)) { outArr.push(key); have.add(key); }
            }
            seen[p][tp] = outArr.slice(-120);
          }
        }
        out.math = Object.assign({}, lm, im, { seen });
        if (players.size) changes.push('matikkapelin nähdyt kysymykset');
      }
      return { data: out, changes: changes.length ? changes : [] };
    }
    // settings / setup: uudempi voittaa, ei pyyhitä puuttuvia
    if (incAt >= locAt) {
      changes.push('asetus päivitetty');
      return { data: inc, changes };
    }
    return { data: local, changes: [] };
  }

  function validate(obj) {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
      return { ok: false, error: 'Tiedosto ei ole kelvollinen tallenne (odotettiin JSON-oliota).' };
    }
    if (obj.format && obj.format !== FORMAT) {
      return { ok: false, error: 'Tiedosto ei ole Hyytelösankarit-tallennetiedosto (format).' };
    }
    let records = obj.records;
    if (!records && obj.stats) {
      // kevyt vanha muoto
      records = {};
      for (const [k, v] of Object.entries(obj)) {
        if (k === 'format' || k === 'schemaVersion' || k === 'exportedAt' || k === 'deviceId') continue;
        records[k] = { key: k, kind: kindOf(k), updatedAt: obj.exportedAt ? Date.parse(obj.exportedAt) || 0 : 0, data: v };
      }
    }
    if (!records || typeof records !== 'object' || Array.isArray(records)) {
      return { ok: false, error: 'Tiedostosta puuttuu records-osio, eikä sitä voi lukea.' };
    }
    const keys = Object.keys(records);
    if (!keys.length) return { ok: false, error: 'Tiedostossa ei ole yhtään tallennetta.' };
    for (const k of keys) {
      const r = records[k];
      if (!r || typeof r !== 'object' || !('data' in r)) {
        return { ok: false, error: 'Tallenne "' + k + '" on viallinen (data puuttuu).' };
      }
    }
    const ver = Number(obj.schemaVersion);
    if (obj.schemaVersion != null && Number.isFinite(ver) && ver > SCHEMA) {
      return { ok: false, error: 'Tiedosto on uudempaa muotoa (v' + ver + ') kuin tämä peli (v' + SCHEMA + '). Päivitä peli ja yritä uudelleen.' };
    }
    return { ok: true, records, schemaVersion: Number.isFinite(ver) ? ver : 0, deviceId: obj.deviceId || null };
  }

  function migrateIncoming(obj) {
    // Tulevat skeemat: ketjuta tähän (v1 → v2 …). Nyt vain täydennetään puuttuvat kentät.
    const v = validate(obj);
    if (!v.ok) return v;
    const recs = {};
    for (const [k, r] of Object.entries(v.records)) {
      recs[k] = {
        key: r.key || k,
        kind: r.kind || kindOf(k),
        updatedAt: r.updatedAt | 0,
        deviceId: r.deviceId || obj.deviceId || null,
        schemaVersion: r.schemaVersion || v.schemaVersion || 1,
        data: r.data,
      };
    }
    return { ok: true, records: recs, schemaVersion: v.schemaVersion, deviceId: v.deviceId };
  }

  function applyToRuntime() {
    try { H.stats && H.stats.reload && H.stats.reload(); } catch (_) {}
    try {
      if (H.money && typeof H.money.set === 'function') {
        for (let i = 0; i < 12; i++) {
          const n = unwrapLoad('money-p' + (i + 1), null);
          if (n != null) H.money.set(i, n | 0);
        }
      }
    } catch (_) {}
  }

  function importRecords(incoming, opts) {
    opts = opts || {};
    const mig = migrateIncoming(incoming);
    if (!mig.ok) return mig;
    const summary = [];
    let nMerge = 0, nNew = 0, nKeep = 0;
    for (const [k, rec] of Object.entries(mig.records)) {
      if (k === META_KEY || k === DEVICE_KEY) continue;
      const localRec = recordOf(k);
      const kind = rec.kind || kindOf(k);
      if (!localRec) {
        wrapSave(k, rec.data);
        // RAW-avaimet: wrapSave kirjoittaa raakana
        touchMeta(k, rec.updatedAt || now(), !RAW.has(k));
        nNew++;
        summary.push('Uusi: ' + k);
        continue;
      }
      const merged = mergeByKind(kind, localRec.data, rec.data, localRec.updatedAt || 0, rec.updatedAt || 0);
      const at = Math.max(localRec.updatedAt || 0, rec.updatedAt || 0, now());
      wrapSave(k, merged.data);
      touchMeta(k, at, !RAW.has(k));
      if (merged.changes && merged.changes.length) {
        nMerge++;
        summary.push(...merged.changes);
      } else nKeep++;
    }
    applyToRuntime();
    const lines = [];
    lines.push('Tuonti onnistui. Vanhoja tuloksia ei pyyhitty – parhaat säilytettiin.');
    if (nNew) lines.push('Uusia tietoja: ' + nNew + '.');
    if (nMerge) lines.push('Yhdistettyjä tietoja: ' + nMerge + '.');
    if (nKeep) lines.push('Ennallaan: ' + nKeep + '.');
    if (summary.length) {
      const uniq = [];
      for (const s of summary) if (uniq.indexOf(s) < 0) uniq.push(s);
      lines.push('Yhteenveto: ' + uniq.slice(0, 12).join('; ') + (uniq.length > 12 ? '…' : ''));
    }
    return { ok: true, nNew, nMerge, nKeep, summary, text: lines.join(' ') };
  }

  function importFromText(text) {
    if (text == null || !String(text).trim()) {
      return { ok: false, error: 'Teksti on tyhjä. Liitä tallennetiedoston sisältö tai valitse tiedosto.' };
    }
    let obj;
    try { obj = JSON.parse(String(text)); }
    catch (e) { return { ok: false, error: 'Teksti ei ole kelvollista JSONia. Tarkista, että kopioit koko tiedoston.' }; }
    return importRecords(obj);
  }

  function finlandDate(d) {
    const dt = d || new Date();
    try {
      const parts = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Helsinki', year: 'numeric', month: '2-digit', day: '2-digit' }).format(dt);
      return parts; // YYYY-MM-DD
    } catch (_) {
      const y = dt.getFullYear(), m = String(dt.getMonth() + 1).padStart(2, '0'), day = String(dt.getDate()).padStart(2, '0');
      return y + '-' + m + '-' + day;
    }
  }
  function exportFilename() { return 'hyytelosankarit_tulokset_' + finlandDate() + '.json'; }
  function exportJson() { return JSON.stringify(exportData(), null, 2); }

  function isIOSLike() {
    const ua = navigator.userAgent || '';
    const iOS = /iPad|iPhone|iPod/.test(ua);
    const iPadOS = navigator.platform === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1;
    return iOS || iPadOS;
  }

  function downloadText(filename, text) {
    try {
      const blob = new Blob([text], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.rel = 'noopener';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { try { URL.revokeObjectURL(url); a.remove(); } catch (_) {} }, 2000);
      return { ok: true, usedDownload: true, likelyFailed: isIOSLike() };
    } catch (e) {
      return { ok: false, usedDownload: false, error: e.message };
    }
  }

  function copyText(text) {
    return new Promise((resolve) => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => resolve(true), () => resolve(fallback()));
      } else resolve(fallback());
      function fallback() {
        try {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.setAttribute('readonly', '');
          ta.style.cssText = 'position:fixed;left:-9999px;top:0';
          document.body.appendChild(ta);
          ta.select();
          const ok = document.execCommand('copy');
          ta.remove();
          return ok;
        } catch (_) { return false; }
      }
    });
  }

  function refreshStatusEl() {
    try {
      const el = document.getElementById('hyyte-persist-status');
      if (el) { el.dataset.status = persistState.status; el.innerHTML = persistLabel() + '<br><small>' + (persistState.msg || '') + '</small>'; }
    } catch (_) {}
  }
  async function requestPersist() {
    const r = await requestPersistInner();
    refreshStatusEl();
    return r;
  }
  async function requestPersistInner() {
    persistState.tried = true;
    const stor = navigator.storage;
    if (!stor || typeof stor.persist !== 'function') {
      persistState.supported = false;
      persistState.status = 'ei-tuettu';
      persistState.msg = 'Tämä selain ei tue pysyvää tallennusta. Vie tulokset tiedostoksi varmuuden vuoksi.';
      return persistState;
    }
    persistState.supported = true;
    try {
      const already = stor.persisted ? await stor.persisted() : false;
      if (already) {
        persistState.persisted = true;
        persistState.status = 'pysyva';
        persistState.msg = 'Pysyvä tallennus tällä laitteella on käytössä. Tulokset säilyvät täällä, vaikka levy täyttyisi.';
        return persistState;
      }
      const ok = await stor.persist();
      persistState.persisted = !!ok;
      persistState.status = ok ? 'pysyva' : 'valiaikainen';
      persistState.msg = ok
        ? 'Pysyvä tallennus tällä laitteella on käytössä. Tulokset säilyvät täällä, vaikka levy täyttyisi.'
        : 'Selain saa tallentaa tulokset tälle laitteelle, mutta se voi joskus tyhjentää ne. Vie tulokset tiedostoksi varmuuden vuoksi.';
      return persistState;
    } catch (e) {
      persistState.status = 'valiaikainen';
      persistState.msg = 'Pysyvää tallennusta ei voitu varmistaa. Vie tulokset tiedostoksi varmuuden vuoksi.';
      return persistState;
    }
  }

  function persistLabel() {
    if (persistState.status === 'pysyva') return '✅ Pysyvä tallennus tällä laitteella';
    if (persistState.status === 'ei-tuettu') return 'ℹ️ Pysyvä tallennus ei ole tuettu tässä selaimessa';
    if (persistState.status === 'valiaikainen') return '⚠️ Tallennus tällä laitteella (selain voi joskus tyhjentää)';
    return '⏳ Selvitetään tallennuksen tilaa…';
  }

  // ---------- Asetukset-UI ----------
  function ensureCss() {
    if (document.getElementById('hyyte-save-css')) return;
    const s = document.createElement('style');
    s.id = 'hyyte-save-css';
    s.textContent = `
      .hyyte-asetukset{max-width:720px;margin:16px auto;background:#102430;border:3px solid #f6c445;border-radius:18px;color:#fff6e8;padding:0}
      .hyyte-asetukset>summary{cursor:pointer;font:900 18px system-ui,sans-serif;padding:14px 18px;list-style:none}
      .hyyte-asetukset>summary::-webkit-details-marker{display:none}
      .hyyte-asetukset .as-body{padding:0 18px 18px;display:flex;flex-direction:column;gap:10px}
      .hyyte-asetukset p{margin:0;font:600 14px/1.45 system-ui,sans-serif}
      .hyyte-asetukset .as-status{background:#1b3a4a;border-radius:12px;padding:10px 12px;border:2px solid #3aa0ff}
      .hyyte-asetukset .as-row{display:flex;flex-wrap:wrap;gap:8px}
      .hyyte-asetukset button,.hyyte-asetukset label.as-btn{flex:1 1 180px;min-height:48px;padding:10px 14px;border-radius:12px;border:2px solid #3aa0ff;background:#1b3a4a;color:#fff;font:800 16px system-ui,sans-serif;cursor:pointer;text-align:center}
      .hyyte-asetukset button.primary{background:#f6c445;color:#102430;border-color:#f6c445}
      .hyyte-asetukset textarea{width:100%;min-height:120px;border-radius:12px;border:2px solid #3aa0ff;background:#0b1a22;color:#fff6e8;padding:10px;font:13px/1.4 ui-monospace,monospace;box-sizing:border-box}
      .hyyte-asetukset .as-msg{padding:10px 12px;border-radius:12px;font-weight:700}
      .hyyte-asetukset .as-msg.ok{background:#2b8a3e;color:#fff}
      .hyyte-asetukset .as-msg.err{background:#c92a2a;color:#fff}
      .hyyte-save-modal{position:fixed;inset:0;z-index:90;background:rgba(8,18,28,.62);display:flex;align-items:center;justify-content:center;padding:16px}
      .hyyte-save-modal .card{background:#102430;border:3px solid #f6c445;border-radius:18px;max-width:640px;width:94%;color:#fff6e8;padding:18px;max-height:80vh;overflow:auto}
      .hyyte-save-modal h3{margin:0 0 10px;text-align:center}
      .hyyte-save-modal button{min-height:48px;margin-top:10px;width:100%;border-radius:12px;border:2px solid #f6c445;background:#f6c445;color:#102430;font:800 16px system-ui;cursor:pointer}
    `;
    document.head.appendChild(s);
  }

  function showModal(title, body, extra) {
    document.getElementById('hyyte-save-modal')?.remove();
    const wrap = document.createElement('div');
    wrap.id = 'hyyte-save-modal';
    wrap.className = 'hyyte-save-modal';
    wrap.innerHTML = `<div class="card" role="dialog" aria-modal="true" aria-label="${title}">
      <h3>${title}</h3>
      <div class="as-body">${body}</div>
      ${extra || ''}
      <button type="button" data-close>OK</button>
    </div>`;
    document.body.appendChild(wrap);
    const close = () => wrap.remove();
    wrap.querySelector('[data-close]').addEventListener('click', close);
    wrap.addEventListener('click', (e) => { if (e.target === wrap) close(); });
    wrap.querySelector('[data-close]').focus();
    return wrap;
  }

  function attachLobby(root) {
    if (!root) return;
    ensureCss();
    let host = root.querySelector('#hyyte-asetukset-host');
    if (!host) {
      host = document.createElement('div');
      host.id = 'hyyte-asetukset-host';
      const foot = root.querySelector('.lobby-foot');
      const hook = foot || root.querySelector('.scores') || root.querySelector('.lobby18') || root.querySelector('h1');
      if (foot) foot.appendChild(host);
      else if (hook && hook.parentNode) hook.parentNode.insertBefore(host, hook.nextSibling);
      else root.appendChild(host);
    }
    renderSettings(host);
  }

  function renderSettings(host) {
    const st = persistState;
    host.innerHTML = `
      <details class="hyyte-asetukset" id="hyyte-asetukset" open>
        <summary>⚙️ Asetukset – tulokset tällä laitteella</summary>
        <div class="as-body">
          <p>Tulokset tallentuvat tähän selaimeen ja tähän osoitteeseen. Tietokoneen tiedostosta (<code>file://</code>) avattu peli ja GitHub-sivu ovat eri paikkoja, joten tulokset eivät siirry itsestään. Voit viedä ne tiedostoksi ja tuoda tänne.</p>
          <div class="as-status" id="hyyte-persist-status" data-status="${st.status}">${persistLabel()}<br><small>${st.msg || ''}</small></div>
          <div class="as-row">
            <button type="button" class="primary" data-act="export" id="hyyte-vie-tulokset">📤 Vie tulokset</button>
            <button type="button" data-act="import-file" id="hyyte-tuo-tulokset">📥 Tuo tulokset (tiedosto)</button>
            <button type="button" data-act="import-paste">📋 Tuo liittämällä teksti</button>
            <button type="button" data-act="repersist">🔒 Pyydä pysyvää tallennusta</button>
          </div>
          <input type="file" accept="application/json,.json,text/plain" id="hyyte-import-file" hidden>
          <div id="hyyte-save-msg" hidden></div>
          <div id="hyyte-save-fallback" hidden>
            <p>Jos lataus ei alkanut (esim. iPhone tai iPad), kopioi teksti tai tallenna se itse:</p>
            <textarea id="hyyte-export-text" readonly></textarea>
            <div class="as-row"><button type="button" class="primary" data-act="copy">Kopioi leikepöydälle</button></div>
          </div>
          <div id="hyyte-import-paste" hidden>
            <p>Liitä tallennetiedoston teksti alle ja paina Tuo.</p>
            <textarea id="hyyte-import-text" placeholder="{ … }"></textarea>
            <div class="as-row"><button type="button" class="primary" data-act="import-text">Tuo teksti</button></div>
          </div>
        </div>
      </details>`;
    const $ = (s) => host.querySelector(s);
    const msg = (ok, text) => {
      const el = $('#hyyte-save-msg');
      el.hidden = false;
      el.className = 'as-msg ' + (ok ? 'ok' : 'err');
      el.textContent = text;
    };
    $('#hyyte-import-file').addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        const res = importFromText(String(reader.result || ''));
        msg(!!res.ok, res.ok ? res.text : res.error);
        showModal(res.ok ? 'Tuonti onnistui' : 'Tuonti ei onnistunut', `<p>${res.ok ? res.text : res.error}</p>`);
        try { H.lobbyExtras && document.querySelector('.lobby') && H.lobbyExtras(document.querySelector('.lobby')); } catch (_) {}
      };
      reader.onerror = () => msg(false, 'Tiedostoa ei voitu lukea.');
      reader.readAsText(f);
    });
    host.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      const act = btn.dataset.act;
      if (act === 'export') {
        const text = exportJson();
        const fn = exportFilename();
        const dl = downloadText(fn, text);
        const fb = $('#hyyte-save-fallback');
        $('#hyyte-export-text').value = text;
        const needFb = !dl.ok || dl.likelyFailed;
        fb.hidden = !needFb;
        msg(true, needFb
          ? 'Jos tiedosto ei latautunut, kopioi alla oleva teksti talteen (tiedostonimi: ' + fn + ').'
          : 'Tulokset ladattiin tiedostona ' + fn + '. Voit myös kopioida tekstin alta, jos lataus ei näy.');
        if (!needFb) fb.hidden = false; // tarjoa kopio silti
      } else if (act === 'copy') {
        const text = $('#hyyte-export-text').value || exportJson();
        const ok = await copyText(text);
        msg(ok, ok ? 'Teksti kopioitiin leikepöydälle.' : 'Kopiointi ei onnistunut. Valitse teksti ja kopioi itse.');
      } else if (act === 'import-file') {
        $('#hyyte-import-file').click();
      } else if (act === 'import-paste') {
        $('#hyyte-import-paste').hidden = false;
        $('#hyyte-import-text').focus();
      } else if (act === 'import-text') {
        const res = importFromText($('#hyyte-import-text').value);
        msg(!!res.ok, res.ok ? res.text : res.error);
        showModal(res.ok ? 'Tuonti onnistui' : 'Tuonti ei onnistunut', `<p>${res.ok ? res.text : res.error}</p>`);
        try { H.lobbyExtras && document.querySelector('.lobby') && H.lobbyExtras(document.querySelector('.lobby')); } catch (_) {}
      } else if (act === 'repersist') {
        await requestPersist();
        renderSettings(host);
      }
    });
  }

  // Käynnistys
  installHooks();
  ensureDeviceId();
  try { migrateAll(); } catch (e) { console.warn('save migrate', e); }
  requestPersist();
  document.addEventListener('click', function once() {
    document.removeEventListener('click', once, true);
    requestPersist();
  }, true);

  const api = {
    schemaVersion: SCHEMA,
    format: FORMAT,
    deviceId: () => ensureDeviceId(),
    persistState: () => Object.assign({}, persistState),
    persistLabel,
    requestPersist,
    migrate: migrateAll,
    kindOf,
    exportData,
    exportJson,
    exportFilename,
    downloadExport: () => {
      const text = exportJson();
      const fn = exportFilename();
      const dl = downloadText(fn, text);
      return Object.assign({ filename: fn, text }, dl);
    },
    copyText,
    importFromObject: importRecords,
    importFromText,
    validate: (o) => validate(o),
    mergeByKind,
    attachLobby,
    applyToRuntime,
    listKeys: () => listHyyteKeys().map(shortOf),
    recordOf,
  };
  H.saveGame = api;
  H.define?.('saveGame', api);
})();
