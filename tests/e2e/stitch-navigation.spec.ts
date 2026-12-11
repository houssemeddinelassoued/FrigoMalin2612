import { expect, test } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const screens = [
  { file: 'Accueil.html', active: 'Accueil' },
  { file: 'Frigo.html', active: 'Frigo' },
  { file: 'Recettes.html', active: 'Recettes' },
  { file: 'Detail-recette.html', active: 'Recettes' },
  { file: 'Liste-de-courses.html', active: 'Courses' },
];

function screenUrl(file: string): string {
  return pathToFileURL(resolve('stitch-export', file)).href;
}

test.beforeEach(async ({ page }) => {
  await page.route('https://cdn.tailwindcss.com/**', (route) =>
    route.fulfill({ contentType: 'application/javascript', body: 'window.tailwind = {};' }),
  );
  await page.route('https://fonts.googleapis.com/**', (route) => route.abort());
});

test('les écrans principaux partagent une navigation utilisable', async ({ page }) => {
  const styles: string[] = [];
  for (const screen of screens) {
    await page.goto(screenUrl(screen.file), { waitUntil: 'domcontentloaded' });
    const navigation = page.getByRole('navigation', { name: 'Navigation principale' });
    for (const [label, file] of [
      ['Accueil', 'Accueil.html'],
      ['Frigo', 'Frigo.html'],
      ['Recettes', 'Recettes.html'],
      ['Courses', 'Liste-de-courses.html'],
      ['Ajouter un produit', 'Ajouter-un-produit.html'],
    ]) {
      await expect(navigation.getByRole('link', { name: label, exact: true })).toHaveAttribute('href', file);
    }
    await expect(navigation.getByRole('link', { name: screen.active, exact: true })).toHaveAttribute('aria-current', 'page');
    styles.push(await navigation.evaluate((element) => {
      const bar = getComputedStyle(element);
      const action = element.querySelector('.stitch-nav-add');
      if (!action) throw new Error('Action d’ajout absente');
      const button = getComputedStyle(action);
      return [bar.position, bar.backgroundColor, bar.width, button.width, button.height, button.backgroundColor].join('|');
    }));
    await navigation.getByRole('link', { name: 'Ajouter un produit' }).click();
    await expect(page).toHaveURL(screenUrl('Ajouter-un-produit.html'));
  }
  expect(new Set(styles).size).toBe(1);
});

test('le scan est accessible depuis l’ajout et permet de revenir à la saisie', async ({ page }) => {
  await page.goto(screenUrl('Ajouter-un-produit.html'), { waitUntil: 'domcontentloaded' });
  await expect(page.locator('meta[name="viewport"]')).not.toHaveAttribute('content', /user-scalable\s*=\s*no|maximum-scale\s*=\s*1(?:\.0)?(?:,|$)/i);
  await page.getByRole('link', { name: 'Scanner un code-barres' }).click();
  await expect(page).toHaveURL(screenUrl('Scanner-un-code-barres.html'));
  await page.getByRole('link', { name: 'Saisir le produit manuellement' }).click();
  await expect(page).toHaveURL(screenUrl('Ajouter-un-produit.html'));
});

test('le thème du scanner est chargé sans erreur de syntaxe', async ({ page }) => {
  await page.goto(screenUrl('Scanner-un-code-barres.html'), { waitUntil: 'domcontentloaded' });
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'tailwind')?.config?.theme?.extend?.colors?.primary)).toBe('#316342');
});
