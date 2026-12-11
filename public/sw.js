// Service worker FrigoMalin : l'application se recharge hors ligne.
// Sans dépendance, et sans chemin figé : le scope vient de l'emplacement du fichier
// (/FrigoMalin2612/ sur GitHub Pages, / en local).
// Changer la version lors d'une modification du service worker.
const CACHE_PREFIX = `frigomalin-scope:${encodeURIComponent(self.registration.scope)}:v`;
const CACHE = `${CACHE_PREFIX}3`;
const BASE = new URL('./', self.location).pathname;
const SHELL = [
  `${BASE}manifest.webmanifest`,
  `${BASE}favicon.svg`,
  `${BASE}icons/apple-touch-icon.png`,
  `${BASE}icons/icon-192.png`,
  `${BASE}icons/icon-512.png`,
  `${BASE}icons/icon-maskable-512.png`,
];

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

async function fetchLocal(path) {
  const response = await fetch(path, { cache: 'reload' });
  const url = new URL(response.url);
  if (!response.ok || url.origin !== self.location.origin || url.pathname !== path) {
    throw new Error(`Impossible de précacher ${path}`);
  }
  return response;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      const page = await fetchLocal(BASE);
      const assets = assetsOf(await page.clone().text());
      await cache.put(BASE, page);
      for (const path of new Set([...SHELL, ...assets])) {
        await cache.put(path, await fetchLocal(path));
      }
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // Les anciens caches sans scope ne peuvent pas être attribués sûrement.
      for (const name of await caches.keys()) {
        if (name.startsWith(CACHE_PREFIX) && /^\d+$/.test(name.slice(CACHE_PREFIX.length)) && name !== CACHE) {
          await caches.delete(name);
        }
      }
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith(BASE)) return;

  // Le routage par hash ne nécessite que la page d'accueil.
  if (request.mode === 'navigate' && (url.pathname === BASE || url.pathname === `${BASE}index.html`)) {
    event.respondWith(fetch(request).catch(async () => (await caches.open(CACHE)).match(BASE)));
    return;
  }

  // Seules les ressources précachées sont servies depuis notre cache ; aucune
  // réponse réseau supplémentaire (notamment une API) n'y est enregistrée.
  event.respondWith(
    caches.open(CACHE).then(async (cache) => (await cache.match(request, { ignoreVary: true })) ?? fetch(request)),
  );
});
