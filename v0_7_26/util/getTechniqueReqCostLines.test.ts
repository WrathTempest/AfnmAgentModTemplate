import { describe, it, expect } from 'vitest';
import {
  getTechniqueCostLine,
  getTechniqueRequirementAtLeastLine,
  getTechniqueRequirementNoMoreThanLine,
  getTechniqueRequirementExactlyLine,
  getTechniqueRequirementNoneLine,
  getTechniqueItemCostLine,
  getCraftingTechniqueCostLine,
} from './getTechniqueReqCostLines';
import { tr } from './translation';

// Helper: assert a string contains all expected substrings
function containsAll(str: string, ...subs: string[]) {
  for (const sub of subs) {
    expect(str).toContain(sub);
  }
}

describe('getTechniqueCostLine', () => {
  it('includes "Cost:" prefix', () => {
    expect(getTechniqueCostLine(5, 'FireBuff')).toContain('Cost:');
  });

  it('wraps amount in <num> tags', () => {
    expect(getTechniqueCostLine(5, 'FireBuff')).toContain('<num>5</num>');
  });

  it('wraps buff name in <name> tags', () => {
    expect(getTechniqueCostLine(5, 'FireBuff')).toContain('<name>FireBuff</name>');
  });

  it('includes plural expression for amount 5', () => {
    const result = getTechniqueCostLine(5, 'FireBuff');
    expect(result).toContain('[[5 | 1 : stack | stacks]]');
  });

  it('includes plural expression for amount 1', () => {
    const result = getTechniqueCostLine(1, 'FireBuff');
    expect(result).toContain('[[1 | 1 : stack | stacks]]');
    expect(result).toContain('<num>1</num>');
  });

  it('returns exact expected string for amount 5', () => {
    expect(getTechniqueCostLine(5, 'FireBuff')).toBe(
      'Cost: <num>5</num> [[5 | 1 : stack | stacks]] of <name>FireBuff</name>',
    );
  });

  it('returns exact expected string for amount 1', () => {
    expect(getTechniqueCostLine(1, 'WaterBuff')).toBe(
      'Cost: <num>1</num> [[1 | 1 : stack | stacks]] of <name>WaterBuff</name>',
    );
  });

  it('rawTemplate replaces numbers with indexed placeholders', () => {
    const result = getTechniqueCostLine(5, 'FireBuff', { rawTemplate: true });
    expect(result).toContain('{0}');
    expect(result).toContain('{1}');
    expect(result).not.toContain('<num>5</num>');
  });

  it('rawTemplate output: "Cost: <num>{1}</num> [[{0} | 1 : stack | stacks]] of <name>FireBuff</name>"', () => {
    expect(getTechniqueCostLine(5, 'FireBuff', { rawTemplate: true })).toBe(
      'Cost: <num>{1}</num> [[{0} | 1 : stack | stacks]] of <name>FireBuff</name>',
    );
  });

  it('works with TranslatableString buff name', () => {
    const result = getTechniqueCostLine(5, tr('FireBuff'));
    expect(result).toBe('Cost: <num>5</num> [[5 | 1 : stack | stacks]] of <name>FireBuff</name>');
  });

  it('works with large amount', () => {
    const result = getTechniqueCostLine(100, 'ChiBuff');
    containsAll(result, 'Cost:', '<num>100</num>', '<name>ChiBuff</name>');
  });
});

describe('getTechniqueRequirementAtLeastLine', () => {
  it('includes "Requires: At least" prefix', () => {
    expect(getTechniqueRequirementAtLeastLine(3, 'FireBuff')).toContain('Requires: At least');
  });

  it('returns exact string for amount 3', () => {
    expect(getTechniqueRequirementAtLeastLine(3, 'FireBuff')).toBe(
      'Requires: At least <num>3</num> [[3 | 1 : stack | stacks]] of <name>FireBuff</name>',
    );
  });

  it('returns exact string for amount 1', () => {
    expect(getTechniqueRequirementAtLeastLine(1, 'EarthBuff')).toBe(
      'Requires: At least <num>1</num> [[1 | 1 : stack | stacks]] of <name>EarthBuff</name>',
    );
  });

  it('rawTemplate replaces numbers with indexed placeholders', () => {
    const result = getTechniqueRequirementAtLeastLine(3, 'FireBuff', { rawTemplate: true });
    expect(result).toContain('{0}');
    expect(result).toContain('{1}');
    expect(result).not.toContain('3');
  });

  it('rawTemplate preserves buff name', () => {
    const result = getTechniqueRequirementAtLeastLine(3, 'FireBuff', { rawTemplate: true });
    expect(result).toContain('<name>FireBuff</name>');
  });

  it('works with TranslatableString', () => {
    const result = getTechniqueRequirementAtLeastLine(2, tr('ChiBuff'));
    expect(result).toContain('<name>ChiBuff</name>');
    expect(result).toContain('<num>2</num>');
  });
});

describe('getTechniqueRequirementNoMoreThanLine', () => {
  it('includes "Requires: No more than" prefix', () => {
    expect(getTechniqueRequirementNoMoreThanLine(2, 'FireBuff')).toContain(
      'Requires: No more than',
    );
  });

  it('returns exact string for amount 2', () => {
    expect(getTechniqueRequirementNoMoreThanLine(2, 'FireBuff')).toBe(
      'Requires: No more than <num>2</num> [[2 | 1 : stack | stacks]] of <name>FireBuff</name>',
    );
  });

  it('returns exact string for amount 5', () => {
    expect(getTechniqueRequirementNoMoreThanLine(5, 'WaterBuff')).toBe(
      'Requires: No more than <num>5</num> [[5 | 1 : stack | stacks]] of <name>WaterBuff</name>',
    );
  });

  it('rawTemplate for amount 4', () => {
    const result = getTechniqueRequirementNoMoreThanLine(4, 'EarthBuff', { rawTemplate: true });
    expect(result).toContain('{0}');
    expect(result).toContain('{1}');
    expect(result).toContain('<name>EarthBuff</name>');
  });
});

describe('getTechniqueRequirementExactlyLine', () => {
  it('includes "Requires: Exactly" prefix', () => {
    expect(getTechniqueRequirementExactlyLine(1, 'FireBuff')).toContain('Requires: Exactly');
  });

  it('returns exact string for amount 1', () => {
    expect(getTechniqueRequirementExactlyLine(1, 'FireBuff')).toBe(
      'Requires: Exactly <num>1</num> [[1 | 1 : stack | stacks]] of <name>FireBuff</name>',
    );
  });

  it('returns exact string for amount 10', () => {
    expect(getTechniqueRequirementExactlyLine(10, 'ChiBuff')).toBe(
      'Requires: Exactly <num>10</num> [[10 | 1 : stack | stacks]] of <name>ChiBuff</name>',
    );
  });

  it('rawTemplate replaces numbers', () => {
    const result = getTechniqueRequirementExactlyLine(3, 'FireBuff', { rawTemplate: true });
    expect(result).not.toContain('3');
    expect(result).toContain('{');
  });

  it('works with TranslatableString', () => {
    const result = getTechniqueRequirementExactlyLine(2, tr('LightBuff'));
    expect(result).toContain('<name>LightBuff</name>');
    expect(result).toContain('<num>2</num>');
  });
});

describe('getTechniqueRequirementNoneLine', () => {
  it('includes "Requires: No" prefix', () => {
    expect(getTechniqueRequirementNoneLine('FireBuff')).toContain('Requires: No');
  });

  it('returns exact expected string', () => {
    expect(getTechniqueRequirementNoneLine('FireBuff')).toBe('Requires: No <name>FireBuff</name>');
  });

  it('has no <num> tags (no amount)', () => {
    expect(getTechniqueRequirementNoneLine('FireBuff')).not.toContain('<num>');
  });

  it('has no plural expression (no amount)', () => {
    expect(getTechniqueRequirementNoneLine('FireBuff')).not.toContain('[[');
  });

  it('rawTemplate is same (no numbers to replace)', () => {
    const result = getTechniqueRequirementNoneLine('FireBuff', { rawTemplate: true });
    expect(result).toBe('Requires: No <name>FireBuff</name>');
  });

  it('works with different buff names', () => {
    expect(getTechniqueRequirementNoneLine('EarthBuff')).toBe(
      'Requires: No <name>EarthBuff</name>',
    );
  });

  it('works with TranslatableString', () => {
    const result = getTechniqueRequirementNoneLine(tr('ChiBuff'));
    expect(result).toBe('Requires: No <name>ChiBuff</name>');
  });
});

describe('getTechniqueItemCostLine', () => {
  it('includes "Item Cost:" prefix', () => {
    expect(getTechniqueItemCostLine(5, 'Sword')).toContain('Item Cost:');
  });

  it('returns exact expected string for amount 5', () => {
    expect(getTechniqueItemCostLine(5, 'Sword')).toBe('Item Cost: <num>5</num> <name>Sword</name>');
  });

  it('returns exact expected string for amount 1', () => {
    expect(getTechniqueItemCostLine(1, 'Talisman')).toBe(
      'Item Cost: <num>1</num> <name>Talisman</name>',
    );
  });

  it('has no plural expression (item, not buff stacks)', () => {
    expect(getTechniqueItemCostLine(5, 'Sword')).not.toContain('[[');
  });

  it('rawTemplate replaces amount with placeholder', () => {
    const result = getTechniqueItemCostLine(5, 'Sword', { rawTemplate: true });
    expect(result).toContain('{0}');
    expect(result).not.toContain('5');
    expect(result).toContain('<name>Sword</name>');
  });

  it('works with TranslatableString item name', () => {
    const result = getTechniqueItemCostLine(3, tr('SpiritStone'));
    expect(result).toBe('Item Cost: <num>3</num> <name>SpiritStone</name>');
  });

  it('works with large amount', () => {
    expect(getTechniqueItemCostLine(100, 'Elixir')).toContain('<num>100</num>');
  });
});

describe('getCraftingTechniqueCostLine', () => {
  it('includes "Buff Cost:" prefix', () => {
    expect(getCraftingTechniqueCostLine(3, 'FireBuff')).toContain('Buff Cost:');
  });

  it('returns exact expected string for amount 3', () => {
    expect(getCraftingTechniqueCostLine(3, 'FireBuff')).toBe(
      'Buff Cost: <num>3</num> [[3 | 1 : stack | stacks]] of <name>FireBuff</name>',
    );
  });

  it('returns exact expected string for amount 1', () => {
    expect(getCraftingTechniqueCostLine(1, 'HeatBuff')).toBe(
      'Buff Cost: <num>1</num> [[1 | 1 : stack | stacks]] of <name>HeatBuff</name>',
    );
  });

  it('rawTemplate replaces numbers with indexed placeholders', () => {
    const result = getCraftingTechniqueCostLine(3, 'FireBuff', { rawTemplate: true });
    expect(result).toContain('{0}');
    expect(result).toContain('{1}');
    expect(result).not.toContain('<num>3</num>');
  });

  it('rawTemplate is "Buff Cost: <num>{1}</num> [[{0} | 1 : stack | stacks]] of <name>FireBuff</name>"', () => {
    expect(getCraftingTechniqueCostLine(3, 'FireBuff', { rawTemplate: true })).toBe(
      'Buff Cost: <num>{1}</num> [[{0} | 1 : stack | stacks]] of <name>FireBuff</name>',
    );
  });

  it('works with TranslatableString buff name', () => {
    const result = getCraftingTechniqueCostLine(2, tr('CoolBuff'));
    expect(result).toBe(
      'Buff Cost: <num>2</num> [[2 | 1 : stack | stacks]] of <name>CoolBuff</name>',
    );
  });
});
