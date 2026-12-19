# Tornado v2 — scena separata di prova Giuseppe

Aprire `index.html?debug=1&quality=high` sul telefono e premere Tornado.
Dimensioni e limiti invariati: altezza 6,8, qualità Alta 670 particelle
(430 punti + 150 foglie + 90 detriti), 12 draw call aggiunte dal Tornado.
Motorola v1: circa 90 FPS.

V2: Mage con braccio destro alzato e fermo per tutta la durata, grimorio
fermo nell'altra mano, braccio giù e ritorno Idle alla dissipazione.
Imbuto a strati traslucidi irregolari con nucleo scuro e bordi luminosi,
poche linee regolari; foglie a forma di foglia, sassolini e polvere con
dimensioni/velocità diverse; erba piegata a spirale, chiome piegate e
oscillanti verso il tornado; avanzamento evidente con scia di polvere e
detriti dietro, cassa sollevata/girata/scagliata come v1.
Personalizzazione chiusa di default (pulsante Personalizza), Debug compatto
in alto a destra: si vedono tutta l'altezza del tornado e il braccio alzato.

Draw call ambiente: l'ambiente completo conta 42 oggetti renderizzabili
(pavimento 1, ombra contatto 1, casa 10, seconda casa 10, alberi 8,
sentiero 1, rocce 4, erba 1, recinzione 6). Nella prova Bolla la camera è
vicina al Mage e gran parte dell'ambiente è fuori inquadratura, quindi il
renderer la scarta (frustum culling) e ne disegna circa 20. Nella prova
Tornado la camera è larga e quasi tutto l'ambiente è in quadro: 40-42.
Non è l'ambiente a essere più pesante, è l'inquadratura. Il vecchio Debug
inoltre assegnava all'ambiente, per residuo, anche le draw call del pass
ombre; ora Debug separa draw call scena e renderer con ombre incluse.

Bolla approvata invariata; nota: reazione al colpo da rafforzare in
combattimento. Non integrato nel mondo.
Asset KayKit CC0, licenza in `licenses/`. Three.js e GLTFLoader MIT.
Effetti originali, niente fluidi/raymarching/post-processing pesante.
