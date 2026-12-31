import { changeStability } from './craftingEffects';
import { changeMaxStability } from './changeMaxStability';
import { getBuffEffectTracking } from './craftingActions';
import { getThresholdCraftingBuff } from '../../../util/getThresholdBuffs';
/**
 * Tests for the crafting trigger + internal-state system: the crafting
 * counterpart of combat's `triggeredBuffEffects` / `internalState` / `setState`.
 *
 * Everything runs against the real engine (doExecuteTechnique, doExecuteBuff,
 * changePool, the dispatcher registered by turnHandling) rather than stubs, so
 * the wiring between the resource helpers and the dispatcher is under test too.
 */

import { describe, expect, it, vi, afterEach } from 'vitest';

// Importing turnHandling is what registers the trigger dispatcher, exactly as
// the slice and the action-preview simulation do.
import '../../../store/slices/crafting/turnHandling';

import { doExecuteBuff, doExecuteTechnique } from './craftingActions';
import { changePool, consumeBuff, createBuff } from './craftingEffects';
import { neutralCondition } from '../../../data/crafting/conditions';
import { getCraftingBuffTooltipString } from '../../../util/getCraftingBuffTooltipString';
import { getValueForScore, getCraftingVariables } from '../../../util/craftingUtils';
import { stackGainedTrigger, stackLostTrigger } from '../../../types/craftingBuff';
import type { CraftingBuff } from '../../../types/craftingBuff';
import type { CraftingRecipeStats, CraftingTechnique } from '../../../types/craftingTechnique';
import type { CraftingState, ProgressState } from '../../../types/craftingState';
import type { CraftingEntity } from '../../../types/entity';
import { craftingStatistics, type CraftingStatsMap } from '../../../types/stat';
import { insight, sustainedRevelation } from '../../../data/crafting/insightActions';
import { discernmentCauldronBuff } from '../../../data/items/cauldron/discernmentCauldron';
import { hundredfoldLensCauldronBuff } from '../../../data/items/cauldron/hundredfoldLensCauldron';
import { zhiwuCraftingFollowBuff } from '../../../data/characters/zhiwuFollowBuffs';

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

const makeStats = (overrides: Partial<CraftingStatsMap> = {}): CraftingStatsMap => ({
  ...(Object.fromEntries(craftingStatistics.map((s) => [s, 0])) as CraftingStatsMap),
  maxpool: 250,
  pool: 250,
  maxtoxicity: 100,
  ...overrides,
});

const makeEntity = (buffs: CraftingBuff[], stats?: Partial<CraftingStatsMap>): CraftingEntity => ({
  realm: 'coreFormation',
  image: '',
  stats: makeStats(stats),
  skillBonus: 0,
  craftSkill: 0,
  equipment: [],
  techniques: [],
  buffs,
  messages: [],
  animations: [],
});

const makeRecipeStats = (): CraftingRecipeStats => ({
  completion: 100,
  perfection: 100,
  stability: 100,
  conditionType: neutralCondition,
  harmonyType: 'forge',
});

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

/** A no-frills fusion action that spends Qi and nothing else. */
const makeTechnique = (poolCost: number): CraftingTechnique => ({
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

interface Harness {
  entity: CraftingEntity;
  recipe: CraftingRecipeStats;
  progress: ProgressState;
  state: CraftingState;
}

const makeHarness = (buffs: CraftingBuff[], stats?: Partial<CraftingStatsMap>): Harness => {
  const entity = makeEntity(buffs, stats);
  const recipe = makeRecipeStats();
  const progress = makeProgress();
  const state: CraftingState = {
    consumedPills: 0,
    craftingLog: [],
    player: entity,
    recipeStats: recipe,
    progressState: progress,
  };
  return { entity, recipe, progress, state };
};

const findBuff = (entity: CraftingEntity, name: string) =>
  entity.buffs.find((b) => b.name === name);

// A counter buff: banks the Qi each spend cost into `charge`, then converts
// whole 10-Qi lots into stacks and keeps the remainder.
const makeCounterBuff = (overrides: Partial<CraftingBuff> = {}): CraftingBuff => ({
  name: 'Counter',
  icon: '',
  canStack: true,
  stats: undefined,
  initialState: { charge: '0' },
  effects: [],
  triggeredEffects: [
    {
      trigger: 'poolSpent',
      effects: [
        {
          kind: 'setState',
          key: 'charge',
          mode: 'add',
          value: { value: 1, stat: undefined, eqn: 'amount' },
        },
        {
          kind: 'addStack',
          stacks: { value: 1, stat: undefined, eqn: 'floor(charge / 10)' },
        },
        {
          kind: 'setState',
          key: 'charge',
          mode: 'set',
          value: { value: 1, stat: undefined, eqn: 'charge - floor(charge / 10) * 10' },
        },
      ],
    },
  ],
  stacks: 1,
  displayLocation: 'none',
  ...overrides,
});

/** Banks whatever `percentGained` the bar triggers hand it, floored. */
const makeRecorderBuff = (trigger: 'completionGained' | 'perfectionGained'): CraftingBuff => ({
  name: 'Recorder',
  icon: '',
  canStack: false,
  stats: undefined,
  initialState: { percent: '0' },
  effects: [],
  triggeredEffects: [
    {
      trigger,
      effects: [
        {
          kind: 'setState',
          key: 'percent',
          mode: 'set',
          value: { value: 1, stat: undefined, eqn: 'floor(percentGained)' },
        },
      ],
    },
  ],
  stacks: 1,
  displayLocation: 'none',
});

// ---------------------------------------------------------------------------
// Trigger dispatch
// ---------------------------------------------------------------------------

describe('crafting triggers', () => {
  it('banks one Sap per Fusion and consumes it only on Stabilize for current stability', () => {
    const buff: CraftingBuff = { ...zhiwuCraftingFollowBuff, name: 'Zhiwu', icon: '' };
    const { entity, recipe, progress, state } = makeHarness([]);
    createBuff(buff, 1, entity, [], state);
    progress.stability = 50;
    const action = (type: CraftingTechnique['type']) => {
      const live = findBuff(entity, buff.name);
      if (!live) throw new Error('Missing Zhiwu crafting buff');
      doExecuteBuff(live, entity, recipe, progress, state, type);
    };
    for (let i = 0; i < 3; i++) action('fusion');
    action('refine');
    action('support');
    expect(findBuff(entity, buff.name)?.internalState?.sap).toBe(3);
    expect(progress.stability).toBe(50);
    action('stabilize');
    expect(progress.stability).toBe(53);
    expect(recipe.stability).toBe(100);
    expect(findBuff(entity, buff.name)?.internalState?.sap).toBe(0);
    action('stabilize');
    expect(progress.stability).toBe(53);
  });

  it('prevents stability loss before stability resource triggers fire', () => {
    const protector: CraftingBuff = {
      name: 'Protector',
      icon: '',
      canStack: false,
      stats: undefined,
      effects: [],
      additionalVariables: { preventedStabilityLosses: 0, preventionLimit: 2 },
      craftingEffectInterceptors: [
        {
          scope: 'resource',
          appliesTo: ['stability'],
          trigger: {
            kind: 'condition',
            condition: 'amount < 0 && preventedStabilityLosses < preventionLimit',
          },
          modifier: { kind: 'multiply', value: 0 },
          effects: [
            {
              kind: 'setState',
              key: 'preventedStabilityLosses',
              mode: 'add',
              value: { value: 1, stat: undefined },
            },
          ],
        },
      ],
      stacks: 1,
      displayLocation: 'none',
    };
    const recorder: CraftingBuff = {
      name: 'Stability Recorder',
      icon: '',
      canStack: false,
      stats: undefined,
      initialState: { spent: '0', restored: '0' },
      effects: [],
      triggeredEffects: [
        {
          trigger: 'stabilitySpent',
          effects: [
            {
              kind: 'setState',
              key: 'spent',
              mode: 'add',
              value: { value: 1, stat: undefined },
            },
          ],
        },
        {
          trigger: 'stabilityRestored',
          effects: [
            {
              kind: 'setState',
              key: 'restored',
              mode: 'add',
              value: { value: 1, stat: undefined },
            },
          ],
        },
      ],
      stacks: 1,
      displayLocation: 'none',
    };
    const { entity, recipe, progress, state } = makeHarness([protector, recorder]);
    const stabilityTechnique = { ...makeTechnique(0), stabilityCost: 10 };

    doExecuteTechnique(stabilityTechnique, entity, recipe, progress, state);
    doExecuteTechnique(stabilityTechnique, entity, recipe, progress, state);

    expect(progress.stability).toBe(100);
    expect(findBuff(entity, 'Protector')?.internalState?.preventedStabilityLosses).toBe(2);
    expect(findBuff(entity, 'Stability Recorder')?.internalState?.spent ?? 0).toBe(0);
    expect(findBuff(entity, 'Stability Recorder')?.internalState?.restored ?? 0).toBe(0);

    doExecuteTechnique(stabilityTechnique, entity, recipe, progress, state);

    expect(progress.stability).toBe(90);
    expect(findBuff(entity, 'Stability Recorder')?.internalState?.spent).toBe(1);
    expect(findBuff(entity, 'Stability Recorder')?.internalState?.restored ?? 0).toBe(0);
  });

  it('fires poolSpent with the Qi an action cost', () => {
    const buff = makeCounterBuff();
    const { entity, recipe, progress, state } = makeHarness([{ ...buff }]);

    doExecuteTechnique(makeTechnique(24), entity, recipe, progress, state);

    // 24 Qi spent -> 2 whole lots -> 2 stacks on top of the starting 1, 4 held.
    expect(findBuff(entity, 'Counter')?.stacks).toBe(3);
    expect(findBuff(entity, 'Counter')?.internalState?.charge).toBe(4);
  });

  it('carries the partial state into the next action instead of dropping it', () => {
    const { entity, recipe, progress, state } = makeHarness([makeCounterBuff()]);

    doExecuteTechnique(makeTechnique(24), entity, recipe, progress, state);
    doExecuteTechnique(makeTechnique(24), entity, recipe, progress, state);

    // Second action: 4 held + 24 = 28 -> 2 more stacks, 8 held. Without the
    // carry the second action would also grant only 2 and lose the remainder.
    expect(findBuff(entity, 'Counter')?.stacks).toBe(5);
    expect(findBuff(entity, 'Counter')?.internalState?.charge).toBe(8);
  });

  it('reports the Qi that actually moved when the pool cannot cover the cost', () => {
    const { entity, recipe, progress, state } = makeHarness([makeCounterBuff()], {
      pool: 15,
      maxpool: 250,
    });

    doExecuteTechnique(makeTechnique(24), entity, recipe, progress, state);

    // Only 15 Qi was there to spend, so the listener is paid for 15, not 24.
    expect(entity.stats.pool).toBe(0);
    expect(findBuff(entity, 'Counter')?.stacks).toBe(2);
    expect(findBuff(entity, 'Counter')?.internalState?.charge).toBe(5);
  });

  it('does not fire a trigger at a buff that is not listening for it', () => {
    const buff = makeCounterBuff({
      triggeredEffects: [
        {
          trigger: 'perfectionGained',
          effects: [{ kind: 'addStack', stacks: { value: 1, stat: undefined } }],
        },
      ],
      initialState: undefined,
    });
    const { entity, recipe, progress, state } = makeHarness([buff]);

    doExecuteTechnique(makeTechnique(24), entity, recipe, progress, state);

    expect(findBuff(entity, 'Counter')?.stacks).toBe(1);
  });

  it('fires poolRestored separately from poolSpent', () => {
    const buff = makeCounterBuff({
      triggeredEffects: [
        {
          trigger: 'poolRestored',
          effects: [
            {
              kind: 'setState',
              key: 'charge',
              mode: 'add',
              value: { value: 1, stat: undefined, eqn: 'amount' },
            },
          ],
        },
      ],
    });
    const { entity, recipe, progress, state } = makeHarness([buff], { pool: 100 });

    changePool(
      30,
      entity,
      entity.animations,
      { maxpool: 250 },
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

    expect(findBuff(entity, 'Counter')?.internalState?.charge).toBe(30);
  });

  it('prices completionGained against the threshold the effect filled', () => {
    // Both bars are graded by getBonusAndChance, where each threshold costs 1.3x
    // the one before it. On a 100 target the fourth threshold wants 219 for its
    // a full tier, so 40 into it is 18%, not 40%.
    const buff = makeRecorderBuff('completionGained');
    const { entity, recipe, progress, state } = makeHarness([buff]);
    progress.completion = getValueForScore(3, 100);

    doExecuteTechnique(
      {
        ...makeTechnique(0),
        effects: [{ kind: 'completion', amount: { value: 40, stat: undefined } }],
      },
      entity,
      recipe,
      progress,
      state,
    );

    expect(findBuff(entity, 'Recorder')?.internalState?.percent).toBe(18);
  });

  it('prices perfectionGained against the threshold the effect filled', () => {
    // The perfection bar inflates exactly as the completion bar does, so a
    // listener on this trigger must be paid the same way.
    const buff = makeRecorderBuff('perfectionGained');
    const { entity, recipe, progress, state } = makeHarness([buff]);
    progress.perfection = getValueForScore(3, 100);

    doExecuteTechnique(
      {
        ...makeTechnique(0),
        effects: [{ kind: 'perfection', amount: { value: 40, stat: undefined } }],
      },
      entity,
      recipe,
      progress,
      state,
    );

    expect(findBuff(entity, 'Recorder')?.internalState?.percent).toBe(18);
  });

  it('pays a bar change at the first threshold its full percentage', () => {
    const buff = makeRecorderBuff('completionGained');
    const { entity, recipe, progress, state } = makeHarness([buff]);

    doExecuteTechnique(
      {
        ...makeTechnique(0),
        effects: [{ kind: 'completion', amount: { value: 40, stat: undefined } }],
      },
      entity,
      recipe,
      progress,
      state,
    );

    expect(findBuff(entity, 'Recorder')?.internalState?.percent).toBe(40);
  });

  it('stops a listener that spends Qi from re-entering its own poolSpent block', () => {
    // Without the re-entrancy guard the pool drain below re-fires poolSpent,
    // which drains again, until the pool bottoms out (or the stack blows).
    const looper: CraftingBuff = {
      name: 'Looper',
      icon: '',
      canStack: true,
      stats: undefined,
      initialState: { fires: '0' },
      effects: [],
      triggeredEffects: [
        {
          trigger: 'poolSpent',
          effects: [
            {
              kind: 'setState',
              key: 'fires',
              mode: 'add',
              value: { value: 1, stat: undefined },
            },
            { kind: 'pool', amount: { value: -5, stat: undefined } },
          ],
        },
      ],
      stacks: 1,
      displayLocation: 'none',
    };
    const { entity, recipe, progress, state } = makeHarness([looper]);

    doExecuteTechnique(makeTechnique(20), entity, recipe, progress, state);

    expect(findBuff(entity, 'Looper')?.internalState?.fires).toBe(1);
    // 20 for the action plus the single 5 the reaction drained.
    expect(entity.stats.pool).toBe(225);
  });
});

describe('Insight package', () => {
  it('spends one Sustained Revelation stack on each refine and adds perfection', () => {
    const { entity, recipe, progress, state } = makeHarness([{ ...insight, stacks: 5 }], {
      control: 100,
    });

    doExecuteTechnique(sustainedRevelation, entity, recipe, progress, state);
    const revelation = findBuff(entity, sustainedRevelation.name);
    expect(revelation?.stacks).toBe(5);

    doExecuteBuff(revelation!, entity, recipe, progress, state, 'refine');

    expect(progress.perfection).toBeGreaterThan(0);
    expect(findBuff(entity, sustainedRevelation.name)?.stacks).toBe(4);
  });

  it('lets the Discernment Cauldron spend Qi to add Insight on refine', () => {
    const { entity, recipe, progress, state } = makeHarness([
      { ...insight, stacks: 1 },
      { ...discernmentCauldronBuff },
    ]);

    doExecuteBuff(
      findBuff(entity, discernmentCauldronBuff.name)!,
      entity,
      recipe,
      progress,
      state,
      'refine',
    );

    expect(findBuff(entity, insight.name)?.stacks).toBe(2);
    expect(entity.stats.pool).toBe(238);
  });

  it('lets the Hundredfold Lens Cauldron add both Insight and perfection on refine', () => {
    const { entity, recipe, progress, state } = makeHarness(
      [{ ...insight, stacks: 1 }, { ...hundredfoldLensCauldronBuff }],
      { control: 100 },
    );

    doExecuteBuff(
      findBuff(entity, hundredfoldLensCauldronBuff.name)!,
      entity,
      recipe,
      progress,
      state,
      'refine',
    );

    expect(findBuff(entity, insight.name)?.stacks).toBe(2);
    expect(progress.perfection).toBeGreaterThan(0);
    expect(entity.stats.pool).toBe(238);
  });
});

// ---------------------------------------------------------------------------
// Internal state
// ---------------------------------------------------------------------------

describe('crafting internal state', () => {
  it('seeds internalState from initialState expressions at buff creation', () => {
    const seeded: CraftingBuff = {
      name: 'Seeded',
      icon: '',
      canStack: false,
      stats: undefined,
      initialState: { half: 'maxpool / 2', flat: '7' },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    };
    const { entity, recipe, progress, state } = makeHarness([]);

    doExecuteTechnique(
      {
        ...makeTechnique(0),
        effects: [{ kind: 'createBuff', buff: seeded, stacks: { value: 1, stat: undefined } }],
      },
      entity,
      recipe,
      progress,
      state,
    );

    expect(findBuff(entity, 'Seeded')?.internalState).toEqual({ half: 125, flat: 7 });
  });

  it('never writes a craft-accumulated state back onto the shared buff definition', () => {
    // createBuff spreads the definition object into the entity, so a setState
    // that mutated in place would leak into the next craft and into every other
    // holder of the same buff.
    const definition = makeCounterBuff();

    const first = makeHarness([{ ...definition }]);
    doExecuteTechnique(makeTechnique(24), first.entity, first.recipe, first.progress, first.state);
    expect(findBuff(first.entity, 'Counter')?.internalState?.charge).toBe(4);

    expect(definition.internalState).toBeUndefined();

    const second = makeHarness([{ ...definition }]);
    doExecuteTechnique(
      makeTechnique(12),
      second.entity,
      second.recipe,
      second.progress,
      second.state,
    );
    expect(findBuff(second.entity, 'Counter')?.internalState?.charge).toBe(2);
  });

  it('makes state readable by name from a per-action effect condition', () => {
    const gated: CraftingBuff = {
      name: 'Gated',
      icon: '',
      canStack: true,
      stats: undefined,
      initialState: { charge: '3' },
      effects: [
        {
          kind: 'addStack',
          condition: { kind: 'condition', condition: 'charge >= 3' },
          stacks: { value: 4, stat: undefined },
        },
      ],
      stacks: 1,
      displayLocation: 'none',
    };
    const { entity, recipe, progress, state } = makeHarness([]);

    // Route through createBuff so initialState is actually seeded.
    doExecuteTechnique(
      {
        ...makeTechnique(0),
        effects: [{ kind: 'createBuff', buff: gated, stacks: { value: 1, stat: undefined } }],
      },
      entity,
      recipe,
      progress,
      state,
    );
    doExecuteBuff(findBuff(entity, 'Gated')!, entity, recipe, progress, state, 'fusion');

    expect(findBuff(entity, 'Gated')?.stacks).toBe(5);
  });

  it('setState in set mode overwrites rather than accumulating', () => {
    const setter: CraftingBuff = {
      name: 'Setter',
      icon: '',
      canStack: false,
      stats: undefined,
      initialState: { value: '0' },
      effects: [
        { kind: 'setState', key: 'value', mode: 'add', value: { value: 5, stat: undefined } },
        { kind: 'setState', key: 'value', value: { value: 2, stat: undefined } },
      ],
      stacks: 1,
      displayLocation: 'none',
    };
    const { entity, recipe, progress, state } = makeHarness([]);

    doExecuteTechnique(
      {
        ...makeTechnique(0),
        effects: [{ kind: 'createBuff', buff: setter, stacks: { value: 1, stat: undefined } }],
      },
      entity,
      recipe,
      progress,
      state,
    );
    doExecuteBuff(findBuff(entity, 'Setter')!, entity, recipe, progress, state, 'fusion');

    expect(findBuff(entity, 'Setter')?.internalState?.value).toBe(2);
  });
});

// ---------------------------------------------------------------------------
// State tooltip
// ---------------------------------------------------------------------------

describe('crafting state tooltip', () => {
  const withStateTooltip = (overrides: Partial<CraftingBuff> = {}): CraftingBuff => ({
    name: 'Stated',
    icon: '',
    canStack: true,
    stats: undefined,
    initialState: { charge: '0' },
    stateTooltip: 'Holding <num>{charge}</num> Qi toward the next stack.',
    effects: [],
    stacks: 1,
    displayLocation: 'none',
    ...overrides,
  });

  // <num> tags are converted to spans by finalizeTooltip, so assert against the
  // text with the markup stripped back out.
  const renderText = (buff: CraftingBuff) =>
    getCraftingBuffTooltipString(buff).replace(/<[^>]*>/g, '');

  it('renders the live internalState value', () => {
    const buff = withStateTooltip({ internalState: { charge: 7 } });
    expect(renderText(buff)).toContain('Holding 7 Qi toward the next stack');
  });

  it('falls back to the evaluated initialState outside a craft', () => {
    const buff = withStateTooltip({ initialState: { charge: 'maxpool / 100' } });
    // DEFAULT_VARIABLES puts maxpool at 100, so the pre-craft tooltip shows 1.
    expect(renderText(buff)).toContain('Holding 1 Qi toward the next stack');
  });

  it('keeps a fractional carry visible rather than flooring it to 0', () => {
    const buff = withStateTooltip({ internalState: { charge: 0.5 } });
    expect(getCraftingBuffTooltipString(buff)).toContain('0.5');
  });

  it('renders the state line on a buff whose only tooltip content is its state', () => {
    // No effects and no authored tooltip: the generated template is empty, and
    // the state line still has to survive the empty-template early-out.
    const buff = withStateTooltip({ internalState: { charge: 3 } });
    expect(getCraftingBuffTooltipString(buff)).not.toBe('');
  });

  it('appends the state line below an authored tooltip', () => {
    const buff = withStateTooltip({
      tooltip: 'Does a thing.',
      internalState: { charge: 3 },
    });
    const rendered = getCraftingBuffTooltipString(buff);
    expect(rendered.indexOf('Does a thing')).toBeLessThan(rendered.indexOf('Holding'));
  });

  it('describes a triggered block in the auto-generated tooltip', () => {
    const buff = withStateTooltip({
      stateTooltip: undefined,
      initialState: undefined,
      triggeredEffects: [
        {
          trigger: 'poolSpent',
          effects: [{ kind: 'stability', amount: { value: 2, stat: undefined } }],
        },
      ],
    });
    expect(getCraftingBuffTooltipString(buff)).toContain('When you spend Qi');
  });

  it('leaves no dangling lead-in for a block that only writes state', () => {
    const buff = withStateTooltip({
      stateTooltip: undefined,
      triggeredEffects: [
        {
          trigger: 'poolSpent',
          effects: [
            {
              kind: 'setState',
              key: 'charge',
              mode: 'add',
              value: { value: 1, stat: undefined, eqn: 'amount' },
            },
          ],
        },
      ],
    });
    expect(getCraftingBuffTooltipString(buff)).toBe('');
  });
});

// ---------------------------------------------------------------------------
// stackGained.{name} / stackLost.{name} - per-buff, per-direction triggers
// ---------------------------------------------------------------------------

/**
 * Builds a listener buff that counts events on a specific trigger for a
 * specific buff name and accumulates the `amount` reported with each one.
 * The direction (gain vs loss) is part of the trigger string itself, so a
 * listener bound to `stackLost.{name}` does not react to a gain, and vice
 * versa. The buff's name embeds both the direction and the buff so a
 * single harness can host multiple listeners without colliding.
 */
const makeDirectionalListener = (
  direction: 'stackGained' | 'stackLost',
  targetName: string,
): CraftingBuff => ({
  name: `Listener-${direction}-${targetName}`,
  icon: '',
  canStack: true,
  stats: undefined,
  initialState: { count: '0', total: '0' },
  effects: [],
  triggeredEffects: [
    {
      trigger:
        direction === 'stackGained' ? stackGainedTrigger(targetName) : stackLostTrigger(targetName),
      effects: [
        {
          kind: 'setState',
          key: 'count',
          mode: 'add',
          value: { value: 1, stat: undefined },
        },
        {
          kind: 'setState',
          key: 'total',
          mode: 'add',
          value: { value: 1, stat: undefined, eqn: 'amount' },
        },
      ],
    },
  ],
  stacks: 1,
  displayLocation: 'none',
});

describe('stackGained.{name} trigger', () => {
  it('fires on a brand new buff', () => {
    const target: CraftingBuff = {
      name: 'Target',
      icon: '',
      canStack: true,
      stats: undefined,
      effects: [],
      stacks: 0,
      displayLocation: 'none',
    };
    const listener = makeDirectionalListener('stackGained', 'Target');
    const { entity, state } = makeHarness([{ ...target }, { ...listener }]);

    createBuff(target, 5, entity, entity.animations, state);

    expect(findBuff(entity, 'Target')?.stacks).toBe(5);
    const live = findBuff(entity, 'Listener-stackGained-Target')!;
    expect(live.internalState?.count).toBe(1);
    expect(live.internalState?.total).toBe(5);
  });

  it('fires again on every stack added to an already-held stackable buff', () => {
    const target: CraftingBuff = {
      name: 'Target',
      icon: '',
      canStack: true,
      stats: undefined,
      effects: [],
      stacks: 0,
      displayLocation: 'none',
    };
    const listener = makeDirectionalListener('stackGained', 'Target');
    const { entity, state } = makeHarness([{ ...target }, { ...listener }]);

    createBuff(target, 5, entity, entity.animations, state);
    createBuff(target, 3, entity, entity.animations, state);

    expect(findBuff(entity, 'Target')?.stacks).toBe(8);
    const live = findBuff(entity, 'Listener-stackGained-Target')!;
    expect(live.internalState?.count).toBe(2);
    expect(live.internalState?.total).toBe(8);
  });

  it('fires when an effect (addStack) is applied to an existing buff', () => {
    const target: CraftingBuff = {
      name: 'Addable',
      icon: '',
      canStack: true,
      stats: undefined,
      effects: [{ kind: 'addStack', stacks: { value: 2, stat: undefined } }],
      stacks: 1,
      displayLocation: 'none',
    };
    const listener = makeDirectionalListener('stackGained', 'Addable');
    const { entity, recipe, progress, state } = makeHarness([{ ...target }, { ...listener }]);

    doExecuteBuff(findBuff(entity, 'Addable')!, entity, recipe, progress, state, 'fusion');
    doExecuteBuff(findBuff(entity, 'Addable')!, entity, recipe, progress, state, 'fusion');

    expect(findBuff(entity, 'Addable')?.stacks).toBe(5);
    expect(findBuff(entity, 'Listener-stackGained-Addable')?.internalState?.count).toBe(2);
  });

  it('does not fire on a consume', () => {
    // A listener bound to stackGained must not react to a stack loss; the
    // listener stays at zero fires even though Target's stacks go down.
    const target: CraftingBuff = {
      name: 'Target',
      icon: '',
      canStack: true,
      stats: undefined,
      effects: [],
      stacks: 5,
      displayLocation: 'none',
    };
    const listener = makeDirectionalListener('stackGained', 'Target');
    const { entity, state } = makeHarness([{ ...target }, { ...listener }]);

    consumeBuff('Target', 2, entity, state);

    expect(findBuff(entity, 'Target')?.stacks).toBe(3);
    expect(findBuff(entity, 'Listener-stackGained-Target')?.internalState?.count ?? 0).toBe(0);
  });

  it('does not fire on a different buff than the one that changed', () => {
    const target: CraftingBuff = {
      name: 'Target',
      icon: '',
      canStack: true,
      stats: undefined,
      effects: [],
      stacks: 0,
      displayLocation: 'none',
    };
    const otherListener = makeDirectionalListener('stackGained', 'Other');
    const { entity, state } = makeHarness([{ ...target }, { ...otherListener }]);

    createBuff(target, 5, entity, entity.animations, state);

    expect(findBuff(entity, 'Target')?.stacks).toBe(5);
    expect(findBuff(entity, 'Listener-stackGained-Other')?.internalState?.count ?? 0).toBe(0);
  });
});

describe('stackLost.{name} trigger', () => {
  it('fires on partial consumption with the stacks actually removed', () => {
    const target: CraftingBuff = {
      name: 'Target',
      icon: '',
      canStack: true,
      stats: undefined,
      effects: [],
      stacks: 5,
      displayLocation: 'none',
    };
    const listener = makeDirectionalListener('stackLost', 'Target');
    const { entity, state } = makeHarness([{ ...target }, { ...listener }]);

    consumeBuff('Target', 2, entity, state);

    expect(findBuff(entity, 'Target')?.stacks).toBe(3);
    const live = findBuff(entity, 'Listener-stackLost-Target')!;
    expect(live.internalState?.count).toBe(1);
    expect(live.internalState?.total).toBe(2);
  });

  it('fires once per consumeBuff call when many stacks are removed', () => {
    const target: CraftingBuff = {
      name: 'Target',
      icon: '',
      canStack: true,
      stats: undefined,
      effects: [],
      stacks: 10,
      displayLocation: 'none',
    };
    const listener = makeDirectionalListener('stackLost', 'Target');
    const { entity, state } = makeHarness([{ ...target }, { ...listener }]);

    consumeBuff('Target', 3, entity, state);
    consumeBuff('Target', 4, entity, state);

    expect(findBuff(entity, 'Target')?.stacks).toBe(3);
    const live = findBuff(entity, 'Listener-stackLost-Target')!;
    expect(live.internalState?.count).toBe(2);
    expect(live.internalState?.total).toBe(7);
  });

  it('reports the stacks that actually came off when a consume exceeds the held count', () => {
    // A consume of 5 against a buff holding 3 should fire once with
    // `amount: 3` (the stacks the world saw leave), not 5.
    const target: CraftingBuff = {
      name: 'Target',
      icon: '',
      canStack: true,
      stats: undefined,
      effects: [],
      stacks: 3,
      displayLocation: 'none',
    };
    const listener = makeDirectionalListener('stackLost', 'Target');
    const { entity, state } = makeHarness([{ ...target }, { ...listener }]);

    consumeBuff('Target', 5, entity, state);

    expect(findBuff(entity, 'Target')).toBeUndefined();
    expect(findBuff(entity, 'Listener-stackLost-Target')?.internalState?.total).toBe(3);
  });

  it('fires when a buff is negated, reporting the stacks it held', () => {
    const target: CraftingBuff = {
      name: 'Target',
      icon: '',
      canStack: true,
      stats: undefined,
      effects: [{ kind: 'negate' }],
      stacks: 4,
      displayLocation: 'none',
    };
    const listener = makeDirectionalListener('stackLost', 'Target');
    const { entity, recipe, progress, state } = makeHarness([{ ...target }, { ...listener }]);

    doExecuteBuff(findBuff(entity, 'Target')!, entity, recipe, progress, state, 'fusion');

    expect(findBuff(entity, 'Target')).toBeUndefined();
    expect(findBuff(entity, 'Listener-stackLost-Target')?.internalState?.total).toBe(4);
  });

  it('does not fire when consumeBuff finds no matching buff', () => {
    const listener = makeDirectionalListener('stackLost', 'Missing');
    const { entity, state } = makeHarness([{ ...listener }]);

    consumeBuff('Missing', 3, entity, state);

    expect(findBuff(entity, 'Listener-stackLost-Missing')?.internalState?.count ?? 0).toBe(0);
  });

  it('does not fire on a create', () => {
    // A listener bound to stackLost must not react to a stack gain.
    const target: CraftingBuff = {
      name: 'Target',
      icon: '',
      canStack: true,
      stats: undefined,
      effects: [],
      stacks: 0,
      displayLocation: 'none',
    };
    const listener = makeDirectionalListener('stackLost', 'Target');
    const { entity, state } = makeHarness([{ ...target }, { ...listener }]);

    createBuff(target, 5, entity, entity.animations, state);

    expect(findBuff(entity, 'Target')?.stacks).toBe(5);
    expect(findBuff(entity, 'Listener-stackLost-Target')?.internalState?.count ?? 0).toBe(0);
  });

  it('does not fire on a different buff than the one that lost stacks', () => {
    const target: CraftingBuff = {
      name: 'Target',
      icon: '',
      canStack: true,
      stats: undefined,
      effects: [],
      stacks: 5,
      displayLocation: 'none',
    };
    const otherListener = makeDirectionalListener('stackLost', 'Other');
    const { entity, state } = makeHarness([{ ...target }, { ...otherListener }]);

    consumeBuff('Target', 2, entity, state);

    expect(findBuff(entity, 'Target')?.stacks).toBe(3);
    expect(findBuff(entity, 'Listener-stackLost-Other')?.internalState?.count ?? 0).toBe(0);
  });
});

describe('awakened Eyes crafting paths', () => {
  afterEach(() => vi.restoreAllMocks());
  it('counts Patient once per crit-capable action and boosts every roll on the fifth action', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.2);
    const buff = getThresholdCraftingBuff('eyes', 'major', 0, 'Heavenjudging Eyes').buff;
    const { entity, recipe, progress, state } = makeHarness([buff], {
      critchance: 0,
      critmultiplier: 200,
    });
    const action: CraftingTechnique = {
      ...makeTechnique(0),
      effects: [
        { kind: 'completion', amount: { value: 10, stat: undefined } },
        { kind: 'perfection', amount: { value: 10, stat: undefined } },
      ],
    };
    for (let i = 0; i < 4; i++) {
      doExecuteTechnique(action, entity, recipe, progress, state);
      doExecuteTechnique(makeTechnique(0), entity, recipe, progress, state);
    }
    expect(progress.completion).toBe(40);
    expect(buff.internalState?.actionsRemaining).toBe(1);
    doExecuteTechnique(action, entity, recipe, progress, state);
    expect(progress.completion).toBe(60);
    expect(progress.perfection).toBe(60);
    doExecuteTechnique(action, entity, recipe, progress, state);
    expect(progress.completion).toBe(70);
  });
  it('compounds Piercing completion and perfection within each chain without craft-wide buildup', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const buff = getThresholdCraftingBuff('eyes', 'major', 0, 'Worldpiercing Eyes').buff;
    const { entity, recipe, progress, state } = makeHarness([buff], {
      critchance: 100,
      critmultiplier: 200,
      overcrit: 90,
    });
    const action: CraftingTechnique = {
      ...makeTechnique(0),
      effects: [
        { kind: 'completion', amount: { value: 10, stat: undefined } },
        { kind: 'perfection', amount: { value: 10, stat: undefined } },
      ],
    };
    const expected = Math.floor(
      20 * (1 + Array.from({ length: 9 }, (_, i) => 1.1 ** i).reduce((a, b) => a + b, 0)),
    );
    doExecuteTechnique(action, entity, recipe, progress, state);
    expect(progress.completion).toBe(expected);
    expect(progress.perfection).toBe(expected);
    doExecuteBuff(findBuff(entity, buff.name)!, entity, recipe, progress, state, 'fusion');
    doExecuteTechnique(action, entity, recipe, progress, state);
    expect(progress.completion).toBe(expected * 2);
    expect(progress.perfection).toBe(expected * 2);
    expect(entity.stats.overcrit).toBe(90);
  });
  it('keeps Awakened on the nine-crit cycle', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    const buff = getThresholdCraftingBuff('eyes', 'major', 0, 'Empyrean Eyes').buff;
    const { entity, recipe, progress, state } = makeHarness([buff], {
      critchance: 100,
      critmultiplier: 200,
    });
    const action: CraftingTechnique = {
      ...makeTechnique(0),
      effects: [{ kind: 'completion', amount: { value: 10, stat: undefined } }],
    };
    for (let i = 0; i < 8; i++) doExecuteTechnique(action, entity, recipe, progress, state);
    expect(findBuff(entity, 'eyesCritReady')).toBeUndefined();
    doExecuteTechnique(action, entity, recipe, progress, state);
    expect(findBuff(entity, 'eyesCritReady')?.stats?.overcrit?.value).toBe(25);
  });
});

describe('Dantian awakening crafting', () => {
  it('restores flat Qi per action and scales with tier and restoration boost', () => {
    const buff = getThresholdCraftingBuff('dantian', 'major', 2, 'Everflowing Dantian').buff;
    const { entity, recipe, progress, state } = makeHarness([buff], {
      maxpool: 1000,
      pool: 100,
      qiBoost: 100,
    });
    doExecuteBuff(buff, entity, recipe, progress, state, 'support');
    expect(entity.stats.pool).toBe(106);
    doExecuteBuff(buff, entity, recipe, progress, state, 'refine');
    expect(entity.stats.pool).toBe(112);
  });
  it('scales both crafting boosts with current fullness and major tier', () => {
    const buff = getThresholdCraftingBuff('dantian', 'major', 1, 'Singularity Dantian').buff;
    const { entity, recipe, progress } = makeHarness([buff], { maxpool: 100, pool: 100 });
    expect(getCraftingVariables(entity, recipe, progress).completionBoost).toBe(60);
    expect(getCraftingVariables(entity, recipe, progress).perfectionBoost).toBe(60);
    entity.stats.pool = 25;
    expect(getCraftingVariables(entity, recipe, progress).completionBoost).toBe(15);
    expect(getCraftingVariables(entity, recipe, progress).perfectionBoost).toBe(15);
    entity.buffs.push({
      name: 'Extra Capacity',
      icon: '',
      canStack: false,
      stacks: 1,
      effects: [],
      displayLocation: 'none',
      stats: { maxpool: { value: 1, stat: 'maxpool' } },
    });
    expect(getCraftingVariables(entity, recipe, progress).completionBoost).toBe(7.5);
    expect(getCraftingVariables(entity, recipe, progress).perfectionBoost).toBe(7.5);
    entity.stats.maxpool = 0;
    expect(getCraftingVariables(entity, recipe, progress).completionBoost).toBe(0);
  });
  it('releases the upgraded reserve once even when recovery lifts Qi above its trigger', () => {
    const buff = getThresholdCraftingBuff('dantian', 'major', 1, 'Infinite Dantian').buff;
    const { entity, recipe, progress, state } = makeHarness([buff], { maxpool: 100, pool: 25 });
    doExecuteBuff(buff, entity, recipe, progress, state, 'support');
    expect(entity.stats.pool).toBe(25);
    entity.stats.pool = 20;
    doExecuteBuff(findBuff(entity, buff.name)!, entity, recipe, progress, state, 'support');
    expect(entity.stats.pool).toBe(45);
    expect(findBuff(entity, buff.name)?.stacks ?? 0).toBe(0);
    expect(findBuff(entity, 'dantianRecovery')?.stacks).toBe(10);
    expect(getCraftingVariables(entity, recipe, progress).qiCostReduction).toBe(20);
    for (let i = 0; i < 10; i++)
      doExecuteBuff(
        findBuff(entity, 'dantianRecovery')!,
        entity,
        recipe,
        progress,
        state,
        'support',
      );
    expect(getCraftingVariables(entity, recipe, progress).qiCostReduction).toBe(0);
    expect(entity.stats.pool).toBe(45);
  });
});

describe('Flesh awakening crafting', () => {
  it('recovers from zero and overspent stability, boosts recovery, and exhausts tier charges', () => {
    const buff = getThresholdCraftingBuff('flesh', 'major', 1, 'Eternal Flesh').buff;
    const { entity, recipe, progress, state } = makeHarness([buff], { stabilityBoost: 20 });
    const lose = (amount: number) =>
      changeStability(
        -amount,
        getCraftingVariables(entity, recipe, progress),
        entity,
        progress,
        [],
        getBuffEffectTracking(buff, progress),
        recipe,
        state,
      );
    lose(100);
    expect(progress.stability).toBe(36);
    lose(40);
    expect(progress.stability).toBe(32);
    expect(entity.buffs.find((b) => b.name === buff.name)?.internalState?.stabilityRecoveries).toBe(
      2,
    );
    lose(500);
    expect(progress.stability).toBeLessThanOrEqual(0);
    expect(
      getThresholdCraftingBuff('flesh', 'major', 1, 'Eternal Flesh').buff.internalState,
    ).toBeUndefined();
  });

  it('prevents two maximum-stability losses per tier without preventing ordinary costs', () => {
    const buff = getThresholdCraftingBuff('flesh', 'major', 1, 'Worldfortress Flesh').buff;
    const { entity, recipe, progress, state } = makeHarness([buff]);
    changeStability(
      -10,
      getCraftingVariables(entity, recipe, progress),
      entity,
      progress,
      [],
      getBuffEffectTracking(buff, progress),
      recipe,
      state,
    );
    expect(progress.stability).toBe(90);
    for (let i = 0; i < 4; i++) changeMaxStability(-5, entity, progress, [], recipe, state);
    expect(progress.stabilityPenalty).toBe(0);
    changeMaxStability(-5, entity, progress, [], recipe, state);
    expect(progress.stabilityPenalty).toBe(5);
    expect(entity.buffs[0].internalState?.preventedMaxStabilityLosses).toBe(4);
  });
});
