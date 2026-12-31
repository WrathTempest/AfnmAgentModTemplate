import type { Realm, RealmProgress } from '../types/realm';
import { PhysicalStatistic } from '../types/stat';
import { getPhysicalStatValue } from './physicalStatScaling';
import { getExpectedPhysicalStat } from './entityUtils';
import { getInflatedRawPower } from './getExpectedPlayerPower';
import { getPlayerRealmScaling } from './getPlayerRealmScaling';

/** The unbuffed Power produced by createLifeformCombatEntity for a standard lifeform. */
export const getExpectedLifeformPower = (
  realm: Realm,
  realmProgress: RealmProgress,
  physicalStats?: Record<PhysicalStatistic, number>,
): number => {
  const expected = getExpectedPhysicalStat(realm);
  const stats = physicalStats ?? {
    eyes: expected,
    meridians: expected,
    dantian: expected,
    muscles: expected,
    digestion: expected,
    flesh: expected,
  };
  const basePower = Math.floor(
    getPhysicalStatValue('power', stats) * getPlayerRealmScaling(realm, realmProgress),
  );
  const inflatedPower = getInflatedRawPower(realm, realmProgress);
  return Math.floor(basePower + (inflatedPower - basePower) * 0.2);
};
