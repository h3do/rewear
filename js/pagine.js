/* ReWear – le pagine dell'app. Ogni funzione riceve <main> e lo riempie. */

const GRUCCIA = `<svg viewBox="0 0 70 40" aria-hidden="true"><path d="M35 14 A5 5 0 1 1 39 9" fill="none" stroke="#5a4632" stroke-width="2.5"/><path d="M35 14 L35 18 M6 34 L35 18 L64 34 Z" fill="none" stroke="#5a4632" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
const vuoto = (testo, link = '') => `<div class="vuoto">${testo}${link ? `<br><br>${link}` : ''}</div>`;
const nonTrovato = m => { m.innerHTML = `<div class="wrap">${vuoto('Pagina non trovata o elemento inesistente.', '<a class="btn se" href="index.html">Torna alla home</a>')}</div>`; };

/* =============== 1. HOME =============== */
function pHome(m) {
  const me = idUtenteCorrente();
  const disp = [...Q.disponibili()].sort((a, b) => b.dataPubblicazione.localeCompare(a.dataPubblicazione));
  /* "popolarità" = numero di articoli + numero di cuori (dati di ARTICOLO e PREFERITO) */
  const punti = a => 1 + Q.numPreferiti(a.idArticolo);
  const perCat = {}, perMarca = {};
  db.articoli.forEach(a => { perCat[a.idCategoria] = (perCat[a.idCategoria] || 0) + punti(a); if (a.idMarca) perMarca[a.idMarca] = (perMarca[a.idMarca] || 0) + punti(a); });
  const top = (o, n) => Object.entries(o).sort((x, y) => y[1] - x[1]).slice(0, n).map(([id]) => Number(id));
  const chiuso = memoria.get('rewear_avviso_sped');
  const vendi = me ? 'vendi.html' : linkAccedi('vendi.html');
  const ICONA_REPARTO = { 'Donna': 'borsa', 'Uomo': 'maglia', 'Bambini': 'gioco', 'Casa': 'divano', 'Elettronica': 'cuffie', 'Libri e media': 'libro', 'Sport': 'palla' };
  const recs = db.recensioni || [], mediaVoti = recs.length ? recs.reduce((s, r) => s + Number(r.voto), 0) / recs.length : 0;
  const vetrina = disp[0];
  m.innerHTML = `
  <section class="hero" aria-label="Benvenuto su ReWear"><div class="wrap">
    <div>
      <span class="occhiello"><b>Nuovo</b>${ic('foglia')}La moda che gira, non si butta</span>
      <h1>Dai una <em>seconda vita</em> ai tuoi vestiti.</h1>
      <p class="sotto">Vendi quello che non metti più e trova pezzi unici a prezzi giusti. Pubblicare è gratis, il pagamento è protetto.</p>
      <div class="cta"><a class="btn pr" href="${vendi}">${ic('piu')}Vendi un articolo</a><a class="btn se" href="catalogo.html">Esplora il catalogo</a></div>
      <div class="fiducia"><div><b>${disp.length}</b>articoli disponibili</div><div><b>${db.venditori.length}</b>venditori</div>${mediaVoti ? `<div><b>${mediaVoti.toFixed(1).replace('.', ',')} ★</b>voto medio</div>` : ''}</div>
    </div>
    <div class="visual" aria-hidden="true"><div class="foto"></div>
      ${vetrina ? `<a class="fluttua f1" href="articolo.html?id=${vetrina.idArticolo}" tabindex="-1"><img src="${esc(Q.copertina(vetrina.idArticolo))}" alt=""><span><span class="ok">● Appena pubblicato</span><b>${esc(vetrina.titolo)}</b>${euro(vetrina.prezzo)}</span></a>` : ''}
      <div class="fluttua f2"><span class="tondo">${ic('scudo')}</span><span><b>Pagamento protetto</b>Soldi al venditore dopo la consegna</span></div>
    </div></div></section>
  <div class="wrap">
    ${chiuso ? '' : `<div class="avviso-barra" id="av-sped"><span>${ic('pacco')}Spedizione da ${euro(COSTO_SPEDIZIONE['punto di ritiro'])} con punto di ritiro o a domicilio: la scegli al pagamento.</span><button aria-label="Chiudi l'avviso">${ic('chiudi')}</button></div>`}
    <section class="sez"><div class="tt"><div><h2>Esplora per reparto</h2></div></div>
      <nav class="reparti" aria-label="Reparti">${Q.radici().map(c => `<a href="catalogo.html?cat=${c.idCategoria}"><span>${ic(ICONA_REPARTO[c.nome] || 'tutti')}</span>${esc(c.nome)}</a>`).join('')}</nav></section>
    <section class="sez"><div class="tt"><div><h2>Appena arrivati</h2><p>Gli ultimi articoli pubblicati dalla community.</p></div><a href="catalogo.html">Vedi tutti ${ic('freccia')}</a></div>
      <div class="griglia">${disp.slice(0, 10).map(scheda).join('')}</div></section>
    <section class="sez" aria-labelledby="t-passi"><div class="tt"><div><h2 id="t-passi">Come funziona</h2><p>Vendere e comprare usato, in tre passi.</p></div><a href="aiuto.html#come-funziona">Scopri di più ${ic('freccia')}</a></div>
      <div class="passi">
        <div><span>${ic('foto')}</span><h3>Fotografa e pubblica</h3><p>Bastano un paio di foto, la taglia e il prezzo. Pubblicare è gratis.</p></div>
        <div><span>${ic('chat')}</span><h3>Ricevi offerte</h3><p>Chatta con chi è interessato e accetta l'offerta giusta per te.</p></div>
        <div><span>${ic('euro')}</span><h3>Spedisci e incassa</h3><p>Il pacco è tracciato e ricevi i soldi quando arriva a destinazione.</p></div>
      </div></section>
    <section class="popolari">
      <div class="box"><h2>Categorie più popolari</h2><div class="chips">${top(perCat, 10).map(id => { const c = Q.categoria(id); return `<a href="catalogo.html?cat=${id}">${esc(Q.percorso(id)[0].nome)}<b>·</b>${esc(c.nome)}</a>`; }).join('')}</div></div>
      <div class="box"><h2>Brand più cercati</h2><div class="chips">${top(perMarca, 10).map(id => `<a href="catalogo.html?marca=${id}">${esc(Q.marca(id).nome)}</a>`).join('')}</div></div>
    </section>
    <section class="sez"><div class="tt"><div><h2>Altri articoli</h2><p>Scelti tra quelli con più cuori.</p></div><a href="catalogo.html?ord=amati">I più amati ${ic('freccia')}</a></div>
      <div class="griglia">${disp.slice(10, 20).map(scheda).join('')}</div></section>
    <section class="banda"><div><h2>Hai un armadio pieno?</h2><p>Ogni capo che passa a una nuova persona è un capo in meno da produrre e da buttare. Inizia oggi: ci vogliono due minuti.</p></div>
      <div class="cta"><a class="btn co" href="${vendi}">Inizia a vendere</a><a class="btn se" href="aiuto.html#sostenibilita">Perché l'usato</a></div></section>
  </div>`;
  const av = $('#av-sped');
  if (av) $('button', av).addEventListener('click', () => { memoria.set('rewear_avviso_sped', '1'); av.remove(); });
  window.dopoPreferito = () => {};
}

/* =============== 2. CATALOGO E FILTRI =============== */
function pCatalogo(m) {
  const P = new URLSearchParams(location.search);
  const sel = k => P.getAll(k).map(String);
  const ck = (name, val, txt) => `<label class="ck"><input type="checkbox" name="${name}" value="${val}" ${sel(name).includes(String(val)) ? 'checked' : ''}>${txt}</label>`;
  const pill = (name, val, txt, style = '') => `<label title="${esc(txt)}"><input type="checkbox" name="${name}" value="${val}" ${sel(name).includes(String(val)) ? 'checked' : ''}><span style="${style}">${style ? '<span class=sr>' + esc(txt) + '</span>' : esc(txt)}</span></label>`;
  const catId = Number(P.get('cat')) || null, cat = catId && Q.categoria(catId);
  const conta = id => { const s = Q.discendenti(id); return db.articoli.filter(a => a.stato !== 'venduto' && s.includes(a.idCategoria)).length; };
  const percorso = cat ? Q.percorso(catId) : [];
  const figlie = cat ? Q.figlie(catId) : Q.radici();
  m.innerHTML = `<div class="wrap">
  <div class="briciole"><a href="index.html">Home</a> › <a href="catalogo.html">Catalogo</a>${percorso.map(c => ` › <a href="catalogo.html?cat=${c.idCategoria}">${esc(c.nome)}</a>`).join('')}</div>
  <div class="cat-lay">
   <form class="filtri" id="filtri" aria-label="Filtri">
    <div class="hd"><h2>Filtri</h2><button type="button" id="azzera">Azzera</button></div>
    <input type="hidden" name="q" value="${esc(P.get('q') || '')}"><input type="hidden" name="cat" value="${catId || ''}">
    <div class="fgr sottocat"><span class="lb">${cat ? esc(cat.nome) : 'Categorie'}</span>
      ${cat ? `<a class="su" href="catalogo.html${cat.idPadre ? '?cat=' + cat.idPadre : ''}">‹ ${cat.idPadre ? esc(Q.categoria(cat.idPadre).nome) : 'Tutte le categorie'}</a>` : ''}
      ${figlie.map(f => `<a href="catalogo.html?cat=${f.idCategoria}">${esc(f.nome)}<small>${conta(f.idCategoria)}</small></a>`).join('')}</div>
    <div class="fgr"><fieldset><legend>Taglia</legend><div class="pills">${db.taglie.map(t => pill('taglia', t.idTaglia, t.etichetta)).join('')}</div></fieldset></div>
    <div class="fgr"><span class="lb">Prezzo (€)</span><div class="prezzi"><label class="sr" for="min">Prezzo minimo</label><input id="min" name="min" type="number" min="0" step="1" placeholder="Da" value="${esc(P.get('min') || '')}"><label class="sr" for="max">Prezzo massimo</label><input id="max" name="max" type="number" min="0" step="1" placeholder="A" value="${esc(P.get('max') || '')}"></div></div>
    <div class="fgr"><fieldset><legend>Condizioni</legend>${Object.entries(COND).map(([k, v]) => ck('cond', k, v)).join('')}</fieldset></div>
    <div class="fgr"><fieldset><legend>Colore</legend><div class="pills colori">${db.colori.map(c => pill('col', c.idColore, c.nome, 'background:' + c.codiceHex)).join('')}</div></fieldset></div>
    <div class="fgr"><fieldset><legend>Brand</legend>${[...db.marche].sort((a, b) => a.nome.localeCompare(b.nome)).map(x => ck('marca', x.idMarca, esc(x.nome))).join('')}</fieldset></div>
    <button type="button" class="btn pr full btn-filtri" id="chiudi-filtri" style="margin-top:14px"></button>
   </form>
   <section class="ris">
    <div class="hd"><div><h1 id="titolo">Catalogo</h1><span class="muted small" id="conteggio"></span></div>
     <div style="display:flex;gap:8px"><button class="btn se pi btn-filtri" id="apri-filtri" type="button">Filtri</button>
      <label class="sr" for="ord">Ordina</label><select id="ord" form="filtri" name="ord">
       <option value="recenti">Più recenti</option><option value="prezzo-cresc">Prezzo: dal più basso</option><option value="prezzo-decr">Prezzo: dal più alto</option><option value="amati">Più amati</option></select></div></div>
    <div class="attivi" id="attivi"></div>
    <div class="griglia" id="griglia"></div>
   </section></div></div>`;
  const form = $('#filtri');
  $('#ord').value = P.get('ord') || 'recenti';
  function aggiorna() {
    const fd = new FormData(form), p = new URLSearchParams();
    for (const [k, v] of fd) if (v !== '') p.append(k, v);
    history.replaceState(null, '', 'catalogo.html' + (p.toString() ? '?' + p : ''));
    const g = k => fd.getAll(k).map(Number);
    const q = (fd.get('q') || '').toLowerCase().trim();
    const insieme = fd.get('cat') ? new Set(Q.discendenti(fd.get('cat'))) : null;
    const tg = g('taglia'), cond = fd.getAll('cond'), col = g('col'), mar = g('marca');
    const min = parseFloat(fd.get('min')), max = parseFloat(fd.get('max'));
    const lista = db.articoli.filter(a => a.stato !== 'venduto').filter(a => {
      if (q) { const testo = [a.titolo, a.descrizione, (Q.marca(a.idMarca) || {}).nome, ...Q.percorso(a.idCategoria).map(c => c.nome)].join(' ').toLowerCase(); if (!q.split(/\s+/).every(w => testo.includes(w))) return false; }
      if (insieme && !insieme.has(a.idCategoria)) return false;
      if (tg.length && !tg.includes(a.idTaglia)) return false;
      if (cond.length && !cond.includes(a.condizioni)) return false;
      if (col.length && !Q.coloriDi(a.idArticolo).some(c => col.includes(c.idColore))) return false;
      if (mar.length && !mar.includes(a.idMarca)) return false;
      if (!isNaN(min) && a.prezzo < min) return false;
      if (!isNaN(max) && a.prezzo > max) return false;
      return true;
    });
    const ord = fd.get('ord');
    lista.sort(ord === 'prezzo-cresc' ? (a, b) => a.prezzo - b.prezzo : ord === 'prezzo-decr' ? (a, b) => b.prezzo - a.prezzo
      : ord === 'amati' ? (a, b) => Q.numPreferiti(b.idArticolo) - Q.numPreferiti(a.idArticolo) : (a, b) => b.dataPubblicazione.localeCompare(a.dataPubblicazione));
    $('#titolo').textContent = q ? `Risultati per "${fd.get('q')}"` : cat ? percorso.map(c => c.nome).join(' › ') : 'Tutti gli articoli';
    $('#conteggio').textContent = lista.length + (lista.length === 1 ? ' articolo' : ' articoli');
    $('#chiudi-filtri').textContent = `Mostra ${lista.length} risultati`;
    $('#griglia').innerHTML = lista.length ? lista.map(scheda).join('') : vuoto('Nessun articolo corrisponde ai filtri. Prova a toglierne qualcuno.');
    const nomi = { cat: v => Q.categoria(v).nome, taglia: v => 'Taglia ' + Q.taglia(v).etichetta, cond: v => COND[v], col: v => Q.colore(v).nome, marca: v => Q.marca(v).nome, min: v => 'Da ' + v + ' €', max: v => 'Fino a ' + v + ' €', q: v => '"' + v + '"' };
    $('#attivi').innerHTML = [...p].filter(([k]) => nomi[k]).map(([k, v]) => `<button type="button" data-k="${k}" data-v="${esc(v)}">${esc(nomi[k](v))} ✕</button>`).join('');
  }
  form.addEventListener('change', aggiorna);
  form.addEventListener('input', e => { if (e.target.type === 'number') aggiorna(); });
  form.addEventListener('submit', e => e.preventDefault());
  $('#attivi').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const { k, v } = b.dataset;
    if (k === 'cat') { location.href = 'catalogo.html'; return; }
    const el = $$(`[name="${k}"]`, form).find(x => x.value === v);
    if (el) { if (el.type === 'checkbox') el.checked = false; else el.value = ''; }
    if (k === 'q') $('#q').value = '';
    aggiorna();
  });
  $('#azzera').addEventListener('click', () => { $$('input', form).forEach(i => i.type === 'checkbox' ? (i.checked = false) : (i.value = '')); $('#q').value = ''; aggiorna(); });
  $('#apri-filtri').addEventListener('click', () => form.classList.add('aperto'));
  $('#chiudi-filtri').addEventListener('click', () => form.classList.remove('aperto'));
  window.dopoPreferito = () => {};
  aggiorna();
}

/* =============== 3. DETTAGLIO ARTICOLO =============== */
function pArticolo(m) {
  const a = Q.articolo(param('id'));
  if (!a) return nonTrovato(m);
  const me = idUtenteCorrente(), mio = a.idVenditore == me;
  const v = Q.utente(a.idVenditore), foto = Q.foto(a.idArticolo);
  const t = Q.taglia(a.idTaglia), mar = Q.marca(a.idMarca), col = Q.coloriDi(a.idArticolo);
  const accettata = Q.offertaAccettata(me, a.idArticolo);
  const prezzoMio = accettata ? accettata.importo : a.prezzo;
  const media = Q.valutazioneMedia(v.idUtente), nRec = Q.recensioniVenditore(v.idUtente).length;
  let azioni;
  if (mio) {
    const off = Q.offerteArticolo(a.idArticolo);
    azioni = `<div class="avviso ok"><b>Questo è un tuo annuncio.</b> ${a.stato === 'disponibile' ? 'Gli altri utenti possono comprarlo o farti un\'offerta.' : 'Stato: ' + a.stato + '.'}</div>
      ${off.length ? `<h3 style="margin:16px 0 8px">Offerte ricevute</h3>` + off.map(o => `<div class="ord" style="margin-bottom:8px"><div style="flex:1"><b>${euro(o.importo)}</b> da ${esc(Q.utente(o.idAcquirente).username)}<br><span class="stato ${o.stato === 'in attesa' ? 'attesa' : o.stato}">${o.stato}</span></div>
        ${o.stato === 'in attesa' && a.stato === 'disponibile' ? `<button class="btn pr pi" data-risp="${o.idOfferta}" data-ok="1">Accetta</button><button class="btn se pi" data-risp="${o.idOfferta}" data-ok="0">Rifiuta</button>` : ''}</div>`).join('') : ''}
      ${a.stato !== 'venduto' ? `<a class="btn pr full" style="margin-top:12px" href="vendi.html?modifica=${a.idArticolo}">Modifica annuncio</a>` : ''}${a.stato === 'disponibile' ? '<button class="btn se full" id="elimina" style="margin-top:8px">Elimina annuncio</button>' : ''}`;
  } else if (a.stato === 'venduto') {
    azioni = `<div class="avviso">Questo articolo è già stato venduto.</div><a class="btn se full" style="margin-top:12px" href="catalogo.html?cat=${a.idCategoria}">Vedi articoli simili</a>`;
  } else if (a.stato === 'riservato' && !accettata) {
    azioni = `<div class="avviso">Il venditore ha accettato l'offerta di un altro utente: l'articolo è riservato.</div>`;
  } else if (!me) {
    azioni = `<div class="puls"><a class="btn pr" href="${linkAccedi('pagamento.html?id=' + a.idArticolo)}">Compra ora</a><a class="btn se" href="${linkAccedi()}">Fai un'offerta</a>
      <a class="btn se full" href="${linkAccedi()}">Chiedi al venditore</a></div><p class="muted small" style="margin-top:8px">Per comprare, fare offerte o scrivere devi accedere.</p>`;
  } else {
    azioni = `${accettata ? `<div class="avviso ok" style="margin-bottom:12px">✅ <b>Offerta accettata!</b> Puoi comprarlo a ${euro(accettata.importo)}.</div>` : ''}
      <div class="puls"><a class="btn pr" href="pagamento.html?id=${a.idArticolo}">Compra ora</a>
      ${accettata ? `<button class="btn se" id="msg">Messaggio</button>` : `<button class="btn se" id="offerta">Fai un'offerta</button><button class="btn se full" id="msg">💬 Chiedi al venditore</button>`}</div>`;
  }
  const pref = Q.isPreferito(me, a.idArticolo);
  m.innerHTML = `<div class="wrap">
  <div class="briciole"><a href="index.html">Home</a> › ${Q.percorso(a.idCategoria).map(c => `<a href="catalogo.html?cat=${c.idCategoria}">${esc(c.nome)}</a>`).join(' › ')} › ${esc(a.titolo)}</div>
  ${param('nuovo') ? '<div class="avviso ok" role="status">🎉 Annuncio pubblicato! Ecco come lo vedono gli altri utenti.</div>' : ''}${param('modificato') ? '<div class="avviso ok" role="status">Modifiche salvate.</div>' : ''}
  <div class="det-art">
   <div class="gal">
    <div class="mini" role="tablist" aria-label="Foto">${foto.map((f, i) => `<button class="${i ? '' : 'on'}" data-i="${i}" aria-label="Foto ${f.numFoto}"><img src="${esc(f.url)}" alt=""></button>`).join('')}</div>
    <div class="grande">${a.stato !== 'disponibile' ? `<span class="etichetta ${a.stato === 'riservato' ? 'ri' : ''}">${a.stato}</span>` : ''}<img id="foto-grande" src="${esc(Q.copertina(a.idArticolo))}" alt="${esc(a.titolo)}, foto 1 di ${foto.length}" tabindex="0" title="Clicca per ingrandire">${foto.length > 1 ? `<button class="gal-nav prec" aria-label="Foto precedente">${ic('destra')}</button><button class="gal-nav succ" aria-label="Foto successiva">${ic('destra')}</button><span class="gal-num" id="gal-num">1 / ${foto.length}</span>` : ''}
     ${mio ? '' : `<button class="cuore ${pref ? 'on' : ''}" data-pref="${a.idArticolo}" aria-pressed="${!!pref}" aria-label="Preferito">${ic('cuore')}<span>${Q.numPreferiti(a.idArticolo)}</span></button>`}</div>
   </div>
   <div class="pann">
    <div class="pz">${euro(prezzoMio)}${accettata ? ` <s>${euro(a.prezzo)}</s>` : ''}</div>
    <div class="pzi">${euro(prezzoMio + protezione(prezzoMio))} <small>incluso Protezione acquisti</small>${ic('scudo')}</div>
    <div class="tl">${esc(a.titolo)}</div>
    <span class="tag">${COND[a.condizioni]}</span>${t ? `<span class="tag">Taglia ${esc(t.etichetta)}</span>` : ''}${mar ? `<span class="tag">${esc(mar.nome)}</span>` : ''}
    <table class="tab-info">
     <tr><td>Categoria</td><td>${Q.percorso(a.idCategoria).map(c => esc(c.nome)).join(' › ')}</td></tr>
     <tr><td>Taglia</td><td>${t ? `${esc(t.etichetta)} (${t.sistema})` : 'Unica / non indicata'}</td></tr>
     <tr><td>Colori</td><td>${col.map(c => `<span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${c.codiceHex};border:1px solid #0002;vertical-align:-1px"></span> ${esc(c.nome)}`).join(', ')}</td></tr>
     <tr><td>Pubblicato</td><td>${dataIt(a.dataPubblicazione)}</td></tr>
     <tr><td>Spedizione</td><td>da ${euro(COSTO_SPEDIZIONE['punto di ritiro'])} · punto di ritiro o domicilio</td></tr></table>
    ${azioni}
    ${mio ? '' : `<button class="pref ${pref ? 'on' : ''}" data-pref="${a.idArticolo}" aria-pressed="${!!pref}" id="pref-txt"></button>`}<button class="pref" id="condividi" style="color:var(--testo)">Condividi l'annuncio</button>
    <div class="vend">${avatar(v)}<div style="flex:1"><a href="profilo.html?id=${v.idUtente}"><b>${esc(v.username)}</b></a><div class="muted small">${media ? `<span class="voto">${stelle(media)}</span> ${media.toFixed(1).replace('.', ',')} (${nRec})` : 'Nessuna recensione'} · ${esc(v.citta || 'città non indicata')}</div></div>
     ${mio ? '' : `<button class="btn se pi" id="segui">${Q.segue(me, v.idUtente) ? 'Segui già ✓' : 'Segui'}</button>`}</div>
    <div class="garanzie"><div>${ic('scudo')}<b>Pagamento protetto</b>Il venditore riceve i soldi dopo la consegna</div><div>${ic('pacco')}<b>Spedizione tracciata</b>Segui il pacco in ogni momento</div></div>
   </div></div>
  <div class="colonne"><div class="box"><h2 style="margin-bottom:8px">Descrizione</h2><p>${esc(a.descrizione || 'Il venditore non ha aggiunto una descrizione.')}</p></div>
   <div><h2 style="margin-bottom:12px">Altri articoli di ${esc(v.username)}</h2><div class="griglia" id="altri"></div></div></div>
  </div>
  <dialog id="dlg-off"><form method="dialog" id="f-off"><h2>Fai un'offerta</h2><p class="muted small" style="margin:6px 0 14px">Prezzo richiesto ${euro(a.prezzo)}. Il venditore potrà accettare o rifiutare.</p>
   <div class="campo"><label for="imp">La tua offerta (€)</label><input id="imp" type="number" min="1" max="${a.prezzo - 0.01}" step="0.5" required value="${Math.max(1, Math.round(a.prezzo * 0.8))}"></div>
   <div class="puls"><button class="btn se" value="annulla" formnovalidate>Annulla</button><button class="btn pr" value="ok">Invia offerta</button></div></form></dialog>`;
  const altri = Q.articoliDi(v.idUtente).filter(x => x.idArticolo != a.idArticolo && x.stato !== 'venduto').slice(0, 3);
  $('#altri').innerHTML = altri.length ? altri.map(scheda).join('') : '<p class="muted">Nessun altro articolo in vendita.</p>';
  /* galleria: miniature, frecce, tastiera, scorrimento col dito e foto a schermo intero */
  let fi = 0;
  const mostra = i => {
    fi = (i + foto.length) % foto.length; const g = $('#foto-grande'); g.src = foto[fi].url; g.alt = a.titolo + ', foto ' + (fi + 1) + ' di ' + foto.length;
    $$('.mini button').forEach((x, k) => x.classList.toggle('on', k === fi)); const n = $('#gal-num'); if (n) n.textContent = (fi + 1) + ' / ' + foto.length;
    const z = $('#zoom-img'); if (z) z.src = foto[fi].url;
  };
  $$('.mini button').forEach(b => b.addEventListener('click', () => mostra(Number(b.dataset.i))));
  const pr = $('.grande .gal-nav.prec'), su = $('.grande .gal-nav.succ');
  if (pr) { pr.addEventListener('click', () => mostra(fi - 1)); su.addEventListener('click', () => mostra(fi + 1)); }
  let x0 = null; const gr = $('#foto-grande');
  gr.addEventListener('pointerdown', e => { x0 = e.clientX; });
  gr.addEventListener('pointerup', e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40 && foto.length > 1) mostra(fi + (dx < 0 ? 1 : -1)); else apriZoom(); });
  gr.addEventListener('keydown', e => { if (e.key === 'Enter') apriZoom(); if (e.key === 'ArrowRight') mostra(fi + 1); if (e.key === 'ArrowLeft') mostra(fi - 1); });
  function apriZoom() {
    let d = $('#dlg-zoom');
    if (!d) {
      const frecce = foto.length > 1 ? '<button class="gal-nav prec" aria-label="Foto precedente">' + ic('destra') + '</button><button class="gal-nav succ" aria-label="Foto successiva">' + ic('destra') + '</button>' : '';
      document.body.insertAdjacentHTML('beforeend', '<dialog id="dlg-zoom" class="zoom" aria-label="Foto a schermo intero"><img id="zoom-img" alt=""><button class="z-x" aria-label="Chiudi">' + ic('chiudi') + '</button>' + frecce + '</dialog>');
      d = $('#dlg-zoom'); $('.z-x', d).addEventListener('click', () => d.close());
      d.addEventListener('click', e => { if (e.target === d || e.target.id === 'zoom-img') d.close(); });
      const p2 = $('.prec', d), s2 = $('.succ', d); if (p2) { p2.addEventListener('click', e => { e.stopPropagation(); mostra(fi - 1); }); s2.addEventListener('click', e => { e.stopPropagation(); mostra(fi + 1); }); }
      d.addEventListener('keydown', e => { if (e.key === 'ArrowRight') mostra(fi + 1); if (e.key === 'ArrowLeft') mostra(fi - 1); });
    }
    $('#zoom-img').src = foto[fi].url; d.showModal();
  }
  /* condividi: menu di condivisione del telefono, altrimenti copia il link */
  $('#condividi').addEventListener('click', async () => {
    const url = location.origin + location.pathname + '?id=' + a.idArticolo;
    try { if (navigator.share) { await navigator.share({ title: a.titolo + ' – ReWear', text: a.titolo + ' a ' + euro(a.prezzo) + ' su ReWear', url }); return; } } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(url); toast('Link copiato: incollalo dove vuoi'); } catch { prompt('Copia questo link:', url); }
  });
  const aggPref = () => { const on = Q.isPreferito(me, a.idArticolo), n = Q.numPreferiti(a.idArticolo); const b = $('#pref-txt'); if (b) b.textContent = on ? `♥ Nei tuoi preferiti · ${n} ${n === 1 ? 'persona' : 'persone'}` : `♡ Aggiungi ai preferiti · ${n}`; };
  window.dopoPreferito = aggPref; aggPref();
  const s = $('#segui'); if (s) s.addEventListener('click', () => { if (!me) { location.href = linkAccedi(); return; } const on = OP.toggleSegui(me, v.idUtente); s.textContent = on ? 'Segui già ✓' : 'Segui'; toast(on ? 'Ora segui ' + v.username : 'Non segui più ' + v.username); });
  const ms = $('#msg'); if (ms) ms.addEventListener('click', () => { const c = OP.apriConversazione(me, v.idUtente); salva(); location.href = 'messaggi.html?c=' + c; });
  const of = $('#offerta'); if (of) of.addEventListener('click', () => $('#dlg-off').showModal());
  $('#f-off').addEventListener('submit', e => {
    if (e.submitter && e.submitter.value === 'annulla') return;
    const imp = parseFloat($('#imp').value);
    if (!(imp > 0 && imp < a.prezzo)) { e.preventDefault(); toast('L\'offerta deve essere più bassa del prezzo.'); return; }
    let c; try { c = OP.faiOfferta(me, a.idArticolo, imp); } catch (err) { e.preventDefault(); toast(err.message); return; }
    location.href = 'messaggi.html?c=' + c + '&inviata=1';
  });
  $$('[data-risp]').forEach(b => b.addEventListener('click', () => { OP.rispondiOfferta(b.dataset.risp, b.dataset.ok === '1'); location.reload(); }));
  const el = $('#elimina'); if (el) el.addEventListener('click', () => {
    if (el.dataset.ok) { try { OP.eliminaArticolo(a.idArticolo); location.href = 'profilo.html'; } catch (err) { toast(err.message); } }
    else { el.dataset.ok = 1; el.textContent = 'Conferma: elimina definitivamente'; el.classList.replace('ve', 'or'); }
  });
}

/* =============== 4. VENDI (e MODIFICA ANNUNCIO) =============== */
/* Taglie proposte in base alla categoria scelta: scarpe → EU, jeans → US e IT, abbigliamento → IT, il resto → nessuna */
function sistemiTaglia(idCat) {
  const p = Q.percorso(idCat).map(c => c.nome);
  if (p.includes('Scarpe')) return ['EU'];
  if (p.includes('Jeans')) return ['US', 'IT'];
  if (p.includes('Abbigliamento') || p.includes('Abbigliamento bambini')) return ['IT'];
  return [];
}
function pVendi(m) {
  if (!richiediLogin()) return;
  const me = idUtenteCorrente();
  const idMod = Number(param('modifica')) || null, art = idMod && Q.articolo(idMod);
  if (idMod && (!art || art.idVenditore != me || art.stato === 'venduto')) {
    m.innerHTML = `<div class="wrap">${vuoto('Puoi modificare solo i tuoi annunci non ancora venduti.', '<a class="btn se" href="profilo.html">Vai al profilo</a>')}</div>`; return;
  }
  const opz = (arr, id, txt, vuotoTxt) => (vuotoTxt ? `<option value="">${vuotoTxt}</option>` : '') + arr.map(x => `<option value="${x[id]}">${esc(txt(x))}</option>`).join('');
  /* si pubblica sempre in una sottocategoria finale (foglia), raggruppata per percorso: Donna › Abbigliamento */
  const padriFoglie = [...new Set(db.categorie.filter(c => c.idPadre && !Q.figlie(c.idCategoria).length).map(c => c.idPadre))];
  const catOpz = padriFoglie.map(p => `<optgroup label="${esc(Q.percorso(p).map(c => c.nome).join(' › '))}">${opz(Q.figlie(p), 'idCategoria', x => x.nome)}</optgroup>`).join('');
  const marche = [...db.marche].sort((a, b) => a.nome.localeCompare(b.nome));
  m.innerHTML = `<div class="wrap"><form class="form" id="f" novalidate>
   <div class="briciole">${art ? `<a href="articolo.html?id=${art.idArticolo}">‹ Torna all'annuncio</a>` : '<a href="index.html">Home</a> › Vendi'}</div>
   <h1 style="margin-top:10px">${art ? 'Modifica annuncio' : 'Vendi un articolo'}</h1><p class="muted" style="margin:4px 0 20px">${art ? 'Aggiorna foto, dettagli e prezzo. Le modifiche sono visibili subito.' : 'Bastano un paio di foto e qualche dettaglio. Pubblicare è gratis.'}</p>
   <div class="campo"><span class="lb">Foto (da 1 a 5) *</span><div class="foto-up" id="fu"></div>
    <input type="file" id="file" accept="image/*" multiple class="sr"><div class="errore" id="e-foto" hidden>Aggiungi almeno una foto.</div>
    <p class="muted small" style="margin-top:6px">La prima foto è la copertina: tocca «★» su un'altra foto per metterla al primo posto.</p></div>
   <div class="campo"><label for="titolo">Titolo *</label><input id="titolo" maxlength="80" required placeholder="es. Jeans Levi's 501 straight"><div class="errore" hidden>Scrivi un titolo di almeno 5 caratteri.</div></div>
   <div class="campo"><label for="descrizione">Descrizione</label><textarea id="descrizione" maxlength="1000" placeholder="Vestibilità, misure, eventuali difetti…"></textarea><div class="muted small" id="conta-desc" style="text-align:right"></div></div>
   <div class="riga2"><div class="campo"><label for="idCategoria">Categoria *</label><select id="idCategoria" required><option value="">Scegli…</option>${catOpz}</select><div class="errore" hidden>Scegli una categoria.</div></div>
    <div class="campo"><label for="idMarca">Marca</label><select id="idMarca">${opz(marche, 'idMarca', x => x.nome, 'Senza marca')}</select></div></div>
   <div class="riga2"><div class="campo"><label for="idTaglia">Taglia</label><select id="idTaglia"></select><div class="muted small" id="nota-taglia" style="margin-top:4px"></div></div>
    <div class="campo"><label for="condizioni">Condizioni *</label><select id="condizioni" required><option value="">Scegli…</option>${Object.entries(COND).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select><div class="errore" hidden>Indica le condizioni.</div></div></div>
   <div class="campo"><span class="lb">Colori * (uno o più)</span><div class="pills colori" id="colori">${db.colori.map(c => `<label title="${esc(c.nome)}"><input type="checkbox" value="${c.idColore}"><span style="background:${c.codiceHex}"><span class="sr">${esc(c.nome)}</span></span></label>`).join('')}</div><div class="errore" id="e-col" hidden>Scegli almeno un colore.</div></div>
   <div class="campo"><label for="prezzo">Prezzo (€) *</label><input id="prezzo" type="number" min="1" max="5000" step="0.01" required placeholder="es. 15" inputmode="decimal"><div class="errore" hidden>Inserisci un prezzo tra 1 e 5000 €.</div>
    <p class="muted small" id="guadagno" style="margin-top:6px"></p></div>
   <button class="btn pr full" style="height:52px">${art ? 'Salva le modifiche' : 'Pubblica annuncio'}</button>
  </form></div>`;
  /* foto: per un annuncio esistente si parte dalle sue righe di FOTO_ARTICOLO */
  const fotos = art ? Q.foto(art.idArticolo).map(f => f.url) : [];
  const disegnaFoto = () => {
    $('#fu').innerHTML = fotos.map((u, i) => `<div class="f"><img src="${esc(u)}" alt="Foto ${i + 1}"><span class="n">${i === 0 ? 'COPERTINA' : i + 1}</span>
      <button type="button" data-del="${i}" aria-label="Rimuovi foto ${i + 1}">✕</button>${i ? `<button type="button" data-cop="${i}" aria-label="Metti la foto ${i + 1} come copertina" style="left:5px;right:auto">★</button>` : ''}</div>`).join('')
      + (fotos.length < 5 ? `<label class="add" for="file"><b>＋</b>AGGIUNGI<br>FOTO</label>` : '');
  };
  disegnaFoto();
  $('#fu').addEventListener('click', e => {
    const d = e.target.closest('[data-del]'), c = e.target.closest('[data-cop]');
    if (d) { fotos.splice(d.dataset.del, 1); disegnaFoto(); }
    if (c) { fotos.unshift(fotos.splice(c.dataset.cop, 1)[0]); disegnaFoto(); }
  });
  /* le foto vengono ridotte (max 800 px) per stare nello spazio del browser */
  const riduci = file => new Promise((ok, ko) => { const img = new Image(); img.onload = () => { const k = Math.min(1, 800 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src); ok(c.toDataURL('image/jpeg', 0.75)); }; img.onerror = ko; img.src = URL.createObjectURL(file); });
  $('#file').addEventListener('change', async e => { for (const f of [...e.target.files].slice(0, 5 - fotos.length)) { try { fotos.push(await riduci(f)); } catch { toast('Formato non supportato: usa una foto JPG o PNG'); } } e.target.value = ''; disegnaFoto(); $('#e-foto').hidden = fotos.length > 0; });
  /* taglie in base alla categoria */
  function aggiornaTaglie() {
    const sel = $('#idTaglia'), cat = $('#idCategoria').value, prima = sel.value;
    const sis = cat ? sistemiTaglia(cat) : [];
    sel.innerHTML = `<option value="">${sis.length ? 'Scegli…' : 'Non applicabile'}</option>` + sis.map(s => `<optgroup label="${s === 'IT' ? 'Lettere (IT)' : s === 'EU' ? 'Numero scarpa (EU)' : 'Vita (US)'}">${opz(db.taglie.filter(t => t.sistema === s), 'idTaglia', x => x.etichetta)}</optgroup>`).join('');
    sel.disabled = !sis.length;
    if ([...sel.options].some(o => o.value === prima)) sel.value = prima;
    $('#nota-taglia').textContent = cat && !sis.length ? 'Per questa categoria la taglia non serve.' : '';
  }
  $('#idCategoria').addEventListener('change', aggiornaTaglie);
  const contaDesc = () => { $('#conta-desc').textContent = $('#descrizione').value.length + ' / 1000'; };
  $('#descrizione').addEventListener('input', contaDesc);
  const guadagno = () => { const p = parseFloat($('#prezzo').value); $('#guadagno').textContent = p > 0 ? `Riceverai ${euro(p)}. Chi compra vedrà ${euro(p + protezione(p))} con la protezione acquisti.` : ''; };
  $('#prezzo').addEventListener('input', guadagno);
  /* precompila in modifica */
  if (art) {
    $('#titolo').value = art.titolo; $('#descrizione').value = art.descrizione || ''; $('#idCategoria').value = art.idCategoria;
    $('#idMarca').value = art.idMarca || ''; $('#condizioni').value = art.condizioni; $('#prezzo').value = art.prezzo;
    Q.coloriDi(art.idArticolo).forEach(c => { const i = $(`#colori input[value="${c.idColore}"]`); if (i) i.checked = true; });
  }
  aggiornaTaglie(); if (art && art.idTaglia) $('#idTaglia').value = art.idTaglia;
  contaDesc(); guadagno();
  $('#f').addEventListener('submit', e => {
    e.preventDefault();
    const d = Object.fromEntries(['titolo', 'descrizione', 'idCategoria', 'idMarca', 'idTaglia', 'condizioni', 'prezzo'].map(k => [k, $('#' + k).value.trim()]));
    const colori = $$('#colori input:checked').map(i => i.value);
    const err = { titolo: d.titolo.length < 5, idCategoria: !d.idCategoria, condizioni: !d.condizioni, prezzo: !(parseFloat(d.prezzo) >= 1 && parseFloat(d.prezzo) <= 5000) };
    Object.entries(err).forEach(([k, v]) => { const el = $('#' + k); el.setAttribute('aria-invalid', v); el.parentElement.querySelector('.errore').hidden = !v; });
    $('#e-foto').hidden = fotos.length > 0; $('#e-col').hidden = colori.length > 0;
    if (Object.values(err).some(Boolean) || !fotos.length || !colori.length) {
      toast('Controlla i campi evidenziati');
      const primo = $('[aria-invalid="true"]') || (!fotos.length && $('#fu')) || $('#colori'); if (primo) primo.scrollIntoView({ block: 'center', behavior: 'smooth' });
      return;
    }
    d.prezzo = parseFloat(d.prezzo);
    if (art) { OP.modificaArticolo(art.idArticolo, d, fotos, colori); location.href = 'articolo.html?id=' + art.idArticolo + '&modificato=1'; }
    else { const id = OP.pubblicaArticolo(me, d, fotos, colori); location.href = 'articolo.html?id=' + id + '&nuovo=1'; }
  });
}

/* =============== 5. PAGAMENTO =============== */
function pPagamento(m) {
  if (!richiediLogin()) return;
  const a = Q.articolo(param('id'));
  if (!a) return nonTrovato(m);
  const me = idUtenteCorrente(), acc = Q.offertaAccettata(me, a.idArticolo);
  if (a.idVenditore == me || a.stato === 'venduto' || (a.stato === 'riservato' && !acc)) {
    m.innerHTML = `<div class="wrap">${vuoto('Questo articolo non può essere acquistato da te in questo momento.', `<a class="btn se" href="articolo.html?id=${a.idArticolo}">Torna all'articolo</a>`)}</div>`; return;
  }
  const prezzo = acc ? acc.importo : a.prezzo, prot = protezione(prezzo);
  const ind = (Q.acquirente(me) || {}).indirizzoSpedizione || '';
  m.innerHTML = `<div class="wrap"><div class="briciole"><a href="articolo.html?id=${a.idArticolo}">‹ Torna all'articolo</a></div>
  <h1 style="margin-top:12px">Pagamento</h1>
  <form class="colonne" id="f" novalidate>
   <div>
    <div class="ord"><img src="${esc(Q.copertina(a.idArticolo))}" alt=""><div><b>${esc(a.titolo)}</b><div class="muted small">venduto da ${esc(Q.utente(a.idVenditore).username)}${acc ? ' · prezzo dell\'offerta accettata' : ''}</div></div></div>
    <div class="box" style="margin-bottom:14px"><h2 style="margin-bottom:10px">Spedizione</h2>
     ${Object.entries(COSTO_SPEDIZIONE).map(([k, c], i) => `<label class="opz"><span><input type="radio" name="mod" value="${k}" ${i ? '' : 'checked'}>${k === 'domicilio' ? 'A domicilio (BRT)' : 'Punto di ritiro (InPost)'}</span><b>${euro(c)}</b></label>`).join('')}
     <div class="campo" style="margin-top:14px"><label for="ind">Indirizzo di spedizione *</label>
      ${ind ? `<div class="ind-salvato" id="ind-box">${ic('casa')}<div><b>Indirizzo salvato</b><div class="muted small">${esc(ind)}</div></div><button type="button" class="btn se pi" id="ind-cambia">Cambia</button></div>` : ''}
      <input id="ind" required minlength="8" value="${esc(ind)}" placeholder="Via, numero, CAP, città" autocomplete="street-address" ${ind ? 'hidden' : ''}></div></div>
    <div class="box"><h2 style="margin-bottom:10px">Metodo di pagamento</h2>
     <label class="opz"><span><input type="radio" name="met" value="carta" checked>💳 Carta (simulata)</span></label>
     <label class="opz"><span><input type="radio" name="met" value="paypal">🅿️ PayPal (simulato)</span></label>
     <label class="opz"><span><input type="radio" name="met" value="portafoglio">👛 Portafoglio ReWear</span></label>
     <p class="avviso small">🔒 Demo scolastica: <b>non serve e non va inserito nessun dato reale</b>. Il pagamento è simulato.</p></div>
   </div>
   <div class="box riepilogo" style="position:sticky;top:130px"><h2 style="margin-bottom:10px">Riepilogo</h2>
    <div><span>Articolo</span><span>${euro(prezzo)}</span></div><div><span>Protezione acquisti 🛡️</span><span>${euro(prot)}</span></div>
    <div><span>Spedizione</span><span id="r-sped"></span></div><div class="tot"><span>Totale</span><span id="r-tot"></span></div>
    <button class="btn pr full" style="margin-top:14px;padding:15px" id="paga"></button>
    <p class="muted small" style="margin-top:10px">Il venditore riceve i soldi solo dopo che confermi di aver ricevuto il pacco.</p></div>
  </form></div>`;
  const aggiorna = () => { const s = COSTO_SPEDIZIONE[$('[name=mod]:checked').value], t = arrot(prezzo + prot + s); $('#r-sped').textContent = euro(s); $('#r-tot').textContent = euro(t); $('#paga').textContent = 'Paga ' + euro(t); };
  $('#f').addEventListener('change', aggiorna); aggiorna();
  /* indirizzo salvato: si mostra come scheda; «Cambia» apre il campo con il testo già selezionato, così si riscrive da capo */
  const cambia = $('#ind-cambia');
  if (cambia) cambia.addEventListener('click', () => { $('#ind-box').remove(); const i = $('#ind'); i.hidden = false; i.focus(); i.select(); });
  $('#f').addEventListener('submit', e => {
    e.preventDefault();
    const ind = $('#ind').value.trim();
    if (ind.length < 8) { const i = $('#ind'); if ($('#ind-box')) { $('#ind-box').remove(); i.hidden = false; } i.setAttribute('aria-invalid', 'true'); toast('Inserisci un indirizzo valido'); i.focus(); return; }
    let idO; try { idO = OP.creaOrdine(me, a.idArticolo, $('[name=mod]:checked').value, $('[name=met]:checked').value, ind); } catch (err) { toast(err.message); return; }
    location.href = 'ordine.html?id=' + idO + '&nuovo=1';
  });
}

/* =============== 6. MESSAGGI E OFFERTE =============== */
function pMessaggi(m) {
  if (!richiediLogin()) return;
  const me = idUtenteCorrente();
  const convs = Q.conversazioniDi(me).map(c => ({ c, altro: Q.utente(Q.altroPartecipante(c, me)), ult: Q.messaggiDi(c).slice(-1)[0] }))
    .sort((x, y) => (y.ult ? y.ult.dataOra : '').localeCompare(x.ult ? x.ult.dataOra : ''));
  const aperta = param('c') && convs.find(x => x.c == param('c'));
  if (aperta) OP.segnaLetti(aperta.c, me);
  m.innerHTML = `<div class="wrap"><h1 style="margin-top:20px">Messaggi e offerte</h1>
  ${param('inviata') ? '<div class="avviso ok" role="status">Offerta inviata! Il venditore la vedrà qui sotto e potrà accettarla o rifiutarla.</div>' : ''}
  <div class="chat-lay ${aperta ? 'aperta' : ''}">
   <nav class="conv-list" aria-label="Conversazioni">${convs.length ? convs.map(x => `<a href="messaggi.html?c=${x.c}" class="${aperta && aperta.c == x.c ? 'on' : ''}">${avatar(x.altro)}<div style="min-width:0"><b>${esc(x.altro.username)}</b><div class="ul">${x.ult ? esc(x.ult.testo) : 'Nessun messaggio'}</div></div></a>`).join('')
     : '<p class="muted" style="padding:16px">Nessuna conversazione. Apri un articolo e premi "Chiedi al venditore".</p>'}</nav>
   <section class="chat" aria-label="Conversazione">${aperta ? '' : '<p class="muted" style="padding:20px">Scegli una conversazione.</p>'}</section>
  </div></div>`;
  if (!aperta) return;
  const altro = aperta.altro;
  /* ordine nella chat: i messaggi in ordine di invio; ogni offerta subito dopo il primo messaggio
     dello stesso momento o successivo (le date hanno precisione al minuto, quindi l'ora da sola non basta) */
  const msgs = Q.messaggiDi(aperta.c);
  const posOfferta = t => { const i = msgs.findIndex(x => x.dataOra >= t); return i < 0 ? msgs.length * 2 : i * 2 + 1; };
  const voci = [...msgs.map((x, i) => ({ k: i * 2, h: `<div class="msg ${x.idMittente == me ? 'out' : 'in'}">${esc(x.testo)}<small>${dataIt(x.dataOra)}${x.idMittente == me ? (x.letto ? ' · ✓✓ letto' : ' · ✓ inviato') : ''}</small></div>` })),
    ...Q.offerteTra(me, altro.idUtente).map(o => {
      const a = Q.articolo(o.idArticolo), sonoVend = a.idVenditore == me;
      return { k: posOfferta(o.dataOra) + o.idOfferta / 1e6, h: `<div class="off"><div class="small muted">💶 Offerta di ${esc(Q.utente(o.idAcquirente).username)} per <a href="articolo.html?id=${a.idArticolo}"><b>${esc(a.titolo)}</b></a></div>
        <div class="imp">${euro(o.importo)} <s>${euro(a.prezzo)}</s> <span class="stato ${o.stato === 'in attesa' ? 'attesa' : o.stato}">${o.stato}</span></div>
        ${sonoVend && o.stato === 'in attesa' && a.stato === 'disponibile' ? `<div class="az"><button class="btn pr pi" data-risp="${o.idOfferta}" data-ok="1">Accetta</button><button class="btn se pi" data-risp="${o.idOfferta}" data-ok="0">Rifiuta</button></div>` : ''}
        ${!sonoVend && o.stato === 'accettata' && a.stato === 'riservato' ? `<div class="az"><a class="btn pr pi" href="pagamento.html?id=${a.idArticolo}">Completa l'acquisto</a></div>` : ''}</div>` };
    })].sort((x, y) => x.k - y.k);
  $('.chat').innerHTML = `<div class="hd"><a href="messaggi.html" class="btn-filtri" aria-label="Torna alle conversazioni" style="font-size:20px">‹</a>${avatar(altro)}<a href="profilo.html?id=${altro.idUtente}"><b>${esc(altro.username)}</b></a></div>
    <div class="msgs" id="msgs">${voci.map(v => v.h).join('')}</div>
    <form class="invia" id="invia"><label class="sr" for="testo">Messaggio</label><input id="testo" placeholder="Scrivi un messaggio…" autocomplete="off" maxlength="500"><button class="btn pr" aria-label="Invia">➤</button></form>`;
  const box = $('#msgs'); box.scrollTop = box.scrollHeight;
  $('#invia').addEventListener('submit', e => { e.preventDefault(); const t = $('#testo').value.trim(); if (!t) return; OP.inviaMessaggio(aperta.c, me, t); location.href = 'messaggi.html?c=' + aperta.c; });
  $$('[data-risp]').forEach(b => b.addEventListener('click', () => { OP.rispondiOfferta(b.dataset.risp, b.dataset.ok === '1'); location.href = 'messaggi.html?c=' + aperta.c; }));
}

/* =============== 7. ORDINE E SPEDIZIONE =============== */
function pOrdine(m) {
  if (!richiediLogin()) return;
  const o = Q.ordine(param('id'));
  if (!o) return nonTrovato(m);
  const me = idUtenteCorrente(), idV = Q.venditoreOrdine(o.idOrdine);
  if (me != o.idAcquirente && me != idV) { m.innerHTML = `<div class="wrap">${vuoto('Puoi vedere solo i tuoi ordini (come acquirente o come venditore). Cambia utente in alto.')}</div>`; return; }
  const arts = Q.articoliOrdine(o.idOrdine), pag = Q.pagamentoDi(o.idOrdine), sp = Q.spedizioneDi(o.idOrdine), rec = Q.recensioneDi(o.idOrdine);
  const sonoAcq = me == o.idAcquirente;
  // prezzo realmente pagato: è salvato nell'ordine (ORDINE.PrezzoVendita = offerta accettata oppure listino)
  const prezzoPagato = () => o.prezzoVendita;
  const ordineStati = ['pagato', 'spedito', 'consegnato', 'completato'];
  const k = ordineStati.indexOf(o.stato);
  const passi = [
    ['Pagato', `${dataIt(o.dataOra)} · ${pag ? pag.metodo + ' · ' + euro(o.totale) : ''}`],
    ['Spedito', `${esc(sp.corriere)} · ${esc(sp.modalita)} · tracking <b>${esc(sp.codiceTracking)}</b>`],
    ['Consegnato', sp.modalita === 'domicilio' ? 'Consegnato all\'indirizzo' : 'Ritirato al punto InPost'],
    ['Recensione', rec ? `<span class="voto">${stelle(rec.voto)}</span> ${esc(rec.testo || '')}` : 'L\'acquirente valuta il venditore'],
  ];
  let azione = '';
  if (o.stato === 'pagato' && !sonoAcq) azione = `<button class="btn pr full" id="avanza">📦 Segna come spedito</button>`;
  else if (o.stato === 'pagato') azione = `<div class="avviso">In attesa che <b>${esc(Q.utente(idV).username)}</b> spedisca il pacco. <span class="small muted">(Demo: passa all'utente venditore in alto per spedirlo.)</span></div>`;
  else if (o.stato === 'spedito' && sonoAcq) azione = `<button class="btn pr full" id="avanza">✅ Ho ricevuto il pacco</button>`;
  else if (o.stato === 'spedito') azione = `<div class="avviso">Pacco in viaggio. Quando l'acquirente conferma la consegna riceverai ${euro(o.prezzoVendita)}.</div>`;
  else if (o.stato === 'consegnato' && sonoAcq) azione = `<form id="f-rec" class="box"><h2 style="text-align:center">Com'è andata con ${esc(Q.utente(idV).username)}?</h2>
    <fieldset class="stelle" style="border:0"><legend class="sr">Voto</legend>${[1, 2, 3, 4, 5].map(n => `<label class="${n <= 5 ? 'on' : ''}" title="${n} stelle"><input type="radio" name="voto" value="${n}" ${n === 5 ? 'checked' : ''}>★</label>`).join('')}</fieldset>
    <div class="campo"><label for="rt">Recensione (facoltativa)</label><textarea id="rt" maxlength="500" placeholder="Racconta come è andata"></textarea></div><button class="btn pr full">Invia recensione</button></form>`;
  else if (o.stato === 'consegnato') azione = `<div class="avviso">Consegnato! Aspettiamo la recensione dell'acquirente.</div>`;
  else azione = `<div class="avviso ok">Ordine completato. Grazie per aver usato ReWear!</div>`;
  m.innerHTML = `<div class="wrap"><div class="briciole"><a href="profilo.html#${sonoAcq ? 'acquisti' : 'vendite'}">‹ I miei ${sonoAcq ? 'acquisti' : 'ordini ricevuti'}</a></div>
  ${param('nuovo') ? '<div class="avviso ok" role="status">🎉 Pagamento completato (simulato). Il venditore è stato avvisato.</div>' : ''}
  <h1 style="margin-top:12px">Ordine #${o.idOrdine}</h1>
  <div class="colonne">
   <div class="box"><h2 style="margin-bottom:14px">Stato della spedizione</h2><div class="linea">
    ${passi.map((p, i) => `<div class="step ${i <= k ? '' : 'no'}"><i>${i <= k ? '✓' : ''}</i><div><b>${p[0]}</b><div class="muted small">${p[1]}</div></div></div>`).join('')}</div>
    ${azione}</div>
   <div><div class="box riepilogo">${arts.map(a => `<div class="ord" style="border:0;padding:0"><img src="${esc(Q.copertina(a.idArticolo))}" alt=""><div><a href="articolo.html?id=${a.idArticolo}"><b>${esc(a.titolo)}</b></a><div class="muted small">${euro(prezzoPagato())}${o.prezzoVendita !== a.prezzo ? ` <s>${euro(a.prezzo)}</s> (offerta accettata)` : ''} · venditore ${esc(Q.utente(a.idVenditore).username)}</div></div></div>`).join('')}
     <div><span>Protezione acquisti</span><span>${euro(o.costoProtezione)}</span></div><div><span>Spedizione (${esc(sp.modalita)})</span><span>${euro(sp.costo)}</span></div>
     <div class="tot"><span>Totale pagato</span><span>${euro(o.totale)}</span></div>
     <p class="muted small" style="margin-top:8px">Acquirente: ${esc(Q.utente(o.idAcquirente).username)} · ${esc((Q.acquirente(o.idAcquirente) || {}).indirizzoSpedizione || '')}</p></div>
    <a class="btn se full" style="margin-top:12px" href="messaggi.html?c=${OP.apriConversazione(o.idAcquirente, idV)}">💬 Scrivi a ${esc(Q.utente(sonoAcq ? idV : o.idAcquirente).username)}</a></div>
  </div></div>`;
  salva();
  const av = $('#avanza'); if (av) av.addEventListener('click', () => { OP.avanzaOrdine(o.idOrdine); location.href = 'ordine.html?id=' + o.idOrdine; });
  const fr = $('#f-rec');
  if (fr) {
    const st = $$('.stelle label', fr);
    fr.addEventListener('change', () => { const v = Number($('[name=voto]:checked', fr).value); st.forEach((l, i) => l.classList.toggle('on', i < v)); });
    fr.addEventListener('submit', e => { e.preventDefault(); try { OP.lasciaRecensione(o.idOrdine, $('[name=voto]:checked', fr).value, $('#rt').value.trim()); } catch (err) { toast(err.message); return; } location.href = 'ordine.html?id=' + o.idOrdine; });
  }
}

/* =============== 8. PROFILO =============== */
function pProfilo(m) {
  if (!param('id') && !richiediLogin()) return;
  const me = idUtenteCorrente(), id = Number(param('id')) || me, u = Q.utente(id);
  if (!u) return nonTrovato(m);
  const mio = id == me, ven = Q.venditore(id), acq = Q.acquirente(id);
  const media = Q.valutazioneMedia(id), recs = Q.recensioniVenditore(id);
  const art = Q.articoliDi(id).filter(a => mio || a.stato !== 'venduto').sort((a, b) => (a.stato === 'venduto') - (b.stato === 'venduto') || b.dataPubblicazione.localeCompare(a.dataPubblicazione));
  const inVendita = art.filter(a => a.stato !== 'venduto').length;
  const tabs = [['articoli', `Articoli (${mio ? art.length : inVendita})`], ['recensioni', `Recensioni (${recs.length})`]];
  if (mio) tabs.push(['acquisti', 'Acquisti'], ['vendite', 'Vendite'], ['impostazioni', 'Impostazioni']);
  const ruoli = [ven && 'Venditore', acq && 'Acquirente'].filter(Boolean).join(' e ');
  const segue = me && Q.segue(me, id);
  m.innerHTML = `<div class="wrap"><section class="prof">${avatar(u)}<div style="flex:1;min-width:240px">
    <h1>${esc(u.username)}</h1>
    <div class="muted">📍 ${esc(u.citta || 'Città non indicata')} · su ReWear dal ${dataIt(u.dataIscrizione)} · ${ruoli}</div>
    <div>${media ? `<span class="voto">${stelle(media)}</span> <b>${media.toFixed(1).replace('.', ',')}</b> <span class="muted small">(${recs.length} recensioni)</span>` : '<span class="muted small">Ancora nessuna recensione</span>'}</div>
    ${ven && ven.bio ? `<p style="margin-top:6px;max-width:65ch">${esc(ven.bio)}</p>` : ''}
    <div class="numeri"><div><b>${inVendita}</b><span>in vendita</span></div><div><b>${ven ? Q.numeroVendite(id) : 0}</b><span>vendite</span></div><div><b>${Q.follower(id)}</b><span>follower</span></div><div><b>${Q.seguiti(id)}</b><span>seguiti</span></div></div></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">${mio ? `<a class="btn pr" href="vendi.html">＋ Vendi un articolo</a><button class="btn se" id="vai-imp">Modifica profilo</button>`
      : `<button class="btn ${segue ? 'se' : 'pr'}" id="segui">${segue ? 'Segui già ✓' : '＋ Segui'}</button><button class="btn se" id="scrivi">${ic('chat')}Scrivi</button>`}</div></section>
   <div class="schede-tab" role="tablist">${tabs.map(([k, t]) => `<button role="tab" data-t="${k}">${t}</button>`).join('')}</div><div id="tab"></div></div>`;
  const ordRiga = (o, ruolo) => { const a = Q.articoliOrdine(o.idOrdine)[0]; return `<a class="ord" href="ordine.html?id=${o.idOrdine}"><img src="${esc(Q.copertina(a.idArticolo))}" alt=""><div style="flex:1;min-width:0"><b>${esc(a.titolo)}</b><div class="muted small">Ordine #${o.idOrdine} · ${dataIt(o.dataOra)} · ${esc(ruolo)}</div></div><div style="text-align:right"><b>${euro(o.totale)}</b><br><span class="stato ${o.stato === 'completato' ? 'accettata' : 'attesa'}">${o.stato}</span></div></a>`; };
  const contenuti = {
    articoli: () => art.length ? `<div class="griglia">${art.map(scheda).join('')}</div>` : vuoto(mio ? 'Non hai ancora pubblicato nulla.' : 'Nessun articolo in vendita.', mio ? '<a class="btn pr" href="vendi.html">Vendi il primo articolo</a>' : ''),
    recensioni: () => recs.length ? recs.map(r => { const o = Q.ordine(r.idOrdine), au = Q.utente(o.idAcquirente); return `<div class="rec"><div style="display:flex;justify-content:space-between;gap:10px"><a href="profilo.html?id=${au.idUtente}"><b>${esc(au.username)}</b></a><span class="voto">${stelle(r.voto)}</span></div><p>${esc(r.testo || '(nessun commento)')}</p><span class="muted small">${dataIt(r.data)} · ${esc(Q.articoliOrdine(o.idOrdine).map(a => a.titolo).join(', '))}</span></div>`; }).join('') : vuoto('Ancora nessuna recensione.'),
    acquisti: () => { const l = Q.acquistiDi(id).sort((a, b) => b.dataOra.localeCompare(a.dataOra)); return l.length ? l.map(o => ordRiga(o, 'acquisto')).join('') : vuoto('Non hai ancora comprato nulla.', '<a class="btn pr" href="catalogo.html">Esplora il catalogo</a>'); },
    vendite: () => { const l = Q.venditeDi(id).sort((a, b) => b.dataOra.localeCompare(a.dataOra)); return l.length ? l.map(o => ordRiga(o, 'venduto a ' + Q.utente(o.idAcquirente).username)).join('') : vuoto('Nessuna vendita per ora.'); },
    impostazioni: () => `<form class="box" id="f-prof" novalidate style="max-width:640px">
      <h2 style="margin-bottom:14px">Il tuo profilo</h2>
      <div class="campo"><label for="p-user">Nome utente</label><input id="p-user" value="${esc(u.username)}" disabled><div class="muted small" style="margin-top:4px">Il nome utente non si può cambiare.</div></div>
      <div class="campo"><label for="p-email">E-mail *</label><input id="p-email" type="email" value="${esc(u.email)}" autocomplete="email"><div class="errore" hidden></div></div>
      <div class="campo"><label for="p-citta">Città</label><input id="p-citta" value="${esc(u.citta || '')}" maxlength="50" autocomplete="address-level2"><div class="errore" hidden></div></div>
      <div class="campo"><label for="p-ind">Indirizzo di spedizione${acq ? ' *' : ''}</label><input id="p-ind" value="${esc(acq ? acq.indirizzoSpedizione : '')}" maxlength="150" autocomplete="street-address" placeholder="Via, numero, CAP, città"><div class="errore" hidden></div></div>
      <div class="campo"><label for="p-bio">Bio da venditore</label><textarea id="p-bio" maxlength="300" placeholder="${ven ? 'Racconta cosa vendi e come spedisci' : 'Disponibile dopo il primo annuncio pubblicato'}" ${ven ? '' : 'disabled'}>${esc(ven && ven.bio || '')}</textarea><div class="errore" hidden></div></div>
      <button class="btn pr">Salva le modifiche</button></form>
      <div class="box" style="max-width:640px;margin-top:16px"><h2>Demo</h2><p style="margin:8px 0">Utenti di prova: <b>giulia.m</b> (venditrice, ma compra anche) e <b>marco_99</b> (acquirente). Per vedere entrambi i lati di offerte e ordini usa «Cambia utente di prova» nel menu in alto.</p>
      <p class="muted small">Tutti i dati sono salvati solo in questo browser. Nessun pagamento è reale.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn se" id="esci-qui">Esci</button><button class="btn pr" id="reset">Azzera la demo</button></div></div>`,
  };
  const apri = k => { $$('.schede-tab button').forEach(b => { b.classList.toggle('on', b.dataset.t === k); b.setAttribute('aria-selected', b.dataset.t === k); }); $('#tab').innerHTML = contenuti[k](); history.replaceState(null, '', location.pathname + location.search + '#' + k); collega(); };
  function collega() {
    const r = $('#reset'); if (r) r.addEventListener('click', () => {
      if (r.dataset.ok) { azzeraDemo(); location.href = 'index.html'; }
      else { r.dataset.ok = 1; r.textContent = 'Conferma: cancella annunci, offerte e ordini creati'; }
    });
    const eq = $('#esci-qui'); if (eq) eq.addEventListener('click', () => { esci(); location.href = 'index.html'; });
    const f = $('#f-prof'); if (!f) return;
    f.addEventListener('submit', e => {
      e.preventDefault();
      const err = (el, msg) => { el.setAttribute('aria-invalid', !!msg); const x = el.parentElement.querySelector('.errore'); x.hidden = !msg; x.textContent = msg || ''; return !msg; };
      const em = $('#p-email').value.trim(), ind = $('#p-ind').value.trim();
      const ok = [
        err($('#p-email'), !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em) ? 'Scrivi un indirizzo e-mail valido.' : db.utenti.some(x => x.idUtente !== id && x.email.toLowerCase() === em.toLowerCase()) ? 'Questa e-mail è già usata da un altro account.' : ''),
        err($('#p-ind'), (acq || ind) && ind.length < 8 ? 'Scrivi via, numero, CAP e città.' : ''),
      ].every(Boolean);
      if (!ok) return;
      OP.aggiornaProfilo(id, { email: em, citta: $('#p-citta').value.trim(), indirizzo: ind, bio: $('#p-bio').value.trim() });
      toast('Profilo aggiornato'); setTimeout(() => location.reload(), 600);
    });
  }
  $$('.schede-tab button').forEach(b => b.addEventListener('click', () => apri(b.dataset.t)));
  const h = location.hash.slice(1);
  apri(contenuti[h] && (mio || ['articoli', 'recensioni'].includes(h)) ? h : (h === 'demo' && mio ? 'impostazioni' : 'articoli'));
  const vi = $('#vai-imp'); if (vi) vi.addEventListener('click', () => { apri('impostazioni'); $('#tab').scrollIntoView({ behavior: 'smooth' }); });
  const s = $('#segui'); if (s) s.addEventListener('click', () => { if (!me) { location.href = linkAccedi(); return; } OP.toggleSegui(me, id); location.reload(); });
  const sc = $('#scrivi'); if (sc) sc.addEventListener('click', () => { if (!me) { location.href = linkAccedi(); return; } const c = OP.apriConversazione(me, id); salva(); location.href = 'messaggi.html?c=' + c; });
  window.dopoPreferito = () => {};
}

/* =============== 9. PREFERITI =============== */
function pPreferiti(m) {
  if (!richiediLogin()) return;
  const me = idUtenteCorrente();
  const disegna = () => {
    const l = Q.preferitiDi(me).sort((a, b) => b.dataAggiunta.localeCompare(a.dataAggiunta)).map(p => Q.articolo(p.idArticolo)).filter(Boolean);
    m.innerHTML = `<div class="wrap"><h1 style="margin:20px 0 4px">I tuoi preferiti</h1><p class="muted" style="margin-bottom:16px">${l.length} articoli salvati. Tocca il cuore per toglierli.</p>
    ${l.length ? `<div class="griglia">${l.map(scheda).join('')}</div>` : vuoto('Non hai ancora salvato nulla. Tocca il ♡ su un articolo per ritrovarlo qui.', '<a class="btn pr" href="catalogo.html">Esplora il catalogo</a>')}</div>`;
  };
  window.dopoPreferito = disegna;
  disegna();
}

/* =============== 10. ACCEDI / ISCRIVITI =============== */
function pAccedi(m) {
  const dopo = param('dopo') || 'index.html';
  const destinazione = /^[a-z]+\.html(\?[\w=&%.-]*)?(#[\w-]*)?$/.test(dopo) && !dopo.startsWith('accedi') ? dopo : 'index.html';
  const vai = id => { cambiaUtente(id); location.href = destinazione; };
  const me = idUtenteCorrente();
  m.innerHTML = `<div class="wrap"><div class="accedi"><div class="in" id="pann"></div>
    <div class="sotto">Demo scolastica: non servono password e i dati restano solo in questo browser.</div></div></div>`;
  const pann = $('#pann');
  const errore = (el, msg) => { el.setAttribute('aria-invalid', !!msg); const e = el.parentElement.querySelector('.errore'); e.hidden = !msg; e.textContent = msg || ''; return !msg; };
  function scelta() {
    pann.innerHTML = `<h1>Iscriviti e vendi i vestiti che non metti più</h1>
      ${me && Q.utente(me) ? `<p class="muted small" style="margin:-12px 0 16px">Ora sei collegato come <b>${esc(Q.utente(me).username)}</b>.</p>` : ''}
      ${UTENTI_PROVA.map(id => { const u = Q.utente(id); return `<button class="scelta" data-u="${id}">${avatar(u, 'pic')}<span>Continua come <b>${esc(u.username)}</b><small>${id === 1 ? 'utente di prova · venditrice (compra anche)' : 'utente di prova · acquirente'}</small></span></button>`; }).join('')}
      <p class="alt">Oppure iscriviti con <button id="v-isc">e-mail</button></p>
      <p class="alt" style="margin-top:6px">Hai già un account? <button id="v-acc">Accedi</button></p>`;
    $$('[data-u]', pann).forEach(b => b.addEventListener('click', () => vai(Number(b.dataset.u))));
    $('#v-isc').addEventListener('click', iscrizione);
    $('#v-acc').addEventListener('click', accesso);
  }
  function iscrizione() {
    pann.innerHTML = `<h1>Crea il tuo account</h1>
      <form id="f" novalidate>
        <div class="campo"><label for="username">Nome utente *</label><input id="username" maxlength="30" autocomplete="username" placeholder="es. luca.rossi"><div class="errore" hidden></div></div>
        <div class="campo"><label for="email">E-mail *</label><input id="email" type="email" maxlength="100" autocomplete="email" placeholder="nome@esempio.it"><div class="errore" hidden></div></div>
        <div class="campo"><label for="citta">Città</label><input id="citta" maxlength="50" autocomplete="address-level2"><div class="errore" hidden></div></div>
        <div class="campo"><label for="indirizzo">Indirizzo di spedizione *</label><input id="indirizzo" maxlength="150" autocomplete="street-address" placeholder="Via, numero, CAP, città"><div class="errore" hidden></div></div>
        <button class="btn pr full">Iscriviti</button>
      </form><p class="alt"><button id="indietro">‹ Torna indietro</button></p>`;
    $('#indietro').addEventListener('click', scelta);
    $('#f').addEventListener('submit', e => {
      e.preventDefault();
      const v = k => $('#' + k).value.trim();
      const u = v('username'), em = v('email');
      const ok = [
        errore($('#username'), !/^[A-Za-z0-9._-]{3,30}$/.test(u) ? 'Da 3 a 30 caratteri: lettere, numeri, punto, trattino.' : db.utenti.some(x => x.username.toLowerCase() === u.toLowerCase()) ? 'Questo nome utente è già usato.' : ''),
        errore($('#email'), !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em) ? 'Scrivi un indirizzo e-mail valido.' : db.utenti.some(x => x.email.toLowerCase() === em.toLowerCase()) ? 'Esiste già un account con questa e-mail.' : ''),
        errore($('#indirizzo'), v('indirizzo').length < 8 ? 'Scrivi via, numero, CAP e città.' : ''),
      ].every(Boolean);
      if (!ok) return;
      vai(OP.registraUtente({ username: u, email: em, citta: v('citta'), indirizzo: v('indirizzo') }));
    });
  }
  function accesso() {
    pann.innerHTML = `<h1>Accedi</h1>
      <form id="f" novalidate><div class="campo"><label for="chi">Nome utente o e-mail</label><input id="chi" autocomplete="username"><div class="errore" hidden></div></div>
      <button class="btn pr full">Accedi</button></form><p class="alt"><button id="indietro">‹ Torna indietro</button></p>`;
    $('#indietro').addEventListener('click', scelta);
    $('#f').addEventListener('submit', e => {
      e.preventDefault();
      const c = $('#chi').value.trim().toLowerCase();
      const u = db.utenti.find(x => x.username.toLowerCase() === c || x.email.toLowerCase() === c);
      if (errore($('#chi'), u ? '' : 'Nessun account trovato. Controlla oppure iscriviti.')) vai(u.idUtente);
    });
  }
  scelta();
}

/* =============== 11. AIUTO =============== */
function pAiuto(m) {
  const sez = [
    ['come-funziona', 'Come funziona', `<ol><li><b>Vendi:</b> fotografa il capo, scegli categoria, taglia, condizioni e prezzo e pubblica. Pubblicare è gratis.</li><li><b>Ricevi offerte e messaggi:</b> chi è interessato può comprare subito, scriverti o proporti un prezzo. Puoi accettare o rifiutare.</li><li><b>Spedisci:</b> quando l'articolo è venduto lo spedisci con il corriere scelto dall'acquirente e segni l'ordine come spedito.</li><li><b>Ricevi i soldi:</b> quando l'acquirente conferma di aver ricevuto il pacco, l'ordine è completato e può lasciarti una recensione.</li></ol>`],
    ['vendere', 'Vendere', `<p>Carica da 1 a 5 foto chiare (la prima è la copertina), scrivi un titolo preciso e indica eventuali difetti. Gli articoli con più foto e una buona descrizione si vendono prima.</p>`],
    ['acquistare', 'Acquistare', `<p>Usa la ricerca e i filtri per taglia, prezzo, condizioni, colore e brand. Salva gli articoli con il cuore per ritrovarli nei Preferiti. Al pagamento scegli punto di ritiro (2,99 €) o domicilio (4,49 €).</p>`],
    ['protezione', 'Protezione acquisti', `<p>A ogni acquisto si aggiunge una piccola quota (0,70 € + 5% del prezzo). Il venditore riceve i soldi solo dopo che hai confermato la consegna: se l'articolo non arriva o non è come descritto, vieni rimborsato.</p>`],
    ['sicurezza', 'Sicurezza e affidabilità', `<p>Paga e comunica sempre dentro ReWear. Controlla le recensioni e la valutazione media del venditore, che viene calcolata dai voti ricevuti.</p>`],
    ['installa', 'Installare l\'app', `<p>ReWear è una <b>PWA</b>: si installa come un'app, con la sua icona, e si apre anche senza internet dopo la prima visita.</p><ul><li><b>Android (Chrome) e PC (Chrome o Edge):</b> premi «Installa l'app» nel menu del profilo o in fondo alla pagina, oppure l'icona di installazione nella barra degli indirizzi.</li><li><b>iPhone e iPad (Safari):</b> tocca <b>Condividi</b> e poi <b>«Aggiungi alla schermata Home»</b>.</li></ul><p class="muted small">L'installazione funziona dal sito online (https) o da un server locale, non aprendo il file con un doppio clic.</p>`],
    ['chi-siamo', 'Chi siamo', `<p>ReWear è un marketplace dove si compra e si vende abbigliamento e oggetti usati: «Compra · Vendi · Ricicla la moda».</p>`],
    ['sostenibilita', 'La sostenibilità', `<p>Ogni capo che passa a una nuova persona è un capo in meno da produrre e da buttare. Comprare usato fa risparmiare e riduce i rifiuti tessili.</p>`],
    ['progetto', 'Il progetto scolastico', `<p>ReWear è il progetto individuale di Informatica (classe 5G) «Progettare un database», tema D: vendita dell'usato. I dati dell'app sono organizzati come le tabelle dello schema E/R: utenti, venditori, acquirenti, articoli, foto, categorie, taglie, marche, colori, offerte, ordini, pagamenti, spedizioni, recensioni, conversazioni e messaggi.</p>`],
    ['privacy', 'Privacy', `<p>Questa è una demo: tutti i dati, compresi quelli che inserisci iscrivendoti, restano solo nel tuo browser e non vengono inviati a nessun server. Puoi cancellarli dal profilo con «Azzera la demo».</p>`],
    ['termini', 'Termini e condizioni', `<p>Demo a scopo didattico. Articoli, utenti, pagamenti e spedizioni sono simulati: non si compra e non si vende nulla davvero.</p>`],
  ];
  m.innerHTML = `<div class="wrap"><div class="briciole"><a href="index.html">Home</a> › Aiuto</div>
    <div class="aiuto"><nav aria-label="Argomenti">${sez.map(s => `<a href="#${s[0]}">${s[1]}</a>`).join('')}</nav>
    <div><h1 style="margin-bottom:22px">Centro assistenza</h1>${sez.map(s => `<section id="${s[0]}"><h2>${s[1]}</h2>${s[2]}</section>`).join('')}</div></div></div>`;
  if (location.hash) { const el = document.getElementById(location.hash.slice(1)); if (el) el.scrollIntoView(); }
}
