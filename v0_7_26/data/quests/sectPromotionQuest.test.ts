import { describe, expect, it } from 'vitest';
import { rootReducer } from '../../store';
import { getQuestCurrentStepIndex } from '../../store/slices/questSlice';
import type { QuestProgressState } from '../../types/quest';
import type { SectRank } from '../../types/sect';
import { forEachEventStep } from '../../util/forEachEventStep';
import { getFlags } from '../../util/getFlags';
import { festivalNight, skipFestivalEvent } from '../events/festivalOpening';
import {
  friendsIntroEvent,
  festivalFriendsIntroTrigger,
  friendsIntroEventTrigger,
} from '../events/friendsIntro';
import {
  innerToCorePromotionRule,
  outerToInnerPromotionRule,
  SECT_PROMOTION_REQUIRED_MISSION_POINTS,
  sectPromotionMissionPointsFlag,
} from '../sect/sectPromotionSchedule';
import { sectPromotionQuest } from './sectPromotionQuest';

const progress: QuestProgressState = {
  name: sectPromotionQuest.name,
  seenUpTo: 0,
  completed: [],
  killTally: {},
  raidsComplete: 0,
};

const stepIndex = (rank: SectRank, outerPoints = 0, innerPoints = 0): number => {
  const state = structuredClone(rootReducer(undefined, { type: '@@INIT' }));
  state.sect.rank = rank;
  state.gameData.flags = {
    ...state.gameData.flags,
    [sectPromotionMissionPointsFlag(outerToInnerPromotionRule)]: outerPoints,
    [sectPromotionMissionPointsFlag(innerToCorePromotionRule)]: innerPoints,
  };
  return getQuestCurrentStepIndex(progress, getFlags(state, {}));
};

describe('sect promotion main quest', () => {
  it('guides each rank through mission eligibility and then tournament qualification', () => {
    const required = SECT_PROMOTION_REQUIRED_MISSION_POINTS;
    expect(stepIndex('outerDisciple')).toBe(0);
    expect(stepIndex('outerDisciple', required - 1)).toBe(0);
    expect(stepIndex('outerDisciple', required)).toBe(1);
    // Entering or losing a tournament leaves the player at their current rank.
    expect(stepIndex('outerDisciple', required + 1)).toBe(1);
    // Promotion must bypass previous mission points even when they have been reset.
    expect(stepIndex('innerDisciple')).toBe(2);
    expect(stepIndex('innerDisciple', 0, required - 1)).toBe(2);
    expect(stepIndex('innerDisciple', 0, required)).toBe(3);
    expect(stepIndex('coreDisciple')).toBe(4);
    expect(stepIndex('elder')).toBe(4);
  });

  it('keeps the unavailable continuation in the journal after Core Disciple promotion', () => {
    const index = stepIndex('coreDisciple');
    expect(index).toBeLessThan(sectPromotionQuest.steps.length);
    expect(sectPromotionQuest.steps[index]).toMatchObject({
      kind: 'condition',
      completionCondition: '0',
      hint: expect.stringContaining('Not available in this game version'),
    });
  });

  it.each([
    { path: 'friends introduction', steps: friendsIntroEvent.steps },
    { path: 'festival friends introduction', steps: festivalFriendsIntroTrigger.event.steps },
    { path: 'post-tutorial friends introduction', steps: friendsIntroEventTrigger.event.steps },
  ])('grants the quest through $path', ({ steps }) => {
    const grantedQuests: string[] = [];
    forEachEventStep(steps, (step) => {
      if (step.kind === 'quest') grantedQuests.push(step.quest);
    });
    expect(grantedQuests).toContain(sectPromotionQuest.name);
  });

  it.each([
    { path: 'Lu Gian induction', steps: festivalNight },
    { path: 'skip intro', steps: skipFestivalEvent.steps },
  ])(
    'waits for the friends introduction instead of granting the quest through $path',
    ({ steps }) => {
      const grantedQuests: string[] = [];
      forEachEventStep(steps, (step) => {
        if (step.kind === 'quest') grantedQuests.push(step.quest);
      });
      expect(grantedQuests).not.toContain(sectPromotionQuest.name);
    },
  );
});
