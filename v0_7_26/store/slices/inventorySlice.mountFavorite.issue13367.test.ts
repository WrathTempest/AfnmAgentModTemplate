import { describe, expect, it } from 'vitest';
import { transportSwordMap } from '../../data/items/mount/transportSword';
import { zhiwuLeaf } from '../../data/items/mount/zhiwuLeaf';
import { getItemKey } from '../../util/itemMatching';
import inventoryReducer, { addItem, addItemBatch } from './inventorySlice';

describe('mount favorites in inventory reducers', () => {
  it('does not auto-favourite Zhiwu Leaf when added to inventory', () => {
    const inventory = inventoryReducer(undefined, addItem({ name: zhiwuLeaf.name, stacks: 1 }));

    expect(inventory.favoritedItems).not.toContain(getItemKey(zhiwuLeaf));
  });

  it('does not auto-favourite mounts added in a batch', () => {
    const transportSword = transportSwordMap.qiCondensation;
    const inventory = inventoryReducer(
      undefined,
      addItemBatch([
        { name: zhiwuLeaf.name, stacks: 1 },
        { name: transportSword.name, stacks: 1 },
      ]),
    );

    expect(inventory.favoritedItems).toEqual([]);
  });
});
