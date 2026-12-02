/* ReWear – parti comuni dell'interfaccia (intestazione, menu categorie, piè di pagina, schede articolo) */

const euro = v => Number(v).toFixed(2).replace('.', ',') + ' €';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const param = k => new URLSearchParams(location.search).get(k);
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const dataIt = s => { if (!s) return ''; const [d, h] = s.split(' '); const [y, m, g] = d.split('-'); return `${g}/${m}/${y}` + (h ? ' ' + h : ''); };
const stelle = v => '★'.repeat(Math.round(v)) + '☆'.repeat(5 - Math.round(v));
const COND = { 'nuovo con cartellino': 'Nuovo con cartellino', 'ottime': 'Ottime', 'buone': 'Buone', 'discrete': 'Discrete' };
const paginaCorrente = () => (location.pathname.split('/').pop() || 'index.html') + location.search;
const linkAccedi = (dopo = paginaCorrente()) => 'accedi.html?dopo=' + encodeURIComponent(dopo);

/* icone a linee (SVG) */
const P = {
  cerca: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  cuore: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  utente: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  casa: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>',
  piu: '<path d="M12 5v14M5 12h14"/>',
  aiuto: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>',
  scudo: '<path d="M12 3 5 6v6c0 4.4 3 7.6 7 9 4-1.4 7-4.6 7-9V6z"/><path d="m9 12 2 2 4-4"/>',
  giu: '<path d="m6 9 6 6 6-6"/>', destra: '<path d="m9 6 6 6-6 6"/>', chiudi: '<path d="M6 6l12 12M18 6 6 18"/>',
  camera: '<rect x="3" y="6" width="18" height="14" rx="2"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l1.5-2h5L16 6"/>',
  tutti: '<circle cx="6" cy="6" r="1"/><circle cx="12" cy="6" r="1"/><circle cx="18" cy="6" r="1"/><circle cx="6" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="18" cy="12" r="1"/><circle cx="6" cy="18" r="1"/><circle cx="12" cy="18" r="1"/><circle cx="18" cy="18" r="1"/>',
  maglia: '<path d="M8 4 4 7l2 4 2-1v10h8V10l2 1 2-4-4-3c-.5 1.5-2 2.5-4 2.5S8.5 5.5 8 4z"/>',
  scarpa: '<path d="M3 16v-5l4-1 3 3 9 1a2 2 0 0 1 2 2v1H3zM3 19h18"/>',
  borsa: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  orologio: '<circle cx="12" cy="12" r="5"/><path d="M12 10v2l1 1M9 7l1-4h4l1 4M9 17l1 4h4l1-4"/>',
  gioco: '<path d="M8 3h8l-1 5h-6zM7 8h10l2 13H5z"/>',
  divano: '<path d="M4 12V9a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3"/><path d="M3 12h18v5H3zM6 17v2M18 17v2"/>',
  pentola: '<path d="M4 10h16v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"/><path d="M2 10h20M9 6V4M15 6V4"/>',
  joypad: '<path d="M6 8h12a4 4 0 0 1 4 4v1a3 3 0 0 1-5.4 1.8L15 13H9l-1.6 1.8A3 3 0 0 1 2 13v-1a4 4 0 0 1 4-4z"/><path d="M7 10v4M5 12h4M16 11h.01M18 13h.01"/>',
  telefono: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
  cuffie: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
  libro: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/>',
  musica: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  skate: '<path d="M3 13h18"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
  palla: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  esci: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
  pacco: '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
  freccia: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  foto: '<rect x="3" y="5" width="18" height="15" rx="3"/><circle cx="9" cy="11" r="2"/><path d="m21 16-5-5-9 9"/>',
  euro: '<path d="M17 6.5A6.5 6.5 0 1 0 17 17.5M4 10h9M4 14h9"/>',
  foglia: '<path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14z"/><path d="M5 19l7-7"/>',
  stella: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
};
const ic = (n, cls = 'ic') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || P.tutti}</svg>`;
const ICONA_GRUPPO = { 'Abbigliamento': 'maglia', 'Scarpe': 'scarpa', 'Borse': 'borsa', 'Accessori': 'orologio', 'Giocattoli': 'gioco', 'Abbigliamento bambini': 'maglia',
  'Arredamento e decorazioni': 'divano', 'Cucina': 'pentola', 'Videogiochi e console': 'joypad', 'Telefoni': 'telefono', 'Audio e cuffie': 'cuffie',
  'Libri': 'libro', 'Musica': 'musica', 'Skate e monopattini': 'skate', 'Sport di squadra': 'palla' };

const COLORI_AV = ['#E9DDFB,#5B21B6', '#D9E8FF,#1D4ED8', '#DCF1E4,#1E7D4F', '#FBDCE6,#9D2449', '#FFEBD1,#9A4D0C'];
function avatar(u, cls = '') {
  const [b, f] = COLORI_AV[(u.idUtente - 1) % COLORI_AV.length].split(',');
  return `<span class="av ${cls}" style="background:${b};color:${f}" aria-hidden="true">${esc(u.username.slice(0, 2))}</span>`;
}
const LOGO = () => `<a class="logo" href="index.html" aria-label="ReWear, vai alla home"><img src="img/brand/rewear-logo.webp" alt="ReWear – Compra, vendi, ricicla la moda" width="2000" height="667"></a>`;

function intestazione(pagina) {
  const id = idUtenteCorrente(), me = id && Q.utente(id);
  const nl = me ? Q.nonLetti(me.idUtente) : 0;
  const q = esc(param('q') || '');
  const catSel = param('cat') ? Q.percorso(param('cat'))[0] : null;
  const azioni = me ? `
      <a class="ic-btn solo-pc" href="messaggi.html" aria-label="Messaggi">${ic('chat')}${nl ? `<span class="n">${nl}</span>` : ''}</a>
      <a class="ic-btn solo-pc" href="preferiti.html" aria-label="Preferiti">${ic('cuore')}</a>
      <div class="utente" id="utente"><button aria-haspopup="true" aria-expanded="false" aria-label="Menu di ${esc(me.username)}">${avatar(me, 'pic')}${ic('giu')}</button>
        <div class="tendina" role="menu"><div class="chi">Collegato come <b>${esc(me.username)}</b></div>
          <a href="profilo.html" role="menuitem">${ic('utente')}Il mio profilo</a>
          <a href="profilo.html#acquisti" role="menuitem">${ic('pacco')}I miei ordini</a>
          <a href="preferiti.html" role="menuitem">${ic('cuore')}Preferiti</a>
          <a href="messaggi.html" role="menuitem">${ic('chat')}Messaggi${nl ? ` (${nl})` : ''}</a><hr>
          <a href="profilo.html#impostazioni" role="menuitem">${ic('utente')}Impostazioni</a>
          <button class="installa" role="menuitem" hidden>${ic('telefono')}Installa l'app</button><hr>
          <a href="accedi.html" role="menuitem">${ic('utente')}Cambia utente di prova</a>
          <button id="esci" role="menuitem">${ic('esci')}Esci</button></div></div>`
    : `<a class="btn-acc" href="${linkAccedi()}"><span>Iscriviti</span><i></i><span>Accedi</span></a>`;
  document.body.insertAdjacentHTML('afterbegin', `
  <a href="#contenuto" class="sr">Vai al contenuto</a>
  ${navigator.onLine ? '' : '<div class="offline">Sei offline: stai vedendo la copia salvata di ReWear.</div>'}
  <header class="top"><div class="wrap riga">
    ${LOGO()}
    <form class="cerca" action="catalogo.html" role="search">
      <button type="button" class="cat-btn" id="btn-catalogo" aria-haspopup="true">Catalogo ${ic('giu')}</button>
      <label for="q">${ic('cerca')}<span class="sr">Cerca</span><input id="q" name="q" value="${q}" placeholder="Cerca articoli, brand o categorie" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="sugg" aria-autocomplete="list"></label>
      <div class="sugg" id="sugg" role="listbox" hidden></div>
    </form>
    <div class="azioni">${azioni}
      <a class="btn pr pi vendi-top" href="${me ? 'vendi.html' : linkAccedi('vendi.html')}">Vendi subito</a>
      <a class="ic-btn solo-pc" href="aiuto.html" aria-label="Aiuto">${ic('aiuto')}</a></div>
  </div>
  <nav class="cats-bar" aria-label="Categorie"><div class="wrap">
    ${Q.radici().map(c => `<a href="catalogo.html?cat=${c.idCategoria}" data-rad="${c.idCategoria}" class="${catSel && catSel.idCategoria == c.idCategoria ? 'on' : ''}">${esc(c.nome)}</a>`).join('')}
  </div><div class="mega" id="mega" role="dialog" aria-label="Sottocategorie"></div></nav></header>
  <div class="velo" id="velo"></div>`);

  document.body.insertAdjacentHTML('beforeend', `
  <footer class="piede"><div class="wrap">
    <div class="col">
      <div class="marchio">${LOGO()}<p>Il mercatino online dove i vestiti e gli oggetti che non usi più trovano una nuova casa.</p></div>
      <div><h3>ReWear</h3><a href="aiuto.html#chi-siamo">Chi siamo</a><a href="aiuto.html#sostenibilita">La sostenibilità</a><a href="aiuto.html#progetto">Il progetto scolastico</a></div>
      <div><h3>Scopri</h3><a href="aiuto.html#come-funziona">Come funziona</a><a href="aiuto.html#protezione">Protezione acquisti</a><a href="catalogo.html">Catalogo</a></div>
      <div><h3>Assistenza</h3><a href="aiuto.html#vendere">Vendere</a><a href="aiuto.html#acquistare">Acquistare</a><a href="aiuto.html#sicurezza">Sicurezza e affidabilità</a></div>
    </div>
    <div class="fondo"><button class="installa link" hidden>${ic('telefono')} Installa l'app</button><a href="aiuto.html#installa">App per telefono</a><a href="aiuto.html#privacy">Privacy</a><a href="aiuto.html#termini">Termini e condizioni</a><a href="profilo.html#demo">Azzera la demo</a>
      <span class="small" style="margin-left:auto">© 2026 ReWear · Progetto di Informatica, classe 5G · dati e pagamenti simulati</span></div>
  </div></footer>
  <nav class="tabbar" aria-label="Navigazione principale">
    <a href="index.html" class="${pagina === 'home' ? 'on' : ''}">${ic('casa')}Home</a>
    <a href="catalogo.html" class="${pagina === 'catalogo' ? 'on' : ''}">${ic('cerca')}Cerca</a>
    <a href="${me ? 'vendi.html' : linkAccedi('vendi.html')}" class="vendi ${pagina === 'vendi' ? 'on' : ''}"><span class="p">${ic('piu')}</span>Vendi</a>
    <a href="${me ? 'messaggi.html' : linkAccedi('messaggi.html')}" class="${pagina === 'messaggi' ? 'on' : ''}">${ic('chat')}Messaggi${nl ? `<b class="n">${nl}</b>` : ''}</a>
    <a href="${me ? 'profilo.html' : linkAccedi('profilo.html')}" class="${pagina === 'profilo' || pagina === 'accedi' ? 'on' : ''}">${ic('utente')}${me ? 'Profilo' : 'Accedi'}</a>
  </nav>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>`);

  /* menu utente */
  const ut = $('#utente');
  if (ut) {
    const b = $('button', ut);
    b.addEventListener('click', e => { e.stopPropagation(); const a = ut.classList.toggle('aperto'); b.setAttribute('aria-expanded', a); });
    document.addEventListener('click', () => { ut.classList.remove('aperto'); b.setAttribute('aria-expanded', false); });
    $('#esci').addEventListener('click', () => { esci(); location.href = 'index.html'; });
  }
  attivaMega();
  attivaSuggerimenti();
  aggiornaInstalla();
}

/* ---------- suggerimenti della ricerca: brand, categorie e articoli che contengono il testo ---------- */
function attivaSuggerimenti() {
  const q = $('#q'), box = $('#sugg');
  let sel = -1;
  const chiudi = () => { box.hidden = true; q.setAttribute('aria-expanded', false); sel = -1; };
  const evid = (t, w) => esc(t).replace(new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'i'), '<b>$1</b>');
  q.addEventListener('input', () => {
    const w = q.value.trim().toLowerCase();
    if (w.length < 2) return chiudi();
    const cat = db.categorie.filter(c => c.nome.toLowerCase().includes(w)).slice(0, 3)
      .map(c => ({ url: 'catalogo.html?cat=' + c.idCategoria, testo: evid(c.nome, w), sotto: Q.percorso(c.idCategoria).slice(0, -1).map(x => x.nome).join(' › ') || 'Reparto', tipo: 'Categoria' }));
    const mar = db.marche.filter(m => m.nome.toLowerCase().includes(w)).slice(0, 2)
      .map(m => ({ url: 'catalogo.html?marca=' + m.idMarca, testo: evid(m.nome, w), sotto: 'Tutti gli articoli del brand', tipo: 'Brand' }));
    const art = db.articoli.filter(a => a.stato !== 'venduto' && a.titolo.toLowerCase().includes(w)).slice(0, 5)
      .map(a => ({ url: 'articolo.html?id=' + a.idArticolo, testo: evid(a.titolo, w), sotto: euro(a.prezzo), tipo: 'Articolo', img: Q.copertina(a.idArticolo) }));
    const voci = [...cat, ...mar, ...art];
    box.innerHTML = voci.map((v, i) => `<a href="${v.url}" role="option" id="sg${i}">${v.img ? `<img src="${esc(v.img)}" alt="">` : `<span class="sg-ic">${ic(v.tipo === 'Brand' ? 'orologio' : 'tutti')}</span>`}<span><span class="sg-t">${v.testo}</span><span class="sg-s">${esc(v.tipo)} · ${esc(v.sotto)}</span></span></a>`).join('')
      + `<a href="catalogo.html?q=${encodeURIComponent(q.value.trim())}" role="option" id="sg${voci.length}" class="sg-tutti">${ic('cerca')}<span>Cerca «${esc(q.value.trim())}» in tutto il catalogo</span></a>`;
    box.hidden = false; q.setAttribute('aria-expanded', true); sel = -1;
  });
  q.addEventListener('keydown', e => {
    const voci = $$('a', box); if (box.hidden || !voci.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + voci.length) % voci.length; voci.forEach((v, i) => v.classList.toggle('sel', i === sel)); q.setAttribute('aria-activedescendant', voci[sel].id); }
    if (e.key === 'Enter' && sel >= 0) { e.preventDefault(); location.href = voci[sel].getAttribute('href'); }
    if (e.key === 'Escape') chiudi();
  });
  document.addEventListener('click', e => { if (!e.target.closest('.cerca')) chiudi(); });
}

/* ---------- installazione della PWA (Chrome, Edge, Android) ---------- */
let promptInstalla = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); promptInstalla = e; aggiornaInstalla(); });
window.addEventListener('appinstalled', () => { promptInstalla = null; aggiornaInstalla(); if (typeof toast === 'function') toast('ReWear è installata: la trovi tra le tue app'); });
function aggiornaInstalla() {
  const giaApp = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  $$('.installa').forEach(b => {
    b.hidden = !promptInstalla || giaApp;
    if (!b.dataset.ok) { b.dataset.ok = 1; b.addEventListener('click', async () => { if (!promptInstalla) return; promptInstalla.prompt(); await promptInstalla.userChoice; promptInstalla = null; aggiornaInstalla(); }); }
  });
}

/* ---------- menu a tendina delle categorie (3 livelli: reparto › gruppo › sottocategoria) ---------- */
function attivaMega() {
  const mega = $('#mega'), velo = $('#velo');
  const telefono = () => matchMedia('(max-width:820px)').matches;
  let chiudiTimer;
  const voci = g => `<a href="catalogo.html?cat=${g.idCategoria}"><b>Tutti</b></a>` + Q.figlie(g.idCategoria).map(s => `<a href="catalogo.html?cat=${s.idCategoria}">${esc(s.nome)}</a>`).join('');
  function apri(idRad, idGruppo) {
    clearTimeout(chiudiTimer);
    const rad = Q.categoria(idRad), gruppi = Q.figlie(idRad);
    const attivo = idGruppo ? Q.categoria(idGruppo) : gruppi[0];
    if (telefono()) {
      mega.innerHTML = `<div class="wrap"><div class="chiudi-mega"><span>${esc(rad.nome)}</span><button id="x-mega" aria-label="Chiudi">${ic('chiudi')}</button></div>
        <div class="gruppi"><a href="catalogo.html?cat=${rad.idCategoria}">${ic('tutti')}Tutti</a>
        ${gruppi.map(g => `<button data-g="${g.idCategoria}" class="${g === attivo ? 'on' : ''}" aria-expanded="${g === attivo}">${ic(ICONA_GRUPPO[g.nome])}${esc(g.nome)}<span class="fr">${ic(g === attivo ? 'giu' : 'destra')}</span></button>${g === attivo ? `<div class="voci">${voci(g)}</div>` : ''}`).join('')}</div></div>`;
    } else {
      mega.innerHTML = `<div class="wrap"><div class="gruppi"><a href="catalogo.html?cat=${rad.idCategoria}">${ic('tutti')}Tutti</a>
        ${gruppi.map(g => `<a href="catalogo.html?cat=${g.idCategoria}" data-g="${g.idCategoria}" class="${g === attivo ? 'on' : ''}">${ic(ICONA_GRUPPO[g.nome])}${esc(g.nome)}<span class="fr">${ic('destra')}</span></a>`).join('')}</div>
        <div class="voci">${voci(attivo)}</div></div>`;
    }
    mega.classList.add('aperto'); velo.classList.add('on'); mega.dataset.rad = idRad;
    $$('.cats-bar [data-rad]').forEach(a => a.classList.toggle('on', a.dataset.rad == idRad));
    const x = $('#x-mega'); if (x) x.addEventListener('click', chiudi);
  }
  const attivoPagina = ($$('.cats-bar [data-rad].on')[0] || {}).dataset;
  function chiudi() {
    mega.classList.remove('aperto'); velo.classList.remove('on');
    $$('.cats-bar [data-rad]').forEach(a => a.classList.toggle('on', !!attivoPagina && a.dataset.rad === attivoPagina.rad));
  }
  $$('.cats-bar [data-rad]').forEach(a => {
    a.addEventListener('mouseenter', () => { if (!telefono()) apri(a.dataset.rad); });
    a.addEventListener('click', e => { if (telefono() || !mega.classList.contains('aperto')) { e.preventDefault(); apri(a.dataset.rad); } });
  });
  mega.addEventListener('mouseover', e => { const g = e.target.closest('[data-g]'); if (g && !telefono() && !g.classList.contains('on')) apri(mega.dataset.rad, g.dataset.g); });
  mega.addEventListener('click', e => { const g = e.target.closest('button[data-g]'); if (g) apri(mega.dataset.rad, g.dataset.g); });
  $('.top').addEventListener('mouseleave', () => { if (!telefono()) chiudiTimer = setTimeout(chiudi, 250); });
  mega.addEventListener('mouseenter', () => clearTimeout(chiudiTimer));
  velo.addEventListener('click', chiudi);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') chiudi(); });
  $('#btn-catalogo').addEventListener('click', () => mega.classList.contains('aperto') ? chiudi() : apri(Q.radici()[0].idCategoria));
}

function toast(msg) { const t = $('#toast'); if (!t) return; t.textContent = msg; t.classList.add('vis'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('vis'), 2600); }

function scheda(a) {
  const me = idUtenteCorrente();
  const pref = me && Q.isPreferito(me, a.idArticolo), n = Q.numPreferiti(a.idArticolo);
  const t = Q.taglia(a.idTaglia), m = Q.marca(a.idMarca);
  const et = a.stato === 'venduto' ? '<span class="etichetta">Venduto</span>' : a.stato === 'riservato' ? '<span class="etichetta ri">Riservato</span>' : '';
  const det = [t && t.etichetta, COND[a.condizioni]].filter(Boolean).join(' · ');
  const url = `articolo.html?id=${a.idArticolo}`;
  return `<article class="scheda">
    <div class="img">${et}<a href="${url}" tabindex="-1" aria-hidden="true"><img src="${esc(Q.copertina(a.idArticolo))}" alt="" loading="lazy"></a>
      ${a.idVenditore != me ? `<button class="cuore ${pref ? 'on' : ''}" data-pref="${a.idArticolo}" aria-pressed="${!!pref}" aria-label="${pref ? 'Togli dai' : 'Aggiungi ai'} preferiti: ${esc(a.titolo)}">${ic('cuore')}<span>${n}</span></button>` : n ? `<span class="cuore" aria-label="${n} preferiti">${ic('cuore')}<span>${n}</span></span>` : ''}</div>
    <a href="${url}" class="info" aria-label="${esc(a.titolo)}, ${euro(a.prezzo)}"><div class="marca">${esc(m ? m.nome : a.titolo)}</div><div class="det">${esc(det)}</div>
      <div class="pz">${euro(a.prezzo)}</div><div class="pzi">${euro(a.prezzo + protezione(a.prezzo))} <small>incl.</small>${ic('scudo')}</div></a>
  </article>`;
}
/* un solo gestore per tutti i cuori della pagina */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-pref]'); if (!b) return;
  e.preventDefault();
  if (!idUtenteCorrente()) { location.href = linkAccedi(); return; }
  const id = b.dataset.pref, on = OP.togglePreferito(idUtenteCorrente(), id), n = Q.numPreferiti(id);
  $$(`[data-pref="${id}"]`).forEach(x => {
    x.classList.toggle('on', on); x.setAttribute('aria-pressed', on);
    const s = $('span', x); if (x.classList.contains('cuore') && s) s.textContent = n;
  });
  toast(on ? 'Aggiunto ai preferiti' : 'Tolto dai preferiti');
  if (typeof window.dopoPreferito === 'function') window.dopoPreferito();
});

/* PWA: service worker per installazione e uso offline */
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));

/* pagine che richiedono un utente collegato */
function richiediLogin() { if (idUtenteCorrente()) return true; location.replace(linkAccedi()); return false; }

/* avvio di ogni pagina: carica il database, disegna intestazione, poi la pagina */
async function avvia(pagina, disegna) {
  try { await caricaDB(); }
  catch (e) { document.body.innerHTML = `<div class="wrap"><div class="vuoto" style="margin-top:40px">Impossibile caricare i dati. Controlla che la cartella data/ sia completa (deve contenere dati.js).<br><small>${esc(e.message)}</small></div></div>`; return; }
  if (idUtenteCorrente() && !Q.utente(idUtenteCorrente())) esci();
  intestazione(pagina);
  disegna($('#contenuto'));
}
