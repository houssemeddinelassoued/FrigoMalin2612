// Service worker FrigoMalin : l'application se recharge hors ligne.
// Sans dépendance, et sans chemin figé : le scope vient de l'emplacement du fichier
// (/frigomalin/ sur GitHub Pages, / en local).
const CACHE = 'frigomalin-v1';
const BASE = new URL('./', self.location).pathname;
const SHELL = [BASE, `${BASE}manifest.webmanifest`, `${BASE}favicon.svg`, `${BASE}icons/icon-192.png`, `${BASE}icons/icon-512.png`];

// Ajoute au précache les fichiers hashés (JS, CSS) que référence index.html.
function assetsOf(html) {
  const found = [];
  for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const url = new URL(match[1], self.location.origin + BASE);
    if (url.origin === self.location.origin && url.pathname.startsWith(`${BASE}assets/`)) {
      found.push(url.pathname);
    }
  }
  return found;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      const page = await fetch(BASE, { cache: 'reload' });
      const assets = assetsOf(await page.clone().text());
      await cache.put(BASE, page);
      await cache.addAll([...SHELL.filter((path) => path !== BASE), ...assets]);
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (name !== CACHE) await caches.delete(name);
      }
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  // Navigation : réseau d'abord (version à jour), page en cache si hors ligne.
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match(BASE)));
    return;
  }

  // Ressources de l'application : cache d'abord, puis réseau.
  event.respondWith(
    caches.match(request).then(
      (cached) =>
        cached ??
        fetch(request).then((response) => {
          if (response.ok && url.pathname.startsWith(BASE)) {
            const copy = response.clone();
            void caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        }),
    ),
  );
});
