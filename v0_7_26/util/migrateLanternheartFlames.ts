import type { RootState } from '../store';
import { lanternheartFlames } from '../data/items/flames/lanternheartFlame';
import type { InventoryItemState } from '../types/reduxState';
import { getItemKey } from './itemMatching';

const lanternheartTierValues: Record<string, number> = {
  I: 1,
  II: 2,
  III: 3,
  IV: 4,
  V: 5,
  VI: 6,
  VII: 7,
  VIII: 8,
  IX: 9,
  X: 10,
};

/** Downgrades saved Lanternheart Flame tiers that are not present in the item catalog. */
export const migrateLanternheartFlames = (
  state: RootState,
): Map<InventoryItemState, string> | undefined => {
  const inventory = state.inventory;
  const highestAvailableFlame = lanternheartFlames[lanternheartFlames.length - 1];
  if (!highestAvailableFlame) return undefined;

  const highestAvailableTier = highestAvailableFlame.name.match(/\(([^)]+)\)$/)?.[1];
  const highestAvailableTierValue = highestAvailableTier
    ? lanternheartTierValues[highestAvailableTier]
    : undefined;
  if (highestAvailableTierValue === undefined) return undefined;

  const getUnavailableTierValue = (name: string): number | undefined => {
    const tier = name.match(/^Lanternheart Flame \(([^)]+)\)$/)?.[1];
    const tierValue = tier ? lanternheartTierValues[tier] : undefined;
    return tierValue !== undefined && tierValue > highestAvailableTierValue ? tierValue : undefined;
  };
  const oldKeys = new Map(
    [...inventory.items, ...inventory.storage]
      .filter((item) => getUnavailableTierValue(item.name) !== undefined)
      .map((item) => [item, getItemKey(item)]),
  );

  let changed = false;
  const seen = new Set<object>();
  const visit = (value: unknown): void => {
    if (!value || typeof value !== 'object' || seen.has(value)) return;
    seen.add(value);

    if ('name' in value && typeof value.name === 'string') {
      if (getUnavailableTierValue(value.name) !== undefined) {
        value.name = highestAvailableFlame.name;
        changed = true;
      }
    }

    for (const child of Object.values(value)) visit(child);
  };

  visit(state);
  return changed ? oldKeys : undefined;
};

/** Updates saved favorite keys after all item migrations have finished. */
export const remapLanternheartFlameFavoriteKeys = (
  state: RootState,
  oldKeys: Map<InventoryItemState, string>,
): void => {
  const inventory = state.inventory;
  const replacements = new Map([...oldKeys].map(([item, oldKey]) => [oldKey, getItemKey(item)]));
  const remap = (keys: string[]) => [...new Set(keys.map((key) => replacements.get(key) ?? key))];
  if (inventory.favoritedItems) inventory.favoritedItems = remap(inventory.favoritedItems);
  if (inventory.favoritedSellItems) {
    inventory.favoritedSellItems = remap(inventory.favoritedSellItems);
  }
};
