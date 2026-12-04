/* Cambia la versione quando cambia il contenuto distribuito offline. */
importScripts('./catalogo.js');

const release = '3';
const base = new URL('./', self.location);
const cachePrefix = 'laboratorio-storia-geografia:' + base.pathname + ':';
const offlineActivities = self.LAB_CATALOG.filter(activity => activity.offline && !activity.hidden)
  .map(activity => activity.file);
const revision = [...JSON.stringify(self.LAB_CATALOG)].reduce((hash, character) =>
  (Math.imul(hash, 31) + character.codePointAt(0)) >>> 0, 0).toString(36);
const currentCache = cachePrefix + release + '-' + revision;
const coreAssets = [
  'index.html', 'offline.html', 'manifest.webmanifest', 'catalogo.js', 'prof.webp',
  'assets/catalogo-ui.js', 'assets/copertine.js', 'assets/laboratorio.css',
  'assets/laboratorio.js', 'assets/cronologia.css', 'assets/cronologia.js',
  'assets/icone/laboratorio-192.png', 'assets/icone/laboratorio-512.png',
  'assets/icone/laboratorio-maskable-512.png',
];
const earthAssets = [
  'assets/terra/app.js', 'assets/terra/credits.js', 'assets/terra/geo.js',
  'assets/terra/m01.js', 'assets/terra/m02.js',
  'assets/terra/m03.js', 'assets/terra/media/ande.webp',
  'assets/terra/media/blue-marble.webp', 'assets/terra/media/glossopteris.webp',
  'assets/terra/media/himalaya.webp', 'assets/terra/media/islanda.webp',
  'assets/terra/media/mesosaurus.webp', 'assets/terra/media/moraine.webp',
  'assets/terra/media/paleo-0.webp', 'assets/terra/media/paleo-150.webp',
  'assets/terra/media/paleo-200.webp', 'assets/terra/media/paleo-250.webp',
  'assets/terra/media/paleo-65.webp', 'assets/terra/media/rocce.webp',
  'assets/terra/media/san-andreas.webp', 'assets/terra/media/terra.webp',
  'assets/terra/media/wegener.webp', 'assets/terra/puzzle.js',
  'assets/terra/terra.css', 'assets/terra/ui.js',
];
const allow = new Set([...coreAssets, ...offlineActivities,
  ...(offlineActivities.includes('laboratorio-terra.html') ? earthAssets : [])]);
const urlFor = path => new URL(path, base).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(currentCache);
    try {
      await cache.addAll([...allow].map(path => new Request(urlFor(path), {cache: 'reload'})));
    } catch (error) {
      await caches.delete(currentCache);
      throw error;
    }
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(cachePrefix) && key !== currentCache) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data === 'ACTIVATE_UPDATE') self.skipWaiting();
  if (event.data === 'OFFLINE_ACTIVITIES') event.ports[0]?.postMessage(offlineActivities);
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.cache === 'no-store') return;
  const url = new URL(request.url);
  if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return;
  const path = url.pathname.slice(base.pathname.length) || 'index.html';
  // Le pagine fuori dall'elenco e il pannello docente conservano il normale accesso online.
  if (!allow.has(path)) {
    if (request.mode === 'navigate' && path !== 'gestione.html') {
      event.respondWith(fetch(request, {cache: 'no-store'}).catch(async () =>
        (await caches.open(currentCache)).match(urlFor('offline.html'))));
    }
    return;
  }
  event.respondWith((async () => {
    const cache = await caches.open(currentCache);
    try {
      const response = await fetch(request);
      try {
        if (response.ok && response.type === 'basic' && !url.search) await cache.put(urlFor(path), response.clone());
        if (response.status === 404 || response.status === 410) await cache.delete(urlFor(path));
      } catch {
        // La risposta online resta utilizzabile se il browser ha esaurito lo spazio.
      }
      return response;
    } catch {
      return (await cache.match(urlFor(path))) ||
        (request.mode === 'navigate' ? await cache.match(urlFor('offline.html')) : Response.error());
    }
  })());
});
