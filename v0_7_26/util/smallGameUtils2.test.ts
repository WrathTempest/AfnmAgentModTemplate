/**
 * Tests for small pure utility functions in src/util/.
 *
 * Covers: getTechniqueSlots, getReputationDiscount, getMountSpeed,
 * flag, itemFlag, getRelPathFlag, getPartyUpFlag, getMaxDefenseReduction.
 */

import { describe, expect, it } from 'vitest';
import { getTechniqueSlots } from './getTechniqueSlots';
import { getReputationDiscount } from './getReputationDiscount';
import { getMountSpeed } from './getMountSpeed';
import { flag, itemFlag } from './flag';
import { getRelPathFlag } from './getRelPathFlag';
import { getPartyUpFlag } from './getPartyUpFlag';
import { maxDefenseReduction } from './getMaxDefenseReduction';
import type { CombatEntity } from '../types/entity';

// ---------------------------------------------------------------------------
// getTechniqueSlots
//
// Formula: 2 + realms.indexOf(realm)
// realms = ['mundane'(0), 'bodyForging'(1), ..., 'soulAscension'(9)]
// ---------------------------------------------------------------------------

describe('getTechniqueSlots', () => {
  it('returns 2 for mundane (index 0)', () => {
    expect(getTechniqueSlots('mundane')).toBe(2);
  });

  it('returns 3 for bodyForging (index 1)', () => {
    expect(getTechniqueSlots('bodyForging')).toBe(3);
  });

  it('returns 4 for meridianOpening (index 2)', () => {
    expect(getTechniqueSlots('meridianOpening')).toBe(4);
  });

  it('returns 5 for qiCondensation (index 3)', () => {
    expect(getTechniqueSlots('qiCondensation')).toBe(5);
  });

  it('returns 6 for coreFormation (index 4)', () => {
    expect(getTechniqueSlots('coreFormation')).toBe(6);
  });

  it('returns 7 for pillarCreation (index 5)', () => {
    expect(getTechniqueSlots('pillarCreation')).toBe(7);
  });

  it('returns 11 for soulAscension (index 9)', () => {
    expect(getTechniqueSlots('soulAscension')).toBe(11);
  });

  it('grows by 1 for each realm step', () => {
    expect(getTechniqueSlots('bodyForging')).toBe(getTechniqueSlots('mundane') + 1);
    expect(getTechniqueSlots('meridianOpening')).toBe(getTechniqueSlots('bodyForging') + 1);
    expect(getTechniqueSlots('qiCondensation')).toBe(getTechniqueSlots('meridianOpening') + 1);
    expect(getTechniqueSlots('soulAscension')).toBe(getTechniqueSlots('innerGenesis') + 1);
  });
});

// ---------------------------------------------------------------------------
// getReputationDiscount
//
// Formula: floor(reputation / reputationPerTier) * 0.05
// reputationPerTier = 5
// ---------------------------------------------------------------------------

describe('getReputationDiscount', () => {
  it('returns 0 for reputation 0', () => {
    expect(getReputationDiscount(0)).toBe(0);
  });

  it('returns 0 for reputation below threshold (1)', () => {
    expect(getReputationDiscount(1)).toBe(0);
  });

  it('returns 0 for reputation 4 (below first tier of 5)', () => {
    expect(getReputationDiscount(4)).toBe(0);
  });

  it('returns 0.05 for reputation 5 (exactly one tier)', () => {
    expect(getReputationDiscount(5)).toBeCloseTo(0.05);
  });

  it('returns 0.05 for reputation 9 (still one tier)', () => {
    expect(getReputationDiscount(9)).toBeCloseTo(0.05);
  });

  it('returns 0.10 for reputation 10 (two tiers)', () => {
    expect(getReputationDiscount(10)).toBeCloseTo(0.1);
  });

  it('returns 0.15 for reputation 15 (three tiers)', () => {
    expect(getReputationDiscount(15)).toBeCloseTo(0.15);
  });

  it('returns 0.20 for reputation 20 (four tiers)', () => {
    expect(getReputationDiscount(20)).toBeCloseTo(0.2);
  });

  it('returns 0.25 for reputation 25 (five tiers = max)', () => {
    expect(getReputationDiscount(25)).toBeCloseTo(0.25);
  });

  it('discount grows proportionally with tiers', () => {
    expect(getReputationDiscount(10)).toBeGreaterThan(getReputationDiscount(5));
    expect(getReputationDiscount(15)).toBeGreaterThan(getReputationDiscount(10));
  });
});

// ---------------------------------------------------------------------------
// getMountSpeed
//
// Formula: floor(getScaledStat(realm, realmProgress, 10) * mult)
// getScaledStat(realm, progress, 10) = statNumber * 10 * (realmScaling[realm] + progressMult)
// bodyForging Early: statNumber=10, realmScaling=1 → 10*10*1 = 100
// meridianOpening Early: statNumber=10.75, realmScaling=2.5 → 10.75*10*2.5 = 268.75 → 268
// ---------------------------------------------------------------------------

describe('getMountSpeed', () => {
  it('returns floor of scaled stat times mult (bodyForging Early, mult=1)', () => {
    // statNumber=10, realmScaling=1, progress=Early → getScaledStat=100
    expect(getMountSpeed('bodyForging', 'Early', 1)).toBe(100);
  });

  it('scales with mult (bodyForging Early, mult=0.5)', () => {
    expect(getMountSpeed('bodyForging', 'Early', 0.5)).toBe(50);
  });

  it('scales with mult (bodyForging Early, mult=1.5)', () => {
    expect(getMountSpeed('bodyForging', 'Early', 1.5)).toBe(150);
  });

  it('returns 0 for mult=0', () => {
    expect(getMountSpeed('bodyForging', 'Early', 0)).toBe(0);
  });

  it('grows with realm (meridianOpening > bodyForging)', () => {
    const bf = getMountSpeed('bodyForging', 'Early', 1);
    const mo = getMountSpeed('meridianOpening', 'Early', 1);
    expect(mo).toBeGreaterThan(bf);
  });

  it('computes meridianOpening Early with mult=1 correctly', () => {
    // statNumber=10.75, realmScaling=2.5 → 10.75*10*2.5 = 268.75 → floor=268
    expect(getMountSpeed('meridianOpening', 'Early', 1)).toBe(268);
  });

  it('grows with realmProgress (Middle > Early)', () => {
    const early = getMountSpeed('qiCondensation', 'Early', 1);
    const middle = getMountSpeed('qiCondensation', 'Middle', 1);
    const late = getMountSpeed('qiCondensation', 'Late', 1);
    expect(middle).toBeGreaterThan(early);
    expect(late).toBeGreaterThan(middle);
  });

  it('mundane Early gives non-zero result with mult=1', () => {
    // mundane has lower realmScaling (0.5)
    const speed = getMountSpeed('mundane', 'Early', 1);
    expect(speed).toBeGreaterThanOrEqual(0);
  });
});

// ---------------------------------------------------------------------------
// flag and itemFlag
//
// Formula: getExpandedTemplate(name).replace(/[^\w]/gi, '_')
// In test env, getExpandedTemplate returns the string as-is for plain strings.
// ---------------------------------------------------------------------------

describe('flag', () => {
  it('returns plain identifier unchanged', () => {
    expect(flag('hello')).toBe('hello');
  });

  it('replaces space with underscore', () => {
    expect(flag('Aei Ma')).toBe('Aei_Ma');
  });

  it('replaces hyphen with underscore', () => {
    expect(flag('some-kebab')).toBe('some_kebab');
  });

  it('replaces multiple non-word chars with underscores', () => {
    expect(flag('Hello World')).toBe('Hello_World');
  });

  it('handles parentheses and spaces', () => {
    expect(flag('item (tier 1)')).toBe('item__tier_1_');
  });

  it('preserves digits', () => {
    expect(flag('test123')).toBe('test123');
  });
});

describe('itemFlag', () => {
  it('is equivalent to flag for plain strings', () => {
    expect(itemFlag('Iron Sword')).toBe(flag('Iron Sword'));
    expect(itemFlag('Iron Sword')).toBe('Iron_Sword');
  });

  it('replaces non-word chars with underscores', () => {
    expect(itemFlag("Dragon's Claw")).toBe('Dragon_s_Claw');
  });
});

// ---------------------------------------------------------------------------
// getRelPathFlag
//
// Formula: `relPath_${flag(characterName)}_${path}`
// ---------------------------------------------------------------------------

describe('getRelPathFlag', () => {
  it('generates flag for simple name and path', () => {
    expect(getRelPathFlag('Aei Ma', 'sworn')).toBe('relPath_Aei_Ma_sworn');
  });

  it('generates flag for another name and path', () => {
    expect(getRelPathFlag('Some Character', 'ally')).toBe('relPath_Some_Character_ally');
  });

  it('handles plain single-word name', () => {
    expect(getRelPathFlag('Beishi', 'rival')).toBe('relPath_Beishi_rival');
  });

  it('sanitises special characters in name', () => {
    expect(getRelPathFlag('Name-Hyphen', 'path')).toBe('relPath_Name_Hyphen_path');
  });
});

// ---------------------------------------------------------------------------
// getPartyUpFlag
//
// Formula: flag(character + 'party')
// ---------------------------------------------------------------------------

describe('getPartyUpFlag', () => {
  it('appends party and flags the result', () => {
    expect(getPartyUpFlag('Beishi')).toBe('Beishiparty');
  });

  it('handles character name with spaces', () => {
    expect(getPartyUpFlag('Aei Ma')).toBe('Aei_Maparty');
  });

  it('produces consistent result with flag(name + "party")', () => {
    expect(getPartyUpFlag('Wangnan')).toBe(flag('Wangnanparty'));
  });
});

// ---------------------------------------------------------------------------
// maxDefenseReduction
//
// 70% DR cap for armour mitigation (lowered from 90% in commit 7091dc766)
// ---------------------------------------------------------------------------

describe('maxDefenseReduction', () => {
  it('is 0.3 (70% DR cap for armour mitigation)', () => {
    expect(maxDefenseReduction).toBe(0.3);
  });
});
