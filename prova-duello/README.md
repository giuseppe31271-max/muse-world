# ORVATHIA — Prova Duello 1v1

Pagina separata `prova-duello/`: duello magico 1 contro 1 contro bot.
Niente open world, niente online (architettura già separata: logica duello,
input giocatore, controllo avversario sostituibile da un amico online).

## Controlli
- Telefono: joystick virtuale a sinistra, trascinamento a destra per la
  camera, pulsante Dash, pulsanti segni ○ △ □ ◇ col pollice.
- Desktop: WASD, trascinamento mouse per la camera, tasti 1-2-3-4 segni,
  Shift/Spazio Dash.
- Camera in terza persona con leggera assistenza alla mira.

## Sequenze, costi, danni, ricariche
- Palla di Fuoco △△○: costo 18 mana, danno 16, ricarica 1,2 s.
- Bolla ○○△: costo 25 mana, ricarica 6 s, durata 4,2 s; blocca Fuoco e
  oggetti, riduce spinta e danno/risucchio del Tornado. Cast singolo,
  braccio alzato finché è attiva.
- Tornado ○△□○△: costo 45 mana, ricarica 10 s, durata 5,5 s; danno
  6/s (3 ogni 0,5 s), attira avversario/casse/barili, oggetti lanciati
  fanno 12 danni. Uscita possibile con Dash.
- Vita e mana 100, mana +8/s. Dash: invulnerabilità breve, ricarica 2,2 s.
- Sequenza sbagliata: fumo, suono errore, blocco 0,85 s, −5 mana.
- Partita al meglio dei 3 round, countdown, KO con rallentamento,
  schermata vittoria/sconfitta e Rivincita.

## Bot
Colori diversi, mantiene distanza e strafing, aggira il pozzo, usa Dash,
Palla di Fuoco, Tornado e Bolla difensiva contro il fuoco in arrivo.
Prima di lanciare mostra segni luminosi sopra la testa e grimorio acceso;
mira imperfetta e reazioni non istantanee.

## Debug e prestazioni
Debug visibile: FPS attuali/medi/minimi, frame medio, draw call, triangoli,
particelle, qualità e pixel ratio. Apertura in Tramonto con micro-correzioni
(sentiero grigio-lilla, rocce/cassa desaturate, luce grimorio morbida,
scie Tornado spesse e diffuse). Obiettivo Motorola qualità Alta:
≥60 FPS medi, frame <16,7 ms — da confermare sul dispositivo.
