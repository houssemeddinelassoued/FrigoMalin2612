import type { DateKind, StockItem, StockLocation, StockUnit } from '../domain/types';
import { db } from './db';

/**
 * Ligne de test : [nom, unité, quantité, lieu, type de date, décalage en jours par rapport à aujourd'hui].
 * Décalage négatif = date dépassée, 0 = aujourd'hui, positif = à venir.
 *
 * Répartition (40 produits) :
 * - 10 DLC dépassées (25 %) ; 6 DDM dépassées (15 %) ; 8 du jour (20 %) ; 16 à venir (40 %).
 */
type SeedRow = readonly [string, StockUnit, number, StockLocation, DateKind, number];

const ROWS: readonly SeedRow[] = [
  // DLC dépassées (à jeter)
  ['Lait entier', 'L', 1, 'frigo', 'DLC', -1],
  ['Filet de poulet', 'g', 500, 'frigo', 'DLC', -2],
  ['Steak haché', 'pièce', 4, 'frigo', 'DLC', -3],
  ['Saumon fumé', 'g', 150, 'frigo', 'DLC', -4],
  ['Crème fraîche', 'ml', 200, 'frigo', 'DLC', -5],
  ['Jambon blanc', 'pièce', 4, 'frigo', 'DLC', -6],
  ['Yaourt nature', 'pièce', 4, 'frigo', 'DLC', -7],
  ['Fromage râpé', 'g', 200, 'frigo', 'DLC', -8],
  ['Crevettes décortiquées', 'g', 300, 'congélateur', 'DLC', -9],
  ['Tofu', 'g', 250, 'frigo', 'DLC', -10],
  // DDM dépassées (encore consommables)
  ['Œufs', 'pièce', 6, 'frigo', 'DDM', -1],
  ['Pâtes', 'g', 500, 'placard', 'DDM', -2],
  ['Riz basmati', 'kg', 1, 'placard', 'DDM', -3],
  ['Confiture de fraises', 'g', 350, 'placard', 'DDM', -4],
  ['Glace vanille', 'ml', 500, 'congélateur', 'DDM', -5],
  ['Sauce tomate', 'g', 700, 'placard', 'DDM', -6],
  // Date du jour
  ['Fromage blanc', 'g', 500, 'frigo', 'DLC', 0],
  ['Jambon cru', 'g', 150, 'frigo', 'DLC', 0],
  ['Lardons', 'g', 200, 'frigo', 'DLC', 0],
  ['Beurre', 'g', 250, 'frigo', 'DDM', 0],
  ['Thon en boîte', 'g', 160, 'placard', 'DDM', 0],
  ['Pain de mie', 'g', 500, 'placard', 'DDM', 0],
  ['Mozzarella', 'g', 125, 'frigo', 'DLC', 0],
  ['Petits pois surgelés', 'g', 450, 'congélateur', 'DDM', 0],
  // À venir
  ['Carottes', 'kg', 1, 'frigo', 'DDM', 1],
  ['Comté', 'g', 250, 'frigo', 'DLC', 2],
  ["Lait d'amande", 'L', 1, 'placard', 'DDM', 3],
  ["Huile d'olive", 'L', 1, 'placard', 'DDM', 4],
  ['Farine', 'kg', 1, 'placard', 'DDM', 5],
  ['Yaourt grec', 'g', 500, 'frigo', 'DLC', 6],
  ['Saucisse de Toulouse', 'g', 400, 'frigo', 'DLC', 7],
  ['Bœuf haché', 'g', 500, 'congélateur', 'DLC', 8],
  ['Filets de cabillaud', 'g', 400, 'congélateur', 'DLC', 9],
  ['Pizza surgelée', 'pièce', 1, 'congélateur', 'DDM', 10],
  ['Pommes', 'kg', 1, 'frigo', 'DDM', 11],
  ['Eau gazeuse', 'L', 6, 'placard', 'DDM', 12],
  ['Café moulu', 'g', 250, 'placard', 'DDM', 13],
  ['Sucre', 'kg', 1, 'placard', 'DDM', 14],
  ['Moutarde', 'g', 200, 'placard', 'DDM', 15],
  ['Miel', 'g', 250, 'placard', 'DDM', 16],
];

/** Formate une date locale en AAAA-MM-JJ, sans passer par UTC (évite le décalage d'un jour). */
function toIsoDay(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Génère les 40 produits de test, datés relativement à `today`. */
export function generateSeedProducts(today: Date = new Date()): StockItem[] {
  return ROWS.map(([name, unit, quantity, location, dateKind, offset], index) => {
    const expires = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);
    return {
      id: `seed-${index + 1}`,
      name,
      quantity,
      unit,
      location,
      dateKind,
      expiresOn: toIsoDay(expires),
      status: 'en-stock',
    };
  });
}

/** Remplit la table avec les produits de test, uniquement si elle est vide. */
export async function seedIfEmpty(): Promise<void> {
  await db.transaction('rw', db.stock, async () => {
    const count = await db.stock.count();
    if (count === 0) {
      await db.stock.bulkAdd(generateSeedProducts());
    }
  });
}
