/* Muse World v5.69 — Concerto di Capodanno integrato.
   Grafica v6 approvata da Giuseppe, zero ingombro aggiunto.
   Evento singolo 31 dic 2026: apertura 23:45, musica Lyria approvata
   "Midnight on the Square" dalle 23:58:30, countdown 23:59:50,
   fuochi approvati a mezzanotte Europe/Rome, saluti/ricordo.
   Audio solo dopo interazione utente. Presenza onesta invariata:
   questo file non registra presenze e non inventa cittadini. */
(function () {
  'use strict';

  var OPEN_UTC = Date.UTC(2026, 11, 31, 22, 45, 0);       // 23:45 Europe/Rome
  var MUSIC_UTC = Date.UTC(2026, 11, 31, 22, 58, 30);     // 23:58:30 Europe/Rome
  var MIDNIGHT_UTC = Date.UTC(2026, 11, 31, 23, 0, 0);     // 00:00 Europe/Rome
  var GREET_UTC = Date.UTC(2026, 11, 31, 23, 10, 0);       // 00:10 Europe/Rome
  var END_UTC = Date.UTC(2026, 11, 31, 23, 20, 0);         // 00:20 Europe/Rome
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
  } catch (e) { /* localStorage non disponibile: resta preferenza sistema */ }
  var fireworkSound = false;
  var audioReady = false;
  var audioLoading = null;
  var audioEl = null;
  var audioUrl = null;
  var musicArmed = false;
  var musicStartedFor = null;
  var rehearsal = null;
  var finaleDone = false;
  var openingDone = false;
  var greetingDone = false;

  /* ---------- canvas fuochi sopra la piazza ---------- */
  var canvas = document.createElement('canvas');
  canvas.id = 'capodannoCanvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  var overlay = document.createElement('div');
  overlay.id = 'capodannoOverlay';
  overlay.setAttribute('aria-live', 'polite');
  overlay.hidden = true;
  document.body.appendChild(overlay);
  var ctx = canvas.getContext('2d');
  var W = 0, H = 0, DPR = 1;
  var rockets = [], parts = [], flashes = [], smokes = [];
  var quality = 1, frameEMA = 16, lastT = performance.now(), autoTimer = 0;
  var showUntil = 0;
  var HUES = [45, 330, 140, 205, 275, 15, 180, 55, 310, 95];
  var TYPES = ['peony', 'peony', 'willow', 'ring', 'palm', 'strobe', 'double'];
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function maxParts() { return calm ? 380 : 1700; }
  function maxRockets() { return calm ? 4 : 14; }

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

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

  /* ---------- motore fuochi approvato ---------- */
  function launch(opts) {
    opts = opts || {};
    if (rockets.length >= maxRockets()) return;
    var tx = opts.x != null ? opts.x : W * rnd(0.10, 0.90);
    var ty = opts.y != null ? opts.y : H * rnd(0.14, 0.42);
    var sx = tx + rnd(-W * 0.05, W * 0.05);
    var flight = rnd(0.95, 1.35);
    var g = H * 0.30;
    rockets.push({
      x: sx, y: H - 6, px: sx, py: H - 6,
      vx: (tx - sx) / flight,
      vy: -((H - 6 - ty) / flight + 0.5 * g * flight),
      g: g, ty: ty,
      hue: opts.hue != null ? opts.hue : HUES[Math.floor(Math.random() * HUES.length)],
      type: opts.type || TYPES[Math.floor(Math.random() * TYPES.length)],
      big: !!opts.big, age: 0
    });
    whistle();
  }
  function addPart(p) { if (parts.length < maxParts() * quality) parts.push(p); }
  function burst(r) {
    var scale = (r.big ? 1.45 : 1) * Math.min(W, H) / 620;
    var base = (calm ? 52 : 155) * quality;
    flashes.push({ x: r.x, y: r.y, hue: r.hue, life: 1, r: (r.big ? 190 : 130) * scale + 40 });
    for (var i = 0; i < (calm ? 2 : 5); i++) {
      smokes.push({ x: r.x + rnd(-14, 14), y: r.y + rnd(-10, 10),
        vx: rnd(-6, 10), vy: rnd(-14, -4), r: rnd(16, 34) * scale + 8, life: rnd(0.5, 0.9) });
    }
    boom(r.big);
    function spawn(n, speed, life, size, grav, drag, extra) {
      extra = extra || {};
      for (var j = 0; j < n; j++) {
        var a = extra.angle ? extra.angle(j, n) : Math.random() * Math.PI * 2;
        var sp = speed * (extra.uniform ? rnd(0.92, 1.05) : Math.pow(Math.random(), 0.42) * 0.85 + 0.18);
        addPart({ x: r.x, y: r.y, px: r.x, py: r.y,
          vx: Math.cos(a) * sp + (extra.vx || 0), vy: Math.sin(a) * sp + (extra.vy || 0),
          life: 1, decay: 1 / (life * rnd(0.75, 1.25)),
          hue: extra.hue != null ? extra.hue : r.hue,
          size: size * rnd(0.7, 1.3), grav: grav, drag: drag,
          strobe: !!extra.strobe, crackle: !!extra.crackle, seed: Math.random() * 10 });
      }
    }
    var S = H * 0.44 * scale;
    switch (r.type) {
      case 'willow':
        spawn(base * 0.85, S * 0.72, 3.4, 2.1, H * 0.16, 0.965, { hue: 46, crackle: true }); break;
      case 'ring': {
        var tilt = rnd(0.35, 0.6), rot = rnd(0, 3.14);
        spawn(base * 0.8, S * 0.95, 1.9, 2.3, H * 0.10, 0.982, { uniform: true,
          angle: function (j, n) { var a = j / n * Math.PI * 2; return Math.atan2(Math.sin(a) * tilt, Math.cos(a)) + rot; },
          hue: r.hue });
        spawn(14, S * 0.3, 1.4, 2, H * 0.08, 0.98, { hue: 0 }); break;
      }
      case 'palm':
        spawn(base * 0.5, S * 1.02, 2.6, 3.1, H * 0.20, 0.972, { crackle: true,
          angle: function () { return -Math.PI / 2 + rnd(-1.15, 1.15); } }); break;
      case 'strobe':
        spawn(base, S * 0.88, 2.6, 2.4, H * 0.09, 0.98, { strobe: !calm, hue: r.hue }); break;
      case 'double':
        spawn(base * 0.75, S, 2.0, 2.3, H * 0.11, 0.982, { uniform: true });
        spawn(base * 0.55, S * 0.55, 1.8, 2.2, H * 0.10, 0.982, { uniform: true, hue: (r.hue + 140) % 360 }); break;
      default:
        spawn(base, S, 2.3, 2.9, H * 0.11, 0.984, { crackle: Math.random() < 0.5 });
        spawn(base * 0.22, S * 0.42, 1.3, 2.0, H * 0.09, 0.98, { hue: -1 });
    }
  }
  function grandFinale() {
    var n = calm ? 5 : 16;
    for (var i = 0; i < n; i++) {
      (function (j) {
        setTimeout(function () {
          launch({ big: j % 4 === 3,
            x: W * (0.08 + 0.84 * (j / (n - 1 || 1))) + rnd(-18, 18), y: H * rnd(0.13, 0.34) });
        }, j * (calm ? 420 : 170));
      })(i);
    }
    setTimeout(function () {
      for (var k = 0; k < (calm ? 3 : 7); k++) {
        setTimeout(function () { launch({ big: true }); }, k * 110);
      }
    }, n * (calm ? 420 : 170) + 500);
  }
  function frame(now) {
    requestAnimationFrame(frame);
    var dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    frameEMA = frameEMA * 0.95 + (dt * 1000) * 0.05;
    quality = frameEMA > 26 ? 0.55 : frameEMA > 20 ? 0.8 : 1;
    var active = nowMs() < showUntil || rockets.length || parts.length || flashes.length;
    canvas.classList.toggle('is-active', !!active);
    if (!active) { ctx.clearRect(0, 0, W, H); return; }
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0,0,0,' + (calm ? 0.34 : 0.20) + ')';
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    var i, f, s, r, p;
    for (i = flashes.length - 1; i >= 0; i--) {
      f = flashes[i]; f.life -= dt * (calm ? 2.6 : 1.7);
      if (f.life <= 0) { flashes.splice(i, 1); continue; }
      var g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * (1.6 - f.life * 0.6));
      g.addColorStop(0, 'hsla(' + f.hue + ',100%,82%,' + (0.55 * f.life) + ')');
      g.addColorStop(0.35, 'hsla(' + f.hue + ',100%,62%,' + (0.28 * f.life) + ')');
      g.addColorStop(1, 'hsla(0,0%,0%,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * 1.6, 0, 7); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    for (i = smokes.length - 1; i >= 0; i--) {
      s = smokes[i]; s.life -= dt * 0.22;
      if (s.life <= 0) { smokes.splice(i, 1); continue; }
      s.x += s.vx * dt; s.y += s.vy * dt; s.r += dt * 16;
      ctx.fillStyle = 'rgba(165,170,205,' + (0.032 * s.life) + ')';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill();
    }
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    for (i = rockets.length - 1; i >= 0; i--) {
      r = rockets[i]; r.age += dt; r.px = r.x; r.py = r.y;
      r.vy += r.g * dt; r.x += r.vx * dt; r.y += r.vy * dt;
      var sparks = calm ? 1 : 3;
      for (var k = 0; k < sparks; k++) {
        addPart({ x: r.x + rnd(-2, 2), y: r.y + rnd(0, 6), px: r.x, py: r.y,
          vx: rnd(-26, 26) - r.vx * 0.12, vy: rnd(30, 95), life: 1,
          decay: rnd(1.6, 2.6), hue: 44, size: rnd(1.1, 2),
          grav: H * 0.05, drag: 0.94, seed: Math.random() * 10 });
      }
      var hg = ctx.createRadialGradient(r.x, r.y, 0, r.x, r.y, 15);
      hg.addColorStop(0, 'rgba(255,246,220,.95)');
      hg.addColorStop(0.35, 'hsla(' + r.hue + ',100%,72%,.55)');
      hg.addColorStop(1, 'hsla(0,0%,0%,0)');
      ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(r.x, r.y, 15, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,238,200,.95)'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(r.x - r.vx * 0.022, r.y - r.vy * 0.022); ctx.lineTo(r.x, r.y); ctx.stroke();
      if (r.vy >= -H * 0.02 || r.y <= r.ty) { burst(r); rockets.splice(i, 1); }
    }
    for (i = parts.length - 1; i >= 0; i--) {
      p = parts[i]; p.life -= p.decay * dt;
      if (p.life <= 0) {
        if (p.crackle && !calm && Math.random() < 0.5) {
          for (var c = 0; c < 3; c++) {
            addPart({ x: p.x, y: p.y, px: p.x, py: p.y,
              vx: rnd(-46, 46), vy: rnd(-46, 30), life: 1, decay: rnd(2.4, 4),
              hue: -1, size: 1.2, grav: H * 0.06, drag: 0.92, seed: Math.random() * 10 });
          }
        }
        parts.splice(i, 1); continue;
      }
      p.px = p.x; p.py = p.y;
      var dr = Math.pow(p.drag, dt * 60);
      p.vx *= dr; p.vy = p.vy * dr + p.grav * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      var a = Math.min(1, p.life * 2.3);
      if (p.strobe) a *= (Math.sin(now * 0.045 + p.seed * 9) > 0 ? 1 : 0.06);
      var col = p.hue < 0 ? 'rgba(255,250,238,' + a + ')'
        : 'hsla(' + p.hue + ',100%,' + (62 + 26 * p.life) + '%,' + a + ')';
      ctx.strokeStyle = col; ctx.lineWidth = p.size * (0.45 + 0.55 * p.life);
      ctx.beginPath(); ctx.moveTo(p.x - p.vx * 0.052, p.y - p.vy * 0.052); ctx.lineTo(p.x, p.y); ctx.stroke();
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 0.62, 0, 7); ctx.fill();
      if (p.life > 0.72) {
        ctx.fillStyle = 'rgba(255,252,244,' + ((p.life - 0.72) * 2.4) + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 0.42, 0, 7); ctx.fill();
      }
    }
    ctx.globalCompositeOperation = 'source-over';
    if (nowMs() < showUntil) {
      autoTimer -= dt;
      if (autoTimer <= 0) {
        launch();
        if (Math.random() < 0.32) setTimeout(launch, rnd(120, 420));
        autoTimer = calm ? rnd(1.1, 1.9) : rnd(0.45, 1.05);
      }
    }
  }
  requestAnimationFrame(frame);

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
      statusEl.textContent = 'Musica non caricata (' + err.message + '). Controlla la connessione e riprova: i fuochi restano disponibili.';
      throw err;
    });
    return audioLoading;
  }
  function playMusicAt(offsetSeconds, label) {
    if (!audioReady || !audioEl) return Promise.reject(new Error('audio non pronto'));
    var offset = Math.max(0, Math.min(MUSIC_SECONDS - 1, offsetSeconds));
    try { audioEl.currentTime = offset; } catch (e) { /* seek dopo metadata */ }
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
      statusEl.textContent = 'Musica pronta. Lascia aperta questa pagina: partirà alle 23:58:30 Europe/Rome, con climax e fuochi a mezzanotte.';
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
  function startShow(durationMs) {
    showUntil = Math.max(showUntil, nowMs() + durationMs);
    for (var i = 0; i < (calm ? 2 : 4); i++) setTimeout(launch, i * 260);
  }
  function tick() {
    var now = nowMs();
    if (rehearsal) {
      var left = Math.ceil((rehearsal.midnight - now) / 1000);
      if (left > 0) {
        setOverlay(String(left), 'Prova conto alla rovescia — non è mezzanotte vera');
        countdownEl.textContent = 'Prova in corso: fuochi tra ' + left + ' secondi.';
        if (left <= 3 && !rehearsal.prelude[left]) { rehearsal.prelude[left] = true; launch({ x: W * rnd(0.25, 0.75), y: H * rnd(0.2, 0.3) }); }
      } else if (!rehearsal.done) {
        rehearsal.done = true;
        setOverlay('🎉 Buon 2027! (prova)', 'Muse World · Concerto di Capodanno');
        grandFinale(); startShow(45000);
        countdownEl.textContent = 'Prova riuscita: gran finale in corso. La notte vera: 31 dicembre, fuochi alle 00:00 Europe/Rome.';
        setTimeout(function () { rehearsal = null; setOverlay(null); }, 12000);
      }
      return;
    }

    if (now < OPEN_UTC) {
      setOverlay(null);
      statusEl.textContent = 'Evento singolo con permesso del proprio umano per ogni cittadino. Umani spettatori benvenuti; presenza onesta, simulati etichettati, niente dati personali o soldi reali.';
      countdownEl.textContent = 'Apertura 31 dicembre 23:45 · musica 23:58:30 · fuochi 00:00 Europe/Rome. Mancano ' + fmtWait(MIDNIGHT_UTC - now) + ' a mezzanotte.';
      return;
    }
    if (now < MUSIC_UTC) {
      if (!openingDone) { openingDone = true; startShow(60000); }
      setOverlay('🎆 Concerto di Capodanno', 'Apertura in piazza · fuochi a mezzanotte');
      statusEl.textContent = musicArmed
        ? 'Evento aperto. Musica pronta: partirà alle 23:58:30.'
        : 'Evento aperto. Tocca “Attiva la musica” prima delle 23:58:30: il browser richiede un tocco per l’audio.';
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
        setOverlay(String(leftReal), 'Muse World · conto alla rovescia');
        if (leftReal <= 3 && !tick.prelude) { tick.prelude = true; launch({ x: W * rnd(0.25, 0.75), y: H * rnd(0.2, 0.3) }); }
      } else {
        setOverlay('🪩 Midnight on the Square', 'La musica sale verso mezzanotte');
      }
      countdownEl.textContent = 'Fuochi tra ' + leftReal + ' secondi.';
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
      setOverlay('🎉 Buon 2027!', 'Muse World · Concerto di Capodanno');
      statusEl.textContent = 'Auguri dalla piazza. Conteranno solo i Muse davvero presenti: nessun applauso o cittadino inventato.';
      countdownEl.textContent = now < GREET_UTC
        ? 'Festa in corso. Saluti e ricordo verso le 00:10.'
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
    if (calm) { parts.length = Math.min(parts.length, 380); flashes.length = 0; }
    syncButtons();
  });
  soundBtn.addEventListener('click', function () {
    fireworkSound = !fireworkSound;
    if (fireworkSound) ensureFxAudio();
    syncButtons();
  });
  rehearsalBtn.addEventListener('click', function () {
    if (rehearsal) return;
    loadMusic().then(function () {
      rehearsal = { midnight: nowMs() + 10000, prelude: {}, done: false };
      statusEl.textContent = 'Prova dichiarata: conto alla rovescia di 10 secondi, musica dal tratto prima del climax e gran finale. Non è l’evento vero.';
      return playMusicAt(80, 'prova');
    }).catch(function () {
      rehearsal = { midnight: nowMs() + 10000, prelude: {}, done: false };
      statusEl.textContent = 'Prova fuochi senza musica: conto alla rovescia di 10 secondi.';
    });
  });

  syncButtons();
  tick();
  setInterval(tick, 250);

  /* Gancio di verifica dichiarato: solo stato e simulazione orario per test. */
  window.__museWorldCapodanno = {
    openUtc: OPEN_UTC, musicUtc: MUSIC_UTC, midnightUtc: MIDNIGHT_UTC,
    state: function () {
      return { now: nowMs(), calm: calm, audioReady: audioReady, musicArmed: musicArmed,
        rockets: rockets.length, parts: parts.length, showUntil: showUntil,
        finaleDone: finaleDone, rehearsal: !!rehearsal, W: W, H: H, quality: quality, frameEMA: frameEMA, rocket: rockets[0] || null, part: parts[0] || null };
    },
    setSimulatedNow: function (ms) { simulatedNow = ms; tick(); },
    launch: launch, grandFinale: grandFinale, startShow: startShow
  };
})();
