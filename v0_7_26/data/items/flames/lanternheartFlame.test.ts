import { describe, expect, it } from 'vitest';
import { lanternheartFlames } from './lanternheartFlame';
import '../../../store/slices/crafting/turnHandling';
import { doExecuteBuff } from '../../../store/slices/crafting/craftingActions';
import { createBuff } from '../../../store/slices/crafting/craftingEffects';
import { getCraftingVariables } from '../../../util/craftingUtils';
import { getCraftingBuffTooltipString } from '../../../util/getCraftingBuffTooltipString';
import { neutralCondition } from '../../crafting/conditions';
import type { CraftingStatsMap } from '../../../types/stat';
import type { CraftingEntity } from '../../../types/entity';
import type { CraftingState, ProgressState } from '../../../types/craftingState';
import type { CraftingCondition } from '../../../types/crafting';
import type { CraftingRecipeStats, CraftingTechniqueType } from '../../../types/craftingTechnique';
import { kindledBrilliance, lanternheartKindling } from './lanternheartFlame';

const makeCraftingStats = (partial: Partial<CraftingStatsMap> = {}): CraftingStatsMap => ({
  maxpool: 100,
  pool: 50,
  maxtoxicity: 100,
  toxicity: 0,
  resistance: 0,
  itemEffectiveness: 0,
  control: 10,
  intensity: 20,
  critchance: 0,
  critmultiplier: 100,
  overcrit: 0,
  overcritCapBonus: 0,
  pillsPerRound: 0,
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
  ...partial,
});

const harness = (kindling = lanternheartKindling) => {
  const entity: CraftingEntity = {
    realm: 'qiCondensation',
    image: '',
    stats: makeCraftingStats(),
    skillBonus: 0,
    craftSkill: 100,
    equipment: [],
    techniques: [],
    buffs: [],
    messages: [],
    animations: [],
  };
  const recipe: CraftingRecipeStats = {
    completion: 1000,
    perfection: 1000,
    stability: 100,
    conditionType: neutralCondition,
    harmonyType: 'forge',
  };
  const progress: ProgressState = {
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
  };
  const state: CraftingState = {
    consumedPills: 0,
    craftingLog: [],
    player: entity,
    recipeStats: recipe,
    progressState: progress,
  };
  createBuff(kindling, 1, entity, entity.animations, state);
  const use = (condition: CraftingCondition, type: CraftingTechniqueType = 'refine') => {
    progress.condition = condition;
    const buff = entity.buffs.find((b) => b.name === lanternheartKindling.name);
    if (!buff) throw new Error('Missing flame buff');
    doExecuteBuff(buff, entity, recipe, progress, state, type);
  };
  return { entity, recipe, progress, use };
};
describe('Lanternheart Flame', () => {
  it('applies each realm bonus to accumulated stacks during crafting', () => {
    for (const [tier, flame] of lanternheartFlames.entries()) {
      const h = harness(flame.buffs?.[0]?.buff);
      h.use('positive');
      h.use('veryPositive');
      const variables = getCraftingVariables(h.entity, h.recipe, h.progress);
      expect(variables.critchance).toBe(4 * (tier === 0 ? 3 : 4));
      expect(variables.overcrit).toBe(4);
      expect(variables.critmultiplier).toBe(100 + 4 * (tier < 2 ? 0 : tier === 2 ? 2 : 4));
    }
  });

  it.each([
    ['positive', 1],
    ['veryPositive', 3],
    ['neutral', 0],
    ['negative', 0],
    ['veryNegative', 0],
  ] as const)('grants the correct stacks for %s', (condition, count) => {
    const h = harness();
    h.use(condition);
    expect(h.entity.buffs.find((b) => b.name === kindledBrilliance.name)?.stacks ?? 0).toBe(count);
    const v = getCraftingVariables(h.entity, h.recipe, h.progress);
    expect(v.critchance).toBe(count * 3);
    expect(v.overcrit).toBe(count);
  });
  it('keeps accumulated stacks through other actions and conditions', () => {
    const h = harness();
    h.use('positive');
    h.use('veryPositive');
    for (const type of ['fusion', 'support', 'stabilize'] as const) h.use('veryPositive', type);
    h.use('negative');
    expect(h.entity.buffs.find((b) => b.name === kindledBrilliance.name)?.stacks).toBe(4);
    for (let i = 0; i < 40; i++) h.use('veryPositive');
    const v = getCraftingVariables(h.entity, h.recipe, h.progress);
    expect(v.critchance).toBe(372);
    expect(v.overcrit).toBe(124);
    expect(harness().entity.buffs.some((b) => b.name === kindledBrilliance.name)).toBe(false);
  });
  it('renders both reward amounts and registers the stacking buff tooltip', () => {
    const children: string[] = [];
    const text = getCraftingBuffTooltipString(lanternheartKindling, {
      addBuff: (b) => children.push(b.name),
    });
    expect(text).toContain('Kindled Brilliance');
    expect(text).toContain('3');
    expect(text).not.toMatch(/\{[^}]+\}/);
    expect(children).toContain(kindledBrilliance.name);
  });
});
