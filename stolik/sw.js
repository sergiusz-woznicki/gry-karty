// Działanie bez internetu: z siecią zawsze najnowsza wersja, bez sieci ostatnia zapisana. Obejmuje wszystkie gry w tym katalogu.
const PUDLO = 'stolik-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const pudlo = await caches.open(PUDLO), klucz = e.request.url.split(/[?#]/)[0];
    try { const o = await fetch(e.request.url, { cache: 'no-cache' }); if (o.ok) await pudlo.put(klucz, o.clone()); return o; }
    catch (x) { const z = await pudlo.match(klucz); if (z) return z; throw x; }
  })());
});
// pierwsze wejście omija ten skrypt, więc otwarta strona prosi o zapisanie siebie, a spis gier o zapisanie wszystkich (czego jeszcze nie ma)
self.addEventListener('message', e => e.waitUntil(caches.open(PUDLO).then(async p => { if (!await p.match(e.data)) await p.add(e.data); })));
