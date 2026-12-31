// @vitest-environment jsdom

import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Item } from '../../types/item';
import { formatNumber } from '../../util/formatNumber';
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
  name: 'Test Item With Huge Stacks',
  description: 'A test item with an oversized stack count.',
  icon: '',
  stacks: 305730,
  rarity: 'qitouched',
  realm: 'any',
};

// Filter out the ghost Typography ResponsiveTypography renders for size measurement.
// It lives inside an aria-hidden wrapper, so we keep only matches that are visible.
const findVisibleByText = (text: string): HTMLElement | undefined => {
  const matches = screen.queryAllByText(text);
  return matches.find((el) => !el.closest('[aria-hidden="true"]'));
};

describe('ItemComponent stacks count display (issue #11186)', () => {
  it('does not render the raw stack number when it is large enough to overflow', () => {
    render(<ItemComponent item={stackedItem} equipped={false} />);
    expect(findVisibleByText('305730')).toBeUndefined();
  });

  it('renders the stack count through formatNumber for large values', () => {
    render(<ItemComponent item={stackedItem} equipped={false} />);
    expect(findVisibleByText(formatNumber(305730))).toBeDefined();
  });
});
