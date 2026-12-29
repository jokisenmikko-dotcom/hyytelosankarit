// version.js – 3.16: pelin versionumero yhdestä paikasta. Julkaisussa muutetaan vain tämä tiedosto
// (sw.js CACHE = 'hyyte-v' + tämä). Alkuvalikko, otsikko ja H.version lukevat tämän.
(function () {
  const V = '3.23.1';
  window.HYYTE_VERSION = V;
  const apply = () => {
    try { document.title = 'Hyytelösankarit ' + V; } catch (e) {}
    try { if (window.HYYTE) { window.HYYTE.version = V; if (window.HYYTE.ui) window.HYYTE.ui.version = V; } } catch (e) {}
    try {
      document.querySelectorAll('[data-game-version]').forEach((el) => { if (el.textContent !== V) el.textContent = V; });
      const sm = document.querySelector('#release-notes-details > summary');
      if (sm && sm.textContent !== `📝 Julkaisutiedot – versio ${V}`) sm.textContent = `📝 Julkaisutiedot – versio ${V}`;
      const foot = document.querySelector('.lobby-foot');
      if (foot && !foot.querySelector('.game-version')) {
        const b = document.createElement('div'); b.className = 'game-version'; b.dataset.gameVersion = '';
        b.textContent = V; b.style.cssText = 'align-self:center;opacity:.75;font:700 13px system-ui,sans-serif';
        b.textContent = 'Hyytelösankarit ' + V; foot.appendChild(b);
      }
    } catch (e) {}
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();
  // aula syntyy myöhemmin (ja uudelleen palattaessa): pidetään versio ajan tasalla
  setInterval(apply, 1000);
})();
