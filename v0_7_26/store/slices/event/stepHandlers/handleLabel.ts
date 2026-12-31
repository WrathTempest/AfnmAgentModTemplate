import { RootState } from '../../..';
import { LabelStep } from '../../../../types/event';

export const handleLabel = (state: RootState, nextEvent: LabelStep): boolean => {
  state.gameEvent.storedStates = { ...state.gameEvent.storedStates };
  state.gameEvent.storedStates[nextEvent.label] = {
    eventStepStack: state.gameEvent.eventStepStack.map((e) => [...e]),
    indexStack: [...state.gameEvent.indexStack],
    character: state.gameEvent.character,
    poseOverrides: state.gameEvent.poseOverrides,
  };
  return true;
};
