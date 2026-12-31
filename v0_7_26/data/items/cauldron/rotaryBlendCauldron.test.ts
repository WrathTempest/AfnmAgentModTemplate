/**
 * Test the Internal Rotation buff on the Rotary Blend Cauldron. Specifically
 * verify that stacks transfer correctly when switching between fusion and
 * refine actions (the convert-all-Precision-to-Vigor / convert-all-Vigor-to-
 * Precision effects).
 *
 * Per the buff's tooltip, fusion actions should:
 *   1. gain Vigor
 *   2. additionally, convert all Precision to Vigor
 *
 * Refine actions should:
 *   1. gain Precision
 *   2. additionally, convert all Vigor to Precision
 */

import { describe, it, expect } from 'vitest';
import { rotaryBlendCauldron, rotaryBlendCauldronS } from './rotaryBlendCauldron';
import { createBuff } from '../../../store/slices/crafting/craftingEffects';
import { doExecuteBuff } from '../../../store/slices/crafting/craftingActions';
import { getExpandedTemplate } from '../../../util/translation';
import type { CraftingEntity } from '../../../types/entity';
import type { CraftingRecipeStats } from '../../../types/craftingTechnique';
import type { CraftingState, ProgressState } from '../../../types/craftingState';
import type { RecipeConditionEffect } from '../../../types/crafting';

const internalRotationBuff =
  rotaryBlendCauldron.buffs?.[0]?.buff ??
  (() => {
    throw new Error('Internal Rotation buff missing');
  })();

const makeRecipeConditionEffect = (): RecipeConditionEffect => ({
  name: 'test',
  colour: '#fff',
  conditionEffects: {
    neutral: { tooltip: 'neutral', effects: [] },
    positive: { tooltip: 'positive', effects: [] },
    negative: { tooltip: 'negative', effects: [] },
    veryPositive: { tooltip: 'veryPositive', effects: [] },
    veryNegative: { tooltip: 'veryNegative', effects: [] },
  },
});

const makeRecipeStats = (): CraftingRecipeStats => ({
  completion: 1400,
  perfection: 1400,
  stability: 50,
  conditionType: makeRecipeConditionEffect(),
  harmonyType: 'forge',
});

const makeCraftingStats = () => ({
  maxpool: 200,
  pool: 200,
  maxtoxicity: 50,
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
});

const makeCraftingEntity = (): CraftingEntity => ({
  realm: 'lifeFlourishing',
  image: 'player.png',
  stats: makeCraftingStats(),
  skillBonus: 0,
  craftSkill: 0,
  equipment: [rotaryBlendCauldron],
  techniques: [],
  buffs: [],
  messages: [],
  animations: [],
});

const makeProgressState = (): ProgressState => ({
  completion: 0,
  perfection: 0,
  stability: 50,
  stabilityPenalty: 0,
  condition: 'neutral',
  nextConditions: ['neutral', 'neutral', 'neutral'],
  harmony: 0,
  step: 0,
  effectTracking: {},
  actionTracking: {},
  pillTracking: {},
});

const makeState = (): CraftingState => ({
  consumedPills: 0,
  craftingLog: [],
});

const findBuff = (entity: CraftingEntity, name: string) =>
  entity.buffs.find((b) => b.name === name);

const runBuff = (
  entity: CraftingEntity,
  recipe: CraftingRecipeStats,
  progress: ProgressState,
  state: CraftingState,
  techniqueType: 'fusion' | 'refine',
) => {
  const irBuff = findBuff(entity, 'Internal Rotation');
  if (!irBuff) throw new Error('No Internal Rotation buff');
  doExecuteBuff(irBuff, entity, recipe, progress, state, techniqueType);
};

describe('Rotary Blend Cauldron - Internal Rotation', () => {
  it('first fusion: gains 1 Vigor, no Precision to convert', () => {
    const entity = makeCraftingEntity();
    const state = makeState();
    const recipe = makeRecipeStats();
    const progress = makeProgressState();
    createBuff(internalRotationBuff, 1, entity, entity.animations, state);

    runBuff(entity, recipe, progress, state, 'fusion');

    expect(findBuff(entity, 'Vigor')?.stacks).toBe(1);
    expect(findBuff(entity, 'Precision')).toBeUndefined();
  });

  it('first refine: gains 1 Precision, no Vigor to convert', () => {
    const entity = makeCraftingEntity();
    const state = makeState();
    const recipe = makeRecipeStats();
    const progress = makeProgressState();
    createBuff(internalRotationBuff, 1, entity, entity.animations, state);

    runBuff(entity, recipe, progress, state, 'refine');

    expect(findBuff(entity, 'Precision')?.stacks).toBe(1);
    expect(findBuff(entity, 'Vigor')).toBeUndefined();
  });

  it('switching from fusion to refine should convert all Vigor stacks to Precision', () => {
    // Reproduces the user-reported scenario: a single fusion followed by a
    // single refine. The refine should add +1 Precision from the gain AND
    // also convert the existing Vigor stacks (1) to Precision, leaving
    // Precision at 2 and Vigor at 0.
    const entity = makeCraftingEntity();
    const state = makeState();
    const recipe = makeRecipeStats();
    const progress = makeProgressState();
    createBuff(internalRotationBuff, 1, entity, entity.animations, state);

    runBuff(entity, recipe, progress, state, 'fusion');
    expect(findBuff(entity, 'Vigor')?.stacks).toBe(1);

    runBuff(entity, recipe, progress, state, 'refine');

    // Expected: Precision=2 (1 gain + 1 converted Vigor), Vigor=0.
    expect(findBuff(entity, 'Precision')?.stacks).toBe(2);
    expect(findBuff(entity, 'Vigor')?.stacks ?? 0).toBe(0);
  });

  it('switching from refine to fusion should convert all Precision stacks to Vigor', () => {
    const entity = makeCraftingEntity();
    const state = makeState();
    const recipe = makeRecipeStats();
    const progress = makeProgressState();
    createBuff(internalRotationBuff, 1, entity, entity.animations, state);

    runBuff(entity, recipe, progress, state, 'refine');
    expect(findBuff(entity, 'Precision')?.stacks).toBe(1);

    runBuff(entity, recipe, progress, state, 'fusion');

    // Expected: Vigor=2 (1 gain + 1 converted Precision), Precision=0.
    expect(findBuff(entity, 'Vigor')?.stacks).toBe(2);
    expect(findBuff(entity, 'Precision')?.stacks ?? 0).toBe(0);
  });

  it('switching preserves accumulated stacks (3 fusions then 1 refine)', () => {
    const entity = makeCraftingEntity();
    const state = makeState();
    const recipe = makeRecipeStats();
    const progress = makeProgressState();
    createBuff(internalRotationBuff, 1, entity, entity.animations, state);

    // Each fusion should add 1 Vigor
    for (let i = 0; i < 3; i++) {
      runBuff(entity, recipe, progress, state, 'fusion');
    }
    expect(findBuff(entity, 'Vigor')?.stacks).toBe(3);

    // Switching to refine: Precision = 1 (gain) + 3 (converted Vigor) = 4
    runBuff(entity, recipe, progress, state, 'refine');
    expect(findBuff(entity, 'Precision')?.stacks).toBe(4);
    expect(findBuff(entity, 'Vigor')?.stacks ?? 0).toBe(0);
  });
});

describe('Rotary Blend Cauldron S - 4-star harmony tooltips', () => {
  // Issue #7477: the 4-star harmony bonuses on the Rotary Blend Cauldron S
  // rendered as "Increase Precision's Control per stack by 0.01" / "Increase
  // Vigor's Intensity per stack by 0.01". The raw step value (0.01) is shown
  // verbatim from the {change} placeholder, so the player reads it as
  // "increases by 0". The underlying game effect is +1% added directly to the stat per
  // stack (the step is 0.01 = 1% of the underlying intensity/control stat),
  // so the tooltip should display "1%" instead of the raw decimal.
  const eccentricDecreeTooltip = rotaryBlendCauldronS.upgradeHarmonies?.eccentricDecree?.tooltip;
  const enhancingEchoTooltip = rotaryBlendCauldronS.upgradeHarmonies?.enhancingEcho?.tooltip;

  it('reports the eccentric decree harmony upgrade', () => {
    expect(eccentricDecreeTooltip).toBeDefined();
  });

  it('reports the enhancing echo harmony upgrade', () => {
    expect(enhancingEchoTooltip).toBeDefined();
  });

  it('renders the eccentric decree 4-star bonus as a percentage, not a raw 0.01', () => {
    const rendered = getExpandedTemplate(eccentricDecreeTooltip!);
    expect(rendered).toContain('Precision');
    expect(rendered).toContain('Control');
    expect(rendered).toContain('20%');
    expect(rendered).not.toContain('0.01');
  });

  it('renders the enhancing echo 4-star bonus as a percentage, not a raw 0.01', () => {
    const rendered = getExpandedTemplate(enhancingEchoTooltip!);
    expect(rendered).toContain('Vigor');
    expect(rendered).toContain('Intensity');
    expect(rendered).toContain('20%');
    expect(rendered).not.toContain('0.01');
  });
});
