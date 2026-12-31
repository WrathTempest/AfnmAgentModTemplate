// @vitest-environment jsdom

import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Item } from '../../types/item';
import ItemComponent from './ItemComponent';

vi.mock('react-redux', () => ({
  useSelector: (selector: (state: unknown) => unknown) =>
    selector({
      expedition: { foundItems: [] },
      inventory: { favoritedItems: [], recipes: [] },
      player: {
        knownManuals: [],
        player: { craftingTechniques: [], knownTechniques: [] },
      },
    }),
}));

vi.mock('../audio/usePlaySfx', () => ({
  usePlaySfx: () => vi.fn(),
}));

const stackedItem: Item = {
  kind: 'material',
  name: 'Test Item With Stacks',
  description: 'A test item that happens to declare a stack count.',
  icon: '',
  stacks: 5,
  rarity: 'qitouched',
  realm: 'any',
};

describe('ItemComponent removeOverlays stack count', () => {
  it('does not render the stack count when removeOverlays is true', () => {
    render(<ItemComponent item={stackedItem} equipped={false} removeOverlays />);
    expect(screen.queryByText('5')).toBeNull();
  });
});