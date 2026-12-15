-- =====================================================================
-- ReWear – prove dei vincoli (da eseguire DOPO rewear.sql)
-- Ogni istruzione qui sotto deve essere RIFIUTATA dal DBMS: il commento dice perché.
-- In phpMyAdmin eseguile una alla volta; da riga di comando:
--   mysql -u root -p --force rewear < test_vincoli.sql
-- =====================================================================
USE rewear;

-- 1) offerta sul proprio articolo (giulia.m, IdUtente 1, sull'articolo 1 che è suo)
INSERT INTO OFFERTA VALUES (100, 10, NOW(), 'in attesa', 1, 1);
-- 2) offerta uguale o maggiore del prezzo (articolo 2 costa 40 €)
INSERT INTO OFFERTA VALUES (101, 40, NOW(), 'in attesa', 2, 2);
-- 3) offerta su un articolo venduto (articolo 17)
INSERT INTO OFFERTA VALUES (102, 5, NOW(), 'in attesa', 2, 17);
-- 4) comprare un proprio articolo (sara.v, IdUtente 3, articolo 2 che è suo)
INSERT INTO ORDINE VALUES (100, NOW(), 40, 2.70, 45.69, 'pagato', 3, 2);
-- 5) comprare un articolo già venduto (articolo 17 è nell'ordine 1): UNIQUE su IdArticolo / trigger
INSERT INTO ORDINE VALUES (101, NOW(), 14, 1.40, 18.39, 'pagato', 3, 17);
-- 6) PrezzoVendita diverso dal prezzo di listino (articolo 1 costa 25 €, senza offerta accettata)
INSERT INTO ORDINE VALUES (102, NOW(), 20, 1.70, 24.69, 'pagato', 3, 1);
-- 7) Totale incoerente con la spedizione: ordine corretto (25 + 1,95 + 2,99 = 29,94) ma totale 30,00
INSERT INTO ORDINE VALUES (103, NOW(), 25, 1.95, 30.00, 'pagato', 3, 1);
INSERT INTO SPEDIZIONE VALUES (103, 'punto di ritiro', 2.99, 'InPost', 'TEST103', 103);
DELETE FROM ORDINE WHERE IdOrdine = 103;
UPDATE ARTICOLO SET Stato = 'disponibile' WHERE IdArticolo = 1;
-- 8) recensione di un ordine non ancora consegnato (l'ordine 3 è "spedito")
INSERT INTO RECENSIONE VALUES (100, 5, 'test', CURDATE(), 3);
-- 9) salto di stato dell'ordine (spedito → completato senza consegna e senza recensione)
UPDATE ORDINE SET Stato = 'completato' WHERE IdOrdine = 3;
-- 10) terzo partecipante in una conversazione
INSERT INTO PARTECIPA VALUES (1, 3);
-- 11) messaggio da un utente che non partecipa alla conversazione (sara.v nella conversazione 1)
INSERT INTO MESSAGGIO VALUES (100, 'Ciao', NOW(), FALSE, 1, 3);
-- 12) cambiare idea su un'offerta già rifiutata (offerta 2): si risponde una volta sola
UPDATE OFFERTA SET Stato = 'accettata' WHERE IdOfferta = 2;
-- 13) voto fuori scala (CHECK)
UPDATE RECENSIONE SET Voto = 6 WHERE IdRecensione = 1;
-- 14) un utente che segue sé stesso (CHECK)
INSERT INTO SEGUE VALUES (2, 2, CURDATE());
-- 15) foto duplicata: stessa chiave IdArticolo + NumFoto (entità debole)
INSERT INTO FOTO_ARTICOLO VALUES (1, 1, 'img/doppia.jpg');

-- =====================================================================
-- FLUSSO CORRETTO: queste istruzioni devono RIUSCIRE
-- marco_99 (2) compra la giacca (articolo 1, 25 €) di giulia.m (1) con l'offerta da 20 €
-- =====================================================================
UPDATE OFFERTA SET Stato = 'accettata' WHERE IdOfferta = 1;           -- l'articolo diventa "riservato"
SELECT Stato AS StatoArticoloDopoAccettazione FROM ARTICOLO WHERE IdArticolo = 1;
INSERT INTO ORDINE VALUES (10, NOW(), 20.00, 1.70, 24.69, 'pagato', 2, 1);   -- 20 + 1,70 + 2,99
INSERT INTO PAGAMENTO VALUES (10, 'carta', NOW(), 10);
INSERT INTO SPEDIZIONE VALUES (10, 'punto di ritiro', 2.99, 'InPost', 'TEST0010IT', 10);
SELECT Stato AS StatoArticoloDopoOrdine FROM ARTICOLO WHERE IdArticolo = 1;
UPDATE ORDINE SET Stato = 'spedito' WHERE IdOrdine = 10;
UPDATE ORDINE SET Stato = 'consegnato' WHERE IdOrdine = 10;
INSERT INTO RECENSIONE VALUES (10, 5, 'Giacca perfetta!', CURDATE(), 10);  -- l'ordine diventa "completato"
SELECT IdOrdine, PrezzoVendita, CostoProtezione, Totale, Stato FROM ORDINE WHERE IdOrdine = 10;
SELECT * FROM STATISTICHE_VENDITORE WHERE IdUtente = 1;
