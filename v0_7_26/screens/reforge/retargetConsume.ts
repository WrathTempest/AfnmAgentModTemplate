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
import { PlayerEntity } from '../../types';
import { InventoryItemState, PinnedReforgeItem } from '../../types/reduxState';
import { getItemKey } from '../../util/itemMatching';
import { RetargetUtil } from '../../types/reforge';
import { removeItemsCombined } from '../../util/removeItemsCombined';
import { applyReharmonizeCompleteHooks, replaceEquippedItemInSlots } from './equipmentUpgradeUtils';
import { isPinnedItem, makePinnedReforgeItem } from './reforgePinUtils';

export const retargetConsume = (
  item: RetargetUtil,
  dispatch: AppDispatch,
  inventory: { items: InventoryItemState[]; storage: InventoryItemState[] },
  player: PlayerEntity,
  gameFlags: Record<string, number>,
  favoritedItems: string[] = [],
  pinnedReforgeItems: PinnedReforgeItem[] = [],
) => {
  if (!item || item.item.realm === 'any') return null;

  const previousPin = isPinnedItem(pinnedReforgeItems, item.item, 'retarget')
    ? makePinnedReforgeItem(item.item, 'retarget')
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

  const finalItem = applyReharmonizeCompleteHooks(
    item.item,
    item.costItems,
    item.retargeted,
    gameFlags,
  );
  const wasFavorited = favoritedItems.includes(getItemKey(item.item));
  const replacedCount = replaceEquippedItemInSlots(
    player,
    item.item,
    finalItem,
    wasFavorited,
    dispatch,
    favoritedItems,
  );

  if (replacedCount === 0) {
    dispatch(addItem({ ...finalItem, stacks: 1 }));
    dispatch(removeItem({ ...item.item, stacks: 1 }));
    if (wasFavorited) {
      const newKey = getItemKey(finalItem);
      if (!favoritedItems.includes(newKey)) dispatch(toggleFavoriteItem(newKey));
    }
  }

  if (previousPin) {
    dispatch(removePinnedReforgeItem(previousPin));
    dispatch(addPinnedReforgeItem(makePinnedReforgeItem(finalItem, 'retarget')));
  }

  addMetric(`equipmentReharmonizations/${finalItem.kind}`);
  return finalItem;
};
