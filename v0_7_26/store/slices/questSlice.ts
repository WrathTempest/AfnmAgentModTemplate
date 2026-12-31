import { addMetric } from '../../util/playerMetrics';
import { Action, PayloadAction, ThunkAction, createSlice } from '@reduxjs/toolkit';
import { missionHall } from '../../data/locations/sect/missionHall';
import { questMap } from '../../data/quests/quests';
import {
  EventStep,
  GameEvent,
  MissionHallQuestStep,
  QuestProgressState,
  QuestStep,
} from '../../types';
import { evalExp } from '../../util/evalExpNoFloor';
import { getKillCount } from '../../util/killTally';
import { itemFlag } from '../../util/flag';
import { getFlags } from '../../util/getFlags';
import { getGlobalModFlags } from '../../util/globalModFlags';
import type { RootState } from '..';
import { ExpeditionState, QuestState } from '../../types/reduxState';
import { setFlag } from './gameDataSlice';
import { fallenStarsUnlocked } from '../../data/flags/unlockFlags';
import { t } from '../../util/translation';
import { isQuestExpired } from '../../util/questDeadline';
import {
  innerToCorePromotionRule,
  outerToInnerPromotionRule,
  sectPromotionMissionPointsFlag,
} from '../../data/sect/sectPromotionSchedule';
import { guilds } from '../../data/guilds/guilds';
import type { CalendarState } from '../../types/reduxState';
import type { Item } from '../../types/item';
import type { StoredStyle } from '../../types/entity';
import { getQuestRewards } from '../../util/getQuestRewards';
import { updateBuildingState } from './locationSlice';
import { removeGuildAcceptedQuest } from './guildSlice';

const initialState: QuestState = {
  quests: [],
};

/** Match the journal's category, guild, and acceptance order, including collapsed groups. */
export const getQuestsInJournalOrder = (quests: QuestProgressState[]): QuestProgressState[] => {
  const categoryQuests = (category: string, guild?: string) =>
    quests.filter(
      (progress) =>
        questMap[progress.name]?.category === category &&
        (!guild || questMap[progress.name]?.guild === guild),
    );
  return [
    ...categoryQuests('breakthrough'),
    ...categoryQuests('main'),
    ...categoryQuests('side'),
    ...guilds.flatMap((guild) => categoryQuests('guild', guild.name)),
    ...categoryQuests('missionHall'),
    ...categoryQuests('craftingMission'),
    ...categoryQuests('vaultMission'),
    ...categoryQuests('requestBoard'),
  ];
};

const findFocusedQuest = (
  quests: QuestProgressState[],
  focusedQuest: string | undefined,
  canFocus: (progress: QuestProgressState) => boolean,
  previousQuests = quests,
): string | undefined => {
  const ordered = getQuestsInJournalOrder(previousQuests);
  const index = ordered.findIndex((progress) => progress.name === focusedQuest);
  const candidates = index < 0 ? ordered : [...ordered.slice(index), ...ordered.slice(0, index)];
  // Include newly accepted quests when the list is replaced at the same time as removal.
  for (const candidate of [...candidates, ...getQuestsInJournalOrder(quests)]) {
    const progress = quests.find((quest) => quest.name === candidate.name);
    if (progress && canFocus(progress)) return progress.name;
  }
  return undefined;
};

const replaceQuestList = (state: QuestState, quests: QuestProgressState[]) => {
  if (state.focusedQuest && !quests.some((quest) => quest.name === state.focusedQuest)) {
    state.focusedQuest = findFocusedQuest(quests, state.focusedQuest, () => true, state.quests);
  }
  state.quests = quests;
};

export const getQuestCurrentStepIndex = (
  questProgress: QuestProgressState,
  flags: Record<string, number>,
): number => {
  const quest = questMap[questProgress.name];
  if (!quest) {
    return -1;
  }

  let i = 0;
  for (let ii = 0; ii < quest.steps.length; ii++) {
    const step = quest.steps[ii];

    if (
      step.kind === 'event' ||
      step.kind === 'speakToCharacter' ||
      step.kind === 'wait' ||
      step.kind === 'explorationEvent'
    ) {
      if (questProgress.completed.includes(ii)) {
        i = ii;
      }
    }
  }

  while (i < quest.steps.length) {
    const step = quest.steps[i];

    if (step.kind === 'condition') {
      if (!evalExp(step.completionCondition, flags)) {
        break;
      }
    } else if (step.kind === 'collect') {
      if (step.completionCondition && evalExp(step.completionCondition, flags)) {
        // Step already satisfied by bypass condition (e.g. items were consumed but quest is done)
      } else {
        let count = flags[itemFlag(step.item)] ?? 0;
        if (step.alternates) {
          for (const item of step.alternates) {
            count += flags[itemFlag(item)] ?? 0;
          }
        }
        if (count < step.amount) {
          break;
        }
      }
    } else if (step.kind === 'sell') {
      if ((questProgress.soldItems?.[i] ?? 0) < step.amount) {
        break;
      }
    } else if (
      step.kind === 'event' ||
      step.kind === 'speakToCharacter' ||
      step.kind === 'explorationEvent'
    ) {
      if (step.completionCondition) {
        if (!evalExp(step.completionCondition, flags)) {
          break;
        }
      } else {
        if (!questProgress.completed.includes(i)) {
          break;
        }
      }
    } else if (step.kind === 'missionHall') {
      break;
    } else if (step.kind === 'guidance') {
      if (!questProgress.guidance?.completed) break;
    } else if (step.kind === 'flagValue') {
      const currentValue = flags[step.flag] ?? 0;
      if (currentValue < step.value) {
        break;
      }
    } else if (step.kind === 'kill') {
      if (getKillCount(questProgress.killTally, step.enemy) < step.amount) {
        break;
      }
    } else if (step.kind === 'wait') {
      if (
        (questProgress.waitMonths?.[i] ?? 0) < step.months &&
        !questProgress.completed.includes(i)
      ) {
        break;
      }
    } else if (step.kind === 'raid') {
      if ((questProgress.raidsComplete ?? 0) < step.amount) {
        break;
      }
    } else if (step.kind === 'expedition') {
      if ((questProgress.expeditionsComplete?.[i] ?? 0) < step.amount) {
        break;
      }
    }

    i++;
  }

  return i;
};

export const canAbandonQuest = (
  progress: QuestProgressState,
  flags: Record<string, number>,
): boolean => {
  const quest = questMap[progress.name];
  if (!quest) return false;
  if (quest.abandonment) {
    return getQuestCurrentStepIndex(progress, flags) <= quest.abandonment.throughStep;
  }
  if (quest.category === 'guild') {
    // Active tasks survive the monthly reset of acceptedQuests. Promotion quests are separate.
    const guild = guilds.find((entry) => entry.name === quest.guild);
    return Object.values(guild?.rankQuests ?? {}).some((missions) =>
      missions.some((mission) => mission.quest === progress.name),
    );
  }
  return (
    quest.category === 'missionHall' ||
    quest.category === 'vaultMission' ||
    quest.category === 'requestBoard' ||
    quest.category === 'craftingMission'
  );
};

export const isQuestTrackable = (
  progress: QuestProgressState,
  flags: Record<string, number>,
  calendar: Pick<CalendarState, 'year' | 'month'>,
): boolean => {
  const quest = questMap[progress.name];
  if (!quest) return false;
  const step = quest.steps[getQuestCurrentStepIndex(progress, flags)];
  if (
    isQuestExpired(progress, calendar, step?.kind) ||
    (quest.failureCondition && evalExp(quest.failureCondition, flags))
  ) {
    return false;
  }
  // Authored unfinished content uses a permanently false condition. Ordinary unmet
  // conditions (realm, location, time, etc.) are still objectives worth tracking.
  return !!step && !(step.kind === 'condition' && step.completionCondition.trim() === '0');
};

export const getFocusedQuest = (
  state: QuestState,
  flags: Record<string, number>,
  calendar: Pick<CalendarState, 'year' | 'month'>,
): string | undefined =>
  state.questFocusCleared
    ? undefined
    : findFocusedQuest(state.quests, state.focusedQuest, (progress) =>
        isQuestTrackable(progress, flags, calendar),
      );

/** Credit only the current objective, so one run cannot satisfy successive expedition steps. */
export const recordQuestExpeditionCompletion = (
  state: QuestState,
  expedition: Pick<ExpeditionState, 'name' | 'team' | 'failedExpedition'>,
  flags: Record<string, number>,
): void => {
  if (expedition.failedExpedition) return;
  const participants = new Set(expedition.team.map((member) => member.name));
  state.quests = state.quests.map((progress) => {
    const quest = questMap[progress.name];
    if (!quest || (quest.failureCondition && evalExp(quest.failureCondition, flags)))
      return progress;
    const index = getQuestCurrentStepIndex(progress, flags);
    const step = quest.steps[index];
    if (
      step?.kind !== 'expedition' ||
      (step.expedition && step.expedition !== expedition.name) ||
      !(step.requiredCompanions ?? []).every((name) => participants.has(name))
    ) {
      return progress;
    }
    return {
      ...progress,
      expeditionsComplete: {
        ...progress.expeditionsComplete,
        [index]: (progress.expeditionsComplete?.[index] ?? 0) + 1,
      },
    };
  });
};

export const getQuestCurrentStep = (
  questProgress: QuestProgressState,
  flags: Record<string, number>,
): QuestStep => {
  const quest = questMap[questProgress.name];
  if (!quest) {
    return {
      kind: 'condition',
      completionCondition: '0',
      hint: 'Unknown quest',
    };
  }

  let index = getQuestCurrentStepIndex(questProgress, flags);
  if (index >= quest.steps.length) {
    index = quest.steps.length - 1;
  }

  return quest.steps[index];
};

export const getQuestCurrentStepFromIndex = (
  questProgress: QuestProgressState,
  index: number,
): QuestStep => {
  const quest = questMap[questProgress.name];
  if (!quest) {
    return {
      kind: 'condition',
      completionCondition: '0',
      hint: 'Unknown quest',
    };
  }

  if (index >= quest.steps.length) {
    index = quest.steps.length - 1;
  }

  return quest.steps[index];
};

/**
 * Returns progress (current, total) for the quest's current step, or undefined
 * if that step is not numeric (event/speakToCharacter/wait etc.). Used by the
 * journal list to show "X/Y" indicators next to each quest entry so the player
 * can see at a glance how much of the objective they are currently on (items
 * collected, enemies killed, raids completed, flag values reached) they still
 * need to satisfy.
 */
export const getQuestPrimaryStepProgress = (
  questProgress: QuestProgressState,
  flags: Record<string, number>,
): { current: number; total: number } | undefined => {
  const step = getQuestCurrentStep(questProgress, flags);

  switch (step.kind) {
    case 'collect': {
      let current = flags[itemFlag(step.item)] ?? 0;
      if (step.alternates) {
        for (const alt of step.alternates) {
          current += flags[itemFlag(alt)] ?? 0;
        }
      }
      return { current, total: step.amount };
    }
    case 'kill': {
      const current = getKillCount(questProgress.killTally, step.enemy);
      return { current, total: step.amount };
    }
    case 'sell': {
      return {
        current: questProgress.soldItems?.[getQuestCurrentStepIndex(questProgress, flags)] ?? 0,
        total: step.amount,
      };
    }
    case 'raid': {
      const current = questProgress.raidsComplete ?? 0;
      return { current, total: step.amount };
    }
    case 'expedition': {
      const index = getQuestCurrentStepIndex(questProgress, flags);
      return { current: questProgress.expeditionsComplete?.[index] ?? 0, total: step.amount };
    }
    case 'flagValue': {
      const current = flags[step.flag] ?? 0;
      return { current, total: step.value };
    }
    default:
      return undefined;
  }
};

export const createMissionHallRewardEvent = (
  quests: QuestProgressState[],
  flags: Record<string, number>,
) => {
  const consumeSteps: EventStep[] = [];
  const rewardSteps: EventStep[] = [];

  for (const questState of quests) {
    const quest = questMap[questState.name];
    if (!quest) {
      continue;
    }

    const currentStep: MissionHallQuestStep = getQuestCurrentStep(
      questState,
      flags,
    ) as MissionHallQuestStep;

    if (currentStep.consume) {
      consumeSteps.push({
        kind: 'removeItem',
        item: { name: currentStep.consume.item },
        amount: '' + currentStep.consume.amount,
      });
    }

    const multiplier = questState.rewardMultiplier ?? 1;

    for (const reward of getQuestRewards(quest, flags)) {
      switch (reward.kind) {
        case 'item':
          rewardSteps.push({
            kind: 'addItem',
            item: reward.item,
            amount: '' + reward.amount * multiplier,
          });
          break;
        case 'money':
          rewardSteps.push({
            kind: 'money',
            amount: '' + reward.amount * multiplier,
          });
          break;
        case 'favour':
          rewardSteps.push({
            kind: 'favour',
            amount: '' + reward.amount * multiplier,
          });
          break;
      }
    }
  }

  const event: GameEvent = {
    recapMetric: 'missionsHandedIn',
    recapMetricAmount: quests.length,
    location: missionHall.name,
    steps: [
      {
        kind: 'text',
        text: t(
          'You enter the mission hall, placing the completed [[{count} | 1 : request | requests]] down on the counter.',
          { count: quests.length },
        ),
      },
    ],
  };

  event.steps.push(...consumeSteps);
  event.steps.push(...rewardSteps);

  const promotionRule = flags.sectRank_outerDisciple
    ? outerToInnerPromotionRule
    : flags.sectRank_innerDisciple
      ? innerToCorePromotionRule
      : undefined;
  if (promotionRule) {
    const points = quests.reduce(
      (total, questState) => {
        const category = questMap[questState.name]?.category;
        if (category === 'vaultMission') return total + 3;
        if (category === 'missionHall') return total + 1;
        return total;
      },
      0,
    );
    if (points > 0) {
      const flag = sectPromotionMissionPointsFlag(promotionRule);
      event.steps.push({ kind: 'flag', flag, global: true, value: `${flag} + ${points}` });
    }
  }

  event.steps.push({
    kind: 'text',
    text: t('With your [[{count} | 1 : reward | rewards]] received, you leave the mission hall.', {
      count: rewardSteps.length,
    }),
  });

  return event;
};

const questSlice = createSlice({
  name: 'quest',
  initialState: initialState,
  reducers: {
    setFocusedQuest: (state, action: PayloadAction<string | undefined>) => {
      if (!action.payload || state.quests.some((quest) => quest.name === action.payload)) {
        state.focusedQuest = action.payload;
        if (action.payload) {
          state.questFocusCleared = false;
        }
      }
    },
    clearFocusedQuest: (state) => {
      state.focusedQuest = undefined;
      state.questFocusCleared = true;
    },
    markQuestEventComplete: (
      state,
      payload: PayloadAction<{ name: string; stepIndex: number }>,
    ) => {
      let questState = state.quests.find((e) => e.name === payload.payload.name)!;
      questState = { ...questState };
      questState.completed = [...(questState.completed ?? []), payload.payload.stepIndex];
      state.quests = state.quests.map((e) => (e.name === questState.name ? questState : e));
    },
    storeQuestSeenTo: (state, payload: PayloadAction<{ name: string; stepIndex: number }>) => {
      let questState = state.quests.find((e) => e.name === payload.payload.name)!;
      questState = { ...questState };
      questState.seenUpTo = payload.payload.stepIndex;
      state.quests = state.quests.map((e) => (e.name === questState.name ? questState : e));
    },
    storeQuestsSeenTo: (
      state,
      payload: PayloadAction<Array<{ name: string; stepIndex: number }>>,
    ) => {
      const seenToByName = new Map(payload.payload.map(({ name, stepIndex }) => [name, stepIndex]));
      state.quests = state.quests.map((quest) => {
        const stepIndex = seenToByName.get(quest.name);
        return stepIndex !== undefined && stepIndex > quest.seenUpTo
          ? { ...quest, seenUpTo: stepIndex }
          : quest;
      });
    },
    updateQuests: (state, payload: PayloadAction<QuestState>) => {
      replaceQuestList(state, payload.payload.quests);
    },
    removeQuest: (state, payload: PayloadAction<string>) => {
      replaceQuestList(
        state,
        state.quests.filter((e) => e.name !== payload.payload),
      );
    },
    removeCompletedQuests: (state, payload: PayloadAction<Record<string, number>>) => {
      const flags = payload.payload;
      const remaining = state.quests.filter((e) => {
        const q = questMap[e.name];
        if (!q) {
          return true;
        }

        return (
          getQuestCurrentStepIndex(e, flags) < q.steps.length &&
          (!q.failureCondition || !evalExp(q.failureCondition, flags))
        );
      });
      replaceQuestList(state, remaining);
    },
    markKill: (state, payload: PayloadAction<string>) => {
      state.quests = state.quests.map((e) => ({ ...e }));
      for (const quest of state.quests) {
        quest.killTally = { ...(quest.killTally ?? {}) };
        quest.killTally[payload.payload] = (quest.killTally[payload.payload] ?? 0) + 1;
      }
    },
    markQuestItemSale: (
      state,
      action: PayloadAction<{ items: Item[]; flags: Record<string, number> }>,
    ) => {
      for (const progress of state.quests) {
        const index = getQuestCurrentStepIndex(progress, action.payload.flags);
        const step = questMap[progress.name]?.steps[index];
        if (step?.kind !== 'sell') continue;
        const sold = action.payload.items
          .filter((item) => item.name === step.item)
          .reduce((total, item) => total + item.stacks, 0);
        if (sold > 0) {
          progress.soldItems = {
            ...progress.soldItems,
            [index]: (progress.soldItems?.[index] ?? 0) + sold,
          };
        }
      }
    },
    markRaidComplete: (state) => {
      state.quests = state.quests.map((e) => ({ ...e }));
      for (const quest of state.quests) {
        quest.raidsComplete = quest.raidsComplete ?? 0;
        quest.raidsComplete = (quest.raidsComplete ?? 0) + 1;
      }
    },
    completeGuidance: (state, action: PayloadAction<string>) => {
      const quest = state.quests.find((entry) => entry.name === action.payload);
      if (quest?.guidance) {
        quest.guidance.completed = true;
        quest.guidance.storedStyles = undefined;
      }
    },
    saveGuidanceStyles: (
      state,
      action: PayloadAction<{ questName: string; styles: StoredStyle[] }>,
    ) => {
      const quest = state.quests.find((entry) => entry.name === action.payload.questName);
      if (quest?.guidance && !quest.guidance.completed) {
        quest.guidance.storedStyles = action.payload.styles;
      }
    },
  },
});

export const {
  setFocusedQuest,
  clearFocusedQuest,
  markQuestEventComplete,
  storeQuestSeenTo,
  storeQuestsSeenTo,
  updateQuests,
  removeQuest,
  removeCompletedQuests,
  markKill,
  markQuestItemSale,
  markRaidComplete,
  completeGuidance,
  saveGuidanceStyles,
} = questSlice.actions;

export const abandonQuest =
  (name: string): ThunkAction<void, RootState, unknown, Action<string>> =>
  (dispatch, getState) => {
    const state = getState();
    const progress = state.quests.quests.find((quest) => quest.name === name);
    const quest = questMap[name];
    if (!progress || !canAbandonQuest(progress, getFlags(state, getGlobalModFlags()))) {
      return;
    }

    for (const [flag, value] of Object.entries(questMap[name].abandonment?.flags ?? {})) {
      dispatch(setFlag({ flag, value }));
    }

    for (const [location, contents] of Object.entries(state.location.locations)) {
      const requestBoard = contents.buildingState?.requestBoard;
      if (requestBoard?.kind === 'requestBoard') {
        const accepted = requestBoard.accepted.filter((request) => request.quest !== name);
        if (accepted.length !== requestBoard.accepted.length) {
          dispatch(
            updateBuildingState({
              location,
              building: 'requestBoard',
              state: { ...requestBoard, accepted },
            }),
          );
        }
      }

      const missionBoard = contents.buildingState?.mission;
      if (missionBoard?.kind === 'mission') {
        const accepted = missionBoard.accepted.filter((mission) => mission.quest !== name);
        const craftingAccepted = missionBoard.craftingAccepted?.filter(
          (mission) => mission.quest !== name,
        );
        if (
          accepted.length !== missionBoard.accepted.length ||
          craftingAccepted?.length !== missionBoard.craftingAccepted?.length
        ) {
          dispatch(
            updateBuildingState({
              location,
              building: 'mission',
              state: { ...missionBoard, accepted, craftingAccepted },
            }),
          );
        }
      }
    }

    dispatch(removeGuildAcceptedQuest(name));
    dispatch(removeQuest(name));
    if (quest) addMetric('questsAbandoned/' + quest.category);
  };

export const addQuest = (
  name: string,
  options?: { deadlineMonths?: number; guidance?: QuestProgressState['guidance'] },
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const state = getState();
    const questsState = { ...state.quests };
    const deadlineMonth = options?.deadlineMonths
      ? state.calendar.year * 12 + state.calendar.month - 1 + options.deadlineMonths
      : undefined;
    questsState.quests = [
      ...questsState.quests,
      {
        name,
        seenUpTo: -1,
        completed: [],
        killTally: {},
        raidsComplete: 0,
        deadlineMonth,
        guidance: options?.guidance,
      },
    ];

    const actualQuest = questMap[name];
    for (const [flag, value] of Object.entries(actualQuest?.acceptFlags ?? {})) {
      dispatch(setFlag({ flag, value }));
    }
    if (actualQuest && actualQuest.steps.some((e) => e.kind === 'raid')) {
      dispatch(setFlag({ flag: fallenStarsUnlocked, value: 1 }));
    }

    dispatch(updateQuests(questsState));
    if (!state.quests.focusedQuest && !state.quests.questFocusCleared) {
      dispatch(setFocusedQuest(name));
    }
  };
};

export const advanceQuestsMonth = (): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const state = getState();
    const questsState = { ...state.quests };
    const flags = getFlags(state, getGlobalModFlags());
    questsState.quests = questsState.quests.flatMap((progress) => {
      const quest = { ...progress };
      const i = getQuestCurrentStepIndex(quest, flags);
      const step = getQuestCurrentStepFromIndex(quest, i);
      if (isQuestExpired(quest, state.calendar, step.kind)) return [];
      if (step.kind === 'wait') {
        quest.waitMonths = { ...(quest.waitMonths ?? {}) };
        quest.waitMonths[i] = (quest.waitMonths[i] ?? 0) + 1;

        if (quest.waitMonths[i] >= step.months) {
          quest.completed = [...(quest.completed ?? []), i];
        }
      }
      return [quest];
    });

    dispatch(updateQuests(questsState));
  };
};

export default questSlice.reducer;
