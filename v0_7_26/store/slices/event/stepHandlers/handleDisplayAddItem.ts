import { RootState } from '../../..';
import { DisplayAddItemStep } from '../../../../types/event';
import { itemMap } from '../../../../data/items/items';
import { t } from '../../../../util/translation';

/**
 * Pushes a "gained item" log entry (with the item attached so the reward animation flies
 * it into the inventory) without modifying the inventory. The actual add is expected to
 * have happened already.
 */
export const handleDisplayAddItem = (state: RootState, nextEvent: DisplayAddItemStep) => {
  const amount = nextEvent.item.stacks ?? 1;
  const itemName =
    itemMap[nextEvent.item.name]?.displayName ??
    itemMap[nextEvent.item.name]?.name ??
    nextEvent.item.name;
  state.gameEvent.textHistory.push({
    text: nextEvent.text
      ? t(nextEvent.text)
      : t('You gain <num>{amount}</num> <itm>{itemName}</itm>', { amount, itemName }),
    sfx: 'TakeItem',
    items: [nextEvent.item],
  });
};
