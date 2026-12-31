import { describe, expect, it } from 'vitest';
import { combineCraftingCostStat, getCraftingCostMultiplier } from './craftingCostStats';
import { calculatePoolCost, calculateStabilityCost, getActionCost } from './getActionCost';
import {
  defaultCraftingEntity,
  defaultProgressState,
  defaultRecipeStats,
} from '../components/tooltip/defaultCraftingState';
import { getVariablesFromCraftingEntity } from './craftingUtils';
import { harmoniousSacrifice } from '../data/crafting/conditionBuffActions';
import { efficientFusion, stabilizingRefinement } from '../data/crafting/mountainActions';
import { craftingTechniqueFromKnown } from './craftingTechniqueFromKnown';
import { migrateCraftingCostStats } from './migrateCraftingCostStats';

describe('crafting cost reductions and penalties', () => {
  it('combines independent reductions and penalties multiplicatively', () => {
    expect(combineCraftingCostStat('qiCostReduction', 20, 30)).toBe(44);
    expect(combineCraftingCostStat('qiCostPenalty', 20, 30)).toBe(56);
    expect(getCraftingCostMultiplier(20, 30)).toBe(1.04);
    expect(calculatePoolCost(100, 20, 0, 30)).toBe(104);
    expect(calculateStabilityCost(100, 20, 30)).toBe(104);
  });

  it('handles zero, full reductions, and flat costs without producing negative costs', () => {
    expect(calculatePoolCost(100, 0)).toBe(100);
    expect(calculatePoolCost(100, 100, 20, 50)).toBe(0);
    expect(calculateStabilityCost(100, 150, 50)).toBe(0);
    expect(calculatePoolCost(10, 20, -50, 30)).toBe(0);
    expect(calculatePoolCost(100, 30, 0, 0)).toBe(70);
  });

  it('resolves opposing recipe conditions into separate stats exactly once', () => {
    const recipe = {
      ...defaultRecipeStats,
      conditionType: {
        ...defaultRecipeStats.conditionType,
        conditionEffects: {
          ...defaultRecipeStats.conditionType.conditionEffects,
          negative: {
            ...defaultRecipeStats.conditionType.conditionEffects.negative,
            effects: [
              { kind: 'pool', multiplier: 1.3 },
              { kind: 'stability', multiplier: 0.7 },
            ],
          },
        },
      },
    } satisfies typeof defaultRecipeStats;
    const progress = {
      ...defaultProgressState,
      condition: 'negative',
    } satisfies typeof defaultProgressState;
    const variables = getVariablesFromCraftingEntity(defaultCraftingEntity, recipe, progress);
    expect(variables.qiCostPenalty).toBe(30);
    expect(variables.qiCostReduction).toBe(0);
    expect(variables.stabilityCostReduction).toBe(30);
    const cost = getActionCost(
      { ...efficientFusion, poolCost: 10, stabilityCost: 10 },
      defaultCraftingEntity,
      recipe,
      progress,
    );
    expect(cost).toEqual({ poolCost: 13, stabilityCost: 7 });
  });

  it('converts stack-based tradeoffs and keeps saved mastery identifiers valid', () => {
    const effect = harmoniousSacrifice.effects.find((entry) => entry.kind === 'createBuff');
    if (!effect || effect.kind !== 'createBuff') throw new Error('Expected sacrifice buff');
    const entity = { ...defaultCraftingEntity, buffs: [{ ...effect.buff, stacks: 5 }] };
    const variables = getVariablesFromCraftingEntity(
      entity,
      defaultRecipeStats,
      defaultProgressState,
    );
    expect(variables.qiCostPenalty).toBe(40);
    expect(variables.stabilityCostReduction).toBe(40);
    const technique = craftingTechniqueFromKnown({
      technique: stabilizingRefinement.name,
      mastery: [
        { name: 'completion', tier: 'mundane' },
        { name: 'crit', tier: 'qitouched' },
        { name: 'pool', tier: 'resplendent' },
        { name: 'stabilityCostPercentage', tier: 'resplendent' },
      ],
    });
    const buff = technique.effects.find((entry) => entry.kind === 'createBuff');
    expect(buff?.kind === 'createBuff' && buff.buff.stats?.stabilityCostReduction?.value).toBe(60);
  });
});

describe('legacy crafting cost snapshots', () => {
  it('converts flat, gated, charisma-scaled, and equation-based sources idempotently', () => {
    const snapshot = {
      stats: { poolCostPercentage: 80, stabilityCostPercentage: 120 },
      buffs: [
        { stats: { poolCostPercentage: { value: 85, stat: undefined, eqn: 'stacks >= 20' } } },
        {
          stats: {
            stabilityCostPercentage: {
              value: 96,
              stat: undefined,
              scalesWithCharisma: true,
              charismaScalingPivot: 100,
            },
          },
        },
        { stats: { poolCostPercentage: { value: 1, stat: undefined, eqn: '100 + (stacks * 8)' } } },
        {
          stats: {
            stabilityCostPercentage: { value: 1, stat: undefined, eqn: '100 - (stacks * 8)' },
          },
        },
      ],
      rule: { eqn: 'poolCostPercentage < 90' },
    };
    expect(migrateCraftingCostStats(snapshot)).toBe(true);
    expect(snapshot.stats).toEqual({ qiCostReduction: 20, stabilityCostPenalty: 20 });
    expect(snapshot.buffs).toEqual([
      { stats: { qiCostReduction: { value: 15, stat: undefined, eqn: 'stacks >= 20' } } },
      {
        stats: { stabilityCostReduction: { value: 4, stat: undefined, scalesWithCharisma: true } },
      },
      { stats: { qiCostPenalty: { value: 1, stat: undefined, eqn: '(stacks * 8)' } } },
      { stats: { stabilityCostReduction: { value: 1, stat: undefined, eqn: '(stacks * 8)' } } },
    ]);
    expect(snapshot.rule.eqn).toBe('((100 - qiCostReduction) * (1 + qiCostPenalty / 100)) < 90');
    expect(migrateCraftingCostStats(snapshot)).toBe(false);
  });
});
