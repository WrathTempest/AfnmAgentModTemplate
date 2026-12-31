import { describe, expect, it } from 'vitest';

import { getAvailableQuickAccessItems } from './quickAccessPicker';
import type { InventoryItemState } from '../types/reduxState';

// ---------------------------------------------------------------------------
// getAvailableQuickAccessItems, picker filter for combat quickslots and
// crafting quick-access. Excludes items already in other slots, but only by
// full item identity (name + enchantment + harmony + hidden potential) so
// items with the same name and different sublime levels remain selectable.
//
// Regression for issue #7334: previously the picker filtered by name alone,
// which blocked slotting a 2-star sublime version of an item whose 0-star
// version was already on the quickslot.
//
// The tests use `Emberflame Pill`, a real entry in `itemMap`, so `getFullItem`
// resolves it instead of falling back to the `Unknown Item` placeholder.
// Harmony augment is a simple `{ type, quality }` payload that survives the
// lookup untouched, which is what we exercise here.
// ---------------------------------------------------------------------------

const EMBERFLAME = 'Emberflame Pill';

describe('getAvailableQuickAccessItems', () => {
  const alwaysValid = () => true;

  it('returns every inventory item when no slot is occupied', () => {
    const inventory: InventoryItemState[] = [
      { name: EMBERFLAME, stacks: 1 },
      { name: EMBERFLAME, stacks: 5 },
    ];

    const result = getAvailableQuickAccessItems(inventory, [], alwaysValid);

    expect(result).toHaveLength(2);
  });

  // Regression for issue #7334: a 0-star sublime firecracker is already on
  // the quickslot, but a 2-star sublime firecracker with the same name should
  // still be selectable. Previously the picker filtered by name alone and
  // excluded every firecracker, regardless of sublime quality.
  it('keeps items with the same name but a different sublime level selectable', () => {
    const inventory: InventoryItemState[] = [
      { name: EMBERFLAME, stacks: 1, harmonyAugment: { type: 'forge', quality: 0 } },
      { name: EMBERFLAME, stacks: 1, harmonyAugment: { type: 'forge', quality: 2 } },
    ];

    const result = getAvailableQuickAccessItems(inventory, [EMBERFLAME], alwaysValid);

    const qualities = result.map((e) => e.harmonyAugment?.quality).sort();

    // Only the 2-star (quality 2) version remains selectable. The 0-star one
    // is treated as the "occupied" identity and excluded.
    expect(qualities).toEqual([2]);
  });

  it('excludes items with identical harmony identity (already occupied)', () => {
    const inventory: InventoryItemState[] = [
      { name: EMBERFLAME, stacks: 3, harmonyAugment: { type: 'forge', quality: 2 } },
      { name: EMBERFLAME, stacks: 5, harmonyAugment: { type: 'forge', quality: 0 } },
    ];

    // Slot A holds the quality-2 version. Only quality-0 should remain.
    const result = getAvailableQuickAccessItems(inventory, [EMBERFLAME], alwaysValid);

    expect(result).toHaveLength(1);
    expect(result[0].harmonyAugment?.quality).toBe(0);
  });

  it('keeps items with the same name but a different harmony type selectable', () => {
    const inventory: InventoryItemState[] = [
      { name: EMBERFLAME, stacks: 1, harmonyAugment: { type: 'forge', quality: 1 } },
      { name: EMBERFLAME, stacks: 1, harmonyAugment: { type: 'alchemical', quality: 1 } },
    ];

    const result = getAvailableQuickAccessItems(inventory, [EMBERFLAME], alwaysValid);

    const types = result.map((e) => e.harmonyAugment?.type).sort();

    // 'alchemical' should remain since the equipped slot holds a 'forge'.
    expect(types).toEqual(['alchemical']);
  });

  it('treats undefined equipped entries as empty slots', () => {
    const inventory: InventoryItemState[] = [
      { name: EMBERFLAME, stacks: 1, harmonyAugment: { type: 'forge', quality: 1 } },
    ];

    const result = getAvailableQuickAccessItems(inventory, [undefined], alwaysValid);

    expect(result).toHaveLength(1);
  });

  it('returns an empty list when inventory is empty', () => {
    expect(getAvailableQuickAccessItems([], [EMBERFLAME], alwaysValid)).toEqual([]);
  });

  it('handles equipped names that no longer exist in inventory', () => {
    const inventory: InventoryItemState[] = [
      { name: EMBERFLAME, stacks: 1, harmonyAugment: { type: 'forge', quality: 1 } },
    ];

    const result = getAvailableQuickAccessItems(inventory, ['unknown_xyz'], alwaysValid);

    // The missing slot name contributes no occupied identity, so the
    // Emberflame Pill remains selectable.
    expect(result).toHaveLength(1);
  });

  it('honours the validity predicate to drop disallowed items', () => {
    const inventory: InventoryItemState[] = [
      { name: EMBERFLAME, stacks: 1, harmonyAugment: { type: 'forge', quality: 1 } },
    ];

    const neverValid = () => false;

    const result = getAvailableQuickAccessItems(inventory, [], neverValid);

    expect(result).toEqual([]);
  });
});
