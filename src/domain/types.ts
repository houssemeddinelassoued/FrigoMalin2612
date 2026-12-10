/** DLC : date limite de consommation (à jeter après dépassement). DDM : date de durabilité minimale (encore consommable après dépassement). */
export type DateKind = 'DLC' | 'DDM';

export type StockUnit = 'pièce' | 'g' | 'kg' | 'ml' | 'L';

export type StockLocation = 'frigo' | 'congélateur' | 'placard';

export type StockStatus = 'en-stock' | 'consommé' | 'jeté';

export interface StockItem {
  id: string;
  name: string;
  barcode?: string;
  quantity: number;
  unit: StockUnit;
  /** Date au format ISO 8601 (AAAA-MM-JJ). */
  expiresOn: string;
  dateKind: DateKind;
  location: StockLocation;
  status: StockStatus;
}
