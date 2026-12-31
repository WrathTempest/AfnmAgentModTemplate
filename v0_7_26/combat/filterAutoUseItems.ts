import type { AutoUseItem } from '../types/entity';
import { ItemDesc } from '../types';
import { PillTracking } from './pillTracking';

/**
 * Extract the item name from an auto-use slot, handling both old string format
 * and new AutoUseItem format for backwards compatibility.
 */
export function getAutoUseItemName(
  autoUseSlot: AutoUseItem | string | undefined,
): string | undefined {
  if (!autoUseSlot) return undefined;
  if (typeof autoUseSlot === 'string') return autoUseSlot;
  return autoUseSlot.item;
}

/**
 * Filters autoUseItems to only include items that have available stacks.
 * Accounts for:
 * - Items that don't exist in inventory
 * - Items with 0 stacks
 * - Duplicate entries in the list (each entry "claims" a stack)
 * - Items already consumed this combat (via pillTracking)
 * - Items with unmet conditions (conditions are NOT evaluated here - done at use time)
 *
 * Preserves the AutoUseItem structure for items that pass the filter.
 *
 * @param autoUseItems - The list of auto-use items (new AutoUseItem format or legacy string format)
 * @param inventoryItems - The player's inventory items
 * @param pillTracking - Optional tracking of items already consumed this combat
 * @returns Filtered list of auto-use items (AutoUseItem format or string) that have available stacks
 */
export function filterAutoUseItems(
  autoUseItems: (AutoUseItem | string | undefined)[] | undefined,
  inventoryItems: ItemDesc[],
  pillTracking?: PillTracking,
): (AutoUseItem | string)[] {
  if (!autoUseItems) {
    return [];
  }

  const usedCounts: Record<string, number> = {};
  if (pillTracking) {
    for (const key in pillTracking) {
      const entry = pillTracking[key];
      usedCounts[entry.name] = (usedCounts[entry.name] ?? 0) + entry.stacks;
    }
  }

  return autoUseItems.filter((slot): slot is AutoUseItem | string => {
    const itemName = getAutoUseItemName(slot);
    if (!itemName) {
      return false;
    }

    const availableStacks = inventoryItems
      .filter((i) => i.name === itemName)
      .reduce((sum, i) => sum + (i.stacks ?? 0), 0);
    const alreadyClaimed = usedCounts[itemName] ?? 0;

    if (availableStacks > alreadyClaimed) {
      // Claim this stack for subsequent items in the list
      usedCounts[itemName] = alreadyClaimed + 1;
      return true;
    }

    return false;
  });
}

