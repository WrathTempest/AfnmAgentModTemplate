/**
 * Tests for the Flame of the Azure Depths line.
 *
 * The flame banks the Qi every action spends and converts it into stored Qi at
 * one per 1% of Max Qi Pool, holding the leftover in `internalState.charge` so a
 * run of cheap actions still eventually pays out. Every point of stored Qi is
 * worth +1% Qi Control and Qi Intensity, and each action bleeds one back off.
 *
 * The strength lives entirely in internal state, not in stacks, so the stat
 * scalings read `stored` and the buff never stacks.
 *
 * Each tier keeps everything below it and adds one thing:
 *   IV  spend Qi to store it, one lost per action
 *   V   the per-action loss is skipped while stability is at or above 50%
 *   VI  restoring Qi banks too, at half rate
 */

import { describe, expect, it } from 'vitest';

// Importing turnHandling registers the crafting trigger dispatcher, as the
// slice and the action-preview simulation do.
import '../../../store/slices/crafting/turnHandling';

import { doExecuteBuff, doExecuteTechnique } from '../../../store/slices/crafting/craftingActions';
import { neutralCondition } from '../../../data/crafting/conditions';
import { getCraftingBuffTooltipString } from '../../../util/getCraftingBuffTooltipString';
import { getCraftingVariables } from '../../../util/craftingUtils';
import { changePool, createBuff } from '../../../store/slices/crafting/craftingEffects';
import {
  flameOfTheAzureDepthsIV,
  flameOfTheAzureDepthsV,
  flameOfTheAzureDepthsVI,
} from './flameOfTheAzureDepths';
import type { CraftingRecipeStats, CraftingTechnique } from '../../../types/craftingTechnique';
import type { CraftingState, ProgressState } from '../../../types/craftingState';
import type { CraftingEntity } from '../../../types/entity';
import type { FlameItem } from '../../../types/item';
import { craftingStatistics, type CraftingStatsMap } from '../../../types/stat';

const flameBuff = (item: FlameItem) => item.buffs![0].buff;

interface HarnessOptions {
  /** Starting Qi Pool. Defaults to full. */
  pool?: number;
  /** Starting stability out of a max of 100. Defaults to full. */
  stability?: number;
}

/** Max Qi Pool of 250 makes one stored Qi worth 2.5 Qi, so partial carries appear. */
const makeHarness = (item: FlameItem, opts: HarnessOptions = {}) => {
  const stats: CraftingStatsMap = {
    ...(Object.fromEntries(craftingStatistics.map((s) => [s, 0])) as CraftingStatsMap),
    maxpool: 250,
    pool: opts.pool ?? 250,
    maxtoxicity: 100,
  };
  const entity: CraftingEntity = {
    realm: 'coreFormation',
    image: '',
    stats,
    skillBonus: 0,
    craftSkill: 0,
    equipment: [],
    techniques: [],
    // Seeded below through createBuff, the way initCrafting applies an
    // equipment buff, so initialState is evaluated exactly as it is in a craft.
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
    stability: opts.stability ?? 100,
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
  createBuff(flameBuff(item), 1, entity, entity.animations, state);
  return { entity, recipe, progress, state };
};

const technique = (poolCost: number): CraftingTechnique => ({
  name: 'TestAction',
  icon: '',
  poolCost,
  stabilityCost: 0,
  successChance: 1,
  cooldown: 0,
  effects: [],
  type: 'fusion',
  realm: 'coreFormation',
  currentCooldown: 0,
});

/** Restores Qi the way a support action or a pool pill does, firing poolRestored. */
const restorePool = (
  amount: number,
  entity: CraftingEntity,
  recipe: CraftingRecipeStats,
  state: CraftingState,
) =>
  changePool(
    amount,
    entity,
    entity.animations,
    { maxpool: entity.stats.maxpool },
    {
      icon: '',
      background: '',
      completion: 0,
      perfection: 0,
      poolSpend: 0,
      poolRestore: 0,
      stabilitySpend: 0,
      stabilityRestore: 0,
    },
    recipe,
    state,
  );

/** The harness holds exactly one buff, so the flame is always the first entry. */
const live = (entity: CraftingEntity) => entity.buffs[0];
const stored = (entity: CraftingEntity) => live(entity)?.internalState?.stored;
const charge = (entity: CraftingEntity) => live(entity)?.internalState?.charge;

describe('Flame of the Azure Depths (IV)', () => {
  it('stores one Qi per 1% of Max Qi Pool an action spends', () => {
    const { entity, recipe, progress, state } = makeHarness(flameOfTheAzureDepthsIV);

    // 13 of 250 is 5.2%, so 5 stored Qi.
    doExecuteTechnique(technique(13), entity, recipe, progress, state);

    expect(stored(entity)).toBe(5);
  });

  it('holds the leftover Qi instead of rounding it away', () => {
    const { entity, recipe, progress, state } = makeHarness(flameOfTheAzureDepthsIV);

    doExecuteTechnique(technique(13), entity, recipe, progress, state);

    // 5 stored Qi cost 12.5 of the 13 spent; the remaining 0.5 is banked.
    expect(charge(entity)).toBe(0.5);
  });

  it('pays the held Qi out on a later action', () => {
    const { entity, recipe, progress, state } = makeHarness(flameOfTheAzureDepthsIV);

    doExecuteTechnique(technique(13), entity, recipe, progress, state);
    doExecuteTechnique(technique(13), entity, recipe, progress, state);

    // 0.5 held + 13 = 13.5 -> 5 more stored, 1 Qi held.
    expect(stored(entity)).toBe(10);
    expect(charge(entity)).toBe(1);
  });

  it('accumulates across actions too cheap to store on their own', () => {
    const { entity, recipe, progress, state } = makeHarness(flameOfTheAzureDepthsIV);

    // 2 Qi is 0.8% of the pool: below the 2.5 Qi one stored point costs.
    doExecuteTechnique(technique(2), entity, recipe, progress, state);
    expect(stored(entity)).toBe(0);
    expect(charge(entity)).toBe(2);

    // The second 2 Qi tips the bank over 2.5 and stores one.
    doExecuteTechnique(technique(2), entity, recipe, progress, state);
    expect(stored(entity)).toBe(1);
    expect(charge(entity)).toBe(1.5);
  });

  it('loses one stored Qi after each action', () => {
    const { entity, recipe, progress, state } = makeHarness(flameOfTheAzureDepthsIV);

    doExecuteTechnique(technique(13), entity, recipe, progress, state);
    expect(stored(entity)).toBe(5);

    // The per-action block is what processTurn runs at the end of the turn.
    doExecuteBuff(live(entity)!, entity, recipe, progress, state, 'fusion');
    expect(stored(entity)).toBe(4);
  });

  it('never drains the store below zero', () => {
    const { entity, recipe, progress, state } = makeHarness(flameOfTheAzureDepthsIV);

    doExecuteBuff(live(entity)!, entity, recipe, progress, state, 'fusion');
    doExecuteBuff(live(entity)!, entity, recipe, progress, state, 'fusion');

    // A negative store would start subtracting Control and Intensity.
    expect(stored(entity)).toBe(0);
  });

  it('is paid only for the Qi the pool actually held', () => {
    const { entity, recipe, progress, state } = makeHarness(flameOfTheAzureDepthsIV, { pool: 5 });

    // The action is priced at 13 but only 5 Qi is left, so 2% is converted.
    doExecuteTechnique(technique(13), entity, recipe, progress, state);

    expect(entity.stats.pool).toBe(0);
    expect(stored(entity)).toBe(2);
    expect(charge(entity)).toBe(0);
  });

  it('raises Qi Control and Qi Intensity by 1% per stored Qi', () => {
    const { entity, recipe, progress, state } = makeHarness(flameOfTheAzureDepthsIV);
    entity.stats.control = 100;
    entity.stats.intensity = 200;

    doExecuteTechnique(technique(13), entity, recipe, progress, state);
    expect(stored(entity)).toBe(5);

    const variables = getCraftingVariables(entity, recipe, progress);
    expect(variables.control).toBe(105);
    expect(variables.intensity).toBe(210);
  });

  it('shows the stored Qi in its tooltip, and keeps the remainder hidden', () => {
    const rendered = getCraftingBuffTooltipString({
      ...flameBuff(flameOfTheAzureDepthsIV),
      internalState: { stored: 7, charge: 1.5 },
    }).replace(/<[^>]*>/g, '');

    expect(rendered).toContain('7 Qi stored');
    // `charge` is internal bookkeeping. Surfacing the sub-1% remainder gives the
    // player a number they can do nothing with.
    expect(rendered).not.toContain('1.5');
  });
});

// ---------------------------------------------------------------------------
// Tier V: the per-action drain is skipped while the craft is holding steady.
// ---------------------------------------------------------------------------

describe('Flame of the Azure Depths (V)', () => {
  it('keeps the whole store while stability is at or above half', () => {
    const { entity, recipe, progress, state } = makeHarness(flameOfTheAzureDepthsV, {
      stability: 60,
    });

    doExecuteTechnique(technique(13), entity, recipe, progress, state);
    expect(stored(entity)).toBe(5);

    doExecuteBuff(live(entity)!, entity, recipe, progress, state, 'fusion');
    expect(stored(entity)).toBe(5);
  });

  it('still bleeds once stability falls below half', () => {
    const { entity, recipe, progress, state } = makeHarness(flameOfTheAzureDepthsV, {
      stability: 40,
    });

    doExecuteTechnique(technique(13), entity, recipe, progress, state);
    expect(stored(entity)).toBe(5);

    doExecuteBuff(live(entity)!, entity, recipe, progress, state, 'fusion');
    expect(stored(entity)).toBe(4);
  });

  it('does not bank restored Qi, which is the VI upgrade', () => {
    const { entity, recipe, progress, state } = makeHarness(flameOfTheAzureDepthsV, { pool: 100 });

    doExecuteTechnique(technique(13), entity, recipe, progress, state);
    expect(stored(entity)).toBe(5);

    // Restoring is dead time for the V: the store must not move.
    restorePool(50, entity, recipe, state);
    expect(stored(entity)).toBe(5);
  });
});

// ---------------------------------------------------------------------------
// Tier VI: restoring Qi banks as well as spending it.
// ---------------------------------------------------------------------------

describe('Flame of the Azure Depths (VI)', () => {
  it('banks restored Qi at a third of the rate of spent Qi', () => {
    const { entity, recipe, progress, state } = makeHarness(flameOfTheAzureDepthsVI, { pool: 0 });

    // 50 restored of 250 is 20% of the pool, and it takes 3% restored to bank
    // one, so 6 stored. Spending the same 50 would have stored 20.
    restorePool(50, entity, recipe, state);

    expect(stored(entity)).toBe(6);
  });

  it('feeds the same bank from both directions', () => {
    const { entity, recipe, progress, state } = makeHarness(flameOfTheAzureDepthsVI);

    // 13 spent leaves 0.5 Qi banked and 5 stored.
    doExecuteTechnique(technique(13), entity, recipe, progress, state);
    expect(stored(entity)).toBe(5);
    expect(charge(entity)).toBe(0.5);

    // 6 restored banks 2 at a third rate, so the bank reaches the 2.5 one
    // stored Qi costs. Neither source could have paid that out alone.
    restorePool(6, entity, recipe, state);
    expect(stored(entity)).toBe(6);
    expect(charge(entity)).toBe(0);
  });

  it('inherits the V tempering', () => {
    const { entity, recipe, progress, state } = makeHarness(flameOfTheAzureDepthsVI, {
      stability: 60,
    });

    doExecuteTechnique(technique(13), entity, recipe, progress, state);
    doExecuteBuff(live(entity)!, entity, recipe, progress, state, 'fusion');

    expect(stored(entity)).toBe(5);
  });
});
