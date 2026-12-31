import { describe, expect, it } from 'vitest';

import '../../store/slices/crafting/turnHandling';

import { neutralCondition } from './conditions';
import { insight, perfectedUnderstanding } from './insightActions';
import { doExecuteTechnique } from '../../store/slices/crafting/craftingActions';
import type { CraftingState, ProgressState } from '../../types/craftingState';
import type { CraftingRecipeStats } from '../../types/craftingTechnique';
import type { CraftingEntity } from '../../types/entity';
import { craftingStatistics, type CraftingStatsMap } from '../../types/stat';
import { getValueForScore } from '../../util/craftingUtils';

const makeStats = (): CraftingStatsMap => ({
  ...(Object.fromEntries(craftingStatistics.map((stat) => [stat, 0])) as CraftingStatsMap),
  maxpool: 250,
  pool: 250,
  maxtoxicity: 100,
});

describe('Perfected Understanding', () => {
  it('immediately grants one Insight for each completed perfection threshold', () => {
    const entity: CraftingEntity = {
      realm: 'coreFormation',
      image: '',
      stats: makeStats(),
      skillBonus: 0,
      craftSkill: 0,
      equipment: [],
      techniques: [],
      buffs: [{ ...insight, stacks: 4 }],
      messages: [],
      animations: [],
    };
    const recipe: CraftingRecipeStats = {
      completion: 100,
      perfection: 100,
      stability: 100,
      conditionType: neutralCondition,
      harmonyType: 'forge',
    };
    const progress: ProgressState = {
      completion: 0,
      perfection: getValueForScore(2.4, recipe.perfection),
      stability: 100,
      stabilityPenalty: 0,
      condition: 'neutral',
      nextConditions: ['neutral'],
      harmony: 0,
      step: 0,
      effectTracking: {},
      actionTracking: {},
      pillTracking: {},
    };
    const state: CraftingState = {
      consumedPills: 0,
      craftingLog: [],
      player: entity,
      recipeStats: recipe,
      progressState: progress,
    };

    doExecuteTechnique(perfectedUnderstanding, entity, recipe, progress, state);

    expect(entity.buffs.find((buff) => buff.name === insight.name)?.stacks).toBe(6);
    expect(entity.buffs.filter((buff) => buff.name === perfectedUnderstanding.name)).toHaveLength(0);
  });
});
