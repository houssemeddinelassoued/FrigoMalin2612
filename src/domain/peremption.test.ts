import { describe, expect, it } from 'vitest';
import type { StockItem } from './types';
import { getExpiryState, sortByExpiry } from './peremption';

const today = '2026-12-11';

function item(overrides: Partial<StockItem>): StockItem {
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

describe('état d’une DLC', () => {
  it('indique périmé la veille du dépassement, la veille', () => {
    expect(getExpiryState(item({ expiresOn: '2026-12-10' }), today)).toBe('perime');
  });

  it('indique à jeter à la date exacte', () => {
    expect(getExpiryState(item({ expiresOn: '2026-12-11' }), today)).toBe('aujourd-hui');
  });

  it('indique bientôt périmé le lendemain', () => {
    expect(getExpiryState(item({ expiresOn: '2026-12-12' }), today)).toBe('bientot');
  });
});

describe('état d’une DDM', () => {
  it('reste consommable après la date dépassée', () => {
    expect(getExpiryState(item({ dateKind: 'DDM', expiresOn: '2026-12-10' }), today)).toBe('ddm-depassee');
  });

  it('indique aujourd’hui à la date exacte', () => {
    expect(getExpiryState(item({ dateKind: 'DDM', expiresOn: '2026-12-11' }), today)).toBe('aujourd-hui');
  });

  it('indique bientôt périmée le lendemain', () => {
    expect(getExpiryState(item({ dateKind: 'DDM', expiresOn: '2026-12-12' }), today)).toBe('bientot');
  });
});

describe('liste à consommer en priorité', () => {
  it('place les DLC périmées, puis les dates proches, puis les autres', () => {
    const sorted = sortByExpiry([
      item({ id: 'loin', expiresOn: '2027-01-10' }),
      item({ id: 'ddm', dateKind: 'DDM', expiresOn: '2026-12-10' }),
      item({ id: 'aujourdhui', expiresOn: '2026-12-11' }),
      item({ id: 'perime', expiresOn: '2026-12-10' }),
    ], today);

    expect(sorted.map((product) => product.id)).toEqual([
      'perime',
      'aujourdhui',
      'ddm',
      'loin',
    ]);
  });
});
