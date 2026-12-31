import { basePhysicalStats } from '../types/stat';
import { getPhysicalStatValue } from './physicalStatScaling';
import { describe, expect, test } from 'vitest';
import { getCharismaDiscount } from './getCharismaDiscount';
import { getReputationDiscount } from './getReputationDiscount';
import { maxDefenseReduction } from './getMaxDefenseReduction';
import { getPillRealmMultiplier } from './getPillRealmMultiplier';
import type { CombatEntity } from '../types/entity';
import type { CombatStatsMap } from '../types/stat';
import { combatStatistics, reputationPerTier } from '../types/stat';
import { realms } from '../types/realm';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (entityType: CombatEntity['entityType']): CombatEntity => ({
  entityType,
  image: '',
  realm: 'mundane',
  realmProgress: 'Early',
  stats: zeroStats(),
  stance: { name: '', techniques: [] },
  stanceRotationIndex: 0,
  stanceRotation: [],
  usedOverrides: [],
  usedPills: [],
  buffs: [],
  artefacts: [],
  messages: [],
  animations: [],
  renderScale: 1,
  effectTracking: {},
});

// ---------------------------------------------------------------------------
// getCharismaDiscount
// ---------------------------------------------------------------------------

describe('getCharismaDiscount', () => {
  test('returns 1 when realm is "any"', () => {
    expect(getCharismaDiscount(0, 'any')).toBe(1);
    expect(getCharismaDiscount(9999, 'any')).toBe(1);
  });

  test('mundane baseline charisma (80) yields no discount or markup', () => {
    // mundane: realmCharisma=max(0+0,100)=100, step=20, baseline=80
    // x=(80-80)/20=0, y=0.9^0=1
    expect(getCharismaDiscount(80, 'mundane')).toBeCloseTo(1.0, 8);
  });

  test('mundane above baseline yields discount (< 1)', () => {
    // charisma=100: x=(100-80)/20=1, y=0.9^1=0.9
    expect(getCharismaDiscount(100, 'mundane')).toBeCloseTo(0.9, 8);
  });

  test('mundane below baseline yields markup (> 1)', () => {
    // charisma=60: x=(60-80)/20=-1, y=0.9^-1≈1.111
    expect(getCharismaDiscount(60, 'mundane')).toBeCloseTo(1 / 0.9, 6);
  });

  test('very high charisma is floored at 0.1', () => {
    // Use huge charisma so y approaches 0
    expect(getCharismaDiscount(100000, 'mundane')).toBe(0.1);
  });

  test('bodyForging baseline charisma yields 1.0', () => {
    // bodyForging: realmIndex=1
    // getBreakthroughCharisma = Math.floor(100*1)=100
    // getClothingCharisma = Math.floor(1*100*1.2*1)=120
    // realmCharisma=220, step=44, baseline=176
    // x=(176-176)/44=0, y=1
    expect(getCharismaDiscount(176, 'bodyForging')).toBeCloseTo(1.0, 8);
  });

  test('bodyForging one step above baseline yields 0.9 discount', () => {
    // charisma = 176+44=220, x=1, y=0.9
    expect(getCharismaDiscount(220, 'bodyForging')).toBeCloseTo(0.9, 8);
  });

  test('result decreases as charisma increases from baseline', () => {
    const d1 = getCharismaDiscount(100, 'mundane');
    const d2 = getCharismaDiscount(120, 'mundane');
    const d3 = getCharismaDiscount(140, 'mundane');
    expect(d1).toBeGreaterThan(d2);
    expect(d2).toBeGreaterThan(d3);
  });
});

// ---------------------------------------------------------------------------
// getReputationDiscount
// ---------------------------------------------------------------------------

describe('getReputationDiscount', () => {
  // reputationPerTier = 5; discount = Math.floor(rep / 5) * 0.05

  test('zero reputation yields zero discount', () => {
    expect(getReputationDiscount(0)).toBe(0);
  });

  test('below one tier yields no discount', () => {
    expect(getReputationDiscount(4)).toBe(0);
  });

  test('exactly one tier yields 0.05 discount', () => {
    expect(getReputationDiscount(reputationPerTier)).toBeCloseTo(0.05, 10);
  });

  test('two tiers yields 0.10 discount', () => {
    expect(getReputationDiscount(reputationPerTier * 2)).toBeCloseTo(0.1, 10);
  });

  test('five tiers yields 0.25 discount', () => {
    expect(getReputationDiscount(reputationPerTier * 5)).toBeCloseTo(0.25, 10);
  });

  test('negative reputation yields negative discount (markup)', () => {
    // rep=-5: floor(-1)*0.05=-0.05
    expect(getReputationDiscount(-reputationPerTier)).toBeCloseTo(-0.05, 10);
  });
});

// ---------------------------------------------------------------------------
// maxbarrier
// ---------------------------------------------------------------------------

describe('physical stat scaling: maxbarrier', () => {
  // Dantian starts at 10000 and changes by 22.5% per point from the baseline of 10.

  test('zero dantian gives its signed barrier value', () => {
    expect(
      Math.floor(getPhysicalStatValue('maxbarrier', { ...basePhysicalStats, dantian: 0 }) * 1),
    ).toBe(-12500);
  });

  test('10 dantian, scaling 1 gives 10000', () => {
    expect(
      Math.floor(getPhysicalStatValue('maxbarrier', { ...basePhysicalStats, dantian: 10 }) * 1),
    ).toBe(10000);
  });

  test('scaling multiplies the result', () => {
    expect(
      Math.floor(getPhysicalStatValue('maxbarrier', { ...basePhysicalStats, dantian: 10 }) * 1.5),
    ).toBe(15000);
  });

  test('result is floored (no fractional barriers)', () => {
    // 12250 * 0.9999 = 12248.775 → floored to 12248
    expect(
      Math.floor(
        getPhysicalStatValue('maxbarrier', { ...basePhysicalStats, dantian: 11 }) * 0.9999,
      ),
    ).toBe(12248);
  });
});

// ---------------------------------------------------------------------------
// getMaxDefenseReduction
// ---------------------------------------------------------------------------

describe('maxDefenseReduction', () => {
  test('is 0.3 (70% DR cap for armour mitigation)', () => {
    // Lowered from 0.1 to 0.3 in commit 7091dc766 to cap armour DR at 70%.
    expect(maxDefenseReduction).toBe(0.3);
  });
});

// ---------------------------------------------------------------------------
// getPillRealmMultiplier
// ---------------------------------------------------------------------------

describe('getPillRealmMultiplier', () => {
  test('mundane (index 0) gives 1.0', () => {
    expect(getPillRealmMultiplier('mundane')).toBeCloseTo(1.0, 10);
  });

  test('bodyForging (index 1) gives 1.15', () => {
    expect(getPillRealmMultiplier('bodyForging')).toBeCloseTo(1.15, 10);
  });

  test('meridianOpening (index 2) gives 1.30', () => {
    expect(getPillRealmMultiplier('meridianOpening')).toBeCloseTo(1.3, 10);
  });

  test('soulAscension (index 9) gives 2.35', () => {
    expect(getPillRealmMultiplier('soulAscension')).toBeCloseTo(2.35, 10);
  });

  test('multiplier increases monotonically across all realms', () => {
    const values = realms.map((r) => getPillRealmMultiplier(r));
    for (let i = 1; i < values.length; i++) {
      expect(values[i]).toBeGreaterThan(values[i - 1]);
    }
  });
});
