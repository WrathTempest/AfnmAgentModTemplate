import { cloneDeep } from 'lodash';
import { describe, expect, it } from 'vitest';

import '../../../store/slices/crafting/turnHandling';

import { insight } from '../../crafting/insightActions';
import { neutralCondition } from '../../crafting/conditions';
import { doExecuteBuff } from '../../../store/slices/crafting/craftingActions';
import type { CraftingState, ProgressState } from '../../../types/craftingState';
import type { CraftingRecipeStats } from '../../../types/craftingTechnique';
import type { CraftingEntity } from '../../../types/entity';
import type { CauldronItem } from '../../../types/item';
import { applyHarmonyAugment } from '../../../util/harmonyAugment';
import { discernmentCauldronS } from './discernmentCauldron';
import { hundredfoldLensCauldronS } from './hundredfoldLensCauldron';

const recipe: CraftingRecipeStats = {
  completion: 100,
  perfection: 100,
  stability: 100,
  conditionType: neutralCondition,
  harmonyType: 'forge',
};

const makeProgress = (): ProgressState => ({
  completion: 0,
  perfection: 0,
  stability: 100,
  stabilityPenalty: 0,
  condition: 'neutral',
  nextConditions: ['neutral'],
  harmony: 0,
  step: 0,
  effectTracking: {},
  actionTracking: {},
  pillTracking: {},
});

const runHarmonizedRefine = (base: CauldronItem, quality: number, pool: number) => {
  const cauldron = cloneDeep(base);
  cauldron.harmonyAugment = { type: 'forge', quality };
  applyHarmonyAugment(cauldron);

  const cauldronBuff = cauldron.buffs?.[0]?.buff;
  if (!cauldronBuff) throw new Error(`${cauldron.name} buff missing`);

  const entity: CraftingEntity = {
    realm: cauldron.realm === 'any' ? 'lifeFlourishing' : cauldron.realm,
    image: '',
    stats: {
      maxpool: 200,
      pool,
      maxtoxicity: 100,
      toxicity: 0,
      resistance: 0,
      itemEffectiveness: 0,
      control: 100,
      intensity: 100,
      critchance: 0,
      critmultiplier: 100,
      overcrit: 0,
      overcritCapBonus: 0,
      pillsPerRound: 1,
      pillReplication: 0,
      production: 0,
      refinementCritChance: 0,
      cauldronBoost: 0,
      flameBoost: 0,
      extraFlameSlots: 0,
      qiCostReduction: 0,
      qiCostPenalty: 0,
      stabilityCostReduction: 0,
      stabilityCostPenalty: 0,
      successChanceBonus: 0,
      poolCostFlat: 0,
      completionBoost: 0,
      perfectionBoost: 0,
      stabilityBoost: 0,
      qiBoost: 0,
    },
    skillBonus: 0,
    craftSkill: 0,
    equipment: [cauldron],
    techniques: [],
    buffs: [{ ...cauldronBuff }, { ...insight, stacks: 1 }],
    messages: [],
    animations: [],
  };
  const progress = makeProgress();
  const state: CraftingState = {
    consumedPills: 0,
    craftingLog: [],
    player: entity,
    recipeStats: recipe,
    progressState: progress,
  };

  doExecuteBuff(entity.buffs[0], entity, recipe, progress, state, 'refine');

  return { cauldronBuff, entity, progress };
};

describe('Insight cauldron cost harmonies', () => {
  it('lets Discernment activate at its harmonized 10 Qi cost', () => {
    const result = runHarmonizedRefine(discernmentCauldronS, 4, 10);

    expect(result.entity.stats.pool).toBe(0);
    expect(result.entity.buffs.find((buff) => buff.name === insight.name)?.stacks).toBe(2);
  });

  it('lets Hundredfold Lens activate at its harmonized 10 Qi cost', () => {
    const result = runHarmonizedRefine(hundredfoldLensCauldronS, 4, 10);

    expect(result.entity.stats.pool).toBe(0);
    expect(result.entity.buffs.find((buff) => buff.name === insight.name)?.stacks).toBe(2);
    expect(result.progress.perfection).toBeGreaterThan(0);
  });
});
