import { describe, it, expect } from 'vitest';
import { removeItemsCombined } from './removeItemsCombined';
import type { InventoryItemState } from '../types/reduxState';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const item = (name: string, stacks: number, quality?: number): InventoryItemState => ({
  name,
  stacks,
  harmonyAugment: quality !== undefined ? { type: 'forge', quality } : undefined,
});

const makeInventory = (items: InventoryItemState[], storage: InventoryItemState[]) => ({
  items,
  storage,
});

// ---------------------------------------------------------------------------
// removeItemsCombined
// ---------------------------------------------------------------------------

describe('removeItemsCombined', () => {
  it('returns empty array when both inventory and storage are empty', () => {
    const result = removeItemsCombined(makeInventory([], []), { name: 'Herb' }, 3);
    expect(result).toEqual([]);
  });

  it('returns empty array when quantity is 0', () => {
    const inv = makeInventory([item('Herb', 5)], []);
    expect(removeItemsCombined(inv, { name: 'Herb' }, 0)).toEqual([]);
  });

  it('returns empty array when item is not found in either source', () => {
    const inv = makeInventory([item('Stone', 5)], [item('Wood', 3)]);
    expect(removeItemsCombined(inv, { name: 'Herb' }, 2)).toEqual([]);
  });

  it('removes from inventory only when all quantity is available there', () => {
    const inv = makeInventory([item('Herb', 5)], [item('Herb', 3)]);
    const result = removeItemsCombined(inv, { name: 'Herb' }, 3);
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ source: 'inventory', item: { name: 'Herb', stacks: 3 } });
  });

  it('removes entire inventory stock when quantity equals available', () => {
    const inv = makeInventory([item('Herb', 4)], []);
    const result = removeItemsCombined(inv, { name: 'Herb' }, 4);
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ source: 'inventory', item: { stacks: 4 } });
  });

  it('removes from storage only when item is absent from inventory', () => {
    const inv = makeInventory([], [item('Herb', 5)]);
    const result = removeItemsCombined(inv, { name: 'Herb' }, 2);
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ source: 'storage', item: { name: 'Herb', stacks: 2 } });
  });

  it('removes from both when inventory is insufficient', () => {
    const inv = makeInventory([item('Herb', 2)], [item('Herb', 10)]);
    const result = removeItemsCombined(inv, { name: 'Herb' }, 5);
    expect(result).toHaveLength(2);
    const invEntry = result.find((r) => r.source === 'inventory');
    const storEntry = result.find((r) => r.source === 'storage');
    expect(invEntry?.item.stacks).toBe(2);
    expect(storEntry?.item.stacks).toBe(3);
  });

  it('caps removal at actual available quantity when demand exceeds total', () => {
    // 2 in inventory, 3 in storage, but 10 requested — only 5 removed
    const inv = makeInventory([item('Herb', 2)], [item('Herb', 3)]);
    const result = removeItemsCombined(inv, { name: 'Herb' }, 10);
    const total = result.reduce((sum, r) => sum + r.item.stacks, 0);
    expect(total).toBe(5);
  });

  it('inventory is always drained before storage', () => {
    const inv = makeInventory([item('Herb', 10)], [item('Herb', 10)]);
    const result = removeItemsCombined(inv, { name: 'Herb' }, 7);
    // should only touch inventory
    expect(result).toHaveLength(1);
    expect(result[0].source).toBe('inventory');
    expect(result[0].item.stacks).toBe(7);
  });

  it('omits the harmony augment in removal when the item has none', () => {
    const inv = makeInventory([{ name: 'Herb', stacks: 3 }], []);
    const result = removeItemsCombined(inv, { name: 'Herb' }, 2);
    expect(result[0].item.harmonyAugment).toBeUndefined();
  });

  it('preserves the harmony augment from the removal request', () => {
    const inv = makeInventory([item('Herb', 5, 2)], []);
    const result = removeItemsCombined(
      inv,
      { name: 'Herb', harmonyAugment: { type: 'forge', quality: 2 } },
      3,
    );
    expect(result[0].item.harmonyAugment).toEqual({ type: 'forge', quality: 2 });
  });

  it('does not match items with different harmony augment', () => {
    const inv = makeInventory(
      [{ name: 'Herb', stacks: 5, harmonyAugment: { type: 'forge', quality: 1 } }],
      [],
    );
    const result = removeItemsCombined(
      inv,
      { name: 'Herb', harmonyAugment: { type: 'forge', quality: 2 } },
      2,
    );
    expect(result).toEqual([]);
  });

  it('does not match items with different names', () => {
    const inv = makeInventory([item('FireHerb', 5)], [item('IceHerb', 5)]);
    const result = removeItemsCombined(inv, { name: 'Herb' }, 2);
    expect(result).toEqual([]);
  });

  it('preserves enchantment on the removal record', () => {
    const enchantment = { kind: 'fire', rarity: 'mundane' as const };
    const inv = makeInventory([{ name: 'Sword', stacks: 3, enchantment }], []);
    const result = removeItemsCombined(inv, { name: 'Sword', enchantment }, 1);
    expect(result[0].item.enchantment).toEqual(enchantment);
  });

  it('does not match items with different enchantment kind', () => {
    const inv = makeInventory(
      [{ name: 'Sword', stacks: 3, enchantment: { kind: 'fire', rarity: 'mundane' as const } }],
      [],
    );
    const result = removeItemsCombined(
      inv,
      { name: 'Sword', enchantment: { kind: 'water', rarity: 'mundane' as const } },
      1,
    );
    expect(result).toEqual([]);
  });
});
