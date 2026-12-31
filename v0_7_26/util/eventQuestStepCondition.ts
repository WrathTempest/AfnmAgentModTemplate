import type { GameEvent } from '../types/event';
import type { QuestProgressState } from '../types/quest';
import { getQuestCurrentStepIndex } from '../store/slices/questSlice';

export const isGameEventQuestStepSatisfied = (
  requiredQuestStep: GameEvent['requiredQuestStep'],
  quests: QuestProgressState[],
  flags: Record<string, number>,
): boolean => {
  if (!requiredQuestStep) {
    return true;
  }

  const questProgress = quests.find((quest) => quest.name === requiredQuestStep.questName);
  return (
    questProgress !== undefined &&
    getQuestCurrentStepIndex(questProgress, flags) === requiredQuestStep.stepIndex
  );
};
