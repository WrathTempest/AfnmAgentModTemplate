import { describe, expect, it } from 'vitest';
import { jadeCanopy } from '../../data/items/battleTreasures/jadeCanopy';
import { getItemKey } from '../../util/itemMatching';
import inventoryReducer, { addItem, addItemBatch } from './inventorySlice';

describe('battle treasure favorites in inventory reducers', () => {
  const battleTreasureKey = getItemKey(jadeCanopy);

  it('does not auto-favourite a battle treasure added to inventory', () => {
    const inventory = inventoryReducer(undefined, addItem({ name: jadeCanopy.name, stacks: 1 }));

    expect(inventory.favoritedItems).not.toContain(battleTreasureKey);
  });

  it('does not auto-favourite battle treasures added in a batch', () => {
    const inventory = inventoryReducer(
      undefined,
      addItemBatch([
        { name: jadeCanopy.name, stacks: 1 },
        { name: jadeCanopy.name, stacks: 1 },
      ]),
    );

    expect(inventory.items).toHaveLength(1);
    expect(inventory.items[0].stacks).toBe(2);
    expect(inventory.favoritedItems).toEqual([]);
  });
});
