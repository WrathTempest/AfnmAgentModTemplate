import {
  guidingLightFragment,
  legacyOfWisdomFragment,
} from '../../data/items/guidanceComprehension';
import { describe, expect, it } from 'vitest';
import { treasureSlips } from '../../data/items/tokens/treasureSlips';
import {
  guidanceSlipMissions,
  elderGuidanceSlipMissions,
  slipCombatMissions,
} from '../../data/quests/sectLocations/slipMissions';
import type { QuestProgressState } from '../../types/quest';
import { realms } from '../../types/realm';
import { getQuestRewards } from '../../util/getQuestRewards';
import { tutorialComplete } from '../../data/quests/questFlags';
import { getSlipMissionHallQuests } from './locationSlice';
import { createMissionHallRewardEvent } from './questSlice';

const quest = guidanceSlipMissions[0];
const progress: QuestProgressState = {
  name: quest.name,
  seenUpTo: -1,
  completed: [],
  killTally: {},
  raidsComplete: 0,
  guidance: {
    discipleId: 'meridian-opening-disciple',
    puppetId: 'test-puppet',
    targetTier: 1,
    completed: true,
  },
};

describe('guidance mission slip rewards', () => {
  it.each([
    { quests: guidanceSlipMissions, fragment: guidingLightFragment },
    { quests: elderGuidanceSlipMissions, fragment: legacyOfWisdomFragment },
  ])(
    'awards one $fragment.name alongside one slip in the actual mission reward event',
    ({ quests, fragment }) => {
      for (const entry of quests) {
        const flags = { realm: realms.indexOf('pillarCreation') };
        const event = createMissionHallRewardEvent([{ ...progress, name: entry.name }], flags);
        expect(event.steps).toContainEqual({
          kind: 'addItem',
          item: { name: fragment.name },
          amount: '1',
        });
        expect(event.steps).toContainEqual({
          kind: 'addItem',
          item: { name: treasureSlips.pillarCreation.name },
          amount: '1',
        });
        expect(
          getQuestRewards(entry, flags).filter((reward) => reward.kind === 'item'),
        ).toHaveLength(2);
      }
    },
  );

  it.each(realms.slice(2))('matches the highest offered vault mission tier at %s', (realm) => {
    const flags = { realm: realms.indexOf(realm), [tutorialComplete]: 1 };
    const offers = getSlipMissionHallQuests(
      flags,
      { year: 100, month: 1, day: 1, events: [], resetFlags: [] },
      realm,
    );
    const slipReward = {
      kind: 'item',
      item: { name: treasureSlips[offers[0].realm].name },
      amount: 1,
    };
    expect(getQuestRewards(quest, flags)).toContainEqual(slipReward);

    const event = createMissionHallRewardEvent([progress], flags);
    expect(event.steps).toContainEqual({
      kind: 'addItem',
      item: slipReward.item,
      amount: '1',
    });
    expect(event.steps).toContainEqual({ kind: 'favour', amount: String(quest.rewards[0].amount) });
  });

  it('caps guidance at Amethyst for players beyond Pillar Creation', () => {
    for (const realm of realms.slice(realms.indexOf('lifeFlourishing'))) {
      expect(getQuestRewards(quest, { realm: realms.indexOf(realm) })).toContainEqual({
        kind: 'item',
        item: { name: treasureSlips.pillarCreation.name },
        amount: 1,
      });
    }
  });

  it('updates the reward after a player breakthrough without changing the quest definition', () => {
    const before = getQuestRewards(quest, { realm: realms.indexOf('coreFormation') });
    const after = getQuestRewards(quest, { realm: realms.indexOf('pillarCreation') });
    expect(before).toContainEqual({
      kind: 'item',
      item: { name: treasureSlips.coreFormation.name },
      amount: 1,
    });
    expect(after).toContainEqual({
      kind: 'item',
      item: { name: treasureSlips.pillarCreation.name },
      amount: 1,
    });
    expect(quest.rewards).toContainEqual({
      kind: 'item',
      item: { name: treasureSlips.meridianOpening.name },
      amount: 1,
    });
  });

  it('preserves the fixed slip reward for combat missions', () => {
    const combatQuest = slipCombatMissions[0];
    expect(getQuestRewards(combatQuest, { realm: realms.indexOf('coreFormation') })).toEqual(
      combatQuest.rewards,
    );
  });
});
