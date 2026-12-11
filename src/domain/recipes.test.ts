import { describe, expect, it } from 'vitest';
import type { StockItem, StockUnit } from './types';
import { suggestRecipes } from './recipes';

const today = '2026-12-11';

interface RecipeIngredient {
  name: string;
  quantity: number;
  unit: StockUnit;
}

interface Recipe {
  id: string;
  name: string;
  ingredients: readonly RecipeIngredient[];
}

function stockItem(overrides: Partial<StockItem>): StockItem {
  return {
    id: 'produit-test',
    name: 'Produit test',
    quantity: 1,
    unit: 'pièce',
    expiresOn: '2026-12-11',
    dateKind: 'DLC',
    location: 'frigo',
    status: 'en-stock',
    ...overrides,
  };
}

function recipe(
  id: string,
  name: string,
  ingredients: readonly RecipeIngredient[],
): Recipe {
  return { id, name, ingredients };
}

describe('score des recettes', () => {
  it('classe une recette avec un produit qui expire aujourd’hui avant une recette dont les produits sont éloignés', () => {
    const recettes = [
      recipe('salade', 'Salade', [
        { name: 'Laitue', quantity: 1, unit: 'pièce' },
      ]),
      recipe('yaourt', 'Yaourt aux fruits', [
        { name: 'Yaourt', quantity: 1, unit: 'pièce' },
      ]),
    ];
    const stock = [
      stockItem({ id: 'laitue', name: 'Laitue', expiresOn: '2027-01-10' }),
      stockItem({ id: 'yaourt', name: 'Yaourt', expiresOn: '2026-12-11' }),
    ];

    expect(suggestRecipes(recettes, stock, today).map(({ id }) => id)).toEqual([
      'yaourt',
      'salade',
    ]);
  });

  it('additionne le score des ingrédients proches de leur date', () => {
    const recettes = [
      recipe('omelette', 'Omelette', [
        { name: 'Oeufs', quantity: 2, unit: 'pièce' },
        { name: 'Tomates', quantity: 2, unit: 'pièce' },
      ]),
    ];
    const stock = [
      stockItem({ id: 'oeufs', name: 'Oeufs', quantity: 6, expiresOn: '2026-12-12' }),
      stockItem({ id: 'tomates', name: 'Tomates', quantity: 4, expiresOn: '2026-12-14' }),
    ];

    expect(suggestRecipes(recettes, stock, today)).toHaveLength(1);
  });
});

describe('réalisabilité des recettes', () => {
  it('retourne aucune recette avec un stock vide', () => {
    const recettes = [
      recipe('omelette', 'Omelette', [
        { name: 'Oeufs', quantity: 2, unit: 'pièce' },
      ]),
    ];

    expect(suggestRecipes(recettes, [], today)).toEqual([]);
  });

  it('exclut une recette lorsqu’un ingrédient manque', () => {
    const recettes = [
      recipe('omelette', 'Omelette', [
        { name: 'Oeufs', quantity: 2, unit: 'pièce' },
        { name: 'Beurre', quantity: 1, unit: 'pièce' },
      ]),
    ];
    const stock = [
      stockItem({ id: 'oeufs', name: 'Oeufs', quantity: 6 }),
    ];

    expect(suggestRecipes(recettes, stock, today)).toEqual([]);
  });

  it('exclut une recette lorsque la quantité disponible est insuffisante', () => {
    const recettes = [
      recipe('gouter', 'Goûter', [
        { name: 'Yaourt', quantity: 3, unit: 'pièce' },
      ]),
    ];
    const stock = [
      stockItem({ id: 'yaourt', name: 'Yaourt', quantity: 2 }),
    ];

    expect(suggestRecipes(recettes, stock, today)).toEqual([]);
  });

  it('convertit les masses compatibles', () => {
    const recettes = [
      recipe('soupe', 'Soupe', [
        { name: 'Carottes', quantity: 100, unit: 'g' },
      ]),
    ];
    const stock = [
      stockItem({ id: 'carottes', name: 'Carottes', quantity: 1, unit: 'kg' }),
    ];

    expect(suggestRecipes(recettes, stock, today)).toHaveLength(1);
  });
});

describe('dates et ordre', () => {
  it('exclut un ingrédient dont la DLC est dépassée', () => {
    const recettes = [
      recipe('yaourt', 'Yaourt nature', [
        { name: 'Yaourt', quantity: 1, unit: 'pièce' },
      ]),
    ];
    const stock = [
      stockItem({
        id: 'yaourt',
        name: 'Yaourt',
        quantity: 1,
        expiresOn: '2026-12-10',
        dateKind: 'DLC',
      }),
    ];

    expect(suggestRecipes(recettes, stock, today)).toEqual([]);
  });

  it('considère un produit en DDM dépassée encore disponible', () => {
    const recettes = [
      recipe('riz', 'Riz au lait', [
        { name: 'Riz', quantity: 1, unit: 'pièce' },
      ]),
    ];
    const stock = [
      stockItem({
        id: 'riz',
        name: 'Riz',
        quantity: 1,
        expiresOn: '2026-12-10',
        dateKind: 'DDM',
      }),
    ];

    expect(suggestRecipes(recettes, stock, today)).toHaveLength(1);
  });

  it('préserve l’ordre initial en cas d’égalité de score', () => {
    const recettes = [
      recipe('premiere', 'Première recette', [
        { name: 'Tomates', quantity: 1, unit: 'pièce' },
      ]),
      recipe('seconde', 'Seconde recette', [
        { name: 'Tomates', quantity: 1, unit: 'pièce' },
      ]),
    ];
    const stock = [
      stockItem({ id: 'tomates', name: 'Tomates', quantity: 2 }),
    ];

    expect(suggestRecipes(recettes, stock, today).map(({ id }) => id)).toEqual([
      'premiere',
      'seconde',
    ]);
  });
});
