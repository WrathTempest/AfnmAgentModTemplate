import { describe, expect, test } from 'vitest';
import { getPlayerRealmScaling } from './getPlayerRealmScaling';
import { realmScaling } from '../types/realm';

// realmScaling: mundane=0.5, bodyForging=1, meridianOpening=2.5, qiCondensation=5,
//               coreFormation=8.5, pillarCreation=13, lifeFlourishing=18.5,
//               worldShaping=25, innerGenesis=32.5, soulAscension=40
//
// progressMult:
//   Early  → 0
//   Middle → (nextRealmScaling - thisRealmScaling) * 0.3
//   Late   → (nextRealmScaling - thisRealmScaling) * 0.5

describe('getPlayerRealmScaling', () => {
  // -----------------------------------------------------------------------
  // Early always returns the base realmScaling value
  // -----------------------------------------------------------------------

  test('mundane Early returns 0.5 (base realmScaling)', () => {
    expect(getPlayerRealmScaling('mundane', 'Early')).toBe(0.5);
  });

  test('bodyForging Early returns 1.0', () => {
    expect(getPlayerRealmScaling('bodyForging', 'Early')).toBe(1.0);
  });

  test('soulAscension Early returns 40 (no progressMult added)', () => {
    expect(getPlayerRealmScaling('soulAscension', 'Early')).toBe(40);
  });

  // -----------------------------------------------------------------------
  // Middle: base + diff * 0.3
  // -----------------------------------------------------------------------

  test('bodyForging Middle: 1 + (2.5-1)*0.3 = 1.45', () => {
    // diff = meridianOpening(2.5) - bodyForging(1) = 1.5; mult = 0.45
    expect(getPlayerRealmScaling('bodyForging', 'Middle')).toBeCloseTo(1.45, 8);
  });

  test('qiCondensation Middle: 5 + (8.5-5)*0.3 = 6.05', () => {
    // diff = coreFormation(8.5) - qiCondensation(5) = 3.5; mult = 1.05
    expect(getPlayerRealmScaling('qiCondensation', 'Middle')).toBeCloseTo(6.05, 8);
  });

  // -----------------------------------------------------------------------
  // Late: base + diff * 0.5
  // -----------------------------------------------------------------------

  test('bodyForging Late: 1 + (2.5-1)*0.5 = 1.75', () => {
    expect(getPlayerRealmScaling('bodyForging', 'Late')).toBeCloseTo(1.75, 8);
  });

  test('meridianOpening Late: 2.5 + (5-2.5)*0.5 = 3.75', () => {
    expect(getPlayerRealmScaling('meridianOpening', 'Late')).toBeCloseTo(3.75, 8);
  });

  // -----------------------------------------------------------------------
  // Monotonicity: Early < Middle < Late for each realm (except soulAscension)
  // -----------------------------------------------------------------------

  test('scaling increases across Early → Middle → Late within each non-max realm', () => {
    const innerRealms = [
      'mundane',
      'bodyForging',
      'meridianOpening',
      'qiCondensation',
      'coreFormation',
      'pillarCreation',
      'lifeFlourishing',
      'worldShaping',
      'innerGenesis',
    ] as const;

    for (const realm of innerRealms) {
      const early = getPlayerRealmScaling(realm, 'Early');
      const mid = getPlayerRealmScaling(realm, 'Middle');
      const late = getPlayerRealmScaling(realm, 'Late');
      expect(early).toBeLessThan(mid);
      expect(mid).toBeLessThan(late);
    }
  });

  // -----------------------------------------------------------------------
  // Early values match realmScaling exactly for all realms
  // -----------------------------------------------------------------------

  test('Early always equals the base realmScaling value for all realms', () => {
    const realms = [
      'mundane',
      'bodyForging',
      'meridianOpening',
      'qiCondensation',
      'coreFormation',
      'pillarCreation',
      'lifeFlourishing',
      'worldShaping',
      'innerGenesis',
      'soulAscension',
    ] as const;

    for (const realm of realms) {
      expect(getPlayerRealmScaling(realm, 'Early')).toBe(realmScaling[realm]);
    }
  });

  // -----------------------------------------------------------------------
  // Cross-realm ordering: Late of one realm does not exceed Early of the next
  // -----------------------------------------------------------------------

  test('bodyForging Late (1.75) is less than meridianOpening Early (2.5)', () => {
    expect(getPlayerRealmScaling('bodyForging', 'Late')).toBeLessThan(
      getPlayerRealmScaling('meridianOpening', 'Early'),
    );
  });
});
