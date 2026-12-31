import { Quest, QuestProgressState } from '../types/quest';
import { getQuestCurrentStepIndex } from '../store/slices/questSlice';
import { forEachEventStep } from './forEachEventStep';

/** Crafting hall missions are excluded so the reminder on the recipe row is not redundant (issue #11243). */
export const getQuestRecipeNames = (
  quests: QuestProgressState[],
  flagMap: Record<string, number>,
  questMap: Record<string, Quest | undefined>,
): Set<string> => {
  const names = new Set<string>();

  for (const questProgress of quests) {
    const quest = questMap[questProgress.name];
    if (!quest) {
      continue;
    }

    if (quest.category === 'craftingMission') {
      continue;
    }

    const startIndex = getQuestCurrentStepIndex(questProgress, flagMap);
    if (startIndex >= quest.steps.length) {
      continue;
    }

    for (let i = startIndex; i < quest.steps.length; i++) {
      const step = quest.steps[i];
      if (step.kind === 'event') {
        forEachEventStep(step.event.steps, (eventStep) => {
          if (eventStep.kind === 'crafting') {
            names.add(eventStep.recipe);
          }
        });
      }
    }
  }

  return names;
};
