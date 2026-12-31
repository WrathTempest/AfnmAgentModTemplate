import { addMetric } from '../../util/playerMetrics';
import {
  addItem,
  removeItem,
  removeStorageItemBatch,
  toggleFavoriteItem,
} from '../../store/slices/inventorySlice';
import {
  addPinnedReforgeItem,
  removePinnedReforgeItem,
} from '../../store/slices/characterUiPreferencesSlice';
import type { AppDispatch } from '../../store';
import { Item, PlayerEntity } from '../../types';
import { InventoryItemState, PinnedReforgeItem } from '../../types/reduxState';
import { getFullItem } from '../../util/getFullItem';
import { resolveDropHarmonyAugment } from '../../util/harmonyAugment';
import { getItemKey, itemsMatch } from '../../util/itemMatching';
import type { ReforgeItemSource, UpgradeUtil } from '../../types/reforge';
import { removeItemsCombined } from '../../util/removeItemsCombined';
import {
  applyUpgradeCompleteHooks,
  getUpgradeMap,
  replaceEquippedItemInSlots,
} from './equipmentUpgradeUtils';
import { isPinnedItem, makePinnedReforgeItem } from './reforgePinUtils';
import { collectEquippedItems } from './equippedItemUtils';

export interface OwnedUpgradeItem {
  item: Item;
  source: ReforgeItemSource;
}

/** Find the actual upgraded item in inventory or equipment after the consume actions run. */
export const findOwnedUpgradeItem = (
  expectedItem: Item,
  player: PlayerEntity,
  inventoryItems: InventoryItemState[],
  preferredSource: ReforgeItemSource,
): OwnedUpgradeItem | undefined => {
  const equippedItem = collectEquippedItems(
    player,
    (item) => itemsMatch(item, expectedItem),
    () => {},
  )[0]?.item;
  const inventoryItemState = inventoryItems.find(
    (item) => item.stacks > 0 && itemsMatch(item, expectedItem),
  );
  const inventoryItem = inventoryItemState ? getFullItem(inventoryItemState) : undefined;

  const preferredItem = preferredSource === 'equipped' ? equippedItem : inventoryItem;
  if (preferredItem) return { item: preferredItem, source: preferredSource };

  const fallbackSource = preferredSource === 'equipped' ? 'inventory' : 'equipped';
  const fallbackItem = fallbackSource === 'equipped' ? equippedItem : inventoryItem;
  return fallbackItem ? { item: fallbackItem, source: fallbackSource } : undefined;
};

export const upgradeConsume = (
  item: UpgradeUtil,
  dispatch: AppDispatch,
  inventory: { items: InventoryItemState[]; storage: InventoryItemState[] },
  player: PlayerEntity,
  gameFlags: Record<string, number>,
  favoritedItems: string[] = [],
  pinnedReforgeItems: PinnedReforgeItem[] = [],
): Item | null => {
  if (!item || item.item.realm === 'any') return null;

  const previousPin = isPinnedItem(pinnedReforgeItems, item.item, 'upgrade')
    ? makePinnedReforgeItem(item.item, 'upgrade')
    : undefined;

  for (const cost of item.costItems) {
    const removals = removeItemsCombined(inventory, { name: cost.name }, cost.stacks ?? 1);
    for (const removal of removals) {
      if (removal.source === 'inventory') {
        dispatch(removeItem(removal.item));
      } else if (removal.source === 'storage') {
        dispatch(removeStorageItemBatch([removal.item]));
      }
    }
  }

  let finalUpgrade = applyUpgradeCompleteHooks(item.item, item.costItems, item.upgrade, gameFlags);
  const oldKey = getItemKey(item.item);
  const wasFavorited = favoritedItems.includes(oldKey);
  // The same item can be present in inventory and equipped. Only replace an
  // equipped slot when the player chose that equipped entry in the picker.
  const replacedCount =
    item.source === 'equipped'
      ? replaceEquippedItemInSlots(
          player,
          item.item,
          finalUpgrade,
          wasFavorited,
          dispatch,
          favoritedItems,
        )
      : 0;

  if (replacedCount === 0) {
    // Gaining potential can roll a harmony. Resolve it once so the pin and
    // favourite key match the item that inventory stores.
    finalUpgrade = { ...finalUpgrade, harmonyAugment: resolveDropHarmonyAugment(finalUpgrade) };
    dispatch(addItem({ ...finalUpgrade, stacks: 1 }));
    dispatch(removeItem({ ...item.item, stacks: 1 }));
    // Issue #11203: a toggle would re-flip the new key once a prior upgrade added it.
    if (wasFavorited) {
      const newKey = getItemKey(finalUpgrade);
      if (!favoritedItems.includes(newKey)) dispatch(toggleFavoriteItem(newKey));
      if (oldKey !== newKey && favoritedItems.includes(oldKey))
        dispatch(toggleFavoriteItem(oldKey));
    }
  }

  if (previousPin) {
    dispatch(removePinnedReforgeItem(previousPin));
    if (getUpgradeMap()[finalUpgrade.name]) {
      dispatch(addPinnedReforgeItem(makePinnedReforgeItem(finalUpgrade, 'upgrade')));
    }
  }

  addMetric(`equipmentUpgrades/${finalUpgrade.kind}`);
  return finalUpgrade;
};
