import { questMap } from '../../../../data/quests/quests';
import { AddQuestStep } from '../../../../types/event';
import { t } from '../../../../util/translation';
import { RootState } from '../../..';

export const handleQuest = (state: RootState, nextEvent: AddQuestStep) => {
  const questDisplayName = questMap[nextEvent.quest]?.displayName ?? nextEvent.quest;

  // Re-triggering the same `kind: 'quest'` step (a re-entered NPC dialogue,
  // a mod interaction, etc.) must not stack duplicate quest log entries.
  // See issue #7439. When that happens we still want to give the player some
  // feedback so they understand why nothing changed in their quest log.
  if ((state.quests.quests ?? []).some((q) => q.name === nextEvent.quest)) {
    state.gameEvent.textHistory.push({
      text: t('You already have the quest {col_result}.', {
        col_result: `<gold>${t(questDisplayName)}</gold>`,
      }),
      sfx: 'Destiny',
      quest: nextEvent.quest,
    });
    return;
  }

  state.quests.quests = [
    ...(state.quests.quests ?? []),
    { name: nextEvent.quest, seenUpTo: -1, completed: [], killTally: {}, raidsComplete: 0 },
  ];
  state.gameEvent.textHistory.push({
    text: t('Gained quest {col_result}.', { col_result: `<gold>${t(questDisplayName)}</gold>` }),
    sfx: 'Destiny',
    quest: nextEvent.quest,
  });
};
