import { describe, it, expect } from 'vitest';
import { buildCraftingStatLine } from './getCraftingStatLineTooltip';
import { Scaling } from '../types/stat';

const selfScaling = (value: number, stat: 'control' | 'intensity'): Scaling => ({
  value,
  stat,
});

describe('issue 10808: Controlling/Intensifying buff tooltip percentage', () => {
  it('shows 6% (not 5%) for Controlling when evaluateScaling floors the evaluated value', () => {
    // The meridianOpening mastery pool creates a "Controlling (6%)" buff with
    // stat scaling { value: 0.06, stat: 'control' }. Once the player's
    // effective control passes ~166, 0.06 * variables.control exceeds 10 and
    // evaluateScaling floors the result to an integer. The previous
    // buildCraftingStatLine derived the displayed percentage from that
    // floored value as Math.floor((evaluatedValue / statValue) * 100), which
    // dropped the fractional part and rounded 6% down to 5% (control=170
    // yields evaluated=10, percentageValue=5.88, displayValue=5).
    const exp = selfScaling(0.06, 'control');
    const result = buildCraftingStatLine('control', exp, { control: 170, stacks: 1 });
    expect(result).toContain('<num>+6%</num>');
    expect(result).not.toContain('<num>+5%</num>');
  });

  it('shows 6% (not 5%) for Intensifying under the same evaluateScaling floor', () => {
    const exp = selfScaling(0.06, 'intensity');
    const result = buildCraftingStatLine('intensity', exp, { intensity: 170, stacks: 1 });
    expect(result).toContain('<num>+6%</num>');
    expect(result).not.toContain('<num>+5%</num>');
  });
});