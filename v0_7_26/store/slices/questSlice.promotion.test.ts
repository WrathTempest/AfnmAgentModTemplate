import { describe, expect, it } from 'vitest';
import { bottleneckPillIMission } from '../../data/quests/sectLocations/sectMissions';
import { slipMissionQuests } from '../../data/quests/sectLocations/slipMissions';
import {
  innerToCorePromotionRule,
  outerToInnerPromotionRule,
  sectPromotionMissionPointsFlag,
} from '../../data/sect/sectPromotionSchedule';
import type { QuestProgressState } from '../../types/quest';
import { createMissionHallRewardEvent } from './questSlice';

const progress = (name: string): QuestProgressState => ({
  name,
  seenUpTo: -1,
  completed: [],
  killTally: {},
  raidsComplete: 0,
});

describe('sect promotion mission points', () => {
  it('awards one point for a regular mission and three for an important mission', () => {
    const event = createMissionHallRewardEvent(
      [progress(bottleneckPillIMission.name), progress(slipMissionQuests[0].name)],
      { sectRank_outerDisciple: 1 },
    );
    expect(event.steps).toContainEqual({
      kind: 'flag',
      flag: sectPromotionMissionPointsFlag(outerToInnerPromotionRule),
      global: true,
      value: `${sectPromotionMissionPointsFlag(outerToInnerPromotionRule)} + 4`,
    });
  });

  it('keeps Inner Disciple progress separate from Outer Disciple progress', () => {
    const event = createMissionHallRewardEvent([progress(slipMissionQuests[0].name)], {
      sectRank_innerDisciple: 1,
    });
    expect(event.steps).toContainEqual({
      kind: 'flag',
      flag: sectPromotionMissionPointsFlag(innerToCorePromotionRule),
      global: true,
      value: `${sectPromotionMissionPointsFlag(innerToCorePromotionRule)} + 3`,
    });
  });
});
