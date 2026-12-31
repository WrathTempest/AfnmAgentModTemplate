import { findQuestBattle } from '../../../../data/quests/sectBattleQuests';
import { cloneDeep } from 'lodash';
import type { RootState } from '../../..';
import type { BattleStep } from '../../../../types/event';
import { createSectRaidAssignment } from '../../../../battle/sectRaids';
import { t } from '../../../../util/translation';
import type { BattlesState } from '../../../../types/battleSimulation';
import { eventBattlePreparationKey } from '../../battleSlice';
import { isQuestExpired } from '../../../../util/questDeadline';

export function prepareEventBattle(
  state: RootState,
  step: BattleStep,
): NonNullable<BattlesState['raid']> {
  const registered = findQuestBattle(step.encounter, step.realm ?? state.player.player.realm);
  const encounter = registered ?? {
    ...step.setup,
    id: step.encounter,
    title: step.title ?? step.encounter,
    description: step.title ?? step.encounter,
    realm: step.realm,
    realmMode: step.realmMode,
    days: step.timeCostDays ?? 0,
    trial: false,
  };
  const assignment = createSectRaidAssignment(
    encounter,
    state.sect,
    state.characters,
    state.gameData.flags,
    step.realm ?? encounter.realm ?? state.player.player.realm,
    step.realmMode ?? encounter.realmMode,
  );
  return registered ? assignment : { ...assignment, definition: encounter };
}

export function handleBattle(state: RootState, step: BattleStep): void {
  const sourceQuest = state.gameEvent.sourceQuest;
  const preparationKey = sourceQuest
    ? eventBattlePreparationKey(sourceQuest, step.encounter)
    : undefined;
  const savedPreparation = preparationKey
    ? state.battles.eventPreparations?.[preparationKey]
    : undefined;
  const questProgress = sourceQuest
    ? state.quests.quests.find((quest) => quest.name === sourceQuest.name)
    : undefined;
  const canRestorePreparation =
    !!savedPreparation &&
    !!sourceQuest &&
    !!questProgress &&
    !questProgress.completed.includes(sourceQuest.index) &&
    !isQuestExpired(questProgress, state.calendar);
  if (savedPreparation && !canRestorePreparation && preparationKey) {
    delete state.battles.eventPreparations?.[preparationKey];
  }
  const prepared = canRestorePreparation
    ? savedPreparation?.raid
    : state.gameEvent.battleParty?.assignment;
  const assignment =
    prepared?.id === step.encounter && prepared.realm === (step.realm ?? state.player.player.realm)
      ? prepared
      : prepareEventBattle(state, step);
  state.gameEvent.battleParty = undefined;
  state.gameEvent.textHistory.push({
    text: `&gt; <i style="color: grey">${t('Battle')}...</i>`,
    sfx: 'Text',
  });
  state.battles = {
    ...state.battles,
    active: undefined,
    realm: assignment.realm,
    raid: assignment,
    formation: canRestorePreparation && savedPreparation
      ? savedPreparation.formation
      : { ...state.battles.formation, units: [] },
    eventStateSnapshot: cloneDeep(state.gameEvent),
  };
}
