import { describe, expect, it } from 'vitest';
import { qiInfuserDevices } from '../../data/items/device/qiInfuser';
import { InventoryState } from '../../types/reduxState';
import inventoryReducer, { doAddItem, doRemoveItem, updateInventory } from './inventorySlice';

const createInventory = (): InventoryState => ({
  items: [],
  storage: [],
  recipes: [],
  money: 0,
  favour: 0,
});

describe('garden device inventory stacking', () => {
  const deviceName = qiInfuserDevices.mundane.name;

  it('stacks across harmony types and removes by either harmony', () => {
    const inventory = createInventory();

    doAddItem(inventory, {
      name: deviceName,
      stacks: 1,
      harmonyAugment: { type: 'forge', quality: 3 },
    });
    doAddItem(inventory, {
      name: deviceName,
      stacks: 1,
      harmonyAugment: { type: 'alchemical', quality: 3 },
    });

    expect(inventory.items).toHaveLength(1);
    expect(inventory.items[0].stacks).toBe(2);

    doRemoveItem(inventory, {
      name: deviceName,
      stacks: 1,
      harmonyAugment: { type: 'alchemical', quality: 3 },
    });

    expect(inventory.items).toHaveLength(1);
    expect(inventory.items[0].stacks).toBe(1);
  });

  it('keeps different qualities in separate stacks', () => {
    const inventory = createInventory();

    doAddItem(inventory, {
      name: deviceName,
      stacks: 1,
      harmonyAugment: { type: 'forge', quality: 3 },
    });
    doAddItem(inventory, {
      name: deviceName,
      stacks: 1,
      harmonyAugment: { type: 'alchemical', quality: 4 },
    });

    expect(inventory.items).toHaveLength(2);
    expect(inventory.items.map((item) => item.stacks)).toEqual([1, 1]);
  });

  it('merges existing cross-harmony stacks when inventory is restored', () => {
    const restoredInventory = inventoryReducer(
      undefined,
      updateInventory({
        ...createInventory(),
        items: [
          { name: deviceName, stacks: 2, harmonyAugment: { type: 'forge', quality: 3 } },
          { name: deviceName, stacks: 4, harmonyAugment: { type: 'alchemical', quality: 3 } },
        ],
      }),
    );

    expect(restoredInventory.items).toHaveLength(1);
    expect(restoredInventory.items[0].stacks).toBe(6);
  });
});
