import { Realm, RealmProgress, realms, realmScaling } from '../types/realm';
import {
  baseStatNumber,
  expectedArtefactPowerPerMeridian,
  expectedBarrierPerDantian,
  expectedControlPerMeridian,
  expectedDefensePerSkin,
  expectedHpPerFlesh,
  expectedIntensityPerMuscle,
  expectedPoolPerDantian,
  expectedPoolPerFlesh,
  expectedPowerPerMuscle,
  expectedToxicityPerDigestion,
} from '../types/stat';

const progressMult = (progress: RealmProgress, realm: Realm): number => {
  const realmIndex = realms.indexOf(realm);
  const diff =
    realm === 'soulAscension' ? 5 : realmScaling[realms[realmIndex + 1]] - realmScaling[realm];

  switch (progress) {
    case 'Early':
      return 0;
    case 'Middle':
      return diff * 0.3;
    case 'Late':
      return diff * 0.5;
  }
};

export const getExpectedPhysicalStat = (realm: Realm): number => {
  let statNumber = baseStatNumber + (realms.indexOf(realm) - 1) * 0.75;
  if (realms.indexOf(realm) > realms.indexOf('pillarCreation')) {
    statNumber += 8;
  }

  return statNumber;
};

export const getScaledStat = (
  realm: Realm,
  progress: RealmProgress,
  statMultiplier: number,
): number => {
  const statNumber = getExpectedPhysicalStat(realm);
  return statNumber * statMultiplier * (realmScaling[realm] + progressMult(progress, realm));
};

export const getExpectedDefenseForRealm = (realm: Realm): number => {
  return getScaledStat(realm, 'Early', expectedDefensePerSkin);
};

export const getClothingDefense = (realm: Realm, scale: number): number => {
  return Math.floor(getExpectedDefenseForRealm(realm) * 2 * scale);
};

export const getExpectedHealth = (realm: Realm, progress: RealmProgress): number => {
  return getScaledStat(realm, progress, expectedHpPerFlesh);
};

export const getExpectedPower = (realm: Realm, progress: RealmProgress): number => {
  return getScaledStat(realm, progress, expectedPowerPerMuscle);
};

export const getExpectedDefense = (realm: Realm, progress: RealmProgress): number => {
  return getScaledStat(realm, progress, expectedDefensePerSkin);
};

export const getExpectedBarrier = (realm: Realm, progress: RealmProgress): number => {
  return getScaledStat(realm, progress, expectedBarrierPerDantian);
};

export const getExpectedToxicity = (realm: Realm, progress: RealmProgress): number => {
  return getScaledStat(realm, progress, expectedToxicityPerDigestion);
};

export const getExpectedPool = (realm: Realm, progress: RealmProgress): number => {
  return getScaledStat(realm, progress, expectedPoolPerDantian + expectedPoolPerFlesh);
};

export const getExpectedIntensity = (realm: Realm, progress: RealmProgress): number => {
  return getScaledStat(realm, progress, expectedIntensityPerMuscle);
};

export const getExpectedControl = (realm: Realm, progress: RealmProgress): number => {
  return getScaledStat(realm, progress, expectedControlPerMeridian);
};

export const getExpectedArtefactPower = (realm: Realm, progress: RealmProgress): number => {
  return getScaledStat(realm, progress, expectedArtefactPowerPerMeridian);
};
