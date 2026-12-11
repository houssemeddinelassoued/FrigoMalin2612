import { expect, test } from '@playwright/test';

test('ajoute, affiche puis supprime un produit de l’inventaire', async ({ page }) => {
  await page.goto('/FrigoMalin2612/');

  await expect(page.getByRole('heading', { name: 'Mon inventaire' })).toBeVisible();

  await page.getByRole('button', { name: 'Ajouter un produit' }).click();
  await expect(page.getByRole('heading', { name: 'Ajouter au frigo' })).toBeVisible();

  await page.getByLabel('Nom du produit').fill('Pomme test');
  await page.getByLabel('Date de péremption').fill('2026-12-12');
  await page.getByRole('button', { name: 'Ajouter au frigo' }).click();

  await expect(page.getByRole('heading', { name: 'Pomme test' }).first()).toBeVisible();
  await page.getByRole('button', { name: 'Supprimer Pomme test' }).first().click();
  await expect(page.getByRole('heading', { name: 'Pomme test' })).toHaveCount(0);
});
