import { RootState } from '../../..';
import { DisplayRemoveItemStep } from '../../../../types/event';
import { itemMap } from '../../../../data/items/items';
import { t } from '../../../../util/translation';

/**
 * Pushes a "lost item" log entry (with the item attached so the reward animation crumbles
 * it away) without modifying the inventory. The actual removal is expected to have
 * happened already.
 */
export const handleDisplayRemoveItem = (state: RootState, nextEvent: DisplayRemoveItemStep) => {
  const amount = nextEvent.item.stacks ?? 1;
  const itemName =
    itemMap[nextEvent.item.name]?.displayName ??
    itemMap[nextEvent.item.name]?.name ??
    nextEvent.item.name;
  state.gameEvent.textHistory.push({
    text: nextEvent.text
      ? t(nextEvent.text)
      : t('You lose <num>{amount}</num> <itm>{itemName}</itm>.', { amount, itemName }),
    sfx: 'RemoveItem',
    items: [nextEvent.item],
    isRemove: true,
  });
};
