import type { StockItem, StockUnit } from './types';

export interface RecipeIngredient {
  name: string;
  quantity: number;
  unit: StockUnit;
}

export interface Recipe {
  id: string;
  name: string;
  ingredients: readonly RecipeIngredient[];
}

export function suggestRecipes(
  recipes: readonly Recipe[],
  stock: readonly StockItem[],
  today: string,
): Recipe[] {
  const scored = recipes.map((recipe, index) => {
    let score = 0;

    for (const ingredient of recipe.ingredients) {
      const matchingStock = stock.filter((item) =>
        item.status === 'en-stock'
        && item.name.trim().toLocaleLowerCase() === ingredient.name.trim().toLocaleLowerCase()
        && (item.dateKind !== 'DLC' || item.expiresOn >= today),
      );

      const availableQuantity = matchingStock.reduce(
        (total, item) => total + convertToUnit(item.quantity, item.unit, ingredient.unit),
        0,
      );

      if (availableQuantity < convertToUnit(ingredient.quantity, ingredient.unit, ingredient.unit)) {
        return null;
      }

      score += 1;

      for (const item of matchingStock) {
        if (item.expiresOn === today) {
          score += 10;
        } else if (item.expiresOn === addIsoDays(today, 1)) {
          score += 7;
        } else if (item.expiresOn >= addIsoDays(today, 2)
          && item.expiresOn <= addIsoDays(today, 3)) {
          score += 4;
        } else if (item.dateKind === 'DDM' && item.expiresOn < today) {
          score += 2;
        }
      }
    }

    return { recipe, score, index };
  });

  return scored
    .filter((entry): entry is { recipe: Recipe; score: number; index: number } => entry !== null)
    .sort((left, right) => right.score - left.score || left.index - right.index)
    .map(({ recipe }) => recipe);
}

function convertToUnit(quantity: number, from: StockUnit, to: StockUnit): number {
  if (from === to) return quantity;
  if (from === 'kg' && to === 'g') return quantity * 1000;
  if (from === 'g' && to === 'kg') return quantity / 1000;
  if (from === 'L' && to === 'ml') return quantity * 1000;
  if (from === 'ml' && to === 'L') return quantity / 1000;
  return 0;
}

function addIsoDays(date: string, days: number): string {
  const [year, month, day] = date.split('-').map(Number);
  let resultYear = year;
  let resultMonth = month;
  let resultDay = day + days;

  while (resultDay > daysInMonth(resultYear, resultMonth)) {
    resultDay -= daysInMonth(resultYear, resultMonth);
    resultMonth += 1;
    if (resultMonth > 12) {
      resultMonth = 1;
      resultYear += 1;
    }
  }

  return `${String(resultYear).padStart(4, '0')}-${String(resultMonth).padStart(2, '0')}-${String(resultDay).padStart(2, '0')}`;
}

function daysInMonth(year: number, month: number): number {
  if (month === 2) {
    const leapYear = year % 400 === 0 || (year % 4 === 0 && year % 100 !== 0);
    return leapYear ? 29 : 28;
  }
  return [4, 6, 9, 11].includes(month) ? 30 : 31;
}
