import { describe, expect, it, vi } from 'vitest';
import type { Quest, QuestProgressState } from '../types/quest';
import type { EventStep } from '../types/event';
import { getQuestRecipeNames } from './questRecipeNames';

vi.mock('../store/slices/questSlice', () => ({
  getQuestCurrentStepIndex: () => 0,
}));

const makeQuest = (overrides: Partial<Quest> & { name: string; category: Quest['category'] }): Quest => ({
  displayName: overrides.name,
  description: '',
  steps: [],
  rewards: [],
  ...overrides,
});

const craftingStep = (recipe: string): EventStep =>
  ({
    kind: 'crafting',
    recipe,
    basicCraftSkill: 1,
    perfectCraftSkill: 2,
    perfect: [],
    basic: [],
    failed: [],
  }) as unknown as EventStep;

const questWithCraftingStep = (
  name: string,
  category: Quest['category'],
  recipe: string,
): Quest =>
  makeQuest({
    name,
    category,
    steps: [
      {
        kind: 'event',
        hint: '',
        event: {
          location: '',
          steps: [craftingStep(recipe)],
        },
      } as unknown as Quest['steps'][number],
    ],
  });

const questProgress = (name: string): QuestProgressState => ({
  name,
  seenUpTo: 0,
  completed: [],
  killTally: {},
  raidsComplete: 0,
});

describe('getQuestRecipeNames (issue #11243)', () => {
  it('does not add recipes from crafting hall missions', () => {
    const quest = questWithCraftingStep('Craft: bottleneck_pill_iii', 'craftingMission', 'bottleneck_pill_iii');
    const questMap = { [quest.name]: quest } as Record<string, Quest | undefined>;

    const names = getQuestRecipeNames([questProgress(quest.name)], {}, questMap);

    expect(names.has('bottleneck_pill_iii')).toBe(false);
  });

  it('still adds recipes from non-crafting-hall quests', () => {
    const quest = questWithCraftingStep('Forge Works', 'main', 'iron_plate_recipe');
    const questMap = { [quest.name]: quest } as Record<string, Quest | undefined>;

    const names = getQuestRecipeNames([questProgress(quest.name)], {}, questMap);

    expect(names.has('iron_plate_recipe')).toBe(true);
  });

  it('treats crafting hall recipes and other recipes independently when both quests are active', () => {
    const craftingQuest = questWithCraftingStep('Craft: bottleneck_pill_iii', 'craftingMission', 'bottleneck_pill_iii');
    const mainQuest = questWithCraftingStep('Forge Works', 'main', 'iron_plate_recipe');
    const questMap = {
      [craftingQuest.name]: craftingQuest,
      [mainQuest.name]: mainQuest,
    } as Record<string, Quest | undefined>;

    const names = getQuestRecipeNames(
      [questProgress(craftingQuest.name), questProgress(mainQuest.name)],
      {},
      questMap,
    );

    expect(names.has('bottleneck_pill_iii')).toBe(false);
    expect(names.has('iron_plate_recipe')).toBe(true);
  });
});
