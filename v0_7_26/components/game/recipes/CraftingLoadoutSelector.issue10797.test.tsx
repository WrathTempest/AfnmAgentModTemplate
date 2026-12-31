// @vitest-environment jsdom
import React, { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from '../../../store';
import { updatePlayerState } from '../../../store/slices/playerSlice';
import { craftingTechniqueMap } from '../../../data/crafting/allActions';
import CraftingLoadoutSelector from './CraftingLoadoutSelector';

vi.mock('../../../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

vi.mock('../../mui/PopoverButton', () => ({
  PopoverButton: ({
    buttonContent,
    children,
  }: {
    buttonContent: React.ReactNode;
    children: React.ReactNode;
  }) => (
    <div>
      <button data-testid="open-popover">{buttonContent}</button>
      <div data-testid="popover-content">{children}</div>
    </div>
  ),
}));

vi.mock('../../tooltip/GameTooltip', () => ({
  GameTooltip: ({ children }: { children: React.ReactNode }) =>
    createElement(React.Fragment, null, children),
}));

vi.mock('../../tooltip/GameTooltipBox', () => ({
  GameTooltipBox: ({ children }: { children: React.ReactNode }) =>
    createElement('div', null, children),
}));

vi.mock('./techniques/EditCraftingTechnique', () => ({
  EditCraftingTechnique: () => null,
}));

vi.mock('../GameDialog', () => ({
  GameDialog: ({ children }: { children: React.ReactNode }) =>
    createElement('div', { 'data-testid': 'game-dialog' }, children),
}));

const FIRST_REAL_NAMES = Object.keys(craftingTechniqueMap).slice(0, 25);

const makeLoadout = (id: string, name: string, techniqueNames: string[]) => ({
  id,
  name,
  autoName: true,
  loadout: techniqueNames,
});

const makeStore = () => {
  const store = configureStore({
    reducer: rootReducer,
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
  });
  store.dispatch(
    updatePlayerState({
      ...store.getState().player,
      player: {
        ...store.getState().player.player,
        storedCraftingLoadouts: [
          makeLoadout('a', 'Loadout A', FIRST_REAL_NAMES),
          makeLoadout('b', 'Loadout B', FIRST_REAL_NAMES),
        ],
        currentCraftingLoadout: makeLoadout('a', 'Loadout A', FIRST_REAL_NAMES),
        craftingTechniques: FIRST_REAL_NAMES.map((n) => ({
          technique: n,
          mastery: [],
        })),
      },
    }),
  );
  return store;
};

const renderSelector = (store: ReturnType<typeof makeStore>) =>
  render(
    createElement(
      Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
      { store },
      createElement(CraftingLoadoutSelector),
    ),
  );

afterEach(() => {
  cleanup();
});

describe('CraftingLoadoutSelector popover action icons (issue #10797)', () => {
  it('binds each loadout to one wrapping row with a maxWidth so icons stay inside the popover', () => {
    const store = makeStore();
    const { getByTestId } = renderSelector(store);

    const popover = getByTestId('popover-content');
    const rows = popover.querySelectorAll<HTMLElement>('[data-testid="loadout-actions"]');

    // One container per stored loadout; the prior chunking layout produced
    // many `[data-testid="loadout-actions-row"]` elements instead.
    expect(rows.length).toBe(2);
    rows.forEach((row) => {
      // The maxWidth is what keeps the popover from extending past the
      // screen edge; flexWrap then carries the spillover onto new lines.
      expect(row.style.maxWidth).not.toBe('');
      // Every action the loadout holds must still render inside that row.
      expect(row.children.length).toBe(FIRST_REAL_NAMES.length);
    });
  });

  it('does not split the popover into multiple hand-chunked action rows', () => {
    const store = makeStore();
    const { getByTestId } = renderSelector(store);

    const popover = getByTestId('popover-content');
    const chunkedRows = popover.querySelectorAll<HTMLElement>(
      '[data-testid="loadout-actions-row"]',
    );
    expect(chunkedRows.length).toBe(0);
  });

  it('still renders the change-loadout button so the swap UI remains reachable', () => {
    const store = makeStore();
    const { getByTestId } = renderSelector(store);

    expect(getByTestId('open-popover')).not.toBeNull();
    fireEvent.click(getByTestId('open-popover'));
  });
});
