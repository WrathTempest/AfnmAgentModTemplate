import { describe, expect, it } from 'vitest';
import { getRotatingTokenShopStock } from './getRotatingTokenShopStock';
import type { MarketTokenStock } from '../types/location';

const stock: MarketTokenStock[] = Array.from({ length: 19 }, (_, index) => ({
  item: {
    name: `Reward ${index}`,
    stacks: 1,
  },
  tokenCost: 40,
}));

describe('monthly token shop rotation', () => {
  it('shows only the current offers and stays stable across reloads and catalogue ordering', () => {
    const calendar = { year: 1100, month: 4 };
    const selected = getRotatingTokenShopStock(stock, 8, calendar, 'Tai Kong');
    expect(selected).toHaveLength(8);
    expect(getRotatingTokenShopStock(stock, 8, calendar, 'Tai Kong')).toEqual(selected);
    expect(getRotatingTokenShopStock([...stock].reverse(), 8, calendar, 'Tai Kong')).toEqual(
      selected,
    );
    expect(stock[0].item.name).toBe('Reward 0');
  });

  it('draws eight distinct offers each month and allows repeats between months', () => {
    const draws = Array.from({ length: 12 }, (_, month) =>
      getRotatingTokenShopStock(stock, 8, { year: 1100, month: month + 1 }, 'Tai Kong')
        .map((entry) => entry.item.name),
    );
    for (const names of draws) {
      expect(names).toHaveLength(8);
      expect(new Set(names)).toHaveLength(8);
    }
    expect(draws.some((names, i) => names.some((name) => draws[i + 1]?.includes(name)))).toBe(true);
  });

  it('changes the selection on a new month, including across a year boundary', () => {
    expect(getRotatingTokenShopStock(stock, 8, { year: 1100, month: 12 }, 'Tai Kong')).not.toEqual(
      getRotatingTokenShopStock(stock, 8, { year: 1101, month: 1 }, 'Tai Kong'),
    );
  });

  it('handles an empty catalogue and a catalogue smaller than the offer count', () => {
    expect(getRotatingTokenShopStock([], 8, { year: 0, month: 1 }, 'Tai Kong')).toEqual([]);
    expect(
      getRotatingTokenShopStock(stock.slice(0, 2), 8, { year: 0, month: 1 }, 'Tai Kong'),
    ).toHaveLength(2);
    expect(getRotatingTokenShopStock(stock, 0, { year: 0, month: 1 }, 'Tai Kong')).toEqual([]);
  });
});
