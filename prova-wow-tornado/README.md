# ORVATHIA — Momento WOW Tornado v2 (orizzontale)

Prova separata `prova-wow-tornado/`: stessa arena e stessi Mage del
duello a turni, niente HUD complesso, niente nuove magie, storia o
online. Unico obiettivo: una sequenza cinematografica di circa 6
secondi con pulsante **Rivedi** (l'audio parte al tocco su **Guarda**).

## Regia
- **0–1 s Anticipazione**: camera bassa di lato al Mage (cappello,
  mantello, grimorio aperto), pagine che si sollevano, rune accese,
  braccio alzato; vento che cresce: foglie a terra, lanterne, alberi,
  mantello e cappello reagiscono.
- **1–2 s Nascita**: anello di polvere sul terreno che accelera,
  detriti/foglie/pagine in orbita, camera che trema e si allarga.
- **2–4 s Tornado pieno**: colonna enorme (più alta di Mage e case)
  a strati — nucleo chiaro, tre imbuti shader con rumore, cinque
  nastri verde acqua/bianchi a spirale, anelli runici, polvere alla
  base, foglie/pagine/assi/casse/barili aspirati in orbita. La fontana
  perde acqua che ruota verso il vortice; alberi piegati, lanterne,
  tende e insegne sbattono; l'avversario scivola verso il vortice e si
  protegge con la Bolla; luce dinamica verde acqua sulla piazza.
- **4–5 s Impatto**: un barile aspirato viene scagliato contro la
  Bolla avversaria e si rompe in pezzi; breve rallentamento, Bolla
  deformata con schizzi d'acqua e spinta indietro, onda di polvere,
  camera che reagisce.
- **5–6 s Conseguenze**: il Tornado si dissolve salendo; restano
  polvere nell'aria, foglie che cadono, oggetti e recinti rotti,
  terreno segnato dal vortice a spirale, fontana agitata, camera
  finale ampia sull'arena cambiata.

## Audio e tecnica
Audio interamente procedurale (WebAudio, nessun campione esterno):
vento filtrato e risucchio sub che crescono con la forza della magia,
pagine del grimorio in anticipazione, legno che si spezza, impatto e
detriti. Tecnica: shader di rumore su tre strati, nastri animati,
8000 particelle GPU tipizzate in Alta (polvere morbida, foglie
appuntite, pagine con righe-runa, gocce della fontana, scintille
verde acqua allungate, schegge) più 600 detriti instanziati
(foglie/pagine/assi/schegge), fisica semplificata per oggetti aspirati,
scagliati e ricaduti, case/alberi/lanterne statiche fuse in poche mesh
per contenere le draw call. Niente cono trasparente con texture.

## Prestazioni
Qualità Alta predefinita (pixel ratio 1,75 sul telefono; `?quality=`
low/medium/high, `?debug=1` per FPS/frame/draw call/particelle,
`?autoplay=1` per partire subito senza audio finché non si tocca).
Obiettivo Motorola Alta: ≥60 FPS medi, frame <16,7 ms durante il
momento WOW — da confermare sul telefono fisico; le misure headless
sono emulazione SwiftShader (FPS/frame non rappresentativi).
Verifica: `../verify-wow-tornado.mjs`, screenshot `wow-tornado-*.png`.

## v2 orizzontale panoramico
Progettata per telefono in orizzontale (in verticale compare l'invito a ruotare): Mage giocatore a sinistra, avversario a destra, Tornado al centro, camera cinematografica laterale/diagonale, fase e timer in alto al centro, comandi in basso ai lati per i pollici, niente grandi zone vuote di cielo. Materiale Tornado a 5 strati con silhouette irregolare affusolata, erosione da rumore, zone scure e strisce luminose, 9 nastri a spirale a velocità diverse, anelli runici spessi inclinati/deformati, base di polvere densa a più anelli. Mage con braccio destro verso il Tornado, grimorio sinistro con pagine che sbattono e rune che salgono, mantello/cappello nel vento, corpo inclinato. Impatto barile con scia di polvere, Bolla deformata, schizzi, onda d'urto, assi e rallentamento.

## v3 meno particelle, più forma
Alta ridotta a 2600 particelle GPU grandi e leggibili + 241 detriti instanziati (2841 totali nel Debug): sbuffi di polvere, foglie/pagine grandi, schegge con silhouette, scintille solo accento. Imbuto più stretto alla base e instabile in alto, 6 nastri spessi chiari/scuri a spirale. Camera più bassa e vicina, Mage più grandi, Bolla più trasparente con riflessi/deformazione. Ambiente meno giocattolo: chiome irregolari, case meno bianche, tramonto più cinematografico con ombre lunghe. Scritte di fase solo con `?debug=1`; Debug mostra anche frame peggiore.
