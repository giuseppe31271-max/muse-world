# Tornado v3 — scena separata di prova Giuseppe

Aprire `index.html?debug=1&quality=high` sul telefono e premere Tornado.
Dimensioni e limiti invariati: altezza 6,8, qualità Alta 670 particelle
(430 punti + 150 foglie + 90 detriti), 12 draw call aggiunte dal Tornado.
Motorola v1: circa 90 FPS.

V3: diametro superiore ridotto di circa il 29% (raggio 2,38 -> 1,68),
niente bordo piatto da bicchiere: profilo curvo con restringimenti e
rigonfiamenti nel tempo, asse che oscilla e serpeggia, strati morbidi a
rotazioni/velocità diverse, nucleo denso scuro ed esterno polveroso.
Formazione in circa 1,55 s: prima erba/foglie/polvere risucchiate verso il
centro e vortice basso, poi colonna che sale e si allarga. Movimento
diagonale per tutta la durata su traiettoria curva con scia di polvere.
Alberi che si piegano/oscillano in base alla distanza, erba che ondeggia
e si schiaccia a spirale, niente anelli verdi concentrici (polvere morbida
irregolare). Particelle concentrate su parete e base: scie di vento,
foglie, terra e detriti con velocità/dimensioni/opacità diverse, 670 in
Alta. Mage con corpo/testa rivolti al Tornado e lo segue, braccio teso
verso il Tornado con piccoli movimenti di controllo, niente loop di cast;
grimorio illuminato in formazione con luce su pagine/Mage e particelle dal
libro verso mano e Tornado, luce che si spegne in dissipazione.
Dissipazione: colonna che si assottiglia e si rompe in filamenti, polvere
e foglie che ricadono e si posano, cassa che cade mentre il Tornado si
indebolisce con rimbalzo/rotolamento. Obiettivo Alta su Motorola: almeno
60 FPS medi, frame sotto 16,7 ms, draw call circa 73 (v2 circa 90 FPS).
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

Fix fine ciclo: se un frame lungo salta la dissipazione, la cassa viene
comunque posata a terra e alberi/erba tornano a riposo (niente cassa
sospesa a fine prova, osservata nella verifica live v3).
Bolla approvata invariata; nota: reazione al colpo da rafforzare in
combattimento. Non integrato nel mondo.
Asset KayKit CC0, licenza in `licenses/`. Three.js e GLTFLoader MIT.
Effetti originali, niente fluidi/raymarching/post-processing pesante.
