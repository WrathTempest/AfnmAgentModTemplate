import Prando from 'prando';
import { RootState } from '../../..';
import { DropItemStep } from '../../../../types/event';
import { rarities, Rarity } from '../../../../types/rarity';
import { evalExpWithCatch } from '../../../../util/evalExpNoFloor';
import { getFullItem } from '../../../../util/getFullItem';
import { t } from '../../../../util/translation';
import { doAddItem } from '../../inventorySlice';
import type { HistoryItem } from '../../../../types/reduxState';
import { itemMap } from '../../../../data/items/items';
import { modHooksRegistry } from '../../../../mod/modHooks';
import { ItemDesc } from '../../../../types/item';

export const handleDropItem = (
  state: RootState,
  nextEvent: DropItemStep,
  flags: Record<string, number>,
) => {
  const rng = new Prando();
  const dropItemCount = evalExpWithCatch(nextEvent.count, flags, 1);

  const dropItemPool = nextEvent.items.filter((e) => {
    const actualItem = getFullItem(e.item);
    if (actualItem?.kind === 'trophy') {
      if (
        state.inventory.items.find((e) => e.name === actualItem.name) ||
        state.inventory.storage?.find((e) => e.name === actualItem.name)
      ) {
        return false;
      }
    }
    return true;
  });
  const dropItemCounts: Record<string, number> = {};

  const weights = dropItemPool.map((e) => {
    const fullItem = getFullItem(e.item);
    const rarity = fullItem?.rarity as Rarity | undefined;
    return rarity ? rarities.length - rarities.indexOf(rarity) : 3;
  });
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);

  for (let i = 0; i < dropItemCount; i++) {
    let roll = rng.next() * totalWeight;
    let selectedIndex = 0;
    for (let j = 0; j < weights.length; j++) {
      roll -= weights[j];
      if (roll <= 0) {
        selectedIndex = j;
        break;
      }
    }
    const selectedDrop = dropItemPool[selectedIndex];
    dropItemCounts[selectedDrop.item.name] = (dropItemCounts[selectedDrop.item.name] ?? 0) + 1;
  }

  const hooks = modHooksRegistry.getHooks();

  const addEntry: HistoryItem = {
    text: '',
    sfx: 'TakeItem',
    items: [],
  };

  for (const drop of dropItemPool) {
    const rawAmount = dropItemCounts[drop.item.name] ?? 0;
    if (!rawAmount) {
      continue;
    }

    let itemToAdd: ItemDesc & { stacks: number } = { ...drop.item, stacks: rawAmount };
    hooks.onEventDropItem.forEach((interceptor) => {
      const result = interceptor(itemToAdd, nextEvent, flags);
      itemToAdd = { ...result, stacks: result.stacks ?? itemToAdd.stacks };
    });

    if (itemToAdd.stacks <= 0) {
      continue;
    }

    doAddItem(state.inventory, itemToAdd);
    if (addEntry.text) {
      addEntry.text += '<br/>';
    }
    addEntry.text += t('You gain <num>{amount}</num> <itm>{itemName}</itm>.', {
      amount: itemToAdd.stacks,
      itemName:
        itemMap[itemToAdd.name]?.displayName ?? itemMap[itemToAdd.name]?.name ?? itemToAdd.name,
    });
    addEntry.items!.push(itemToAdd);
  }

  if (addEntry.items!.length > 0) {
    state.gameEvent.textHistory.push(addEntry);
  }
};
