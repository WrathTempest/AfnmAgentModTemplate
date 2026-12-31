import { getCorruptionName } from './itemCorruption';
import type { ItemDesc } from '../types/item';
import { EnchantmentDesc } from '../types';
import { HarmonyAugment } from '../types/item';
import { InventoryItemState } from '../types/reduxState';
import { itemsMatch } from './itemMatching';

export interface ItemRemoval {
  source: 'inventory' | 'storage';
  item: {
    name: string;
    stacks: number;
    enchantment?: EnchantmentDesc;
    harmonyAugment?: HarmonyAugment;
    attunements?: ItemDesc['attunements'];
    corruption?: ItemDesc['corruption'];
  };
}

// Helper function to remove items from inventory and storage as needed
export const removeItemsCombined = (
  inventory: { items: InventoryItemState[]; storage: InventoryItemState[] },
  item: {
    name: string;
    enchantment?: EnchantmentDesc;
    hiddenPotential?: number;
    harmonyAugment?: HarmonyAugment;
    attunements?: ItemDesc['attunements'];
    corruption?: ItemDesc['corruption'];
  },
  quantity: number,
): ItemRemoval[] => {
  // Find the item in inventory and storage
  const invItem = inventory.items.find((i) => itemsMatch(i, item));
  const storageItem = inventory.storage.find((i) => itemsMatch(i, item));

  const invQty = invItem?.stacks ?? 0;
  const storageQty = storageItem?.stacks ?? 0;

  // Calculate how much to take from each source
  let fromInventory = Math.min(invQty, quantity);
  let fromStorage = Math.min(quantity - fromInventory, storageQty);

  // Create the removal actions for both sources
  const itemsToRemove: ItemRemoval[] = [];

  if (fromInventory > 0) {
    itemsToRemove.push({
      source: 'inventory',
      item: {
        name: item.name,
        stacks: fromInventory,
        enchantment: item.enchantment,
        harmonyAugment: item.harmonyAugment,
        attunements: item.attunements,
        corruption: getCorruptionName(item.corruption),
      },
    });
  }

  if (fromStorage > 0) {
    itemsToRemove.push({
      source: 'storage',
      item: {
        name: item.name,
        stacks: fromStorage,
        enchantment: item.enchantment,
        harmonyAugment: item.harmonyAugment,
        attunements: item.attunements,
        corruption: getCorruptionName(item.corruption),
      },
    });
  }

  return itemsToRemove;
};
