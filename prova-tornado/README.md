# Tornado v4 — scena separata di prova Giuseppe

Aprire `index.html?debug=1&quality=high` sul telefono e premere Tornado.
Solo visiva: durata, movimento generale, cassa, scala, posa del Mage nel
Tornado (braccio/grimorio) e prestazioni invariati. Qualita Alta:
670 particelle (430 punti + 150 foglie + 90 detriti), 12 draw call
aggiunte dal Tornado, draw totali circa 72-77 con ombre. Obiettivo
Motorola: almeno 60 FPS medi e frame sotto 16,7 ms, da confermare sul
dispositivo (v2 circa 90 FPS).

V4 materiale: niente fumo grigio/tessuto, fogli verticali, bordi dei
pannelli o fasce orizzontali. Rumore procedurale campionato su un
cerchio (nessuna cucitura) che scorre intorno alla colonna e verso
l'alto, bordi morbidi con dissolvenza sulla silhouette, trasparenza
irregolare, scie luminose a spirale che salgono ruotando. Nucleo piu
scuro ma non fumo nero; base con polvere marrone e verde, centro grigio
chiaro con riflessi bianchi.

Silhouette: sommita che si dissolve in una nube rotante e irregolare,
niente tromba con bordo allargato; base con nube di polvere ampia e
morbida, niente ellisse piatta sul terreno.

Formazione: prima vortice basso al suolo con polvere, foglie ed erba
risucchiate; solo dopo la colonna sale e si allarga gradualmente.

Particelle: meta dei punti sono scie allungate orientate nella
direzione di rotazione, piu foglie e detriti orientati; meno particelle
sparse fuori, concentrate soprattutto su parete del vortice e base.
Totale invariato: 670 in Alta.

Ambiente: chiome che oscillano e si deformano, tronchi che si piegano
poco, erba che ondeggia verso il vortice, in base alla distanza.

Percorso: il Tornado avanza in direzione libera verso il centro in
avanti e dissipa lontano da casa e camino, con polvere e foglie che
ricadono. Fix fine ciclo mantenuto: cassa posata a terra anche se un
frame lungo salta la dissipazione.

Bolla: aspetto approvato invariato, corretta solo l'animazione del
Mage. Cast una sola volta, poi braccio alzato in avanti/alto con palmo
verso la Bolla finche lo scudo resta attivo, senza loop di cast.
Ripremere Bolla mentre e attiva non ricomincia l'animazione: braccio
resta alzato e si rinnova la durata. Colpisci: piccolo rinculo di
braccio/corpo, poi ritorno in posa. A fine Bolla braccio giu e Idle.
Nota: reazione visiva al colpo da rafforzare in combattimento.

Non integrato nel mondo principale. Asset KayKit CC0, licenza in
`licenses/`. Three.js e GLTFLoader MIT. Effetti originali, niente
fluidi/raymarching/post-processing pesante.
