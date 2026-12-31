import { describe, expect, it } from 'vitest';

import '../../../store/slices/crafting/turnHandling';

import { insight } from '../../crafting/insightActions';
import { doExecuteBuff } from '../../../store/slices/crafting/craftingActions';
import { neutralCondition } from '../../crafting/conditions';
import type { CraftingBuff } from '../../../types/craftingBuff';
import type { CraftingState, ProgressState } from '../../../types/craftingState';
import type { CraftingRecipeStats } from '../../../types/craftingTechnique';
import type { CraftingEntity } from '../../../types/entity';
import { hundredfoldLensCauldronBuff } from './hundredfoldLensCauldron';

const makeEntity = (buffs: CraftingBuff[], pool = 200): CraftingEntity => ({
  realm: 'lifeFlourishing',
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
  equipment: [],
  techniques: [],
  buffs,
  messages: [],
  animations: [],
});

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

const setup = (insightStacks: number, pool = 200) => {
  const buffs = [
    { ...hundredfoldLensCauldronBuff },
    ...(insightStacks > 0 ? [{ ...insight, stacks: insightStacks }] : []),
  ];
  const entity = makeEntity(buffs, pool);
  const progress = makeProgress();
  const state: CraftingState = {
    consumedPills: 0,
    craftingLog: [],
    player: entity,
    recipeStats: recipe,
    progressState: progress,
  };
  return { entity, progress, state };
};

const run = (
  entity: CraftingEntity,
  progress: ProgressState,
  state: CraftingState,
  action: 'fusion' | 'refine',
) => {
  const buff = entity.buffs.find(
    (candidate) => candidate.name === hundredfoldLensCauldronBuff.name,
  );
  if (!buff) throw new Error('Hundredfold Lens buff missing');
  doExecuteBuff(buff, entity, recipe, progress, state, action);
};

describe('Hundredfold Lens Cauldron', () => {
  it('spends 12 Qi, gains one Insight, and adds control-scaled perfection on refine', () => {
    const { entity, progress, state } = setup(1);

    run(entity, progress, state, 'refine');

    expect(entity.stats.pool).toBe(188);
    expect(entity.buffs.find((buff) => buff.name === insight.name)?.stacks).toBe(2);
    // One Insight raises 100 Control to 115; crafting effects floor 10% of that to 11.
    expect(progress.perfection).toBe(11);
  });

  it('does nothing without an existing Insight stack', () => {
    const { entity, progress, state } = setup(0);

    run(entity, progress, state, 'refine');

    expect(entity.stats.pool).toBe(200);
    expect(entity.buffs.find((buff) => buff.name === insight.name)).toBeUndefined();
    expect(progress.perfection).toBe(0);
  });

  it('does nothing when the Qi Pool cannot cover the cost', () => {
    const { entity, progress, state } = setup(1, 11);

    run(entity, progress, state, 'refine');

    expect(entity.stats.pool).toBe(11);
    expect(entity.buffs.find((buff) => buff.name === insight.name)?.stacks).toBe(1);
    expect(progress.perfection).toBe(0);
  });

  it('does nothing on fusion', () => {
    const { entity, progress, state } = setup(1);

    run(entity, progress, state, 'fusion');

    expect(entity.stats.pool).toBe(200);
    expect(entity.buffs.find((buff) => buff.name === insight.name)?.stacks).toBe(1);
    expect(progress.perfection).toBe(0);
  });
});
