import { describe, expect, it } from 'vitest';
import {
  battleLengthToTTK,
  difficultyToDamage,
  getExpectedBonusHp,
  getLifeformHpBonusHp,
} from './battleLengthToTTK';

// realmHpMult table (from battleLengthToTTK.ts):
//   mundane: 1, bodyForging: 1, meridianOpening: 1.2, qiCondensation: 1.5,
//   coreFormation: 2.5, pillarCreation: 4.6, lifeFlourishing: 8,
//   worldShaping: 11, innerGenesis: 15, soulAscension: 22 (→33 via 1.5× in getExpectedBonusHp)

describe('getExpectedBonusHp', () => {
  // Formula: cMult + (nMult - cMult) * delta
  //   where delta = realmProgress.indexOf(progress) * 0.3
  //         Early=0, Middle=0.3, Late=0.6
  //         nMult = next realm's mult, or cMult * 1.5 for soulAscension

  it('returns cMult unchanged at Early progress (delta=0)', () => {
    // mundane Early: 1 + (0.8 - 1) * 0 = 1
    expect(getExpectedBonusHp('mundane', 'Early')).toBeCloseTo(1.0);
  });

  it('interpolates downward from mundane to bodyForging at Middle', () => {
    // mundane Middle: 1 + (1 - 1) * 0.3 = 1
    expect(getExpectedBonusHp('mundane', 'Middle')).toBeCloseTo(1);
  });

  it('interpolates further at Late progress (delta=0.6)', () => {
    // mundane Late: 1 + (1 - 1) * 0.6 = 1
    expect(getExpectedBonusHp('mundane', 'Late')).toBeCloseTo(1);
  });

  it('interpolates upward from bodyForging to meridianOpening', () => {
    // bodyForging Early: 1
    expect(getExpectedBonusHp('bodyForging', 'Early')).toBeCloseTo(1);
    // bodyForging Middle: 1 + (1.2 - 1) * 0.3 = 1 + 0.06 = 1.06
    expect(getExpectedBonusHp('bodyForging', 'Middle')).toBeCloseTo(1.06);
    // bodyForging Late: 1 + (1.2 - 1) * 0.6 = 1 + 0.12 = 1.12
    expect(getExpectedBonusHp('bodyForging', 'Late')).toBeCloseTo(1.12);
  });

  it('applies forged-stat scaling at soulAscension', () => {
    // Soul Ascension is above Meridian Opening, so its interpolated values
    // also receive the 1.6 forged-stat multiplier.
    expect(getExpectedBonusHp('soulAscension', 'Early')).toBeCloseTo(35.2);
    expect(getExpectedBonusHp('soulAscension', 'Middle')).toBeCloseTo(40.48);
    expect(getExpectedBonusHp('soulAscension', 'Late')).toBeCloseTo(45.76);
  });

  it('interpolates across a large jump (coreFormation → pillarCreation)', () => {
    // Late: (2.5 + (4.6 - 2.5) * 0.6) * 1.6 = 6.016
    expect(getExpectedBonusHp('coreFormation', 'Late')).toBeCloseTo(6.016);
  });
});

describe('getLifeformHpBonusHp', () => {
  // Returns 1 below lifeFlourishing, 1+progressMult*1.5 at lifeFlourishing, 2.3 above
  // progressMult: Early=0, Middle=0.3, Late=0.6

  it('returns 1 for realms below lifeFlourishing', () => {
    expect(getLifeformHpBonusHp('mundane', 'Early')).toBe(1);
    expect(getLifeformHpBonusHp('qiCondensation', 'Late')).toBe(1);
    expect(getLifeformHpBonusHp('pillarCreation', 'Middle')).toBe(1);
  });

  it('returns 1 at lifeFlourishing Early (progressMult=0)', () => {
    expect(getLifeformHpBonusHp('lifeFlourishing', 'Early')).toBeCloseTo(1);
  });

  it('returns 2.3 for realms above lifeFlourishing', () => {
    expect(getLifeformHpBonusHp('worldShaping', 'Early')).toBe(2.3);
    expect(getLifeformHpBonusHp('innerGenesis', 'Middle')).toBe(2.3);
    expect(getLifeformHpBonusHp('soulAscension', 'Late')).toBe(2.3);
  });
});

describe('battleLengthToTTK', () => {
  it('returns correct TTK for each battle length', () => {
    expect(battleLengthToTTK('halfround')).toBe(0.5);
    expect(battleLengthToTTK('1round')).toBe(1);
    expect(battleLengthToTTK('veryshort')).toBe(2);
    expect(battleLengthToTTK('short')).toBe(3);
    expect(battleLengthToTTK('medium')).toBe(4);
    expect(battleLengthToTTK('long')).toBe(6);
    expect(battleLengthToTTK('verylong')).toBe(8);
    expect(battleLengthToTTK('verylong+')).toBe(10);
    expect(battleLengthToTTK('verylong++')).toBe(13);
    expect(battleLengthToTTK('verylong+++')).toBe(16);
    expect(battleLengthToTTK('verylong++++')).toBe(20);
  });

  it('returns progressively higher values for longer battles', () => {
    expect(battleLengthToTTK('short')).toBeLessThan(battleLengthToTTK('medium'));
    expect(battleLengthToTTK('medium')).toBeLessThan(battleLengthToTTK('long'));
    expect(battleLengthToTTK('verylong')).toBeLessThan(battleLengthToTTK('verylong+'));
  });
});

describe('difficultyToDamage', () => {
  it('returns correct damage multiplier for each difficulty', () => {
    expect(difficultyToDamage('veryeasy')).toBe(0.2);
    expect(difficultyToDamage('easy')).toBe(0.35);
    expect(difficultyToDamage('mediumEasy')).toBe(0.45);
    expect(difficultyToDamage('medium')).toBe(0.55);
    expect(difficultyToDamage('medium+')).toBe(0.75);
    expect(difficultyToDamage('mediumhard')).toBe(0.9);
    expect(difficultyToDamage('hard')).toBe(1.2);
    expect(difficultyToDamage('hard+')).toBe(1.35);
    expect(difficultyToDamage('veryhard')).toBe(1.5);
    expect(difficultyToDamage('veryhard+')).toBe(1.85);
    expect(difficultyToDamage('veryhard++')).toBe(2.1);
    expect(difficultyToDamage('veryhard+++')).toBe(2.4);
    expect(difficultyToDamage('veryhard++++')).toBe(2.8);
  });

  it('returns progressively higher damage for harder difficulties', () => {
    expect(difficultyToDamage('easy')).toBeLessThan(difficultyToDamage('medium'));
    expect(difficultyToDamage('medium')).toBeLessThan(difficultyToDamage('hard'));
    expect(difficultyToDamage('hard')).toBeLessThan(difficultyToDamage('veryhard'));
    expect(difficultyToDamage('veryhard')).toBeLessThan(difficultyToDamage('veryhard++++'));
  });
});
