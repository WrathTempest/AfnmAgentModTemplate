// @vitest-environment jsdom

import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { cycleOfNineArt } from '../../data/items/condensationArt/cycleOfNineArt';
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

describe('ItemComponent realm tier', () => {
  it('honours an item realm-tier override for condensation arts', () => {
    render(<ItemComponent item={cycleOfNineArt} equipped={false} />);

    expect(screen.queryByText('III')).toBeNull();
  });
});
