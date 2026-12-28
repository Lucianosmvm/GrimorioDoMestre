// Guarda o app no aparelho para abrir sem internet.
// Ao alterar qualquer arquivo, aumente este número para os celulares receberem a versão nova.
const VERSAO = 'grimorio-6';
const ARQS = ['./', 'index.html', 'style.css', 'fonts.css', 'app.js', 'core.js', 'systems.js', 'ui.js', 'fichas.js', 'jogo.js', 'telas.js', 'mapa.js', 'mapa-desenho.js', 'arquivos.js', 'pdf.js', 'pdf-larguras.js', 'exemplo.js', 'livros.dat', 'livro-pdf.js', 'arte.js', 'desenhos.js', 'desenhos-mapa.js', 'caderno.js', 'figuras.js', 'pdfjs.mjs', 'pdfjs-worker.mjs', 'preact.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(ARQS.map((a) => new Request(a, { cache: 'reload' })))).then(() => { if (!self.registration.active) return self.skipWaiting(); return undefined; }));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('grimorio-') && k !== VERSAO).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', (e) => { if (e.data === 'troca') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSAO).then((c) => c.match(e.request, { ignoreSearch: true })).then((r) => r || fetch(e.request)));
});
