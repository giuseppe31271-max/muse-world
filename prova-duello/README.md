# ORVATHIA — Duello 1v1 a Turni Simultanei

Pagina separata `prova-duello/`: duello magico 1 contro 1 contro bot,
convertito dal realtime v2 ai **turni simultanei**. Conservati arena
grande (+70%), distruttibili, grafica, Mage KayKit, Bolla e Tornado
approvati, segni SVG. Rimossi joystick, movimento continuo, bot realtime
e HUD azione. Niente online, niente 2v2 o nuove magie.

## Come si gioca
- **Pianificazione (15 s)**: camera tattica che inquadra entrambi.
  Tocca il terreno per la destinazione (cerchio blu intorno al Mage,
  raggio normale 4,2; toggle **Dash**, 15 mana, allunga a 7,2).
  Inserisci la combinazione di segni oppure **Ricarica**.
  Per Fuoco/Tornado compare il marcatore rosso di mira: toggle
  **Muovi/Mira** (passa a Mira da solo quando completi Fuoco/Tornado;
  la Bolla non ha mira). Tutto modificabile fino a **PRONTO** o allo
  scadere del timer. Combinazione incompleta/sbagliata: nessuna magia
  (il movimento avviene comunque).
- **Esecuzione (max ~6,4 s)**: PRONTO la fa partire subito. Le
  combinazioni compaiono sopra i grimori di entrambi, la Bolla sale per
  prima, i Mage si muovono insieme, il Fuoco vola veloce sul punto
  mirato, il Tornado si forma lento sul punto e attira oggetti e Mage.
  Camera cinematografica bassa e laterale: breve primo piano sui
  grimori/segni, poi inquadratura ampia; occludenti semitrasparenti.
- Poi turno successivo. A vita 0: Vittoria/Sconfitta (Pareggio se
  cadono entrambi) e **Rivincita**.

## Segni e magie
Sei rune originali: Cerchio, Freccia su, Freccia avanti, Acqua, Fuoco,
Vortice.
- **Bolla**: Cerchio + Acqua, 25 mana. Blocca completamente il Fuoco e
  poi si rompe (vapore, nessun danno). Contro il Tornado: niente
  attrazione e metà danno.
- **Tornado**: Freccia su + Vortice, 45 mana, danno totale max 24,
  **vietato il turno successivo** per chi lo usa.
- **Palla di Fuoco**: Freccia avanti + Fuoco, 20 mana, danno 18 diretto
  / 8 vicino al punto d'impatto.
- **Ricarica**: nessuna magia, +35 mana oltre al recupero di fine turno.
- Interazioni: Fuoco contro Bolla = vapore, Bolla distrutta, nessun
  danno; Fuoco che attraversa un Tornado lo rende **Tornado di Fuoco**
  (arancione, +8 danni a chi è catturato); Bolla contro Bolla: nessun
  danno, mana speso.
- Vita 100, mana iniziale 70 (max 100), recupero fine turno +25,
  Dash 15.

## Bot
Il piano del bot viene generato **all'inizio della pianificazione**,
senza conoscere la scelta attuale del giocatore: usa solo posizione,
vita, mana, divieti e turni precedenti. Mira con errore, si difende
con la Bolla (soprattutto se ripeti Fuoco o è ferito), schiva
allontanandosi, ricarica quando è a corto di mana. Nessuna previsione
perfetta. In futuro il suo piano potrà arrivare da un amico online.

## Arena
Arena diametro circa +70% rispetto alla v1, partenze lontane, pozzo
centrale, case/alberi ai margini. Casse/barili/recinti si rompono,
lanterne cadono e si spengono, il Fuoco lascia macchie bruciate,
Bolla/Tornado muovono detriti: **i distruttibili persistono per tutta
la partita** e si ripristinano solo con la Rivincita.

## HUD e prestazioni
HUD: fase, timer, turno, vita/mana di entrambi (barre e numeri),
segni inseriti con costo totale, Muovi/Mira, Dash, Ricarica, Annulla,
PRONTO. Qualità (Bassa/Media/Alta), **Allenamento** (combinazioni
visibili, bot senza danni) e Debug nel menu richiudibile ⚙️
(visibile con `?debug=1`): FPS, frame ms, draw call, triangoli,
particelle, qualità, fase/turno/timer.
Obiettivo Motorola qualità Alta: ≥60 FPS medi, frame <16,7 ms
(da verificare sul telefono fisico; le misure headless sono emulazione
SwiftShader).
Verifica: `../verify-duello-turni.mjs` (pianificazione, PRONTO,
esecuzione, turno successivo, Fuoco-Bolla, Tornado, Tornado di Fuoco,
scadenza timer, screenshot `duello-turni-*.png`).

## Presentazione Anime v1
Stesso duello a turni, meccaniche/valori/interazioni invariati; il concept
ufficiale è riferimento di atmosfera/palette/camera/effetti, personaggi
non copiati. Camera pianificazione bassa tre quarti dietro il giocatore
(cielo, case, alberi, fontana, entrambi i Mage, cerchio movimento,
destinazione, mira, Mage fantasma semitrasparente, etichette TU/BOT).
Esecuzione: segni sopra i grimori, primo piano grimorio, poi ampia
cinematografica con breve rallentamento sugli impatti importanti.
Grafica anime: cel shading a blocchi, contorni su case/fontana, cielo
dipinto al tramonto con nuvole rosa/arancio/viola, piazza di pietra con
disegno circolare teal/oro, case fantasy con torrette e finestre calde,
alberi stilizzati, lanterne, fontana con getto. Mage più grande con
cappello, grimorio aperto in mano sinistra con anello runico luminoso,
bastone sulla schiena. Effetti veri senza scritte: Fuoco-Bolla con
increspatura, scintille, gocce, nuvola di vapore bianco che si espande
sale e si dissolve, schizzi e sfrigolio; Bolla trasparente con riflessi
e bolle interne; Fuoco con nucleo bianco/arancio, scia, scintille, luce
e onda d'urto; Tornado verde acqua con nastri, anelli runici, foglie,
pagine, polvere e detriti, distruttibili reattivi. Solo numeri di danno
piccoli. Normale predefinita con danni/KO/Vittoria/Sconfitta/Rivincita;
Allenamento, qualità e Debug nel menu ⚙️.
Verifica: `../verify-duello-anime.mjs`, screenshot `duello-anime-*.png`.
