/* ReWear – livello dati.
   Ogni tabella dello schema logico (derivato dal diagramma E/R) è un array di oggetti.
   Al primo avvio le tabelle vengono lette dai file data/*.json, poi sono salvate nel
   localStorage del browser: così le modifiche restano anche dopo il ricaricamento. */

const DB_KEY = 'rewear_db_v2';
const UTENTE_KEY = 'rewear_utente';
const TABELLE = ['utenti', 'venditori', 'acquirenti', 'categorie', 'taglie', 'marche', 'colori', 'articoli',
  'foto_articolo', 'articolo_colore', 'preferiti', 'segue', 'offerte', 'ordini', 'pagamenti', 'spedizioni',
  'recensioni', 'conversazioni', 'partecipa', 'messaggi'];
const UTENTI_PROVA = [1, 2]; // giulia.m (venditrice) e marco_99 (acquirente)
const COSTO_SPEDIZIONE = { 'punto di ritiro': 2.99, 'domicilio': 4.49 };

let db = null;

/* il salvataggio nel browser può mancare (finestra anonima, anteprime): l'app funziona comunque */
const memoria = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); return true; } catch { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch { } },
};

async function caricaDB() {
  const salvato = memoria.get(DB_KEY);
  if (salvato) { db = JSON.parse(salvato); return db; }
  /* data/dati.js contiene le stesse tabelle dei file JSON: così l'app parte anche
     aprendo index.html con un doppio clic (senza server il browser blocca fetch) */
  if (window.DATI_INIZIALI) { db = JSON.parse(JSON.stringify(window.DATI_INIZIALI)); salva(); return db; }
  db = {};
  await Promise.all(TABELLE.map(async t => {
    const r = await fetch('data/' + t + '.json');
    if (!r.ok) throw new Error('Impossibile leggere data/' + t + '.json');
    db[t] = await r.json();
  }));
  salva();
  return db;
}
function salva() {
  if (!memoria.set(DB_KEY, JSON.stringify(db)) && typeof toast === 'function')
    toast('Non riesco a salvare: spazio del browser pieno o salvataggio disattivato.');
}
function azzeraDemo() { memoria.del(DB_KEY); memoria.del(UTENTE_KEY); }

/* utente collegato (demo: nessuna password; null = non collegato) */
function idUtenteCorrente() { return Number(memoria.get(UTENTE_KEY)) || null; }
function cambiaUtente(id) { memoria.set(UTENTE_KEY, String(id)); }
function esci() { memoria.del(UTENTE_KEY); }

/* utilità */
const nuovoId = (t, campo) => Math.max(0, ...db[t].map(r => r[campo])) + 1;
const pad = n => String(n).padStart(2, '0');
function adesso() { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`; }
const oggi = () => adesso().slice(0, 10);
const arrot = v => Math.round(v * 100) / 100;
/* Protezione acquisti: 0,70 € + 5% del prezzo (salvata in ORDINE.CostoProtezione) */
const protezione = prezzo => arrot(0.70 + prezzo * 0.05);

/* ---------- letture (le "query" dell'app) ---------- */
const Q = {
  utente: id => db.utenti.find(u => u.idUtente == id),
  venditore: id => db.venditori.find(v => v.idUtente == id),
  acquirente: id => db.acquirenti.find(a => a.idUtente == id),
  articolo: id => db.articoli.find(a => a.idArticolo == id),
  categoria: id => db.categorie.find(c => c.idCategoria == id),
  taglia: id => db.taglie.find(t => t.idTaglia == id),
  marca: id => db.marche.find(m => m.idMarca == id),
  colore: id => db.colori.find(c => c.idColore == id),
  ordine: id => db.ordini.find(o => o.idOrdine == id),
  foto: idA => db.foto_articolo.filter(f => f.idArticolo == idA).sort((a, b) => a.numFoto - b.numFoto),
  copertina: idA => (Q.foto(idA)[0] || {}).url || 'img/vuota.svg',
  coloriDi: idA => db.articolo_colore.filter(r => r.idArticolo == idA).map(r => Q.colore(r.idColore)),
  figlie: idC => db.categorie.filter(c => c.idPadre == idC),
  radici: () => db.categorie.filter(c => c.idPadre == null),
  discendenti: idC => [Number(idC), ...Q.figlie(idC).flatMap(f => Q.discendenti(f.idCategoria))],
  percorso: idC => { const c = Q.categoria(idC); return c ? [...(c.idPadre ? Q.percorso(c.idPadre) : []), c] : []; },
  disponibili: () => db.articoli.filter(a => a.stato === 'disponibile'),
  articoliDi: idV => db.articoli.filter(a => a.idVenditore == idV),
  isPreferito: (idU, idA) => db.preferiti.some(p => p.idAcquirente == idU && p.idArticolo == idA),
  numPreferiti: idA => db.preferiti.filter(p => p.idArticolo == idA).length,
  preferitiDi: idU => db.preferiti.filter(p => p.idAcquirente == idU),
  segue: (f, s) => db.segue.some(r => r.idFollower == f && r.idSeguito == s),
  follower: id => db.segue.filter(r => r.idSeguito == id).length,
  seguiti: id => db.segue.filter(r => r.idFollower == id).length,
  articoliOrdine: idO => db.articoli.filter(a => a.idOrdine == idO),
  pagamentoDi: idO => db.pagamenti.find(p => p.idOrdine == idO),
  spedizioneDi: idO => db.spedizioni.find(s => s.idOrdine == idO),
  recensioneDi: idO => db.recensioni.find(r => r.idOrdine == idO),
  venditoreOrdine: idO => (Q.articoliOrdine(idO)[0] || {}).idVenditore,
  /* RECENSIONE è legata all'ORDINE: il venditore si ricava dagli articoli inclusi nell'ordine */
  recensioniVenditore: idV => db.recensioni.filter(r => Q.venditoreOrdine(r.idOrdine) == idV),
  /* attributo DERIVATO: non è salvato, si calcola dalle recensioni */
  valutazioneMedia: idV => { const r = Q.recensioniVenditore(idV); return r.length ? r.reduce((s, x) => s + x.voto, 0) / r.length : null; },
  acquistiDi: idU => db.ordini.filter(o => o.idAcquirente == idU),
  venditeDi: idV => db.ordini.filter(o => Q.venditoreOrdine(o.idOrdine) == idV),
  offerteArticolo: idA => db.offerte.filter(o => o.idArticolo == idA),
  offertaAccettata: (idU, idA) => db.offerte.find(o => o.idAcquirente == idU && o.idArticolo == idA && o.stato === 'accettata'),
  conversazioniDi: idU => db.partecipa.filter(p => p.idUtente == idU).map(p => p.idConversazione),
  altroPartecipante: (idC, idU) => (db.partecipa.find(p => p.idConversazione == idC && p.idUtente != idU) || {}).idUtente,
  conversazioneTra: (u1, u2) => Q.conversazioniDi(u1).find(c => Q.altroPartecipante(c, u1) == u2),
  messaggiDi: idC => db.messaggi.filter(m => m.idConversazione == idC).sort((a, b) => a.dataOra.localeCompare(b.dataOra)),
  nonLetti: idU => db.messaggi.filter(m => !m.letto && m.idMittente != idU && Q.conversazioniDi(idU).includes(m.idConversazione)).length,
  /* offerte "dentro" una chat: quelle tra i due partecipanti su articoli dell'uno o dell'altro */
  offerteTra: (u1, u2) => db.offerte.filter(o => {
    const v = (Q.articolo(o.idArticolo) || {}).idVenditore;
    return (o.idAcquirente == u1 && v == u2) || (o.idAcquirente == u2 && v == u1);
  }),
};

/* ---------- scritture ---------- */
const OP = {
  /* iscrizione: una riga in UTENTE e, con l'indirizzo, una in ACQUIRENTE (generalizzazione) */
  registraUtente({ username, email, citta, indirizzo }) {
    const id = nuovoId('utenti', 'idUtente');
    db.utenti.push({ idUtente: id, username, email, citta: citta || null, dataIscrizione: oggi() });
    db.acquirenti.push({ idUtente: id, indirizzoSpedizione: indirizzo });
    salva(); return id;
  },
  /* modifica del profilo: e-mail e città in UTENTE, indirizzo in ACQUIRENTE, bio in VENDITORE */
  aggiornaProfilo(idU, { email, citta, indirizzo, bio }) {
    const u = Q.utente(idU); u.email = email; u.citta = citta || null;
    if (indirizzo) { OP.rendiAcquirente(idU); Q.acquirente(idU).indirizzoSpedizione = indirizzo; }
    const v = Q.venditore(idU); if (v) v.bio = bio || null;
    salva();
  },
  /* modifica di un annuncio: aggiorna ARTICOLO e sostituisce le sue righe di FOTO_ARTICOLO e ARTICOLO_COLORE */
  modificaArticolo(idA, dati, fotoUrls, idColori) {
    const a = Q.articolo(idA);
    Object.assign(a, { titolo: dati.titolo, descrizione: dati.descrizione || null, prezzo: arrot(dati.prezzo), condizioni: dati.condizioni,
      idCategoria: Number(dati.idCategoria), idTaglia: dati.idTaglia ? Number(dati.idTaglia) : null, idMarca: dati.idMarca ? Number(dati.idMarca) : null });
    db.foto_articolo = db.foto_articolo.filter(f => f.idArticolo != idA);
    fotoUrls.forEach((url, i) => db.foto_articolo.push({ idArticolo: Number(idA), numFoto: i + 1, url }));
    db.articolo_colore = db.articolo_colore.filter(r => r.idArticolo != idA);
    idColori.forEach(c => db.articolo_colore.push({ idArticolo: Number(idA), idColore: Number(c) }));
    salva();
  },
  rendiAcquirente(idU) { if (!Q.acquirente(idU)) db.acquirenti.push({ idUtente: idU, indirizzoSpedizione: '' }); },
  rendiVenditore(idU) { if (!Q.venditore(idU)) db.venditori.push({ idUtente: idU, bio: null, numeroVendite: 0 }); },

  togglePreferito(idU, idA) {
    OP.rendiAcquirente(idU);
    const i = db.preferiti.findIndex(p => p.idAcquirente == idU && p.idArticolo == idA);
    if (i >= 0) db.preferiti.splice(i, 1); else db.preferiti.push({ idAcquirente: idU, idArticolo: Number(idA), dataAggiunta: oggi() });
    salva(); return i < 0;
  },
  toggleSegui(f, s) {
    const i = db.segue.findIndex(r => r.idFollower == f && r.idSeguito == s);
    if (i >= 0) db.segue.splice(i, 1); else db.segue.push({ idFollower: f, idSeguito: Number(s), dataInizio: oggi() });
    salva(); return i < 0;
  },
  apriConversazione(u1, u2) {
    let c = Q.conversazioneTra(u1, u2);
    if (!c) {
      c = nuovoId('conversazioni', 'idConversazione');
      db.conversazioni.push({ idConversazione: c, dataCreazione: adesso() });
      db.partecipa.push({ idUtente: u1, idConversazione: c }, { idUtente: Number(u2), idConversazione: c });
    }
    return c;
  },
  inviaMessaggio(idC, idMittente, testo) {
    db.messaggi.push({ idMessaggio: nuovoId('messaggi', 'idMessaggio'), testo, dataOra: adesso(), letto: false, idConversazione: Number(idC), idMittente });
    salva();
  },
  segnaLetti(idC, idU) { db.messaggi.forEach(m => { if (m.idConversazione == idC && m.idMittente != idU) m.letto = true; }); salva(); },

  pubblicaArticolo(idU, dati, fotoUrls, idColori) {
    OP.rendiVenditore(idU);
    const id = nuovoId('articoli', 'idArticolo');
    db.articoli.push({ idArticolo: id, titolo: dati.titolo, descrizione: dati.descrizione || null, prezzo: arrot(dati.prezzo),
      condizioni: dati.condizioni, stato: 'disponibile', dataPubblicazione: oggi(), idVenditore: idU,
      idCategoria: Number(dati.idCategoria), idTaglia: dati.idTaglia ? Number(dati.idTaglia) : null,
      idMarca: dati.idMarca ? Number(dati.idMarca) : null, idOrdine: null });
    fotoUrls.forEach((url, i) => db.foto_articolo.push({ idArticolo: id, numFoto: i + 1, url }));
    idColori.forEach(c => db.articolo_colore.push({ idArticolo: id, idColore: Number(c) }));
    salva(); return id;
  },
  faiOfferta(idU, idA, importo) {
    OP.rendiAcquirente(idU);
    const a = Q.articolo(idA);
    db.offerte.push({ idOfferta: nuovoId('offerte', 'idOfferta'), importo: arrot(importo), dataOra: adesso(), stato: 'in attesa', idAcquirente: idU, idArticolo: Number(idA) });
    const c = OP.apriConversazione(idU, a.idVenditore);
    OP.inviaMessaggio(c, idU, `Ho fatto un'offerta di ${euro(importo)} per "${a.titolo}".`);
    return c;
  },
  rispondiOfferta(idOfferta, accetta) {
    const o = db.offerte.find(x => x.idOfferta == idOfferta);
    o.stato = accetta ? 'accettata' : 'rifiutata';
    const a = Q.articolo(o.idArticolo);
    if (accetta) a.stato = 'riservato';
    const c = OP.apriConversazione(a.idVenditore, o.idAcquirente);
    OP.inviaMessaggio(c, a.idVenditore, accetta
      ? `Ho accettato la tua offerta di ${euro(o.importo)}! L'articolo è riservato per te: puoi completare l'acquisto.`
      : `Mi dispiace, non posso accettare ${euro(o.importo)}.`);
  },
  creaOrdine(idU, idA, modalita, metodo, indirizzo) {
    OP.rendiAcquirente(idU);
    const a = Q.articolo(idA);
    const off = Q.offertaAccettata(idU, idA);
    const prezzo = off ? off.importo : a.prezzo;
    const prot = protezione(prezzo), sped = COSTO_SPEDIZIONE[modalita];
    const totale = arrot(prezzo + prot + sped);
    const idO = nuovoId('ordini', 'idOrdine'), quando = adesso();
    db.ordini.push({ idOrdine: idO, dataOra: quando, totale, costoProtezione: prot, stato: 'pagato', idAcquirente: idU });
    db.pagamenti.push({ idPagamento: nuovoId('pagamenti', 'idPagamento'), metodo, importo: totale, dataOra: quando, idOrdine: idO });
    db.spedizioni.push({ idSpedizione: nuovoId('spedizioni', 'idSpedizione'), modalita, costo: sped,
      corriere: modalita === 'domicilio' ? 'BRT' : 'InPost', codiceTracking: 'RG' + String(Date.now()).slice(-9) + 'IT', idOrdine: idO });
    a.stato = 'venduto'; a.idOrdine = idO;
    if (indirizzo) Q.acquirente(idU).indirizzoSpedizione = indirizzo;
    salva(); return idO;
  },
  avanzaOrdine(idO) {
    const o = Q.ordine(idO);
    const seq = ['pagato', 'spedito', 'consegnato'];
    const i = seq.indexOf(o.stato);
    if (i >= 0 && i < seq.length - 1) o.stato = seq[i + 1];
    salva();
  },
  lasciaRecensione(idO, voto, testo) {
    const o = Q.ordine(idO);
    db.recensioni.push({ idRecensione: nuovoId('recensioni', 'idRecensione'), voto: Number(voto), testo: testo || null, data: oggi(), idOrdine: Number(idO) });
    o.stato = 'completato';
    const v = Q.venditore(Q.venditoreOrdine(idO)); if (v) v.numeroVendite += 1;
    salva();
  },
  eliminaArticolo(idA) {
    db.articoli = db.articoli.filter(a => a.idArticolo != idA);
    db.foto_articolo = db.foto_articolo.filter(f => f.idArticolo != idA);
    db.articolo_colore = db.articolo_colore.filter(r => r.idArticolo != idA);
    db.preferiti = db.preferiti.filter(p => p.idArticolo != idA);
    db.offerte = db.offerte.filter(o => o.idArticolo != idA);
    salva();
  },
};
