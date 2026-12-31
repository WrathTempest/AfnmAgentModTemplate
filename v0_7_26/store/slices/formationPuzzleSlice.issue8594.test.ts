/**
 * Regression coverage for issue #8594 (point 1):
 *   "all expedition formations using shared pool of layouts. Layouts should be PER PUZZLE."
 *
 * The user reports that, during expedition runs, every puzzle they open shows
 * the same pool of saved layouts, so they cannot tell which saved layout
 * belongs to which formation without clicking through them. The intended
 * behaviour is per-puzzle scoping: each puzzle's saved layouts live under
 * its own `flagPrefix`, and the layout switcher only surfaces layouts whose
 * `flagPrefix` matches the puzzle currently on screen.
 *
 * These tests exercise the slice reducers directly so that every layout
 * mutation is shown to key its reads and writes by `flagPrefix`. Two puzzles
 * with different prefixes must never share a saved-layouts list and must
 * never overwrite each other's `currentLayoutId`.
 *
 * If this breaks, a player will see another expedition puzzle's saved
 * layouts, or worse overwrite them, when they intended to load a layout
 * for the puzzle they are actually solving.
 */
import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it } from 'vitest';
import { rootReducer, type RootState } from '../index';
import {
  addNewFormationLayout,
  changeFormationLayout,
  deleteFormationLayout,
  updateCurrentFormationLayout,
} from './formationPuzzleSlice';
import type { SavedFormationLayout } from '../../types/formation';

const buildStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  }) as ReturnType<typeof configureStore<RootState>>;

const layout = (id: string, flagPrefix: string): SavedFormationLayout => ({
  id,
  name: id,
  autoName: true,
  placements: [],
  flagPrefix,
});

describe('formationPuzzleSlice - per-puzzle layout scoping', () => {
  it('keys savedLayouts by flagPrefix so two puzzles never share a pool', () => {
    const store = buildStore();

    store.dispatch(addNewFormationLayout(layout('craft-a', 'craftTech')));
    store.dispatch(addNewFormationLayout(layout('craft-b', 'craftTech')));
    store.dispatch(addNewFormationLayout(layout('ash-a', 'ashManual')));

    const { savedLayouts, currentLayoutId } = store.getState().formationPuzzle;
    expect(savedLayouts).toBeDefined();
    expect(savedLayouts?.['craftTech']).toHaveLength(2);
    expect(savedLayouts?.['ashManual']).toHaveLength(1);
    // The two puzzles' lists are independent objects, so no aliasing could
    // let one puzzle's edits leak into the other.
    expect(savedLayouts?.['craftTech']).not.toBe(savedLayouts?.['ashManual']);

    // Each puzzle's active layout id is stored under its own prefix.
    expect(currentLayoutId?.['craftTech']).toBe('craft-b');
    expect(currentLayoutId?.['ashManual']).toBe('ash-a');
  });

  it('changeFormationLayout only updates the target puzzle currentLayoutId', () => {
    const store = buildStore();

    store.dispatch(addNewFormationLayout(layout('craft-a', 'craftTech')));
    store.dispatch(addNewFormationLayout(layout('craft-b', 'craftTech')));
    store.dispatch(addNewFormationLayout(layout('ash-a', 'ashManual')));

    // Switch craftTech to its first layout. ashManual must stay on 'ash-a'.
    store.dispatch(changeFormationLayout({ flagPrefix: 'craftTech', id: 'craft-a' }));

    const { currentLayoutId, savedLayouts } = store.getState().formationPuzzle;
    expect(currentLayoutId?.['craftTech']).toBe('craft-a');
    expect(currentLayoutId?.['ashManual']).toBe('ash-a');

    // The empty 'craft-b' that we never switched to is pruned. That is the
    // existing contract for changeFormationLayout, asserted here so a future
    // scoping change cannot silently regress it.
    expect(savedLayouts?.['craftTech']?.map((l) => l.id)).toEqual(['craft-a']);
    expect(savedLayouts?.['ashManual']?.map((l) => l.id)).toEqual(['ash-a']);
  });

  it('deleteFormationLayout only removes the target puzzle layout', () => {
    const store = buildStore();

    store.dispatch(addNewFormationLayout(layout('craft-a', 'craftTech')));
    store.dispatch(addNewFormationLayout(layout('craft-b', 'craftTech')));
    store.dispatch(addNewFormationLayout(layout('ash-a', 'ashManual')));

    // craft-b is the active craftTech layout, so deleting it must clear
    // currentLayoutId for craftTech without disturbing ashManual.
    store.dispatch(deleteFormationLayout({ flagPrefix: 'craftTech', id: 'craft-b' }));

    const { savedLayouts, currentLayoutId } = store.getState().formationPuzzle;
    expect(savedLayouts?.['craftTech']?.map((l) => l.id)).toEqual(['craft-a']);
    expect(savedLayouts?.['ashManual']?.map((l) => l.id)).toEqual(['ash-a']);
    expect(currentLayoutId?.['craftTech']).toBeUndefined();
    expect(currentLayoutId?.['ashManual']).toBe('ash-a');
  });

  it('updateCurrentFormationLayout targets only the given flagPrefix', () => {
    const store = buildStore();

    store.dispatch(addNewFormationLayout(layout('craft-a', 'craftTech')));
    store.dispatch(addNewFormationLayout(layout('ash-a', 'ashManual')));

    // Mutate craftTech's layout. ashManual's entry must remain untouched.
    store.dispatch(
      updateCurrentFormationLayout({
        ...layout('craft-a', 'craftTech'),
        name: 'Renamed craft',
        placements: [{ nodeId: 'turnRight', x: 0, y: 0, rotation: 0 }],
      }),
    );

    const { savedLayouts } = store.getState().formationPuzzle;
    expect(savedLayouts?.['craftTech']?.[0].name).toBe('Renamed craft');
    expect(savedLayouts?.['craftTech']?.[0].placements).toHaveLength(1);
    expect(savedLayouts?.['ashManual']?.[0].name).toBe('ash-a');
    expect(savedLayouts?.['ashManual']?.[0].placements).toHaveLength(0);
  });

  it('ignores a requested flagPrefix that has no matching saved layout', () => {
    // changeFormationLayout must short-circuit when the target id isn't in
    // the puzzle's list. Asserting that here protects the scoping from a
    // future change that would happily match against the wrong key.
    const store = buildStore();

    store.dispatch(addNewFormationLayout(layout('craft-a', 'craftTech')));

    store.dispatch(changeFormationLayout({ flagPrefix: 'craftTech', id: 'does-not-exist' }));

    const { currentLayoutId } = store.getState().formationPuzzle;
    expect(currentLayoutId?.['craftTech']).toBe('craft-a');
  });
});
