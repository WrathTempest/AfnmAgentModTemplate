import { describe, expect, it } from 'vitest';
import { transportSwordMap } from '../../data/items/mount/transportSword';
import { zhiwuLeaf } from '../../data/items/mount/zhiwuLeaf';
import { getItemKey } from '../../util/itemMatching';
import { equipItemAction } from '../equipAction';
import playerReducer from './playerSlice';
import inventoryReducer, { addItem, toggleFavoriteItem } from './inventorySlice';

describe('mount swap favorites (issue #13593)', () => {
  it('keeps an unfavorited mount unfavorited when it returns to inventory', () => {
    const zhiwuLeafKey = getItemKey(zhiwuLeaf);
    const transportSword = transportSwordMap.qiCondensation;
    let inventory = inventoryReducer(undefined, addItem({ name: zhiwuLeaf.name, stacks: 1 }));
    inventory = inventoryReducer(inventory, toggleFavoriteItem(zhiwuLeafKey));
    inventory = inventoryReducer(inventory, toggleFavoriteItem(zhiwuLeafKey));
    inventory = inventoryReducer(inventory, addItem({ name: transportSword.name, stacks: 1 }));
    const player = playerReducer(undefined, { type: '@@INIT' }).player;

    inventory = inventoryReducer(
      inventory,
      equipItemAction({
        addToInventory: undefined,
        removeFromInventory: { name: zhiwuLeaf.name, stacks: 1 },
        player,
      }),
    );
    inventory = inventoryReducer(
      inventory,
      equipItemAction({
        addToInventory: { name: zhiwuLeaf.name, stacks: 1 },
        removeFromInventory: { name: transportSword.name, stacks: 1 },
        player,
      }),
    );

    expect(inventory.favoritedItems).not.toContain(zhiwuLeafKey);
    expect(inventory.items.find((item) => item.name === zhiwuLeaf.name)?.stacks).toBe(1);
  });
});
