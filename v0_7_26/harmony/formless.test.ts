import { describe, expect, it } from 'vitest';
import { formlessHarmony } from './formless';
import { Realm } from '../types/realm';
import { getMountSpeed } from '../util/getMountSpeed';
import { soaringDisksS } from '../data/items/mount/soaringDisks';

describe('Formless Way mount reward', () => {
  const buildMountSpeed = (realm: Realm, realmProgress: 'Early' | 'Middle' | 'Late'): number =>
    getMountSpeed(realm, realmProgress, 1);

  const expectedSpeedPerQuality = (baseSpeed: number, quality: number): number =>
    Math.round(baseSpeed * 0.05 * quality);

  const getFormlessMountSpeed = (quality: number, realm: Realm): number | undefined => {
    const mountStats = formlessHarmony.statTable.mount;
    if (!mountStats) {
      throw new Error('Formless Way must define mount stats');
    }

    const result = mountStats(quality, realm as Realm | 'any');
    return result.speed;
  };

  it('grants roughly +5% of the mount base speed per quality', () => {
    const realm: Realm = 'lifeFlourishing';
    const baseSpeed = buildMountSpeed(realm, 'Late');
    const quality = 4;

    expect(getFormlessMountSpeed(quality, realm)).toBe(
      expectedSpeedPerQuality(baseSpeed, quality),
    );
  });

  it('keeps the per-star grant at +5% of base across realms', () => {
    const realms = ['bodyForging', 'lifeFlourishing', 'soulAscension'] as const;
    for (const realm of realms) {
      const baseSpeed = buildMountSpeed(realm, 'Late');
      const quality = 1;

      expect(getFormlessMountSpeed(quality, realm)).toBe(
        expectedSpeedPerQuality(baseSpeed, quality),
      );
    }
  });

  it('combines with an existing mount speed as a flat additive', () => {
    const realm = soaringDisksS.realm as Realm;
    const baseSpeed = getMountSpeed(realm, 'Late', 1);
    const quality = 5;
    const grant = getFormlessMountSpeed(quality, realm) ?? 0;
    const expected = Math.round(baseSpeed * 0.05 * quality);

    expect(grant).toBe(expected);
    expect(grant).toBeGreaterThan(0);
    expect(grant).toBeLessThan(soaringDisksS.speed);
  });
});
