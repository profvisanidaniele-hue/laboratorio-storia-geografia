LABORATORIO DI STORIA E GEOGRAFIA

APERTURA
Il sito GitHub Pages si trova in /laboratorio-storia-geografia/.
Per consultare una copia scaricata, conserva la struttura delle cartelle e apri
index.html oppure avvia il server locale.

  python3 scripts/serve.py
  http://127.0.0.1:3000/laboratorio-storia-geografia/

Il server locale riproduce i percorsi relativi e permette di verificare la PWA.
Su Safari iOS apri il sito e usa Condividi → Aggiungi alla schermata Home.
Negli altri browser usa il comando Installa se disponibile. Dal catalogo puoi
vedere le attività pronte per l’uso offline e applicare gli aggiornamenti.
Le presentazioni Gamma e gli allegati del Risorgimento richiedono Internet.
Scarica i PDF prima di una lezione senza rete.

AGGIUNGERE O AGGIORNARE UN’ATTIVITÀ
1. Apri Gestione docente. Compila titolo, descrizione, classe e materia.
2. Allega l’HTML per una nuova attività. Per un aggiornamento conserva il nome
   esistente. Usa percorsi relativi per le eventuali risorse.
3. Salva catalogo.js e gli HTML nella stessa cartella vuota. Il pannello offre
   anche i download singoli. Aggiungi le risorse locali richieste dagli HTML.
4. Carica i file insieme in un nuovo ramo GitHub. Apri una pull request e
   verifica i controlli prima della pubblicazione.
5. Dopo il rilascio verifica il link diretto, il catalogo e un dispositivo d’aula.

Il catalogo è definito in catalogo.js. Una voce nascosta resta raggiungibile
tramite link diretto. Dopo il collaudo offline puoi impostare offline a true,
includere le dipendenze in sw.js e aggiornare la versione della cache.

VERIFICHE
Dal repository, con Python 3.10 o successivo:

  python3 -B -m unittest discover -s tests -p test_catalogo.py -v
  python3 -m pip install -r requirements-test.txt
  python3 -m playwright install chromium
  python3 -B -m unittest discover -s tests -v

Per includere i controlli axe-core installa axe-core 4.10.3 in una cartella per
strumenti di test e imposta LAB_AXE_SCRIPT al percorso di axe.min.js.
GitHub Actions esegue tutte le prove sulle pull request. Gli schermi e il tocco
delle prove automatiche sono simulati in Chromium. Verifica a parte i dispositivi
scolastici e le tecnologie assistive usate in classe.

RISERVATEZZA
Il laboratorio è pubblico. Usa uno spazio scolastico autenticato per materiali
docente riservati e per la condivisione degli elaborati. Controlla contenuti,
metadati e diritti prima della pubblicazione.
Nella Curtis il salvataggio sul browser è facoltativo. Su dispositivi condivisi
lascia disattivata l’opzione e usa Cancella il salvataggio locale a fine turno.
Gli eventuali file esportati restano nella cartella dei download del dispositivo.
