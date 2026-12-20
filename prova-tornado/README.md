# Prova Tornado — Tramonto Magico (base v4 approvata, micro-correzioni)

Aprire `index.html?debug=1&quality=high` sul telefono e premere Tornado.
La scena parte in **Tramonto** con Debug visibile; il pulsante
Tramonto/Giorno confronta la stessa scena nelle due atmosfere.

Solo atmosfera e regia: geometria, meccaniche, durata, percorso,
cassa, particelle e posa del Mage nel Tornado invariati dalla v4;
aspetto e animazione della Bolla invariati. Non integrato nel mondo
principale.

Tramonto Magico: cielo a gradiente blu scuro/viola/rosa/arancione con
sole basso, luce calda laterale e ombre lunghe, ambiente blu/viola
nelle ombre, nebbia leggera solo in lontananza. Erba naturale con
riflessi caldi, alberi scuri con bordo sul lato del sole, finestre
calde e due lanterne con alone (due sole luci puntiformi reali).
Tornado: solo colori/luce — bordo caldo lato sole, ombra blu/viola,
polvere alla base arancione, scie a spirale piu leggibili, breve
aumento di luce/contrasto a piena potenza. Grimorio piu evidente nel
tramonto con riflesso su Mage e terreno; Bolla invariata e leggibile.

Regia: avvicinamento camera circa 4% in formazione e ritorno, FOV
chiuso di 2 gradi in caricamento e apertura di circa 5 gradi a piena
potenza, vibrazione leggera al picco e quasi assente in dissipazione.
Suono di vento procedurale WebAudio senza file esterni: parte al
Tornado, sale in formazione, forte in movimento, scende in
dissipazione, volume moderato.

Micro-correzioni Tramonto: sentiero grigio-lilla, rocce e cassa
desaturate (legno al tramonto, non arancione neon), erba leggermente
piu verde e leggibile senza verde neon, luce del grimorio sul terreno
ridotta di circa il 40% in intensita e raggio, scie a spirale piu
spesse, morbide e diffuse (niente ragnatele) con bordo caldo e ombra
blu/viola. Inquadratura a riposo identica Giorno/Tramonto (stessa
posizione camera e FOV 44); la variazione FOV durante la magia torna
esattamente al valore iniziale a fine ciclo.

Prestazioni: niente post-processing/bloom. Qualita Alta: 670
particelle, 12 draw call Tornado, draw scena circa 77 e renderer
circa 79 con ombre (emulazione). Obiettivo Motorola: almeno 60 FPS
medi e frame sotto 16,7 ms, da confermare sul dispositivo dal Debug;
i numeri di emulazione non sono prestazioni del telefono.

Asset KayKit CC0, licenza in `licenses/`. Three.js e GLTFLoader MIT.
Effetti originali, niente fluidi/raymarching/post-processing pesante.
