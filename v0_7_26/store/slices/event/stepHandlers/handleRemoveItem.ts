import { RootState } from '../../..';
import { itemMap } from '../../../../data/items/items';
import { RemoveItemStep } from '../../../../types/event';
import { evalExpWithCatch } from '../../../../util/evalExpNoFloor';
import { t } from '../../../../util/translation';
import type { HistoryItem } from '../../../../types/reduxState';
import { doRemoveItem, doRemoveStorageItemBatch } from '../../inventorySlice';
import { matchesItemDescription } from '../../../../util/itemMatching';

export const handleRemoveItem = (
  state: RootState,
  nextEvent: RemoveItemStep,
  flags: Record<string, number>,
) => {
  let removeItemAmount = evalExpWithCatch(nextEvent.amount, flags, 1);
  const removeItemPriority = [nextEvent.item];
  if (nextEvent.alternates) {
    removeItemPriority.push(...nextEvent.alternates);
  }

  const removeEntry: HistoryItem = {
    text: '',
    sfx: 'RemoveItem',
    items: [],
    isRemove: true,
  };

  for (const item of removeItemPriority) {
    const source = nextEvent.fromStorage ? state.inventory.storage : state.inventory.items;
    const existing = source.find(
      (e) =>
        matchesItemDescription(e, item) &&
        (!item.harmonyAugment ||
          ((e.harmonyAugment?.quality ?? 0) === (item.harmonyAugment?.quality ?? 0) &&
            e.harmonyAugment?.type === item.harmonyAugment?.type)) &&
        (!item.hiddenPotential || (e.hiddenPotential ?? 0) === (item.hiddenPotential ?? 0)),
    );
    const stacks = Math.min(existing?.stacks ?? 0, removeItemAmount);

    if (stacks === 0) {
      continue;
    }

    const itemToRemove = { ...existing!, stacks: stacks };
    if (nextEvent.fromStorage) {
      doRemoveStorageItemBatch(state.inventory, [itemToRemove]);
    } else {
      doRemoveItem(state.inventory, itemToRemove);
    }

    if (removeEntry.text) {
      removeEntry.text += '<br/>';
    }
    removeEntry.text += t('You lose <num>{stacks}</num> <itm>{itemName}</itm>.', {
      stacks,
      itemName: itemMap[item.name]?.displayName ?? itemMap[item.name]?.name ?? item.name,
    });
    removeEntry.items!.push(itemToRemove);

    removeItemAmount -= stacks;

    if (removeItemAmount <= 0) {
      break;
    }
  }

  if (removeEntry.items!.length > 0) {
    state.gameEvent.textHistory.push(removeEntry);
  }
};
