import { RootState } from '../../..';
import { ExitStep } from '../../../../types';

export const handleExit = (state: RootState, step: ExitStep) => {
  state.gameEvent.eventStepStack = [];
  state.gameEvent.indexStack = [];

  if (step.preventQuestStepCompletion) {
    state.gameEvent.flags = { ...state.gameEvent.flags };
    state.gameEvent.flags['preventQuestStepCompletion'] = 1;
  }
};
