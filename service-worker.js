// Gestor de Eventos — cache offline.
// Páginas: rede primeiro (pega versão nova), cache se estiver sem internet.
// Demais arquivos: cache primeiro. Troque a VERSAO a cada publicação.
const VERSAO = 'v20b-2026-12-10';
const CACHE = 'gestor-eventos-' + VERSAO;
const ASSETS = ['./', './index.html', './app.html', './termos.html', './privacidade.html', './manifest.webmanifest', './icone-192.png', './icone-512.png', './favicon.svg', './favicon-32.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('gestor-eventos-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  const isPage = e.request.mode === 'navigate' || e.request.destination === 'document';
  if (isPage) {
    e.respondWith(
      fetch(e.request, { cache: 'no-cache' }).then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(url.pathname.endsWith('/') ? './' : e.request, copy)); }
        return res;
      }).catch(() => caches.match(e.request, { ignoreSearch: true })
        .then(h => h || caches.match(url.pathname.indexOf('app') >= 0 ? './app.html' : './index.html')))
    );
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  })));
});
// Toque numa notificação abre o app.
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => {
    const w = ws.find(c => c.url.indexOf('app.html') >= 0);
    return w ? w.focus() : self.clients.openWindow('./app.html');
  }));
});
