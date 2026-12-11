import { expect, test } from '@playwright/test';

test('installable : manifeste valide et service worker actif', async ({ page }) => {
  await page.goto('/frigomalin/');
  await page.evaluate(() => navigator.serviceWorker.ready);

  const response = await page.request.get('/frigomalin/manifest.webmanifest');
  const manifest = await response.json();
  expect(manifest.display).toBe('standalone');
  expect(manifest.scope).toBe('./');
  expect(manifest.icons.map((icon: { sizes: string }) => icon.sizes)).toEqual(
    expect.arrayContaining(['192x192', '512x512']),
  );
  for (const icon of manifest.icons) {
    const file = await page.request.get(`/frigomalin/${icon.src}`);
    expect(file.ok()).toBe(true);
  }

  const scope = await page.evaluate(async () => (await navigator.serviceWorker.ready).scope);
  expect(scope).toMatch(/\/frigomalin\/$/);
});

test('se recharge hors ligne et affiche la bannière', async ({ page, context }) => {
  await page.goto('/frigomalin/');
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
