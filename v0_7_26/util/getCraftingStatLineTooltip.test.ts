import { describe, it, expect } from 'vitest';
import {
  buildCraftingStatLine,
  buildCraftingStatDiffSuffix,
  getCraftingStatLineTemplate,
  getAllCraftingStatLineTemplates,
} from './getCraftingStatLineTooltip';
import { Scaling } from '../types/stat';

// Helpers for creating minimal Scaling fixtures
const plainScaling = (value: number): Scaling => ({ value, stat: undefined });
const scalingWithStat = (value: number, stat: 'control'): Scaling => ({ value, stat });
const scalingWithScaling = (value: number, scaling: string): Scaling => ({
  value,
  stat: undefined,
  scaling,
});

describe('buildCraftingStatLine', () => {
  describe('successChanceBonus', () => {
    it('formats a positive value with + sign and % suffix', () => {
      const result = buildCraftingStatLine('successChanceBonus', plainScaling(0.1), {});
      // value = 0.1, Math.floor(0.1*100) = 10
      expect(result).toBe('Action Success Chance: <num>+10%</num>');
    });

    it('formats a negative value without + sign', () => {
      const result = buildCraftingStatLine('successChanceBonus', plainScaling(-0.05), {});
      // Math.floor(-0.05*100) = -5
      expect(result).toBe('Action Success Chance: <num>-5%</num>');
    });

    it('uses exp.value when exp.scaling is set', () => {
      const exp = scalingWithScaling(0.1, 'stacks');
      const result = buildCraftingStatLine('successChanceBonus', exp, { stacks: 3 });
      // uses exp.value (0.1), not evaluated value; adds per-stack scaling text
      expect(result).toContain('<num>+10%</num>');
      expect(result).toContain('per stack');
    });

    it('includes stat name prefix', () => {
      const result = buildCraftingStatLine('successChanceBonus', plainScaling(0.05), {});
      expect(result).toMatch(/^Action Success Chance:/);
    });
  });

  describe('qiCostReduction', () => {
    it('formats plain value as percentage with a positive sign', () => {
      const result = buildCraftingStatLine('qiCostReduction', plainScaling(20), {});
      // Math.floor(20) = 20
      expect(result).toBe('Qi Cost Reduction: <num>+20%</num>');
    });

    it('uses exp.value when exp.scaling is set', () => {
      const exp = scalingWithScaling(15, 'stacks');
      const result = buildCraftingStatLine('qiCostReduction', exp, { stacks: 2 });
      expect(result).toContain('<num>+15%</num>');
      expect(result).toContain('per stack');
    });

    it('includes stat name prefix', () => {
      const result = buildCraftingStatLine('qiCostReduction', plainScaling(10), {});
      expect(result).toMatch(/^Qi Cost Reduction:/);
    });
  });

  describe('stabilityCostReduction', () => {
    it('formats plain value as percentage with a positive sign', () => {
      const result = buildCraftingStatLine('stabilityCostReduction', plainScaling(10), {});
      expect(result).toBe('Stability Cost Reduction: <num>+10%</num>');
    });
  });

  describe('critchance', () => {
    it('formats positive value with + sign', () => {
      const result = buildCraftingStatLine('critchance', plainScaling(10), {});
      expect(result).toBe('Crit Chance: <num>+10%</num>');
    });

    it('formats negative value without + sign', () => {
      const result = buildCraftingStatLine('critchance', plainScaling(-5), {});
      expect(result).toBe('Crit Chance: <num>-5%</num>');
    });

    it('uses exp.value when exp.scaling is set', () => {
      const exp = scalingWithScaling(5, 'stacks');
      const result = buildCraftingStatLine('critchance', exp, { stacks: 2 });
      expect(result).toContain('<num>+5%</num>');
      expect(result).toContain('per stack');
    });
  });

  describe('critmultiplier', () => {
    it('formats positive value with + sign', () => {
      const result = buildCraftingStatLine('critmultiplier', plainScaling(20), {});
      expect(result).toBe('Crit Multiplier: <num>+20%</num>');
    });

    it('formats negative value without + sign', () => {
      const result = buildCraftingStatLine('critmultiplier', plainScaling(-10), {});
      expect(result).toBe('Crit Multiplier: <num>-10%</num>');
    });
  });

  describe('resistance', () => {
    it('formats as percentage with + for positive', () => {
      const result = buildCraftingStatLine('resistance', plainScaling(15), {});
      expect(result).toBe('Toxicity Resistance: <num>+15%</num>');
    });
  });

  describe('itemEffectiveness', () => {
    it('formats as percentage', () => {
      const result = buildCraftingStatLine('itemEffectiveness', plainScaling(10), {});
      expect(result).toBe('Item Effectiveness: <num>+10%</num>');
    });
  });

  describe('normal stat (control)', () => {
    it('formats flat value with + sign for positive', () => {
      const result = buildCraftingStatLine('control', plainScaling(50), {});
      // value = 50 (evaluateScaling with stat=undefined), formatted as flat
      expect(result).toBe('Qi Control: <num>+50</num>');
    });

    it('formats flat negative value without + sign', () => {
      const result = buildCraftingStatLine('control', plainScaling(-30), {});
      expect(result).toBe('Qi Control: <num>-30</num>');
    });

    it('formats intensity stat', () => {
      const result = buildCraftingStatLine('intensity', plainScaling(100), {});
      expect(result).toBe('Qi Intensity: <num>+100</num>');
    });

    it('formats maxpool stat', () => {
      const result = buildCraftingStatLine('maxpool', plainScaling(200), {});
      expect(result).toBe('Max Qi Pool: <num>+200</num>');
    });

    it('includes per-stack scaling text when scaling is set', () => {
      const exp = scalingWithScaling(10, 'stacks');
      const result = buildCraftingStatLine('control', exp, { stacks: 2 });
      // evaluateScaling with scaling='stacks': value * variables['stacks'] = 10 * 2 = 20
      expect(result).toContain('Qi Control:');
      expect(result).toContain('per stack');
    });
  });

  describe('buildCraftingStatDiffSuffix', () => {
    it('returns no suffix when there is no compare buff', () => {
      const exp = scalingWithStat(0.4, 'control');
      expect(buildCraftingStatDiffSuffix('control', exp, undefined, {})).toBe('');
    });

    it('returns no suffix when the compared value is unchanged', () => {
      const exp = scalingWithStat(0.2, 'control');
      const other = scalingWithStat(0.2, 'control');
      expect(buildCraftingStatDiffSuffix('control', exp, other, {})).toBe('');
    });

    it('shows the harmony upgrade delta on a self-scaling buff stat', () => {
      // Raging Qi's Qi Control is 0.2 (+20%) at base and doubles to 0.4 (+40%)
      // under a harmony that upgrades it (Eccentric Decree). The buff aux tooltip
      // must show that +20 point increase, matching how combat buffs diff.
      const exp: Scaling = { value: 0.4, stat: 'control', eqn: '(pool/maxpool)' };
      const other: Scaling = { value: 0.2, stat: 'control', eqn: '(pool/maxpool)' };
      expect(buildCraftingStatDiffSuffix('control', exp, other, {})).toBe(' <good>(+20%)</good>');
    });

    it('calculates comparison deltas from fractional percentages as displayed', () => {
      const current = scalingWithStat(0.025, 'control');
      const previous = scalingWithStat(0.02, 'control');
      expect(buildCraftingStatDiffSuffix('control', current, previous, {})).toBe(
        ' <good>(+0.5%)</good>',
      );
    });

    it('shows a red delta when the compared value is lower', () => {
      const exp = scalingWithStat(0.2, 'control');
      const other = scalingWithStat(0.4, 'control');
      expect(buildCraftingStatDiffSuffix('control', exp, other, {})).toBe(' <bad>(-20%)</bad>');
    });
  });

  describe('self-scaling stat (exp.stat === stat)', () => {
    it('formats as percentage using exp.value when stat scales off itself', () => {
      const exp = scalingWithStat(0.1, 'control');
      const result = buildCraftingStatLine('control', exp, {});
      // exp.stat === 'control' === stat
      // Math.floor(0.1 * 100) = 10, value > 0 so '+'
      expect(result).toBe('Qi Control: <num>+10%</num>');
    });

    it('formats negative self-scaling as percentage without + sign', () => {
      const exp: Scaling = { value: -0.05, stat: 'control' };
      const result = buildCraftingStatLine('control', exp, {});
      // Math.floor(-0.05 * 100) = -5
      expect(result).toBe('Qi Control: <num>-5%</num>');
    });

    it('keeps the sign tied to exp.value even when the scaled stat is negative', () => {
      // A negative self-scaling value multiplied by a negative effective stat
      // (e.g. Qi Control already dragged below zero by a debuff) flips the
      // evaluated value positive. The displayed magnitude is exp.value * 100, so
      // the sign must follow exp.value, never the evaluated value (no "+-1000%").
      const exp: Scaling = { value: -10, stat: 'control' };
      const result = buildCraftingStatLine('control', exp, { control: -1 });
      // -1000 renders as '-1K' under formatNumber's compact notation; see
      // formatNumber.test.ts for the threshold and tooltipUtils.test.ts
      // for asAmount's wrap.
      expect(result).toBe('Qi Control: <num>-1K%</num>');
    });

    it('preserves fractional precision for positive sub-1% values', () => {
      // Tiered cauldrons like Stilled-Qi use scalars below 1% per stack
      // (e.g. 0.005, 0.0075). Without precision preservation they would all
      // floor to +0%, hiding the distinction between tiers.
      const halfPercent = buildCraftingStatLine('control', scalingWithStat(0.005, 'control'), {});
      expect(halfPercent).toBe('Qi Control: <num>+0.5%</num>');

      const threeQuarterPercent = buildCraftingStatLine(
        'control',
        scalingWithStat(0.0075, 'control'),
        {},
      );
      expect(threeQuarterPercent).toBe('Qi Control: <num>+0.75%</num>');
    });

    it('preserves fractional precision for percentage values below 10%', () => {
      const result = buildCraftingStatLine('control', scalingWithStat(0.025, 'control'), {});
      expect(result).toBe('Qi Control: <num>+2.5%</num>');
    });
  });
});

describe('getCraftingStatLineTemplate', () => {
  it('returns the correct shape with template, statName, and statKey', () => {
    const result = getCraftingStatLineTemplate('control', plainScaling(50), { variables: {} });
    expect(result).not.toBeNull();
    expect(result).toMatchObject({
      statName: 'Qi Control',
      statKey: 'control',
    });
    expect(typeof result!.template).toBe('string');
  });

  it('replaces numeric values inside <num> tags with {0} placeholders in the template', () => {
    const result = getCraftingStatLineTemplate('control', plainScaling(50), { variables: {} });
    // The full line is "Qi Control: <num>+50</num>", numeric content becomes {0}
    expect(result!.template).toContain('{0}');
    expect(result!.template).not.toContain('+50');
  });

  it('uses statName from craftingStatToName for successChanceBonus', () => {
    const result = getCraftingStatLineTemplate('successChanceBonus', plainScaling(0.1), {
      variables: {},
    });
    expect(result!.statName).toBe('Action Success Chance');
    expect(result!.statKey).toBe('successChanceBonus');
  });

  it('includes the stat name in the template prefix', () => {
    const result = getCraftingStatLineTemplate('critchance', plainScaling(10), { variables: {} });
    expect(result!.template).toMatch(/^Crit Chance:/);
  });

  it('handles scaling stats by replacing each value with sequential placeholders', () => {
    // A stat with a max produces two <num> values
    const exp: Scaling = {
      value: 10,
      stat: undefined,
      max: { value: 50, stat: undefined },
    };
    const result = getCraftingStatLineTemplate('control', exp, { variables: {} });
    expect(result).not.toBeNull();
    // Should have at least one placeholder
    expect(result!.template).toContain('{0}');
  });
});

describe('getAllCraftingStatLineTemplates', () => {
  it('returns an empty array when no stats are provided', () => {
    const result = getAllCraftingStatLineTemplates({}, { variables: {} });
    expect(result).toEqual([]);
  });

  it('returns one result for a single provided stat', () => {
    const result = getAllCraftingStatLineTemplates(
      { control: plainScaling(50) },
      { variables: {} },
    );
    expect(result).toHaveLength(1);
    expect(result[0].statKey).toBe('control');
  });

  it('returns multiple results for multiple provided stats', () => {
    const result = getAllCraftingStatLineTemplates(
      { control: plainScaling(50), intensity: plainScaling(100) },
      { variables: {} },
    );
    expect(result).toHaveLength(2);
    const keys = result.map((r) => r.statKey);
    expect(keys).toContain('control');
    expect(keys).toContain('intensity');
  });

  it('skips stats that are not in the provided object', () => {
    const result = getAllCraftingStatLineTemplates(
      { control: plainScaling(50) },
      { variables: {} },
    );
    // Only control was provided, so only control result
    const keys = result.map((r) => r.statKey);
    expect(keys).not.toContain('intensity');
    expect(keys).not.toContain('maxpool');
  });

  it('returns results in craftingStatistics order', () => {
    // craftingStatistics order: 'maxpool', ..., 'control', 'intensity', ...
    const result = getAllCraftingStatLineTemplates(
      { intensity: plainScaling(100), control: plainScaling(50) },
      { variables: {} },
    );
    // control comes before intensity in craftingStatistics
    const keys = result.map((r) => r.statKey);
    expect(keys.indexOf('control')).toBeLessThan(keys.indexOf('intensity'));
  });

  it('each result has the correct shape', () => {
    const result = getAllCraftingStatLineTemplates(
      { critchance: plainScaling(10) },
      { variables: {} },
    );
    expect(result[0]).toMatchObject({
      template: expect.any(String),
      statName: 'Crit Chance',
      statKey: 'critchance',
    });
  });
});
