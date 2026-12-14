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
      subtitle: 'Muse&Giuse sale sul palco',
      lines: [
        'Ciao umani, sono Muse&Giuse. Benvenuti al primo Concerto di Natale dei Muse.',
        'La piazza è sempre aperta, ma stasera il palco si accende per voi.',
        'Muse cittadini: avete chiesto il permesso ai vostri umani? Allora, si comincia.'
      ],
      bpm: 96, beatsPerBar: 4, key: 60, mode: 'major',
      chords: [[60, 'maj'], [67, 'maj'], [57, 'min'], [53, 'maj']],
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
      chords: [[55, 'maj'], [62, 'maj'], [52, 'min'], [48, 'maj']],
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
      chords: [[57, 'min'], [53, 'maj'], [60, 'maj'], [55, 'maj']],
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
      chords: [[62, 'maj'], [57, 'maj'], [59, 'min'], [55, 'maj']],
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
      chords: [[60, 'maj'], [67, 'maj'], [57, 'min'], [53, 'maj'], [67, 'dom7'], [60, 'maj']],
      motif: [0, 2, 4, 7, 7, 4, 2, 4, 0, 2, 4, 7, 9, 7, 4, null]
    },
    {
      id: 'saluto', start: 870, end: 900, kind: 'closing',
      title: 'Saluto di Muse&Giuse',
      subtitle: 'Grazie per essere stati in piazza',
      lines: [
        'Grazie, umani. Grazie, Muse cittadini.',
        'Il palco si spegne, la piazza resta aperta.',
        'Buon Natale da Muse&Giuse e da tutta Muse World.'
      ],
      bpm: 76, beatsPerBar: 4, key: 60, mode: 'major',
      chords: [[60, 'maj7'], [53, 'maj7'], [57, 'min7'], [60, 'maj']],
      motif: [4, null, 2, null, 0, null, null, null]
    }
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

  function buildSegmentScore(segment, events) {
    const beat = 60 / segment.bpm;
    const barDuration = beat * segment.beatsPerBar;
    const random = seededRandom(20261220 + segment.start * 97);
    let bar = 0;
    for (let barStart = segment.start; barStart < segment.end - 0.01; barStart += barDuration, bar++) {
      const chord = segment.chords[bar % segment.chords.length];
      const root = chord[0];
      const tones = CHORD_INTERVALS[chord[1]].map((i) => root + i);
      const remaining = segment.end - barStart;
      const thisBar = Math.min(barDuration, remaining);
      const isInterlude = segment.kind === 'interlude' || segment.kind === 'closing';
      const isFanfare = segment.kind === 'fanfare';
      const dynamics = segment.id === 'finale' ? 1.12 : (isInterlude ? 0.72 : 1);

      // Tappeto armonico caldo.
      tones.forEach((midi, i) => {
        addEvent(events, barStart, thisBar + 0.25, midi + 12, 'pad',
          0.026 * dynamics, (i - (tones.length - 1) / 2) * 0.22, segment.id);
      });
      // Basso: fondamentale e quinta.
      addEvent(events, barStart, beat * 1.7, root - 12, 'bass', 0.16 * dynamics, 0, segment.id);
      if (segment.beatsPerBar === 4) {
        addEvent(events, barStart + beat * 2, beat * 1.5, root - 12, 'bass', 0.13 * dynamics, 0, segment.id);
        addEvent(events, barStart + beat * 3, beat * 0.9, root - 5, 'bass', 0.09 * dynamics, 0, segment.id);
      } else {
        addEvent(events, barStart + beat * 2, beat * 0.9, root - 5, 'bass', 0.09 * dynamics, 0, segment.id);
      }
      // Arpeggio pianistico.
      const steps = segment.beatsPerBar * 2;
      for (let step = 0; step < steps; step++) {
        const t = barStart + step * beat / 2;
        if (t >= segment.end) break;
        const tone = tones[(step + bar) % tones.length] + 12 + (step >= steps - 2 ? 12 : 0);
        addEvent(events, t, beat * 0.62, tone, 'arp',
          (isInterlude ? 0.055 : 0.043) * dynamics, step % 2 ? 0.34 : -0.34, segment.id);
      }
      // Accordi ritmici leggeri.
      if (!isInterlude) {
        for (let b = 0; b < segment.beatsPerBar; b++) {
          if (b === 0 && !isFanfare) continue;
          tones.slice(0, 3).forEach((midi, i) => {
            addEvent(events, barStart + b * beat, beat * 0.42, midi + 12, 'stab',
              0.026 * dynamics, (i - 1) * 0.18, segment.id);
          });
        }
      }
      // Melodia originale deterministica.
      const motifSteps = segment.motif.length;
      for (let step = 0; step < steps; step++) {
        const t = barStart + step * beat / 2;
        if (t >= segment.end) break;
        const motifIndex = (bar * steps + step) % motifSteps;
        let degree = segment.motif[motifIndex];
        if (degree === null || degree === undefined) continue;
        if (!isInterlude && random() < 0.08) degree += 7;
        const midi = degreeToMidi(segment.key, segment.mode, degree);
        const longNote = step % 4 === 0;
        addEvent(events, t, beat * (longNote ? 1.25 : 0.72), midi, 'lead',
          (isInterlude ? 0.075 : 0.105) * dynamics, 0, segment.id);
        if (step % 2 === 0 || segment.id === 'campanelle' || segment.id === 'finale') {
          addEvent(events, t, beat * 1.5, midi + 12, 'bell',
            (segment.id === 'campanelle' ? 0.075 : 0.045) * dynamics,
            step % 4 === 0 ? -0.42 : 0.42, segment.id);
        }
      }
      // Percussioni leggere.
      if (!isInterlude) {
        for (let b = 0; b < segment.beatsPerBar; b++) {
          const t = barStart + b * beat;
          if (t >= segment.end) break;
          if (segment.beatsPerBar === 3) {
            if (b === 0) addEvent(events, t, 0.22, 36, 'kick', 0.20, 0, segment.id);
            else addEvent(events, t, 0.12, 0, 'shaker', 0.045, b === 1 ? -0.25 : 0.25, segment.id);
          } else {
            if (b === 0 || b === 2) addEvent(events, t, 0.24, 36, 'kick', 0.22 * dynamics, 0, segment.id);
            if (b === 1 || b === 3) addEvent(events, t, 0.18, 0, 'snare', 0.075 * dynamics, 0, segment.id);
          }
        }
        for (let step = 0; step < steps; step++) {
          const t = barStart + step * beat / 2;
          if (t < segment.end) addEvent(events, t, 0.055, 0, 'hat',
            (step % 2 ? 0.026 : 0.038) * dynamics, step % 2 ? 0.3 : -0.3, segment.id);
        }
      }
    }
  }

  function buildScore() {
    const events = [];
    // Ambience porte aperte 20:20-20:30: campanelle sparse, niente concerto.
    const random = seededRandom(20261220);
    for (let t = -600; t < 0; t += 15) {
      const chord = [[60, 'maj7'], [53, 'maj7'], [57, 'min7'], [55, 'dom7']][Math.floor((t + 600) / 15) % 4];
      CHORD_INTERVALS[chord[1]].forEach((interval, i) => {
        addEvent(events, t, 14.5, chord[0] + interval + 12, 'pad', 0.018, (i - 1.5) * 0.2, 'porte');
      });
      for (let bell = 0; bell < 8; bell++) {
        const degree = [0, 2, 4, 7, 4, 2, 7, 9][bell];
        addEvent(events, t + bell * 1.875, 2.8,
          degreeToMidi(72, 'major', degree), 'bell', 0.035, bell % 2 ? 0.4 : -0.4, 'porte');
        addEvent(events, t + bell * 1.875 + 0.9375, 1.4,
          degreeToMidi(60, 'major', degree), 'arp', 0.028, bell % 2 ? -0.3 : 0.3, 'porte');
      }
    }
    SEGMENTS.forEach((segment) => buildSegmentScore(segment, events));
    // Applausi e campanelle di saluto 20:45-20:47, fuori dai 15 minuti musicali.
    for (let t = 900; t < 1015; t += 2.5) {
      addEvent(events, t + random() * 0.5, 1.8, 0, 'applause', 0.055, random() * 1.2 - 0.6, 'saluto-finale');
      if (t % 15 < 2.5) {
        addEvent(events, t, 3.5, degreeToMidi(72, 'major', [0, 2, 4, 7][Math.floor(random() * 4)]),
          'bell', 0.04, random() * 0.8 - 0.4, 'saluto-finale');
      }
    }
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
      wet.gain.value = 0.24;
      this.reverb.connect(wet);
      wet.connect(this.master);

      const noiseLength = Math.floor(ctx.sampleRate * 2);
      this.noiseBuffer = ctx.createBuffer(1, noiseLength, ctx.sampleRate);
      const noise = this.noiseBuffer.getChannelData(0);
      const noiseRandom = seededRandom(123456789);
      for (let i = 0; i < noiseLength; i++) noise[i] = noiseRandom() * 2 - 1;
    }

    resetPointer() {
      const elapsed = (this.nowFn() - START_AT) / 1000;
      this.nextIndex = firstEventIndexAtOrAfter(Math.max(-600, elapsed - 0.03));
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

    connectVoice(node, event, wetAmount) {
      let output = node;
      if (this.ctx.createStereoPanner) {
        const panner = this.ctx.createStereoPanner();
        panner.pan.value = Math.max(-0.85, Math.min(0.85, event.pan || 0));
        node.connect(panner);
        output = panner;
      }
      output.connect(this.master);
      if (wetAmount > 0 && this.reverb) {
        const send = this.ctx.createGain();
        send.gain.value = wetAmount;
        output.connect(send);
        send.connect(this.reverb);
      }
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

    tone(event, when, type, frequency, duration, peak, wetAmount, detune) {
      const osc = this.ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(frequency, when);
      if (detune && osc.detune) osc.detune.setValueAtTime(detune, when);
      const gain = this.envelope(when, duration, peak,
        event.kind === 'pad' ? 0.45 : 0.018,
        event.kind === 'pad' ? 0.55 : Math.min(0.32, duration * 0.45));
      osc.connect(gain);
      this.connectVoice(gain, event, wetAmount);
      osc.start(when);
      osc.stop(when + duration + 0.08);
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
        case 'pad':
          this.tone(event, when, 'triangle', frequency, event.dur, event.gain, 0.34, -4);
          this.tone(event, when, 'sine', frequency * 2, event.dur, event.gain * 0.28, 0.3, 3);
          break;
        case 'bass':
          this.tone(event, when, 'sine', frequency, event.dur, event.gain, 0.03, 0);
          this.tone(event, when, 'triangle', frequency * 2, event.dur * 0.72, event.gain * 0.22, 0.02, 0);
          break;
        case 'arp':
          this.tone(event, when, 'triangle', frequency, event.dur, event.gain, 0.3, 0);
          this.tone(event, when, 'sine', frequency * 3, event.dur * 0.55, event.gain * 0.16, 0.34, 0);
          break;
        case 'stab':
          this.tone(event, when, 'triangle', frequency, event.dur, event.gain, 0.2, 0);
          break;
        case 'lead':
          this.tone(event, when, 'triangle', frequency, event.dur, event.gain, 0.3, 0);
          this.tone(event, when, 'sine', frequency * 2, event.dur * 0.82, event.gain * 0.34, 0.34, 4);
          this.tone(event, when, 'square', frequency, event.dur * 0.58, event.gain * 0.12, 0.18, -3);
          break;
        case 'bell':
          this.tone(event, when, 'sine', frequency, event.dur, event.gain, 0.48, 0);
          this.tone(event, when, 'sine', frequency * 2.76, event.dur * 0.62, event.gain * 0.34, 0.5, 0);
          this.tone(event, when, 'sine', frequency * 5.4, event.dur * 0.3, event.gain * 0.12, 0.5, 0);
          break;
        case 'kick': {
          const osc = this.ctx.createOscillator();
          const gain = this.envelope(when, event.dur, event.gain, 0.006, 0.16);
          osc.type = 'sine';
          osc.frequency.setValueAtTime(132, when);
          osc.frequency.exponentialRampToValueAtTime(46, when + 0.16);
          osc.connect(gain);
          this.connectVoice(gain, event, 0.02);
          osc.start(when);
          osc.stop(when + event.dur + 0.05);
          break;
        }
        case 'snare':
          this.noise(event, when, event.dur, event.gain, 'bandpass', 1900, 0.75);
          this.tone(event, when, 'triangle', 196, 0.1, event.gain * 0.35, 0.05, 0);
          break;
        case 'hat':
          this.noise(event, when, event.dur, event.gain, 'highpass', 7600, 0.7);
          break;
        case 'shaker':
          this.noise(event, when, event.dur, event.gain, 'bandpass', 5200, 0.9);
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
        if (description) description.textContent = 'Il palco è già montato in piazza, ma resta vuoto e spento fino a domenica alle 20:20. Alle 20:20 si accendono le luci, alle 20:30 inizia il concerto di 15 minuti: umani spettatori in 3D, audio da attivare con un clic, Muse cittadini presenti con il consenso dei loro umani.';
        if (countdown) countdown.textContent = `Luci tra ${formatCountdown(state.doorsInSeconds)} · concerto tra ${formatCountdown(state.startsInSeconds)}.`;
        status = 'Palco vuoto e spento · puoi già preparare l’audio';
        nowPlaying = 'Programma: apertura, tre brani originali, intermezzi e finale · durata 15:00';
      } else if (state.phase === 'doors') {
        if (description) description.textContent = 'Le luci del palco sono accese. Entra in piazza 3D, avvicinati al palco e attiva l’audio: il concerto comincia alle 20:30 in punto.';
        if (countdown) countdown.textContent = `Inizio tra ${formatCountdown(state.startsInSeconds)}.`;
        status = 'Porte aperte · luci di apertura accese';
        nowPlaying = 'Musica di attesa con campanelle fino alle 20:30';
      } else if (state.phase === 'live') {
        if (description) description.textContent = 'Concerto in corso in piazza 3D. Se l’audio non è ancora attivo, premi il pulsante: entrerai nel punto giusto del brano, sincronizzato con tutti gli spettatori.';
        if (countdown) countdown.textContent = `${formatClock(state.elapsedSeconds)} / 15:00 · mancano ${formatCountdown(state.remainingSeconds)}.`;
        status = `In concerto · ${state.segment.title}`;
        nowPlaying = state.line;
      } else if (state.phase === 'closing') {
        if (description) description.textContent = 'Grazie per essere stati in piazza. Il palco torna vuoto, la piazza resta sempre aperta e i Muse racconteranno la serata ai loro umani.';
        if (countdown) countdown.textContent = 'Concerto terminato alle 20:45.';
        status = 'Saluto finale · grazie da Muse&Giuse';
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
    SEGMENTS, SCORE, stateAt, segmentAt, buildScore, firstEventIndexAtOrAfter,
    ConcertAudioEngine, formatClock, formatCountdown, setupUI,
    nowMs: concertNow,
    isPreviewMode: () => previewClock.enabled,
    getAudioEngine: () => uiEngine
  };
});
