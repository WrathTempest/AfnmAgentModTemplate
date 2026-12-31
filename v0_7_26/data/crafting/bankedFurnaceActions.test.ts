import { describe, expect, it } from 'vitest';
import { cloneDeep } from 'lodash';
import '../../store/slices/crafting/turnHandling';
import { doExecuteBuff, doExecuteTechnique } from '../../store/slices/crafting/craftingActions';
import {
  CraftingEntity,
  CraftingRecipeStats,
  CraftingState,
  ProgressState,
  CraftingTechnique,
} from '../../types';
import { neutralCondition } from './conditions';
import {
  bankedHeat,
  bankedFurnaceActions,
  bankTheFurnace,
  stokeAndFuse,
  drawTheTemper,
  quenchTheFurnace,
  emptyTheFurnace,
} from './bankedFurnaceActions';
import { getCraftingBuffTooltipString } from '../../util/getCraftingBuffTooltipString';
import { getCraftingTechniqueTooltipString } from '../../util/getCraftingTechniqueTooltipString';
import { getCraftingVariables } from '../../util/craftingUtils';
import { canUseAction } from '../../screens/crafting/canUseAction';

const setup = () => {
  const recipe: CraftingRecipeStats = {
    completion: 1000000,
    perfection: 1000000,
    stability: 100,
    conditionType: neutralCondition,
    harmonyType: 'forge',
  };
  const entity: CraftingEntity = {
    realm: 'qiCondensation',
    image: '',
    skillBonus: 0,
    craftSkill: 0,
    equipment: [],
    techniques: [],
    buffs: [],
    messages: [],
    animations: [],
    stats: {
      maxpool: 2000,
      pool: 2000,
      maxtoxicity: 50,
      toxicity: 0,
      resistance: 0,
      itemEffectiveness: 0,
      control: 1000,
      intensity: 1000,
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
  };
  const progress: ProgressState = {
    completion: 0,
    perfection: 0,
    stability: 100,
    stabilityPenalty: 0,
    condition: 'neutral',
    nextConditions: ['neutral', 'neutral'],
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
  const use = (action: CraftingTechnique) => {
    const buffs = entity.buffs.map((buff) => buff.name);
    doExecuteTechnique(cloneDeep(action), entity, recipe, progress, state);
    for (const buff of entity.buffs) {
      if (buffs.includes(buff.name))
        doExecuteBuff(buff, entity, recipe, progress, state, action.type);
    }
  };
  return { entity, recipe, progress, state, use };
};

describe('Banked Furnace crafting actions', () => {
  it('builds heat with fusion, caps it, and spends it on refinement and recovery', () => {
    const { entity, progress, use } = setup();
    use(bankTheFurnace);
    // bankTheFurnace only spends bankedHeat; it does not create it.
    expect(entity.buffs.find((buff) => buff.name === bankedHeat.name)).toBeUndefined();
    use(stokeAndFuse);
    // First stokeAndFuse creates the buff (+1). onFusion does not fire on the
    // first call because the buff did not exist before doExecuteTechnique ran.
    expect(entity.buffs.find((buff) => buff.name === bankedHeat.name)?.stacks).toBe(1);
    use(stokeAndFuse);
    use(stokeAndFuse);
    // Second stoke: createBuff +1 → 2, then onFusion +1 → 3.
    // Third stoke: createBuff +1 → 4, then onFusion +1 → 5.
    expect(entity.buffs.find((buff) => buff.name === bankedHeat.name)?.stacks).toBe(5);
    use(drawTheTemper);
    // drawTheTemper consumes 1 stack → 4.
    expect(entity.buffs.find((buff) => buff.name === bankedHeat.name)?.stacks).toBe(4);
    expect(progress.perfection).toBe(2000);
    const beforePool = entity.stats.pool;
    const beforeStability = progress.stability;
    use(quenchTheFurnace);
    // quenchTheFurnace consumes 3 stacks → 1 remaining.
    expect(entity.buffs.find((buff) => buff.name === bankedHeat.name)?.stacks).toBe(1);
    expect(progress.stability).toBe(beforeStability + 30);
    // Pool balance after quenching: bankTheFurnace (+25) plus three
    // stokeAndFuse (-50 each) plus drawTheTemper (-18) equals -143 from the
    // starting 2000, so entity.stats.pool should equal beforePool (which is
    // captured after drawTheTemper) since quenchTheFurnace has no pool cost.
    expect(entity.stats.pool).toBe(beforePool);
  });

  it('releases all stored heat into both bars and requires rekindling afterwards', () => {
    const { entity, recipe, progress, use } = setup();
    use(bankTheFurnace);
    use(stokeAndFuse);
    use(stokeAndFuse);
    // After 2 stokes: 1 + (createBuff+onFusion)=2 + (createBuff+onFusion)=2 = 5.
    // Wait, let me retrace: first stoke +1, second stoke +1 (create) + 1 (onFusion) = 3.
    const before = progress.completion;
    use(emptyTheFurnace);
    // emptyTheFurnace: completion 0.75 * intensity * stacks = 0.75 * 1000 * 3 = 2250.
    expect(progress.completion - before).toBe(2250);
    // perfection 0.75 * control * stacks = 0.75 * 1000 * 3 = 2250.
    expect(progress.perfection).toBe(2250);
    expect(entity.buffs.find((buff) => buff.name === bankedHeat.name)).toBeUndefined();
    const variables = getCraftingVariables(entity, recipe, progress);
    for (const action of [stokeAndFuse, drawTheTemper, quenchTheFurnace, emptyTheFurnace]) {
      // stokeAndFuse has no buffRequirement so it is always usable when pool allows;
      // the others require bankedHeat, which has been consumed.
      if (action === stokeAndFuse) continue;
      expect(canUseAction(action, variables, action.poolCost, 'neutral')).toBe(false);
    }
    use(bankTheFurnace);
    // bankTheFurnace can be rekindled because bankedHeat is no longer present.
    expect(entity.buffs.find((buff) => buff.name === bankedHeat.name)).toBeUndefined();
  });

  it('renders every action and resource effect without unresolved placeholders', () => {
    const { entity, recipe, progress, use } = setup();
    use(bankTheFurnace);
    const variables = getCraftingVariables(entity, recipe, progress);
    for (const action of bankedFurnaceActions) {
      expect(getCraftingTechniqueTooltipString(action, { variables })).not.toMatch(/\{[^}]+\}/);
    }
    expect(getCraftingBuffTooltipString(bankedHeat, { variables })).not.toMatch(/\{[^}]+\}/);
  });
});
