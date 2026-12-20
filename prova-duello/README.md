# ORVATHIA — Prova Duello 1v1 v2

Pagina separata `prova-duello/`: duello magico 1 contro 1 contro bot.
Niente open world, niente online, niente 2v2 o nuove magie.
Architettura separata: logica duello, input giocatore, controllo avversario
sostituibile in futuro da un amico online.

## Comandi
- Telefono: joystick sinistro relativo alla camera (sinistra/destra/avanti/
  indietro sullo schermo), trascinamento destro camera naturale, Dash,
  sei segni grandi e Annulla col pollice.
- Desktop: WASD, mouse, tasti 1-6 segni, Shift/Spazio Dash.
- Durante l'inserimento segni il movimento rallenta; Dash annulla la
  sequenza e schiva.
- Camera terza persona bassa e stabile, inquadra entrambi allontanandosi
  o avvicinandosi; occludenti semitrasparenti; freccia bordo se il bot
  esce dall'inquadratura.

## Segni e magie
Sei rune originali: Cerchio, Freccia su, Freccia avanti, Acqua, Fuoco,
Vortice. Sequenza orizzontale con feedback visivo/sonoro, Annulla,
errore piccolo in alto. Modalità Allenamento con combinazioni visibili
e bot che non infligge danni.
- Bolla: Cerchio + Acqua, costo 25, ricarica 6 s.
- Tornado: Freccia su + Vortice, costo 45, ricarica 8 s, danno totale
  massimo circa 24.
- Palla di Fuoco: Freccia avanti + Fuoco, costo 20, danno 12,
  ricarica 1,6 s.
- Sequenza sbagliata: fumo, suono, blocco 0,85 s, −5 mana.

## Arena e bot
Arena diametro circa +70% rispetto alla v1, partenze lontane, fontana/
pozzo centrale, case/alberi fuori o ai margini. Arena viva: casse/barili
e recinti si rompono, lanterne oscillano e possono spegnersi/cadere,
fontana schizza, Fuoco lascia macchia bruciata temporanea, Bolla/Tornado
muovono foglie/polvere/detriti; reset a ogni round.
Bot Facile predefinito: decisioni ogni 1,8–2,8 s, reazione 0,6–1 s,
mira imperfetta, segni sopra il grimorio prima del cast. Round mirato
60–90 s.

## HUD e prestazioni
HUD duello: vita, mana, round, segni, Dash, sequenza. Qualità e Debug
in menu richiudibile ⚙️ (visibile con `?debug=1`).
Obiettivo Motorola qualità Alta: ≥60 FPS medi, frame <16,7 ms.
