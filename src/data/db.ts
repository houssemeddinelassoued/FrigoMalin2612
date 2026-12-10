import Dexie, { type Table } from 'dexie';
import type { StockItem } from '../domain/types';

export class FrigoMalinDB extends Dexie {
  stock!: Table<StockItem, string>;

  constructor() {
    super('frigomalin');
    this.version(1).stores({
      stock: 'id, expiresOn, location, status',
    });
  }
}

export const db = new FrigoMalinDB();
