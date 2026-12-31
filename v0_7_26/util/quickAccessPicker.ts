import { Item } from '../types/item';
import { InventoryItemState } from '../types/reduxState';
import { itemsMatch } from './itemMatching';
import { getFullItem } from './getFullItem';

/**
 * Build the list of items that can be selected into a quick-access (or
 * auto-use consumable) slot from the player's inventory, given the names
 * already in other slots.
 *
 * The slot store only persists the item's name, but two stacks in inventory
 * can share a name and still be different items. The most important case is
 * the same recipe crafted with different sublime qualities, which carry
 * distinct `harmonyAugment` payloads and must remain independently slot-able.
 * Matching by `itemsMatch` (full identification: name + enchantment + harmony
 * + hidden potential) preserves that distinction. Matching by name alone
 * would hide every item sharing a name with one already equipped, see issue
 * #7334.
 *
 * The first inventory entry matching each equipped name is treated as the
 * "occupied" identity. The slot storage does not preserve the original
 * inventory reference, so the exact match may be one of several stacks; the
 * caller is expected to handle the resulting tie-break via its UI.
 */
export const getAvailableQuickAccessItems = (
  inventory: InventoryItemState[],
  equippedNames: (string | undefined)[],
  isValid: (e: Item) => boolean,
): Item[] => {
  const equippedItems: InventoryItemState[] = equippedNames
    .filter((name): name is string => name !== undefined)
    .map((name) => inventory.find((i) => i.name === name))
    .filter((e): e is InventoryItemState => e !== undefined);

  return inventory
    .map((e) => getFullItem(e))
    .filter((e) => isValid(e) && !equippedItems.some((equipped) => itemsMatch(equipped, e)));
};
