# Rapporto di collaudo

**Laboratorio della Terra v1.0 · Geografia, classe 1A · 2 dicembre 2026**

Il laboratorio comprende i tre moduli approvati, quattro schemi di quaderno in due varianti e la scheda nella sezione Geografia di prima media. Il ramo locale è `laboratorio-terra-v1`, basato su `07c2eb0` di `origin/main`. Il commit dell’implementazione e dei test è `9809d9f`. Il rapporto è stato aggiunto nello stesso ramo. GitHub Pages continua a servire la versione pubblicata in precedenza. La revisione è stata preparata senza push, merge o deploy.

## Avvio e uso alla LIM

Dalla radice della copia del repository o dalla cartella estratta dal pacchetto di revisione, avviare:

```sh
python3 scripts/serve.py
```

Aprire `http://127.0.0.1:3000/laboratorio-storia-geografia/` sul computer che esegue il comando, selezionare **Prima → Geografia** e aprire **Laboratorio della Terra**. Il percorso diretto è `/laboratorio-storia-geografia/laboratorio-terra.html`. Nell’ambiente Cloud l’anteprima è consultabile nelle schede del browser di questa conversazione. Nel pacchetto della copia locale, la cartella del sito è pronta per l’avvio. Il file `laboratorio-terra-v1.bundle` contiene i commit del ramo a partire dalla base `07c2eb0` e si può importare in una copia Git che contiene quella base.

- Scegliere un modulo o una fase. Raccogliere le ipotesi e attivare il modello. Usare **Mostra spiegazione** o **Mostra risposta** dopo la discussione.
- Usare **Didascalie** per le interrogazioni. Il ritorno all’esperimento conserva la posizione del cursore o delle sagome. **Ripristina** agisce sull’esperimento aperto. La sessione corrente dura fino alla chiusura o ricarica della pagina.
- Aprire **Quaderno** per mostrare gli appunti un passaggio alla volta. Selezionare **Stampa schema completo** o **Stampa da completare**. Entrambe le stampe comprendono lo schema intero. Il browser gestisce la scelta tra stampante e PDF.
- Prevedere circa 30, 30 e 40 minuti. Dopo il laboratorio di Wegener c’è un punto di sosta prima della tettonica.

## Modifiche al sito

| Percorso | Intervento |
|---|---|
| `laboratorio-terra.html` | Pagina autonoma con navigazione e risorse relative al sottopercorso GitHub Pages. |
| `assets/terra/` | Interfaccia, moduli, appunti, puzzle, dati cartografici, immagini e fonti dell’attività. |
| `catalogo.js`, `assets/copertine.js` | Una scheda in prima media, Geografia, con illustrazione coordinata e comandi di apertura e condivisione del catalogo. |
| `sw.js` | Risorse della nuova scheda nella cache PWA. Revisione portata a 2. |
| `tests/test_terra.py` | Controlli ripetibili su flussi didattici, interazioni, accessibilità, cache e stampa. |
| `docs/laboratorio-terra/` | Registro delle fonti e rapporto di collaudo. |

I file delle attività precedenti, le loro voci del catalogo e i loro indirizzi corrispondono alla base `07c2eb0`.

## Esiti della checklist

Prove tecniche con Chromium 156, Playwright 1.62.0 e axe-core 4.10.3, server locale e percorsi identici a quelli di GitHub Pages. Controllo dell’anteprima anche nel browser Cloud condiviso. I riferimenti a schermate e PDF rinviano ai file del pacchetto delle evidenze.

| ID | Esito | Ambiente ed evidenza |
|---|---|---|
| T01 | PASS | Caricamento dal catalogo e URL diretto nel sottopercorso. In Chromium, risorse locali e nessun errore JS o HTTP durante le prove del laboratorio. |
| T02 | PASS | Tre moduli e 22 fasi aperte direttamente. Provati Menu moduli, Indietro e Avanti. |
| T03 | PASS | Barra docente e stato tra viste. Comando di uscita dalla presentazione verificato in Chromium. Escape verificato nella vista presentazione del browser Cloud. |
| T04 | PASS | Ripristino del globo isolato, quaderno conservato e localStorage vuoto nella sessione di test. Salvataggio persistente omesso perché facoltativo. |
| T05 | PASS | Scheda nel filtro Prima/Geografia, proporzioni della copertina condivise con il catalogo, apertura, copia URL e copia manuale di riserva. Tutti i 15 test di regressione esistenti sono passati. |
| M1-01 | PASS | Foto Apollo 17 e quattro maschere del lago Moraine. Controllo a vista di pendio roccioso, acqua, cielo e bosco, più selezione touch e definizioni. `m1-maschera-0…3.png`. |
| M1-02 | PASS | Tre domande sulle relazioni. Risposte inizialmente occultate, rivelate e richiuse. |
| M1-03 | PASS | Rotazione controllata del globo, apertura/chiusura, quattro strati selezionabili tramite pulsanti esterni e ripristino. `1366-m1-fase5.png`, `m1-strato-0…3.png`. |
| M1-04 | PASS | Raggi proporzionali confrontati con le fonti e separati dalla vista didattica. Corretto il punto di ancoraggio delle indicazioni di crosta e mantello. Dicitura, stati fisici e callout controllati. |
| M1-05 | PASS | Area e parentesi visibili su crosta e mantello rigido superiore. `m1-litosfera.png`. |
| M1-06 | PASS | Schemi A e B da cinque rivelazioni, due varianti e quattro PDF. Quattro domande con verifica delle opzioni, invito a discutere e ripetizione. |
| M2-01 | PASS | Africa e Sudamerica alla stessa scala. Isobata documentata e traslazione controllata. `m2-atlantico.png`. |
| M2-02 | PASS | Quattro carte, fonti iconografiche verificate, distribuzioni dei due fossili confrontate con la chiave USGS. Risposte separate e testo del reperto vegetale fuori dal ritaglio. `m2-fossile-1.png`, `m2-fossile-2.png`. |
| M2-03 | PASS | Cinque pezzi trascinati con mouse e tocco emulato, anche dopo zoom e ridimensionamento. Provati rotazione, tastiera, annullamento del gesto touch e perdita di focus. Fasce fossili solidali alle sagome. |
| M2-04 | PASS | Confronto a vista con la chiave USGS. Tolleranze di 23 unità SVG e 12° rispetto a ciascun obiettivo. Un passo di 14 unità e 10° viene accettato, due passi nella stessa direzione vengono respinti. Ricostruzione globale a 250 Ma disponibile su comando. `m2-puzzle-soluzione.png`. |
| M2-05 | PASS | Aiuti progressivi, Annulla, Ripristina, nomi, fossili e disposizione di riferimento. Provata la conservazione dello stato al cambio fase e l’occultamento in modalità interrogazioni. |
| M2-06 | PASS | 250, 200, 150, 65 Ma e oggi, senza scostamenti rispetto alle età richieste. Immagini controllate contro la griglia, indicatori dell’Atlantico e dell’India verificati. Play/Pausa, Passo, Passo indietro e cursore. `m2-pangea.png`. |
| M2-07 | PASS | Sei rivelazioni, flusso temporale, tabella delle prove e limite storico. Due PDF e domanda ponte verso il terzo modulo. |
| M3-01 | PASS | Terre emerse e margini da fonti documentate, nomi e legenda controllabili. Quattro casi geografici confrontati con le fonti. `m3-planisfero.png`. |
| M3-02 | PASS | Modello lento con spiegazioni progressive. Calore interno, roccia prevalentemente solida e gravità. |
| M3-03 | PASS | Collisione in sezione a 0, 25, 50, 75 e 100% e riavvolgimento. Deformazione, radice ispessita e sollevamento, confronto con l’Himalaya. `m3-esperimento-0.png`. |
| M3-04 | PASS | Subduzione nei cinque avanzamenti e riavvolgimento. Fossa, lastra in discesa, zona di fusione parziale sovrastante e arco continentale; verifica con Nazca/Ande. `m3-esperimento-1.png`. |
| M3-05 | PASS | Divergenza nei cinque avanzamenti e riavvolgimento. Risalita, formarsi della crosta e allontanamento sui due lati. Islanda collocata sulla dorsale. `m3-esperimento-2.png`. |
| M3-06 | PASS | Trascorrenza in pianta nei cinque avanzamenti e riavvolgimento. Frecce parallele, deformazione e scatto del riferimento superficiale. Caso San Andreas. `m3-esperimento-3.png`. |
| M3-07 | PASS | Test di riproduzione, pausa, passi, cursore, reset e uscita durante la riproduzione nei quattro esperimenti. Risposte occultate finché richieste o quando le didascalie sono disattivate. |
| M3-08 | PASS | Quattro foto identificate e localizzate. Cinque rivelazioni del quaderno e cinque quesiti. `m3-caso-0…3.png`, `a4-placche-*.pdf`. |
| U01 | PASS | Verifiche e schermate delle 22 fasi e del menu a 1920 × 1080 e 1366 × 768. Reflow verificato ai viewport equivalenti a 125%, 150% e 200%. Sul globo è stato verificato anche lo zoom nativo di Chromium alle tre percentuali. Le viste più lunghe scorrono in verticale. |
| U02 | PASS | 768 × 1024, 390 × 844 e 320 × 640. Navigazione, cambi fase per tocco e trascinamento emulato, senza overflow orizzontale. |
| U03 | PASS | Tastiera, focus, frecce su cursore e puzzle, bersagli dei pulsanti di almeno 44 × 44 px, contrasti e nomi con axe-core. Verificato l’albero di accessibilità nel browser Cloud. La prova d’aula con lettore di schermo è da svolgere. |
| U04 | PASS | Preferenza di movimento ridotto emulata. Restano passi e cursore. Tipi di confine distinguibili con colori, tratteggi e legenda. |
| U05 | PASS | Aggiungi appunto, Indietro, Mostra tutto, Ripristina e rivelazione dei termini collaudati sui quattro schemi. |
| U06 | PASS | Otto PDF generati da Chromium e ispezionati visivamente. Una pagina A4 verticale ciascuno, testi e schemi leggibili in bianco e nero. Le varianti con spazi contengono la banca parole. |
| U07 | PASS | Didascalie e spiegazioni occultate su esperimenti, aiuti e soluzione del puzzle. Stato ripristinato alla riattivazione delle didascalie. |
| U08 | PASS | Installazione cache dalla home, rete disattivata ed esplorazione dei tre moduli, comprese tessitura del globo, carte temporali e foto di un caso reale. |
| D01 | PASS | Confronto con i testi e le pagine del pacchetto. Riferimenti a pp. 56–59, 63–66 e anticipazione pp. 68–69, senza attribuzioni alle pp. 60–61. |
| D02 | PASS | Controllo documentale e visuale di struttura radiale, margini, chiave del Gondwana, griglie PALEOMAP e modelli. Il dettaglio delle trasformazioni è nel registro delle fonti. |
| D03 | PASS | Registro degli asset con fonti, licenze e adattamenti. Foto, carte e modelli indipendenti dalle immagini editoriali. Avatar del sito riusato nel medesimo contesto. |
| D04 | PASS | Domande, simulazioni e scrittura controllate dal docente. Verificati assenza di punteggi, timer, account, sintesi vocale e raccolta di dati. |
| D05 | NON ESEGUITO | Prova in aula con docente e LIM fisica. Restano da verificare visibilità a distanza, tocco reale, tecnologie assistive usate in aula, stampa fisica e ritmo della lezione. |

## Ripetizione delle verifiche

Comandi eseguiti dalla radice del repository:

```sh
LAB_AXE_SCRIPT=/workspace/work/qa/node_modules/axe-core/axe.min.js \
  LAB_TERRA_EVIDENCE=/workspace/work/collaudo \
  python3 -B -m unittest discover -s tests -v
git diff --check
```

Sono stati eseguiti **24 test automatici**, dei quali 15 di regressione del sito e 9 dedicati al laboratorio. Il pacchetto delle evidenze contiene il log, le schermate, le otto stampe campione e la tavola USGS utilizzata per il confronto.

## Correzioni e limiti

- Sostituita la tessitura del globo con il composito equirettangolare NASA verificato. Riallineate le maschere del paesaggio e le indicazioni della sezione radiale.
- Il puzzle usa i vettori della chiave ufficiale USGS e tiene insieme piattaforma, costa e fossili. Provate la conversione delle coordinate con tavola ingrandita e il ripristino dello stato precedente al gesto annullato.
- Corretta la struttura HTML delle spiegazioni del mantello. Controllato che la navigazione fermi un modello che va fuori vista e che la barra resti accessibile durante lo scorrimento su schermi larghi.
- Le carte della macchina del tempo sono ricostruzioni a griglia di 1°. L’isobata atlantica è un’approssimazione della piattaforma. I modelli geologici sono qualitativi. I livelli facoltativi di terremoti, vulcani e rilievi sono fuori da questa consegna.
- L’anteprima gira nel browser Cloud di questa conversazione. L’ambiente non dispone di una porta HTTP di anteprima configurata per un link esterno. La copia locale permette la revisione fuori da Cloud.
- La prova didattica e l’eventuale pubblicazione sono riservate alla successiva revisione del docente.

Il registro completo è in [Fonti e registro degli asset](credits.md).
