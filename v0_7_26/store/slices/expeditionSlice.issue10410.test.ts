import { describe, expect, it, vi } from 'vitest';
import type { ItemDesc } from '../../types';

vi.mock('../../util/getFullItem', () => ({
  getFullItem: vi.fn(() => ({ kind: 'material', rarity: 'mundane' })),
}));
vi.mock('../../screens/expedition/expeditionUtils', () => ({
  getItemPointValue: vi.fn(() => 1),
}));

import expeditionReducer, { duplicateFoundItem } from './expeditionSlice';

describe('duplicateFoundItem', () => {
  it('keeps the submitted same-name item variant in the pool', () => {
    const siblingVariant: ItemDesc = {
      name: 'Expedition Material',
      enchantment: { kind: 'swift', rarity: 'mundane' },
    };
    const selectedVariant: ItemDesc = {
      name: 'Expedition Material',
      enchantment: { kind: 'swift', rarity: 'empowered' },
    };
    const state = {
      ...expeditionReducer(undefined, { type: 'test' }),
      foundItems: [
        { item: siblingVariant, count: 2 },
        { item: selectedVariant, count: 3 },
      ],
    };

    const nextState = expeditionReducer(state, duplicateFoundItem(selectedVariant));

    expect(nextState.foundItems).toHaveLength(2);
    expect(nextState.foundItems).toEqual([
      { item: siblingVariant, count: 2 },
      { item: selectedVariant, count: 4 },
    ]);
  });
});
