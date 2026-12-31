import Prando from 'prando';
import type { MarketTokenStock } from '../types/location';
import type { CalendarState } from '../types/reduxState';

export const getRotatingTokenShopStock = (
  stock: MarketTokenStock[],
  stockCount: number,
  calendar: Pick<CalendarState, 'year' | 'month'>,
  shopKey: string,
): MarketTokenStock[] => {
  if (!Number.isSafeInteger(stockCount) || stockCount <= 0 || stock.length === 0) return [];
  const monthIndex = calendar.year * 12 + calendar.month - 1;

  const rng = new Prando(`token-shop:${shopKey}:${monthIndex}`);
  // A stable shuffle makes the rotation independent of catalogue ordering.
  const pool = [...stock].sort((a, b) =>
    a.item.name < b.item.name ? -1 : a.item.name > b.item.name ? 1 : 0,
  );
  for (let i = pool.length - 1; i > 0; i--) {
    const j = rng.nextInt(0, i);
    const entry = pool[i];
    pool[i] = pool[j];
    pool[j] = entry;
  }
  return pool.slice(0, stockCount);
};
