import { Realm, RealmProgress, realms } from '../types/realm';
import { expectedPowerPerMuscle } from '../types/stat';
import { PowerBuckets, calculatePower } from './calculatePower';
import { getScaledStat } from './entityUtils';
import { getAffinityMultiplier } from './getAffinityMultiplier';
import { maxRealmAffinity } from './maxRealmAffinity';

export const progressMult = (realmProgress: RealmProgress): number => {
  switch (realmProgress) {
    case 'Early':
      return 0;
    case 'Middle':
      return 0.3;
    case 'Late':
      return 0.6;
  }
};

const realmPowerMult: Record<Realm, number> = {
  mundane: 1,
  bodyForging: 0.7,
  meridianOpening: 1,
  qiCondensation: 1.25,
  coreFormation: 1.6,
  pillarCreation: 1.8,
  lifeFlourishing: 3,
  worldShaping: 5,
  innerGenesis: 8,
  soulAscension: 12,
};

export const getInflatedRawPower = (realm: Realm, realmProgress: RealmProgress): number => {
  const realmIndex = realms.indexOf(realm) - 1;
  const realmMult = realmIndex + progressMult(realmProgress);
  const basePower = getScaledStat(realm, realmProgress, expectedPowerPerMuscle);

  const powerBuckets: PowerBuckets = {
    basePower: getScaledStat(realm, realmProgress, expectedPowerPerMuscle),
    enhancement: realmMult * 7.5,
    buffPower: basePower * (realmMult * 0.1),
    affinityMult: getAffinityMultiplier(maxRealmAffinity[realm] * 0.75) / 100,
    boostMult: Math.max(0, realmMult - 2) * 0.2,
    masteryMult:
      realmMult *
      0.1 *
      (realmMult >= realms.indexOf('coreFormation') ? 2 : 1) *
      (realmMult >= realms.indexOf('pillarCreation') ? 1.5 : 1),
  };

  return calculatePower(powerBuckets) * 0.7;
};

export const artefactPowerMult: Record<Realm, number> = realms
  .map((realm, index) => ({
    realm,
    mult:
      (getInflatedRawPower(realm, 'Late') / getScaledStat(realm, 'Early', expectedPowerPerMuscle)) *
      (1 + index * 0.05),
  }))
  .reduce((acc, { realm, mult }) => ({ ...acc, [realm]: mult }), {} as Record<Realm, number>);

export const getExpectedPlayerPower = (realm: Realm, realmProgress: RealmProgress): number => {
  const realmIndex = realms.indexOf(realm);
  const realmMult = realmIndex + progressMult(realmProgress);
  const forgedStatMultiplier =
    realmIndex > realms.indexOf('meridianOpening')
      ? 1.5
      : realmIndex > realms.indexOf('bodyForging')
        ? 1.4
        : 1;
  const basePower =
    getScaledStat(realm, realmProgress, expectedPowerPerMuscle) * forgedStatMultiplier;
  const power = getInflatedRawPower(realm, realmProgress) * forgedStatMultiplier;
  let techniquePowerMult = 1.2 + Math.max(0, realmMult - 2) * 0.1;

  // droplet modifier
  if (realmIndex >= realms.indexOf('coreFormation')) {
    techniquePowerMult += 0.3;
  }

  // Technique power creep
  if (realmIndex > realms.indexOf('qiCondensation')) {
    techniquePowerMult *= 1 + (realmIndex - realms.indexOf('qiCondensation')) * 0.3;
  }

  let techniquePower = power * techniquePowerMult * realmPowerMult[realm];
  let artefactDam = basePower * 0.4 * artefactPowerMult[realm];

  // Lifeform bonus
  if (realmIndex === realms.indexOf('lifeFlourishing')) {
    techniquePower *= 1 + progressMult(realmProgress) * 1.5;
  } else if (realmIndex >= realms.indexOf('lifeFlourishing')) {
    techniquePower *= 2.3;
  }

  // quality mult
  if (realmIndex >= realms.indexOf('qiCondensation')) {
    artefactDam *= 1 + (realmIndex - realms.indexOf('qiCondensation') + 1) * 0.1;
  }

  // 2 slots modifier
  if (realmIndex > realms.indexOf('coreFormation')) {
    artefactDam *= 2.5;
  }

  // enchantment mult
  if (realmIndex > realms.indexOf('qiCondensation')) {
    techniquePower *=
      1 +
      (realmIndex - realms.indexOf('qiCondensation')) *
        0.2 *
        (realmMult >= realms.indexOf('pillarCreation') ? 1.5 : 1);
  }

  const totalPower = techniquePower + artefactDam;

  return totalPower;
};
