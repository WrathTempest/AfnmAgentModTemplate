import { describe, expect, it } from 'vitest';
import {
  eighthMountainName,
  nineMountainSectName,
  thirdMountainName,
} from '../data/locations/locationNames';
import {
  slipCombatMissions,
  slipCraftingMissions,
  slipMissionQuests,
  guidanceSlipMissions,
} from '../data/quests/sectLocations/slipMissions';
import { sectFavourExchangeMissions } from '../data/quests/sectLocations/sectFavourExchangeMissions';
import { craftingMissions } from '../data/quests/sectLocations/sectMissions';
import type { QuestStep } from '../types/quest';
import { isQuestStepAtLocation } from './questStepLocation';

describe('vault mission locations', () => {
  it.each(guidanceSlipMissions)('allows $name trials at both sect locations', (quest) => {
    const step = quest.steps.find((entry) => entry.kind === 'guidance');
    if (!step) throw new Error('Missing guidance step');
    for (const name of [nineMountainSectName, thirdMountainName]) {
      expect(isQuestStepAtLocation(step, { name })).toBe(true);
    }
    expect(isQuestStepAtLocation(step, { name: eighthMountainName })).toBe(false);
  });
  it.each(slipCraftingMissions)('allows $name crafting at both sect locations', (quest) => {
    const step = quest.steps.find((entry) => entry.kind === 'event');
    expect(step).toBeDefined();
    if (!step) throw new Error('Missing crafting event');
    for (const name of [nineMountainSectName, thirdMountainName]) {
      expect(isQuestStepAtLocation(step, { name })).toBe(true);
    }
    expect(isQuestStepAtLocation(step, { name: eighthMountainName })).toBe(false);
  });

  it.each(slipMissionQuests)('allows $name rewards at both sect locations', (quest) => {
    const step = quest.steps.find((entry) => entry.kind === 'missionHall');
    expect(step).toBeDefined();
    if (!step) throw new Error('Missing reward step');
    for (const name of [nineMountainSectName, thirdMountainName]) {
      expect(isQuestStepAtLocation(step, { name })).toBe(true);
    }
    expect(isQuestStepAtLocation(step, { name: eighthMountainName })).toBe(false);
  });

  it.each(sectFavourExchangeMissions)(
    'allows $realm contributions and rewards at both sect locations',
    ({ quest }) => {
      const steps = quest.steps.filter(
        (step) => step.kind === 'event' || step.kind === 'missionHall',
      );
      expect(steps).toHaveLength(2);
      for (const step of steps) {
        for (const name of [nineMountainSectName, thirdMountainName]) {
          expect(isQuestStepAtLocation(step, { name })).toBe(true);
        }
        expect(isQuestStepAtLocation(step, { name: eighthMountainName })).toBe(false);
      }
    },
  );

  it.each(slipCombatMissions)('keeps $name combat on Eighth Mountain', (quest) => {
    const step = quest.steps[0];
    expect(isQuestStepAtLocation(step, { name: eighthMountainName })).toBe(true);
    for (const name of [nineMountainSectName, thirdMountainName]) {
      expect(isQuestStepAtLocation(step, { name })).toBe(false);
    }
  });

  it('preserves single-location events and ordinary mission hall turn-ins', () => {
    const event: QuestStep = {
      kind: 'event',
      hint: 'Meet the curator.',
      event: { location: nineMountainSectName, steps: [] },
    };
    expect(isQuestStepAtLocation(event, { name: nineMountainSectName })).toBe(true);
    expect(isQuestStepAtLocation(event, { name: thirdMountainName })).toBe(false);

    const reward: QuestStep = { kind: 'missionHall', hint: 'Claim your reward.' };
    expect(isQuestStepAtLocation(reward, { name: nineMountainSectName })).toBe(false);
    expect(
      isQuestStepAtLocation(reward, { name: thirdMountainName, buildings: [{ kind: 'mission' }] }),
    ).toBe(true);
  });
});

describe('regular sect crafting mission locations', () => {
  it.each(craftingMissions)('allows $name crafting and inspection at both locations', (quest) => {
    const step = quest.steps[0];
    expect(step.kind).toBe('event');
    for (const name of [nineMountainSectName, thirdMountainName]) {
      expect(isQuestStepAtLocation(step, { name })).toBe(true);
    }
    expect(isQuestStepAtLocation(step, { name: eighthMountainName })).toBe(false);
  });
});
