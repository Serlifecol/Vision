// Sube el número cuando cambies archivos, para que el celular tome la versión nueva.
const V = 'vision-15';
const F = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png',
  ...['salud','mente','relaciones','dinero','negocio','aprender','habitos','disfrutar'].map(n => `./img/${n}.jpg`)];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
// Primero la red; sin internet, la copia guardada.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
