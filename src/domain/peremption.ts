import type { StockItem } from './types';

export type ExpiryState =
  | 'perime'
  | 'aujourd-hui'
  | 'bientot'
  | 'ddm-depassee'
  | 'ok';

export function getExpiryState(item: StockItem, today: string): ExpiryState {
  if (item.expiresOn < today) {
    return item.dateKind === 'DLC' ? 'perime' : 'ddm-depassee';
  }

  if (item.expiresOn === today) {
    return 'aujourd-hui';
  }

  if (item.expiresOn <= addIsoDays(today, 3)) {
    return 'bientot';
  }

  return 'ok';
}

export function sortByExpiry(items: readonly StockItem[], today: string): StockItem[] {
  const priority: Record<ExpiryState, number> = {
    perime: 0,
    'aujourd-hui': 1,
    bientot: 2,
    'ddm-depassee': 3,
    ok: 4,
  };

  return [...items].sort((left, right) => {
    const stateDifference =
      priority[getExpiryState(left, today)] - priority[getExpiryState(right, today)];
    return stateDifference || left.expiresOn.localeCompare(right.expiresOn);
  });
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
