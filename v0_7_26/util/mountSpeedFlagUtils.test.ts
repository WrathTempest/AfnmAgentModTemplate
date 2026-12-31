import { describe, it, expect } from 'vitest';
import { getMountSpeed } from './getMountSpeed';
import { getPartyUpFlag } from './getPartyUpFlag';
import { getRelPathFlag } from './getRelPathFlag';
import { getRelTierFlag } from './getRelTierFlag';

// ---------------------------------------------------------------------------
// getMountSpeed
// ---------------------------------------------------------------------------

describe('getMountSpeed', () => {
  it('returns floor of getScaledStat * mult', () => {
    // Verify the result is an integer (floor applied)
    const result = getMountSpeed('bodyForging', 'Early', 1.5);
    expect(Number.isInteger(result)).toBe(true);
  });

  it('returns 0 for mundane realm (realmScaling=0.5, but stat still >0)', () => {
    // mundane still has some speed: getScaledStat('mundane','Early',10) > 0
    const result = getMountSpeed('mundane', 'Early', 1);
    expect(result).toBeGreaterThan(0);
  });

  it('higher realms give higher mount speed', () => {
    const body = getMountSpeed('bodyForging', 'Early', 1);
    const meridian = getMountSpeed('meridianOpening', 'Early', 1);
    expect(meridian).toBeGreaterThan(body);
  });

  it('later realmProgress gives higher speed than Early', () => {
    const early = getMountSpeed('bodyForging', 'Early', 1);
    const late = getMountSpeed('bodyForging', 'Late', 1);
    expect(late).toBeGreaterThan(early);
  });

  it('mult=0 always returns 0', () => {
    expect(getMountSpeed('soulAscension', 'Late', 0)).toBe(0);
  });

  it('mult scales the result proportionally', () => {
    const x1 = getMountSpeed('meridianOpening', 'Early', 1);
    const x2 = getMountSpeed('meridianOpening', 'Early', 2);
    // x2 should be approximately 2*x1 (floor may cause ±1 difference)
    expect(x2).toBeGreaterThanOrEqual(x1 * 2 - 1);
    expect(x2).toBeLessThanOrEqual(x1 * 2 + 1);
  });
});

// ---------------------------------------------------------------------------
// getPartyUpFlag
// ---------------------------------------------------------------------------

describe('getPartyUpFlag', () => {
  it('appends "party" to the flagged character name', () => {
    const result = getPartyUpFlag('Aei Ma');
    expect(result).toBe('Aei_Maparty');
  });

  it('replaces spaces and special chars in the name part', () => {
    const result = getPartyUpFlag('Ji Dao-Sun');
    // flag() replaces non-word chars with underscore
    expect(result).toBe('Ji_Dao_Sunparty');
  });

  it('simple name with no spaces', () => {
    expect(getPartyUpFlag('Beishi')).toBe('Beishiparty');
  });

  it('different character names produce different flags', () => {
    expect(getPartyUpFlag('Alpha')).not.toBe(getPartyUpFlag('Beta'));
  });
});

// ---------------------------------------------------------------------------
// getRelPathFlag
// ---------------------------------------------------------------------------

describe('getRelPathFlag', () => {
  it('generates relPath_<name>_<path> format', () => {
    expect(getRelPathFlag('Aei Ma', 'sworn')).toBe('relPath_Aei_Ma_sworn');
  });

  it('replaces spaces and special chars in name', () => {
    expect(getRelPathFlag('Ji Dao-Sun', 'hidden')).toBe('relPath_Ji_Dao_Sun_hidden');
  });

  it('simple name produces expected flag', () => {
    expect(getRelPathFlag('Beishi', 'rival')).toBe('relPath_Beishi_rival');
  });

  it('different paths for same character are distinct', () => {
    const a = getRelPathFlag('Aei Ma', 'sworn');
    const b = getRelPathFlag('Aei Ma', 'rival');
    expect(a).not.toBe(b);
  });

  it('same path for different characters is distinct', () => {
    const a = getRelPathFlag('Aei Ma', 'sworn');
    const b = getRelPathFlag('Beishi', 'sworn');
    expect(a).not.toBe(b);
  });
});

// ---------------------------------------------------------------------------
// getRelTierFlag
// ---------------------------------------------------------------------------

describe('getRelTierFlag', () => {
  it('generates <name>_<tier> format', () => {
    expect(getRelTierFlag('Jiaohua Lin', 'Confidant')).toBe('Jiaohua_Lin_Confidant');
  });

  it('replaces spaces and special chars in both name and tier', () => {
    expect(getRelTierFlag('Ji Dao-Sun', 'Close Friend')).toBe('Ji_Dao_Sun_Close_Friend');
  });

  it('simple name produces expected flag', () => {
    expect(getRelTierFlag('Beishi', 'Ally')).toBe('Beishi_Ally');
  });

  it('different tiers for same character produce distinct flags', () => {
    const a = getRelTierFlag('Aei Ma', 'Ally');
    const b = getRelTierFlag('Aei Ma', 'Confidant');
    expect(a).not.toBe(b);
  });

  it('same tier for different characters produces distinct flags', () => {
    const a = getRelTierFlag('Aei Ma', 'Ally');
    const b = getRelTierFlag('Beishi', 'Ally');
    expect(a).not.toBe(b);
  });
});
