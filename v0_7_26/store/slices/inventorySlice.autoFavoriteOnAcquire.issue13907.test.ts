import { describe, expect, it } from 'vitest';
import { flameOfTheAzureDepthsIV } from '../../data/items/flames/flameOfTheAzureDepths';
import { getItemKey } from '../../util/itemMatching';
import inventoryReducer, { addItem, addItemBatch } from './inventorySlice';

describe('items marked to auto-favorite on acquisition (issue #13907)', () => {
  const flameKey = getItemKey(flameOfTheAzureDepthsIV);

  it('favorites the Flame of the Azure Depths when added individually or in a batch', () => {
    const singleItemInventory = inventoryReducer(
      undefined,
      addItem({ name: flameOfTheAzureDepthsIV.name, stacks: 1 }),
    );
    const batchInventory = inventoryReducer(
      undefined,
      addItemBatch([{ name: flameOfTheAzureDepthsIV.name, stacks: 1 }]),
    );

    expect(singleItemInventory.favoritedItems).toContain(flameKey);
    expect(batchInventory.favoritedItems).toContain(flameKey);
  });

  it('does not add duplicate favorite keys when the flame is acquired again', () => {
    const inventory = inventoryReducer(
      undefined,
      addItemBatch([
        { name: flameOfTheAzureDepthsIV.name, stacks: 1 },
        { name: flameOfTheAzureDepthsIV.name, stacks: 1 },
      ]),
    );

    expect(inventory.items).toHaveLength(1);
    expect(inventory.items[0].stacks).toBe(2);
    expect(inventory.favoritedItems).toEqual([flameKey]);
  });
});
