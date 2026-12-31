import { describe, expect, it } from 'vitest';
import {
  CraftingEntity,
  CraftingRecipeStats,
  CraftingState,
  CraftingTechnique,
  ProgressState,
} from '../../../types';
import { threefoldFoundationRecipes } from '../recipes/threefoldFoundation';
import { neutralCondition } from '../../crafting/conditions';
import { doExecuteTechnique, doExecuteBuff } from '../../../store/slices/crafting/craftingActions';
import { processTurn } from '../../../store/slices/crafting/turnHandling';
import { getCraftingVariables } from '../../../util/craftingUtils';
import { getCraftingBuffTooltipString } from '../../../util/getCraftingBuffTooltipString';
import { convergingJadeBuff, convergingJadeCauldrons } from './convergingJadeCauldron';

const setup = (buff = convergingJadeBuff) => {
  const recipe: CraftingRecipeStats = {
    completion: 1000000,
    perfection: 1000000,
    stability: 100,
    conditionType: neutralCondition,
    harmonyType: 'forge',
  };
  const entity: CraftingEntity = {
    realm: 'bodyForging',
    image: '',
    skillBonus: 0,
    craftSkill: 0,
    equipment: [],
    techniques: [],
    buffs: [{ ...buff }],
    messages: [],
    animations: [],
    stats: {
      maxpool: 200,
      pool: 200,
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
    recipe: threefoldFoundationRecipes[0],
    consumedPills: 0,
    craftingLog: [],
    player: entity,
    recipeStats: recipe,
    progressState: progress,
  };
  const run = (
    type: CraftingTechnique['type'],
    effects: CraftingTechnique['effects'] = [
      { kind: 'perfection', amount: { value: 1, stat: 'control' } },
    ],
    successChance = 1,
  ) => {
    progress.condition = 'neutral';
    const technique: CraftingTechnique = {
      name: `Test ${type}`,
      icon: '',
      poolCost: 0,
      stabilityCost: 0,
      successChance,
      cooldown: 0,
      effects,
      type,
      realm: 'bodyForging',
      currentCooldown: 0,
    };
    const before = new Set(entity.buffs.map((b) => b.name));
    doExecuteTechnique(technique, entity, recipe, progress, state);
    processTurn(entity, progress, state, recipe, technique, before);
    progress.condition = 'neutral';
  };
  return { entity, progress, recipe, state, run };
};

describe('Converging Jade Cauldron', () => {
  it('uses the same unnumbered buff for every cauldron tier', () => {
    expect(convergingJadeBuff.name).toBe('Converging Jade Cauldron');
    for (const cauldron of convergingJadeCauldrons) {
      expect(cauldron.buffs?.[0].buff).toBe(convergingJadeBuff);
    }
  });

  it.each(
    convergingJadeCauldrons.map((cauldron) => {
      const buff = cauldron.buffs?.[0].buff;
      if (!buff) throw new Error('Missing Converging Jade Cauldron buff');
      return { buff, name: cauldron.name };
    }),
  )('grants 30% of every perfection as completion, then strips on fusion ($name)', ({ buff }) => {
    const { entity, progress, run } = setup(buff);
    run('refine');
    expect(progress.perfection).toBe(1000);
    expect(progress.completion).toBe(300);
    run('refine');
    expect(progress.perfection).toBe(2000);
    expect(progress.completion).toBe(600);
    run('fusion');
    expect(entity.buffs.some((b) => b.name === buff.name)).toBe(false);
    expect(progress.completion).toBe(900);
    run('refine');
    expect(progress.perfection).toBe(4000);
    expect(progress.completion).toBe(900);
  });

  it('does not crit the completion derived from critted perfection gains', () => {
    const { entity, progress, run } = setup();
    entity.stats.critchance = 100;
    entity.stats.critmultiplier = 200;

    run('refine');

    expect(progress.perfection).toBe(2000);
    expect(progress.completion).toBe(600);
  });

  it('grants completion for perfection from any technique type', () => {
    const { progress, run } = setup();
    run('stabilize');
    expect(progress.completion).toBe(300);
    run('support');
    expect(progress.completion).toBe(600);
    run('fusion');
    expect(progress.completion).toBe(900);
    expect(progress.perfection).toBe(3000);
  });

  it('grants 30% of support-derived perfection as completion (issue 11417)', () => {
    const { entity, progress, run } = setup();
    entity.buffs.push({
      name: 'Golden Path: Third Peak',
      icon: '',
      stacks: 1,
      canStack: false,
      stats: {},
      effects: [],
      onSupport: [
        {
          kind: 'perfection',
          amount: { value: 1, stat: 'control' },
        },
      ],
      displayLocation: 'none',
    });
    run('support', [{ kind: 'stability', amount: { value: 1, stat: undefined } }]);
    expect(progress.perfection).toBe(1000);
    expect(progress.completion).toBe(300);
  });

  it('scales the completion bonus with buffed Control', () => {
    const { entity, progress, recipe, run } = setup();
    entity.buffs.push({
      name: 'Extra Control',
      icon: '',
      stacks: 1,
      canStack: false,
      stats: { control: { value: 0.5, stat: 'control' } },
      effects: [],
      displayLocation: 'none',
    });
    expect(getCraftingVariables(entity, recipe, progress).control).toBe(1500);
    run('refine');
    expect(progress.perfection).toBe(1500);
    expect(progress.completion).toBe(450);
    run('fusion', []);
    expect(getCraftingVariables(entity, recipe, progress).control).toBe(1500);
  });

  it('strips the buff on a failed Fusion so a fresh craft can start open again', () => {
    const { entity, run } = setup();
    run('fusion', [], 0);
    expect(entity.buffs.some((b) => b.name === convergingJadeBuff.name)).toBe(false);
    expect(setup().entity.buffs[0].name).toBe(convergingJadeBuff.name);
  });

  it('renders the tooltip with the completion percentage and the fusion warning', () => {
    let nested = 0;
    const tooltip = getCraftingBuffTooltipString(convergingJadeBuff, {
      variables: { control: 1000 },
      addBuff: () => {
        nested++;
      },
    });
    expect(tooltip).toContain('30');
    expect(tooltip).toContain('%');
    expect(tooltip).toContain('Fusion');
    expect(tooltip).not.toMatch(/\{[^}]+\}/);
    expect(nested).toBe(0);
  });
});
