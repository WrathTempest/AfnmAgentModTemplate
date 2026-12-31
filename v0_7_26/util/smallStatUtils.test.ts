import { basePhysicalStats } from '../types/stat';
import { getPhysicalStatValue } from './physicalStatScaling';
/**
 * Tests for small pure utility functions in src/util/.
 *
 * Covers: critchance, combatCritMultiplier, craftingCritMultiplier,
 * getAffinityMultiplier, getBattlesenseBonus, itemEffectiveness,
 * resistance, maxbarrier, getBreakthroughCharisma,
 * getMineDepth, getPillRealmMultiplier, getMaxToxicity, getToxicity,
 * getNextRotationPosition, getCraftSkillBonus, getMineFlareCost, maxRealm.
 */

import { describe, expect, test } from 'vitest';
import { getAffinityMultiplier } from './getAffinityMultiplier';
import { getBattlesenseBonus } from './getBattlesenseBonus';
import { getBreakthroughCharisma } from './getBreakthroughCharisma';
import { getMineDepth } from './getMineDepth';
import { getPillRealmMultiplier } from './getPillRealmMultiplier';
import { getMaxToxicity } from './getMaxToxicity';
import { getToxicity } from './getToxicity';
import { getPillRealmPenalty } from './getPillRealmPenalty';
import { getNextRotationPosition } from './getNextRotationPosition';
import { getCraftSkillBonus } from './getCraftSkillBonus';
import { getMineFlareCost } from './getMineFlareCost';
import { maxRealm } from './maxRealm';
import type { StoredStance } from '../types/entity';

// ---------------------------------------------------------------------------
// Crit stat conversions
// ---------------------------------------------------------------------------

describe('physical stat scaling: critchance', () => {
  test('baseline at eyes=10 is 0', () => {
    expect(getPhysicalStatValue('critchance', { ...basePhysicalStats, eyes: 10 })).toBe(0);
  });

  test('each eye above 10 adds 2', () => {
    expect(getPhysicalStatValue('critchance', { ...basePhysicalStats, eyes: 11 })).toBe(2);
    expect(getPhysicalStatValue('critchance', { ...basePhysicalStats, eyes: 15 })).toBe(10);
    expect(getPhysicalStatValue('critchance', { ...basePhysicalStats, eyes: 20 })).toBe(20);
  });

  test('each eye below 10 subtracts 2', () => {
    expect(getPhysicalStatValue('critchance', { ...basePhysicalStats, eyes: 9 })).toBe(-2);
    expect(getPhysicalStatValue('critchance', { ...basePhysicalStats, eyes: 0 })).toBe(-20);
  });
});

describe('physical stat scaling: combatCritMultiplier', () => {
  test('baseline at eyes=10 is 125', () => {
    expect(getPhysicalStatValue('combatCritMultiplier', { ...basePhysicalStats, eyes: 10 })).toBe(
      125,
    );
  });

  test('each eye above 10 adds 10', () => {
    expect(getPhysicalStatValue('combatCritMultiplier', { ...basePhysicalStats, eyes: 11 })).toBe(
      135,
    );
    expect(getPhysicalStatValue('combatCritMultiplier', { ...basePhysicalStats, eyes: 15 })).toBe(
      175,
    );
  });

  test('each eye below 10 subtracts 10', () => {
    expect(getPhysicalStatValue('combatCritMultiplier', { ...basePhysicalStats, eyes: 9 })).toBe(
      115,
    );
    expect(getPhysicalStatValue('combatCritMultiplier', { ...basePhysicalStats, eyes: 0 })).toBe(
      25,
    );
  });
});

describe('physical stat scaling: craftingCritMultiplier', () => {
  test('baseline at eyes=10 is 125', () => {
    expect(getPhysicalStatValue('craftingCritMultiplier', { ...basePhysicalStats, eyes: 10 })).toBe(
      125,
    );
  });

  test('each eye above 10 adds 10', () => {
    expect(getPhysicalStatValue('craftingCritMultiplier', { ...basePhysicalStats, eyes: 15 })).toBe(
      175,
    );
    expect(getPhysicalStatValue('craftingCritMultiplier', { ...basePhysicalStats, eyes: 20 })).toBe(
      225,
    );
  });

  test('each eye below 10 subtracts 10', () => {
    expect(getPhysicalStatValue('craftingCritMultiplier', { ...basePhysicalStats, eyes: 5 })).toBe(
      75,
    );
  });
});

// ---------------------------------------------------------------------------
// Stat conversion formulas
// ---------------------------------------------------------------------------

describe('getAffinityMultiplier', () => {
  test('returns floor of multiplier * 0.2', () => {
    expect(getAffinityMultiplier(0)).toBe(0);
    expect(getAffinityMultiplier(10)).toBe(2);
    expect(getAffinityMultiplier(25)).toBe(5);
  });

  test('floors fractional results', () => {
    expect(getAffinityMultiplier(13)).toBe(2); // 2.6 → 2
    expect(getAffinityMultiplier(7)).toBe(1); // 1.4 → 1
  });
});

describe('getBattlesenseBonus', () => {
  test('zero battlesense gives zero bonus', () => {
    expect(getBattlesenseBonus(0)).toBe(0);
  });

  test('returns ceiling of battlesense / 5', () => {
    expect(getBattlesenseBonus(5)).toBe(1);
    expect(getBattlesenseBonus(10)).toBe(2);
    expect(getBattlesenseBonus(25)).toBe(5);
  });

  test('ceils fractional results', () => {
    expect(getBattlesenseBonus(1)).toBe(1); // 0.2 → ceil → 1
    expect(getBattlesenseBonus(11)).toBe(3); // 2.2 → ceil → 3
    expect(getBattlesenseBonus(6)).toBe(2); // 1.2 → ceil → 2
  });
});

describe('physical stat scaling: itemEffectiveness', () => {
  test('baseline at digestion=10 is 0', () => {
    expect(getPhysicalStatValue('itemEffectiveness', { ...basePhysicalStats, digestion: 10 })).toBe(
      0,
    );
  });

  test('each point above 10 adds 5', () => {
    expect(getPhysicalStatValue('itemEffectiveness', { ...basePhysicalStats, digestion: 15 })).toBe(
      25,
    );
    expect(getPhysicalStatValue('itemEffectiveness', { ...basePhysicalStats, digestion: 20 })).toBe(
      50,
    );
  });

  test('each point below 10 subtracts 5', () => {
    expect(getPhysicalStatValue('itemEffectiveness', { ...basePhysicalStats, digestion: 5 })).toBe(
      -25,
    );
    expect(getPhysicalStatValue('itemEffectiveness', { ...basePhysicalStats, digestion: 0 })).toBe(
      -50,
    );
  });
});

describe('physical stat scaling: resistance', () => {
  test('baseline at digestion=10 is 0', () => {
    expect(getPhysicalStatValue('resistance', { ...basePhysicalStats, digestion: 10 })).toBe(0);
  });

  test('each point above 10 adds 5', () => {
    expect(getPhysicalStatValue('resistance', { ...basePhysicalStats, digestion: 20 })).toBe(50);
    expect(getPhysicalStatValue('resistance', { ...basePhysicalStats, digestion: 12 })).toBe(10);
  });

  test('each point below 10 subtracts 5', () => {
    expect(getPhysicalStatValue('resistance', { ...basePhysicalStats, digestion: 5 })).toBe(-25);
  });
});

// ---------------------------------------------------------------------------
// Barrier calculation
// ---------------------------------------------------------------------------

describe('physical stat scaling: maxbarrier', () => {
  test('scales the barrier baseline by dantian and caller scaling', () => {
    // Dantian starts at 10000 and changes by 22.5% per point from the baseline of 10.
    expect(
      Math.floor(getPhysicalStatValue('maxbarrier', { ...basePhysicalStats, dantian: 10 }) * 1),
    ).toBe(10000);
    expect(
      Math.floor(getPhysicalStatValue('maxbarrier', { ...basePhysicalStats, dantian: 10 }) * 0.5),
    ).toBe(5000);
    expect(
      Math.floor(getPhysicalStatValue('maxbarrier', { ...basePhysicalStats, dantian: 7 }) * 1.2),
    ).toBe(3900);
  });

  test('floors fractional results', () => {
    expect(
      Math.floor(getPhysicalStatValue('maxbarrier', { ...basePhysicalStats, dantian: 3 }) * 1.333),
    ).toBe(-7665); // floor(-7664.75)
  });

  test('zero dantian applies the signed baseline delta', () => {
    expect(
      Math.floor(getPhysicalStatValue('maxbarrier', { ...basePhysicalStats, dantian: 0 }) * 1),
    ).toBe(-12500);
  });
});

// ---------------------------------------------------------------------------
// Breakthrough charisma
// ---------------------------------------------------------------------------

describe('getBreakthroughCharisma', () => {
  test('returns floor(100 * mult)', () => {
    expect(getBreakthroughCharisma('mundane', 1)).toBe(100);
    expect(getBreakthroughCharisma('bodyForging', 1.5)).toBe(150);
    expect(getBreakthroughCharisma('qiCondensation', 2)).toBe(200);
  });

  test('realm parameter does not affect result', () => {
    expect(getBreakthroughCharisma('mundane', 1)).toBe(getBreakthroughCharisma('soulAscension', 1));
  });

  test('floors fractional multipliers', () => {
    expect(getBreakthroughCharisma('mundane', 0.75)).toBe(75);
    expect(getBreakthroughCharisma('mundane', 1.333)).toBe(133);
  });
});

// ---------------------------------------------------------------------------
// Mine depth
// ---------------------------------------------------------------------------

describe('getMineDepth', () => {
  test('mundane Early is 0', () => {
    expect(getMineDepth('mundane', 'Early')).toBe(0);
  });

  test('within same realm, progress adds 0/1/2', () => {
    expect(getMineDepth('mundane', 'Middle')).toBe(1);
    expect(getMineDepth('mundane', 'Late')).toBe(2);
  });

  test('bodyForging Early is 3 (one realm ahead)', () => {
    expect(getMineDepth('bodyForging', 'Early')).toBe(3);
  });

  test('later realms produce higher depth', () => {
    expect(getMineDepth('qiCondensation', 'Early')).toBe(9); // 3 * 3
    expect(getMineDepth('coreFormation', 'Late')).toBe(14); // 4*3+2
    expect(getMineDepth('pillarCreation', 'Middle')).toBe(16); // 5*3+1
  });
});

// ---------------------------------------------------------------------------
// Pill realm multiplier
// ---------------------------------------------------------------------------

describe('getPillRealmMultiplier', () => {
  test('mundane (index 0) returns 1.0', () => {
    expect(getPillRealmMultiplier('mundane')).toBeCloseTo(1.0);
  });

  test('each realm adds 0.15', () => {
    expect(getPillRealmMultiplier('bodyForging')).toBeCloseTo(1.15); // index 1
    expect(getPillRealmMultiplier('meridianOpening')).toBeCloseTo(1.3); // index 2
    expect(getPillRealmMultiplier('qiCondensation')).toBeCloseTo(1.45); // index 3
    expect(getPillRealmMultiplier('coreFormation')).toBeCloseTo(1.6); // index 4
    expect(getPillRealmMultiplier('pillarCreation')).toBeCloseTo(1.75); // index 5
  });

  test('soulAscension (index 9) returns 2.35', () => {
    expect(getPillRealmMultiplier('soulAscension')).toBeCloseTo(2.35);
  });
});

// ---------------------------------------------------------------------------
// Toxicity
// ---------------------------------------------------------------------------

describe('getMaxToxicity', () => {
  // Formula: 10 * expectedToxicityPerDigestion + (realmIndex - 1) * expectedToxicityPerDigestion * 9
  // expectedToxicityPerDigestion = 10
  // → 100 + (realmIndex - 1) * 90

  test('mundane (index 0) gives 10', () => {
    expect(getMaxToxicity('mundane')).toBe(10); // 100 + (-1)*90
  });

  test('bodyForging (index 1) gives 100', () => {
    expect(getMaxToxicity('bodyForging')).toBe(100); // 100 + 0*90
  });

  test('higher realms increase max toxicity by 90 each', () => {
    expect(getMaxToxicity('meridianOpening')).toBe(190); // 100 + 1*90
    expect(getMaxToxicity('qiCondensation')).toBe(280); // 100 + 2*90
    expect(getMaxToxicity('coreFormation')).toBe(370); // 100 + 3*90
    expect(getMaxToxicity('pillarCreation')).toBe(460); // 100 + 4*90
  });
});

describe('getToxicity', () => {
  test('returns floor(maxToxicity * multiplier)', () => {
    // mundane maxToxicity=10
    expect(getToxicity('mundane', 1)).toBe(10);
    expect(getToxicity('mundane', 0.5)).toBe(5);
    expect(getToxicity('mundane', 0)).toBe(0);
  });

  test('bodyForging maxToxicity=100 with various multipliers', () => {
    expect(getToxicity('bodyForging', 1)).toBe(100);
    expect(getToxicity('bodyForging', 0.7)).toBe(70);
  });

  test('floors fractional results', () => {
    expect(getToxicity('bodyForging', 0.333)).toBe(33); // floor(33.3)
  });
});

// ---------------------------------------------------------------------------
// Pill realm penalty
// ---------------------------------------------------------------------------

describe('getPillRealmPenalty', () => {
  test('no penalty when realms match', () => {
    expect(getPillRealmPenalty('bodyForging', 'bodyForging')).toBe(0);
    expect(getPillRealmPenalty('qiCondensation', 'qiCondensation')).toBe(0);
  });

  test('no penalty when consumer realm is above pill realm', () => {
    expect(getPillRealmPenalty('meridianOpening', 'bodyForging')).toBe(0);
    expect(getPillRealmPenalty('coreFormation', 'bodyForging')).toBe(0);
  });

  test('30% penalty per realm above consumer', () => {
    expect(getPillRealmPenalty('bodyForging', 'meridianOpening')).toBeCloseTo(0.3);
    expect(getPillRealmPenalty('bodyForging', 'qiCondensation')).toBeCloseTo(0.6);
    expect(getPillRealmPenalty('bodyForging', 'coreFormation')).toBeCloseTo(0.9);
  });
});

// ---------------------------------------------------------------------------
// Rotation position
// ---------------------------------------------------------------------------

const makeRotationStance = (position: number): StoredStance => ({
  name: `stance ${position}`,
  techniques: [],
  stanceRule: { kind: 'rotation', position },
});

const makeDefaultStance = (): StoredStance => ({
  name: 'default',
  techniques: [],
  stanceRule: undefined,
});

describe('getNextRotationPosition', () => {
  test('no stances → position 0', () => {
    expect(getNextRotationPosition([])).toBe(0);
  });

  test('non-rotation stances are ignored', () => {
    expect(getNextRotationPosition([makeDefaultStance()])).toBe(0);
  });

  test('finds lowest unused position starting from 0', () => {
    expect(getNextRotationPosition([makeRotationStance(0)])).toBe(1);
    expect(getNextRotationPosition([makeRotationStance(1)])).toBe(0);
    expect(getNextRotationPosition([makeRotationStance(0), makeRotationStance(1)])).toBe(2);
  });

  test('fills gaps', () => {
    const stances = [makeRotationStance(0), makeRotationStance(2)];
    expect(getNextRotationPosition(stances)).toBe(1);
  });

  test('mixed rotation and non-rotation stances', () => {
    const stances = [makeDefaultStance(), makeRotationStance(0), makeDefaultStance()];
    expect(getNextRotationPosition(stances)).toBe(1);
  });
});

// ---------------------------------------------------------------------------
// Craft skill bonus
// ---------------------------------------------------------------------------

describe('getCraftSkillBonus', () => {
  test('zero or negative returns 0', () => {
    expect(getCraftSkillBonus(0)).toBe(0);
    expect(getCraftSkillBonus(-10)).toBe(0);
  });

  test('craftSkill=50 (half first segment)', () => {
    // segment=0, posInSeg=50; total = (50/100)*33 = 16.5; result = 0.165
    expect(getCraftSkillBonus(50)).toBeCloseTo(0.165, 5);
  });

  test('craftSkill=100 (end of first segment)', () => {
    // segment=1, posInSeg=0; total = 33 * 0.9^0 = 33; result = 0.33
    expect(getCraftSkillBonus(100)).toBeCloseTo(0.33, 5);
  });

  test('craftSkill=200 (end of second segment)', () => {
    // total = 33 + 33*0.9 = 33 + 29.7 = 62.7; result = 0.627
    expect(getCraftSkillBonus(200)).toBeCloseTo(0.627, 5);
  });

  test('craftSkill=300 (end of third segment)', () => {
    // total = 33 + 33*0.9 + 33*0.81 = 33 + 29.7 + 26.73 = 89.43; result = 0.8943
    expect(getCraftSkillBonus(300)).toBeCloseTo(0.8943, 3);
  });

  test('bonus increases with skill level', () => {
    expect(getCraftSkillBonus(100)).toBeGreaterThan(getCraftSkillBonus(50));
    expect(getCraftSkillBonus(200)).toBeGreaterThan(getCraftSkillBonus(100));
    expect(getCraftSkillBonus(500)).toBeGreaterThan(getCraftSkillBonus(300));
  });
});

// ---------------------------------------------------------------------------
// Mine flare cost
// ---------------------------------------------------------------------------

describe('getMineFlareCost', () => {
  // mundane scaling=0.5, bodyForging=1.0; diff=0.5
  test('mundane realm costs 1 for all progress stages', () => {
    expect(getMineFlareCost('mundane', 'Early')).toBe(1); // floor(2*0.5)=1
    expect(getMineFlareCost('mundane', 'Middle')).toBe(1); // floor(2*(0.5+0.5*0.25))=floor(1.25)=1
    expect(getMineFlareCost('mundane', 'Late')).toBe(1); // floor(2*(0.5+0.5*0.5))=floor(1.5)=1
  });

  // bodyForging scaling=1.0, meridianOpening=2.5; diff=1.5
  test('bodyForging Early costs 2', () => {
    expect(getMineFlareCost('bodyForging', 'Early')).toBe(2); // floor(2*1.0)=2
  });

  test('bodyForging Middle costs 2', () => {
    expect(getMineFlareCost('bodyForging', 'Middle')).toBe(2); // floor(2*(1.0+1.5*0.25))=floor(2.75)=2
  });

  test('bodyForging Late costs 3', () => {
    expect(getMineFlareCost('bodyForging', 'Late')).toBe(3); // floor(2*(1.0+1.5*0.5))=floor(3.5)=3
  });

  // qiCondensation scaling=5.0, coreFormation=8.5; diff=3.5
  test('qiCondensation Early costs 10', () => {
    expect(getMineFlareCost('qiCondensation', 'Early')).toBe(10); // floor(2*5.0)=10
  });

  test('qiCondensation Late costs 13', () => {
    expect(getMineFlareCost('qiCondensation', 'Late')).toBe(13); // floor(2*(5.0+3.5*0.5))=floor(13.5)=13
  });

  test('cost increases with realm and progress', () => {
    expect(getMineFlareCost('coreFormation', 'Early')).toBeGreaterThan(
      getMineFlareCost('bodyForging', 'Early'),
    );
    expect(getMineFlareCost('bodyForging', 'Late')).toBeGreaterThan(
      getMineFlareCost('bodyForging', 'Early'),
    );
  });
});

// ---------------------------------------------------------------------------
// maxRealm constant
// ---------------------------------------------------------------------------

describe('maxRealm', () => {
  test('is lifeFlourishing', () => {
    expect(maxRealm).toBe('lifeFlourishing');
  });
});
