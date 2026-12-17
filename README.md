# ReWear – Compra · Vendi · Ricicla la moda

**ReWear** è un marketplace di abbigliamento e oggetti usati realizzato come **PWA** (app web installabile) per il progetto individuale di Informatica *«Progettare un database»*, classe 5G, tema **D: vendita dell'usato**. Autore: **Valishta Hedijan**, 5G Informatica, a.s. 2026/2027, docente Prof. Buccino.

🔗 **App online:** https://h3do.github.io/rewear/

![Home di ReWear](docs/schermata_home.png)

## Cosa si può fare
- sfogliare il catalogo dal **menu delle categorie** (7 reparti → gruppi → sottocategorie) e **cercare** articoli;
- filtrare per **taglia, prezzo, condizioni, colore e brand**;
- aprire la **scheda** di un articolo e salvarlo nei **preferiti** ♥;
- **iscriversi o accedere** (utenti di prova o nuovo account);
- **pubblicare un annuncio** con le foto (Vendi subito);
- fare un'**offerta**, che il venditore **accetta o rifiuta** dalla chat;
- **comprare** con pagamento **simulato**, seguire la **spedizione** e lasciare una **recensione**.

Funziona su **PC, tablet e telefono**, si **installa** come un'app e si apre anche **offline** dopo la prima visita. Le modifiche restano salvate nel browser.

### Utenti di prova (pagina «Iscriviti | Accedi»)
| Utente | Ruolo |
|---|---|
| `giulia.m` | venditrice (compra anche: generalizzazione sovrapposta) |
| `marco_99` | acquirente |

Percorso consigliato: *marco_99* fa un'offerta sulla giacca di jeans → *giulia.m* la accetta in **Messaggi** → *marco_99* compra → *giulia.m* segna «spedito» → *marco_99* conferma e recensisce. Dal menu del profilo si cambia utente; da **Profilo › Demo** si azzera tutto.
> Dati, utenti e pagamenti sono inventati: non inserire dati reali. Non servono password.

## Il database
Diagramma E/R definitivo ([PDF](docs/ReWear_ER_definitivo.pdf)). File modificabili:
- [`docs/ReWear_ER_definitivo.drawio`](docs/ReWear_ER_definitivo.drawio) per [diagrams.net](https://app.diagrams.net) (File › Apri da › Dispositivo);
- [`docs/ReWear_ER_definitivo.erschema`](docs/ReWear_ER_definitivo.erschema) per [buildER](https://signortynam.github.io/buildER/) (Importa/Esporta › Importa schema .erschema), con le cardinalità scritte come nel PDF;
- [`docs/ReWear_ER_definitivo_convenzione_buildER.erschema`](docs/ReWear_ER_definitivo_convenzione_buildER.erschema): stesso schema con le cardinalità nella convenzione di buildER (partecipazione), da usare per «Traduci» → schema logico. Verifica fatta in buildER 7.6.1: [`docs/VERIFICA_buildER.txt`](docs/VERIFICA_buildER.txt).

![Diagramma E/R](docs/ReWear_ER_definitivo.png)

- **16 entità**: UTENTE, VENDITORE, ACQUIRENTE, ARTICOLO, FOTO_ARTICOLO, CATEGORIA, TAGLIA, MARCA, COLORE, OFFERTA, ORDINE, PAGAMENTO, SPEDIZIONE, RECENSIONE, CONVERSAZIONE, MESSAGGIO
- **4 relazioni N:M**: PREFERITO, HA_COLORE, SEGUE (ricorsiva), PARTECIPA
- **Generalizzazione** UTENTE → VENDITORE, ACQUIRENTE (totale, sovrapposta)
- **Entità debole** FOTO_ARTICOLO (chiave: IdArticolo + NumFoto)
- **Relazione ricorsiva** SOTTOCATEGORIA: le categorie su 3 livelli stanno tutte nella tabella CATEGORIA
- **Nessun dato ridondante**: numero di vendite e valutazione media del venditore sono attributi derivati, calcolati dalla vista `STATISTICHE_VENDITORE`; l'importo pagato è il Totale dell'ordine
- **ORDINE** contiene un solo articolo (INCLUDE 1:1, `ORDINE.IdArticolo` NOT NULL UNIQUE) e salva il **PrezzoVendita** effettivo (listino oppure offerta accettata): Totale = PrezzoVendita + protezione (0,70 € + 5%) + spedizione
- **Cardinalità** scritte con la convenzione usata in classe: vicino a un'entità, quante istanze di quell'entità sono legate a una istanza dell'altra (es. VENDITORE (1,1) — PUBBLICA — (0,N) ARTICOLO: ogni articolo ha un venditore; un venditore ha da 0 a N articoli)
- Modello logico completo: [`docs/ReWear_Modello_Logico.pdf`](docs/ReWear_Modello_Logico.pdf)

Script SQL con tabelle, vincoli CHECK/UNIQUE, gli stessi dati della demo, **10 trigger** (offerte, stati dell'ordine, totale, recensione solo dopo la consegna, max 2 partecipanti per chat), la vista dei derivati, 10 interrogazioni e 11 query di controllo: [`docs/rewear.sql`](docs/rewear.sql). Prove dei vincoli: [`docs/test_vincoli.sql`](docs/test_vincoli.sql).

## Test eseguiti (15 e 17/12/2026)
| Test | Esito |
|---|---|
| `rewear.sql` su MariaDB 10.4.32 (XAMPP) | eseguito senza errori, le 11 query di controllo danno 0 righe |
| `test_vincoli.sql` | 15 operazioni sbagliate su 15 rifiutate, acquisto corretto completato ([esito](docs/risultato_test_sql.txt)) |
| controlli sui dati iniziali (`verifica_dati.js`) | 860/860 |
| regole dell'app `js/db.js` (`test_logica_app.js`) | 38/38 ([esito](docs/risultato_test_app.txt)) |
| prova a mano nel browser: offerta → accettazione → pagamento → spedizione → recensione, pubblicazione con foto, iscrizione | ok |
| larghezze 320, 375, 768, 1024, 1440 px; uso offline con server spento | ok |
| app online (17/12): stesso percorso completo con browser automatico, uso offline, requisiti di installazione della PWA | ok, nessun errore JavaScript |

Non provati: installazione su un telefono reale, SQL su MySQL 8.

## Cosa è simulato
- **pagamento**: si sceglie solo il metodo, nessun dato di carta;
- **accesso** senza password (utenti di prova o iscrizione);
- **dati nel browser** (localStorage): ogni browser ha la sua copia, non c'è un server;
- **spedizione**: tracking inventato, stati cambiati con un pulsante.

## Come è fatta l'app
| Percorso | Contenuto |
|---|---|
| `index.html`, `catalogo.html`, `articolo.html`, `vendi.html`, `pagamento.html`, `messaggi.html`, `ordine.html`, `profilo.html`, `preferiti.html`, `accedi.html`, `aiuto.html` | le 11 pagine (URL distinti) |
| `data/*.json` | **un file per ogni tabella dello schema logico**, collegati con le chiavi esterne |
| `js/db.js` | caricamento dei dati, salvataggio nel localStorage, letture e scritture (come query) |
| `js/ui.js` | intestazione, menu categorie, piè di pagina, schede articolo |
| `js/pagine.js` | le pagine |
| `css/style.css` | grafica per PC, tablet e telefono |
| `manifest.webmanifest`, `sw.js`, `icons/` | PWA: installazione e uso offline |
| `img/brand/` | logo ReWear e immagine di apertura |

HTML, CSS e JavaScript senza librerie esterne. Foto degli articoli: da [Pexels](https://www.pexels.com), licenza gratuita (crediti in [`docs/CREDITI_FOTO.md`](docs/CREDITI_FOTO.md)). Per sostituirle con foto proprie c'è lo strumento `_strumenti/prepara_foto.html` nella cartella del progetto.

## Aprirla sul computer
- **Più semplice:** doppio clic su `index.html` (i dati iniziali sono anche in `data/dati.js`, quindi non serve un server).
- **In Visual Studio Code:** installa l'estensione **Live Server**, poi tasto destro su `index.html` → **Open with Live Server**. Oppure: Terminale › Esegui attività… › «Avvia ReWear (server locale)» e apri http://localhost:8765.
> L'installazione come app e l'uso offline funzionano solo dal link online (https) o da un server locale, non dal doppio clic.

Se modifichi i file in `data/*.json`, esegui `node _strumenti/crea_dati_js.js` per aggiornare `data/dati.js`.

---
Progetto individuale – Informatica, classe 5G Informatica, a.s. 2026/2027 – Valishta Hedijan – Prof. Buccino.
