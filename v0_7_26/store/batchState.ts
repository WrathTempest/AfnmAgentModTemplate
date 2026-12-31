import { createAction, type UnknownAction } from '@reduxjs/toolkit';
import type { RootState } from './index';
import { updateFullHerbField } from './slices/herbFieldSlice';

export const commitBatchState = createAction(
  'batch/commitState',
  (payload: RootState, spiritStonesEarned = 0, herbsGrown?: [string, number][]) => ({
    payload,
    meta: { spiritStonesEarned, herbsGrown },
  }),
);

// A single action can commit both a purchase and a reward. Preserve gross earnings
// across nested commits so spending can be recovered from the final balance.
export function getSpiritStonesEarned(action: object, balanceChange: number): number {
  if (
    'meta' in action &&
    typeof action.meta === 'object' &&
    action.meta &&
    'spiritStonesEarned' in action.meta &&
    typeof action.meta.spiritStonesEarned === 'number' &&
    Number.isFinite(action.meta.spiritStonesEarned)
  ) {
    return Math.max(0, balanceChange, action.meta.spiritStonesEarned);
  }
  return Math.max(0, balanceChange);
}

export function getHerbsGrown(action: UnknownAction) {
  if (commitBatchState.match(action) || updateFullHerbField.match(action)) {
    return action.meta?.herbsGrown;
  }
}
