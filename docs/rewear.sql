-- =====================================================================
-- ReWear – Database del marketplace dell'usato (tema D)
-- Valishta Hedijan · 5G Informatica · a.s. 2026/2027 · Prof. Buccino
-- Schema logico ricavato dal diagramma E/R definitivo + dati di esempio
-- Provato su MariaDB 10.4 (XAMPP / phpMyAdmin).
-- Uso: importa questo file in phpMyAdmin (scheda Importa), oppure:
--      mysql -u root -p < rewear.sql
-- =====================================================================

DROP DATABASE IF EXISTS rewear;
CREATE DATABASE rewear CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE rewear;

-- ---------- UTENTE e generalizzazione (totale, sovrapposta) ----------
-- Traduzione scelta: una tabella per il padre e una per ogni figlia.
-- La chiave delle figlie è anche chiave esterna verso UTENTE.
-- "Sovrapposta": lo stesso IdUtente può stare sia in VENDITORE sia in ACQUIRENTE.
CREATE TABLE UTENTE (
  IdUtente        INT          PRIMARY KEY,
  Username        VARCHAR(30)  NOT NULL UNIQUE CHECK (CHAR_LENGTH(Username) >= 3),
  Email           VARCHAR(100) NOT NULL UNIQUE CHECK (Email LIKE '%_@_%._%'),
  Citta           VARCHAR(50)  NULL,
  DataIscrizione  DATE         NOT NULL
);
CREATE TABLE VENDITORE (
  IdUtente        INT          PRIMARY KEY,
  Bio             VARCHAR(300) NULL,
  FOREIGN KEY (IdUtente) REFERENCES UTENTE(IdUtente) ON DELETE CASCADE
);
CREATE TABLE ACQUIRENTE (
  IdUtente            INT          PRIMARY KEY,
  IndirizzoSpedizione VARCHAR(150) NOT NULL,
  FOREIGN KEY (IdUtente) REFERENCES UTENTE(IdUtente) ON DELETE CASCADE
);
-- Relazione ricorsiva SEGUE (N:M) -> tabella ponte
CREATE TABLE SEGUE (
  IdFollower  INT  NOT NULL,
  IdSeguito   INT  NOT NULL,
  DataInizio  DATE NOT NULL,
  PRIMARY KEY (IdFollower, IdSeguito),
  CHECK (IdFollower <> IdSeguito),
  FOREIGN KEY (IdFollower) REFERENCES UTENTE(IdUtente) ON DELETE CASCADE,
  FOREIGN KEY (IdSeguito)  REFERENCES UTENTE(IdUtente) ON DELETE CASCADE
);

-- ---------- Tabelle di classificazione ----------
CREATE TABLE CATEGORIA (
  IdCategoria INT         PRIMARY KEY,
  Nome        VARCHAR(50) NOT NULL,
  IdPadre     INT         NULL,          -- SOTTOCATEGORIA (ricorsiva 1:N): NULL = categoria principale
  CHECK (IdPadre IS NULL OR IdPadre <> IdCategoria),
  FOREIGN KEY (IdPadre) REFERENCES CATEGORIA(IdCategoria)
);
CREATE TABLE TAGLIA (
  IdTaglia  INT         PRIMARY KEY,
  Etichetta VARCHAR(10) NOT NULL,
  Sistema   VARCHAR(2)  NOT NULL CHECK (Sistema IN ('IT','EU','US')),
  UNIQUE (Etichetta, Sistema)
);
CREATE TABLE MARCA (
  IdMarca INT         PRIMARY KEY,
  Nome    VARCHAR(50) NOT NULL UNIQUE
);
CREATE TABLE COLORE (
  IdColore  INT         PRIMARY KEY,
  Nome      VARCHAR(30) NOT NULL UNIQUE,
  CodiceHex CHAR(7)     NOT NULL CHECK (CodiceHex LIKE '#______')
);

-- ---------- ARTICOLO ----------
CREATE TABLE ARTICOLO (
  IdArticolo        INT           PRIMARY KEY,
  Titolo            VARCHAR(80)   NOT NULL CHECK (CHAR_LENGTH(Titolo) >= 5),
  Descrizione       VARCHAR(1000) NULL,
  Prezzo            DECIMAL(7,2)  NOT NULL CHECK (Prezzo > 0),
  Condizioni        VARCHAR(25)   NOT NULL CHECK (Condizioni IN ('nuovo con cartellino','ottime','buone','discrete')),
  Stato             VARCHAR(12)   NOT NULL DEFAULT 'disponibile' CHECK (Stato IN ('disponibile','riservato','venduto')),
  DataPubblicazione DATE          NOT NULL,
  IdVenditore       INT           NOT NULL,  -- PUBBLICA (1:N)
  IdCategoria       INT           NOT NULL,  -- APPARTIENE (N:1)
  IdTaglia          INT           NULL,      -- HA_TAGLIA: taglia facoltativa
  IdMarca           INT           NULL,      -- DI_MARCA: marca facoltativa
  FOREIGN KEY (IdVenditore) REFERENCES VENDITORE(IdUtente),
  FOREIGN KEY (IdCategoria) REFERENCES CATEGORIA(IdCategoria),
  FOREIGN KEY (IdTaglia)    REFERENCES TAGLIA(IdTaglia),
  FOREIGN KEY (IdMarca)     REFERENCES MARCA(IdMarca)
);
-- Entità debole: identificata da IdArticolo (relazione identificante HA_FOTO) + NumFoto (chiave parziale)
CREATE TABLE FOTO_ARTICOLO (
  IdArticolo INT          NOT NULL,
  NumFoto    INT          NOT NULL CHECK (NumFoto BETWEEN 1 AND 20),
  Url        VARCHAR(255) NOT NULL,
  PRIMARY KEY (IdArticolo, NumFoto),
  FOREIGN KEY (IdArticolo) REFERENCES ARTICOLO(IdArticolo) ON DELETE CASCADE
);
-- HA_COLORE (N:M) -> tabella ponte
CREATE TABLE ARTICOLO_COLORE (
  IdArticolo INT NOT NULL,
  IdColore   INT NOT NULL,
  PRIMARY KEY (IdArticolo, IdColore),
  FOREIGN KEY (IdArticolo) REFERENCES ARTICOLO(IdArticolo) ON DELETE CASCADE,
  FOREIGN KEY (IdColore)   REFERENCES COLORE(IdColore)
);
-- PREFERITO (N:M con attributo) -> tabella ponte
CREATE TABLE PREFERITO (
  IdAcquirente INT  NOT NULL,
  IdArticolo   INT  NOT NULL,
  DataAggiunta DATE NOT NULL,
  PRIMARY KEY (IdAcquirente, IdArticolo),
  FOREIGN KEY (IdAcquirente) REFERENCES ACQUIRENTE(IdUtente) ON DELETE CASCADE,
  FOREIGN KEY (IdArticolo)   REFERENCES ARTICOLO(IdArticolo) ON DELETE CASCADE
);
CREATE TABLE OFFERTA (
  IdOfferta    INT          PRIMARY KEY,
  Importo      DECIMAL(7,2) NOT NULL CHECK (Importo > 0),
  DataOra      DATETIME     NOT NULL,
  Stato        VARCHAR(10)  NOT NULL DEFAULT 'in attesa' CHECK (Stato IN ('in attesa','accettata','rifiutata')),
  IdAcquirente INT          NOT NULL,  -- FA (1:N)
  IdArticolo   INT          NOT NULL,  -- RIGUARDA (N:1)
  FOREIGN KEY (IdAcquirente) REFERENCES ACQUIRENTE(IdUtente),
  FOREIGN KEY (IdArticolo)   REFERENCES ARTICOLO(IdArticolo) ON DELETE CASCADE
);

-- ---------- ORDINE ----------
-- INCLUDE è 1:1 (ogni ordine contiene UN articolo, un articolo è venduto al massimo una volta):
-- la chiave esterna sta nel lato obbligatorio (ORDINE), NOT NULL e UNIQUE.
CREATE TABLE ORDINE (
  IdOrdine        INT          PRIMARY KEY,
  DataOra         DATETIME     NOT NULL,
  PrezzoVendita   DECIMAL(7,2) NOT NULL CHECK (PrezzoVendita > 0),   -- listino o offerta accettata
  CostoProtezione DECIMAL(6,2) NOT NULL CHECK (CostoProtezione >= 0),
  Totale          DECIMAL(8,2) NOT NULL,                             -- = PrezzoVendita + CostoProtezione + SPEDIZIONE.Costo
  Stato           VARCHAR(12)  NOT NULL DEFAULT 'pagato' CHECK (Stato IN ('pagato','spedito','consegnato','completato')),
  IdAcquirente    INT          NOT NULL,          -- EFFETTUA (1:N)
  IdArticolo      INT          NOT NULL UNIQUE,   -- INCLUDE (1:1)
  CHECK (Totale >= PrezzoVendita + CostoProtezione),
  FOREIGN KEY (IdAcquirente) REFERENCES ACQUIRENTE(IdUtente),
  FOREIGN KEY (IdArticolo)   REFERENCES ARTICOLO(IdArticolo)
);

-- ---------- Relazioni 1:1 con ORDINE: chiave esterna NOT NULL UNIQUE ----------
-- L'importo pagato NON è ripetuto in PAGAMENTO: è il Totale dell'ORDINE (niente dati duplicati).
CREATE TABLE PAGAMENTO (
  IdPagamento INT          PRIMARY KEY,
  Metodo      VARCHAR(12)  NOT NULL CHECK (Metodo IN ('carta','paypal','portafoglio')),
  DataOra     DATETIME     NOT NULL,
  IdOrdine    INT          NOT NULL UNIQUE,  -- PAGATO_CON (1:1)
  FOREIGN KEY (IdOrdine) REFERENCES ORDINE(IdOrdine)
);
CREATE TABLE SPEDIZIONE (
  IdSpedizione   INT          PRIMARY KEY,
  Modalita       VARCHAR(16)  NOT NULL CHECK (Modalita IN ('punto di ritiro','domicilio')),
  Costo          DECIMAL(5,2) NOT NULL CHECK (Costo >= 0),
  Corriere       VARCHAR(30)  NOT NULL,
  CodiceTracking VARCHAR(40)  NOT NULL UNIQUE,
  IdOrdine       INT          NOT NULL UNIQUE,  -- SPEDITO_CON (1:1)
  FOREIGN KEY (IdOrdine) REFERENCES ORDINE(IdOrdine)
);
CREATE TABLE RECENSIONE (
  IdRecensione INT          PRIMARY KEY,
  Voto         INT          NOT NULL CHECK (Voto BETWEEN 1 AND 5),
  Testo        VARCHAR(500) NULL,
  Data         DATE         NOT NULL,
  IdOrdine     INT          NOT NULL UNIQUE,  -- RICEVE (1:1, la recensione è facoltativa)
  FOREIGN KEY (IdOrdine) REFERENCES ORDINE(IdOrdine)
);

-- ---------- Chat ----------
CREATE TABLE CONVERSAZIONE (
  IdConversazione INT      PRIMARY KEY,
  DataCreazione   DATETIME NOT NULL
);
-- PARTECIPA (N:M) -> tabella ponte. Il massimo di 2 partecipanti è controllato da un trigger (sotto).
CREATE TABLE PARTECIPA (
  IdConversazione INT NOT NULL,
  IdUtente        INT NOT NULL,
  PRIMARY KEY (IdConversazione, IdUtente),
  FOREIGN KEY (IdUtente)        REFERENCES UTENTE(IdUtente) ON DELETE CASCADE,
  FOREIGN KEY (IdConversazione) REFERENCES CONVERSAZIONE(IdConversazione) ON DELETE CASCADE
);
CREATE TABLE MESSAGGIO (
  IdMessaggio     INT          PRIMARY KEY,
  Testo           VARCHAR(500) NOT NULL CHECK (CHAR_LENGTH(TRIM(Testo)) > 0),
  DataOra         DATETIME     NOT NULL,
  Letto           BOOLEAN      NOT NULL DEFAULT FALSE,
  IdConversazione INT          NOT NULL,  -- CONTIENE (1:N)
  IdMittente      INT          NOT NULL,  -- INVIA (1:N)
  FOREIGN KEY (IdConversazione) REFERENCES CONVERSAZIONE(IdConversazione) ON DELETE CASCADE,
  FOREIGN KEY (IdMittente)      REFERENCES UTENTE(IdUtente),
  -- il mittente deve essere uno dei due partecipanti della conversazione
  FOREIGN KEY (IdConversazione, IdMittente) REFERENCES PARTECIPA(IdConversazione, IdUtente) ON DELETE CASCADE
);

-- =====================================================================
-- DATI DI ESEMPIO (gli stessi della demo dell'app: data/*.json)
-- =====================================================================

INSERT INTO UTENTE (IdUtente, Username, Email, Citta, DataIscrizione) VALUES
  (1, 'giulia.m', 'giulia.m@esempio.it', 'Milano', '2025-03-12'),
  (2, 'marco_99', 'marco99@esempio.it', 'Torino', '2025-09-02'),
  (3, 'sara.v', 'sara.v@esempio.it', 'Bologna', '2024-11-20'),
  (4, 'luca_b', 'luca.b@esempio.it', 'Roma', '2025-01-08'),
  (5, 'anna.vintage', 'anna.vintage@esempio.it', NULL, '2024-06-30');

INSERT INTO VENDITORE (IdUtente, Bio) VALUES
  (1, 'Svuoto l''armadio: capi tenuti bene, spedisco in 24 ore.'),
  (3, NULL),
  (4, 'Streetwear e accessori.'),
  (5, 'Amo il vintage anni ''80 e ''90.');

INSERT INTO ACQUIRENTE (IdUtente, IndirizzoSpedizione) VALUES
  (1, 'Via Torino 14, 20123 Milano'),
  (2, 'Corso Francia 88, 10143 Torino'),
  (3, 'Via Zamboni 5, 40126 Bologna');

INSERT INTO SEGUE (IdFollower, IdSeguito, DataInizio) VALUES
  (2, 1, '2026-10-29'),
  (3, 1, '2026-11-01'),
  (1, 5, '2026-09-14'),
  (4, 1, '2026-11-10');

INSERT INTO CATEGORIA (IdCategoria, Nome, IdPadre) VALUES
  (1, 'Donna', NULL),
  (2, 'Uomo', NULL),
  (3, 'Bambini', NULL),
  (4, 'Casa', NULL),
  (5, 'Elettronica', NULL),
  (6, 'Libri e media', NULL),
  (7, 'Sport', NULL),
  (11, 'Abbigliamento', 1),
  (12, 'Scarpe', 1),
  (13, 'Borse', 1),
  (14, 'Accessori', 1),
  (21, 'Abbigliamento', 2),
  (22, 'Scarpe', 2),
  (23, 'Accessori', 2),
  (31, 'Giocattoli', 3),
  (32, 'Abbigliamento bambini', 3),
  (41, 'Arredamento e decorazioni', 4),
  (42, 'Cucina', 4),
  (51, 'Videogiochi e console', 5),
  (52, 'Telefoni', 5),
  (53, 'Audio e cuffie', 5),
  (61, 'Libri', 6),
  (62, 'Musica', 6),
  (71, 'Skate e monopattini', 7),
  (72, 'Sport di squadra', 7),
  (111, 'Abiti', 11),
  (112, 'Maglie e top', 11),
  (113, 'Maglioni e pullover', 11),
  (114, 'Jeans', 11),
  (121, 'Décolleté', 12),
  (122, 'Stivali', 12),
  (123, 'Sneakers', 12),
  (131, 'Borse a tracolla', 13),
  (132, 'Zaini', 13),
  (141, 'Sciarpe e guanti', 14),
  (142, 'Occhiali da sole', 14),
  (211, 'Giacche e cappotti', 21),
  (212, 'Jeans', 21),
  (213, 'T-shirt', 21),
  (214, 'Camicie', 21),
  (221, 'Sneakers', 22),
  (222, 'Stivali', 22),
  (231, 'Cappelli', 23),
  (232, 'Occhiali da sole', 23),
  (311, 'Peluche', 31),
  (312, 'Puzzle e giochi da tavolo', 31),
  (321, 'Felpe e maglie', 32),
  (411, 'Piante e vasi', 41),
  (412, 'Lampade', 41),
  (421, 'Tazze e stoviglie', 42),
  (511, 'Console', 51),
  (512, 'Giochi', 51),
  (521, 'Smartphone', 52),
  (531, 'Cuffie', 53),
  (611, 'Narrativa', 61),
  (612, 'Fumetti e manga', 61),
  (621, 'Vinili e CD', 62),
  (711, 'Skateboard', 71),
  (721, 'Palloni', 72);

INSERT INTO TAGLIA (IdTaglia, Etichetta, Sistema) VALUES
  (1, 'XS', 'IT'),
  (2, 'S', 'IT'),
  (3, 'M', 'IT'),
  (4, 'L', 'IT'),
  (5, 'XL', 'IT'),
  (6, '38', 'EU'),
  (7, '39', 'EU'),
  (8, '40', 'EU'),
  (9, '41', 'EU'),
  (10, '42', 'EU'),
  (11, '43', 'EU'),
  (12, 'W30', 'US'),
  (13, 'W32', 'US'),
  (14, 'W34', 'US');

INSERT INTO MARCA (IdMarca, Nome) VALUES
  (1, 'Levi''s'),
  (2, 'Nike'),
  (3, 'Zara'),
  (4, 'Guess'),
  (5, 'Clarks'),
  (6, 'Benetton'),
  (7, 'Ray-Ban'),
  (8, 'Carhartt'),
  (9, 'New Era'),
  (10, 'Napapijri'),
  (11, 'H&M'),
  (12, 'Mango'),
  (13, 'Eastpak'),
  (14, 'Adidas'),
  (15, 'Nintendo'),
  (16, 'Samsung'),
  (17, 'Sony'),
  (18, 'IKEA'),
  (19, 'Spalding');

INSERT INTO COLORE (IdColore, Nome, CodiceHex) VALUES
  (1, 'Nero', '#222222'),
  (2, 'Bianco', '#F5F5F0'),
  (3, 'Blu', '#3B5B9A'),
  (4, 'Rosso', '#B23A2E'),
  (5, 'Marrone', '#8D6E63'),
  (6, 'Verde', '#2E7D32'),
  (7, 'Beige', '#D9C9A8'),
  (8, 'Rosa', '#E8A5B5'),
  (9, 'Grigio', '#9E9E9E'),
  (10, 'Viola', '#7E57C2');

INSERT INTO ARTICOLO (IdArticolo, Titolo, Descrizione, Prezzo, Condizioni, Stato, DataPubblicazione, IdVenditore, IdCategoria, IdTaglia, IdMarca) VALUES
  (1, 'Giacca di jeans vintage anni ''90', 'Giacca in denim originale anni ''90, lavaggio medio. Indossata poche volte, nessun difetto. Spalle 46 cm, lunghezza 64 cm, maniche 62 cm.', 25, 'ottime', 'disponibile', '2026-11-22', 1, 211, 3, 1),
  (2, 'Sneakers in pelle bianche', 'Sneakers in pelle, suola un po'' consumata ma ancora in ottimo stato. Lavate.', 40, 'buone', 'disponibile', '2026-11-21', 3, 221, 10, 2),
  (3, 'Vestito midi a fiori', 'Mai indossato, ha ancora il cartellino. Tessuto leggero, perfetto per la primavera.', 18.5, 'nuovo con cartellino', 'disponibile', '2026-11-23', 1, 111, 2, 3),
  (4, 'Borsa a tracolla', 'Borsa in ecopelle con tracolla regolabile. Interno pulito, nessun graffio.', 32, 'ottime', 'disponibile', '2026-11-18', 1, 131, NULL, 4),
  (5, 'Jeans 501 straight', 'Modello classico 501, vestibilità dritta. Leggermente scolorito sulle ginocchia (vedi foto).', 15, 'buone', 'disponibile', '2026-11-20', 3, 212, 13, 1),
  (6, 'Stivaletti in camoscio', 'Stivaletti in camoscio marrone, trattati con spray impermeabile.', 45, 'ottime', 'disponibile', '2026-11-19', 4, 122, 7, 5),
  (7, 'Sciarpa in lana', 'Sciarpa morbida in misto lana, 180 cm.', 9, 'ottime', 'disponibile', '2026-11-15', 1, 141, NULL, 6),
  (8, 'Occhiali da sole', 'Occhiali da sole con custodia originale. Lenti senza graffi.', 35, 'buone', 'disponibile', '2026-11-17', 3, 232, NULL, 7),
  (9, 'T-shirt basic in cotone', 'T-shirt in cotone pesante, vestibilità regolare.', 10, 'ottime', 'venduto', '2026-11-21', 4, 213, 4, 8),
  (10, 'Cappellino con visiera', 'Cappellino regolabile, mai usato.', 12, 'nuovo con cartellino', 'disponibile', '2026-11-16', 4, 231, NULL, 9),
  (11, 'Top in cotone', 'Top leggero in cotone, scollo a V.', 8, 'ottime', 'disponibile', '2026-11-22', 5, 112, 3, 12),
  (12, 'Parka imbottito', 'Parka caldo con cappuccio, perfetto per l''inverno. Zip funzionante.', 38, 'buone', 'disponibile', '2026-11-20', 5, 211, 4, 10),
  (13, 'Décolleté rosse', 'Décolleté con tacco 8 cm, indossate una sola volta.', 20, 'ottime', 'disponibile', '2026-11-14', 5, 121, 6, 3),
  (14, 'Zaino da scuola', 'Zaino capiente con tasca per il PC. Qualche segno di usura.', 16, 'discrete', 'disponibile', '2026-11-12', 4, 132, NULL, 13),
  (15, 'Camicia bianca slim', 'Camicia in cotone, colletto francese. Stirata.', 7, 'ottime', 'disponibile', '2026-11-23', 3, 214, 3, 11),
  (16, 'Orsetto di peluche', 'Peluche vintage, lavato a mano. Ideale da collezione.', 6, 'buone', 'disponibile', '2026-11-10', 5, 311, NULL, NULL),
  (17, 'Guanti in pelle', 'Guanti in vera pelle foderati.', 14, 'ottime', 'venduto', '2026-10-28', 1, 141, NULL, NULL),
  (18, 'Kimono leggero', 'Kimono a fantasia, taglia unica.', 22, 'ottime', 'venduto', '2026-10-30', 1, 112, 3, 12),
  (19, 'Console portatile con 2 giochi', 'Console portatile funzionante, con caricatore e due giochi. Qualche graffio sul retro.', 120, 'buone', 'disponibile', '2026-11-29', 4, 511, NULL, 15),
  (20, 'Smartphone 128 GB', 'Batteria all''88%, sempre usato con cover e pellicola. Sbloccato per tutti gli operatori.', 180, 'ottime', 'disponibile', '2026-11-28', 3, 521, NULL, 16),
  (21, 'Cuffie wireless', 'Cuffie senza fili con cancellazione del rumore, custodia inclusa.', 45, 'ottime', 'disponibile', '2026-11-30', 1, 531, NULL, 17),
  (22, 'Romanzi in edizione tascabile (3 libri)', 'Tre romanzi in edizione tascabile, letti una volta.', 9, 'buone', 'disponibile', '2026-11-27', 5, 611, NULL, NULL),
  (23, 'Manga volume 1', 'Primo volume, copertina perfetta.', 4, 'ottime', 'disponibile', '2026-11-26', 4, 612, NULL, NULL),
  (24, 'Vinile anni ''80', 'Disco in vinile originale, copertina con piccoli segni del tempo.', 15, 'buone', 'disponibile', '2026-11-25', 5, 621, NULL, NULL),
  (25, 'Pianta con vaso in ceramica', 'Pianta da interno sana, con vaso in ceramica.', 12, 'ottime', 'disponibile', '2026-11-29', 3, 411, NULL, NULL),
  (26, 'Lampada da scrivania', 'Lampada orientabile con lampadina LED inclusa.', 10, 'buone', 'disponibile', '2026-11-24', 1, 412, NULL, 18),
  (27, 'Set di 4 tazze', 'Quattro tazze in ceramica, mai usate.', 8, 'nuovo con cartellino', 'disponibile', '2026-11-28', 5, 421, NULL, NULL),
  (28, 'Pallone da basket', 'Pallone misura 7, gonfiato e pronto per giocare.', 9, 'buone', 'disponibile', '2026-11-27', 4, 721, NULL, 19),
  (29, 'Skateboard completo', 'Tavola completa di ruote e cuscinetti, ottima per iniziare.', 25, 'buone', 'disponibile', '2026-11-30', 4, 711, NULL, NULL),
  (30, 'Puzzle da 1000 pezzi', 'Completo di tutti i pezzi (contati!).', 7, 'ottime', 'disponibile', '2026-11-26', 5, 312, NULL, NULL);

INSERT INTO FOTO_ARTICOLO (IdArticolo, NumFoto, Url) VALUES
  (1, 1, 'img/articoli/a1_1.jpg'),
  (1, 2, 'img/articoli/a1_2.jpg'),
  (2, 1, 'img/articoli/a2_1.jpg'),
  (2, 2, 'img/articoli/a2_2.jpg'),
  (3, 1, 'img/articoli/a3_1.jpg'),
  (3, 2, 'img/articoli/a3_2.jpg'),
  (4, 1, 'img/articoli/a4_1.jpg'),
  (4, 2, 'img/articoli/a4_2.jpg'),
  (5, 1, 'img/articoli/a5_1.jpg'),
  (5, 2, 'img/articoli/a5_2.jpg'),
  (6, 1, 'img/articoli/a6_1.jpg'),
  (6, 2, 'img/articoli/a6_2.jpg'),
  (7, 1, 'img/articoli/a7_1.jpg'),
  (7, 2, 'img/articoli/a7_2.jpg'),
  (8, 1, 'img/articoli/a8_1.jpg'),
  (8, 2, 'img/articoli/a8_2.jpg'),
  (9, 1, 'img/articoli/a9_1.jpg'),
  (9, 2, 'img/articoli/a9_2.jpg'),
  (10, 1, 'img/articoli/a10_1.jpg'),
  (10, 2, 'img/articoli/a10_2.jpg'),
  (11, 1, 'img/articoli/a11_1.jpg'),
  (11, 2, 'img/articoli/a11_2.jpg'),
  (12, 1, 'img/articoli/a12_1.jpg'),
  (12, 2, 'img/articoli/a12_2.jpg'),
  (13, 1, 'img/articoli/a13_1.jpg'),
  (13, 2, 'img/articoli/a13_2.jpg'),
  (14, 1, 'img/articoli/a14_1.jpg'),
  (14, 2, 'img/articoli/a14_2.jpg'),
  (15, 1, 'img/articoli/a15_1.jpg'),
  (15, 2, 'img/articoli/a15_2.jpg'),
  (16, 1, 'img/articoli/a16_1.jpg'),
  (16, 2, 'img/articoli/a16_2.jpg'),
  (17, 1, 'img/articoli/a17_1.jpg'),
  (17, 2, 'img/articoli/a17_2.jpg'),
  (18, 1, 'img/articoli/a18_1.jpg'),
  (18, 2, 'img/articoli/a18_2.jpg'),
  (19, 1, 'img/articoli/a19_1.jpg'),
  (19, 2, 'img/articoli/a19_2.jpg'),
  (20, 1, 'img/articoli/a20_1.jpg'),
  (20, 2, 'img/articoli/a20_2.jpg'),
  (21, 1, 'img/articoli/a21_1.jpg'),
  (21, 2, 'img/articoli/a21_2.jpg'),
  (22, 1, 'img/articoli/a22_1.jpg'),
  (22, 2, 'img/articoli/a22_2.jpg'),
  (23, 1, 'img/articoli/a23_1.jpg'),
  (23, 2, 'img/articoli/a23_2.jpg'),
  (24, 1, 'img/articoli/a24_1.jpg'),
  (24, 2, 'img/articoli/a24_2.jpg'),
  (25, 1, 'img/articoli/a25_1.jpg'),
  (25, 2, 'img/articoli/a25_2.jpg'),
  (26, 1, 'img/articoli/a26_1.jpg'),
  (26, 2, 'img/articoli/a26_2.jpg'),
  (27, 1, 'img/articoli/a27_1.jpg'),
  (27, 2, 'img/articoli/a27_2.jpg'),
  (28, 1, 'img/articoli/a28_1.jpg'),
  (28, 2, 'img/articoli/a28_2.jpg'),
  (29, 1, 'img/articoli/a29_1.jpg'),
  (29, 2, 'img/articoli/a29_2.jpg'),
  (30, 1, 'img/articoli/a30_1.jpg'),
  (30, 2, 'img/articoli/a30_2.jpg');

INSERT INTO ARTICOLO_COLORE (IdArticolo, IdColore) VALUES
  (1, 3),
  (2, 2),
  (2, 10),
  (3, 3),
  (4, 5),
  (4, 7),
  (5, 3),
  (6, 5),
  (7, 4),
  (8, 1),
  (9, 6),
  (10, 1),
  (11, 8),
  (12, 6),
  (13, 4),
  (14, 9),
  (15, 2),
  (16, 5),
  (17, 5),
  (18, 10),
  (18, 8),
  (19, 1),
  (20, 1),
  (21, 1),
  (22, 7),
  (23, 4),
  (24, 1),
  (25, 6),
  (26, 2),
  (27, 3),
  (28, 5),
  (29, 1),
  (30, 10);

INSERT INTO PREFERITO (IdAcquirente, IdArticolo, DataAggiunta) VALUES
  (2, 2, '2026-11-22'),
  (2, 6, '2026-11-23'),
  (3, 1, '2026-11-23'),
  (1, 12, '2026-11-21'),
  (1, 20, '2026-11-29'),
  (3, 19, '2026-11-30'),
  (2, 21, '2026-11-30'),
  (3, 21, '2026-11-30'),
  (1, 29, '2026-11-30'),
  (3, 3, '2026-11-24'),
  (2, 3, '2026-11-24'),
  (3, 25, '2026-11-29');

INSERT INTO OFFERTA (IdOfferta, Importo, DataOra, Stato, IdAcquirente, IdArticolo) VALUES
  (1, 20, '2026-11-23 18:20:00', 'in attesa', 2, 1),
  (2, 28, '2026-11-20 10:05:00', 'rifiutata', 3, 4),
  (3, 8, '2026-11-25 10:00:00', 'accettata', 1, 9);

INSERT INTO ORDINE (IdOrdine, DataOra, PrezzoVendita, CostoProtezione, Totale, Stato, IdAcquirente, IdArticolo) VALUES
  (1, '2026-11-02 18:32:00', 14, 1.4, 18.39, 'completato', 2, 17),
  (2, '2026-11-05 09:10:00', 22, 1.8, 26.79, 'completato', 3, 18),
  (3, '2026-11-25 12:30:00', 8, 1.1, 13.59, 'spedito', 1, 9);

INSERT INTO PAGAMENTO (IdPagamento, Metodo, DataOra, IdOrdine) VALUES
  (1, 'carta', '2026-11-02 18:32:00', 1),
  (2, 'paypal', '2026-11-05 09:10:00', 2),
  (3, 'carta', '2026-11-25 12:30:00', 3);

INSERT INTO SPEDIZIONE (IdSpedizione, Modalita, Costo, Corriere, CodiceTracking, IdOrdine) VALUES
  (1, 'punto di ritiro', 2.99, 'InPost', 'IP4829301IT', 1),
  (2, 'punto di ritiro', 2.99, 'InPost', 'IP4830552IT', 2),
  (3, 'domicilio', 4.49, 'BRT', 'BRT0581734IT', 3);

INSERT INTO RECENSIONE (IdRecensione, Voto, Testo, Data, IdOrdine) VALUES
  (1, 5, 'Spedizione velocissima, guanti identici alle foto!', '2026-11-06', 1),
  (2, 4, 'Tutto ok, pacco un po'' rovinato ma articolo perfetto.', '2026-11-09', 2);

INSERT INTO CONVERSAZIONE (IdConversazione, DataCreazione) VALUES
  (1, '2026-11-23 18:10:00'),
  (2, '2026-11-25 10:00:00');

INSERT INTO PARTECIPA (IdConversazione, IdUtente) VALUES
  (1, 1),
  (1, 2),
  (2, 1),
  (2, 4);

INSERT INTO MESSAGGIO (IdMessaggio, Testo, DataOra, Letto, IdConversazione, IdMittente) VALUES
  (1, 'Ciao! La giacca di jeans è ancora disponibile?', '2026-11-23 18:10:00', TRUE, 1, 2),
  (2, 'Ciao, sì! È in ottime condizioni 😊', '2026-11-23 18:14:00', TRUE, 1, 1),
  (3, 'Ti ho fatto un''offerta di 20,00 €, va bene?', '2026-11-23 18:20:00', FALSE, 1, 2),
  (4, 'Ho fatto un''offerta di 8,00 € per "T-shirt basic in cotone".', '2026-11-25 10:00:00', TRUE, 2, 1),
  (5, 'Ho accettato la tua offerta di 8,00 €! L''articolo è riservato per te: puoi completare l''acquisto.', '2026-11-25 11:05:00', TRUE, 2, 4);

-- =====================================================================
-- REGOLE CHE COINVOLGONO PIÙ TABELLE (trigger)
-- Un CHECK può guardare solo la riga che sta inserendo: per confrontare
-- dati di tabelle diverse servono i trigger. SIGNAL blocca l'operazione.
-- =====================================================================
DELIMITER $$

-- Offerta: non sul proprio articolo, solo su articoli disponibili, importo minore del prezzo
CREATE TRIGGER OFFERTA_controlli BEFORE INSERT ON OFFERTA FOR EACH ROW
BEGIN
  DECLARE vVenditore INT; DECLARE vPrezzo DECIMAL(7,2); DECLARE vStato VARCHAR(12);
  SELECT IdVenditore, Prezzo, Stato INTO vVenditore, vPrezzo, vStato FROM ARTICOLO WHERE IdArticolo = NEW.IdArticolo;
  IF vVenditore = NEW.IdAcquirente THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Non puoi fare offerte sui tuoi articoli'; END IF;
  IF vStato <> 'disponibile' THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Articolo non disponibile'; END IF;
  IF NEW.Importo >= vPrezzo THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'L''offerta deve essere minore del prezzo'; END IF;
  IF NEW.Stato <> 'in attesa' THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Una nuova offerta parte sempre in attesa'; END IF;
END$$

-- Risposta a un'offerta: solo da "in attesa"; se accettata l'articolo diventa riservato
CREATE TRIGGER OFFERTA_risposta BEFORE UPDATE ON OFFERTA FOR EACH ROW
BEGIN
  IF NEW.Stato <> OLD.Stato AND OLD.Stato <> 'in attesa' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Si può rispondere solo a un''offerta in attesa'; END IF;
  IF NEW.Stato = 'accettata' AND OLD.Stato = 'in attesa' AND
     (SELECT Stato FROM ARTICOLO WHERE IdArticolo = NEW.IdArticolo) <> 'disponibile' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'L''articolo ha già un''offerta accettata o è venduto'; END IF;
END$$
CREATE TRIGGER OFFERTA_accettata AFTER UPDATE ON OFFERTA FOR EACH ROW
BEGIN
  IF NEW.Stato = 'accettata' AND OLD.Stato = 'in attesa' THEN
    UPDATE ARTICOLO SET Stato = 'riservato' WHERE IdArticolo = NEW.IdArticolo;
  END IF;
END$$

-- Ordine: niente acquisti dei propri articoli; articolo disponibile, oppure riservato per chi ha
-- l'offerta accettata; PrezzoVendita = offerta accettata (se c'è) oppure prezzo di listino;
-- CostoProtezione = 0,70 + 5%; un nuovo ordine parte dallo stato "pagato"
CREATE TRIGGER ORDINE_controlli BEFORE INSERT ON ORDINE FOR EACH ROW
BEGIN
  DECLARE vVenditore INT; DECLARE vPrezzo DECIMAL(7,2); DECLARE vStato VARCHAR(12); DECLARE vOfferta DECIMAL(7,2);
  SELECT IdVenditore, Prezzo, Stato INTO vVenditore, vPrezzo, vStato FROM ARTICOLO WHERE IdArticolo = NEW.IdArticolo;
  SET vOfferta = (SELECT Importo FROM OFFERTA WHERE IdArticolo = NEW.IdArticolo AND IdAcquirente = NEW.IdAcquirente AND Stato = 'accettata' LIMIT 1);
  IF vVenditore = NEW.IdAcquirente THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Non puoi comprare i tuoi articoli'; END IF;
  IF vStato = 'venduto' OR (vStato = 'riservato' AND vOfferta IS NULL) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Articolo non acquistabile'; END IF;
  IF NEW.PrezzoVendita <> COALESCE(vOfferta, vPrezzo) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'PrezzoVendita deve essere l''offerta accettata o il prezzo di listino'; END IF;
  IF NEW.CostoProtezione <> ROUND(0.70 + NEW.PrezzoVendita * 0.05, 2) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'CostoProtezione errato (0,70 + 5%)'; END IF;
  IF NEW.Stato <> 'pagato' THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Un nuovo ordine parte dallo stato pagato'; END IF;
END$$
CREATE TRIGGER ORDINE_venduto AFTER INSERT ON ORDINE FOR EACH ROW
BEGIN
  UPDATE ARTICOLO SET Stato = 'venduto' WHERE IdArticolo = NEW.IdArticolo;
END$$
-- Stati dell'ordine: solo in avanti, un passo alla volta (pagato → spedito → consegnato → completato)
CREATE TRIGGER ORDINE_stati BEFORE UPDATE ON ORDINE FOR EACH ROW
BEGIN
  IF NEW.Stato <> OLD.Stato AND NOT (
       (OLD.Stato = 'pagato' AND NEW.Stato = 'spedito') OR
       (OLD.Stato = 'spedito' AND NEW.Stato = 'consegnato') OR
       (OLD.Stato = 'consegnato' AND NEW.Stato = 'completato')) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Passaggio di stato dell''ordine non valido'; END IF;
  IF NEW.Stato = 'completato' AND OLD.Stato <> 'completato' AND NOT EXISTS (SELECT * FROM RECENSIONE WHERE IdOrdine = NEW.IdOrdine) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Un ordine diventa completato con la recensione'; END IF;
END$$

-- Spedizione: il Totale dell'ordine deve essere prezzo + protezione + costo della spedizione
CREATE TRIGGER SPEDIZIONE_totale BEFORE INSERT ON SPEDIZIONE FOR EACH ROW
BEGIN
  IF (SELECT Totale FROM ORDINE WHERE IdOrdine = NEW.IdOrdine) <>
     (SELECT PrezzoVendita + CostoProtezione FROM ORDINE WHERE IdOrdine = NEW.IdOrdine) + NEW.Costo THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Totale ordine diverso da prezzo + protezione + spedizione'; END IF;
END$$

-- Recensione: solo dopo la consegna; poi l'ordine diventa "completato"
CREATE TRIGGER RECENSIONE_dopo_consegna BEFORE INSERT ON RECENSIONE FOR EACH ROW
BEGIN
  IF (SELECT Stato FROM ORDINE WHERE IdOrdine = NEW.IdOrdine) <> 'consegnato' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Si può recensire solo un ordine consegnato'; END IF;
END$$
CREATE TRIGGER RECENSIONE_completa AFTER INSERT ON RECENSIONE FOR EACH ROW
BEGIN
  UPDATE ORDINE SET Stato = 'completato' WHERE IdOrdine = NEW.IdOrdine;
END$$

-- Conversazione: al massimo 2 partecipanti (il minimo di 2 lo garantisce l'app, che li inserisce insieme)
CREATE TRIGGER PARTECIPA_max2 BEFORE INSERT ON PARTECIPA FOR EACH ROW
BEGIN
  IF (SELECT COUNT(*) FROM PARTECIPA WHERE IdConversazione = NEW.IdConversazione) >= 2 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Una conversazione ha esattamente due partecipanti'; END IF;
END$$

DELIMITER ;

-- =====================================================================
-- ATTRIBUTI DERIVATI: NumeroVendite e ValutazioneMedia del venditore
-- Non sono colonne (non possono diventare sbagliati): li calcola questa vista.
-- =====================================================================
CREATE VIEW STATISTICHE_VENDITORE AS
SELECT V.IdUtente, U.Username,
       COUNT(O.IdOrdine)     AS NumeroVendite,
       ROUND(AVG(R.Voto), 1) AS ValutazioneMedia
FROM VENDITORE V
JOIN UTENTE U          ON U.IdUtente = V.IdUtente
LEFT JOIN ARTICOLO A   ON A.IdVenditore = V.IdUtente
LEFT JOIN ORDINE O     ON O.IdArticolo = A.IdArticolo
LEFT JOIN RECENSIONE R ON R.IdOrdine = O.IdOrdine
GROUP BY V.IdUtente, U.Username;

-- =====================================================================
-- INTERROGAZIONI DI ESEMPIO (quelle che usa l'app)
-- =====================================================================

-- 1) Catalogo: articoli disponibili del reparto "Uomo" sotto i 20 €, dal più economico.
--    Le categorie hanno 3 livelli (reparto › gruppo › sottocategoria): si risale due volte con IdPadre.
SELECT A.IdArticolo, A.Titolo, A.Prezzo, C.Nome AS Sottocategoria, G.Nome AS Gruppo, T.Etichetta AS Taglia
FROM ARTICOLO A
JOIN CATEGORIA C ON C.IdCategoria = A.IdCategoria
JOIN CATEGORIA G ON G.IdCategoria = C.IdPadre
LEFT JOIN TAGLIA T ON T.IdTaglia = A.IdTaglia
WHERE A.Stato = 'disponibile' AND G.IdPadre = 2 AND A.Prezzo <= 20
ORDER BY A.Prezzo;

-- 2) Scheda articolo: foto in ordine (entità debole FOTO_ARTICOLO)
SELECT NumFoto, Url FROM FOTO_ARTICOLO WHERE IdArticolo = 1 ORDER BY NumFoto;

-- 3) Numero di vendite e valutazione media di ogni venditore (attributi derivati, dalla vista)
SELECT Username, NumeroVendite, ValutazioneMedia FROM STATISTICHE_VENDITORE ORDER BY NumeroVendite DESC;

-- 4) Offerte in attesa ricevute dalla venditrice giulia.m (IdUtente = 1)
SELECT O.IdOfferta, A.Titolo, A.Prezzo, O.Importo, U.Username AS Acquirente
FROM OFFERTA O
JOIN ARTICOLO A ON A.IdArticolo = O.IdArticolo
JOIN UTENTE U   ON U.IdUtente = O.IdAcquirente
WHERE A.IdVenditore = 1 AND O.Stato = 'in attesa';

-- 5) Preferiti di marco_99 (N:M ACQUIRENTE–ARTICOLO)
SELECT A.Titolo, A.Prezzo, P.DataAggiunta
FROM PREFERITO P JOIN ARTICOLO A ON A.IdArticolo = P.IdArticolo
WHERE P.IdAcquirente = 2 ORDER BY P.DataAggiunta DESC;

-- 6) Articoli con più "cuori"
SELECT A.Titolo, COUNT(P.IdAcquirente) AS NumPreferiti
FROM ARTICOLO A LEFT JOIN PREFERITO P ON P.IdArticolo = A.IdArticolo
GROUP BY A.IdArticolo, A.Titolo ORDER BY NumPreferiti DESC LIMIT 5;

-- 7) Dettaglio di un ordine: prezzo di listino, prezzo pagato (offerta accettata), importi e spedizione
SELECT O.IdOrdine, O.Stato, A.Titolo, A.Prezzo AS PrezzoListino, O.PrezzoVendita, O.CostoProtezione,
       S.Costo AS CostoSpedizione, O.Totale AS ImportoPagato, PG.Metodo, S.Modalita, S.CodiceTracking, R.Voto
FROM ORDINE O
JOIN ARTICOLO A    ON A.IdArticolo = O.IdArticolo
JOIN PAGAMENTO PG  ON PG.IdOrdine = O.IdOrdine
JOIN SPEDIZIONE S  ON S.IdOrdine = O.IdOrdine
LEFT JOIN RECENSIONE R ON R.IdOrdine = O.IdOrdine
ORDER BY O.IdOrdine;

-- 8) Follower di ogni utente (relazione ricorsiva SEGUE)
SELECT U.Username, COUNT(S.IdFollower) AS Follower
FROM UTENTE U LEFT JOIN SEGUE S ON S.IdSeguito = U.IdUtente
GROUP BY U.IdUtente, U.Username ORDER BY Follower DESC;

-- 9) Messaggi di una conversazione, con mittente
SELECT M.DataOra, U.Username AS Mittente, M.Testo, M.Letto
FROM MESSAGGIO M JOIN UTENTE U ON U.IdUtente = M.IdMittente
WHERE M.IdConversazione = 1 ORDER BY M.DataOra;

-- 10) Generalizzazione sovrapposta: utenti che sono SIA venditori SIA acquirenti
SELECT U.Username FROM UTENTE U
JOIN VENDITORE V  ON V.IdUtente = U.IdUtente
JOIN ACQUIRENTE Q ON Q.IdUtente = U.IdUtente;

-- =====================================================================
-- CONTROLLI DI COERENZA: ogni query deve restituire 0 righe
-- =====================================================================
-- a) Totale ≠ PrezzoVendita + CostoProtezione + costo spedizione
SELECT O.IdOrdine FROM ORDINE O JOIN SPEDIZIONE S ON S.IdOrdine = O.IdOrdine
WHERE O.Totale <> O.PrezzoVendita + O.CostoProtezione + S.Costo;
-- b) ordini senza pagamento o senza spedizione (devono averli entrambi: cardinalità (1,1))
SELECT O.IdOrdine FROM ORDINE O
WHERE NOT EXISTS (SELECT * FROM PAGAMENTO P WHERE P.IdOrdine = O.IdOrdine)
   OR NOT EXISTS (SELECT * FROM SPEDIZIONE S WHERE S.IdOrdine = O.IdOrdine);
-- c) articoli comprati dal loro stesso venditore
SELECT O.IdOrdine FROM ORDINE O JOIN ARTICOLO A ON A.IdArticolo = O.IdArticolo WHERE A.IdVenditore = O.IdAcquirente;
-- d) stato dell'articolo incoerente con l'ordine ("venduto" se e solo se ha un ordine)
SELECT A.IdArticolo FROM ARTICOLO A LEFT JOIN ORDINE O ON O.IdArticolo = A.IdArticolo
WHERE (A.Stato = 'venduto') <> (O.IdOrdine IS NOT NULL);
-- e) PrezzoVendita diverso da offerta accettata / prezzo di listino
SELECT O.IdOrdine FROM ORDINE O JOIN ARTICOLO A ON A.IdArticolo = O.IdArticolo
LEFT JOIN OFFERTA F ON F.IdArticolo = O.IdArticolo AND F.IdAcquirente = O.IdAcquirente AND F.Stato = 'accettata'
WHERE O.PrezzoVendita <> COALESCE(F.Importo, A.Prezzo);
-- f) recensioni di ordini non ancora consegnati
SELECT R.IdRecensione FROM RECENSIONE R JOIN ORDINE O ON O.IdOrdine = R.IdOrdine WHERE O.Stato NOT IN ('consegnato','completato');
-- g) conversazioni che non hanno esattamente 2 partecipanti
SELECT C.IdConversazione FROM CONVERSAZIONE C LEFT JOIN PARTECIPA P ON P.IdConversazione = C.IdConversazione
GROUP BY C.IdConversazione HAVING COUNT(P.IdUtente) <> 2;
-- h) offerte con importo non minore del prezzo, o fatte sul proprio articolo
SELECT F.IdOfferta FROM OFFERTA F JOIN ARTICOLO A ON A.IdArticolo = F.IdArticolo
WHERE F.Importo >= A.Prezzo OR F.IdAcquirente = A.IdVenditore;
-- i) più di un'offerta accettata sullo stesso articolo
SELECT IdArticolo FROM OFFERTA WHERE Stato = 'accettata' GROUP BY IdArticolo HAVING COUNT(*) > 1;
-- j) articoli senza foto o senza colore (cardinalità minima 1)
SELECT A.IdArticolo FROM ARTICOLO A
WHERE NOT EXISTS (SELECT * FROM FOTO_ARTICOLO F WHERE F.IdArticolo = A.IdArticolo)
   OR NOT EXISTS (SELECT * FROM ARTICOLO_COLORE C WHERE C.IdArticolo = A.IdArticolo);
-- k) generalizzazione totale: utenti che non sono né venditori né acquirenti
SELECT U.IdUtente FROM UTENTE U
WHERE U.IdUtente NOT IN (SELECT IdUtente FROM VENDITORE) AND U.IdUtente NOT IN (SELECT IdUtente FROM ACQUIRENTE);
