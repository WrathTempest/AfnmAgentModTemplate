/**
 * Tests for small pure utility functions that have no complex dependencies.
 *
 * Covers:
 *   - capitalise (src/util/capitalise.ts)
 *   - getReputationTierName (src/util/getReputationTierName.ts)
 *   - bonusPoolPerReam constant + getCraftingEquipmentStats (src/util/bonusPoolPerRealm.ts)
 */

import { describe, expect, test } from 'vitest';
import { capitalise } from './capitalise';
import { getReputationTierName } from './getReputationTierName';
import { bonusPoolPerReam, getCraftingEquipmentStats } from './bonusPoolPerRealm';

// ---------------------------------------------------------------------------
// capitalise
// ---------------------------------------------------------------------------

describe('capitalise', () => {
  test('uppercases the first character of a lowercase string', () => {
    expect(capitalise('hello')).toBe('Hello');
  });

  test('leaves subsequent characters unchanged', () => {
    expect(capitalise('hELLO')).toBe('HELLO');
  });

  test('handles an already-capitalised string', () => {
    expect(capitalise('World')).toBe('World');
  });

  test('handles a single character', () => {
    expect(capitalise('a')).toBe('A');
  });

  test('handles a string that starts with a space', () => {
    expect(capitalise(' hello')).toBe(' hello');
  });

  test('handles a string starting with a number', () => {
    expect(capitalise('1foo')).toBe('1foo');
  });

  test('handles multi-word strings - only first character is changed', () => {
    expect(capitalise('foo bar baz')).toBe('Foo bar baz');
  });
});

// ---------------------------------------------------------------------------
// getReputationTierName
// ---------------------------------------------------------------------------
// reputationPerTier = 5
// neutral  < 5
// friendly 5–9
// respected 10–14
// honoured  15–19
// revered   20–24
// exalted   >= 25

describe('getReputationTierName', () => {
  test('0 reputation → neutral', () => {
    expect(getReputationTierName(0)).toBe('neutral');
  });

  test('4 reputation → neutral (just below friendly threshold)', () => {
    expect(getReputationTierName(4)).toBe('neutral');
  });

  test('negative reputation → neutral', () => {
    expect(getReputationTierName(-10)).toBe('neutral');
  });

  test('5 reputation → friendly (at threshold)', () => {
    expect(getReputationTierName(5)).toBe('friendly');
  });

  test('9 reputation → friendly (just below respected threshold)', () => {
    expect(getReputationTierName(9)).toBe('friendly');
  });

  test('10 reputation → respected (at threshold)', () => {
    expect(getReputationTierName(10)).toBe('respected');
  });

  test('14 reputation → respected (just below honoured threshold)', () => {
    expect(getReputationTierName(14)).toBe('respected');
  });

  test('15 reputation → honoured (at threshold)', () => {
    expect(getReputationTierName(15)).toBe('honoured');
  });

  test('19 reputation → honoured (just below revered threshold)', () => {
    expect(getReputationTierName(19)).toBe('honoured');
  });

  test('20 reputation → revered (at threshold)', () => {
    expect(getReputationTierName(20)).toBe('revered');
  });

  test('24 reputation → revered (just below exalted threshold)', () => {
    expect(getReputationTierName(24)).toBe('revered');
  });

  test('25 reputation → exalted (at threshold)', () => {
    expect(getReputationTierName(25)).toBe('exalted');
  });

  test('100 reputation → exalted (well above threshold)', () => {
    expect(getReputationTierName(100)).toBe('exalted');
  });
});

// ---------------------------------------------------------------------------
// bonusPoolPerReam constant
// ---------------------------------------------------------------------------

describe('bonusPoolPerReam', () => {
  test('mundane has no bonus pool', () => {
    expect(bonusPoolPerReam.mundane.cauldron).toBe(0);
    expect(bonusPoolPerReam.mundane.flame).toBe(0);
  });

  test('bodyForging cauldron bonus is 20 and flame is 5', () => {
    expect(bonusPoolPerReam.bodyForging.cauldron).toBe(20);
    expect(bonusPoolPerReam.bodyForging.flame).toBe(5);
  });

  test('cauldron bonus increases by 20 per realm', () => {
    expect(bonusPoolPerReam.meridianOpening.cauldron).toBe(40);
    expect(bonusPoolPerReam.qiCondensation.cauldron).toBe(60);
    expect(bonusPoolPerReam.coreFormation.cauldron).toBe(80);
    expect(bonusPoolPerReam.pillarCreation.cauldron).toBe(100);
  });

  test('flame bonus increases by 10 per realm', () => {
    expect(bonusPoolPerReam.meridianOpening.flame).toBe(20);
    expect(bonusPoolPerReam.qiCondensation.flame).toBe(30);
    expect(bonusPoolPerReam.coreFormation.flame).toBe(40);
  });

  test('soulAscension has maximum bonus', () => {
    expect(bonusPoolPerReam.soulAscension.cauldron).toBe(180);
    expect(bonusPoolPerReam.soulAscension.flame).toBe(90);
  });
});

// ---------------------------------------------------------------------------
// getCraftingEquipmentStats
// ---------------------------------------------------------------------------
// Formula overview:
//   bonusPool = bonusPoolPerReam[realm][type]
//   rawStat   = getScaledStat(realm, realmProgress, 1) * 10
//   poolSteps = bonusPool / 29
//   poolProgress = poolSteps / 7
//   maxpool       = ceil(bonusPool * factors.pool)
//   control       = ceil(poolProgress * rawStat * factors.control)
//   intensity     = ceil(poolProgress * rawStat * factors.intensity)

describe('getCraftingEquipmentStats', () => {
  const identityFactors = { pool: 1, control: 1, intensity: 1 };

  test('mundane returns zero stats (no bonus pool)', () => {
    const result = getCraftingEquipmentStats('mundane', 'Early', identityFactors, 'cauldron');
    expect(result.maxpool).toBe(0);
    expect(result.control).toBe(0);
    expect(result.intensity).toBe(0);
  });

  test('bodyForging Early cauldron with identity factors', () => {
    // bonusPool = 20; rawStat = 10*1*10 = 100
    // poolProgress = (20/29)/7 ≈ 0.09852
    // maxpool = ceil(20) = 20
    // control = intensity = ceil(0.09852 * 100) = ceil(9.85..) = 10
    const result = getCraftingEquipmentStats('bodyForging', 'Early', identityFactors, 'cauldron');
    expect(result.maxpool).toBe(20);
    expect(result.control).toBe(10);
    expect(result.intensity).toBe(10);
  });

  test('bodyForging Early flame with identity factors', () => {
    // bonusPool = 5; poolProgress = (5/29)/7 ≈ 0.02463
    // maxpool = 5; control = intensity = ceil(0.02463 * 100) = ceil(2.46) = 3
    const result = getCraftingEquipmentStats('bodyForging', 'Early', identityFactors, 'flame');
    expect(result.maxpool).toBe(5);
    expect(result.control).toBe(3);
    expect(result.intensity).toBe(3);
  });

  test('factors scale maxpool, control, and intensity proportionally', () => {
    const doublePool = { pool: 2, control: 1, intensity: 1 };
    const base = getCraftingEquipmentStats('bodyForging', 'Early', identityFactors, 'cauldron');
    const scaled = getCraftingEquipmentStats('bodyForging', 'Early', doublePool, 'cauldron');
    expect(scaled.maxpool).toBe((base.maxpool ?? 0) * 2);
    expect(scaled.control).toBe(base.control);
  });

  test('control and intensity factor scaling', () => {
    const highControl = { pool: 1, control: 2, intensity: 0.5 };
    const result = getCraftingEquipmentStats('bodyForging', 'Early', highControl, 'cauldron');
    // base control=10 → scaled 2x = 20
    // base intensity=10 → scaled 0.5x = ceil(4.92) = 5
    expect(result.control).toBe(20);
    expect(result.intensity).toBe(5);
  });

  test('higher realm produces higher stats', () => {
    const meridian = getCraftingEquipmentStats(
      'meridianOpening',
      'Early',
      identityFactors,
      'cauldron',
    );
    const bodyForging = getCraftingEquipmentStats(
      'bodyForging',
      'Early',
      identityFactors,
      'cauldron',
    );
    expect(meridian.maxpool ?? 0).toBeGreaterThan(bodyForging.maxpool ?? 0);
    expect(meridian.control ?? 0).toBeGreaterThan(bodyForging.control ?? 0);
  });

  test('Middle progress gives higher stats than Early in the same realm', () => {
    const early = getCraftingEquipmentStats(
      'meridianOpening',
      'Early',
      identityFactors,
      'cauldron',
    );
    const middle = getCraftingEquipmentStats(
      'meridianOpening',
      'Middle',
      identityFactors,
      'cauldron',
    );
    // maxpool is based on bonusPool alone (realm-fixed), so it is the same
    expect(middle.maxpool).toBe(early.maxpool);
    // But control/intensity scale with getScaledStat which includes progressMult
    expect(middle.control ?? 0).toBeGreaterThan(early.control ?? 0);
  });
});
