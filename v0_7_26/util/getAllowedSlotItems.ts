import { breakthroughMap } from '../data/breakthroughs/breakthroughs';
import { BreakthroughAllowedSlotItems, Realm } from '../types';

/**
 * Aggregates allowed slot items from all breakthroughs for a given realm.
 * This collects allowedSlotItems from ALL breakthroughs in the realm,
 * including any added by mods via the ModAPI.
 *
 * @param realm - The realm to get allowed items for
 * @returns A BreakthroughAllowedSlotItems object with all unique item names for each slot
 */
export function getAllowedSlotItems(realm: Realm): BreakthroughAllowedSlotItems {
  const breakthroughs = breakthroughMap[realm];
  const result: BreakthroughAllowedSlotItems = {};

  for (const breakthrough of breakthroughs) {
    if (!breakthrough.allowedSlotItems) continue;

    if (breakthrough.allowedSlotItems.awakeningPill) {
      result.awakeningPill = [
        ...new Set([
          ...(result.awakeningPill ?? []),
          ...breakthrough.allowedSlotItems.awakeningPill,
        ]),
      ];
    }

    // Aggregate meridian opening items
    if (breakthrough.allowedSlotItems.minorMeridian) {
      result.minorMeridian = [
        ...new Set([
          ...(result.minorMeridian ?? []),
          ...breakthrough.allowedSlotItems.minorMeridian,
        ]),
      ];
    }

    // Aggregate vessel items
    if (breakthrough.allowedSlotItems.vessel) {
      result.vessel = [
        ...new Set([...(result.vessel ?? []), ...breakthrough.allowedSlotItems.vessel]),
      ];
    }
  }

  return result;
}

/**
 * Hook-friendly version that creates a stable reference for allowed slot items.
 * Use this in React components to avoid unnecessary re-renders.
 */
export function getAllowedSlotItemNames(
  realm: Realm,
  slot: keyof BreakthroughAllowedSlotItems,
): string[] {
  const allowedItems = getAllowedSlotItems(realm);
  return allowedItems[slot] ?? [];
}
