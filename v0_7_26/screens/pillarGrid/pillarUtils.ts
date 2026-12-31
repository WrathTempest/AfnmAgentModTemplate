import type { BreakthroughState } from '../../types/breakthrough';
import { initialGrid } from './initialGrid';
import { getBreakthroughQi } from '../../util/getMaxQi';
import { getPillarBonusTileCount } from '../../util/pillarTileLimits';

export const getPillarExpansionCost = (
  gridLength: number,
  tilePool: number,
  flags: Record<string, number>,
): number => {
  const bonusTiles = getPillarBonusTileCount(flags);
  const paidTiles = Math.max(0, gridLength + tilePool - bonusTiles);
  return Math.floor(getBreakthroughQi('pillarCreation', 'Late') * 0.01 * paidTiles);
};

export const isPillarAtMaxSize = (
  gridLength: number,
  tilePool: number,
  flags: Record<string, number>,
): boolean => {
  const maxQi = getBreakthroughQi('pillarCreation', 'Late');
  return getPillarExpansionCost(gridLength, tilePool, flags) > maxQi;
};

export const getMaxAffordablePillarExpansion = (
  gridLength: number,
  tilePool: number,
  flags: Record<string, number>,
  availableQi: number,
  limit = Infinity,
) => {
  let tiles = 0;
  let cost = 0;
  while (tiles < limit && !isPillarAtMaxSize(gridLength, tilePool + tiles, flags)) {
    const nextCost = getPillarExpansionCost(gridLength, tilePool + tiles, flags);
    if (cost + nextCost > availableQi) break;
    cost += nextCost;
    tiles++;
  }
  return { tiles, cost };
};

type Pillar = NonNullable<BreakthroughState['pillarCreation']>;

export const getPillarTileCapacity = (pillar: Pillar, flags: Record<string, number>) => {
  const spent = pillar.expansionQiSpent ?? 0;
  const paid = getMaxAffordablePillarExpansion(
    initialGrid.length,
    0,
    {},
    Number.isFinite(spent) ? spent : 0,
  );
  return initialGrid.length + paid.tiles + getPillarBonusTileCount(flags);
};

export const getPillarTilePool = (pillar: Pillar | undefined, flags: Record<string, number>) =>
  pillar
    ? Math.max(
        0,
        getPillarTileCapacity(pillar, flags) -
          (Array.isArray(pillar.grid) ? pillar.grid.length : 0),
      )
    : 0;

// Old saves tracked only the combined tile count. Replay legal purchases once,
// after the bonus flag has been repaired, then discard the old pool.
export const migratePillarTilePool = (pillar: Pillar, flags: Record<string, number>) => {
  if (pillar.expansionQiSpent === undefined) {
    const placed = Array.isArray(pillar.grid) ? pillar.grid.length : 0;
    const pool = pillar.tilePool ?? 0;
    const total = placed + (Number.isSafeInteger(pool) && pool > 0 ? pool : 0);
    if (placed === 0 && total < initialGrid.length) return false;
    const purchased = total - initialGrid.length - getPillarBonusTileCount(flags);
    pillar.expansionQiSpent = getMaxAffordablePillarExpansion(
      initialGrid.length,
      0,
      {},
      Infinity,
      purchased,
    ).cost;
  } else if (pillar.tilePool === undefined) return false;
  delete pillar.tilePool;
  return true;
};
