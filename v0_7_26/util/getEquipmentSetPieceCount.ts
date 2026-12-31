import type { EquipmentSetBonus, Item } from '../types/item';

/** Realm upgrades occupy the same set piece as the item they upgrade from. */
export const getEquipmentSetPieceCount = (
  set: EquipmentSetBonus,
  equippedItems: readonly Item[],
): number => {
  const equippedNames = new Set<string>();
  for (const item of equippedItems) {
    for (let variant: Item | undefined = item; variant; variant = variant.upgradedFrom) {
      equippedNames.add(variant.name);
    }
  }
  return [...new Set(set.requiredItems)].filter((name) => equippedNames.has(name)).length;
};
