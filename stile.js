/* v6.45 decisione Giuseppe: solo modalità realistica definitiva.
   Nessun toggle, nessuna query ?stile, nessun fallback Classico:
   eventuali vecchie scelte salvate vengono ignorate e rimosse. */
window.__mwStyle = (function () {
  try { localStorage.removeItem('mw-stile'); } catch (e) {}
  return 'reale';
})();
