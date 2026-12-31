import type { GameEventState } from '../../../../types/reduxState';
import type { EventStep, RankReactiveDialogueStep } from '../../../../types/event';

type EventStackState = {
  gameEvent: Pick<GameEventState, 'eventStepStack' | 'indexStack'>;
};

const getSelectedSteps = (
  nextEvent: RankReactiveDialogueStep,
  flags: Record<string, number>,
): EventStep[] => {
  if (flags.currentEventCharacterSectRankAvailable !== 1) {
    return nextEvent.playerEqual;
  }
  // sectRankRelation compares the player against the speaker.
  if (flags.sectRankRelation === -1) {
    return nextEvent.playerBelow;
  }
  if (flags.sectRankRelation === 0) {
    return nextEvent.playerEqual;
  }
  if (flags.sectRankRelation === 1) {
    return nextEvent.playerAbove;
  }
  return nextEvent.playerEqual;
};

export const handleRankReactiveDialogue = (
  state: EventStackState,
  nextEvent: RankReactiveDialogueStep,
  flags: Record<string, number>,
): boolean => {
  state.gameEvent.eventStepStack.push([...getSelectedSteps(nextEvent, flags)]);
  state.gameEvent.indexStack[state.gameEvent.indexStack.length - 1]++;
  state.gameEvent.indexStack.push(-1);
  return true;
};
