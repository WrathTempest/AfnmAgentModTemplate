import { InventoryItemState } from '../types/reduxState';
import { getItemKey } from '../util/itemMatching';
import type { ItemDesc } from '../types';

/**
 * Tracks items consumed during a combat. Keyed by getItemKey(item) so that
 * stacks of the same item with different quality/enchantment/hiddenPotential
 * are tracked separately. The `stacks` field on each value is the consumed
 * count for that exact stack identity.
 */
export type PillTracking = Record<string, InventoryItemState>;

const toIdentity = (item: {
  name: string;
  enchantment?: InventoryItemState['enchantment'];
  harmonyAugment?: InventoryItemState['harmonyAugment'];
  hiddenPotential?: number;
  oncePerFight?: boolean;
}): Omit<InventoryItemState, 'stacks'> => ({
  name: item.name,
  enchantment: item.enchantment
    ? { kind: item.enchantment.kind, rarity: item.enchantment.rarity }
    : undefined,
  harmonyAugment: item.harmonyAugment,
  hiddenPotential: item.hiddenPotential,
  oncePerFight: item.oncePerFight,
});

/**
 * Sum consumed counts across all stack identities matching the given item name.
 * Use this for name-based queries (conditions, auto-use filtering).
 */
export const getConsumedCountByName = (
  tracking: PillTracking | undefined,
  itemName: string,
): number => {
  if (!tracking) return 0;
  let total = 0;
  for (const key in tracking) {
    const entry = tracking[key];
    if (entry.name === itemName) total += entry.stacks;
  }
  return total;
};

export const hasConsumedOncePerFight = (
  tracking: PillTracking | undefined,
): boolean => {
  if (!tracking) return false;
  for (const key in tracking) {
    if (tracking[key].oncePerFight) return true;
  }
  return false;
};

/**
 * Get consumed count for a specific stack identity. Use this for per-stack
 * UI accounting (inventory dialogs, quick access).
 */
export const getConsumedCountForStack = (
  tracking: PillTracking | undefined,
  item: ItemDesc | InventoryItemState,
): number => {
  if (!tracking) return 0;
  return tracking[getItemKey(item)]?.stacks ?? 0;
};

/**
 * Returns a new PillTracking with `count` consumptions added against the
 * given item's full identity. The original is not mutated.
 */
export const recordConsumption = (
  tracking: PillTracking | undefined,
  item: InventoryItemState | (ItemDesc & { stacks?: number }),
  count: number,
): PillTracking => {
  const next = { ...(tracking ?? {}) };
  const key = getItemKey(item);
  const existing = next[key];
  next[key] = {
    ...toIdentity(item),
    stacks: (existing?.stacks ?? 0) + count,
  };
  return next;
};

/**
 * Pick which inventory stack to bind a name-only consumption to (e.g. for
 * `consumeInventoryItem` effects or technique `itemCosts`). Lowest augment quality
 * first, then by item key for determinism. Skips stacks fully claimed by
 * previously recorded consumption.
 */
export const pickInventoryStackForName = (
  inventoryItems: InventoryItemState[],
  itemName: string,
  tracking: PillTracking | undefined,
): InventoryItemState | undefined => {
  const candidates = inventoryItems
    .filter((i) => i.name === itemName && i.stacks > 0)
    .sort((a, b) => {
      const qa = a.harmonyAugment?.quality ?? 0;
      const qb = b.harmonyAugment?.quality ?? 0;
      if (qa !== qb) return qa - qb;
      return getItemKey(a).localeCompare(getItemKey(b));
    });

  for (const candidate of candidates) {
    const consumed = getConsumedCountForStack(tracking, candidate);
    if (candidate.stacks - consumed > 0) {
      return candidate;
    }
  }
  return candidates[0];
};
