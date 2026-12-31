import { describe, it, expect } from 'vitest';
import { maxRealmAffinity } from './maxRealmAffinity';
import { getAffinityMultiplier } from './getAffinityMultiplier';
import { realms, realmScaling } from '../types/realm';

// maxRealmAffinity[realm] = cumulative sum of floor(30 * realmScaling[r]) for all r up to and
// including realm, skipping mundane (mundane contributes 0).
//
// Computed manually:
//   mundane:         0
//   bodyForging:     floor(30*1)    = 30
//   meridianOpening: 30 + floor(30*2.5)  = 30 + 75  = 105
//   qiCondensation:  105 + floor(30*5)   = 105 + 150 = 255
//   coreFormation:   255 + floor(30*8.5) = 255 + 255 = 510
//   pillarCreation:  510 + floor(30*13)  = 510 + 390 = 900
//   lifeFlourishing: 900 + floor(30*18.5)= 900 + 555 = 1455
//   worldShaping:    1455 + floor(30*25) = 1455 + 750= 2205
//   innerGenesis:    2205 + floor(30*32.5)= 2205+975  = 3180
//   soulAscension:   3180 + floor(30*40) = 3180+1200  = 4380

describe('maxRealmAffinity', () => {
  it('mundane has 0 affinity (mundane contributes nothing)', () => {
    expect(maxRealmAffinity['mundane']).toBe(0);
  });

  it('bodyForging: floor(30*1) = 30', () => {
    expect(maxRealmAffinity['bodyForging']).toBe(30);
  });

  it('meridianOpening: 30 + floor(30*2.5) = 105', () => {
    expect(maxRealmAffinity['meridianOpening']).toBe(105);
  });

  it('qiCondensation: 105 + floor(30*5) = 255', () => {
    expect(maxRealmAffinity['qiCondensation']).toBe(255);
  });

  it('coreFormation: 255 + floor(30*8.5) = 510', () => {
    expect(maxRealmAffinity['coreFormation']).toBe(510);
  });

  it('pillarCreation: 510 + floor(30*13) = 900', () => {
    expect(maxRealmAffinity['pillarCreation']).toBe(900);
  });

  it('lifeFlourishing: 900 + floor(30*18.5) = 1455', () => {
    expect(maxRealmAffinity['lifeFlourishing']).toBe(1455);
  });

  it('worldShaping: 1455 + floor(30*25) = 2205', () => {
    expect(maxRealmAffinity['worldShaping']).toBe(2205);
  });

  it('innerGenesis: 2205 + floor(30*32.5) = 3180', () => {
    expect(maxRealmAffinity['innerGenesis']).toBe(3180);
  });

  it('soulAscension: 3180 + floor(30*40) = 4380', () => {
    expect(maxRealmAffinity['soulAscension']).toBe(4380);
  });

  it('values are strictly non-decreasing across realms', () => {
    let prev = -1;
    for (const realm of realms) {
      expect(maxRealmAffinity[realm]).toBeGreaterThanOrEqual(prev);
      prev = maxRealmAffinity[realm];
    }
  });

  it('all realms after mundane have positive affinity', () => {
    for (const realm of realms.filter((r) => r !== 'mundane')) {
      expect(maxRealmAffinity[realm]).toBeGreaterThan(0);
    }
  });

  it('each step increment equals floor(30 * realmScaling[realm])', () => {
    // Verify each realm's contribution is exactly floor(30 * realmScaling[realm])
    let cumulative = 0;
    for (const realm of realms) {
      const increment = realm === 'mundane' ? 0 : Math.floor(30 * realmScaling[realm]);
      cumulative += increment;
      expect(maxRealmAffinity[realm]).toBe(cumulative);
    }
  });
});

// getAffinityMultiplier(multiplier) = Math.floor(multiplier * 0.2)

describe('getAffinityMultiplier', () => {
  it('returns 0 for 0 input', () => {
    expect(getAffinityMultiplier(0)).toBe(0);
  });

  it('returns 0 for multiplier < 5 (floor(4*0.2) = floor(0.8) = 0)', () => {
    expect(getAffinityMultiplier(4)).toBe(0);
    expect(getAffinityMultiplier(1)).toBe(0);
  });

  it('returns 1 for multiplier=5 (floor(5*0.2) = floor(1.0) = 1)', () => {
    expect(getAffinityMultiplier(5)).toBe(1);
  });

  it('returns 2 for multiplier=10 (floor(10*0.2) = 2)', () => {
    expect(getAffinityMultiplier(10)).toBe(2);
  });

  it('returns 20 for multiplier=100', () => {
    expect(getAffinityMultiplier(100)).toBe(20);
  });

  it('floors fractional results (floor(7*0.2) = floor(1.4) = 1)', () => {
    expect(getAffinityMultiplier(7)).toBe(1);
  });

  it('is proportional: result scales with multiplier', () => {
    expect(getAffinityMultiplier(50)).toBe(10);
    expect(getAffinityMultiplier(500)).toBe(100);
  });
});
