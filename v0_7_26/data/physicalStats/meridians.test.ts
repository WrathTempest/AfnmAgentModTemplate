import { describe, expect, it } from 'vitest';
import { evaluateScaling } from '../../util/evaluateScaling';
import { getThresholdCombatBuff } from '../../util/getThresholdBuffs';
import { t } from '../../util/translation';

describe('Genesis Meridians', () => {
  it.each([
    [0, 0],
    [50, 63],
    [100, 132],
    [500, 900],
    [550, 1023],
    [900, 2052],
    [1200, 2052],
  ])('scales both power bonuses at %i%% of Max Barrier', (barrier, expected) => {
    const { buff } = getThresholdCombatBuff('meridians', 'major', 0, 'Genesis Meridians');
    const variables = { power: 1000, artefactpower: 1000, barrier, maxbarrier: 100 };
    for (const stat of ['power', 'artefactpower'] as const) {
      const scaling = buff.stats?.[stat];
      if (!scaling) throw new Error(`Missing ${stat} scaling`);
      expect(evaluateScaling(scaling, variables, 1)).toBe(expected);
      expect(evaluateScaling(scaling, { ...variables, maxbarrier: 0 }, 1)).toBe(0);
    }
  });

  it('scales only the base bonus with the major tier and leaves base Meridians unchanged', () => {
    const { buff } = getThresholdCombatBuff('meridians', 'major', 1, 'Genesis Meridians');
    const base = getThresholdCombatBuff('meridians', 'major', 1).buff;
    const variables = { power: 1000, barrier: 900, maxbarrier: 100 };
    if (!buff.stats?.power || !base.stats?.power || !buff.statsTooltip) {
      throw new Error('Missing Meridians power bonus or tooltip');
    }
    expect(evaluateScaling(buff.stats.power, variables, 1)).toBe(4104);
    expect(evaluateScaling(base.stats.power, variables, 1)).toBe(1440);
    const tooltip = t(buff.statsTooltip, undefined, undefined, true);
    expect(tooltip).toContain('<num>24%</num>');
    expect(tooltip).toContain('up to <num>900%</num>');
    expect(tooltip).toContain('<br>Increased by <num>10%</num>');
  });
});
