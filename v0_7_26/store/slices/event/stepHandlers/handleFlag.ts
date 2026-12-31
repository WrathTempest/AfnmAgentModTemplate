import { RootState } from '../../..';
import { SetFlagStep } from '../../../../types/event';
import { evalExpWithCatch } from '../../../../util/evalExpNoFloor';

export const handleFlag = (
  state: RootState,
  nextEvent: SetFlagStep,
  flags: Record<string, number>,
): boolean => {
  if (nextEvent.global) {
    state.gameData.flags = { ...state.gameData.flags };
    state.gameData.flags[nextEvent.flag] = evalExpWithCatch(nextEvent.value, flags, 1);
  } else {
    state.gameEvent.flags = { ...state.gameEvent.flags };
    state.gameEvent.flags[nextEvent.flag] = evalExpWithCatch(nextEvent.value, flags, 1);
  }
  return true;
};
