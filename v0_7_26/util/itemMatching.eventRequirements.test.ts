import { describe, expect, it } from 'vitest';
import { itemMap } from '../data/items/items';
import { bloomTouchedSporeVI } from '../data/items/artefacts/bloomTouchedSpore';
import type { InventoryItemState } from '../types/reduxState';
import { countMatchingItemStacks, matchesItemDescription } from './itemMatching';

describe('event item requirement matching', () => {
  const sporeDescriptor = {
    name: bloomTouchedSporeVI.name,
    corruption: 'Bloom Corruption',
  };

  it('recognizes an innate corruption omitted from a stored inventory descriptor', () => {
    expect(itemMap[bloomTouchedSporeVI.name].corruption?.name).toBe('Bloom Corruption');

    const storedItem: InventoryItemState = {
      name: bloomTouchedSporeVI.name,
      stacks: 3,
    };

    expect(matchesItemDescription(storedItem, sporeDescriptor)).toBe(true);
    expect(countMatchingItemStacks([storedItem], sporeDescriptor)).toBe(3);
  });

  it('does not count an explicitly cleansed innate item', () => {
    const cleansedItem: InventoryItemState = {
      name: bloomTouchedSporeVI.name,
      stacks: 3,
      corruption: null,
    };

    expect(matchesItemDescription(cleansedItem, sporeDescriptor)).toBe(false);
    expect(countMatchingItemStacks([cleansedItem], sporeDescriptor)).toBe(0);
  });

  it('adds stacks across matching inventory entries', () => {
    const matchingStacks: InventoryItemState[] = [
      { name: bloomTouchedSporeVI.name, stacks: 2, corruption: 'Bloom Corruption' },
      { name: bloomTouchedSporeVI.name, stacks: 3 },
    ];

    expect(countMatchingItemStacks(matchingStacks, sporeDescriptor)).toBe(5);
  });
});
