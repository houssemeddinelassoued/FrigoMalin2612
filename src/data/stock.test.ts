import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { StockItem } from '../domain/types';

const table = vi.hoisted(() => ({
  toArray: vi.fn(),
  add: vi.fn(),
  delete: vi.fn(),
  update: vi.fn(),
}));

vi.mock('./db', () => ({
  db: { stock: table },
}));

import { addStockItem, listStockItems, removeStockItem, updateStockItemStatus } from './stock';

const product: StockItem = {
  id: 'produit-1',
  name: 'Yaourt nature',
  quantity: 4,
  unit: 'pièce',
  expiresOn: '2026-12-12',
  dateKind: 'DLC',
  location: 'frigo',
  status: 'en-stock',
};

describe('accès à l’inventaire', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('liste les produits présents en stockage', async () => {
    table.toArray.mockResolvedValue([product]);

    await expect(listStockItems()).resolves.toEqual([product]);
  });

  it('ajoute un produit dans IndexedDB', async () => {
    await addStockItem(product);

    expect(table.add).toHaveBeenCalledWith(product);
  });

  it('supprime un produit identifié', async () => {
    await removeStockItem(product.id);

    expect(table.delete).toHaveBeenCalledWith(product.id);
  });

  it('change uniquement le statut d’un produit', async () => {
    await updateStockItemStatus(product.id, 'consommé');

    expect(table.update).toHaveBeenCalledWith(product.id, { status: 'consommé' });
  });
});
