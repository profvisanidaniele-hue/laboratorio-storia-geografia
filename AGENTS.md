# Laboratorio di Storia e Geografia

Le attività si rivolgono a studenti della scuola secondaria di primo grado. Usa italiano chiaro, consegne brevi ed esempi adatti alla classe. Conserva l’obiettivo didattico, i riferimenti alle fonti e gli URL delle attività già assegnate.

## Attività e pubblicazione

- GitHub Pages serve la radice del progetto sotto `/laboratorio-storia-geografia/`. Usa percorsi relativi e verifica i link diretti e il ritorno al catalogo.
- Registra le attività in `catalogo.js`. Per inserire o modificare una scheda usa `gestione.html` oppure modifica direttamente i dati. Includi l’HTML e le sue risorse nella stessa modifica. Usa nomi minuscoli con trattini e la copertina predefinita se non c’è un’illustrazione dedicata.
- Riusa la navigazione e lo stile in `assets/laboratorio.*`. Le due linee del tempo condividono `assets/cronologia.*`. Mantieni autonomi i dati didattici delle singole attività.
- Mantieni i rinvii per gli indirizzi usati in precedenza. Collauda le modifiche in un ramo e applica il flusso di pubblicazione concordato dal responsabile del laboratorio.

## Accessibilità e collaudo

- Verifica l’apertura da link diretto, la navigazione da tastiera, il focus, gli stati annunciati, il contrasto, il tocco e la lettura a 320 px. Per puntamento o trascinamento prevedi un comando equivalente e una descrizione testuale utile.
- Prova smartphone e tablet anche in verticale. Per la LIM controlla leggibilità da lontano, bersagli touch, proiezione e stampa quando previste. Prova con lettore di schermo le modifiche rilevanti e annota i dispositivi effettivamente verificati.
- Esegui `python3 -B -m unittest discover -s tests -p test_catalogo.py -v` per catalogo, link locali e risorse della PWA. Con Playwright e Chromium installati usa `python3 -B -m unittest discover -s tests -v`. Per includere axe-core imposta `LAB_AXE_SCRIPT` al percorso del relativo file JavaScript. Le dipendenze sono documentate nel README e nel workflow.

## Riservatezza e offline

- Usa solo dati inventati in test, esempi, schermate e segnalazioni. Tieni nomi, elaborati identificabili, credenziali e valutazioni fuori dal repository, dagli allegati pubblici e dalle cache.
- Le schede nascoste restano raggiungibili tramite link diretto. Conserva materiali docente riservati in uno spazio autenticato autorizzato dalla scuola. Prima del rilascio verifica anche provenienza e diritti di riuso dei materiali.
- La Curtis propone una sessione temporanea. Mantieni esplicita la scelta di salvare sul dispositivo e il comando per cancellare i dati locali. Convalida gli import e preserva la lettura dei salvataggi già supportati.
- Abilita `offline` solo per attività pubbliche la cui esperienza essenziale funziona senza rete. Aggiungi le dipendenze locali alla cache del service worker e incrementa `release` in `sw.js` quando cambia il contenuto offline. Collauda installazione, aggiornamento e rimozione delle vecchie risorse. Se una risorsa riservata è già stata pubblicata, coinvolgi il responsabile prima di interventi sulla cronologia Git.
