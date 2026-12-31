export interface QuestBoardEntry {
  quest: string;
}

export interface QuestBoardStatus {
  accepted: boolean;
  completed: boolean;
}

export const getQuestBoardStatus = (
  questName: string,
  activeQuestNames: readonly string[],
  acceptedQuestNames: readonly string[],
): QuestBoardStatus => {
  const active = activeQuestNames.includes(questName);
  const acceptedFromBoard = acceptedQuestNames.includes(questName);

  return {
    accepted: active || acceptedFromBoard,
    completed: acceptedFromBoard && !active,
  };
};

export const getUnacceptedQuestBoardEntries = <T extends QuestBoardEntry>(
  entries: readonly T[],
  activeQuestNames: readonly string[],
  acceptedQuestNames: readonly string[],
): T[] => {
  return entries.filter(
    (entry) => !activeQuestNames.includes(entry.quest) && !acceptedQuestNames.includes(entry.quest),
  );
};

export const getVisibleQuestBoardEntries = <T extends QuestBoardEntry>(
  entries: readonly T[],
  activeQuestNames: readonly string[],
): T[] => {
  return entries.filter((entry) => !activeQuestNames.includes(entry.quest));
};
