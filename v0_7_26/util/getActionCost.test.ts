import { describe, expect, test } from 'vitest';
import { calculatePoolCost, calculateStabilityCost, getActionCost } from './getActionCost';
import type { CraftingTechnique } from '../types/craftingTechnique';
import {
  defaultCraftingEntity,
  defaultProgressState,
  defaultRecipeStats,
} from '../components/tooltip/defaultCraftingState';

describe('calculatePoolCost', () => {
  test('no reduction returns raw cost unchanged', () => {
    expect(calculatePoolCost(100, undefined)).toBe(100);
  });

  test('flat pool cost reduces raw cost', () => {
    expect(calculatePoolCost(100, undefined, -20)).toBe(80);
  });

  test('flat pool cost clamps to zero', () => {
    expect(calculatePoolCost(10, undefined, -50)).toBe(0);
  });

  test('50% Qi Cost Reduction halves the cost', () => {
    expect(calculatePoolCost(100, 50)).toBe(50);
  });

  test('flat pool cost applied before percentage', () => {
    expect(calculatePoolCost(100, 50, -20)).toBe(40);
  });

  test('zero raw cost stays zero regardless of percentage', () => {
    expect(calculatePoolCost(0, 50)).toBe(0);
  });

  test('result is floored (no fractional costs)', () => {
    expect(calculatePoolCost(100, 67)).toBe(33);
  });
});

describe('calculateStabilityCost', () => {
  test('no reduction returns raw cost unchanged', () => {
    expect(calculateStabilityCost(100, undefined)).toBe(100);
  });

  test('50% Stability Cost Reduction halves the cost', () => {
    expect(calculateStabilityCost(100, 50)).toBe(50);
  });

  test('zero raw cost stays zero', () => {
    expect(calculateStabilityCost(0, 50)).toBe(0);
  });

  test('fractional stability costs round down', () => {
    expect(calculateStabilityCost(99, 50)).toBe(49);
  });

  test('1.3 multiplier (negative stability condition) on 10-cost action yields 13', () => {
    expect(calculateStabilityCost(10, 0, 30)).toBe(13);
  });

  test('0.7 multiplier (positive stability condition) on 10-cost action yields 7', () => {
    expect(calculateStabilityCost(10, 30)).toBe(7);
  });
});

const baseTechnique: CraftingTechnique = {
  name: 'Test',
  icon: '',
  poolCost: 0,
  stabilityCost: 10,
  successChance: 1,
  cooldown: 0,
  effects: [],
  type: 'support',
  realm: 'mundane',
  currentCooldown: 0,
};

describe('getActionCost: noQiCost', () => {
  test('flat pool cost is applied to a normal zero-base-cost technique', () => {
    const entity = {
      ...defaultCraftingEntity,
      stats: { ...defaultCraftingEntity.stats, poolCostFlat: 3 },
    };
    const { poolCost } = getActionCost(
      baseTechnique,
      entity,
      defaultRecipeStats,
      defaultProgressState,
    );
    expect(poolCost).toBe(3);
  });

  test('noQiCost technique always returns poolCost 0 even with poolCostFlat active', () => {
    const technique: CraftingTechnique = { ...baseTechnique, noQiCost: true };
    const entity = {
      ...defaultCraftingEntity,
      stats: { ...defaultCraftingEntity.stats, poolCostFlat: 3 },
    };
    const { poolCost } = getActionCost(technique, entity, defaultRecipeStats, defaultProgressState);
    expect(poolCost).toBe(0);
  });

  test('noQiCost technique returns poolCost 0 with non-zero poolCost base', () => {
    const technique: CraftingTechnique = { ...baseTechnique, poolCost: 50, noQiCost: true };
    const { poolCost } = getActionCost(
      technique,
      defaultCraftingEntity,
      defaultRecipeStats,
      defaultProgressState,
    );
    expect(poolCost).toBe(0);
  });
});
