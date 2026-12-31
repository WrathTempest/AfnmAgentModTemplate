/**
 * Tests for craftingSimulation.ts
 *
 * Both exported functions (simulateTechniqueExecution, previewCraftingTechnique)
 * operate on deep clones of their inputs so the real game state is never mutated.
 * The inner doExecuteTechnique / processTurn calls are mocked to keep tests fast
 * and deterministic.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { simulateTechniqueExecution, previewCraftingTechnique } from './craftingSimulation';
import type { CraftingTechnique, CraftingRecipeStats } from '../types/craftingTechnique';
import type { CraftingEntity } from '../types/entity';
import type { CraftingState, ProgressState } from '../types/craftingState';
import type { RecipeConditionEffect } from '../types/crafting';

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

vi.mock('../store/slices/crafting/craftingActions', () => ({
  doExecuteTechnique: vi.fn(),
}));

vi.mock('../store/slices/crafting/turnHandling', () => ({
  processTurn: vi.fn(),
}));

import { doExecuteTechnique } from '../store/slices/crafting/craftingActions';
import { processTurn } from '../store/slices/crafting/turnHandling';

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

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
  completion: 100,
  perfection: 100,
  stability: 100,
  conditionType: makeRecipeConditionEffect(),
  harmonyType: 'forge',
});

const makeTechnique = (): CraftingTechnique => ({
  name: 'TestTechnique',
  icon: 'test.png',
  poolCost: 10,
  stabilityCost: 5,
  successChance: 100,
  cooldown: 2,
  effects: [],
  type: 'fusion',
  realm: 'mundane',
  currentCooldown: 0,
});

const makeCraftingStats = () => ({
  maxpool: 200,
  pool: 100,
  maxtoxicity: 50,
  toxicity: 0,
  resistance: 0,
  itemEffectiveness: 0,
  control: 0,
  intensity: 0,
  critchance: 50,
  critmultiplier: 150,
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
  realm: 'mundane',
  image: 'player.png',
  stats: makeCraftingStats(),
  skillBonus: 0,
  craftSkill: 0,
  equipment: [],
  techniques: [],
  buffs: [],
  messages: [],
  animations: [],
});

const makeProgressState = (): ProgressState => ({
  completion: 0,
  perfection: 0,
  stability: 100,
  stabilityPenalty: 0,
  condition: 'neutral',
  nextConditions: [],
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

// ---------------------------------------------------------------------------
// simulateTechniqueExecution
// ---------------------------------------------------------------------------

describe('simulateTechniqueExecution', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('returns all current values with zero deltas when mocks do nothing', () => {
    const progress = makeProgressState();
    progress.completion = 40;
    progress.perfection = 20;
    progress.stability = 80;
    const entity = makeCraftingEntity();
    entity.stats.pool = 60;

    const result = simulateTechniqueExecution(
      makeTechnique(),
      entity,
      makeRecipeStats(),
      progress,
      makeState(),
    );

    expect(result.completion).toBe(40);
    expect(result.perfection).toBe(20);
    expect(result.stability).toBe(80);
    expect(result.pool).toBe(60);
    expect(result.completionDelta).toBe(0);
    expect(result.perfectionDelta).toBe(0);
    expect(result.stabilityDelta).toBe(0);
    expect(result.poolDelta).toBe(0);
  });

  it('returns correct deltas when doExecuteTechnique mutates cloned progress', () => {
    vi.mocked(doExecuteTechnique).mockImplementation(
      (_tech, _ent, _rec, progress: ProgressState) => {
        progress.completion += 30;
        progress.perfection += 10;
        return { poolCost: 0, stabilityCost: 0, succeeded: true };
      },
    );

    const progress = makeProgressState();
    progress.completion = 20;

    const result = simulateTechniqueExecution(
      makeTechnique(),
      makeCraftingEntity(),
      makeRecipeStats(),
      progress,
      makeState(),
    );

    expect(result.completionDelta).toBe(30);
    expect(result.perfectionDelta).toBe(10);
    expect(result.completion).toBe(50);
  });

  it('does not mutate the original progress state', () => {
    vi.mocked(doExecuteTechnique).mockImplementation(
      (_tech, _ent, _rec, progress: ProgressState) => {
        progress.completion = 999;
        return { poolCost: 0, stabilityCost: 0, succeeded: true };
      },
    );

    const progress = makeProgressState();
    progress.completion = 10;

    simulateTechniqueExecution(
      makeTechnique(),
      makeCraftingEntity(),
      makeRecipeStats(),
      progress,
      makeState(),
    );

    expect(progress.completion).toBe(10);
  });

  it('does not mutate the original entity', () => {
    const entity = makeCraftingEntity();
    entity.stats.pool = 80;

    vi.mocked(processTurn).mockImplementation((_ent: CraftingEntity) => {
      _ent.stats.pool = 0;
    });

    simulateTechniqueExecution(
      makeTechnique(),
      entity,
      makeRecipeStats(),
      makeProgressState(),
      makeState(),
    );

    expect(entity.stats.pool).toBe(80);
  });

  it('suppresses crits by setting critchance to -1 billion on the cloned entity', () => {
    const capturedEntities: CraftingEntity[] = [];
    vi.mocked(doExecuteTechnique).mockImplementation((_tech, entity: CraftingEntity) => {
      capturedEntities.push({ ...entity, stats: { ...entity.stats } });
      return { poolCost: 0, stabilityCost: 0, succeeded: true };
    });

    const entity = makeCraftingEntity();
    entity.stats.critchance = 75;

    simulateTechniqueExecution(
      makeTechnique(),
      entity,
      makeRecipeStats(),
      makeProgressState(),
      makeState(),
    );

    expect(capturedEntities[0].stats.critchance).toBe(-1000000000);
    // Original entity is unchanged
    expect(entity.stats.critchance).toBe(75);
  });

  it('omits chance-based mastery effects while retaining guaranteed mastery effects', () => {
    let executedTechnique: CraftingTechnique | undefined;
    vi.mocked(doExecuteTechnique).mockImplementation((technique) => {
      executedTechnique = technique;
      return { poolCost: 0, stabilityCost: 0, succeeded: true };
    });

    const technique = makeTechnique();
    technique.mastery = [
      {
        kind: 'effect',
        effects: [
          {
            kind: 'stability',
            amount: { value: -5, stat: undefined },
            condition: { kind: 'chance', percentage: 25 },
          },
          { kind: 'stability', amount: { value: 2, stat: undefined } },
        ],
      },
      {
        kind: 'effect',
        condition: { kind: 'chance', percentage: 25 },
        effects: [{ kind: 'stability', amount: { value: 5, stat: undefined } }],
      },
      { kind: 'intensity', percentage: 10 },
    ];

    simulateTechniqueExecution(
      technique,
      makeCraftingEntity(),
      makeRecipeStats(),
      makeProgressState(),
      makeState(),
    );

    expect(executedTechnique?.mastery).toEqual([
      {
        kind: 'effect',
        effects: [{ kind: 'stability', amount: { value: 2, stat: undefined } }],
      },
      { kind: 'intensity', percentage: 10 },
    ]);
    expect(technique.mastery).toHaveLength(3);
  });

  it('increments technique currentCooldown before calling processTurn', () => {
    const capturedTechniques: CraftingTechnique[] = [];
    vi.mocked(processTurn).mockImplementation(
      (_ent, _prog, _state, _rec, technique: CraftingTechnique) => {
        capturedTechniques.push({ ...technique });
      },
    );

    const technique = makeTechnique();
    technique.currentCooldown = 0;

    simulateTechniqueExecution(
      technique,
      makeCraftingEntity(),
      makeRecipeStats(),
      makeProgressState(),
      makeState(),
    );

    expect(capturedTechniques[0].currentCooldown).toBe(1);
    // Original technique not mutated
    expect(technique.currentCooldown).toBe(0);
  });

  it('calls both doExecuteTechnique and processTurn', () => {
    simulateTechniqueExecution(
      makeTechnique(),
      makeCraftingEntity(),
      makeRecipeStats(),
      makeProgressState(),
      makeState(),
    );

    expect(doExecuteTechnique).toHaveBeenCalledOnce();
    expect(processTurn).toHaveBeenCalledOnce();
  });

  it('returns zero deltas and initial values when doExecuteTechnique throws', () => {
    vi.mocked(doExecuteTechnique).mockImplementation(() => {
      throw new Error('simulate error');
    });

    const progress = makeProgressState();
    progress.completion = 55;
    progress.perfection = 30;
    progress.stability = 70;
    const entity = makeCraftingEntity();
    entity.stats.pool = 45;

    const result = simulateTechniqueExecution(
      makeTechnique(),
      entity,
      makeRecipeStats(),
      progress,
      makeState(),
    );

    expect(result.completionDelta).toBe(0);
    expect(result.perfectionDelta).toBe(0);
    expect(result.stabilityDelta).toBe(0);
    expect(result.poolDelta).toBe(0);
    expect(result.completion).toBe(55);
    expect(result.perfection).toBe(30);
    expect(result.stability).toBe(70);
    expect(result.pool).toBe(45);
  });

  it('returns zero deltas and initial values when processTurn throws', () => {
    vi.mocked(processTurn).mockImplementation(() => {
      throw new Error('processTurn error');
    });

    const progress = makeProgressState();
    progress.stability = 60;

    const result = simulateTechniqueExecution(
      makeTechnique(),
      makeCraftingEntity(),
      makeRecipeStats(),
      progress,
      makeState(),
    );

    expect(result.stabilityDelta).toBe(0);
    expect(result.stability).toBe(60);
  });

  it('includes pool changes from processTurn in the delta', () => {
    vi.mocked(processTurn).mockImplementation((_ent: CraftingEntity) => {
      _ent.stats.pool -= 20;
    });

    const entity = makeCraftingEntity();
    entity.stats.pool = 100;

    const result = simulateTechniqueExecution(
      makeTechnique(),
      entity,
      makeRecipeStats(),
      makeProgressState(),
      makeState(),
    );

    expect(result.poolDelta).toBe(-20);
    expect(result.pool).toBe(80);
  });
});

// ---------------------------------------------------------------------------
// previewCraftingTechnique
// ---------------------------------------------------------------------------

describe('previewCraftingTechnique', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('returns original state when player is undefined', () => {
    const state: CraftingState = {
      ...makeState(),
      recipeStats: makeRecipeStats(),
      progressState: makeProgressState(),
    };

    const result = previewCraftingTechnique(makeTechnique(), state);

    expect(result).toBe(state);
    expect(doExecuteTechnique).not.toHaveBeenCalled();
  });

  it('returns original state when recipeStats is undefined', () => {
    const state: CraftingState = {
      ...makeState(),
      player: makeCraftingEntity(),
      progressState: makeProgressState(),
    };

    const result = previewCraftingTechnique(makeTechnique(), state);

    expect(result).toBe(state);
    expect(doExecuteTechnique).not.toHaveBeenCalled();
  });

  it('returns original state when progressState is undefined', () => {
    const state: CraftingState = {
      ...makeState(),
      player: makeCraftingEntity(),
      recipeStats: makeRecipeStats(),
    };

    const result = previewCraftingTechnique(makeTechnique(), state);

    expect(result).toBe(state);
    expect(doExecuteTechnique).not.toHaveBeenCalled();
  });

  it('returns a new state object (not the original) when all fields present', () => {
    const state: CraftingState = {
      ...makeState(),
      player: makeCraftingEntity(),
      recipeStats: makeRecipeStats(),
      progressState: makeProgressState(),
    };

    const result = previewCraftingTechnique(makeTechnique(), state);

    expect(result).not.toBe(state);
  });

  it('does not mutate the original state', () => {
    vi.mocked(doExecuteTechnique).mockImplementation(
      (_tech, _ent, _rec, progress: ProgressState) => {
        progress.completion = 999;
        return { poolCost: 0, stabilityCost: 0, succeeded: true };
      },
    );

    const originalProgress = makeProgressState();
    originalProgress.completion = 5;
    const state: CraftingState = {
      ...makeState(),
      player: makeCraftingEntity(),
      recipeStats: makeRecipeStats(),
      progressState: originalProgress,
    };

    previewCraftingTechnique(makeTechnique(), state);

    expect(state.progressState!.completion).toBe(5);
  });

  it('calls doExecuteTechnique and processTurn with full state present', () => {
    const state: CraftingState = {
      ...makeState(),
      player: makeCraftingEntity(),
      recipeStats: makeRecipeStats(),
      progressState: makeProgressState(),
    };

    previewCraftingTechnique(makeTechnique(), state);

    expect(doExecuteTechnique).toHaveBeenCalledOnce();
    expect(processTurn).toHaveBeenCalledOnce();
  });

  it('increments technique currentCooldown before calling processTurn', () => {
    const capturedTechniques: CraftingTechnique[] = [];
    vi.mocked(processTurn).mockImplementation(
      (_ent, _prog, _state, _rec, technique: CraftingTechnique) => {
        capturedTechniques.push({ ...technique });
      },
    );

    const technique = makeTechnique();
    technique.currentCooldown = 3;
    const state: CraftingState = {
      ...makeState(),
      player: makeCraftingEntity(),
      recipeStats: makeRecipeStats(),
      progressState: makeProgressState(),
    };

    previewCraftingTechnique(technique, state);

    expect(capturedTechniques[0].currentCooldown).toBe(4);
    // Original not mutated
    expect(technique.currentCooldown).toBe(3);
  });

  it('reflects changes made by doExecuteTechnique in the returned state', () => {
    vi.mocked(doExecuteTechnique).mockImplementation(
      (_tech, _ent, _rec, progress: ProgressState) => {
        progress.completion = 75;
        return { poolCost: 0, stabilityCost: 0, succeeded: true };
      },
    );

    const state: CraftingState = {
      ...makeState(),
      player: makeCraftingEntity(),
      recipeStats: makeRecipeStats(),
      progressState: makeProgressState(),
    };

    const result = previewCraftingTechnique(makeTechnique(), state);

    expect(result.progressState?.completion).toBe(75);
  });

  it('still returns simulated state on error (catches exception internally)', () => {
    vi.mocked(doExecuteTechnique).mockImplementation(() => {
      throw new Error('preview error');
    });

    const state: CraftingState = {
      ...makeState(),
      player: makeCraftingEntity(),
      recipeStats: makeRecipeStats(),
      progressState: makeProgressState(),
    };

    // Should not throw
    expect(() => previewCraftingTechnique(makeTechnique(), state)).not.toThrow();
  });

  it('does not crit-suppress (unlike simulateTechniqueExecution)', () => {
    const capturedEntities: CraftingEntity[] = [];
    vi.mocked(doExecuteTechnique).mockImplementation((_tech, entity: CraftingEntity) => {
      capturedEntities.push({ ...entity, stats: { ...entity.stats } });
      return { poolCost: 0, stabilityCost: 0, succeeded: true };
    });

    const player = makeCraftingEntity();
    player.stats.critchance = 42;
    const state: CraftingState = {
      ...makeState(),
      player,
      recipeStats: makeRecipeStats(),
      progressState: makeProgressState(),
    };

    previewCraftingTechnique(makeTechnique(), state);

    expect(capturedEntities[0].stats.critchance).toBe(42);
  });
});
