import type { Action, Middleware, ThunkDispatch } from '@reduxjs/toolkit';
import { isEqual } from 'lodash';
import type { RootState } from './index';
import { resolveFormationPuzzle } from './slices/event/eventSlice';
import { cleanupFormationPuzzle } from './slices/formationPuzzleSlice';

// Mods can return from the puzzle by publishing an event frame and then closing
// the screen. At that point the frame is selected, but its first step hasn't run.
export const formationPuzzleHandoff: Middleware<
  object,
  RootState,
  ThunkDispatch<RootState, unknown, Action>
> =
  ({ getState, dispatch }) =>
  (next) =>
  (action) => {
    if (!cleanupFormationPuzzle.match(action)) return next(action);
    const { formationPuzzle, gameEvent } = getState();
    const snapshot = formationPuzzle.eventStateSnapshot;
    if (!snapshot || !formationPuzzle.active || snapshot.eventHash !== gameEvent.eventHash) {
      return next(action);
    }
    const depth = snapshot.indexStack.length - 1;
    const puzzle = snapshot.eventStepStack[depth]?.[snapshot.indexStack[depth]];
    if (puzzle?.kind !== 'formationPuzzle') return next(action);
    const expectedCursor = [...snapshot.indexStack];
    expectedCursor[depth]++;
    expectedCursor.push(0);
    if (!isEqual(gameEvent.indexStack, expectedCursor)) return next(action);
    // Mod-authored frames may have passed through JSON, just like a saved event.
    const frame = JSON.stringify(gameEvent.eventStepStack.at(-1));
    const outcome =
      frame === JSON.stringify(puzzle.success)
        ? 'success'
        : frame === JSON.stringify(puzzle.failure)
          ? 'failure'
          : undefined;
    if (!outcome) return next(action);

    const resultFlags = Object.fromEntries(
      Object.entries(gameEvent.flags).filter(([key]) => key.startsWith(`${puzzle.flagPrefix}_`)),
    );
    return dispatch(resolveFormationPuzzle(outcome, snapshot, resultFlags));
  };
