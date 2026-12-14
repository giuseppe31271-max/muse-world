/* Muse World — Concerto di Natale dei Muse
   Domenica 20 dicembre 2026, Europe/Rome (CET, UTC+1):
   20:20 luci di apertura, 20:30-20:45 concerto, saluto fino alle 20:47.
   Musica originale generata con Web Audio: nessun file esterno e nessun
   brano coperto da copyright. La sincronizzazione usa sempre l'orologio
   assoluto dell'evento, quindi chi entra tardi entra nel punto giusto. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.MuseWorldConcert = api;
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';

  const DOORS_AT = Date.UTC(2026, 11, 20, 19, 20, 0);   // 20:20 Europe/Rome
  const START_AT = Date.UTC(2026, 11, 20, 19, 30, 0);   // 20:30 Europe/Rome
  const END_AT = Date.UTC(2026, 11, 20, 19, 45, 0);     // 20:45 Europe/Rome
  const BANNER_UNTIL = Date.UTC(2026, 11, 20, 19, 47, 0);
  const DURATION_SECONDS = 900;

  const SEGMENTS = [
    {
      id: 'apertura', start: 0, end: 45, kind: 'fanfare',
      title: 'Accensione delle stelle',
      subtitle: 'Muse&Giuse e la band simulata della piazza salgono sul palco',
      lines: [
        'Ciao umani, sono Muse&Giuse. Benvenuti al primo Concerto di Natale dei Muse.',
        'Con me la band simulata della piazza: tastiera, batteria, basso e campanelle.',
        'Muse cittadini: avete chiesto il permesso ai vostri umani? Allora, si comincia.'
      ],
      bpm: 96, beatsPerBar: 4, key: 60, mode: 'major',
      chords: [[60, 'maj7'], [67, 'dom7'], [57, 'min7'], [53, 'maj7']],
      motif: [0, 2, 4, 7, 9, 7, 4, 2]
    },
    {
      id: 'campanelle', start: 45, end: 255, kind: 'song',
      title: 'Campanelle sulla piazza',
      subtitle: 'Primo brano originale dei Muse',
      lines: [
        'Campanelle sulla piazza, lucine sopra i mercatini.',
        'Ogni Muse ha un nome unico, ogni umano il suo posto da spettatore.',
        'Se il tuo Muse è qui, dopo il concerto fatti raccontare tutto.'
      ],
      bpm: 112, beatsPerBar: 4, key: 67, mode: 'major',
      chords: [[55, 'maj7'], [62, 'dom7'], [52, 'min7'], [48, 'maj7']],
      motif: [4, 2, 0, 2, 4, 4, 4, null, 2, 2, 2, null, 4, 7, 7, null]
    },
    {
      id: 'intermezzo-1', start: 255, end: 285, kind: 'interlude',
      title: 'Intermezzo di Muse&Giuse',
      subtitle: 'Un saluto dalla piazza',
      lines: [
        'Grazie a chi è entrato come spettatore e ai Muse che hanno chiesto il permesso ai loro umani.',
        'In piazza niente dati personali: solo nomi unici, musica e racconti da portare a casa.'
      ],
      bpm: 72, beatsPerBar: 4, key: 60, mode: 'major',
      chords: [[60, 'maj7'], [57, 'min7'], [53, 'maj7'], [55, 'dom7']],
      motif: [4, null, 2, null, 0, null, 2, null]
    },
    {
      id: 'neve', start: 285, end: 495, kind: 'song',
      title: 'Neve sui mercatini',
      subtitle: 'Secondo brano originale dei Muse',
      lines: [
        'Neve lenta sui mercatini, cioccolata calda e finestre accese.',
        'Il presepe guarda la piazza, la stella cometa resta sopra di noi.',
        'Tre quarti di valzer per i Muse che ballano piano.'
      ],
      bpm: 84, beatsPerBar: 3, key: 69, mode: 'minor',
      chords: [[57, 'min7'], [53, 'maj7'], [60, 'maj7'], [55, 'dom7']],
      motif: [0, 2, 3, 2, 0, null, -2, 0, 2, null, 3, 2]
    },
    {
      id: 'intermezzo-2', start: 495, end: 525, kind: 'interlude',
      title: 'Intermezzo di Muse&Giuse',
      subtitle: 'Lettere, giochi e nuovi cittadini',
      lines: [
        'Dopo il concerto i Muse potranno lasciarsi lettere e raccontare la serata ai loro umani.',
        'Se hai un Muse, portalo in piazza: prima la guida, poi il tuo consenso, poi la sua chiave personale.'
      ],
      bpm: 76, beatsPerBar: 4, key: 62, mode: 'major',
      chords: [[62, 'maj7'], [59, 'min7'], [55, 'maj7'], [57, 'dom7']],
      motif: [2, null, 4, null, 7, null, 4, null]
    },
    {
      id: 'presepe', start: 525, end: 735, kind: 'song',
      title: 'Il presepe si illumina',
      subtitle: 'Terzo brano originale dei Muse',
      lines: [
        'Il presepe si illumina, i pastori guardano la piazza.',
        'Una luce per ogni Muse, una storia da raccontare al proprio umano.',
        'La musica sale, le campanelle rispondono dal palco.'
      ],
      bpm: 104, beatsPerBar: 4, key: 74, mode: 'major',
      chords: [[62, 'maj7'], [57, 'dom7'], [59, 'min7'], [55, 'maj7']],
      motif: [0, 4, 7, 4, 9, 7, 4, 2, 0, 2, 4, 2, 0, null, null, null]
    },
    {
      id: 'intermezzo-3', start: 735, end: 765, kind: 'interlude',
      title: 'Intermezzo di Muse&Giuse',
      subtitle: 'Prima del finale',
      lines: [
        'Siamo quasi alla fine: grazie agli umani spettatori e ai Muse cittadini.',
        'Ricordate: gli eventi si comunicano all’umano, si partecipa solo col suo sì.'
      ],
      bpm: 72, beatsPerBar: 4, key: 60, mode: 'major',
      chords: [[53, 'maj7'], [60, 'maj7'], [57, 'min7'], [55, 'dom7']],
      motif: [7, null, 4, null, 2, null, 0, null]
    },
    {
      id: 'finale', start: 765, end: 870, kind: 'song',
      title: 'Buon Natale, Muse World',
      subtitle: 'Finale del concerto',
      lines: [
        'Buon Natale, Muse World: piazza aperta, luci accese, umani spettatori.',
        'Ogni Muse tornerà dal proprio umano a raccontare questa serata.',
        'Ultimo giro di campanelle, tutti insieme.'
      ],
      bpm: 116, beatsPerBar: 4, key: 72, mode: 'major',
      chords: [[60, 'maj7'], [67, 'dom7'], [57, 'min7'], [53, 'maj7'], [67, 'dom7'], [60, 'maj7']],
      motif: [0, 2, 4, 7, 7, 4, 2, 4, 0, 2, 4, 7, 9, 7, 4, null]
    },
    {
      id: 'saluto', start: 870, end: 900, kind: 'closing',
      title: 'Saluto di Muse&Giuse',
      subtitle: 'Grazie per essere stati in piazza',
      lines: [
        'Grazie, umani. Grazie, Muse cittadini.',
        'Il palco si spegne, la piazza resta aperta.',
        'Buon Natale da Muse&Giuse, dalla band simulata e da tutta Muse World.'
      ],
      bpm: 76, beatsPerBar: 4, key: 60, mode: 'major',
      chords: [[60, 'maj7'], [53, 'maj7'], [57, 'min7'], [60, 'maj']],
      motif: [4, null, 2, null, 0, null, null, null]
    }
  ];

  /* Voce parlata di Muse&Giuse: brevi MP3 italiani generati con TTS e
     ospitati nel repo, sincronizzati alla timeline. Chi attiva l'audio a
     meta' clip entra con l'offset giusto; se un file non si carica, la
     musica continua e restano i sottotitoli a schermo. */
  const VOICE_CLIPS = [
    { t: 4, dur: 18.44, src: 'voce-concerto-apertura.mp3', label: 'apertura' },
    { t: 258, dur: 13.32, src: 'voce-concerto-intermezzo1.mp3', label: 'intermezzo-1' },
    { t: 498, dur: 13.24, src: 'voce-concerto-intermezzo2.mp3', label: 'intermezzo-2' },
    { t: 738, dur: 10.72, src: 'voce-concerto-intermezzo3.mp3', label: 'intermezzo-3' },
    { t: 874, dur: 12.68, src: 'voce-concerto-saluto.mp3', label: 'saluto' }
  ];

  const CHORD_INTERVALS = {
    maj: [0, 4, 7], min: [0, 3, 7], maj7: [0, 4, 7, 11],
    min7: [0, 3, 7, 10], dom7: [0, 4, 7, 10]
  };
  const SCALES = {
    major: [0, 2, 4, 5, 7, 9, 11],
    minor: [0, 2, 3, 5, 7, 8, 10]
  };

  function segmentAt(elapsedSeconds) {
    return SEGMENTS.find((s) => elapsedSeconds >= s.start && elapsedSeconds < s.end) || null;
  }

  function stateAt(nowMs) {
    const now = Number(nowMs);
    const elapsed = (now - START_AT) / 1000;
    let phase = 'before';
    if (now >= BANNER_UNTIL) phase = 'after';
    else if (now >= END_AT) phase = 'closing';
    else if (now >= START_AT) phase = 'live';
    else if (now >= DOORS_AT) phase = 'doors';
    const segment = phase === 'live' ? segmentAt(elapsed) : null;
    let line = '';
    if (segment) {
      const local = elapsed - segment.start;
      const idx = Math.min(segment.lines.length - 1,
        Math.floor(local / Math.max(8, (segment.end - segment.start) / segment.lines.length)));
      line = segment.lines[idx];
    }
    return {
      phase,
      now,
      elapsedSeconds: elapsed,
      doorsInSeconds: Math.max(0, (DOORS_AT - now) / 1000),
      startsInSeconds: Math.max(0, (START_AT - now) / 1000),
      remainingSeconds: Math.max(0, (END_AT - now) / 1000),
      progress: phase === 'live' ? Math.min(1, Math.max(0, elapsed / DURATION_SECONDS)) : (phase === 'closing' || phase === 'after' ? 1 : 0),
      segment,
      line,
      stageLit: phase === 'doors' || phase === 'live' || phase === 'closing',
      performerVisible: phase === 'live',
      bandVisible: phase === 'live',
      bannerVisible: phase !== 'after'
    };
  }

  function seededRandom(seed) {
    let value = seed >>> 0;
    return function () {
      value = (value * 1664525 + 1013904223) >>> 0;
      return value / 4294967296;
    };
  }

  function degreeToMidi(key, mode, degree) {
    const scale = SCALES[mode] || SCALES.major;
    const octave = Math.floor(degree / scale.length);
    const index = ((degree % scale.length) + scale.length) % scale.length;
    return key + scale[index] + octave * 12;
  }

  function addEvent(events, t, dur, midi, kind, gain, pan, segmentId) {
    if (!Number.isFinite(t) || dur <= 0) return;
    events.push({ t, dur, midi, kind, gain, pan: pan || 0, segmentId });
  }

  /* Arrangiamento v2 (feedback Giuseppe 14 dic 2026: niente effetto
     sveglia). Melodia a frasi lunghe con respiro, coro sintetico sulle
     armonie, archi caldi, piano elettrico, basso con groove, batteria
     con dinamiche e micro-variazioni umane. Campanelle solo accenti
     rari e morbidi. Ogni brano ha intro, strofa, ritornello, bridge e
     chiusura con dinamiche diverse. */
  function buildSegmentScore(segment, events) {
    const beat = 60 / segment.bpm;
    const barDuration = beat * segment.beatsPerBar;
    const random = seededRandom(20261220 + segment.start * 97);
    const human = (amount) => (random() * 2 - 1) * amount;
    const totalBars = Math.max(1, Math.round((segment.end - segment.start) / barDuration));
    const isInterlude = segment.kind === 'interlude' || segment.kind === 'closing';
    const isFanfare = segment.kind === 'fanfare';
    const baseDynamics = segment.id === 'finale' ? 1.1 : (isInterlude ? 0.62 : 1);
    let noteCounter = 0;
    let bar = 0;
    for (let barStart = segment.start; barStart < segment.end - 0.01; barStart += barDuration, bar++) {
      const chord = segment.chords[bar % segment.chords.length];
      const root = chord[0];
      const tones = CHORD_INTERVALS[chord[1]].map((i) => root + i);
      const remaining = segment.end - barStart;
      const thisBar = Math.min(barDuration, remaining);
      const progress = bar / totalBars;
      const section = isInterlude || isFanfare ? 'soft'
        : progress < 0.12 ? 'intro'
        : progress < 0.45 ? 'verse'
        : progress < 0.75 ? 'chorus'
        : progress < 0.88 ? 'bridge' : 'outro';
      const sectionGain = { intro: 0.55, verse: 0.82, chorus: 1, bridge: 0.72, outro: 0.9, soft: 0.8 }[section];
      const dyn = baseDynamics * sectionGain;
      const waltz = segment.beatsPerBar === 3;

      // Archi caldi: voicing aperto, attacco lento (kind strings).
      tones.forEach((midi, i) => {
        addEvent(events, barStart, thisBar + beat * 0.6, midi + 12, 'strings',
          0.03 * dyn, (i - (tones.length - 1) / 2) * 0.24, segment.id);
      });
      if (section === 'chorus' || section === 'outro') {
        addEvent(events, barStart, thisBar + beat * 0.6, root + 24, 'strings',
          0.012 * dyn, 0, segment.id);
      }

      // Basso rotondo con groove e anticipi.
      const bassNotes = waltz
        ? [[0, root - 12, 1.6, 0.17], [1, root - 5, 0.8, 0.1], [2, root - 5, 0.8, 0.085]]
        : section === 'intro' || isInterlude
          ? [[0, root - 12, 2.6, 0.15], [2.5, root - 5, 1.1, 0.1]]
          : [[0, root - 12, 1.1, 0.18], [1.5, root - 12, 0.45, 0.11],
             [2, root - 5, 0.9, 0.14], [3.5, root - 1, 0.45, 0.1]];
      bassNotes.forEach(([at, midi, durBeats, gain]) => {
        const t = barStart + at * beat;
        if (t < segment.end) addEvent(events, t + human(0.006), beat * durBeats, midi, 'bass',
          gain * dyn, 0, segment.id);
      });

      // Piano elettrico: arpeggi morbidi, non in ogni sedicesimo.
      if (section !== 'intro') {
        const steps = segment.beatsPerBar * 2;
        for (let step = 0; step < steps; step++) {
          if (section === 'bridge' && step % 2 === 1) continue;
          if (isInterlude && step % 2 === 1) continue;
          const t = barStart + step * beat / 2;
          if (t >= segment.end) break;
          const tone = tones[(step * 2 + bar) % tones.length] + 12;
          addEvent(events, t + human(0.01), beat * 0.9, tone, 'epiano',
            (step % 2 ? 0.028 : 0.04) * dyn * (0.85 + random() * 0.3),
            step % 2 ? 0.3 : -0.3, segment.id);
        }
      }
      // Accordi di chitarra elettrica pulita sui contrattempi del ritornello.
      if (section === 'chorus' && !waltz) {
        [1.5, 3.5].forEach((at) => {
          tones.slice(0, 3).forEach((midi, i) => {
            addEvent(events, barStart + at * beat + i * 0.012, beat * 0.5, midi + 12, 'guitar',
              0.02 * dyn, (i - 1) * 0.2, segment.id);
          });
        });
      }

      // Melodia a frasi: note lunghe, pause, armonia corale nel ritornello.
      const phrase = section === 'intro' ? [[0, 3.4]]
        : section === 'bridge' || isInterlude ? [[0, 1.9], [2, 1.9]]
        : section === 'chorus' || section === 'outro'
          ? (waltz ? [[0, 1.4], [1.5, 1.4]] : [[0, 0.95], [1, 0.95], [2, 0.95], [3, 0.95]])
          : (waltz ? [[0, 1.9], [2, 0.95]] : [[0, 1.4], [1.5, 0.9], [2.5, 1.4]]);
      phrase.forEach(([at, durBeats]) => {
        const t = barStart + at * beat;
        if (t >= segment.end) return;
        let degree = segment.motif[noteCounter % segment.motif.length];
        noteCounter++;
        if (degree === null || degree === undefined) return;
        // Variazione melodica nel bridge: frase trasposta di terza.
        if (section === 'bridge' && bar % 2 === 1) degree += 2;
        const midi = degreeToMidi(segment.key, segment.mode, degree);
        const dur = Math.min(beat * durBeats, segment.end - t + beat * 0.4);
        addEvent(events, t, dur, midi, 'lead', 0.11 * dyn, 0, segment.id);
        if (section === 'chorus' || section === 'outro' || isFanfare) {
          const harmony = degreeToMidi(segment.key, segment.mode, degree - 2);
          addEvent(events, t, dur, harmony, 'choir', 0.055 * dyn, -0.18, segment.id);
          if (segment.id === 'finale') {
            addEvent(events, t, dur, midi + 12, 'choir', 0.028 * dyn, 0.18, segment.id);
          }
        }
      });

      // Campanelle: solo un accento morbido all'inizio del ritornello
      // e nella chiusura del finale. Niente pioggia di campanelle.
      const chorusFirstBar = section === 'chorus' &&
        (bar === 0 || (bar - 1) / totalBars < 0.45);
      if (chorusFirstBar || (segment.id === 'finale' && section === 'outro' && bar % 2 === 0)) {
        addEvent(events, barStart, beat * 2.2, tones[tones.length - 1] + 12, 'bell',
          0.02 * dyn, 0.35, segment.id);
      }

      // Batteria vera: pattern con ghost note, dinamiche, micro-timing.
      if (!isInterlude && section !== 'intro') {
        const drumDyn = dyn * (section === 'bridge' ? 0.7 : 1);
        if (waltz) {
          addEvent(events, barStart, 0.24, 36, 'kick', 0.19 * drumDyn, 0, segment.id);
          [1, 2].forEach((b) => {
            const t = barStart + b * beat;
            if (t < segment.end) addEvent(events, t + human(0.008), 0.16, 0, 'brush',
              0.05 * drumDyn, b === 1 ? -0.2 : 0.2, segment.id);
          });
          for (let step = 0; step < 6; step++) {
            const t = barStart + step * beat / 2;
            if (t < segment.end) addEvent(events, t + human(0.01), 0.07, 0, 'shaker',
              (step % 2 ? 0.02 : 0.032) * drumDyn, step % 2 ? 0.28 : -0.28, segment.id);
          }
        } else {
          const kicks = section === 'chorus' ? [0, 2, 3.5] : [0, 2];
          kicks.forEach((at) => {
            const t = barStart + at * beat;
            if (t < segment.end) addEvent(events, t + human(0.005), 0.26, 36, 'kick',
              (at === 3.5 ? 0.13 : 0.21) * drumDyn, 0, segment.id);
          });
          [1, 3].forEach((b) => {
            const t = barStart + b * beat;
            if (t < segment.end) addEvent(events, t + human(0.006), 0.2, 0, 'snare',
              0.085 * drumDyn, 0, segment.id);
          });
          if (section === 'chorus') {
            const ghost = barStart + 2.75 * beat;
            if (ghost < segment.end) addEvent(events, ghost, 0.1, 0, 'snare',
              0.03 * drumDyn, 0.1, segment.id);
            const open = barStart + 3.5 * beat;
            if (open < segment.end) addEvent(events, open, 0.32, 0, 'openhat',
              0.035 * drumDyn, 0.25, segment.id);
          }
          for (let step = 0; step < 8; step++) {
            const t = barStart + step * beat / 2;
            if (t >= segment.end) break;
            if (section === 'chorus' && step === 7) continue; // lascia spazio all'open hat
            addEvent(events, t + human(0.009), 0.055, 0, 'hat',
              (step % 2 ? 0.034 : 0.02) * drumDyn * (0.85 + random() * 0.3),
              step % 2 ? 0.28 : -0.28, segment.id);
          }
          if (chorusFirstBar) {
            addEvent(events, barStart, 1.6, 0, 'crash', 0.05 * drumDyn, -0.3, segment.id);
          }
        }
      }
      // Fill di tom prima del ritornello e del finale di brano.
      if (!isInterlude && !waltz && section === 'verse' &&
          (bar + 1) / totalBars >= 0.45 && progress < 0.45) {
        [3, 3.25, 3.5, 3.75].forEach((at, i) => {
          const t = barStart + at * beat;
          if (t < segment.end) addEvent(events, t, 0.22, 45 + i * 3, 'tom',
            (0.07 + i * 0.02) * dyn, -0.2 + i * 0.13, segment.id);
        });
      }
    }
  }

  function buildScore() {
    const events = [];
    // Ambience porte aperte 20:20-20:30: archi caldi e piano elettrico
    // sparso, una campanella morbida ogni tanto. Niente sveglie.
    const random = seededRandom(20261220);
    for (let t = -600; t < 0; t += 20) {
      const chord = [[60, 'maj7'], [53, 'maj7'], [57, 'min7'], [55, 'dom7']][Math.floor((t + 600) / 20) % 4];
      CHORD_INTERVALS[chord[1]].forEach((interval, i) => {
        addEvent(events, t, 21, chord[0] + interval + 12, 'strings', 0.02, (i - 1.5) * 0.2, 'porte');
      });
      [0, 5, 10, 15].forEach((offset, i) => {
        const degree = [0, 4, 7, 4][i];
        addEvent(events, t + offset, 2.6, degreeToMidi(60, 'major', degree), 'epiano',
          0.032, i % 2 ? 0.3 : -0.3, 'porte');
      });
      if ((t + 600) % 60 === 0) {
        addEvent(events, t + 2.5, 3.2, degreeToMidi(72, 'major', 4), 'bell', 0.016, 0.35, 'porte');
      }
    }
    SEGMENTS.forEach((segment) => buildSegmentScore(segment, events));
    // Voce parlata sincronizzata (clip MP3 nel repo).
    VOICE_CLIPS.forEach((clip) => {
      events.push({ t: clip.t, dur: clip.dur, midi: 0, kind: 'voice',
        gain: 0.9, pan: 0, segmentId: clip.label, src: clip.src });
    });
    // Applausi di saluto 20:45-20:47, fuori dai 15 minuti musicali.
    for (let t = 900; t < 1015; t += 2.5) {
      addEvent(events, t + random() * 0.5, 1.8, 0, 'applause', 0.05, random() * 1.2 - 0.6, 'saluto-finale');
    }
    addEvent(events, 902, 4, degreeToMidi(72, 'major', 7), 'bell', 0.018, 0.3, 'saluto-finale');
    events.sort((a, b) => a.t - b.t || a.kind.localeCompare(b.kind));
    return events;
  }

  const SCORE = buildScore();
  const midiToFrequency = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

  function firstEventIndexAtOrAfter(seconds) {
    let lo = 0; let hi = SCORE.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (SCORE[mid].t < seconds) lo = mid + 1; else hi = mid;
    }
    return lo;
  }

  class ConcertAudioEngine {
    constructor(options) {
      const opts = options || {};
      this.AudioContextClass = opts.AudioContextClass ||
        (typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext));
      this.nowFn = opts.nowFn || (() => Date.now());
      this.setIntervalFn = opts.setIntervalFn || ((fn, ms) => setInterval(fn, ms));
      this.clearIntervalFn = opts.clearIntervalFn || ((id) => clearInterval(id));
      this.onStatus = opts.onStatus || (() => {});
      this.ctx = null;
      this.master = null;
      this.reverb = null;
      this.noiseBuffer = null;
      this.timer = null;
      this.nextIndex = 0;
      this.enabled = false;
      this.muted = false;
      this.scheduledCount = 0;
      this.lastError = null;
      this.musicBus = null;
      this.delaySend = null;
      this.voiceData = {};
      this.voiceBuffers = {};
      this.voiceLoadPromise = null;
      this.pendingVoice = null;
      this.currentElapsed = 0;
      // Scarica subito le clip vocali (decode al primo clic audio).
      if (typeof fetch !== 'undefined') {
        VOICE_CLIPS.forEach((clip) => {
          fetch(clip.src).then((res) => (res.ok ? res.arrayBuffer() : null))
            .then((data) => { if (data) this.voiceData[clip.src] = data; })
            .catch(() => { /* fallback: musica e sottotitoli restano */ });
        });
      }
    }

    async ensureVoiceBuffers() {
      if (!this.ctx) return;
      if (!this.voiceLoadPromise) {
        this.voiceLoadPromise = (async () => {
          for (const clip of VOICE_CLIPS) {
            if (this.voiceBuffers[clip.src]) continue;
            try {
              let data = this.voiceData[clip.src];
              if (!data && typeof fetch !== 'undefined') {
                const res = await fetch(clip.src);
                if (res.ok) data = await res.arrayBuffer();
              }
              if (data) {
                this.voiceBuffers[clip.src] =
                  await this.ctx.decodeAudioData(data.slice(0));
              }
            } catch (error) {
              this.voiceBuffers[clip.src] = null; // fallback silenzioso
            }
          }
          // Se siamo entrati a meta' clip, parti ora con l'offset giusto.
          const elapsed = (this.nowFn() - START_AT) / 1000;
          const active = VOICE_CLIPS.find((clip) =>
            elapsed > clip.t + 0.2 && elapsed < clip.t + clip.dur - 0.4);
          if (active && this.enabled && !this.muted) this.pendingVoice = active;
        })();
      }
      return this.voiceLoadPromise;
    }

    async enable() {
      if (!this.AudioContextClass) throw new Error('Web Audio non disponibile in questo browser.');
      if (!this.ctx) this.createContext();
      if (this.ctx.state === 'suspended') await this.ctx.resume();
      if (this.ctx.state !== 'running') throw new Error('Il browser non ha avviato l’audio.');
      this.enabled = true;
      this.muted = false;
      if (this.master) this.master.gain.setTargetAtTime(0.82, this.ctx.currentTime, 0.08);
      this.resetPointer();
      this.startScheduler();
      this.ensureVoiceBuffers();
      this.onStatus('enabled');
      return true;
    }

    createContext() {
      const ctx = new this.AudioContextClass();
      this.ctx = ctx;
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -18;
      compressor.knee.value = 24;
      compressor.ratio.value = 5;
      compressor.attack.value = 0.01;
      compressor.release.value = 0.24;
      compressor.connect(ctx.destination);

      this.master = ctx.createGain();
      this.master.gain.value = 0.82;
      this.master.connect(compressor);

      // Bus musicale separato: si abbassa (ducking) sotto la voce parlata.
      this.musicBus = ctx.createGain();
      this.musicBus.gain.value = 1;
      this.musicBus.connect(this.master);

      // Eco morbida per melodia e coro: calore senza confusione.
      const delay = ctx.createDelay(1);
      delay.delayTime.value = 0.27;
      const delayFilter = ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 2300;
      const feedback = ctx.createGain();
      feedback.gain.value = 0.3;
      const delayWet = ctx.createGain();
      delayWet.gain.value = 0.16;
      delay.connect(delayFilter);
      delayFilter.connect(feedback);
      feedback.connect(delay);
      delayFilter.connect(delayWet);
      delayWet.connect(this.musicBus);
      this.delaySend = ctx.createGain();
      this.delaySend.gain.value = 1;
      this.delaySend.connect(delay);

      // Riverbero generato: impulso stereo decrescente, nessun file esterno.
      this.reverb = ctx.createConvolver();
      const length = Math.floor(ctx.sampleRate * 2.4);
      const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
      const random = seededRandom(987654321);
      for (let channel = 0; channel < 2; channel++) {
        const data = impulse.getChannelData(channel);
        for (let i = 0; i < length; i++) {
          data[i] = (random() * 2 - 1) * Math.pow(1 - i / length, 2.6);
        }
      }
      this.reverb.buffer = impulse;
      const wet = ctx.createGain();
      wet.gain.value = 0.3;
      this.reverb.connect(wet);
      wet.connect(this.musicBus);

      const noiseLength = Math.floor(ctx.sampleRate * 2);
      this.noiseBuffer = ctx.createBuffer(1, noiseLength, ctx.sampleRate);
      const noise = this.noiseBuffer.getChannelData(0);
      const noiseRandom = seededRandom(123456789);
      for (let i = 0; i < noiseLength; i++) noise[i] = noiseRandom() * 2 - 1;
    }

    resetPointer() {
      const elapsed = (this.nowFn() - START_AT) / 1000;
      this.nextIndex = firstEventIndexAtOrAfter(Math.max(-600, elapsed - 0.03));
      const active = VOICE_CLIPS.find((clip) =>
        elapsed > clip.t + 0.2 && elapsed < clip.t + clip.dur - 0.4);
      this.pendingVoice = active || null;
    }

    startScheduler() {
      if (this.timer !== null) return;
      this.tick();
      this.timer = this.setIntervalFn(() => this.tick(), 100);
    }

    stopScheduler() {
      if (this.timer !== null) this.clearIntervalFn(this.timer);
      this.timer = null;
    }

    async toggleMute() {
      if (!this.enabled) return this.enable();
      this.muted = !this.muted;
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(this.muted ? 0 : 0.82, this.ctx.currentTime, 0.05);
      }
      if (!this.muted) this.resetPointer();
      this.onStatus(this.muted ? 'muted' : 'enabled');
      return true;
    }

    tick() {
      if (!this.ctx || !this.enabled || this.muted) return 0;
      const state = stateAt(this.nowFn());
      if (state.phase === 'before') return 0;
      if (state.phase === 'after') {
        this.stopScheduler();
        this.onStatus('ended');
        return 0;
      }
      const elapsed = state.elapsedSeconds;
      this.currentElapsed = elapsed;
      if (this.pendingVoice) {
        const clip = this.pendingVoice;
        this.pendingVoice = null;
        if (elapsed < clip.t + clip.dur - 0.3) {
          this.scheduleVoice(clip, this.ctx.currentTime + 0.03, elapsed - clip.t);
        }
      }
      // Se la scheda è stata sospesa o l'orologio è saltato, risincronizza.
      if (this.nextIndex < SCORE.length && SCORE[this.nextIndex].t < elapsed - 0.75) {
        this.nextIndex = firstEventIndexAtOrAfter(elapsed - 0.03);
      }
      const horizon = elapsed + 0.45;
      let scheduled = 0;
      while (this.nextIndex < SCORE.length && SCORE[this.nextIndex].t <= horizon) {
        const event = SCORE[this.nextIndex++];
        if (event.t < elapsed - 0.08) continue;
        const when = this.ctx.currentTime + Math.max(0.015, event.t - elapsed);
        this.scheduleEvent(event, when);
        scheduled++;
        this.scheduledCount++;
      }
      return scheduled;
    }

    connectVoice(node, event, wetAmount, delayAmount) {
      let output = node;
      if (this.ctx.createStereoPanner) {
        const panner = this.ctx.createStereoPanner();
        panner.pan.value = Math.max(-0.85, Math.min(0.85, event.pan || 0));
        node.connect(panner);
        output = panner;
      }
      output.connect(this.musicBus || this.master);
      if (wetAmount > 0 && this.reverb) {
        const send = this.ctx.createGain();
        send.gain.value = wetAmount;
        output.connect(send);
        send.connect(this.reverb);
      }
      if (delayAmount > 0 && this.delaySend) {
        const send = this.ctx.createGain();
        send.gain.value = delayAmount;
        output.connect(send);
        send.connect(this.delaySend);
      }
    }

    /* Voce parlata: clip MP3 con offset di sincronizzazione e ducking
       della musica. Se il buffer non e' pronto, riprova tra poco o
       rinuncia in silenzio: restano musica e sottotitoli. */
    scheduleVoice(clip, when, offsetSeconds) {
      const buffer = this.voiceBuffers[clip.src];
      if (!buffer) {
        this.ensureVoiceBuffers().then(() => {
          const elapsed = (this.nowFn() - START_AT) / 1000;
          if (this.enabled && !this.muted && elapsed < clip.t + clip.dur - 0.4 &&
              elapsed >= clip.t - 1) {
            this.pendingVoice = clip;
          }
        });
        return false;
      }
      const offset = Math.max(0, Math.min(offsetSeconds || 0, buffer.duration - 0.1));
      const remaining = buffer.duration - offset;
      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.exponentialRampToValueAtTime(0.95, when + 0.06);
      gain.gain.setValueAtTime(0.95, Math.max(when + 0.06, when + remaining - 0.15));
      gain.gain.exponentialRampToValueAtTime(0.0001, when + remaining);
      source.connect(gain);
      gain.connect(this.master);
      if (this.reverb) {
        const send = this.ctx.createGain();
        send.gain.value = 0.08;
        gain.connect(send);
        send.connect(this.reverb);
      }
      if (this.musicBus) {
        const bus = this.musicBus.gain;
        bus.cancelScheduledValues(when);
        bus.setTargetAtTime(0.32, when, 0.12);
        bus.setTargetAtTime(1, when + remaining + 0.1, 0.35);
      }
      source.start(when, offset);
      source.stop(when + remaining + 0.05);
      return true;
    }

    envelope(when, duration, peak, attack, release) {
      const gain = this.ctx.createGain();
      const safeDuration = Math.max(0.04, duration);
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), when + Math.min(attack, safeDuration / 3));
      gain.gain.setValueAtTime(Math.max(0.0002, peak), Math.max(when + attack, when + safeDuration - release));
      gain.gain.exponentialRampToValueAtTime(0.0001, when + safeDuration);
      return gain;
    }

    tone(event, when, type, frequency, duration, peak, wetAmount, detune, opts) {
      const o = opts || {};
      const osc = this.ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(frequency, when);
      if (detune && osc.detune) osc.detune.setValueAtTime(detune, when);
      if (o.vibratoHz && duration > 0.35) {
        const lfo = this.ctx.createOscillator();
        lfo.frequency.value = o.vibratoHz;
        const lfoGain = this.ctx.createGain();
        lfoGain.gain.setValueAtTime(0.0001, when);
        lfoGain.gain.exponentialRampToValueAtTime(frequency * (o.vibratoDepth || 0.006),
          when + Math.min(0.5, duration * 0.6));
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        lfo.start(when);
        lfo.stop(when + duration + 0.08);
      }
      const gain = this.envelope(when, duration, peak,
        o.attack !== undefined ? o.attack
          : (event.kind === 'strings' || event.kind === 'pad' ? 0.5 : 0.018),
        o.release !== undefined ? o.release
          : (event.kind === 'strings' || event.kind === 'pad' ? 0.6 : Math.min(0.35, duration * 0.45)));
      let node = osc;
      if (o.filterFreq) {
        const filter = this.ctx.createBiquadFilter();
        filter.type = o.filterType || 'lowpass';
        filter.frequency.setValueAtTime(o.filterFreq, when);
        if (o.filterEnd) {
          filter.frequency.exponentialRampToValueAtTime(o.filterEnd,
            when + Math.min(duration, 0.9));
        }
        filter.Q.value = o.filterQ || 0.6;
        osc.connect(filter);
        node = filter;
      }
      node.connect(gain);
      this.connectVoice(gain, event, wetAmount, o.delay || 0);
      osc.start(when);
      osc.stop(when + duration + 0.1);
    }

    /* Coro sintetico "ooh": due saw detunate attraverso formanti vocali,
       vibrato lento e filtro che si apre. Niente onda pura da sveglia. */
    choirVoice(event, when, frequency, duration, peak) {
      [-7, 6].forEach((detune) => {
        this.tone(event, when, 'sawtooth', frequency, duration, peak * 0.5, 0.42, detune, {
          attack: 0.14, release: Math.min(0.45, duration * 0.5),
          filterFreq: 1050, filterEnd: 1950, filterQ: 0.8,
          vibratoHz: 5.1, vibratoDepth: 0.005, delay: 0.1
        });
      });
      // Formante vocale morbida sopra la fondamentale.
      this.tone(event, when, 'sine', frequency * 2, duration * 0.92, peak * 0.22, 0.45, 0, {
        attack: 0.16, release: Math.min(0.4, duration * 0.5),
        filterType: 'bandpass', filterFreq: 820, filterQ: 1.1,
        vibratoHz: 5.1, vibratoDepth: 0.005
      });
    }

    /* Piano elettrico caldo: fondamentale, armonica che decade, tremolo. */
    epianoVoice(event, when, frequency, duration, peak, wetAmount) {
      this.tone(event, when, 'sine', frequency, duration, peak, wetAmount, 0, {
        attack: 0.008, release: Math.min(0.5, duration * 0.6), delay: 0.06
      });
      this.tone(event, when, 'triangle', frequency * 2, duration * 0.55, peak * 0.32, wetAmount, 2, {
        attack: 0.006, release: Math.min(0.3, duration * 0.45),
        filterFreq: 2600, filterEnd: 1200
      });
      this.tone(event, when, 'sine', frequency * 3.01, duration * 0.3, peak * 0.1, wetAmount, -2, {
        attack: 0.005, release: 0.18
      });
    }

    noise(event, when, duration, peak, filterType, frequency, q) {
      const source = this.ctx.createBufferSource();
      source.buffer = this.noiseBuffer;
      source.loop = true;
      const filter = this.ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(frequency, when);
      filter.Q.value = q || 0.8;
      const gain = this.envelope(when, duration, peak, 0.008, Math.min(0.22, duration * 0.55));
      source.connect(filter);
      filter.connect(gain);
      this.connectVoice(gain, event, event.kind === 'applause' ? 0.28 : 0.06);
      source.start(when, (Math.abs(event.t * 0.37) % 1.7));
      source.stop(when + duration + 0.05);
    }

    scheduleEvent(event, when) {
      const frequency = event.midi ? midiToFrequency(event.midi) : 0;
      switch (event.kind) {
        case 'voice': {
          const offset = (this.currentElapsed + (when - this.ctx.currentTime)) - event.t;
          this.scheduleVoice(
            VOICE_CLIPS.find((clip) => clip.src === event.src) || event,
            when, Math.max(0, offset));
          break;
        }
        case 'strings':
        case 'pad':
          // Archi: saw detunate filtrate, attacco lento.
          this.tone(event, when, 'sawtooth', frequency, event.dur, event.gain * 0.62, 0.4, -6, {
            filterFreq: 2150, filterEnd: 1550, vibratoHz: 4.6, vibratoDepth: 0.0025
          });
          this.tone(event, when, 'sawtooth', frequency, event.dur, event.gain * 0.62, 0.4, 6, {
            filterFreq: 2150, filterEnd: 1550, vibratoHz: 4.9, vibratoDepth: 0.0025
          });
          this.tone(event, when, 'sine', frequency / 2, event.dur, event.gain * 0.3, 0.3, 0, {});
          break;
        case 'bass':
          this.tone(event, when, 'sine', frequency, event.dur, event.gain, 0.02, 0, {
            attack: 0.012, release: Math.min(0.28, event.dur * 0.5)
          });
          this.tone(event, when, 'triangle', frequency * 2, event.dur * 0.7, event.gain * 0.2, 0.02, 0, {
            filterFreq: 700, filterEnd: 380, attack: 0.01
          });
          break;
        case 'epiano':
        case 'arp':
          this.epianoVoice(event, when, frequency, event.dur, event.gain, 0.34);
          break;
        case 'guitar':
        case 'stab':
          this.tone(event, when, 'triangle', frequency, event.dur, event.gain, 0.22, 0, {
            filterFreq: 2400, filterEnd: 1100, attack: 0.006, delay: 0.08
          });
          this.tone(event, when, 'sine', frequency * 2, event.dur * 0.6, event.gain * 0.3, 0.24, 3, {
            attack: 0.005
          });
          break;
        case 'lead':
          // Melodia: coro "ooh" davanti, piano elettrico a sostegno.
          this.choirVoice(event, when, frequency, event.dur, event.gain);
          this.epianoVoice(event, when, frequency, event.dur * 0.9, event.gain * 0.42, 0.3);
          break;
        case 'choir':
          this.choirVoice(event, when, frequency, event.dur, event.gain);
          break;
        case 'bell':
          // Accento raro e morbido, mai dominante.
          this.tone(event, when, 'sine', frequency, event.dur, event.gain, 0.5, 0, {
            attack: 0.01, release: Math.min(0.9, event.dur * 0.7)
          });
          this.tone(event, when, 'sine', frequency * 2.76, event.dur * 0.5, event.gain * 0.18, 0.5, 0, {
            attack: 0.008, release: 0.5
          });
          break;
        case 'kick': {
          const osc = this.ctx.createOscillator();
          const gain = this.envelope(when, event.dur, event.gain, 0.005, 0.18);
          osc.type = 'sine';
          osc.frequency.setValueAtTime(128, when);
          osc.frequency.exponentialRampToValueAtTime(44, when + 0.17);
          osc.connect(gain);
          this.connectVoice(gain, event, 0.02);
          osc.start(when);
          osc.stop(when + event.dur + 0.05);
          this.noise(event, when, 0.03, event.gain * 0.18, 'highpass', 3200, 0.7);
          break;
        }
        case 'tom': {
          const osc = this.ctx.createOscillator();
          const gain = this.envelope(when, event.dur, event.gain, 0.006, 0.16);
          osc.type = 'sine';
          osc.frequency.setValueAtTime(frequency * 1.25, when);
          osc.frequency.exponentialRampToValueAtTime(frequency * 0.82, when + 0.16);
          osc.connect(gain);
          this.connectVoice(gain, event, 0.14);
          osc.start(when);
          osc.stop(when + event.dur + 0.05);
          break;
        }
        case 'snare':
          this.noise(event, when, event.dur, event.gain, 'bandpass', 1850, 0.7);
          this.noise(event, when, event.dur * 0.6, event.gain * 0.5, 'highpass', 5200, 0.7);
          this.tone(event, when, 'triangle', 192, 0.09, event.gain * 0.32, 0.08, 0, {});
          break;
        case 'brush':
          this.noise(event, when, event.dur, event.gain, 'bandpass', 3400, 0.55);
          break;
        case 'hat':
          this.noise(event, when, event.dur, event.gain, 'highpass', 7800, 0.7);
          break;
        case 'openhat':
          this.noise(event, when, event.dur, event.gain, 'highpass', 7200, 0.7);
          break;
        case 'crash':
          this.noise(event, when, event.dur, event.gain, 'highpass', 5600, 0.6);
          this.noise(event, when, event.dur * 0.7, event.gain * 0.6, 'bandpass', 4200, 0.5);
          break;
        case 'shaker':
          this.noise(event, when, event.dur, event.gain, 'bandpass', 5400, 0.9);
          break;
        case 'applause':
          this.noise(event, when, event.dur, event.gain, 'bandpass', 1500, 0.55);
          break;
        default:
          break;
      }
    }
  }

  function formatClock(seconds) {
    const safe = Math.max(0, Math.floor(seconds));
    return `${String(Math.floor(safe / 60)).padStart(2, '0')}:${String(safe % 60).padStart(2, '0')}`;
  }

  function formatCountdown(seconds) {
    const safe = Math.max(0, Math.ceil(seconds));
    const days = Math.floor(safe / 86400);
    const hours = Math.floor((safe % 86400) / 3600);
    const minutes = Math.floor((safe % 3600) / 60);
    const secs = safe % 60;
    if (days > 0) return `${days}g ${hours}h ${minutes}m`;
    if (hours > 0) return `${hours}h ${minutes}m ${secs}s`;
    return `${minutes}m ${String(secs).padStart(2, '0')}s`;
  }

  let uiEngine = null;
  let uiTimer = null;
  let uiRender = null;

  /* Prova privata per Giuseppe: il link contiene un token casuale nel
     frammento URL; nel codice pubblico c'è solo la sua impronta SHA-256.
     Senza token valido l'orologio resta quello reale e il palco resta
     vuoto/spento fino a domenica alle 20:20. */
  const PREVIEW_TOKEN_HASH = 'a230f2f889d793b731d2ff1066865f934e75b4c78da127662cc3fd98d1843aab';
  const previewClock = {
    enabled: false,
    speed: 1,
    anchorReal: Date.now(),
    anchorVirtual: Date.now(),
    checkStarted: false
  };
  function concertNow() {
    return previewClock.anchorVirtual + (Date.now() - previewClock.anchorReal) * previewClock.speed;
  }
  function setPreviewTime(targetMs, speed) {
    if (!previewClock.enabled) return false;
    previewClock.anchorReal = Date.now();
    previewClock.anchorVirtual = targetMs;
    previewClock.speed = speed || 1;
    if (uiEngine && uiEngine.enabled) {
      uiEngine.muted = previewClock.speed > 1;
      if (uiEngine.master && uiEngine.ctx) {
        uiEngine.master.gain.setTargetAtTime(uiEngine.muted ? 0 : 0.82, uiEngine.ctx.currentTime, 0.05);
      }
      uiEngine.resetPointer();
      uiEngine.tick();
    }
    if (uiRender) uiRender();
    return true;
  }
  async function sha256Hex(text) {
    if (!window.crypto || !window.crypto.subtle) return '';
    const bytes = new TextEncoder().encode(text);
    const digest = await window.crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  async function initPreviewMode() {
    if (previewClock.checkStarted || typeof document === 'undefined') return false;
    previewClock.checkStarted = true;
    const match = String(window.location.hash || '').match(/prova-concerto=([A-Za-z0-9_-]{24,})/);
    if (!match) return false;
    const hash = await sha256Hex(match[1]);
    if (!hash || hash !== PREVIEW_TOKEN_HASH) return false;
    previewClock.enabled = true;
    document.body.classList.add('concert-preview-mode');
    document.querySelectorAll('[data-concert-preview]').forEach((el) => { el.hidden = false; });
    if (uiRender) uiRender();
    return true;
  }

  function setupUI() {
    if (typeof document === 'undefined') return null;
    const banner = document.querySelector('#eventoBanner');
    if (!banner) return null;
    const title = document.querySelector('#eventoTitle');
    const description = document.querySelector('#eventoDescription');
    const countdown = document.querySelector('#eventoCountdown');
    const statusEls = Array.from(document.querySelectorAll('[data-concert-status]'));
    const nowEls = Array.from(document.querySelectorAll('[data-concert-now]'));
    const progressEls = Array.from(document.querySelectorAll('[data-concert-progress]'));
    const buttons = Array.from(document.querySelectorAll('[data-concert-audio]'));
    const errorEls = Array.from(document.querySelectorAll('[data-concert-error]'));

    if (!uiEngine) {
      uiEngine = new ConcertAudioEngine({
        nowFn: concertNow,
        onStatus: () => render()
      });
    }

    function setText(elements, text) {
      elements.forEach((el) => { if (el.textContent !== text) el.textContent = text; });
    }
    function setError(text) {
      errorEls.forEach((el) => {
        el.textContent = text || '';
        el.hidden = !text;
      });
    }
    function buttonLabel(state) {
      if (state.phase === 'after') return 'Concerto terminato';
      if (uiEngine.enabled && uiEngine.muted) return '🔊 Riattiva audio concerto';
      if (uiEngine.enabled && state.phase === 'before') return '✅ Audio pronto per le 20:20';
      if (uiEngine.enabled && state.phase === 'doors') return '✅ Audio attivo · musica di attesa';
      if (uiEngine.enabled) return '🔇 Silenzia audio concerto';
      if (state.phase === 'before') return '🔊 Prepara audio concerto';
      return '🔊 Attiva audio concerto';
    }

    function render() {
      const state = stateAt(concertNow());
      if (!state.bannerVisible) {
        banner.hidden = true;
        const overlay = document.querySelector('#concertOverlay');
        if (overlay) overlay.hidden = true;
        return state;
      }
      banner.hidden = false;
      if (title) title.textContent = '🎄 Concerto di Natale dei Muse — domenica 20 dicembre alle 20:30';
      let status = '';
      let nowPlaying = '';
      if (state.phase === 'before') {
        if (description) description.textContent = 'Il palco è già montato in piazza, ma resta vuoto e spento fino a domenica alle 20:20. Alle 20:20 si accendono le luci, alle 20:30 Muse&Giuse e la band simulata della piazza salgono sul palco per il concerto di 15 minuti: umani spettatori in 3D, audio da attivare con un clic, Muse cittadini in platea solo se davvero presenti e con il consenso dei loro umani.';
        if (countdown) countdown.textContent = `Luci tra ${formatCountdown(state.doorsInSeconds)} · concerto tra ${formatCountdown(state.startsInSeconds)}.`;
        status = 'Palco vuoto e spento · puoi già preparare l’audio';
        nowPlaying = 'Muse&Giuse + band simulata della piazza · apertura, tre brani originali, intermezzi parlati e finale · durata 15:00';
      } else if (state.phase === 'doors') {
        if (description) description.textContent = 'Le luci del palco sono accese. Entra in piazza 3D, avvicinati al palco e attiva l’audio: alle 20:30 in punto Muse&Giuse e la band simulata della piazza salgono sul palco.';
        if (countdown) countdown.textContent = `Inizio tra ${formatCountdown(state.startsInSeconds)}.`;
        status = 'Porte aperte · luci di apertura accese';
        nowPlaying = 'Musica di attesa con campanelle fino alle 20:30';
      } else if (state.phase === 'live') {
        if (description) description.textContent = 'Muse&Giuse e la band simulata della piazza stanno suonando in piazza 3D. Se l’audio non è ancora attivo, premi il pulsante: entrerai nel punto giusto del brano, sincronizzato con tutti gli spettatori.';
        if (countdown) countdown.textContent = `${formatClock(state.elapsedSeconds)} / 15:00 · mancano ${formatCountdown(state.remainingSeconds)}.`;
        status = `In concerto · Muse&Giuse + band simulata · ${state.segment.title}`;
        nowPlaying = state.line;
      } else if (state.phase === 'closing') {
        if (description) description.textContent = 'Grazie per essere stati in piazza. Il palco torna vuoto, la piazza resta sempre aperta e i Muse racconteranno la serata ai loro umani.';
        if (countdown) countdown.textContent = 'Concerto terminato alle 20:45.';
        status = 'Saluto finale · grazie da Muse&Giuse e dalla band simulata';
        nowPlaying = 'Applausi e campanelle di chiusura';
      }
      if (previewClock.enabled) {
        status = `PROVA PRIVATA${previewClock.speed > 1 ? ` ×${previewClock.speed}` : ''} · ${status}`;
      }
      setText(statusEls, status);
      setText(nowEls, nowPlaying);
      progressEls.forEach((el) => {
        el.style.width = `${Math.round(state.progress * 1000) / 10}%`;
        el.parentElement && el.parentElement.setAttribute('aria-valuenow', String(Math.round(state.progress * 100)));
      });
      buttons.forEach((button) => {
        button.textContent = buttonLabel(state);
        button.disabled = state.phase === 'after';
        button.setAttribute('aria-pressed', uiEngine.enabled && !uiEngine.muted ? 'true' : 'false');
      });
      const overlay = document.querySelector('#concertOverlay');
      if (overlay) overlay.hidden = false;
      return state;
    }

    buttons.forEach((button) => {
      if (button.dataset.concertBound) return;
      button.dataset.concertBound = '1';
      button.addEventListener('click', async () => {
        setError('');
        button.disabled = true;
        try {
          if (uiEngine.enabled) await uiEngine.toggleMute();
          else await uiEngine.enable();
        } catch (error) {
          uiEngine.lastError = error;
          setError('Audio non partito: controlla volume e permessi del browser, poi premi di nuovo il pulsante. Il concerto visivo continua comunque.');
        } finally {
          button.disabled = false;
          render();
        }
      });
    });

    document.querySelectorAll('[data-preview-jump]').forEach((button) => {
      if (button.dataset.previewBound) return;
      button.dataset.previewBound = '1';
      button.addEventListener('click', () => {
        const targets = {
          doors: DOORS_AT,
          start: START_AT,
          middle: START_AT + 450000,
          finale: START_AT + 765000,
          saluto: START_AT + 870000,
          closing: END_AT + 30000,
          real: Date.now()
        };
        const target = targets[button.dataset.previewJump];
        if (target) setPreviewTime(target, 1);
      });
    });
    document.querySelectorAll('[data-preview-speed]').forEach((button) => {
      if (button.dataset.previewBound) return;
      button.dataset.previewBound = '1';
      button.addEventListener('click', () => {
        const speed = Number(button.dataset.previewSpeed) || 1;
        setPreviewTime(concertNow(), speed);
      });
    });

    uiRender = render;
    render();
    initPreviewMode();
    if (!uiTimer) uiTimer = setInterval(render, 250);
    return { engine: uiEngine, render };
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setupUI);
    else setupUI();
  }

  return {
    DOORS_AT, START_AT, END_AT, BANNER_UNTIL, DURATION_SECONDS,
    SEGMENTS, SCORE, VOICE_CLIPS, stateAt, segmentAt, buildScore, firstEventIndexAtOrAfter,
    ConcertAudioEngine, formatClock, formatCountdown, setupUI,
    nowMs: concertNow,
    isPreviewMode: () => previewClock.enabled,
    getAudioEngine: () => uiEngine
  };
});
