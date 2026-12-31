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
import { getItemKey } from '../../util/itemMatching';
import { PotentialUtil } from '../../types/reforge';
import { removeItemsCombined } from '../../util/removeItemsCombined';
import { applyReforgeCompleteHooks, replaceEquippedItemInSlots } from './equipmentUpgradeUtils';
import { isPinnedItem, makePinnedReforgeItem } from './reforgePinUtils';

export const potentialConsume = (
  item: PotentialUtil,
  dispatch: AppDispatch,
  inventory: { items: InventoryItemState[]; storage: InventoryItemState[] },
  player: PlayerEntity,
  gameFlags: Record<string, number>,
  favoritedItems: string[] = [],
  pinnedReforgeItems: PinnedReforgeItem[] = [],
): Item | null => {
  if (!item || item.item.realm === 'any') return null;

  const previousPin = isPinnedItem(pinnedReforgeItems, item.item, 'reforge')
    ? makePinnedReforgeItem(item.item, 'reforge')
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

  const finalReforge = applyReforgeCompleteHooks(
    item.item,
    item.costItems,
    item.potentialUnlocked,
    gameFlags,
  );
  const wasFavorited = favoritedItems.includes(getItemKey(item.item));
  const replacedCount = replaceEquippedItemInSlots(
    player,
    item.item,
    finalReforge,
    wasFavorited,
    dispatch,
    favoritedItems,
  );

  if (replacedCount === 0) {
    dispatch(addItem({ ...finalReforge, stacks: 1 }));
    dispatch(removeItem({ ...item.item, stacks: 1 }));
    if (wasFavorited) {
      const newKey = getItemKey(finalReforge);
      if (!favoritedItems.includes(newKey)) dispatch(toggleFavoriteItem(newKey));
    }
  }

  if (previousPin) {
    dispatch(removePinnedReforgeItem(previousPin));
    if ((finalReforge.hiddenPotential ?? 0) > 0) {
      dispatch(addPinnedReforgeItem(makePinnedReforgeItem(finalReforge, 'reforge')));
    }
  }

  addMetric(`equipmentPotentialUnlocks/${finalReforge.kind}`);
  return finalReforge;
};
