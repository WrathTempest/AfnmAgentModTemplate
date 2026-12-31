import { calculateOvercrit } from './crit';
/**
 * Tests for calculateOvercrit and getVariablesFromCraftingEntity
 * from craftingUtils.ts.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { getVariablesFromCraftingEntity } from './craftingUtils';
import type { CraftingEntity } from '../types/entity';
import type { CraftingStatsMap } from '../types/stat';
import type { ProgressState } from '../types/craftingState';
import type { CraftingRecipeStats } from '../types/craftingTechnique';
import type { RecipeConditionEffect } from '../types/crafting';
import type { CraftingBuff } from '../types/craftingBuff';

// ─── Fixture helpers (mirrored from craftingUtils.evaluateCondition.test.ts) ─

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

const makeProgressState = (partial: Partial<ProgressState> = {}): ProgressState => ({
  completion: 5,
  perfection: 5,
  stability: 5,
  stabilityPenalty: 0,
  condition: 'neutral',
  nextConditions: [],
  harmony: 0,
  step: 0,
  effectTracking: {},
  actionTracking: {},
  pillTracking: {},
  ...partial,
});

const makeConditionEffect = (): RecipeConditionEffect => ({
  name: 'default',
  colour: '#fff',
  conditionEffects: {
    neutral: { tooltip: '', effects: [] },
    positive: { tooltip: '', effects: [] },
    negative: { tooltip: '', effects: [] },
    veryPositive: { tooltip: '', effects: [] },
    veryNegative: { tooltip: '', effects: [] },
  },
});

const makeRecipeStats = (partial: Partial<CraftingRecipeStats> = {}): CraftingRecipeStats => ({
  completion: 10,
  perfection: 10,
  stability: 10,
  conditionType: makeConditionEffect(),
  harmonyType: 'forge',
  ...partial,
});

const makeCraftingEntity = (partial: Partial<CraftingEntity> = {}): CraftingEntity => ({
  realm: 'bodyForging',
  image: '',
  stats: makeCraftingStats(),
  skillBonus: 0,
  craftSkill: 1,
  equipment: [],
  techniques: [],
  buffs: [],
  messages: [],
  animations: [],
  ...partial,
});

const makeMinimalBuff = (name: string, stacks: number): CraftingBuff => ({
  name,
  icon: 'test',
  canStack: true,
  stats: undefined,
  effects: [],
  stacks,
  displayLocation: 'none',
});

// ─── calculateOvercrit ─────────────────────────────────────────────

describe('calculateOvercrit', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('critChance=0 never crits — multiplier=1, critCount=0, didCrit=false', () => {
    // Math.random() * 100 is always >= 0, so < 0 is never true
    const result = calculateOvercrit(0, 200);
    expect(result.didCrit).toBe(false);
    expect(result.multiplier).toBe(1);
    expect(result.critCount).toBe(0);
  });

  it('critChance=100 always crits — no excess, effectiveMult = critMultiplier', () => {
    const result = calculateOvercrit(100, 200);
    expect(result.didCrit).toBe(true);
    // effectiveCritMultiplier = 200 + 0 = 200; multiplier = 200/100 = 2
    expect(result.multiplier).toBe(2);
    expect(result.critCount).toBe(1);
  });

  it('critChance=150 always crits — excess 50 adds 75 bonus multiplier', () => {
    const result = calculateOvercrit(150, 200);
    expect(result.didCrit).toBe(true);
    expect(result.multiplier).toBe(2.75);
    expect(result.critCount).toBe(1);
  });

  it('critChance=200 always crits — excess 100 adds 150 bonus multiplier', () => {
    const result = calculateOvercrit(200, 300);
    expect(result.didCrit).toBe(true);
    expect(result.multiplier).toBe(4.5);
    expect(result.critCount).toBe(1);
  });

  it('no miss when critChance=100 and critMultiplier=100 — multiplier=1', () => {
    const result = calculateOvercrit(100, 100);
    expect(result.didCrit).toBe(true);
    expect(result.multiplier).toBe(1);
  });

  it('rolls against actualCritChance = min(critChance, 100) — crit when roll < threshold', () => {
    // mock Math.random to 0.4 → roll = 40; critChance=60 → actualCritChance=60 → 40 < 60 → crit
    vi.spyOn(Math, 'random').mockReturnValue(0.4);
    const result = calculateOvercrit(60, 200);
    expect(result.didCrit).toBe(true);
    expect(result.multiplier).toBe(2);
  });

  it('rolls against actualCritChance — miss when roll >= threshold', () => {
    // mock Math.random to 0.7 → roll = 70; critChance=60 → 70 >= 60 → miss
    vi.spyOn(Math, 'random').mockReturnValue(0.7);
    const result = calculateOvercrit(60, 200);
    expect(result.didCrit).toBe(false);
    expect(result.multiplier).toBe(1);
    expect(result.critCount).toBe(0);
  });

  it('critChance > 100 caps actualCritChance at 100 for the crit roll', () => {
    // Even with excess crit (150%), the roll is against 100, so always crits
    vi.spyOn(Math, 'random').mockReturnValue(0.999);
    const result = calculateOvercrit(150, 200);
    // 0.999 * 100 = 99.9 < 100 → still crits
    expect(result.didCrit).toBe(true);
  });

  it('zero critMultiplier with crit: multiplier=0', () => {
    const result = calculateOvercrit(100, 0);
    expect(result.didCrit).toBe(true);
    expect(result.multiplier).toBe(0);
  });

  it('converts overcrit above 90% to bonus crit multiplier at 1:2.5 ratio', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const at90 = calculateOvercrit(100, 200, 90);
    expect(at90.didCrit).toBe(true);
    expect(at90.multiplier).toBeCloseTo(20, 5);

    vi.spyOn(Math, 'random').mockReturnValue(0);
    const at100 = calculateOvercrit(100, 200, 100);
    expect(at100.didCrit).toBe(true);
    expect(at100.multiplier).toBeCloseTo(22.5, 5);

    vi.spyOn(Math, 'random').mockReturnValue(0);
    const at130 = calculateOvercrit(100, 200, 130);
    expect(at130.didCrit).toBe(true);
    expect(at130.multiplier).toBeCloseTo(30, 5);
  });

  it('overcrit excess bonus combines with excess crit chance bonus', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const result = calculateOvercrit(120, 200, 130);
    expect(result.didCrit).toBe(true);
    expect(result.critCount).toBe(10);
    expect(result.multiplier).toBeCloseTo(33, 5);
  });
});

// ─── getVariablesFromCraftingEntity ───────────────────────────────────────

describe('getVariablesFromCraftingEntity — stat passthrough', () => {
  it('maps entity stats directly to output when no buffs or conditions', () => {
    const entity = makeCraftingEntity({
      stats: makeCraftingStats({ control: 15, intensity: 25, critchance: 5 }),
    });
    const recipe = makeRecipeStats();
    const progress = makeProgressState({ completion: 0, perfection: 0, stability: 10 });

    const vars = getVariablesFromCraftingEntity(entity, recipe, progress);

    expect(vars.control).toBe(15);
    expect(vars.intensity).toBe(25);
    expect(vars.critchance).toBe(5);
    expect(vars.maxpool).toBe(100);
    expect(vars.pool).toBe(50);
  });

  it('sets maxcompletion, maxperfection, maxstability from recipe stats', () => {
    const entity = makeCraftingEntity();
    const recipe = makeRecipeStats({ completion: 20, perfection: 15, stability: 12 });
    const progress = makeProgressState();

    const vars = getVariablesFromCraftingEntity(entity, recipe, progress);

    expect(vars.maxcompletion).toBe(20);
    expect(vars.maxperfection).toBe(15);
    expect(vars.maxstability).toBe(12);
  });

  it('sets completion/perfection/stability from progress state', () => {
    const entity = makeCraftingEntity();
    const recipe = makeRecipeStats();
    const progress = makeProgressState({ completion: 7, perfection: 3, stability: 8 });

    const vars = getVariablesFromCraftingEntity(entity, recipe, progress);

    expect(vars.completion).toBe(7);
    expect(vars.perfection).toBe(3);
    expect(vars.stability).toBe(8);
  });

  it('computes completionPercentage: floor((guaranteed + bonusChance) * 100)', () => {
    const entity = makeCraftingEntity();
    // completion=5, recipe.completion=10 → getBonusAndChance(5,10) → guaranteed=0, bonusChance=0.5
    // completionPercentage = floor((0 + 0.5) * 100) = 50
    const recipe = makeRecipeStats({ completion: 10 });
    const progress = makeProgressState({ completion: 5, perfection: 0 });

    const vars = getVariablesFromCraftingEntity(entity, recipe, progress);

    expect(vars.completionPercentage).toBe(50);
  });

  it('computes completionPercentage=100 when completion exactly meets threshold', () => {
    const entity = makeCraftingEntity();
    // completion=10, recipe.completion=10 → guaranteed=1, bonusChance=0
    // completionPercentage = floor((1 + 0) * 100) = 100
    const recipe = makeRecipeStats({ completion: 10 });
    const progress = makeProgressState({ completion: 10 });

    const vars = getVariablesFromCraftingEntity(entity, recipe, progress);

    expect(vars.completionPercentage).toBe(100);
  });

  it('computes perfectionPercentage from progress.perfection and recipe.perfection', () => {
    const entity = makeCraftingEntity();
    // perfection=10, recipe.perfection=10 → guaranteed=1, bonusChance=0 → 100%
    const recipe = makeRecipeStats({ perfection: 10 });
    const progress = makeProgressState({ completion: 0, perfection: 10 });

    const vars = getVariablesFromCraftingEntity(entity, recipe, progress);

    expect(vars.perfectionPercentage).toBe(100);
  });

  it('perfectionPercentage=0 when perfection=0', () => {
    const entity = makeCraftingEntity();
    const recipe = makeRecipeStats({ perfection: 10 });
    const progress = makeProgressState({ perfection: 0 });

    const vars = getVariablesFromCraftingEntity(entity, recipe, progress);

    expect(vars.perfectionPercentage).toBe(0);
  });
});

describe('getVariablesFromCraftingEntity — buff injection', () => {
  it('adds buff stacks to output under buff name', () => {
    const buffs = [makeMinimalBuff('FlameEssence', 3)];
    const entity = makeCraftingEntity({ buffs });
    const recipe = makeRecipeStats();
    const progress = makeProgressState();

    const vars = getVariablesFromCraftingEntity(entity, recipe, progress);

    expect(vars.FlameEssence).toBe(3);
  });

  it('adds multiple buffs independently', () => {
    const buffs = [makeMinimalBuff('BuffA', 2), makeMinimalBuff('BuffB', 5)];
    const entity = makeCraftingEntity({ buffs });
    const recipe = makeRecipeStats();
    const progress = makeProgressState();

    const vars = getVariablesFromCraftingEntity(entity, recipe, progress);

    expect(vars.BuffA).toBe(2);
    expect(vars.BuffB).toBe(5);
  });

  it('skips buff with stacks=0 (falsy)', () => {
    const buffs = [makeMinimalBuff('ZeroStackBuff', 0)];
    const entity = makeCraftingEntity({ buffs });
    const recipe = makeRecipeStats();
    const progress = makeProgressState();

    const vars = getVariablesFromCraftingEntity(entity, recipe, progress);

    expect(vars.ZeroStackBuff).toBeUndefined();
  });

  it('does not include buff stats in output variables (only buff name stacks)', () => {
    const buffs = [makeMinimalBuff('PowerBuff', 4)];
    const entity = makeCraftingEntity({ buffs });
    const recipe = makeRecipeStats();
    const progress = makeProgressState();

    const vars = getVariablesFromCraftingEntity(entity, recipe, progress);

    // Buff stacks appear under the buff name
    expect(vars.PowerBuff).toBe(4);
    // But recipe stats remain from entity, not doubled
    expect(typeof vars.control).toBe('number');
  });
});

describe('getVariablesFromCraftingEntity - buffType aggregation (issue #9613)', () => {
  it('exposes the flag-safe buffType key with combined stacks across buffs of that type', () => {
    const buffs: CraftingBuff[] = [
      { ...makeMinimalBuff('Circulation Pill', 2), buffType: 'Pill' },
      { ...makeMinimalBuff('Iron Body Pill', 3), buffType: 'Pill' },
    ];
    const entity = makeCraftingEntity({ buffs });
    const recipe = makeRecipeStats();
    const progress = makeProgressState();

    const vars = getVariablesFromCraftingEntity(entity, recipe, progress);

    expect(vars.Pill).toBe(5);
  });

  it('exposes unique_<flag(buffType)> with the count of distinct buff names per group', () => {
    const buffs: CraftingBuff[] = [
      { ...makeMinimalBuff('Circulation Pill', 2), buffType: 'Pill' },
      { ...makeMinimalBuff('Iron Body Pill', 3), buffType: 'Pill' },
      { ...makeMinimalBuff('Circulation Pill', 5), buffType: 'Pill' },
    ];
    const entity = makeCraftingEntity({ buffs });
    const recipe = makeRecipeStats();
    const progress = makeProgressState();

    const vars = getVariablesFromCraftingEntity(entity, recipe, progress);

    expect(vars.unique_Pill).toBe(2);
  });

  it('does not group buffs that have no buffType', () => {
    const buffs: CraftingBuff[] = [
      { ...makeMinimalBuff('GenericBuffA', 2), buffType: undefined },
      { ...makeMinimalBuff('GenericBuffB', 3), buffType: undefined },
    ];
    const entity = makeCraftingEntity({ buffs });
    const recipe = makeRecipeStats();
    const progress = makeProgressState();

    const vars = getVariablesFromCraftingEntity(entity, recipe, progress);

    expect(vars.unique_Pill).toBeUndefined();
    expect(vars.Pill).toBeUndefined();
  });

  it('keeps groups separate per buffType', () => {
    const buffs: CraftingBuff[] = [
      { ...makeMinimalBuff('Formation Ward', 1), buffType: 'Formation' },
      { ...makeMinimalBuff('Formation Shield', 1), buffType: 'Formation' },
      { ...makeMinimalBuff('Circulation Pill', 2), buffType: 'Pill' },
      { ...makeMinimalBuff('Iron Body Pill', 1), buffType: 'Pill' },
    ];
    const entity = makeCraftingEntity({ buffs });
    const recipe = makeRecipeStats();
    const progress = makeProgressState();

    const vars = getVariablesFromCraftingEntity(entity, recipe, progress);

    expect(vars.Formation).toBe(2);
    expect(vars.Pill).toBe(3);
    expect(vars.unique_Formation).toBe(2);
    expect(vars.unique_Pill).toBe(2);
  });
});

describe('Worldpiercing Eyes crafting cap', () => {
  afterEach(() => vi.restoreAllMocks());
  it('extends chains up to 99% without removing overflow multiplier', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.95);
    expect(calculateOvercrit(100, 200, 100).critCount).toBe(1);
    expect(calculateOvercrit(100, 200, 100, 9).multiplier).toBe(11.25);
    expect(calculateOvercrit(100, 200, 100, 99)).toEqual(calculateOvercrit(100, 200, 100, 9));
  });
});

describe('Worldpiercing Eyes crafting compounding', () => {
  afterEach(() => vi.restoreAllMocks());
  it.each([10, 20])('compounds each additional contribution at %s percent growth', (growth) => {
    vi.spyOn(Math, 'random')
      .mockReturnValue(0.99)
      .mockReturnValueOnce(0)
      .mockReturnValueOnce(0)
      .mockReturnValueOnce(0)
      .mockReturnValueOnce(0);
    const result = calculateOvercrit(100, 200, 90, 0, growth);
    const factor = 1 + growth / 100;
    expect(result.critCount).toBe(4);
    expect(result.multiplier).toBeCloseTo(2 * (1 + 1 + factor + factor ** 2));
  });
  it('leaves the first additional Overcrit unchanged', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.99).mockReturnValueOnce(0).mockReturnValueOnce(0);
    expect(calculateOvercrit(100, 200, 90, 0, 20).multiplier).toBe(4);
  });
});
