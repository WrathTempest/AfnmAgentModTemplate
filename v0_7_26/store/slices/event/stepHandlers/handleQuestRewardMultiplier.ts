import { RootState } from '../../..';
import { QuestRewardMultiplierStep } from '../../../../types/event';

export const handleQuestRewardMultiplier = (
  state: RootState,
  nextEvent: QuestRewardMultiplierStep,
): boolean => {
  const active = state.gameEvent.sourceQuest?.name;
  if (active) {
    state.quests.quests = state.quests.quests.map((quest) =>
      quest.name === active ? { ...quest, rewardMultiplier: nextEvent.multiplier } : quest,
    );
  }

  return true;
};
