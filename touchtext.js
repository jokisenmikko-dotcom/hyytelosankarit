// touchtext.js – 3.14: tabletilla ei koskaan pyydetä painamaan kirjainnäppäintä.
// Kosketustilassa (karkea osoitin, ei havaittua fyysistä näppäimistöä) näppäinvihjeet korvataan ruudun
// kosketusnappien nimillä: "Paina E" → "Paina [Käytä]", "C = kanava" → "[◀ Kanava ▶] = kanava", "Backspace = nouse"
// → "[Nouse] = nouse". Koskee H.keyLabelia, DOM-tekstejä (HUD, ilmoitukset, valikot, kartta, TV) ja canvas-tekstejä
// (TV-kanavat, 3D-kyltit) – kaikki näkyvät vihjelähteet kulkevat näiden kautta.
(function () {
  const H = window.HYYTE;
  if (!H) return;
  const TOUCH_LABEL = {
    jump: 'Hyppy', interact: 'Käytä', fire: 'Ase', swap: 'Vaihda', drift: 'Liuku', eat: 'Syö', run: 'Juokse',
    camera: 'Kamera', camIn: 'Nipistä', camOut: 'Nipistä', camUp: 'Kamera', camDown: 'Kamera', wallet: 'Lompakko', buy: 'Lompakko',
    up: 'Tatti ↑', down: 'Tatti ↓', left: 'Tatti ←', right: 'Tatti →', map: 'Kartta', menu: 'Valikko', stand: 'Nouse',
    back: 'Takaisin', ok: 'OK', confirm: 'OK', cancel: 'Takaisin', channel: '◀ Kanava ▶', sit: 'Käytä', enter: 'Käytä', exit: 'Nouse', pause: 'Valikko',
  };
  const LETTER = { E: 'Käytä', F: 'Ase', G: 'Vaihda', Q: 'Liuku', V: 'Syö', B: 'Lompakko', C: 'Kamera', R: 'Kamera', T: 'Kamera', Z: 'Nipistä', X: 'Nipistä', M: 'Kartta', W: 'Tatti ↑', S: 'Tatti ↓', A: 'Tatti ←', D: 'Tatti →' };
  let kbSeen = false, forced = null;
  window.addEventListener('keydown', (ev) => {
    // Androidin näyttönäppäimistö lähettää usein key='Unidentified' / keyCode 229 – ei lasketa fyysiseksi
    if (!ev.isTrusted || ev.__virtual || !ev.code || ev.key === 'Unidentified' || ev.keyCode === 229) return;
    if (ev.target && /INPUT|TEXTAREA/.test(ev.target.tagName) && ev.target.dataset && ev.target.dataset.soft === '1') return;
    if (!kbSeen) { kbSeen = true; try { cache.clear(); H.emit?.('touchmode', false); } catch (e) {} }
  }, true);
  function coarse() { try { return !!(window.matchMedia && matchMedia('(pointer: coarse)').matches); } catch (e) { return false; } }
  /** Kosketustila: tabletti/puhelin ilman fyysistä näppäimistöä. */
  function anyPad() { try { return (window.HYYTE_PAD?.count?.() || 0) > 0; } catch (e) { return false; } }
  /** Kosketustila tekstimuunnoksille: myös ohjaimet puuttuvat (ohjaimen nappinimet X/Y/B jäävät ennalleen). */
  function touchMode() { if (forced != null) return forced; return coarse() && !kbSeen && !anyPad(); }
  /** Kosketuslaite ilman fyysistä näppäimistöä (ohjain voi olla kytketty). */
  function noKeyboard() { if (forced != null) return forced; return coarse() && !kbSeen; }
  const padOn = (i) => { try { const d = H.devices?.[i] || {}; return d.pad != null && d.pad >= 0 && !!window.HYYTE_PAD?.connected?.(i); } catch (e) { return false; } };

  // ---------- keyLabel ----------
  const orig = H.keyLabel.bind(H);
  H.keyLabel = function (i, action) {
    if (!noKeyboard()) return orig(i, action);
    if (padOn(i)) { try { const P = window.HYYTE_PAD; return P.label(P.padOf(i), action); } catch (e) {} }
    return '[' + (TOUCH_LABEL[action] || LETTER[String(orig(i, action) || '').toUpperCase()] || 'OK') + ']';
  };

  // ---------- tekstimuunnos ----------
  const cache = new Map();
  const L = (k) => '[' + (LETTER[k] || k) + ']';
  const RULES = [
    [/\bC\/←→/g, '[◀ Kanava ▶]'],
    [/\bC(\s*\/\s*[←→◀▶]+)?\s*=\s*(vaihda\s+)?kanava/gi, (m, a, b) => '[◀ Kanava ▶] = ' + (b || '') + 'kanava'],
    [/\b(?:Backspace|Askelpalautin|⌫)(\s*=\s*)nouse(\s+sohvalta)?/gi, (m, eq, so) => '[Nouse]' + eq + 'nouse' + (so || '')],
    [/\b(?:Esc|Escape)(\s*=\s*)(takaisin|poistu|sulje)/gi, (m, eq, w) => '[Takaisin]' + eq + w],
    [/\b(?:Backspace|Askelpalautin)\b/g, '[Takaisin]'],
    [/\b(?:Esc|Escape)\b/g, '[Valikko]'],
    [/\bVälilyönti\b|\bSpace\b/g, '[Hyppy]'],
    [/\b(?:Vasen|Oikea) Shift\b|\bShift\b/g, '[Juokse]'],
    [/\bEnter\b/g, 'OK'],
    [/\bWASD\b/g, 'tatti'],
    [/\b[Nn]uolet\s*\/\s*tatti\b/g, 'tatti'],
    [/\b[Nn]uolinäppäimet\b/g, 'tatti'],
    [/(^|[\s(·,:;–-])([Pp]aina) ([A-Z])(?:\s*\/\s*[A-Z0-9△□○✕]+)?(?![\wÄÖÅäöå])/g, (m, p, w, k) => LETTER[k] ? p + w + ' ' + L(k) : m],
    [/(^|[\s(·,:;–-])([A-Z])(?:\s*\/\s*[A-Z0-9△□○✕↑↓]+)?(\s*=\s*)(?=[A-Za-zÄÖÅäöå🛋📺])/g, (m, p, k, eq) => LETTER[k] ? p + L(k) + eq : m],
    [/(^|·\s*)([BCEFGQVRTZXM])(?:\s*\/\s*([BCEFGQVRTZXM]))? (?=[a-zäöå])/g, (m, p, k, k2) => p + L(k) + (k2 && LETTER[k2] !== LETTER[k] ? '/' + L(k2) : '') + ' '],
    [/\(([A-Z])\)/g, (m, k) => LETTER[k] ? '(' + L(k) + ')' : m],
    [/\b([A-Z])-näppäin(\w*)/g, (m, k, s) => LETTER[k] ? L(k) + '-nappi' + s.replace(/^tä/, 'a').replace(/^ä/, 'a') : m],
  ];
  function touchText(s) {
    if (typeof s !== 'string' || s.length < 2) return s;
    let r = cache.get(s);
    if (r !== undefined) return r;
    r = s;
    for (const [re, to] of RULES) { re.lastIndex = 0; if (re.test(r)) { re.lastIndex = 0; r = r.replace(re, to); } }
    if (cache.size > 3000) cache.clear();
    cache.set(s, r);
    return r;
  }
  H.touchMode = touchMode;
  H.noKeyboard = noKeyboard;
  H.touchText = (s) => (touchMode() ? touchText(s) : s);
  H.touchLabel = (a) => TOUCH_LABEL[a] || a;

  // ---------- canvas (TV-kanavat, kyltit) ----------
  try {
    const P = CanvasRenderingContext2D.prototype, f = P.fillText, sT = P.strokeText;
    P.fillText = function (t, ...a) { return f.call(this, (touchMode() && typeof t === 'string') ? touchText(t) : t, ...a); };
    P.strokeText = function (t, ...a) { return sT.call(this, (touchMode() && typeof t === 'string') ? touchText(t) : t, ...a); };
    const mT = P.measureText;
    P.measureText = function (t) { return mT.call(this, (touchMode() && typeof t === 'string') ? touchText(t) : t); };
  } catch (e) {}

  // ---------- DOM ----------
  const SKIP = /^(SCRIPT|STYLE|INPUT|TEXTAREA|SELECT|OPTION|CODE|PRE)$/;
  function fixNode(n) {
    if (n.nodeType === 3) {
      const p = n.parentElement; if (!p || SKIP.test(p.tagName) || p.closest('[data-no-touchtext]')) return;
      const v = n.data, t = touchText(v); if (t !== v) n.data = t;
    } else if (n.nodeType === 1) {
      if (SKIP.test(n.tagName) || n.closest('[data-no-touchtext]')) return;
      const w = document.createTreeWalker(n, 4); let x; const L2 = [];
      while ((x = w.nextNode())) L2.push(x);
      L2.forEach(fixNode);
      if (n.title) { const t = touchText(n.title); if (t !== n.title) n.title = t; }
    }
  }
  let mo = null;
  function watch() {
    if (mo || !document.body) return;
    mo = new MutationObserver((ms) => {
      if (!touchMode()) return;
      for (const m of ms) {
        if (m.type === 'characterData') fixNode(m.target);
        else m.addedNodes.forEach(fixNode);
      }
    });
    mo.observe(document.body, { subtree: true, childList: true, characterData: true });
    if (touchMode()) fixNode(document.body);
  }
  if (document.body) watch(); else document.addEventListener('DOMContentLoaded', watch);
  H.touchText.refresh = () => { cache.clear(); if (touchMode() && document.body) fixNode(document.body); };
  H.touchText._force = (v) => { forced = v; cache.clear(); if (v && document.body) fixNode(document.body); };
  H.touchText._kbSeen = (v) => { if (v != null) { kbSeen = !!v; cache.clear(); } return kbSeen; };
  H.touchText.raw = touchText;
})();
