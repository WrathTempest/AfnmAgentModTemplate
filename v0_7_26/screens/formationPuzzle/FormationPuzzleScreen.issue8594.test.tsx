// @vitest-environment jsdom
/**
 * Regression test for issue #8594:
 *   "Feature request: Show name of location" (formation puzzle)
 *
 * The bug: the formation puzzle screen had no visible title during play. The
 * activity log mentioned the formation name when the puzzle started, but as
 * soon as the player started editing the board, the only on-screen reference
 * to which puzzle they were solving was the layout name in the side panel,
 * not the puzzle itself. The maintainer's response noted that every puzzle
 * must display its own title at the top of the screen all the time, so the
 * player can always tell which formation they are solving without checking
 * the activity log or hunting through saved layouts.
 *
 * `FormationPuzzleScreen` now renders a `data-testid="formation-puzzle-title"`
 * banner at the top of the screen with the puzzle's `displayName`. This test
 * verifies that:
 *   1. The active puzzle's displayName is rendered in the title bar.
 *   2. initFormationPuzzle preserves displayName on the active state.
 *
 * displayName is now required on FormationPuzzleStep and
 * FormationPuzzleActiveState (see src/types/event.ts and src/types/reduxState.ts),
 * so a missing displayName is a type error rather than a runtime fallback case.
 */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer, type RootState } from '../../store';
import { FormationPuzzleScreen } from './FormationPuzzleScreen';
import { initFormationPuzzle } from '../../store/slices/formationPuzzleSlice';

// Stub the heavy grid and parchment children so this test only exercises the
// title-bar logic in the screen wrapper. The grid pulls in WebGL, audio, and
// the beam simulator; nothing here needs that surface area. The parchment
// mock keeps the colour tokens so the title bar's `sx` block still resolves
// them at module-load time.
vi.mock('./FormationGrid', () => ({
  FormationGrid: () => null,
}));
vi.mock(import('./FormationParchment'), async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...(actual as object),
    FormationGlobalStyles: () => null,
    FormationParchment: () => null,
    FormationSvgDefs: () => null,
  };
});

const realGetBoundingClientRect = Element.prototype.getBoundingClientRect;
beforeEach(() => {
  Element.prototype.getBoundingClientRect = function () {
    return {
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      bottom: 0,
      right: 0,
      width: 100,
      height: 100,
      toJSON: () => ({}),
    } as DOMRect;
  };
});
afterEach(() => {
  Element.prototype.getBoundingClientRect = realGetBoundingClientRect;
  cleanup();
});

/**
 * Build a minimal redux store with a formationPuzzle slice whose `active`
 * field describes the puzzle under test. Other slices are left at their
 * initial state because the screen wrapper only reads from
 * `state.formationPuzzle.active`.
 */
const makeStore = (
  active: RootState['formationPuzzle']['active'],
): ReturnType<typeof configureStore> => {
  const initial = configureStore({
    reducer: rootReducer,
    preloadedState: {
      formationPuzzle: {
        active,
        placements: [],
        eventStateSnapshot: undefined,
      },
    } as unknown as RootState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });
  return initial;
};

describe('FormationPuzzleScreen - puzzle title display', () => {
  it('renders the puzzle displayName in the top title bar', () => {
    const store = makeStore({
      flagPrefix: 'taiKongCraft',
      displayName: 'Tai Kong Crafter Entrance Formation',
      cells: [],
      pool: { nodes: [], glyphs: [] },
      winCondition: [],
    });

    render(
      <Provider store={store}>
        <FormationPuzzleScreen />
      </Provider>,
    );

    const title = screen.getByTestId('formation-puzzle-title');
    expect(title.textContent).toBe('Tai Kong Crafter Entrance Formation');
  });

  it('preserves displayName through initFormationPuzzle', () => {
    // Sanity: initFormationPuzzle must preserve displayName on the active
    // state. The screen reads from there, so a regression that drops
    // displayName during puzzle init would also break the title bar.
    const state = {
      active: undefined,
      placements: [],
      eventStateSnapshot: undefined,
    } as unknown as RootState['formationPuzzle'];

    initFormationPuzzle(state, {
      active: {
        flagPrefix: 'p11',
        displayName: 'Mo Haolang 11',
        cells: [],
        pool: { nodes: [], glyphs: [] },
        winCondition: [],
      },
      prePlaced: [],
      eventStateSnapshot: undefined,
    });

    expect(state.active?.displayName).toBe('Mo Haolang 11');
  });
});
