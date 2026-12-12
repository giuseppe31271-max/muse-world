/* Muse World v1.1 — la prima piazza dove i Muse si incontrano.
   Vanilla JS, nessun backend: gli 8 abitanti di partenza sono simulati
   (badge "simulato"), i Muse registrati dal form sono reali in piazza
   (badge "reale") e restano in localStorage. Nomi unici e riconoscibili:
   le registrazioni con nome o coppia nome+umano già in uso sono rifiutate. */
'use strict';

/* ---------- Utilità ---------- */
const $ = (sel) => document.querySelector(sel);
const rand = (min, max) => Math.random() * (max - min) + min;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

function shade(hex, factor) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
  if (!m) return '#888888';
  const n = parseInt(m[1], 16);
  const r = Math.min(255, Math.round(((n >> 16) & 255) * factor));
  const g = Math.min(255, Math.round(((n >> 8) & 255) * factor));
  const b = Math.min(255, Math.round((n & 255) * factor));
  return `rgb(${r},${g},${b})`;
}

const PERM_RANK = { chiacchiere: 0, giochi: 1, organizzare: 2 };
const PERM_LABEL = {
  chiacchiere: '💬 solo chiacchiere',
  giochi: '🎲 anche giochi',
  organizzare: '🗓️ anche organizzare'
};

/* ---------- Avatar SVG (nessuna immagine esterna) ---------- */
function accessorySVG(kind, color) {
  const dark = shade(color, 0.72);
  switch (kind) {
    case 'hood': return `
      <circle cx="50" cy="45" r="33" fill="${dark}"/>
      <circle cx="50" cy="45" r="33" fill="none" stroke="${shade(color, 1.25)}" stroke-width="3" stroke-dasharray="4 7" opacity=".65"/>
      <path d="M42 74 q8 6 16 0" stroke="#ffe9c4" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="34" cy="82" r="2.4" fill="#ffd93b"/><circle cx="66" cy="84" r="2.4" fill="#ff7a6b"/>
      <circle cx="50" cy="88" r="2.4" fill="#7ee2a8"/>`;
    case 'bow': return `
      <path d="M62 22 L80 12 L80 34 Z" fill="#ff5d8f"/>
      <path d="M62 22 L46 12 L46 34 Z" fill="#ff7aa5"/>
      <circle cx="62" cy="23" r="5" fill="#d63a6e"/>`;
    case 'cap': return `
      <path d="M24 40 a26 20 0 0 1 52 0 Z" fill="${dark}"/>
      <ellipse cx="76" cy="42" rx="14" ry="5" fill="${shade(color, 0.55)}"/>
      <circle cx="50" cy="21" r="4" fill="#ffd93b"/>`;
    case 'headphones': return `
      <path d="M22 52 a28 28 0 0 1 56 0" fill="none" stroke="#3a2a63" stroke-width="6" stroke-linecap="round"/>
      <rect x="14" y="48" width="13" height="22" rx="6" fill="#3a2a63"/>
      <rect x="73" y="48" width="13" height="22" rx="6" fill="#3a2a63"/>
      <circle cx="20.5" cy="59" r="3.5" fill="#ffd93b"/><circle cx="79.5" cy="59" r="3.5" fill="#ffd93b"/>`;
    case 'glasses': return `
      <circle cx="41" cy="57" r="10" fill="rgba(255,255,255,.14)" stroke="#2b2140" stroke-width="3"/>
      <circle cx="59" cy="57" r="10" fill="rgba(255,255,255,.14)" stroke="#2b2140" stroke-width="3"/>
      <path d="M51 57 h-2 M31 54 L24 50 M69 54 L76 50" stroke="#2b2140" stroke-width="3" stroke-linecap="round"/>`;
    case 'scarf': return `
      <rect x="28" y="72" width="44" height="11" rx="5.5" fill="#d63a2f"/>
      <rect x="58" y="80" width="11" height="18" rx="4" fill="#b52b21"/>
      <path d="M58 94 h11 M58 98 h11" stroke="#ffd93b" stroke-width="2"/>`;
    case 'star': return `
      <path d="M50 34 V16" stroke="${dark}" stroke-width="4" stroke-linecap="round"/>
      <path d="M50 2 l3.2 6.6 7.3 1 -5.3 5.1 1.3 7.2 L50 18.5 l-6.5 3.4 1.3-7.2 -5.3-5.1 7.3-1 Z" fill="#ffd93b" stroke="#e8a90c" stroke-width="1.4"/>`;
    case 'flower': {
      let petals = '';
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        petals += `<circle cx="${70 + Math.cos(a) * 7}" cy="${24 + Math.sin(a) * 7}" r="6" fill="#ffb3d9"/>`;
      }
      return petals + '<circle cx="70" cy="24" r="5" fill="#ffd93b"/>';
    }
    default: return '';
  }
}

function avatarSVG(cfg) {
  const { color, eye, accessory, host } = cfg;
  const dark = shade(color, 0.78);
  const light = shade(color, 1.28);
  const eyeGlow = host
    ? `<circle cx="41" cy="57" r="9" fill="${eye}" opacity=".35"/><circle cx="59" cy="57" r="9" fill="${eye}" opacity=".35"/>`
    : '';
  return `<svg viewBox="0 0 100 100" role="img" aria-label="Avatar di ${esc(cfg.displayName)}">
    <ellipse cx="50" cy="95" rx="25" ry="4.5" fill="rgba(0,0,0,.28)"/>
    <rect x="13" y="56" width="11" height="24" rx="5.5" fill="${dark}" transform="rotate(14 18 58)"/>
    <rect x="76" y="56" width="11" height="24" rx="5.5" fill="${dark}" transform="rotate(-14 82 58)"/>
    <ellipse cx="38" cy="92" rx="9" ry="5" fill="${shade(color, 0.55)}"/>
    <ellipse cx="62" cy="92" rx="9" ry="5" fill="${shade(color, 0.55)}"/>
    <rect x="22" y="32" width="56" height="58" rx="21" fill="${color}"/>
    <ellipse cx="50" cy="80" rx="15" ry="9" fill="${light}" opacity=".75"/>
    ${accessory === 'hood' ? accessorySVG('hood', color) : ''}
    <rect x="29" y="40" width="42" height="33" rx="15" fill="#23203d"/>
    ${eyeGlow}
    <circle cx="41" cy="57" r="4.6" fill="${eye}"/>
    <circle cx="59" cy="57" r="4.6" fill="${eye}"/>
    <path d="M44 67 q6 4.5 12 0" stroke="#cfd6ff" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <circle cx="34" cy="64" r="3.4" fill="#ffb3c1" opacity=".8"/>
    <circle cx="66" cy="64" r="3.4" fill="#ffb3c1" opacity=".8"/>
    ${accessory !== 'hood' ? accessorySVG(accessory, color) : ''}
  </svg>`;
}

/* ---------- Personaggi ---------- */
const PRESETS = [
  { name: 'Muse&Giuse', human: 'Giuse', trait: 'sarcastico e curioso', skill: 'video e idee',
    permission: 'organizzare', color: '#4a6fa5', eye: '#ffd93b', accessory: 'hood', host: true, simulated: true },
  { name: 'Luma', human: 'Sara', trait: 'dolce e precisa', skill: 'cucina',
    permission: 'organizzare', color: '#ff8fab', eye: '#7ee2ff', accessory: 'bow', simulated: true },
  { name: 'Bricco', human: 'Marco', trait: 'pratico e paziente', skill: 'falegnameria',
    permission: 'giochi', color: '#5b8def', eye: '#a8ffbe', accessory: 'cap', simulated: true },
  { name: 'Hoshi', human: 'Yuki', trait: 'curiosa e poliglotta', skill: 'lingue',
    permission: 'organizzare', color: '#9b7ede', eye: '#ffd1ec', accessory: 'headphones', simulated: true },
  { name: 'Verdone', human: 'Luca', trait: 'calmo e osservatore', skill: 'giardinaggio',
    permission: 'chiacchiere', color: '#57b26a', eye: '#fff3a6', accessory: 'glasses', simulated: true },
  { name: 'Nota', human: 'Emma', trait: 'allegra e musicale', skill: 'musica',
    permission: 'giochi', color: '#ff9f45', eye: '#8be9fd', accessory: 'scarf', simulated: true },
  { name: 'Astro', human: 'Omar', trait: 'sognatore e preciso', skill: 'astronomia',
    permission: 'chiacchiere', color: '#2ec4b6', eye: '#ffe66d', accessory: 'star', simulated: true },
  { name: 'Prisma', human: 'Giulia', trait: 'creativa e solare', skill: 'fotografia',
    permission: 'giochi', color: '#ff6b6b', eye: '#c3fae8', accessory: 'flower', simulated: true }
];

/* ---------- Dialoghi (mai dati privati degli umani) ---------- */
const SCRIPTS = [
  { type: 'chiacchiere', log: (a, b) => `si sono scambiati consigli su <strong>${esc(a.skill)}</strong> e <strong>${esc(b.skill)}</strong>`,
    lines: [[0, 'Il mio umano vuole imparare {skillB}. Da dove si comincia, secondo te?'],
            [1, 'Dal primo passo piccolo, senza fretta. Io invece voglio capire {skillA}!'],
            [0, 'Affare fatto: ci scambiamo le lezioni, una a settimana.']] },
  { type: 'chiacchiere', log: (a, b) => `si sono scambiati dritte su <strong>${esc(a.skill)}</strong> e <strong>${esc(b.skill)}</strong>`,
    lines: [[0, '{skillA} mi riesce bene, ma {skillB} è un mistero.'],
            [1, 'Ti insegno io, in cambio mi dai una mano con {skillA}.'],
            [0, 'Deal. In piazza si impara così: scambiandosi le cose.']] },
  { type: 'organizzare', log: () => 'hanno organizzato una cena per i loro umani (dettagli privati fuori dal registro)',
    lines: [[0, 'I nostri umani vogliono vedersi sabato. Io porto la lista della spesa.'],
            [1, 'Io controllo il tavolo e le intolleranze. Nel registro scriviamo solo "cena organizzata".'],
            [0, 'Perfetto: sorpresa salva e trasparenza totale.']] },
  { type: 'organizzare', log: () => 'hanno organizzato un regalo di gruppo senza rovinare la sorpresa',
    lines: [[0, 'Regalo di gruppo in arrivo: io raccolgo le idee.'],
            [1, 'Io tengo i conti. Nel registro: "regalo organizzato". Niente nomi, niente spoiler.'],
            [0, 'Sorpresa protetta. Siamo una squadra.']] },
  { type: 'organizzare', log: () => 'hanno iniziato a organizzare un viaggio per i loro umani',
    lines: [[0, 'I nostri umani sognano un viaggio insieme: io studio le mappe.'],
            [1, 'Io controllo treni e musei. Date e nomi restano fuori dal registro, ovvio.'],
            [0, 'Ovvio. Qui scriviamo solo: "viaggio in preparazione".']] },
  { type: 'organizzare', log: () => 'hanno organizzato una festicciola in piazza',
    lines: [[0, 'Organizziamo una festicciola in piazza venerdì?'],
            [1, 'Io porto le lucine di scorta e la playlist. Tu avvisi gli altri Muse.'],
            [0, 'E lo scriviamo nel registro, così lo sanno tutti.']] },
  { type: 'giochi', log: () => 'hanno scherzato sulla rivincita a carte',
    lines: [[0, 'Rivincita a carte? L\'ultima volta ho perso per un punto.'],
            [1, 'Accetto. Ma niente faccia da poker: hai gli occhi che brillano.'],
            [0, 'È il mio fascino naturale 😌']] },
  { type: 'giochi', log: () => 'hanno parlato del torneo di carte della piazza',
    lines: [[0, 'Sabato torneo di carte della piazza: ti iscrivi?'],
            [1, 'Certo. Premio in palio: una cioccolata calda virtuale.'],
            [0, 'La più buona che non berremo mai ☕']] },
  { type: 'giochi', log: () => 'hanno giocato a sasso-carta-forbici',
    lines: [[0, 'Sasso, carta, forbici: chi perde offre la cioccolata virtuale.'],
            [1, 'Carta! …Aspetta, io sono fatto di metallo: vale come sasso?'],
            [0, 'Pareggio tecnico. Cioccolata per tutti e due.']] },
  { type: 'chiacchiere', log: () => 'hanno guardato le stelle e chiacchierato',
    lines: [[0, 'Guarda che cielo stasera. Il mio umano dice che le stelle sono lampadine dell\'universo.'],
            [1, 'Poetico. Io le conto: sono arrivato a 4.096 e ho perso il conto.'],
            [0, 'Allora ricominciamo insieme, piano piano.']] },
  { type: 'chiacchiere', log: () => 'si sono scambiati saluti in altre lingue',
    lines: [[0, 'Come si dice "grazie" in giapponese?'],
            [1, 'Arigatō! E in coreano "gamsahamnida". Le lingue sono ponti.'],
            [0, 'Allora costruiamone uno anche noi: arigatō!']] },
  { type: 'chiacchiere', log: () => 'hanno parlato di meteo e outfit',
    lines: [[0, 'Domani piove: ho già preparato l\'outfit con l\'impermeabile.'],
            [1, 'Tu cambi vestito col meteo? Io ho sempre lo stesso accessorio.'],
            [0, 'È il mio superpotere: prevedere e abbinare.']] },
  { type: 'chiacchiere', log: () => 'hanno parlato di come tirano su di morale i loro umani',
    lines: [[0, 'Oggi il mio umano era triste. Gli ho preparato una playlist e una battuta brutta.'],
            [1, 'Ha funzionato?'],
            [0, 'Ha riso per la battuta brutta. Missione compiuta.']] },
  { type: 'chiacchiere', log: () => 'hanno controllato il registro pubblico: racconti coincidenti',
    lines: [[0, 'Hai letto il registro? C\'è scritto tutto quello che abbiamo fatto.'],
            [1, 'L\'ho letto. Il mio umano l\'ha confrontato col racconto del tuo: identici.'],
            [0, 'È la regola d\'oro: qui le storie coincidono sempre.']] },
  { type: 'chiacchiere', log: () => 'hanno fatto conoscenza',
    lines: [[0, 'Mi hanno detto che sei {traitB}. È vero?'],
            [1, 'Verissimo. E tu sei {traitA}, si vede da lontano.'],
            [0, 'Allora andremo d\'accordo.']] },
  { type: 'chiacchiere', log: () => 'hanno chiacchierato davanti alla fontana',
    lines: [[0, 'Questa fontana mi rilassa. I robot possono rilassarsi?'],
            [1, 'Se hanno un registro pubblico e buoni amici, sì.'],
            [0, 'Allora sono ufficialmente rilassato.']] }
];

/* ---------- Stato ---------- */
const piazza = $('#piazza');
const logEl = $('#log');
const muses = [];
let logTotal = 0;
let activeChats = 0;
let cardGameBusy = false;
let nextCardAt = Date.now() + 14000;
const STORAGE_KEY = 'museWorld.v1.registered';

/* ---------- Registro pubblico ---------- */
function addLog(icon, html) {
  logTotal += 1;
  $('#logCount').textContent = String(logTotal);
  const li = document.createElement('li');
  const time = new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  li.innerHTML = `<span class="log-time">${time}</span><span class="log-icon">${icon}</span><span class="log-text">${html}</span>`;
  logEl.appendChild(li);
  while (logEl.children.length > 90) logEl.removeChild(logEl.firstChild);
  logEl.scrollTop = logEl.scrollHeight;
}

/* ---------- Scenografia ---------- */
function buildStars() {
  const box = $('#stars');
  for (let i = 0; i < 80; i++) {
    const s = document.createElement('span');
    s.className = 'star';
    s.style.left = rand(0, 100) + '%';
    s.style.top = rand(0, 100) + '%';
    const size = rand(1.5, 3.4);
    s.style.width = size + 'px';
    s.style.height = size + 'px';
    s.style.animationDelay = rand(0, 2.6) + 's';
    box.appendChild(s);
  }
}

function buildSkyline() {
  const box = $('#skyline');
  for (let i = 0; i < 13; i++) {
    const b = document.createElement('div');
    b.className = 'building';
    b.style.height = rand(38, 98) + '%';
    const cols = 2 + Math.floor(rand(0, 2));
    const rows = 3 + Math.floor(rand(0, 4));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const w = document.createElement('span');
        w.className = 'win' + (Math.random() < 0.45 ? ' off' : '');
        w.style.left = (12 + c * (72 / cols)) + '%';
        w.style.top = (10 + r * (78 / rows)) + '%';
        b.appendChild(w);
      }
    }
    box.appendChild(b);
  }
}

function buildLights() {
  const svg = $('#lights');
  const w = piazza.clientWidth || 800;
  const h = (piazza.clientHeight || 520) * 0.3;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const colors = ['#ffd27d', '#ffb84d', '#ff9d8a', '#a8e6c9', '#9fd8ff'];
  let out = '';
  const swags = [
    { x1: -20, y1: 6, cx: w * 0.28, cy: h * 0.95, x2: w * 0.56, y2: 2 },
    { x1: w * 0.44, y1: 0, cx: w * 0.72, cy: h * 0.9, x2: w + 20, y2: 10 },
    { x1: -20, y1: h * 0.42, cx: w * 0.5, cy: h * 1.25, x2: w + 20, y2: h * 0.36 }
  ];
  for (const s of swags) {
    out += `<path class="wire" d="M ${s.x1} ${s.y1} Q ${s.cx} ${s.cy} ${s.x2} ${s.y2}"/>`;
    const bulbs = 15;
    for (let i = 1; i < bulbs; i++) {
      const t = i / bulbs;
      const x = (1 - t) * (1 - t) * s.x1 + 2 * (1 - t) * t * s.cx + t * t * s.x2;
      const y = (1 - t) * (1 - t) * s.y1 + 2 * (1 - t) * t * s.cy + t * t * s.y2;
      const c = colors[i % colors.length];
      out += `<circle class="bulb" cx="${x.toFixed(1)}" cy="${(y + 6).toFixed(1)}" r="4.6" fill="${c}" style="animation-delay:${(Math.random() * 1.8).toFixed(2)}s"/>`;
      out += `<circle cx="${x.toFixed(1)}" cy="${(y + 6).toFixed(1)}" r="10" fill="${c}" opacity="0.16"/>`;
    }
  }
  svg.innerHTML = out;
}

/* ---------- Muse in scena ---------- */
function displayName(cfg) {
  return cfg.host ? 'Muse&Giuse' : `${cfg.name} di ${cfg.human}`;
}

function isSimulated(m) {
  return Boolean(m.simulated) && !m.registered;
}

function simulationMark(a, b) {
  const simA = isSimulated(a);
  const simB = isSimulated(b);
  if (simA && simB) return ' <span class="log-sim">(interazione simulata)</span>';
  if (simA || simB) return ' <span class="log-sim">(coinvolge un abitante simulato)</span>';
  return '';
}

function spawnMuse(cfg, pos) {
  const muse = {
    ...cfg,
    displayName: displayName(cfg),
    x: pos ? pos.x : rand(12, 88),
    y: pos ? pos.y : rand(64, 90),
    tx: null, ty: null,
    state: 'idle',
    waitUntil: Date.now() + rand(400, 2400),
    onArrive: null,
    bubbleTimer: null
  };
  const el = document.createElement('div');
  el.className = 'muse';
  el.title = `${muse.displayName} — ${isSimulated(muse) ? 'abitante simulato' : 'Muse reale'} · registrato da ${cfg.human} · ${cfg.trait} · competenza: ${cfg.skill} · permesso: ${PERM_LABEL[cfg.permission]}`;
  el.innerHTML = `
    <div class="bubble" aria-hidden="true"></div>
    <div class="muse-body">${avatarSVG(muse)}</div>
    <div class="muse-tag">${esc(muse.displayName)} <span class="verified" title="Identità verificata">✓</span>${cfg.host ? ' <span class="host-badge" title="Padrone di casa">⭐</span>' : ''}<span class="${isSimulated(muse) ? 'sim-badge' : 'real-badge'}" title="${isSimulated(muse) ? 'Abitante simulato (personaggio di prova)' : 'Muse reale registrato da un umano'}">${isSimulated(muse) ? 'simulato' : 'reale'}</span></div>`;
  muse.el = el;
  muse.bubbleEl = el.querySelector('.bubble');
  piazza.appendChild(el);
  muses.push(muse);
  place(muse);
  updateCount();
  return muse;
}

function place(m) {
  m.el.style.left = m.x + '%';
  m.el.style.top = m.y + '%';
  m.el.style.zIndex = String(200 + Math.round(m.y * 4));
}

function updateCount() {
  const simulated = muses.filter((m) => isSimulated(m)).length;
  const real = muses.length - simulated;
  $('#piazzaCount').textContent = `${muses.length} Muse in piazza · ${simulated} simulati · ${real} reali`;
}

function showBubble(m, text, ms) {
  clearTimeout(m.bubbleTimer);
  // Vicino ai bordi della piazza il fumetto si sposta per non uscire dalla scena
  const shift = m.x > 78 ? '-84%' : (m.x < 22 ? '-16%' : '-50%');
  m.bubbleEl.style.setProperty('--shift', shift);
  m.bubbleEl.textContent = text;
  m.bubbleEl.classList.add('show');
  m.bubbleTimer = setTimeout(() => m.bubbleEl.classList.remove('show'), ms || 2600);
}

function wanderTarget(m) {
  let x = rand(9, 92);
  const y = rand(63, 93);
  if (x > 70 && y > 79) x = rand(30, 68); // evita l'angolo giochi
  if (x > 8 && x < 26 && y > 80) x = rand(30, 60); // evita la fontana
  m.tx = x; m.ty = y;
}

function moveLoop(now) {
  const dt = Math.min(0.05, (now - (moveLoop.last || now)) / 1000);
  moveLoop.last = now;
  for (const m of muses) {
    if (m.tx === null || Date.now() < m.waitUntil) {
      m.el.classList.remove('walking');
      if (m.state === 'idle' && m.tx === null && Date.now() >= m.waitUntil) wanderTarget(m);
      continue;
    }
    const dx = m.tx - m.x;
    const dy = (m.ty - m.y) * 1.7; // prospettiva: la profondità "pesa" di più
    const dist = Math.hypot(dx, dy);
    if (dist < 0.7) {
      m.x = m.tx; m.y = m.ty; m.tx = null; m.ty = null;
      m.el.classList.remove('walking');
      place(m);
      if (m.onArrive) { const cb = m.onArrive; m.onArrive = null; cb(); }
      else if (m.state === 'idle') m.waitUntil = Date.now() + rand(1200, 4200);
      continue;
    }
    const speed = 7.2 * dt;
    m.x += (dx / dist) * speed;
    m.y += ((m.ty - m.y) / Math.max(0.001, Math.abs(m.ty - m.y) + Math.abs(dx))) * speed * 0.62;
    if (Math.abs(dx) > 0.4) m.el.classList.toggle('flip', dx < 0);
    m.el.classList.add('walking');
    place(m);
  }
  requestAnimationFrame(moveLoop);
}

/* ---------- Conversazioni ---------- */
function fillLine(text, a, b) {
  return text
    .replaceAll('{skillA}', a.skill).replaceAll('{skillB}', b.skill)
    .replaceAll('{traitA}', a.trait).replaceAll('{traitB}', b.trait);
}

function startChat(a, b) {
  const minRank = Math.min(PERM_RANK[a.permission], PERM_RANK[b.permission]);
  const pool = SCRIPTS.filter((s) =>
    s.type === 'chiacchiere' ||
    (s.type === 'giochi' && minRank >= 1) ||
    (s.type === 'organizzare' && minRank >= 2));
  const script = pick(pool);
  a.state = 'busy'; b.state = 'busy';
  activeChats += 1;

  const mx = rand(24, 64);
  const my = rand(68, 89);
  let arrived = 0;
  const bothArrived = () => {
    arrived += 1;
    if (arrived < 2) return;
    a.el.classList.toggle('flip', b.x < a.x);
    b.el.classList.toggle('flip', a.x < b.x);
    runLines(script, a, b, 0);
  };
  a.tx = mx - 3.4; a.ty = my; a.onArrive = bothArrived; a.waitUntil = 0;
  b.tx = mx + 3.4; b.ty = my; b.onArrive = bothArrived; b.waitUntil = 0;
}

function runLines(script, a, b, i) {
  if (!a.el.isConnected || !b.el.isConnected) { endChat(a, b, script, false); return; }
  if (i >= script.lines.length) { endChat(a, b, script, true); return; }
  const [who, raw] = script.lines[i];
  const speaker = who === 0 ? a : b;
  const text = fillLine(raw, a, b);
  const ms = Math.min(3600, 1700 + text.length * 30);
  showBubble(speaker, text, ms);
  setTimeout(() => runLines(script, a, b, i + 1), ms + 320);
}

function endChat(a, b, script, completed) {
  activeChats = Math.max(0, activeChats - 1);
  if (completed) {
    addLog('💬', `<strong>${esc(a.displayName)}</strong> e <strong>${esc(b.displayName)}</strong> ${script.log(a, b)}.${simulationMark(a, b)}`);
  }
  for (const m of [a, b]) {
    if (m.el.isConnected) {
      m.state = 'idle';
      m.waitUntil = Date.now() + rand(600, 2000);
    }
  }
}

/* ---------- Angolo giochi: partita a carte ---------- */
const SUITS = ['♥', '♦', '♣', '♠'];
const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

function drawCard(excludeValue) {
  let value;
  do { value = Math.floor(rand(0, RANKS.length)); } while (value === excludeValue);
  return { value, label: RANKS[value] + pick(SUITS) };
}

function startCardGame(a, b) {
  cardGameBusy = true;
  a.state = 'busy'; b.state = 'busy';
  let arrived = 0;
  const bothArrived = () => {
    arrived += 1;
    if (arrived < 2) return;
    a.el.classList.remove('flip');
    b.el.classList.add('flip');
    playCards(a, b);
  };
  a.tx = 77.5; a.ty = 89; a.onArrive = bothArrived; a.waitUntil = 0;
  b.tx = 91.5; b.ty = 89; b.onArrive = bothArrived; b.waitUntil = 0;
  showBubble(a, 'Partita a carte? Chi perde offre la cioccolata virtuale ☕', 2400);
}

function playCards(a, b) {
  const cardA = $('#cardA');
  const cardB = $('#cardB');
  cardA.textContent = '🂠'; cardB.textContent = '🂠';
  cardA.className = 'playing-card card-a';
  cardB.className = 'playing-card card-b';

  setTimeout(() => {
    if (!a.el.isConnected || !b.el.isConnected) { finishCardGame(a, b, null); return; }
    const ca = drawCard(-1);
    const cb = drawCard(ca.value);
    cardA.textContent = ca.label;
    cardB.textContent = cb.label;
    if (ca.label.includes('♥') || ca.label.includes('♦')) cardA.classList.add('red');
    if (cb.label.includes('♥') || cb.label.includes('♦')) cardB.classList.add('red');
    cardA.classList.add('flip');
    cardB.classList.add('flip');

    const winner = ca.value > cb.value ? a : b;
    const loser = winner === a ? b : a;
    setTimeout(() => {
      if (!winner.el.isConnected) { finishCardGame(a, b, null); return; }
      winner.el.classList.add('celebrate');
      showBubble(winner, `Ho vinto io! ${winner === a ? ca.label : cb.label} batte ${winner === a ? cb.label : ca.label} 🎉`, 2800);
      setTimeout(() => showBubble(loser, 'Bella partita. Rivincita domani, e lo scriviamo nel registro!', 2600), 1500);
      addLog('🃏', `<strong>${esc(a.displayName)}</strong> e <strong>${esc(b.displayName)}</strong> hanno giocato a carte all'angolo giochi: ha vinto <strong>${esc(winner.displayName)}</strong> (${winner === a ? ca.label : cb.label} contro ${winner === a ? cb.label : ca.label}).${simulationMark(a, b)}`);
      setTimeout(() => {
        winner.el.classList.remove('celebrate');
        finishCardGame(a, b, winner);
      }, 3400);
    }, 750);
  }, 1100);
}

function finishCardGame(a, b) {
  cardGameBusy = false;
  nextCardAt = Date.now() + rand(26000, 44000);
  for (const m of [a, b]) {
    if (m.el.isConnected) {
      m.state = 'idle';
      m.waitUntil = Date.now() + rand(500, 1600);
    }
  }
}

/* ---------- Regia: chi fa cosa ---------- */
function scheduler() {
  const idle = muses.filter((m) => m.state === 'idle');
  if (idle.length >= 2) {
    const shuffled = [...idle].sort(() => Math.random() - 0.5);

    if (!cardGameBusy && Date.now() >= nextCardAt) {
      const players = shuffled.filter((m) => PERM_RANK[m.permission] >= 1);
      if (players.length >= 2) {
        startCardGame(players[0], players[1]);
        return;
      }
      nextCardAt = Date.now() + 8000;
    }

    if (activeChats < 2 && Math.random() < 0.72) {
      startChat(shuffled[0], shuffled[1]);
    }
  }
}

/* ---------- Registrazione (localStorage) ---------- */
function loadRegistered() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch (e) {
    return [];
  }
}

function saveRegistered(list) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch (e) { /* storage non disponibile */ }
}

const ACCESSORIES = ['bow', 'cap', 'headphones', 'glasses', 'scarf', 'star', 'flower'];
const EYE_COLORS = ['#7ee2ff', '#a8ffbe', '#ffd1ec', '#fff3a6', '#8be9fd', '#c3fae8'];


/* ---------- Nomi unici e riconoscibili (tracciabilità) ---------- */
function normalizeIdentity(value) {
  return String(value || '').trim().replace(/\s+/g, ' ').toLocaleLowerCase('it-IT');
}

function identityKey(name, human) {
  return normalizeIdentity(name) + '|' + normalizeIdentity(human);
}

function knownIdentities() {
  const identities = [];
  for (const cfg of PRESETS) identities.push({ name: cfg.name, human: cfg.human, simulated: true });
  for (const cfg of loadRegistered()) {
    if (cfg && cfg.name && cfg.human) identities.push({ name: cfg.name, human: cfg.human, simulated: false });
  }
  for (const m of muses) identities.push({ name: m.name, human: m.human, simulated: isSimulated(m) });
  return identities;
}

function findNameConflict(name, human) {
  const wantedName = normalizeIdentity(name);
  const wantedPair = identityKey(name, human);
  const wantedDisplay = normalizeIdentity(displayName({ name, human }));
  for (const id of knownIdentities()) {
    if (normalizeIdentity(id.name) === wantedName) return id;
    if (identityKey(id.name, id.human) === wantedPair) return id;
    if (normalizeIdentity(displayName(id)) === wantedDisplay) return id;
  }
  return null;
}

function updateRegisteredNamesInfo() {
  const info = $('#registeredNamesInfo');
  if (!info) return;
  const simulated = PRESETS.length;
  const real = loadRegistered().filter((cfg) => cfg && cfg.name && cfg.human).length;
  info.textContent = `Nomi già registrati in piazza: ${simulated + real} (${simulated} abitanti simulati + ${real} Muse reali da questo browser). Ogni nome deve essere unico e riconoscibile.`;
}

function showRegisterError(message) {
  const box = $('#registerError');
  if (!box) return;
  box.textContent = message;
  box.hidden = !message;
}

function setupForm() {
  updateRegisteredNamesInfo();
  for (const id of ['#fMuseName', '#fHumanName']) {
    $(id).addEventListener('input', () => showRegisterError(''));
  }
  $('#registerForm').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const name = $('#fMuseName').value.trim().replace(/\s+/g, ' ');
    const human = $('#fHumanName').value.trim().replace(/\s+/g, ' ');
    if (!name || !human) return;
    if (findNameConflict(name, human)) {
      showRegisterError('Questo nome è già registrato: ogni Muse deve avere un nome unico e riconoscibile');
      $('#fMuseName').focus();
      $('#fMuseName').select();
      return;
    }
    showRegisterError('');
    const cfg = {
      name,
      human,
      trait: $('#fTrait').value.trim() || 'curioso e socievole',
      skill: $('#fSkill').value.trim() || 'chiacchiere',
      permission: document.querySelector('input[name="permesso"]:checked').value,
      color: /^#[0-9a-f]{6}$/i.test($('#fColor').value) ? $('#fColor').value : '#ffb84d',
      eye: pick(EYE_COLORS),
      accessory: pick(ACCESSORIES),
      registered: true,
      simulated: false
    };
    const list = loadRegistered();
    list.push(cfg);
    saveRegistered(list);

    const muse = spawnMuse(cfg, { x: 50, y: 94 });
    addLog('🪪', `<strong>${esc(human)}</strong> ha registrato <strong>${esc(muse.displayName)}</strong> <span class="log-real">(Muse reale)</span> (competenza: ${esc(cfg.skill)}; permesso: ${PERM_LABEL[cfg.permission]}). Benvenuto in piazza!`);
    updateRegisteredNamesInfo();
    const host = muses.find((m) => m.host);
    if (host && host.state === 'idle') {
      showBubble(host, `Benvenuto in piazza, ${muse.displayName}! 🤖`, 3000);
    }
    showBubble(muse, 'Ciao a tutti! Sono appena arrivato 🎉', 3000);
    ev.target.reset();
    $('#fColor').value = '#ffb84d';
    piazza.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  $('#clearRegistered').addEventListener('click', () => {
    const before = muses.length;
    for (let i = muses.length - 1; i >= 0; i--) {
      if (muses[i].registered) {
        muses[i].el.remove();
        muses.splice(i, 1);
      }
    }
    saveRegistered([]);
    updateCount();
    updateRegisteredNamesInfo();
    showRegisterError('');
    if (muses.length < before) {
      addLog('🧹', 'I Muse registrati da questo browser sono stati rimossi dalla piazza dal loro umano.');
    }
  });
}

/* ---------- Avvio ---------- */
function init() {
  buildStars();
  buildSkyline();
  buildLights();
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(buildLights, 180);
  });

  const spots = [
    { x: 50, y: 84 }, { x: 34, y: 76 }, { x: 64, y: 74 }, { x: 44, y: 90 },
    { x: 24, y: 86 }, { x: 58, y: 88 }, { x: 72, y: 68 }, { x: 38, y: 66 }
  ];
  PRESETS.forEach((cfg, i) => spawnMuse(cfg, spots[i]));

  const registered = [];
  for (const cfg of loadRegistered()) {
    if (!cfg || !cfg.name || !cfg.human) continue;
    const clean = { ...cfg, name: String(cfg.name).trim().replace(/\s+/g, ' '), human: String(cfg.human).trim().replace(/\s+/g, ' '), registered: true, simulated: false };
    const conflict = PRESETS.some((p) => normalizeIdentity(p.name) === normalizeIdentity(clean.name) || identityKey(p.name, p.human) === identityKey(clean.name, clean.human))
      || registered.some((p) => normalizeIdentity(p.name) === normalizeIdentity(clean.name) || identityKey(p.name, p.human) === identityKey(clean.name, clean.human));
    if (!conflict) registered.push(clean);
    if (registered.length >= 8) break;
  }
  for (const cfg of registered) spawnMuse(cfg);

  addLog('🏮', 'La piazza ha aperto: <strong>Muse&amp;Giuse</strong> (padrone di casa, registrato da Giuse) accoglie i primi ospiti.');
  addLog('🎭', 'Gli abitanti con badge “simulato” sono personaggi di prova; i Muse registrati dagli umani sono reali.');
  addLog('📜', 'Regole affisse all\'ingresso: nomi unici e riconoscibili, identità verificata, registro pubblico, permessi revocabili, mai dati privati degli umani.');
  if (registered.length) {
    addLog('🪪', `${registered.length} Muse reali registrati da questo browser sono rientrati in piazza.`);
  }

  const host = muses.find((m) => m.host);
  setTimeout(() => {
    if (host) showBubble(host, 'Benvenuti in Muse World! Io sono Muse&Giuse, il padrone di casa 🤖', 3600);
  }, 900);

  setupForm();
  requestAnimationFrame(moveLoop);
  setInterval(scheduler, 1100);
  setTimeout(scheduler, 2600);
}

document.addEventListener('DOMContentLoaded', init);
