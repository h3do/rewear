/* ReWear – service worker (generato da _strumenti/crea_sw.js)
   Salva tutti i file dell'app alla prima visita: dopo, l'app si apre anche offline. */
const CACHE = 'rewear-v20261202175853';
const FILES = ['./', 'accedi.html', 'aiuto.html', 'articolo.html', 'catalogo.html', 'css/style.css', 'data/acquirenti.json', 'data/articoli.json', 'data/articolo_colore.json', 'data/categorie.json', 'data/colori.json', 'data/conversazioni.json', 'data/dati.js', 'data/foto_articolo.json', 'data/marche.json', 'data/messaggi.json', 'data/offerte.json', 'data/ordini.json', 'data/pagamenti.json', 'data/partecipa.json', 'data/preferiti.json', 'data/recensioni.json', 'data/segue.json', 'data/spedizioni.json', 'data/taglie.json', 'data/utenti.json', 'data/venditori.json', 'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'img/articoli/a10_1.jpg', 'img/articoli/a10_2.jpg', 'img/articoli/a11_1.jpg', 'img/articoli/a11_2.jpg', 'img/articoli/a12_1.jpg', 'img/articoli/a12_2.jpg', 'img/articoli/a13_1.jpg', 'img/articoli/a13_2.jpg', 'img/articoli/a14_1.jpg', 'img/articoli/a14_2.jpg', 'img/articoli/a15_1.jpg', 'img/articoli/a15_2.jpg', 'img/articoli/a16_1.jpg', 'img/articoli/a16_2.jpg', 'img/articoli/a17_1.jpg', 'img/articoli/a17_2.jpg', 'img/articoli/a18_1.jpg', 'img/articoli/a18_2.jpg', 'img/articoli/a19_1.jpg', 'img/articoli/a19_2.jpg', 'img/articoli/a1_1.jpg', 'img/articoli/a1_2.jpg', 'img/articoli/a20_1.jpg', 'img/articoli/a20_2.jpg', 'img/articoli/a21_1.jpg', 'img/articoli/a21_2.jpg', 'img/articoli/a22_1.jpg', 'img/articoli/a22_2.jpg', 'img/articoli/a23_1.jpg', 'img/articoli/a23_2.jpg', 'img/articoli/a24_1.jpg', 'img/articoli/a24_2.jpg', 'img/articoli/a25_1.jpg', 'img/articoli/a25_2.jpg', 'img/articoli/a26_1.jpg', 'img/articoli/a26_2.jpg', 'img/articoli/a27_1.jpg', 'img/articoli/a27_2.jpg', 'img/articoli/a28_1.jpg', 'img/articoli/a28_2.jpg', 'img/articoli/a29_1.jpg', 'img/articoli/a29_2.jpg', 'img/articoli/a2_1.jpg', 'img/articoli/a2_2.jpg', 'img/articoli/a30_1.jpg', 'img/articoli/a30_2.jpg', 'img/articoli/a3_1.jpg', 'img/articoli/a3_2.jpg', 'img/articoli/a4_1.jpg', 'img/articoli/a4_2.jpg', 'img/articoli/a5_1.jpg', 'img/articoli/a5_2.jpg', 'img/articoli/a6_1.jpg', 'img/articoli/a6_2.jpg', 'img/articoli/a7_1.jpg', 'img/articoli/a7_2.jpg', 'img/articoli/a8_1.jpg', 'img/articoli/a8_2.jpg', 'img/articoli/a9_1.jpg', 'img/articoli/a9_2.jpg', 'img/brand/hero.jpg', 'img/brand/rewear-logo.webp', 'img/screenshots/pc.png', 'img/screenshots/telefono.png', 'img/vuota.svg', 'index.html', 'js/db.js', 'js/pagine.js', 'js/ui.js', 'manifest.webmanifest', 'messaggi.html', 'ordine.html', 'pagamento.html', 'preferiti.html', 'profilo.html', 'vendi.html'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
/* pagine, stile, codice e dati: prima la rete (così gli aggiornamenti arrivano subito), poi la copia salvata se sei offline.
   immagini: prima la copia salvata (più veloce). Le pagine con ?id=... usano la stessa pagina salvata. */
const salva = (req, res) => { if (res.ok) { const copia = res.clone(); caches.open(CACHE).then(c => c.put(req, copia)); } return res; };
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (/\.(jpg|jpeg|png|webp|svg)$/i.test(url.pathname)) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => salva(e.request, res))));
    return;
  }
  e.respondWith(fetch(e.request).then(res => salva(e.request, res))
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
