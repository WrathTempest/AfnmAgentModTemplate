import {
  getPillarTileCapacity,
  getMaxAffordablePillarExpansion,
} from '../screens/pillarGrid/pillarUtils';
import { createAction } from '@reduxjs/toolkit';
import type { BreakthroughSliceState, InventoryItemState } from '../types/reduxState';
import { itemMap } from '../data/items/items';
import { getItemKey } from '../util/itemMatching';

type Pillar = NonNullable<BreakthroughSliceState['pillarCreation']>;
type Layout = Pick<Pillar, 'grid' | 'shards'>;
type Transfer = { name: string; stacks: number };

export const pillarBoardEdited = createAction<{
  pillar: Pillar;
  consumed: Transfer[];
  returned: Transfer[];
}>('breakthrough/pillarBoardEdited');

export function planPillarBoardEdit(
  pillar: Pillar,
  items: InventoryItemState[],
  layout: Layout,
  flags: Record<string, number>,
  skipMissing = false,
) {
  const capacity = getPillarTileCapacity(pillar, flags);
  // An oversized legacy board may shed shards and tiles, but cannot add or
  // rearrange them until it fits. Excess tiles yield no spendable credit.
  if (layout.grid.length > capacity) {
    if (!Array.isArray(pillar.grid) || layout.grid.length > pillar.grid.length) return;
    if (layout.grid.some((cell) => !pillar.grid.includes(cell))) return;
    if (layout.shards.some((shard) => !pillar.shards.includes(shard))) return;
  }

  // Match the exact inventory identity and stack used by removeItemBatch.
  const inventory = new Map<string, number>();
  for (const item of items) {
    if (
      itemMap[item.name]?.kind === 'pillar_shard' &&
      getItemKey(item) === getItemKey({ name: item.name })
    ) {
      inventory.set(item.name, Number.isSafeInteger(item.stacks) ? item.stacks : 0);
    }
  }
  const surplus = new Map<string, number>();
  for (const { shard } of Array.isArray(pillar.shards) ? pillar.shards : [])
    surplus.set(shard, (surplus.get(shard) ?? 0) + 1);
  const shards: Pillar['shards'] = [];
  for (const placement of layout.shards) {
    const name = placement.shard;
    const remaining = surplus.get(name) ?? 0;
    const owned = inventory.get(name) ?? 0;
    if (remaining + owned <= 0) {
      if (skipMissing) continue;
      return;
    }
    surplus.set(name, remaining - 1);
    shards.push(placement);
  }
  const consumed: Transfer[] = [];
  const returned: Transfer[] = [];
  for (const [name, stacks] of surplus) {
    if (stacks > 0) returned.push({ name, stacks });
    if (stacks < 0) consumed.push({ name, stacks: -stacks });
  }
  return pillarBoardEdited({
    pillar: { ...pillar, grid: layout.grid, shards },
    consumed,
    returned,
  });
}

export const pillarExpanded = createAction<number>('breakthrough/pillarExpanded');

export function planPillarExpansion(
  pillar: Pillar,
  flags: Record<string, number>,
  availableQi: number,
  mode: 'one' | 'max',
) {
  if (!Number.isFinite(availableQi)) return;
  const capacity = getPillarTileCapacity(pillar, flags);
  const { cost } = getMaxAffordablePillarExpansion(
    capacity,
    0,
    flags,
    availableQi,
    mode === 'one' ? 1 : Infinity,
  );
  if (cost > 0) return pillarExpanded(cost);
}
