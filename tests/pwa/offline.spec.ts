import { expect, test } from '@playwright/test';

test.beforeEach(async ({ context }) => {
  // Aucun accès externe : la frontière Open Food Facts est simulée localement.
  await context.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.origin === 'http://127.0.0.1:4174') {
      if (url.pathname === '/FrigoMalin2612/api/produits/test') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: '{"produit":"réponse API"}',
        });
      } else {
        await route.continue();
      }
    } else if (url.origin === 'https://world.openfoodfacts.org') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: { 'Access-Control-Allow-Origin': '*' },
        body: '{"product":{"product_name":"Produit simulé"}}',
      });
    } else {
      await route.abort();
    }
  });
});

test('installable : manifeste valide et service worker actif', async ({ page }) => {
  await page.goto('/FrigoMalin2612/');
  await page.evaluate(() => navigator.serviceWorker.ready);

  const response = await page.request.get('/FrigoMalin2612/manifest.webmanifest');
  const manifest = await response.json();
  expect(manifest.display).toBe('standalone');
  expect(manifest.scope).toBe('./');
  expect(manifest.icons.map((icon: { sizes: string }) => icon.sizes)).toEqual(
    expect.arrayContaining(['192x192', '512x512']),
  );
  for (const icon of manifest.icons) {
    const file = await page.request.get(`/FrigoMalin2612/${icon.src}`);
    expect(file.ok()).toBe(true);
  }

  const scope = await page.evaluate(async () => (await navigator.serviceWorker.ready).scope);
  expect(scope).toMatch(/\/FrigoMalin2612\/$/);
});

test('se recharge hors ligne et affiche la bannière', async ({ page, context }) => {
  await page.goto('/FrigoMalin2612/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload(); // la page est désormais contrôlée par le service worker
  await expect(page.getByRole('heading', { name: 'Mon inventaire' })).toBeVisible();
  await expect(page.getByText('Vous êtes hors ligne')).toHaveCount(0);

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Mon inventaire' })).toBeVisible();
  await expect(page.getByText('Vous êtes hors ligne')).toBeVisible();

  await context.setOffline(false);
  await expect(page.getByText('Vous êtes hors ligne')).toHaveCount(0);
});

test('conserve un produit créé dans l’inventaire après rechargement hors ligne', async ({ page, context }) => {
  await page.goto('/FrigoMalin2612/');
  await page.getByRole('button', { name: 'Ajouter un produit' }).click();
  await page.getByLabel('Nom du produit').fill('Pomme hors ligne');
  await page.getByLabel('Date de péremption').fill('2099-12-12');
  await page.getByRole('button', { name: 'Ajouter au frigo' }).click();
  await expect(page.getByRole('heading', { name: 'Pomme hors ligne' })).toBeVisible();

  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await expect(page.getByRole('heading', { name: 'Pomme hors ligne' })).toBeVisible();

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Mon inventaire' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Pomme hors ligne' })).toBeVisible();
  await expect(page.getByText('Vous êtes hors ligne')).toBeVisible();
});

test('précache des corps de ressources dont la somme est inférieure à un million d’octets', async ({ page }) => {
  await page.goto('/FrigoMalin2612/');
  await page.evaluate(() => navigator.serviceWorker.ready);

  const resources = await page.evaluate(async () => {
    const result: { url: string; octets: number }[] = [];
    for (const name of await caches.keys()) {
      const cache = await caches.open(name);
      for (const request of await cache.keys()) {
        const response = await cache.match(request);
        if (!response) throw new Error(`Ressource absente du cache : ${request.url}`);
        result.push({ url: new URL(request.url).pathname, octets: (await response.arrayBuffer()).byteLength });
      }
    }
    return result;
  });

  expect(resources.map((resource) => resource.url)).toContain('/FrigoMalin2612/');
  expect(resources.some((resource) => /\/assets\/.*\.js$/.test(resource.url))).toBe(true);
  expect(resources.some((resource) => /\/assets\/.*\.css$/.test(resource.url))).toBe(true);
  const total = resources.reduce((sum, resource) => sum + resource.octets, 0);
  expect(total).toBeGreaterThan(0);
  expect(total, `Taille réelle du précache : ${total} octets`).toBeLessThan(1_000_000);
});

test('ignore les requêtes autres que GET', async ({ page }) => {
  await page.goto('/FrigoMalin2612/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);

  const responsePromise = page.waitForResponse((response) =>
    response.url().endsWith('/FrigoMalin2612/api/produits/test') && response.request().method() === 'POST',
  );
  const bodyPromise = page.evaluate(async () => {
    const response = await fetch('/FrigoMalin2612/api/produits/test', { method: 'POST', body: 'produit=test' });
    return response.json();
  });
  const response = await responsePromise;
  expect(await bodyPromise).toEqual({ produit: 'réponse API' });
  expect(response.fromServiceWorker()).toBe(false);
});

test('ignore les requêtes de provenance externe', async ({ page }) => {
  await page.goto('/FrigoMalin2612/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);

  // Même chemin que le scope, mais sur une autre origine : seul le contrôle
  // d’origine doit empêcher le service worker de traiter cette requête.
  const url = 'https://world.openfoodfacts.org/frigomalin/api/produit.json';
  const responsePromise = page.waitForResponse(url);
  const bodyPromise = page.evaluate(async (address) => {
    const response = await fetch(address);
    return response.json();
  }, url);
  const response = await responsePromise;
  expect(await bodyPromise).toEqual({ product: { product_name: 'Produit simulé' } });
  expect(response.fromServiceWorker()).toBe(false);
});

test('ne met pas en cache les réponses Open Food Facts ni celles des API', async ({ page }) => {
  await page.goto('/FrigoMalin2612/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);

  const urls = [
    'https://world.openfoodfacts.org/api/v2/product/1234567890123.json',
    new URL('/FrigoMalin2612/api/produits/test', page.url()).href,
  ];
  const apiResponse = page.waitForResponse(urls[1]);
  const bodies = await page.evaluate(async (addresses) => {
    return Promise.all(addresses.map(async (address) => {
      const response = await fetch(address);
      if (!response.ok) throw new Error(`Réponse HTTP ${response.status} : ${address}`);
      return response.json();
    }));
  }, urls);
  expect(bodies).toEqual([
    { product: { product_name: 'Produit simulé' } },
    { produit: 'réponse API' },
  ]);
  expect((await apiResponse).fromServiceWorker()).toBe(true);
  const cached = await page.evaluate(async (addresses) => {
    return Promise.all(addresses.map(async (address) => (await caches.match(address)) !== undefined));
  }, urls);
  expect(cached).toEqual([false, false]);
});

test('préserve les caches des autres applications lors de son activation', async ({ page }) => {
  // Le document statique partage l’origine sans lancer l’application ni son SW.
  await page.goto('/FrigoMalin2612/favicon.svg');
  await page.evaluate(async () => {
    for (const name of ['autre-application-v1', 'frigomalin-autre-application']) {
      const cache = await caches.open(name);
      await cache.put('/sentinelle', new Response(`contenu ${name}`));
    }
  });

  await page.goto('/FrigoMalin2612/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  const preserved = await page.evaluate(async () => {
    const names = await caches.keys();
    return Promise.all(['autre-application-v1', 'frigomalin-autre-application'].map(async (name) => {
      if (!names.includes(name)) return null;
      const response = await (await caches.open(name)).match('/sentinelle');
      return response ? response.text() : null;
    }));
  });
  expect(preserved).toEqual([
    'contenu autre-application-v1',
    'contenu frigomalin-autre-application',
  ]);
});

test('isole le cache du scope et préserve les ressources d’un autre scope et du cache historique', async ({ page, context }) => {
  // Aucun worker n'est encore enregistré dans ce contexte. Les caches sont
  // partagés par toute l'origine, pas seulement par le scope du document.
  await page.goto('/FrigoMalin2612/favicon.svg');
  const favicon = await page.evaluate(async () => (await fetch('/FrigoMalin2612/favicon.svg')).text());
  const otherShell = '<!doctype html><title>Autre installation</title><script src="/autre/assets/app.js"></script>';
  const otherScript = 'document.body.textContent = "Autre installation fonctionnelle";';
  const oldShell = '<!doctype html><title>Ancienne installation non attribuable</title>';
  const oldFavicon = '<svg xmlns="http://www.w3.org/2000/svg"><title>Ancien favicon</title></svg>';

  await page.evaluate(async ({ otherShell, otherScript, oldShell, oldFavicon }) => {
    const otherScope = new URL('/autre/', location.origin).href;
    const other = await caches.open(`frigomalin-scope:${encodeURIComponent(otherScope)}:v3`);
    await other.put('/autre/', new Response(otherShell, { headers: { 'Content-Type': 'text/html' } }));
    await other.put('/autre/assets/app.js', new Response(otherScript, { headers: { 'Content-Type': 'text/javascript' } }));

    // Ancien nom réellement utilisé avant le partitionnement par scope.
    // Ces URL peuvent aussi exister dans le cache de la nouvelle installation.
    const legacy = await caches.open('frigomalin-v1');
    await legacy.put('/FrigoMalin2612/', new Response(oldShell, { headers: { 'Content-Type': 'text/html' } }));
    await legacy.put('/FrigoMalin2612/favicon.svg', new Response(oldFavicon, { headers: { 'Content-Type': 'image/svg+xml' } }));
  }, { otherShell, otherScript, oldShell, oldFavicon });

  await page.goto('/FrigoMalin2612/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await expect(page.getByRole('heading', { name: 'Mon inventaire' })).toBeVisible();

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Mon inventaire' })).toBeVisible();
  await expect(page.getByText('Vous êtes hors ligne')).toBeVisible();
  const servedFavicon = await page.evaluate(async () => {
    const response = await fetch('/FrigoMalin2612/favicon.svg');
    return { ok: response.ok, body: await response.text() };
  });
  expect(servedFavicon).toEqual({ ok: true, body: favicon });
  expect(servedFavicon.body).not.toBe(oldFavicon);

  const preserved = await page.evaluate(async () => {
    const otherScope = new URL('/autre/', location.origin).href;
    const entries = [
      { name: `frigomalin-scope:${encodeURIComponent(otherScope)}:v3`, paths: ['/autre/', '/autre/assets/app.js'] },
      { name: 'frigomalin-v1', paths: ['/FrigoMalin2612/', '/FrigoMalin2612/favicon.svg'] },
    ];
    return Promise.all(entries.map(async ({ name, paths }) => {
      if (!(await caches.has(name))) return null;
      const cache = await caches.open(name);
      return Promise.all(paths.map(async (path) => (await cache.match(path))?.text() ?? null));
    }));
  });
  expect(preserved).toEqual([
    [otherShell, otherScript],
    [oldShell, oldFavicon],
  ]);
});
