// @vitest-environment jsdom
/**
 * Regression coverage for issue #8594 (point 1):
 *   "all expedition formations using shared pool of layouts. Layouts should be PER PUZZLE."
 *
 * The slice-level test (formationPuzzleSlice.issue8594.test.ts) proves the
 * reducers key everything by `flagPrefix`. This test proves the in-screen
 * switch list is also scoped: even if a leaked layout slips through with a
 * mismatched `flagPrefix`, the manager's `visibleLayouts` filter must drop
 * it from the popover.
 *
 * The switch list only becomes noticeable to the player when there is at
 * least one matching layout, so the assertion uses the count check
 * (`visibleLayoutCount`) that the popover's `disabled` flag is wired to.
 */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer, type RootState } from '../../store';
import { FormationLayoutManager } from './FormationLayoutManager';
import { addNewFormationLayout } from '../../store/slices/formationPuzzleSlice';
import type { SavedFormationLayout } from '../../types/formation';

vi.mock('../../components/mui/GameButton', () => ({
  GameButton: ({ children }: { children: React.ReactNode }) => <button>{children}</button>,
}));
vi.mock('../../components/game/GameDialog', () => ({
  GameDialog: () => null,
}));
vi.mock('../../components/mui/PopoverButton', () => ({
  PopoverButton: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

const realGetBoundingClientRect = Element.prototype.getBoundingClientRect;
beforeEach(() => {
  Element.prototype.getBoundingClientRect = function () {
    return {
      x: 0, y: 0, top: 0, left: 0, bottom: 0, right: 0, width: 100, height: 100,
      toJSON: () => ({}),
    } as DOMRect;
  };
});
afterEach(() => {
  Element.prototype.getBoundingClientRect = realGetBoundingClientRect;
  cleanup();
});

const buildLayout = (id: string, flagPrefix: string): SavedFormationLayout => ({
  id,
  name: `${flagPrefix}-${id}`,
  autoName: true,
  placements: [],
  flagPrefix,
});

describe('FormationLayoutManager - per-puzzle switch list', () => {
  it('hides layouts from a different puzzle even if they are passed in', () => {
    // The slice already scopes by flagPrefix, but the manager defensively
    // filters its prop too. This test exercises that belt-and-braces
    // filter: it explicitly passes a layout with a mismatched flagPrefix
    // and confirms it does not appear in the rendered switch list.
    const store = configureStore({
      reducer: rootReducer,
      middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
    }) as ReturnType<typeof configureStore<RootState>>;

    // Seed two real layouts under the current puzzle's flagPrefix and one
    // deliberately wrong-prefix layout that simulates a leak.
    store.dispatch(addNewFormationLayout(buildLayout('craft-a', 'craftTech')));
    store.dispatch(addNewFormationLayout(buildLayout('craft-b', 'craftTech')));
    store.dispatch(addNewFormationLayout(buildLayout('leaked-ash', 'ashManual')));

    // The prop the manager actually receives is filtered upstream; this
    // test passes the unfiltered list to prove the manager's own filter
    // would still keep the wrong-prefix entry out of the switch list.
    const fullSavedLayouts = store.getState().formationPuzzle.savedLayouts
      ? Object.values(store.getState().formationPuzzle.savedLayouts ?? {}).flat()
      : [];

    render(
      <Provider store={store}>
        <FormationLayoutManager
          flagPrefix="craftTech"
          currentLayout={fullSavedLayouts.find((l) => l.id === 'craft-a')}
          savedLayouts={fullSavedLayouts}
          placements={[]}
          onNewLayout={vi.fn()}
          onSwitchLayout={vi.fn()}
        />
      </Provider>,
    );

    // currentLayout for craftTech is craft-a, so the manager shows 'craft-a'
    // plus the other matching layout 'craft-b'. The leaked 'ashManual'
    // layout must not be in the rendered switch list.
    const visibleNames = Array.from(document.body.querySelectorAll('p, span'))
      .map((el) => el.textContent ?? '')
      .filter((text) => text.includes('craft-') || text.includes('ashManual-leaked'));
    expect(visibleNames.some((n) => n.includes('craft-a'))).toBe(true);
    expect(visibleNames.some((n) => n.includes('craft-b'))).toBe(true);
    expect(visibleNames.some((n) => n.includes('leaked-ash'))).toBe(false);
  });
});
