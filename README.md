# ReWear – Compra · Vendi · Ricicla la moda

**ReWear** è un marketplace di abbigliamento e oggetti usati realizzato come **PWA** (app web installabile) per il progetto individuale di Informatica *«Progettare un database»*, classe 5G, tema **D: vendita dell'usato**.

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
Diagramma E/R definitivo. File modificabili:
- [`docs/ReWear_ER_definitivo.erschema`](docs/ReWear_ER_definitivo.erschema) per [buildER](https://signortynam.github.io/buildER/) (File › Importa schema .erschema); [`docs/ReWear_ER_definitivo.ers`](docs/ReWear_ER_definitivo.ers) è lo stesso schema scritto come codice ERS;
- [`docs/ReWear_ER_definitivo.drawio`](docs/ReWear_ER_definitivo.drawio) per [diagrams.net](https://app.diagrams.net).

![Diagramma E/R](docs/ReWear_ER_definitivo.png)

- **16 entità**: UTENTE, VENDITORE, ACQUIRENTE, ARTICOLO, FOTO_ARTICOLO, CATEGORIA, TAGLIA, MARCA, COLORE, OFFERTA, ORDINE, PAGAMENTO, SPEDIZIONE, RECENSIONE, CONVERSAZIONE, MESSAGGIO
- **4 relazioni N:M**: PREFERITO, HA_COLORE, SEGUE (ricorsiva), PARTECIPA
- **Generalizzazione** UTENTE → VENDITORE, ACQUIRENTE (totale, sovrapposta)
- **Entità debole** FOTO_ARTICOLO (chiave: IdArticolo + NumFoto)
- **Relazione ricorsiva** SOTTOCATEGORIA: le categorie su 3 livelli stanno tutte nella tabella CATEGORIA
- **Attributo derivato** ValutazioneMedia (calcolato dalle recensioni)

Script SQL (MySQL 8 / MariaDB) con tabelle, vincoli, gli stessi dati della demo e 10 interrogazioni: [`docs/rewear.sql`](docs/rewear.sql).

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
Progetto individuale – Informatica, classe 5G, a.s. 2026/27.
