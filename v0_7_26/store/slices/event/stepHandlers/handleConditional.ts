import { RootState } from '../../..';
import { ConditionalStep } from '../../../../types/event';
import { evalExpWithCatch } from '../../../../util/evalExpNoFloor';

export const handleConditional = (
  state: RootState,
  nextEvent: ConditionalStep,
  flags: Record<string, number>,
): boolean => {
  for (const branch of nextEvent.branches) {
    if (evalExpWithCatch(branch.condition, flags, 1)) {
      state.gameEvent.eventStepStack.push([...branch.children]);
      state.gameEvent.indexStack[state.gameEvent.indexStack.length - 1]++;
      state.gameEvent.indexStack.push(-1);
      return true;
    }
  }
  return true;
};
