import { describe, expect, it } from 'vitest';
import { evaluateDefensiveScaling, evaluateScaling } from './evaluateScaling';
import {
  getVitalityMultiplier,
  battleLengthToTTK,
  getEnemyDefensivePowerMultiplier,
} from './battleLengthToTTK';
import { getExpectedPlayerPower } from './getExpectedPlayerPower';
import { getExpectedPhysicalStat } from './entityUtils';
import { getPlayerRealmScaling } from './getPlayerRealmScaling';
import { getTechniqueSlots } from './getTechniqueSlots';
import { realms, realmProgress } from '../types/realm';
import { expectedHpPerFlesh } from '../types/stat';

describe('vitality conversion', () => {
  const variables = { power: 100, artefactpower: 200, maxhp: 10000, vitalityMultiplier: 10 };
  it('converts only power within a mixed defensive expression', () => {
    const amount = { value: 1, stat: undefined, eqn: 'power * 2 + maxhp * 0.1 + 50' };
    expect(evaluateDefensiveScaling(amount, variables, 1)).toBe(3050);
    expect(evaluateScaling(amount, variables, 1)).toBe(1250);
    expect(evaluateDefensiveScaling({ value: 2, stat: 'artefactpower' }, variables, 1)).toBe(4000);
  });
  it('leaves authored flat and health-based restoration unchanged', () => {
    expect(evaluateDefensiveScaling({ value: 50, stat: undefined }, variables, 1)).toBe(50);
    expect(evaluateDefensiveScaling({ value: 0.1, stat: 'maxhp' }, variables, 1)).toBe(1000);
  });
  it('preserves health-based caps while converting power-based caps', () => {
    expect(
      evaluateDefensiveScaling(
        { value: 2, stat: 'power', max: { value: 0.1, stat: 'maxhp' } },
        variables,
        1,
      ),
    ).toBe(1000);
    expect(
      evaluateDefensiveScaling(
        { value: 2, stat: 'power', max: { value: 1, stat: 'power' } },
        variables,
        1,
      ),
    ).toBe(1000);
  });
  it('puts expected flesh health on the medium enemy curve at every realm and stage', () => {
    for (const realm of realms) {
      for (const progress of realmProgress) {
        const multiplier = getVitalityMultiplier(realm, progress);
        const playerHp =
          getExpectedPhysicalStat(realm) *
          expectedHpPerFlesh *
          getPlayerRealmScaling(realm, progress);
        const enemyHp =
          getExpectedPlayerPower(realm, progress) *
          battleLengthToTTK('medium') *
          (1 + realms.indexOf(realm) * 0.075) *
          getTechniqueSlots(realm);
        expect(multiplier).toBeGreaterThanOrEqual(1);
        if (enemyHp > playerHp) expect((playerHp * multiplier) / enemyHp).toBeCloseTo(1, 12);
        else expect(multiplier).toBe(1);
      }
    }
  });

  it('rolls enemy defensive power 70% of the way back toward its pre-vitality value', () => {
    for (const realm of realms) {
      for (const progress of realmProgress) {
        const vitalityMultiplier = getVitalityMultiplier(realm, progress);
        const defensiveMultiplier = getEnemyDefensivePowerMultiplier({
          entityType: 'Enemy',
          realm,
          realmProgress: progress,
        });
        const retainedPower = vitalityMultiplier * defensiveMultiplier;
        expect(retainedPower).toBeCloseTo(1 + (vitalityMultiplier - 1) * 0.3, 9);
      }
    }
  });

  it('does not apply the enemy rollback to player defensive power', () => {
    expect(
      getEnemyDefensivePowerMultiplier({
        entityType: 'Player',
        realm: 'soulAscension',
        realmProgress: 'Late',
      }),
    ).toBe(1);
  });
});
