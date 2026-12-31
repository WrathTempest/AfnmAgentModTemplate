import { describe, expect, test } from 'vitest';
import { applyBuffStatDiff, statDiffSuffix } from './tooltipUtils';
import type { CombatStatistic } from '../../types/stat';
import type { StatDisplayValue } from './tooltipUtils';

const barrierMitigation: CombatStatistic = 'barrierMitigation';
const display = (value: number): StatDisplayValue => ({ value, percent: true, maxValue: value });

describe('infliction stat comparison colours', () => {
  test('colours a more negative target-applied infliction stat as beneficial', () => {
    const result = statDiffSuffix(-4, -2, true, true);

    expect(result).toBe(' <good>(-2%)</good>');
  });

  test('applies target-applied polarity to custom stat tooltips', () => {
    const current = new Map<CombatStatistic, StatDisplayValue>([
      [barrierMitigation, display(-4)],
    ]);
    const other = new Map<CombatStatistic, StatDisplayValue>([
      [barrierMitigation, display(-2)],
    ]);

    const result = applyBuffStatDiff('<num>-4%</num>', current, other, true);

    expect(result).toBe('<num>-4%</num> <good>(-2%)</good>');
  });

  test('keeps a positive delta beneficial for ordinary buffs', () => {
    const current = new Map<CombatStatistic, StatDisplayValue>([
      [barrierMitigation, display(4)],
    ]);
    const other = new Map<CombatStatistic, StatDisplayValue>([
      [barrierMitigation, display(2)],
    ]);

    const result = applyBuffStatDiff('<num>+4%</num>', current, other);

    expect(result).toBe('<num>+4%</num> <good>(+2%)</good>');
  });

  test('colours a less negative target-applied infliction stat as harmful', () => {
    const current = new Map<CombatStatistic, StatDisplayValue>([
      [barrierMitigation, display(-2)],
    ]);
    const other = new Map<CombatStatistic, StatDisplayValue>([
      [barrierMitigation, display(-4)],
    ]);

    const result = applyBuffStatDiff('<num>-2%</num>', current, other, true);

    expect(result).toBe('<num>-2%</num> <bad>(+2%)</bad>');
  });
});
