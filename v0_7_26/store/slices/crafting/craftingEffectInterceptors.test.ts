import { interceptCraftingAmount } from './craftingInterceptors';
import './turnHandling';
import { getThresholdCraftingBuff } from '../../../util/getThresholdBuffs';
import { describe, expect, it } from 'vitest';

import { neutralCondition } from '../../../data/crafting/conditions';
import type { CraftingBuff, CraftingInterceptableEffectKind } from '../../../types/craftingBuff';
import type { CraftingState, ProgressState } from '../../../types/craftingState';
import type { CraftingRecipeStats, CraftingTechnique } from '../../../types/craftingTechnique';
import type { CraftingEntity } from '../../../types/entity';
import { craftingStatistics, type CraftingStatsMap } from '../../../types/stat';
import {
  doExecuteBuff,
  doExecuteTechnique,
  doExecuteTechniqueEffect,
  getBuffEffectTracking,
} from './craftingActions';
import { changeStability, changePool } from './craftingEffects';
import { getCraftingVariables } from '../../../util/craftingUtils';

const makeStats = (): CraftingStatsMap => ({
  ...(Object.fromEntries(craftingStatistics.map((stat) => [stat, 0])) as CraftingStatsMap),
  maxpool: 100,
  pool: 50,
  maxtoxicity: 100,
  toxicity: 50,
});

const makeInterceptor = (): CraftingBuff => ({
  name: 'Third Action Amplifier',
  icon: '',
  canStack: false,
  stats: undefined,
  effects: [],
  craftingEffectInterceptors: [
    {
      trigger: {
        kind: 'condition',
        condition: 'step % 3 == 2 && amount > 0',
      },
      modifier: { kind: 'multiply', value: 1.5 },
      appliesTo: ['completion', 'perfection', 'stability', 'pool', 'cleanseToxicity'],
    },
  ],
  stacks: 1,
  displayLocation: 'none',
});

const makeTechnique = (): CraftingTechnique => ({
  name: 'Measured Action',
  icon: '',
  poolCost: 0,
  stabilityCost: 0,
  successChance: 1,
  cooldown: 0,
  effects: [
    { kind: 'completion', amount: { value: 10, stat: undefined } },
    { kind: 'perfection', amount: { value: 10, stat: undefined } },
    { kind: 'stability', amount: { value: 10, stat: undefined } },
    { kind: 'pool', amount: { value: 10, stat: undefined } },
    { kind: 'cleanseToxicity', amount: { value: 10, stat: undefined } },
  ],
  type: 'fusion',
  realm: 'coreFormation',
  currentCooldown: 0,
});

const executeAtStep = (step: number) => {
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
    stability: 50,
    stabilityPenalty: 0,
    condition: 'neutral',
    nextConditions: ['neutral'],
    harmony: 0,
    step,
    effectTracking: {},
    actionTracking: {},
    pillTracking: {},
  };
  const entity: CraftingEntity = {
    realm: 'coreFormation',
    image: '',
    stats: makeStats(),
    skillBonus: 0,
    craftSkill: 0,
    equipment: [],
    techniques: [],
    buffs: [makeInterceptor()],
    messages: [],
    animations: [],
  };
  const state: CraftingState = {
    consumedPills: 0,
    craftingLog: [],
    player: entity,
    recipeStats: recipe,
    progressState: progress,
  };

  doExecuteTechnique(makeTechnique(), entity, recipe, progress, state);

  return { entity, progress, recipe, state };
};

describe('crafting effect interceptors', () => {
  it('amplifies every positive numeric effect of the third crafting action', () => {
    const first = executeAtStep(0);
    const second = executeAtStep(1);
    const third = executeAtStep(2);

    expect(first.progress.completion).toBe(10);
    expect(second.progress.completion).toBe(10);

    expect(third.progress.completion).toBe(15);
    expect(third.progress.perfection).toBe(15);
    expect(third.progress.stability).toBe(65);
    expect(third.entity.stats.pool).toBe(65);
    expect(third.entity.stats.toxicity).toBe(35);
  });
});

const resourceGuard = (name: string): CraftingBuff => ({
  name,
  icon: '',
  canStack: false,
  stats: undefined,
  effects: [],
  stacks: 1,
  displayLocation: 'none',
  additionalVariables: { spent: 0 },
  craftingEffectInterceptors: [
    {
      scope: 'resource',
      appliesTo: ['stability', 'pool'],
      trigger: { kind: 'condition', condition: 'amount < 0 && spent < 1' },
      modifier: { kind: 'multiply', value: 0 },
      effects: [
        { kind: 'setState', key: 'spent', mode: 'add', value: { value: 1, stat: undefined } },
      ],
    },
  ],
});

describe('resource interceptors', () => {
  it('preserves charges on gains and zero costs, and only spends one guard per prevented loss', () => {
    const { entity, progress, recipe, state } = executeAtStep(0);
    entity.buffs = [resourceGuard('First Guard'), resourceGuard('Second Guard')];
    const tracking = getBuffEffectTracking(entity.buffs[0], progress);
    const change = (amount: number, resolved?: number) =>
      changeStability(
        amount,
        getCraftingVariables(entity, recipe, progress),
        entity,
        progress,
        [],
        tracking,
        recipe,
        state,
        resolved,
      );
    change(5);
    change(-5, 0);
    expect(entity.buffs.every((buff) => buff.internalState?.spent === undefined)).toBe(true);
    const before = progress.stability;
    change(-5);
    expect(progress.stability).toBe(before);
    expect(entity.buffs[0].internalState?.spent).toBe(1);
    expect(entity.buffs[1].internalState?.spent).toBeUndefined();
    change(-5);
    expect(progress.stability).toBe(before);
    change(-5);
    expect(progress.stability).toBe(before - 5);
    expect(tracking.stabilitySpend).toBe(5);
  });

  it('uses the same interceptor for Qi costs without changing resource code for each buff', () => {
    const { entity, progress, recipe, state } = executeAtStep(0);
    entity.buffs = [resourceGuard('Resource Guard')];
    const before = entity.stats.pool;
    const tracking = getBuffEffectTracking(entity.buffs[0], progress);
    const spend = () =>
      changePool(
        -10,
        entity,
        [],
        getCraftingVariables(entity, recipe, progress),
        tracking,
        recipe,
        state,
      );
    spend();
    expect(entity.stats.pool).toBe(before);
    spend();
    expect(entity.stats.pool).toBe(before - 10);
    expect(tracking.poolSpend).toBe(10);
  });

  it('does not recursively intercept its own resource-changing reaction', () => {
    const { entity, progress, recipe, state } = executeAtStep(0);
    entity.buffs = [
      {
        name: 'Reactive Guard',
        displayLocation: 'none',
        icon: '',
        canStack: false,
        stats: undefined,
        effects: [],
        stacks: 1,
        craftingEffectInterceptors: [
          {
            scope: 'resource',
            appliesTo: ['stability'],
            trigger: { kind: 'condition', condition: 'amount < 0' },
            modifier: { kind: 'multiply', value: 0 },
            effects: [{ kind: 'stability', amount: { value: -2, stat: undefined } }],
          },
        ],
      },
    ];
    const before = progress.stability;
    changeStability(
      -10,
      getCraftingVariables(entity, recipe, progress),
      entity,
      progress,
      [],
      getBuffEffectTracking(entity.buffs[0], progress),
      recipe,
      state,
    );
    expect(progress.stability).toBe(before - 2);
  });
});

describe('Insight crafting paths', () => {
  it('scales restoration with unique active pill buffs while leaving costs unchanged', () => {
    const { entity, progress, recipe, state } = executeAtStep(0);
    const pill = (name: string, stacks: number): CraftingBuff => ({
      name,
      stacks,
      icon: '',
      canStack: true,
      stats: undefined,
      effects: [],
      buffType: 'Pill',
      displayLocation: 'none',
    });
    entity.buffs = [
      getThresholdCraftingBuff('digestion', 'major', 1, 'Quintessential Insight').buff,
      pill('A', 8),
      pill('A', 1),
      pill('B', 1),
      pill('Expired', 0),
    ];
    const variables = getCraftingVariables(entity, recipe, progress);
    const before = progress.stability;
    changeStability(
      100,
      variables,
      entity,
      progress,
      [],
      getBuffEffectTracking(entity.buffs[0], progress),
      recipe,
      state,
    );
    expect(progress.stability - before).toBe(112);
    changeStability(
      -10,
      variables,
      entity,
      progress,
      [],
      getBuffEffectTracking(entity.buffs[0], progress),
      recipe,
      state,
    );
    expect(progress.stability - before).toBe(102);
  });
});

describe('Meridians awakening', () => {
  it.each([0, 1, 2])(
    'converts positive Qi restoration at major index %i without changing costs',
    (index) => {
      const { entity, progress, recipe, state } = executeAtStep(0);
      entity.buffs = [
        getThresholdCraftingBuff('meridians', 'major', index, 'Ambrosial Meridians').buff,
      ];
      entity.stats.pool = 0;
      progress.stability = 0;
      const tracking = getBuffEffectTracking(entity.buffs[0], progress);
      changePool(
        100,
        entity,
        [],
        getCraftingVariables(entity, recipe, progress),
        tracking,
        recipe,
        state,
      );
      expect(entity.stats.pool).toBe(50);
      expect(progress.stability).toBe(10 * (index + 1));
      changePool(
        -10,
        entity,
        [],
        getCraftingVariables(entity, recipe, progress),
        tracking,
        recipe,
        state,
      );
      expect(entity.stats.pool).toBe(40);
      expect(progress.stability).toBe(10 * (index + 1));
    },
  );

  it('adds momentum only after refinement with no extra gain for critical effects', () => {
    const { entity, progress, recipe, state } = executeAtStep(0);
    entity.buffs = [
      getThresholdCraftingBuff('meridians', 'major', 0, 'Cataclysmic Meridians').buff,
    ];
    entity.stats.control = 100;
    entity.stats.refinementCritChance = 100;
    entity.stats.critmultiplier = 100;
    const technique: CraftingTechnique = {
      ...makeTechnique(),
      type: 'refine',
      effects: [
        { kind: 'perfection', amount: { value: 1, stat: 'control' } },
        { kind: 'perfection', amount: { value: 1, stat: 'control' } },
      ],
    };
    const before = progress.perfection;
    doExecuteTechnique(technique, entity, recipe, progress, state);
    expect(progress.perfection - before).toBe(200);
    expect(entity.buffs[0].internalState?.momentum).toBe(1);
    expect(getCraftingVariables(entity, recipe, progress).control).toBe(110);
    doExecuteTechnique(
      { ...technique, type: 'support', effects: [] },
      entity,
      recipe,
      progress,
      state,
    );
    expect(entity.buffs[0].internalState?.momentum).toBe(0.5);
    expect(getCraftingVariables(entity, recipe, progress).control).toBe(105);
  });
});

describe('Muscles specialist crafting amplifiers', () => {
  it.each(['Apocalyptic Muscles', 'Numinous Muscles'])(
    'ramps %s only on its matching actions and leaves costs alone',
    (path) => {
      const { entity, progress, recipe, state } = executeAtStep(0);
      const buff = getThresholdCraftingBuff('muscles', 'major', 0, path).buff;
      entity.buffs = [buff];
      const sustaining = path === 'Numinous Muscles';
      const kind = sustaining ? 'pool' : 'completion';
      const actions = sustaining ? (['support', 'stabilize'] as const) : (['fusion'] as const);
      const amount = () =>
        interceptCraftingAmount(1000, kind, entity, state, { scope: 'resource' });
      expect(amount()).toBe(1100);
      expect(interceptCraftingAmount(-100, kind, entity, state, { scope: 'resource' })).toBe(-100);
      doExecuteBuff(buff, entity, recipe, progress, state, 'refine');
      expect(amount()).toBe(1100);
      doExecuteBuff(buff, entity, recipe, progress, state, actions[0]);
      expect(amount()).toBe(1125);
      if (sustaining) {
        doExecuteBuff(buff, entity, recipe, progress, state, 'stabilize');
        expect(amount()).toBe(1150);
      }
      for (let step = sustaining ? 2 : 1; step < 56; step++) {
        if (sustaining) {
          doExecuteBuff(buff, entity, recipe, progress, state, step % 2 === 0 ? 'support' : 'stabilize');
        } else {
          doExecuteBuff(buff, entity, recipe, progress, state, 'fusion');
        }
      }
      expect(amount()).toBe(2500);
      doExecuteBuff(buff, entity, recipe, progress, state, actions[0]);
      expect(amount()).toBe(2500);
      expect(
        interceptCraftingAmount(1000, sustaining ? 'completion' : 'pool', entity, state, {
          scope: 'resource',
        }),
      ).toBe(1000);
      if (sustaining)
        expect(
          interceptCraftingAmount(1000, 'stability', entity, state, { scope: 'resource' }),
        ).toBe(2500);
    },
  );

  it('multiplies completion alongside its existing boost rather than adding to it', () => {
    const { entity, progress, recipe, state } = executeAtStep(0);
    entity.buffs = [getThresholdCraftingBuff('muscles', 'major', 0, 'Apocalyptic Muscles').buff];
    entity.stats.completionBoost = 100;
    const before = progress.completion;
    doExecuteTechnique(
      {
        ...makeTechnique(),
        effects: [{ kind: 'completion', amount: { value: 100, stat: undefined } }],
      },
      entity,
      recipe,
      progress,
      state,
    );
    expect(progress.completion - before).toBe(220);
  });
});

describe('crafting interceptor ordering and context', () => {
  it('uses the supplied action variables for every resource kind', () => {
    const { entity, recipe, progress, state } = executeAtStep(0);
    entity.buffs = [
      {
        ...makeInterceptor(),
        craftingEffectInterceptors: [
          {
            scope: 'resource',
            appliesTo: [
              'completion',
              'perfection',
              'stability',
              'maxStability',
              'pool',
              'cleanseToxicity',
            ],
            modifier: {
              kind: 'multiply',
              value: { value: 1, stat: undefined, eqn: 'actionMultiplier' },
            },
          },
        ],
      },
    ];
    const variables = { ...getCraftingVariables(entity, recipe, progress), actionMultiplier: 2 };
    const tracking = getBuffEffectTracking(entity.buffs[0], progress);
    const completionBefore = progress.completion;
    const perfectionBefore = progress.perfection;
    const stabilityBefore = progress.stability;
    const poolBefore = entity.stats.pool;
    const toxicityBefore = entity.stats.toxicity;
    const penaltyBefore = progress.stabilityPenalty;
    const kinds: CraftingInterceptableEffectKind[] = [
      'completion',
      'perfection',
      'stability',
      'maxStability',
      'pool',
      'cleanseToxicity',
    ];
    for (const kind of kinds) {
      doExecuteTechniqueEffect(
        { kind, amount: { value: 3, stat: undefined } },
        entity,
        recipe,
        progress,
        state,
        variables,
        [],
        tracking,
      );
    }
    expect(progress.completion - completionBefore).toBe(6);
    expect(progress.perfection - perfectionBefore).toBe(6);
    expect(progress.stability - stabilityBefore).toBe(6);
    expect(entity.stats.pool - poolBefore).toBe(6);
    expect(toxicityBefore - entity.stats.toxicity).toBe(6);
    expect(penaltyBefore - progress.stabilityPenalty).toBe(6);
  });

  it('rounds each stage in buff order and exposes the rounded stage amounts to reactions', () => {
    const { entity, state } = executeAtStep(0);
    const makeStage = (name: string, multiplier: number): CraftingBuff => ({
      ...makeInterceptor(),
      name,
      craftingEffectInterceptors: [
        {
          scope: 'resource',
          appliesTo: ['pool'],
          modifier: { kind: 'multiply', value: multiplier },
          effects: [
            {
              kind: 'setState',
              key: 'input',
              value: { value: 1, stat: undefined, eqn: 'originalAmount' },
            },
            {
              kind: 'setState',
              key: 'output',
              value: { value: 1, stat: undefined, eqn: 'amount' },
            },
          ],
        },
      ],
    });
    entity.buffs = [makeStage('Half', 0.5), makeStage('Double', 2)];
    expect(interceptCraftingAmount(3, 'pool', entity, state, { scope: 'resource' })).toBe(2);
    expect(entity.buffs[0].internalState).toMatchObject({ input: 3, output: 1 });
    expect(entity.buffs[1].internalState).toMatchObject({ input: 1, output: 2 });
    entity.buffs = [makeStage('Double', 2), makeStage('Half', 0.5)];
    expect(interceptCraftingAmount(3, 'pool', entity, state, { scope: 'resource' })).toBe(3);
    expect(interceptCraftingAmount(-3, 'pool', entity, state, { scope: 'resource' })).toBe(-3);
    entity.buffs = [makeStage('Zero', 0), makeStage('Unused', 2)];
    expect(interceptCraftingAmount(0, 'pool', entity, state, { scope: 'resource' })).toBe(0);
    expect(entity.buffs[0].internalState).toBeUndefined();
    expect(interceptCraftingAmount(3, 'pool', entity, state, { scope: 'resource' })).toBe(0);
    expect(entity.buffs[1].internalState).toBeUndefined();
  });

  it('converts attempted Qi restoration before the pool cap with the action boost', () => {
    const { entity, recipe, progress, state } = executeAtStep(0);
    entity.buffs = [getThresholdCraftingBuff('meridians', 'major', 0, 'Ambrosial Meridians').buff];
    entity.stats.pool = entity.stats.maxpool;
    progress.stability = 0;
    const variables = { ...getCraftingVariables(entity, recipe, progress), qiBoost: 100 };
    changePool(
      100,
      entity,
      [],
      variables,
      getBuffEffectTracking(entity.buffs[0], progress),
      recipe,
      state,
    );
    expect(entity.stats.pool).toBe(entity.stats.maxpool);
    expect(progress.stability).toBe(20);
  });
});
