# ORVATHIA — Tornado Fisico (orizzontale)

Prova separata `pubblicazione-tornado-fisico/`: stessa arena, stessi Mage e
stessa Bolla della prova WOW, ma la distruzione è **fisica vera** con
**Rapier 0.14.0** (`@dimforge/rapier3d-compat`, WASM inlined, incluso
localmente in `assets/rapier.es.js`). Nessuna traiettoria programmata per
casse, barili o assi: se un barile colpisce la Bolla, è perché il campo di
vento ce l'ha portato e l'urto è un contatto Rapier.

## Corpi rigidi v2: 136 dinamici + statici

- 10 casse intere grandi, 3 casse composte di assi (18 corpi), 10 barili
  grandi, 7 assi + 3 travi in pile ordinate, 8 tegole grandi in pile,
  8 pietre grandi in fila, 10 parti di fontana, bancarella 16 corpi,
  torretta legno-pietra 22 corpi, 4 segmenti di recinto (16 corpi),
  4 sacchi e 4 vasi grandi. Piazza ordinata prima, distrutta dopo.
- **108 giunti fissi rompibili** (casse composte, fontana, bancarella,
  torretta, recinti): ogni passo si stima il carico (differenza di
  accelerazione del vento × massa ridotta + separazione ancore + velocità
  relativa) e il giunto viene rimosso oltre soglia; gli urti forti
  (contact-force events) spezzano i giunti più deboli del corpo colpito.
  Le strutture si piegano, perdono pezzi e crollano.
- Statici: terreno, 7 case, fontana, alberi, lanterne, confine dell'arena,
  sfera del giocatore. Urti veri con terreno/case/fontana/Bolla.

## Campo di forze del Tornado

Velocità dell'aria per punto: **tangenziale** (profilo con massimo a
r≈3–5), **radiale** (risucchio verso il centro in basso, espulsione in
alto), **ascensionale** (updraft a campana sul nucleo), **turbolenza**
deterministica per corpo. Forza = drag aerodinamico `F = m·k·(V·s − v)`
con `k` (drag) e `s` (suscettibilità) per tipo: tegole/assi leggeri
aspirati subito, pietre/blocchi pesanti trascinati e rotolati prima,
barili/casse intermedi sollevati vicino al nucleo ed espulsi in alto.
Passo fisico fisso 1/60 s con accumulatore.

## Bolla fisica

La Bolla avversaria è un **corpo dinamico** con collider sfera (r=1,58),
gravità 0 e molla PD verso l'avversario (l'ancora si sposta verso il
vortice con la forza del Tornado): gli urti la deformano nello shader
(direzione e intensità dal contatto vero), la spingono e l'avversario la
segue. Cinque barili partono a sud-est del vortice, in posizione plausibile
per essere trascinati/espulsi verso la Bolla; nelle verifiche headless il
primo urto barile→Bolla avviene a t≈2,3 s con forza di contatto
~2300 (unità Rapier), seguito da altri urti. Rallentamento breve al
primo urto forte di barile.

## Regia e tecnica

Sequenza ~6,7 s **Guarda/Rivedi**, telefono in orizzontale, camera bassa e
vicina (Mage grande a sinistra con braccio alzato, grimorio, mantello e
cappello nel vento; avversario in Bolla trasparente a destra). Imbuto
shader a 5 strati, 8 nastri a spirale chiari/scuri larghi e leggibili,
anelli runici, polvere alla base. Particelle decorative **1260 in Alta**
(1150 GPU grandi: polvere morbida, foglie, pagine, gocce fontana, strisce
di vento allungate; +110 istanziate foglie/pagine; niente puntini).
Corpi resi con pool `InstancedMesh` per forma+colore (niente
`instanceColor`: in three r128 rende nero).

**Preriscaldamento**: Rapier init, costruzione mondo, 110 passi di
assestamento (poi corpi dormienti), `renderer.compile` + render nascosti
a strength 0 da tre camere, tutto prima che **Guarda** si abiliti
(prima mostra "Preparazione…"). Frame peggiore azzerato all'inizio della
sequenza. **Rivedi** ricostruisce corpi e giunti da zero.

Debug (`?debug=1`): FPS medi, frame attuale/media, frame peggiore da
inizio sequenza, particelle, corpi fisici attivi/totali, step fisica ms,
giunti rotti, draw call, qualità. `?quality=low|medium|high`,
`?autoplay=1`.

## Verifica

`../verify-tornado-fisico.mjs` (headless orizzontale 915×412, SwiftShader):
screenshot `tornado-fisico-{start,pieno,impatto,conseguenze}.png`, conteggi
corpi/giunti/urti, reset e seconda sequenza, zero errori console.
Le misure FPS/frame headless sono emulazione CPU/SwiftShader e **non**
rappresentano il Motorola: lì vanno letti FPS medi, frame peggiore e
step fisica dal Debug in Alta (obiettivo ≥60 FPS medi).

## Licenze

Vedi `THIRD_PARTY_NOTICES.md` e `licenses/`: Rapier Apache-2.0,
KayKit Adventurers CC0, Three.js/GLTFLoader MIT. Effetti e campo di
vento: implementazioni originali.

## v3 — forma e leggibilità (fisica invariata)

Intervento solo visuale/regia sulla v2 approvata sul Motorola (136 corpi,
60 FPS medi, step 2,40–3,06 ms): **nessuna modifica** a campo di vento,
corpi, giunti, Bolla fisica o prestazioni.

- **Imbuto vero**: profilo con base stretta e violenta, ventre irregolare
  che respira, sommità larga, strappata e inclinata; niente parete
  verticale continua né cilindro. Bande diagonali spesse in shader con
  fase coerente su tutti gli strati (rotazione leggibile anche da fermo),
  solchi scuri tra le bande, vento chiaro menta/crema in contrasto col
  tramonto, bordo definito (niente effetto vetro grigio), polvere densa
  alla base, strisce di vento allungate. Anelli runici quasi spenti
  (opacità 0,07): non sono più l'elemento dominante.
- **Mage** più grande e di tre quarti (non più camera dietro il cappello),
  braccio alzato, pagine del grimorio più grandi che volano, mantello e
  cappello/testa sbattuti dal vento.
- **Avversario** più grande; Bolla visiva più ampia (collider invariato)
  con bordo luminoso, riflesso speculare e trasparenza; impatto barile
  con deformazione più marcata, schizzi, onda, spinta e rallentamento
  (meccanica v2 invariata).
- **Camera**: anticipazione con entrambi leggibili, pieno largo e pulito,
  avvicinamento all'impatto senza oggetti enormi davanti, finale sulle
  conseguenze.
- **Debug**: titolo spostato a destra in modalità Debug (niente
  sovrapposizione), pillola fase nascosta; frame peggiore azzerato dopo
  il preriscaldamento e a ogni **Guarda/Rivedi**, con grazia di 0,35 s
  dall'inizio sequenza. Obiettivo sul Motorola: frame peggiore <25 ms,
  ≥60 FPS medi, step fisica <5 ms — da confermare sul telefono, non
  dichiarato qui.

Verifica v3: `../verify-tornado-fisico-v3.mjs` (headless orizzontale
915×412, SwiftShader): video continuo con Debug
`tornado-fisico-v3-debug.mp4`, screenshot pulito
`tornado-fisico-v3-pieno-pulito.png`, screenshot Debug
start/pieno/impatto/conseguenze, conteggi corpi/giunti/urti barile-Bolla,
reset e seconda sequenza, zero errori console. Le misure FPS/frame
headless sono emulazione CPU/SwiftShader e **non** rappresentano il
Motorola (v2 lì: 60 FPS medi stabili, frame medio 16,7 ms).
