import { RootState } from '../../..';
import { GotoLabelStep } from '../../../../types/event';

export const handleGotoLabel = (state: RootState, nextEvent: GotoLabelStep): boolean => {
  const storedState = state.gameEvent.storedStates[nextEvent.label];
  if (storedState) {
    state.gameEvent.eventStepStack = storedState.eventStepStack.map((e) => [...e]);
    state.gameEvent.indexStack = [...storedState.indexStack];
    state.gameEvent.character = storedState.character;
    state.gameEvent.poseOverrides = storedState.poseOverrides;
  }
  return true;
};
