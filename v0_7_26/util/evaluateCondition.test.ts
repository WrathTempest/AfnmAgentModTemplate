import { describe, expect, test, afterEach, it, vi } from 'vitest';
import { evaluateCondition, InventoryConditionContext } from './evaluateCondition';
import type { Buff, TechniqueCondition } from '../types/buff';

const makeBuff = (name: string): Buff => ({
  name,
  icon: 'test-icon',
  canStack: true,
  stats: undefined,
  stacks: 0,
});

describe('evaluateCondition - chance', () => {
  test('0% chance always returns false', () => {
    const cond = { kind: 'chance' as const, percentage: 0 };
    // Math.random() is always >= 0, so 0% < 0 is never true
    expect(evaluateCondition(cond, {}, 0)).toBe(false);
  });

  test('100% chance always returns true', () => {
    const cond = { kind: 'chance' as const, percentage: 100 };
    // Math.random() is always in [0, 1), so * 100 is always < 100
    expect(evaluateCondition(cond, {}, 0)).toBe(true);
  });
});

describe('evaluateCondition - buff (self)', () => {
  const selfBuff = {
    kind: 'buff' as const,
    buff: 'self' as const,
    count: 3,
    mode: 'more' as const,
  };

  test('mode=more: true when selfStacks >= count', () => {
    expect(evaluateCondition({ ...selfBuff, count: 3 }, {}, 3)).toBe(true);
    expect(evaluateCondition({ ...selfBuff, count: 3 }, {}, 4)).toBe(true);
  });

  test('mode=more: false when selfStacks < count', () => {
    expect(evaluateCondition({ ...selfBuff, count: 3 }, {}, 2)).toBe(false);
  });

  test('mode=less: true when selfStacks < count', () => {
    const cond = { ...selfBuff, mode: 'less' as const, count: 3 };
    expect(evaluateCondition(cond, {}, 2)).toBe(true);
    expect(evaluateCondition(cond, {}, 3)).toBe(false);
  });

  test('mode=equal: true only when selfStacks === count', () => {
    const cond = { ...selfBuff, mode: 'equal' as const, count: 3 };
    expect(evaluateCondition(cond, {}, 3)).toBe(true);
    expect(evaluateCondition(cond, {}, 2)).toBe(false);
    expect(evaluateCondition(cond, {}, 4)).toBe(false);
  });
});

describe('evaluateCondition - buff (named)', () => {
  const buff = makeBuff('fireBuff');

  test('reads stacks from variables by buff name', () => {
    const cond = { kind: 'buff' as const, buff, count: 2, mode: 'more' as const };
    expect(evaluateCondition(cond, { fireBuff: 2 }, 0)).toBe(true);
    expect(evaluateCondition(cond, { fireBuff: 1 }, 0)).toBe(false);
  });

  test('missing variable defaults to 0 stacks', () => {
    const cond = {
      kind: 'buff' as const,
      buff: makeBuff('absent'),
      count: 0,
      mode: 'more' as const,
    };
    // 0 >= 0 => true
    expect(evaluateCondition(cond, {}, 0)).toBe(true);
  });

  test('mode=less with named buff', () => {
    const cond = { kind: 'buff' as const, buff, count: 5, mode: 'less' as const };
    expect(evaluateCondition(cond, { fireBuff: 4 }, 0)).toBe(true);
    expect(evaluateCondition(cond, { fireBuff: 5 }, 0)).toBe(false);
  });

  test('mode=equal with named buff', () => {
    const cond = { kind: 'buff' as const, buff, count: 3, mode: 'equal' as const };
    expect(evaluateCondition(cond, { fireBuff: 3 }, 0)).toBe(true);
    expect(evaluateCondition(cond, { fireBuff: 2 }, 0)).toBe(false);
  });
});

describe('evaluateCondition - hp', () => {
  const vars50pct = { hp: 500, maxhp: 1000 }; // exactly 50%
  const varsFrac = { hp: 333, maxhp: 1000 }; // 33.3% => floor 33

  test('mode=more: true when HP% >= threshold', () => {
    const cond = { kind: 'hp' as const, percentage: 50, mode: 'more' as const };
    expect(evaluateCondition(cond, vars50pct, 0)).toBe(true);
    expect(evaluateCondition(cond, { hp: 499, maxhp: 1000 }, 0)).toBe(false);
  });

  test('mode=less: true when HP% < threshold', () => {
    const cond = { kind: 'hp' as const, percentage: 60, mode: 'less' as const };
    expect(evaluateCondition(cond, vars50pct, 0)).toBe(true);
    expect(evaluateCondition(cond, { hp: 600, maxhp: 1000 }, 0)).toBe(false);
  });

  test('mode=equal: uses Math.floor on percentage', () => {
    const cond = { kind: 'hp' as const, percentage: 50, mode: 'equal' as const };
    expect(evaluateCondition(cond, vars50pct, 0)).toBe(true);
    // 510/1000 * 100 = 51%, floor = 51, not equal to 50
    expect(evaluateCondition(cond, { hp: 510, maxhp: 1000 }, 0)).toBe(false);
  });

  test('mode=equal: fractional HP truncates correctly', () => {
    // 333/1000 * 100 = 33.3, floor = 33
    const cond33 = { kind: 'hp' as const, percentage: 33, mode: 'equal' as const };
    const cond34 = { kind: 'hp' as const, percentage: 34, mode: 'equal' as const };
    expect(evaluateCondition(cond33, varsFrac, 0)).toBe(true);
    expect(evaluateCondition(cond34, varsFrac, 0)).toBe(false);
  });

  test('full HP: mode=more at 100% threshold', () => {
    const cond = { kind: 'hp' as const, percentage: 100, mode: 'more' as const };
    expect(evaluateCondition(cond, { hp: 1000, maxhp: 1000 }, 0)).toBe(true);
    expect(evaluateCondition(cond, { hp: 999, maxhp: 1000 }, 0)).toBe(false);
  });
});

describe('evaluateCondition - condition expression', () => {
  test('expression > 0 returns true', () => {
    const cond = { kind: 'condition' as const, condition: 'power' };
    expect(evaluateCondition(cond, { power: 5 }, 0)).toBe(true);
  });

  test('ally-targeted expressions pass when any ally matches', () => {
    const cond = {
      kind: 'condition' as const,
      target: 'ally' as const,
      condition: 'hp / maxhp < 0.5',
    };
    const allies = [
      { hp: 900, maxhp: 1000 },
      { hp: 400, maxhp: 1000 },
    ];
    expect(evaluateCondition(cond, {}, 0, undefined, allies)).toBe(true);
    expect(evaluateCondition(cond, {}, 0, undefined, allies.slice(0, 1))).toBe(false);
    expect(evaluateCondition(cond, {}, 0)).toBe(false);
  });

  test('expression == 0 returns false', () => {
    const cond = { kind: 'condition' as const, condition: 'power' };
    expect(evaluateCondition(cond, { power: 0 }, 0)).toBe(false);
  });

  test('arithmetic expression: equal values yields 0 (false)', () => {
    const cond = { kind: 'condition' as const, condition: 'hp - maxhp' };
    expect(evaluateCondition(cond, { hp: 1000, maxhp: 1000 }, 0)).toBe(false);
  });

  test('arithmetic expression: unequal values yields non-zero (true)', () => {
    const cond = { kind: 'condition' as const, condition: 'hp - maxhp' };
    expect(evaluateCondition(cond, { hp: 500, maxhp: 1000 }, 0)).toBe(true);
  });

  test('missing variable defaults to 0 in expression', () => {
    const cond = { kind: 'condition' as const, condition: 'undefinedVar' };
    expect(evaluateCondition(cond, {}, 0)).toBe(false);
  });

  /**
   * The branch calls `evalExp`, not `evalExpNoFloor`, so the result is FLOORED
   * before the non-zero test. Every case above happens to use whole numbers, which
   * left the floor unpinned; a port that tested the raw value instead would pass
   * all of them and still flip every fractional condition.
   */
  test('the result is FLOORED before the non-zero test (case 122)', () => {
    const cond = { kind: 'condition' as const, condition: 'stacks * 0.5' };
    // 1 * 0.5 = 0.5, floors to 0, so the condition does not pass.
    expect(evaluateCondition(cond, { stacks: 1 }, 0)).toBe(false);
    // 3 * 0.5 = 1.5, floors to 1.
    expect(evaluateCondition(cond, { stacks: 3 }, 0)).toBe(true);
  });

  test('flooring goes toward negative infinity, so a small negative passes (case 123)', () => {
    const cond = { kind: 'condition' as const, condition: '0 - stacks * 0.5' };
    // -0.5 floors to -1, which is non-zero: true. Truncation would give 0: false.
    expect(evaluateCondition(cond, { stacks: 1 }, 0)).toBe(true);
  });

  /**
   * `evalExp` resolves the whole condition string as a variable name before it
   * parses anything, which is the only reason a buff name containing a space
   * works as a condition. `Golden Aura` is one such name, from goldenTigerFist.ts.
   */
  test('a bare buff name with a space resolves as a key, not as a product (case 124)', () => {
    const cond = { kind: 'condition' as const, condition: 'Golden Aura' };
    expect(evaluateCondition(cond, { 'Golden Aura': 4, Golden: 7, Aura: 9 }, 0)).toBe(true);
    // Present but zero is false, rather than falling through to Golden * Aura.
    expect(evaluateCondition(cond, { 'Golden Aura': 0, Golden: 7, Aura: 9 }, 0)).toBe(false);
  });
});

describe('evaluateCondition - inventoryItem', () => {
  const makeContext = (stacks: number, pillsUsed = 0): InventoryConditionContext => ({
    inventoryItems: [{ name: 'HealingPill', stacks }],
    pillTracking:
      pillsUsed > 0 ? { HealingPill00: { name: 'HealingPill', stacks: pillsUsed } } : {},
  });

  test('no context returns false', () => {
    const cond = {
      kind: 'inventoryItem' as const,
      itemName: 'HealingPill',
      count: 1,
      mode: 'more' as const,
    };
    expect(evaluateCondition(cond, {}, 0)).toBe(false);
  });

  test('mode=more: available (stacks - tracked) >= count', () => {
    const cond = {
      kind: 'inventoryItem' as const,
      itemName: 'HealingPill',
      count: 3,
      mode: 'more' as const,
    };
    expect(evaluateCondition(cond, {}, 0, makeContext(3))).toBe(true);
    expect(evaluateCondition(cond, {}, 0, makeContext(2))).toBe(false);
  });

  test('mode=less: available < count', () => {
    const cond = {
      kind: 'inventoryItem' as const,
      itemName: 'HealingPill',
      count: 3,
      mode: 'less' as const,
    };
    expect(evaluateCondition(cond, {}, 0, makeContext(2))).toBe(true);
    expect(evaluateCondition(cond, {}, 0, makeContext(3))).toBe(false);
  });

  test('mode=equal: available === count', () => {
    const cond = {
      kind: 'inventoryItem' as const,
      itemName: 'HealingPill',
      count: 3,
      mode: 'equal' as const,
    };
    expect(evaluateCondition(cond, {}, 0, makeContext(3))).toBe(true);
    expect(evaluateCondition(cond, {}, 0, makeContext(4))).toBe(false);
  });

  test('pillTracking reduces available count', () => {
    const cond = {
      kind: 'inventoryItem' as const,
      itemName: 'HealingPill',
      count: 2,
      mode: 'more' as const,
    };
    // 5 stacks - 3 tracked = 2 available, 2 >= 2 => true
    expect(evaluateCondition(cond, {}, 0, makeContext(5, 3))).toBe(true);
    // 4 stacks - 3 tracked = 1 available, 1 < 2 => false
    expect(evaluateCondition(cond, {}, 0, makeContext(4, 3))).toBe(false);
  });

  test('item absent from inventory counts as 0 stacks', () => {
    const cond = {
      kind: 'inventoryItem' as const,
      itemName: 'NoSuchPill',
      count: 1,
      mode: 'more' as const,
    };
    const ctx: InventoryConditionContext = { inventoryItems: [], pillTracking: {} };
    expect(evaluateCondition(cond, {}, 0, ctx)).toBe(false);
  });
});

/**
 *
 * `chance` is covered by cases 12 and 13, which pin the COMPARISON, not the roll:
 * the sim draws from its own seeded generator, so what has to match is that a roll
 * below the percentage passes and one at or above it fails, and that exactly one
 * draw is taken either way.
 */

const named = (name: string): Buff => ({
  name,
  icon: 'icon',
  canStack: true,
  stats: undefined,
  stacks: 1,
});

const ev = (
  condition: TechniqueCondition,
  vars: Record<string, number> = {},
  selfStacks = 0,
): boolean => evaluateCondition(condition, vars, selfStacks);

afterEach(() => {
  vi.restoreAllMocks();
});

describe('evaluateCondition', () => {
  it('buff: counts a named buff from the scope (cases 1, 2, 3)', () => {
    const more: TechniqueCondition = { kind: 'buff', buff: named('Rot'), count: 3, mode: 'more' };
    expect(ev(more, { Rot: 3 })).toBe(true);
    expect(ev(more, { Rot: 2 })).toBe(false);
    // A buff absent from the scope counts as zero.
    expect(ev(more, {})).toBe(false);
  });

  it('buff: `self` uses the holder’s own stacks, not the scope (cases 4, 5)', () => {
    const more: TechniqueCondition = { kind: 'buff', buff: 'self', count: 2, mode: 'more' };
    expect(ev(more, {}, 2)).toBe(true);
    expect(ev(more, {}, 1)).toBe(false);
  });

  it('buff: less is strict, equal is exact (cases 6, 7, 8)', () => {
    const less: TechniqueCondition = { kind: 'buff', buff: named('Rot'), count: 3, mode: 'less' };
    expect(ev(less, { Rot: 2 })).toBe(true);
    expect(ev(less, { Rot: 3 })).toBe(false);
    const equal: TechniqueCondition = { kind: 'buff', buff: named('Rot'), count: 3, mode: 'equal' };
    expect(ev(equal, { Rot: 3 })).toBe(true);
  });

  it('hp: compares a PERCENTAGE of maxhp (cases 9, 10)', () => {
    const less: TechniqueCondition = { kind: 'hp', percentage: 50, mode: 'less' };
    expect(ev(less, { hp: 40, maxhp: 100 })).toBe(true);
    expect(ev(less, { hp: 50, maxhp: 100 })).toBe(false);
  });

  it('hp: equal FLOORS the percentage before comparing (case 11)', () => {
    const equal: TechniqueCondition = { kind: 'hp', percentage: 33, mode: 'equal' };
    // 33.33% floors to 33.
    expect(ev(equal, { hp: 100, maxhp: 300 })).toBe(true);
  });

  it('chance: passes below the percentage, fails at or above it (cases 12, 13)', () => {
    const chance: TechniqueCondition = { kind: 'chance', percentage: 30 };
    vi.spyOn(Math, 'random').mockReturnValue(0.29);
    expect(ev(chance)).toBe(true);
    vi.spyOn(Math, 'random').mockReturnValue(0.3);
    expect(ev(chance)).toBe(false);
  });

  it('chance: takes exactly one draw either way (case 14)', () => {
    const chance: TechniqueCondition = { kind: 'chance', percentage: 30 };
    const spy = vi.spyOn(Math, 'random').mockReturnValue(0.9);
    ev(chance);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('condition: an expression is true when NON-ZERO (cases 15, 16)', () => {
    const c: TechniqueCondition = { kind: 'condition', condition: 'stacks - 2' };
    expect(ev(c, { stacks: 5 })).toBe(true);
    expect(ev(c, { stacks: 2 })).toBe(false);
  });

  it('inventoryItem: false without an inventory context (case 17)', () => {
    // Combat never supplies one, so this is the branch the sim sees.
    const c: TechniqueCondition = {
      kind: 'inventoryItem',
      itemName: 'Pill',
      count: 1,
      mode: 'more',
    };
    expect(ev(c)).toBe(false);
  });
});
