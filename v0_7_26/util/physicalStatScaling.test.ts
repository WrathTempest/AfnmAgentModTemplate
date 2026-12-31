import { physicalStatDefinitions } from '../data/physicalStats';
import { getPhysicalStatScalingRows } from './getStatIncrements';
import { describe, expect, it } from 'vitest';
import { basePhysicalStats } from '../types/stat';
import type { PhysicalStatScaling } from '../types/stat';
import { calculatePhysicalStat, getPhysicalStatValue } from './physicalStatScaling';

// Arithmetic fixtures deliberately do not read the live balance table.
describe('physical stat calculation', () => {
  it('preserves integer results near floating-point cancellation without rounding away fractions', () => {
    const definition: PhysicalStatScaling = {
      base: 10000,
      label: 'Test',
      scalingMode: 'percentOfBase',
      steps: { flesh: { percentPerPoint: 10 } },
    };
    expect(
      Math.floor(calculatePhysicalStat(definition, { ...basePhysicalStats, flesh: 0.04 })),
    ).toBe(40);
    expect(calculatePhysicalStat(definition, { ...basePhysicalStats, flesh: 0.00004 })).toBeCloseTo(
      0.04,
      8,
    );
  });

  it('uses the forged override only when its contributor is forged', () => {
    const definition: PhysicalStatScaling = {
      base: 100,
      label: 'Test',
      scalingMode: 'percentOfBase',
      steps: { muscles: { percentPerPoint: 10, forgedPercentPerPoint: 20 } },
    };
    const stats = { ...basePhysicalStats, muscles: 19 };
    expect(calculatePhysicalStat(definition, stats)).toBe(190);
    expect(calculatePhysicalStat(definition, stats, { eyes: true })).toBe(190);
    expect(calculatePhysicalStat(definition, stats, { muscles: true })).toBe(280);
    expect(calculatePhysicalStat(definition, basePhysicalStats, { muscles: true })).toBe(100);
  });

  it('combines contributors independently and respects a zero forged override', () => {
    const definition: PhysicalStatScaling = {
      base: 100,
      label: 'Test',
      scalingMode: 'percentOfBase',
      steps: {
        dantian: { percentPerPoint: 10, forgedPercentPerPoint: 20 },
        flesh: { percentPerPoint: 5, forgedPercentPerPoint: 0 },
      },
    };
    const stats = { ...basePhysicalStats, dantian: 19, flesh: 8 };
    expect(calculatePhysicalStat(definition, stats, { dantian: true })).toBe(270);
    expect(calculatePhysicalStat(definition, stats, { dantian: true, flesh: true })).toBe(280);
  });

  it('adds percentage-point contributions without multiplying the baseline', () => {
    expect(
      calculatePhysicalStat(
        {
          base: 150,
          label: 'Test',
          scalingMode: 'percentagePoints',
          steps: { eyes: { percentPerPoint: 20, forgedPercentPerPoint: 30 } },
        },
        { ...basePhysicalStats, eyes: 19 },
        { eyes: true },
      ),
    ).toBe(420);
  });
});

describe('per-stat data definitions', () => {
  it('shows the normal and forged max barrier gains per Dantian point', () => {
    const stats = { ...basePhysicalStats, dantian: 11 };
    const forged = { dantian: true };
    expect(getPhysicalStatValue('maxbarrier', stats)).toBe(12250);
    expect(getPhysicalStatValue('maxbarrier', stats, forged)).toBe(13000);
    const row = getPhysicalStatScalingRows('dantian', { baseStats: stats }, true).find(
      (row) => row.effect === 'maxbarrier',
    );
    expect(row?.text).toContain('+22.5%');
    expect(row?.text).toContain('+30%');
  });

  it('preserves combined Qi Pool contributions with normal, mixed and forged stats', () => {
    const stats = { ...basePhysicalStats, dantian: 20, flesh: 20 };
    expect(getPhysicalStatValue('maxpool', stats)).toBe(630);
    expect(getPhysicalStatValue('maxpool', stats, { dantian: true })).toBe(697.5);
    expect(getPhysicalStatValue('maxpool', stats, { flesh: true })).toBe(652.5);
    expect(getPhysicalStatValue('maxpool', stats, { dantian: true, flesh: true })).toBe(720);
    expect(getPhysicalStatValue('maxpool', basePhysicalStats, { dantian: true, flesh: true })).toBe(
      270,
    );
  });

  it('preserves forged scaling for all six stats', () => {
    const stats = { eyes: 20, meridians: 20, dantian: 20, muscles: 20, digestion: 20, flesh: 20 };
    const forged = {
      eyes: true,
      meridians: true,
      dantian: true,
      muscles: true,
      digestion: true,
      flesh: true,
    };
    expect(getPhysicalStatValue('power', stats, forged)).toBe(2150);
    expect(getPhysicalStatValue('maxhp', stats, forged)).toBe(22500);
    expect(getPhysicalStatValue('maxbarrier', stats, forged)).toBe(40000);
    expect(getPhysicalStatValue('artefactpower', stats, forged)).toBe(2250);
    expect(getPhysicalStatValue('control', stats, forged)).toBe(22.5);
    expect(getPhysicalStatValue('startBarrier', stats, forged)).toBe(70);
    expect(getPhysicalStatValue('critchance', stats, forged)).toBe(25);
    expect(getPhysicalStatValue('combatCritMultiplier', stats, forged)).toBe(250);
    expect(getPhysicalStatValue('craftingCritMultiplier', stats, forged)).toBe(250);
    expect(getPhysicalStatValue('resistance', stats, forged)).toBe(65);
    expect(getPhysicalStatValue('itemEffectiveness', stats, forged)).toBe(65);
    expect(getPhysicalStatValue('qiAbsorption', stats, forged)).toBe(250);
    expect(getPhysicalStatValue('masteryPoints', stats, forged)).toBe(250);
  });

  it('reads replacement mod definitions live in calculations and tooltip rows', () => {
    const original = physicalStatDefinitions.meridians;
    physicalStatDefinitions.meridians = {
      ...original,
      scaling: {
        ...original.scaling,
        control: {
          base: 20,
          label: 'Qi Control',
          scalingMode: 'percentOfBase',
          percentPerPoint: 20,
        },
      },
      forging: {
        ...original.forging,
        scaling: { ...original.forging.scaling, control: { percentPerPoint: 50 } },
      },
    };
    try {
      const stats = { ...basePhysicalStats, meridians: 11 };
      expect(getPhysicalStatValue('control', stats)).toBe(24);
      expect(getPhysicalStatValue('control', stats, { meridians: true })).toBe(30);
      expect(
        getPhysicalStatScalingRows('meridians', {
          baseStats: stats,
          forgedStats: { meridians: true },
        }).find((row) => row.effect === 'control')?.text,
      ).toContain('50%');
    } finally {
      physicalStatDefinitions.meridians = original;
    }
  });
});
