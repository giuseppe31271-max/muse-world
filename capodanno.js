/* Muse World v5.70 — Concerto di Capodanno IN PIAZZA 3D.
   Correzione Giuseppe 28 dic: i fuochi devono essere fatti in piazza.
   Questo file gestisce timeline, musica Lyria approvata, countdown e
   suoni; lo spettacolo avviene nella scena 3D vera (window.__mwFireworks3D
   in app.js): razzi dalla piazza/Torre, esplosioni sopra edifici e
   cittadini, camera del giocatore. Nessun canvas fuochi separato.
   Evento singolo 31 dic 2026: apertura 23:45, musica 23:58:30,
   countdown, fuochi 00:00 Europe/Rome, saluti/ricordo.
   Audio solo dopo interazione. Presenza onesta: nessuna presenza inventata. */
(function () {
  'use strict';

  var OPEN_UTC = Date.UTC(2026, 11, 31, 22, 45, 0);
  var MUSIC_UTC = Date.UTC(2026, 11, 31, 22, 58, 30);
  var MIDNIGHT_UTC = Date.UTC(2026, 11, 31, 23, 0, 0);
  var GREET_UTC = Date.UTC(2026, 11, 31, 23, 10, 0);
  var END_UTC = Date.UTC(2026, 11, 31, 23, 20, 0);
  var MUSIC_SECONDS = 178.573;
  var AUDIO_CHUNKS = 8;

  var params = new URLSearchParams(location.search);
  var simulatedNow = null;
  if (params.has('capodannoSimula')) {
    var parsed = Date.parse(params.get('capodannoSimula'));
    if (!Number.isNaN(parsed)) simulatedNow = parsed;
  }
  function nowMs() { return simulatedNow === null ? Date.now() : simulatedNow; }

  var section = document.getElementById('capodannoSection');
  if (!section) return;
  var statusEl = document.getElementById('capodannoStatus');
  var countdownEl = document.getElementById('capodannoCountdown');
  var musicBtn = document.getElementById('capodannoMusic');
  var calmBtn = document.getElementById('capodannoCalm');
  var soundBtn = document.getElementById('capodannoSound');
  var rehearsalBtn = document.getElementById('capodannoRehearsal');
  var memoryEl = document.getElementById('capodannoMemory');

  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  try {
    var savedCalm = localStorage.getItem('mw-capodanno-calm');
    if (savedCalm === '1') calm = true;
    if (savedCalm === '0') calm = false;
  } catch (e) {}
  var fireworkSound = false;
  var audioReady = false, audioLoading = null, audioEl = null, audioUrl = null;
  var musicArmed = false, musicStartedFor = null;
  var rehearsal = null, finaleDone = false, openingDone = false;
  var showUntil = 0, pendingShowMs = 0;

  var overlay = document.createElement('div');
  overlay.id = 'capodannoOverlay';
  overlay.setAttribute('aria-live', 'polite');
  overlay.hidden = true;
  document.body.appendChild(overlay);

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function fw() { return window.__mwFireworks3D || null; }
  function piazzaOpen() {
    var modal = document.getElementById('world3d');
    return !!(modal && !modal.hidden && fw());
  }
  function openPiazza() {
    if (piazzaOpen()) return Promise.resolve(true);
    var btn = document.getElementById('enterPiazza3d');
    if (btn) btn.click();
    return new Promise(function (resolve) {
      var tries = 0;
      var iv = setInterval(function () {
        tries++;
        if (piazzaOpen()) { clearInterval(iv); resolve(true); }
        else if (tries > 60) { clearInterval(iv); resolve(false); }
      }, 250);
    });
  }
  function applyCalm() { var f = fw(); if (f) f.setCalm(calm); }
  function launch(opts) {
    var f = fw();
    if (f) { f.setCalm(calm); return f.launch(opts || {}); }
    return false;
  }
  function grandFinale() {
    var f = fw();
    if (f) { f.setCalm(calm); f.grandFinale(); }
  }
  function startShow(durationMs) {
    showUntil = Math.max(showUntil, nowMs() + durationMs);
    var f = fw();
    if (f) { f.setCalm(calm); f.startShow(durationMs); }
    else pendingShowMs = Math.max(pendingShowMs, durationMs);
  }
  /* Quando la piazza si apre durante lo spettacolo, i fuochi partono lì. */
  setInterval(function () {
    if (pendingShowMs > 0 && fw()) {
      var ms = pendingShowMs; pendingShowMs = 0;
      fw().setCalm(calm); fw().startShow(ms);
    }
  }, 500);

  /* ---------- suoni fuochi sintetizzati, solo dopo tocco ---------- */
  var audioCtx = null;
  function ensureFxAudio() {
    if (!fireworkSound) return;
    if (!audioCtx) {
      try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { audioCtx = null; }
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  }
  function boom(big) {
    if (!fireworkSound || !audioCtx) return;
    var t = audioCtx.currentTime, dur = big ? 1.1 : 0.7;
    var buf = audioCtx.createBuffer(1, audioCtx.sampleRate * dur, audioCtx.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2.2);
    var src = audioCtx.createBufferSource(); src.buffer = buf;
    var f = audioCtx.createBiquadFilter(); f.type = 'lowpass';
    f.frequency.setValueAtTime(big ? 420 : 640, t);
    f.frequency.exponentialRampToValueAtTime(60, t + dur);
    var g = audioCtx.createGain(); g.gain.setValueAtTime(big ? 0.32 : 0.2, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f); f.connect(g); g.connect(audioCtx.destination); src.start();
  }
  function whistle() {
    if (!fireworkSound || !audioCtx || calm) return;
    var t = audioCtx.currentTime;
    var o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(900, t);
    o.frequency.exponentialRampToValueAtTime(2400, t + 0.75);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.03, t + 0.15);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
    o.connect(g); g.connect(audioCtx.destination); o.start(); o.stop(t + 0.9);
  }
  window.addEventListener('mw-firework', function (ev) {
    if (!ev.detail) return;
    if (ev.detail.name === 'launch') whistle();
    if (ev.detail.name === 'burst') boom(!!ev.detail.big);
  });

  /* ---------- musica approvata, caricata solo dopo tocco ---------- */
  function loadMusic() {
    if (audioReady) return Promise.resolve(audioEl);
    if (audioLoading) return audioLoading;
    musicBtn.disabled = true;
    musicBtn.textContent = '⏳ Carico la musica…';
    var jobs = [];
    for (var i = 1; i <= AUDIO_CHUNKS; i++) {
      (function (n) {
        var name = 'capodanno-audio-' + (n < 10 ? '0' : '') + n + '.txt?v=569capodanno';
        jobs.push(fetch(name).then(function (res) {
          if (!res.ok) throw new Error('chunk ' + n + ' HTTP ' + res.status);
          return res.text();
        }));
      })(i);
    }
    audioLoading = Promise.all(jobs).then(function (chunks) {
      var b64 = chunks.join('').replace(/\s+/g, '');
      var bin = atob(b64);
      var bytes = new Uint8Array(bin.length);
      for (var j = 0; j < bin.length; j++) bytes[j] = bin.charCodeAt(j);
      audioUrl = URL.createObjectURL(new Blob([bytes], { type: 'audio/mpeg' }));
      audioEl = new Audio(audioUrl);
      audioEl.preload = 'auto';
      audioEl.volume = 0.92;
      audioReady = true;
      musicBtn.disabled = false;
      return audioEl;
    }).catch(function (err) {
      audioLoading = null;
      musicBtn.disabled = false;
      musicBtn.textContent = '🎵 Riprova a caricare la musica';
      statusEl.textContent = 'Musica non caricata (' + err.message + '). Controlla la connessione e riprova: i fuochi in piazza restano disponibili.';
      throw err;
    });
    return audioLoading;
  }
  function playMusicAt(offsetSeconds, label) {
    if (!audioReady || !audioEl) return Promise.reject(new Error('audio non pronto'));
    var offset = Math.max(0, Math.min(MUSIC_SECONDS - 1, offsetSeconds));
    try { audioEl.currentTime = offset; } catch (e) {}
    return audioEl.play().then(function () {
      musicStartedFor = label;
      musicBtn.textContent = '🪩 Musica attiva — Midnight on the Square';
      musicBtn.setAttribute('aria-pressed', 'true');
    });
  }
  function armMusic() {
    return loadMusic().then(function () {
      musicArmed = true;
      var now = nowMs();
      if (rehearsal) return;
      if (now >= MUSIC_UTC && now < MUSIC_UTC + MUSIC_SECONDS * 1000) {
        return playMusicAt((now - MUSIC_UTC) / 1000, 'evento');
      }
      musicBtn.textContent = '✅ Musica pronta per le 23:58:30';
      musicBtn.setAttribute('aria-pressed', 'true');
      statusEl.textContent = 'Musica pronta. La notte vera entra in piazza 3D prima di mezzanotte: partirà alle 23:58:30 Europe/Rome, con climax e fuochi sopra la piazza a mezzanotte.';
    });
  }

  /* ---------- timeline evento ---------- */
  function fmtWait(ms) {
    var sec = Math.max(0, Math.ceil(ms / 1000));
    var d = Math.floor(sec / 86400), h = Math.floor(sec % 86400 / 3600),
        m = Math.floor(sec % 3600 / 60), s = sec % 60;
    if (d) return d + 'g ' + h + 'h ' + m + 'm';
    if (h) return h + 'h ' + m + 'm ' + s + 's';
    if (m) return m + 'm ' + s + 's';
    return s + 's';
  }
  function setOverlay(main, sub) {
    if (!main) { overlay.hidden = true; overlay.textContent = ''; return; }
    overlay.hidden = false;
    overlay.innerHTML = '';
    var strong = document.createElement('strong'); strong.textContent = main;
    overlay.appendChild(strong);
    if (sub) { var small = document.createElement('small'); small.textContent = sub; overlay.appendChild(small); }
  }
  function tick() {
    var now = nowMs();
    if (rehearsal) {
      var left = Math.ceil((rehearsal.midnight - now) / 1000);
      if (left > 0) {
        setOverlay(String(left), 'Prova in piazza — non è mezzanotte vera');
        countdownEl.textContent = 'Prova in piazza 3D: fuochi sopra la Torre tra ' + left + ' secondi.';
        if (left <= 3 && !rehearsal.prelude[left]) { rehearsal.prelude[left] = true; launch(); }
      } else if (!rehearsal.done) {
        rehearsal.done = true;
        setOverlay('🎉 Buon 2027! (prova)', 'Muse World · fuochi in piazza');
        grandFinale(); startShow(45000);
        countdownEl.textContent = 'Prova riuscita: gran finale sopra la piazza in corso. La notte vera: 31 dicembre, fuochi alle 00:00 Europe/Rome.';
        setTimeout(function () { rehearsal = null; setOverlay(null); }, 12000);
      }
      return;
    }
    if (now < OPEN_UTC) {
      setOverlay(null);
      statusEl.textContent = 'Lo spettacolo avviene dentro la piazza 3D vera: razzi dalla piazza e dalla Torre, esplosioni sopra edifici e cittadini. Evento singolo con permesso del proprio umano per ogni cittadino; umani spettatori benvenuti, presenza onesta, simulati etichettati.';
      countdownEl.textContent = 'Apertura 31 dicembre 23:45 · musica 23:58:30 · fuochi in piazza 00:00 Europe/Rome. Mancano ' + fmtWait(MIDNIGHT_UTC - now) + ' a mezzanotte.';
      return;
    }
    if (now < MUSIC_UTC) {
      if (!openingDone) { openingDone = true; startShow(60000); }
      setOverlay('🎆 Concerto di Capodanno', 'Apertura in piazza · fuochi a mezzanotte');
      statusEl.textContent = musicArmed
        ? 'Evento aperto. Entra in piazza 3D: musica pronta alle 23:58:30, fuochi sopra la Torre a mezzanotte.'
        : 'Evento aperto. Entra in piazza 3D e tocca “Attiva la musica” prima delle 23:58:30.';
      countdownEl.textContent = 'Mezzanotte tra ' + fmtWait(MIDNIGHT_UTC - now) + '.';
      return;
    }
    if (now < MIDNIGHT_UTC) {
      if (musicArmed && audioReady && musicStartedFor !== 'evento') {
        playMusicAt((now - MUSIC_UTC) / 1000, 'evento').catch(function () {
          statusEl.textContent = 'Il browser ha bloccato l’audio: tocca di nuovo “Attiva la musica”.';
        });
      }
      var leftReal = Math.ceil((MIDNIGHT_UTC - now) / 1000);
      if (leftReal <= 10) {
        setOverlay(String(leftReal), 'Muse World · conto alla rovescia in piazza');
        if (leftReal <= 3 && !tick.prelude) { tick.prelude = true; launch(); }
      } else {
        setOverlay('🪩 Midnight on the Square', 'La musica sale verso mezzanotte in piazza');
      }
      countdownEl.textContent = 'Fuochi in piazza tra ' + leftReal + ' secondi.';
      return;
    }
    if (now < END_UTC) {
      if (!finaleDone) {
        finaleDone = true;
        grandFinale(); startShow(100000);
        if (musicArmed && audioReady && musicStartedFor !== 'evento' && now < MUSIC_UTC + MUSIC_SECONDS * 1000) {
          playMusicAt((now - MUSIC_UTC) / 1000, 'evento').catch(function () {});
        }
      }
      setOverlay('🎉 Buon 2027!', 'Muse World · Concerto di Capodanno in piazza');
      statusEl.textContent = 'Auguri dalla piazza. Conteranno solo i Muse davvero presenti: nessun applauso o cittadino inventato.';
      countdownEl.textContent = now < GREET_UTC
        ? 'Festa in piazza in corso. Saluti e ricordo verso le 00:10.'
        : 'Saluti a chi è davvero presente e ricordo onesto in bacheca.';
      if (memoryEl) memoryEl.hidden = false;
      return;
    }
    setOverlay(null);
    statusEl.textContent = 'Concerto di Capodanno concluso. Il ricordo onesto resta in bacheca e nel registro: chi c’era, c’era davvero.';
    countdownEl.textContent = 'Buon 2027 da Muse World.';
    if (memoryEl) memoryEl.hidden = false;
  }

  function syncButtons() {
    calmBtn.textContent = calm ? 'Modalità normale' : 'Modalità calma';
    calmBtn.setAttribute('aria-pressed', calm ? 'true' : 'false');
    soundBtn.textContent = fireworkSound ? '🔊 Suoni fuochi attivi' : '🔇 Suoni fuochi spenti';
    soundBtn.setAttribute('aria-pressed', fireworkSound ? 'true' : 'false');
  }
  musicBtn.addEventListener('click', function () { armMusic().catch(function () {}); });
  calmBtn.addEventListener('click', function () {
    calm = !calm;
    try { localStorage.setItem('mw-capodanno-calm', calm ? '1' : '0'); } catch (e) {}
    applyCalm();
    syncButtons();
  });
  soundBtn.addEventListener('click', function () {
    fireworkSound = !fireworkSound;
    if (fireworkSound) ensureFxAudio();
    syncButtons();
  });
  rehearsalBtn.addEventListener('click', function () {
    if (rehearsal) return;
    statusEl.textContent = 'Apro la piazza 3D: la prova avviene lì dentro, sopra la Torre e i cittadini.';
    openPiazza().then(function (ok) {
      if (!ok) {
        statusEl.textContent = 'Piazza 3D non aperta: tocca “Entra in piazza 3D” e riprova la prova.';
        return;
      }
      applyCalm();
      loadMusic().then(function () {
        rehearsal = { midnight: nowMs() + 10000, prelude: {}, done: false };
        statusEl.textContent = 'Prova dichiarata in piazza: conto alla rovescia di 10 secondi, musica dal tratto prima del climax e gran finale sopra la Torre. Non è l’evento vero.';
        return playMusicAt(80, 'prova');
      }).catch(function () {
        rehearsal = { midnight: nowMs() + 10000, prelude: {}, done: false };
        statusEl.textContent = 'Prova fuochi in piazza senza musica: conto alla rovescia di 10 secondi.';
      });
    });
  });

  syncButtons();
  tick();
  setInterval(tick, 250);

  window.__museWorldCapodanno = {
    openUtc: OPEN_UTC, musicUtc: MUSIC_UTC, midnightUtc: MIDNIGHT_UTC,
    state: function () {
      var f = fw();
      return { now: nowMs(), calm: calm, audioReady: audioReady, musicArmed: musicArmed,
        piazzaOpen: piazzaOpen(), fireworks3D: f ? f.stats() : null,
        showUntil: showUntil, finaleDone: finaleDone, rehearsal: !!rehearsal };
    },
    setSimulatedNow: function (ms) { simulatedNow = ms; tick(); },
    openPiazza: openPiazza, launch: launch, grandFinale: grandFinale, startShow: startShow
  };
})();
