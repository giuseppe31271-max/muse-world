/* v6.27 terreno reale + v6.26 scelta Classico/Reale (Giuseppe): stessi layout, percorsi,
   funzioni e robot; classico = aspetto precedente dei distretti
   convertiti (fallback in app.js), reale = moduli realistici.
   Scelta salvata sul dispositivo, ?stile=classico|reale la forza.
   File esterno: CSP script-src 'self' blocca gli inline. */
window.__mwStyle = (function () {
  var q = new URLSearchParams(location.search).get('stile');
  var saved = null;
  try { saved = localStorage.getItem('mw-stile'); } catch (e) {}
  var style = (q || saved) === 'classico' ? 'classico' : 'reale';
  if (style === 'classico') {
    delete window.__MW_CIELO_REALE;
    delete window.__mwRealWaterfall;
    delete window.__mwRealLake;
    delete window.__mwRealRiver;
    delete window.__mwRealSea;
    delete window.__mwRealGround;
  }
  var btn = document.getElementById('styleToggle');
  if (btn) {
    btn.textContent = style === 'reale' ? '🎨 Reale' : '🎨 Classico';
    btn.title = style === 'reale' ? 'Aspetto reale: tocca per il Classico'
      : 'Aspetto classico: tocca per il Reale';
    btn.addEventListener('click', function () {
      var next = style === 'reale' ? 'classico' : 'reale';
      try { localStorage.setItem('mw-stile', next); } catch (e) {}
      var url = new URL(location.href);
      url.searchParams.set('stile', next);
      url.searchParams.set('v', '642giappone');
      location.href = url.toString();
    });
  }
  return style;
})();
