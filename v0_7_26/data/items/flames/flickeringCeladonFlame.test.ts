import { describe, expect, it } from 'vitest';

import '../../../store/slices/crafting/turnHandling';

import { doExecuteBuff } from '../../../store/slices/crafting/craftingActions';
import { createBuff } from '../../../store/slices/crafting/craftingEffects';
import { neutralCondition } from '../../crafting/conditions';
import { craftingStatistics, type CraftingStatsMap } from '../../../types/stat';
import type { CraftingRecipeStats } from '../../../types/craftingTechnique';
import type { CraftingState, ProgressState } from '../../../types/craftingState';
import type { CraftingEntity } from '../../../types/entity';
import {
  celadonCycle,
  flickeringCeladonFlame,
  fusionEmber,
  refinementEmber,
  stabilityEmber,
  supportEmber,
} from './flickeringCeladonFlame';

const makeHarness = () => {
  const stats: CraftingStatsMap = {
    ...(Object.fromEntries(craftingStatistics.map((stat) => [stat, 0])) as CraftingStatsMap),
    maxpool: 100,
    pool: 20,
    maxtoxicity: 100,
    control: 100,
    intensity: 100,
  };
  const entity: CraftingEntity = {
    realm: 'lifeFlourishing',
    image: '',
    stats,
    skillBonus: 0,
    craftSkill: 0,
    equipment: [],
    techniques: [],
    buffs: [],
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
    perfection: 0,
    stability: 30,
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
  createBuff(celadonCycle, 1, entity, entity.animations, state);
  return { entity, recipe, progress, state };
};

const useAction = (
  type: 'fusion' | 'refine' | 'support' | 'stabilize',
  harness: ReturnType<typeof makeHarness>,
) => {
  const cycle = harness.entity.buffs.find((buff) => buff.name === celadonCycle.name);
  if (!cycle) {
    throw new Error('Celadon Cycle is missing');
  }
  doExecuteBuff(cycle, harness.entity, harness.recipe, harness.progress, harness.state, type);
};

const emberNames = [fusionEmber, refinementEmber, supportEmber, stabilityEmber].map(
  (ember) => ember.name,
);

describe('Flickering Celadon Flame', () => {
  it('collects one ember of each action type, then consumes all four to restore resources', () => {
    const harness = makeHarness();

    useAction('fusion', harness);
    useAction('fusion', harness);
    useAction('refine', harness);
    useAction('support', harness);

    expect(harness.entity.buffs.filter((buff) => buff.name === fusionEmber.name)).toHaveLength(1);
    expect(harness.entity.stats.pool).toBe(20);
    expect(harness.progress.stability).toBe(30);

    useAction('stabilize', harness);

    expect(harness.entity.stats.pool).toBe(30);
    expect(harness.progress.stability).toBe(40);
    expect(harness.entity.buffs.some((buff) => emberNames.includes(buff.name))).toBe(false);
  });

  it('can complete the four-ember cycle repeatedly during one craft', () => {
    const harness = makeHarness();

    for (let cycle = 0; cycle < 2; cycle++) {
      useAction('support', harness);
      useAction('stabilize', harness);
      useAction('fusion', harness);
      useAction('refine', harness);
    }

    expect(harness.entity.stats.pool).toBe(40);
    expect(harness.progress.stability).toBe(50);
    expect(harness.entity.buffs.some((buff) => emberNames.includes(buff.name))).toBe(false);
  });

});
