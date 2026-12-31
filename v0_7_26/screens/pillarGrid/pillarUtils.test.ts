import { describe, expect, it } from 'vitest';
import { initialGrid } from './initialGrid';
import {
  getPillarTilePool,
  migratePillarTilePool,
  getPillarExpansionCost,
  isPillarAtMaxSize,
} from './pillarUtils';

describe('pillar expansion capacity bonuses', () => {
  it('does not charge for bonus tiles when calculating expansion cost', () => {
    expect(getPillarExpansionCost(25, 4, { bonusTiles: 4 })).toBe(
      getPillarExpansionCost(25, 0, {}),
    );
  });

  it('uses the same paid capacity for the maximum-size check', () => {
    expect(isPillarAtMaxSize(25, 4, { bonusTiles: 4 })).toBe(isPillarAtMaxSize(25, 0, {}));
  });

  it('never produces a negative cost when bonus capacity exceeds current capacity', () => {
    expect(getPillarExpansionCost(0, 0, { bonusTiles: 4 })).toBe(0);
  });
});

it('converts old placed and spare tiles once and excludes bonuses from purchases', () => {
  const pillar = { grid: [...initialGrid, '3-0'], shards: [], activatedShards: [], tilePool: 3 };
  const flags = { bonusTiles: 3 };
  expect(migratePillarTilePool(pillar, flags)).toBe(true);
  expect(pillar).toEqual(
    expect.objectContaining({
      expansionQiSpent: getPillarExpansionCost(initialGrid.length, 0, {}),
    }),
  );
  expect(pillar).not.toHaveProperty('tilePool');
  expect(getPillarTilePool(pillar, flags)).toBe(3);
  expect(migratePillarTilePool(pillar, flags)).toBe(false);
  expect(getPillarTilePool({ ...pillar, grid: [] }, flags)).toBe(initialGrid.length + 4);
});

it('caps legacy tile totals at the last legal purchase', () => {
  const pillar = { grid: [], shards: [], activatedShards: [], tilePool: 10000 };
  migratePillarTilePool(pillar, {});
  const tiles = getPillarTilePool(pillar, {});
  expect(isPillarAtMaxSize(tiles, 0, {})).toBe(true);
  expect(isPillarAtMaxSize(tiles - 1, 0, {})).toBe(false);
});
