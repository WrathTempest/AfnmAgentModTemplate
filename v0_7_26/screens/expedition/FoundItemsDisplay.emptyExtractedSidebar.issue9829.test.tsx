// @vitest-environment jsdom
// Regression test for issue #9829: empty extracted-items sidebar was clipping
// the recovered items grid to half the available height.
import React, { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer, type RootState } from '../../store';
import { FoundItemsDisplay } from './FoundItemsDisplay';
import { PlayerEntitiesProvider } from '../../components/contexts/playerEntities/PlayerEntitiesContext';

vi.mock('../../components/tutorial/TutorialWrapper', () => ({
  default: ({ children }: { children: React.ReactNode }) =>
    createElement(React.Fragment, null, children),
}));

vi.mock('../../components/tooltip/GameTooltip', () => ({
  GameTooltip: ({ children }: { children: React.ReactNode }) =>
    createElement(React.Fragment, null, children),
}));

vi.mock('../../components/tooltip/GameTooltipBox', () => ({
  GameTooltipBox: ({ children }: { children: React.ReactNode }) =>
    createElement('div', null, children),
}));

vi.mock('../../components/tooltip/ItemTooltip', () => ({
  ItemTooltip: () => null,
}));

vi.mock('../../util/createPlayerCombatEntity', () => ({
  createPlayerCombatEntity: () => ({}),
 createPlayerCombatTooltipEntity: () => ({})}));

vi.mock('../../util/createPlayerCraftingEntity', () => ({
  createPlayerCraftingEntity: () => ({}),
}));

vi.mock('../../data/items/items', () => ({
  items: [
    { name: 'fake_recovered_item', icon: '', rarity: 'mundane', kind: 'material' },
    { name: 'fake_extracted_item', icon: '', rarity: 'mundane', kind: 'material' },
  ],
  itemMap: {
    fake_recovered_item: { name: 'fake_recovered_item', icon: '', rarity: 'mundane' },
    fake_extracted_item: { name: 'fake_extracted_item', icon: '', rarity: 'mundane' },
  },
}));

const makeStore = (extractedItems: { item: { name: string }; count: number }[]) => {
  const preloadedState = {
    expedition: {
      foundItems: [{ item: { name: 'fake_recovered_item' }, count: 1 }],
      extractedItems,
      startDate: undefined,
      team: [],
      finishExpedition: false,
      playerShare: 0,
      current: { name: 'Arrival Zone', key: '0,0' },
      explored: [],
      instability: 0,
      pointPool: 0,
      teamPoints: undefined,
    },
  } as unknown as RootState;
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });
};

const renderDisplay = (extractedItems: { item: { name: string }; count: number }[]) => {
  const store = makeStore(extractedItems);
  return render(
    <Provider store={store}><PlayerEntitiesProvider>
      <FoundItemsDisplay />
    </PlayerEntitiesProvider></Provider>,
  );
};

const findEqualShareColumnWrappers = (container: HTMLElement): HTMLElement[] => {
  const matches: HTMLElement[] = [];
  const candidates = container.querySelectorAll<HTMLElement>('div');
  for (const candidate of candidates) {
    const computed = window.getComputedStyle(candidate);
    if (
      computed.display === 'flex' &&
      computed.flexDirection === 'column' &&
      computed.flexGrow === '1' &&
      computed.flexBasis === '0px'
    ) {
      matches.push(candidate);
    }
  }
  return matches;
};

const findHeading = (container: HTMLElement, text: string): HTMLElement[] =>
  Array.from(
    container.querySelectorAll<HTMLElement>('p, h1, h2, h3, h4, h5, h6'),
  ).filter((el) => el.textContent === text);

afterEach(cleanup);

describe('FoundItemsDisplay (issue #9829)', () => {
  it('does not render the extracted-items wrapper when extractedItems is empty', () => {
    const { container } = renderDisplay([]);
    const wrappers = findEqualShareColumnWrappers(container);
    expect(wrappers).toHaveLength(1);
  });

  it('does not render the "Extracted Items" heading when extractedItems is empty', () => {
    const { container } = renderDisplay([]);
    expect(findHeading(container, 'Extracted Items')).toHaveLength(0);
  });

  it('still renders both wrappers when extractedItems has entries', () => {
    const { container } = renderDisplay([{ item: { name: 'fake_extracted_item' }, count: 2 }]);
    expect(findEqualShareColumnWrappers(container)).toHaveLength(2);
    expect(findHeading(container, 'Extracted Items')).toHaveLength(1);
  });
});
