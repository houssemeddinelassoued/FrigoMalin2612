import type { StockItem, StockStatus } from '../domain/types';
import { db } from './db';

export async function listStockItems(): Promise<StockItem[]> {
  return db.stock.toArray();
}

export async function addStockItem(item: StockItem): Promise<void> {
  await db.stock.add(item);
}

export async function removeStockItem(id: string): Promise<void> {
  await db.stock.delete(id);
}

export async function updateStockItemStatus(
  id: string,
  status: StockStatus,
): Promise<void> {
  await db.stock.update(id, { status });
}
