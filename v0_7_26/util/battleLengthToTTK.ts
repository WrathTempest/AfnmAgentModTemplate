import { BattleLength, CombatEntity, EnemyDifficulty, EnemyEntity } from '../types/entity';
import { Realm, RealmProgress, realmProgress, realms } from '../types/realm';
import { expectedHpPerFlesh } from '../types/stat';
import { getScaledStat, getExpectedPhysicalStat } from './entityUtils';
import { progressMult, getExpectedPlayerPower } from './getExpectedPlayerPower';
import { getPlayerRealmScaling } from './getPlayerRealmScaling';
import { getTechniqueSlots } from './getTechniqueSlots';

type EnemyBalanceProfile = Pick<
  EnemyEntity,
  'realm' | 'realmProgress' | 'difficulty' | 'battleLength'
>;

export type CombatCultivation = Pick<CombatEntity, 'realm' | 'realmProgress'>;

export const getSparCultivation = (
  first: CombatCultivation,
  second: CombatCultivation,
): CombatCultivation => {
  const difference =
    realms.indexOf(first.realm) - realms.indexOf(second.realm) ||
    realmProgress.indexOf(first.realmProgress) - realmProgress.indexOf(second.realmProgress);
  const lower = difference <= 0 ? first : second;
  return { realm: lower.realm, realmProgress: lower.realmProgress };
};

export const battleLengthToTTK = (battleLength: BattleLength): number => {
  switch (battleLength) {
    case 'halfround':
      return 0.5;
    case '1round':
      return 1;
    case 'veryshort':
      return 2;
    case 'short':
      return 3;
    case 'medium':
      return 4;
    case 'long':
      return 6;
    case 'verylong':
      return 8;
    case 'verylong+':
      return 10;
    case 'verylong++':
      return 13;
    case 'verylong+++':
      return 16;
    case 'verylong++++':
      return 20;
  }
};

export const difficultyToDamage = (difficulty: EnemyDifficulty): number => {
  switch (difficulty) {
    case 'veryeasy':
      return 0.2;
    case 'easy':
      return 0.35;
    case 'mediumEasy':
      return 0.45;
    case 'medium':
      return 0.55;
    case 'medium+':
      return 0.75;
    case 'mediumhard':
      return 0.9;
    case 'hard':
      return 1.2;
    case 'hard+':
      return 1.35;
    case 'veryhard':
      return 1.5;
    case 'veryhard+':
      return 1.85;
    case 'veryhard++':
      return 2.1;
    case 'veryhard+++':
      return 2.4;
    case 'veryhard++++':
      return 2.8;
  }
};

/** A realm's flat health/barrier budget, shared by players, enemies, and item definitions. */
export const getFlatHealth = (realm: Realm, progress: RealmProgress, multiplier = 1): number => {
  const enemyHp =
    getExpectedPlayerPower(realm, progress) *
    battleLengthToTTK('medium') *
    (1 + realms.indexOf(realm) * 0.075) *
    getTechniqueSlots(realm);
  const playerHp =
    getExpectedPhysicalStat(realm) * expectedHpPerFlesh * getPlayerRealmScaling(realm, progress);
  return Math.max(playerHp, enemyHp) * multiplier;
};

/** Static conversion for physical health pools and player-power defensive effects. */
export const getVitalityMultiplier = (realm: Realm, progress: RealmProgress): number => {
  const playerHp =
    getExpectedPhysicalStat(realm) * expectedHpPerFlesh * getPlayerRealmScaling(realm, progress);
  return playerHp > 0 ? getFlatHealth(realm, progress) / playerHp : 1;
};

/**
 * Enemy power was raised by the vitality multiplier when combat health moved onto
 * the shared scale. Defensive layers should keep only 30% of that increase.
 */
export const getEnemyDefensivePowerMultiplier = (
  entity: Pick<CombatEntity, 'entityType' | 'realm' | 'realmProgress'>,
): number => {
  if (entity.entityType !== 'Enemy' && entity.entityType !== 'EnemyParty') return 1;

  const vitalityMultiplier = getVitalityMultiplier(entity.realm, entity.realmProgress);
  const rollback = 0.7;
  return 1 - rollback * (1 - 1 / vitalityMultiplier);
};

export const calculateEnemyHp = (enemy: EnemyBalanceProfile): number => {
  const p = getExpectedPlayerPower(enemy.realm, enemy.realmProgress);
  const t =
    battleLengthToTTK(enemy.battleLength) *
    (1 + realms.indexOf(enemy.realm) * 0.075) *
    getTechniqueSlots(enemy.realm);
  return p * t;
};

const realmHpMult: Record<Realm, number> = {
  mundane: 1,
  bodyForging: 1,
  meridianOpening: 1.2,
  qiCondensation: 1.5,
  coreFormation: 2.5,
  pillarCreation: 4.6,
  lifeFlourishing: 8,
  worldShaping: 11,
  innerGenesis: 15,
  soulAscension: 22,
};

export const getExpectedBonusHp = (realm: Realm, progress: RealmProgress): number => {
  const cMult = realmHpMult[realm];
  const nMult =
    realm === 'soulAscension' ? cMult * 1.5 : realmHpMult[realms[realms.indexOf(realm) + 1]];

  const delta = realmProgress.indexOf(progress) * 0.3;

  const realmIndex = realms.indexOf(realm);
  const forgedStatMultiplier =
    realmIndex > realms.indexOf('meridianOpening')
      ? 1.6
      : realmIndex > realms.indexOf('bodyForging')
        ? 1.4
        : 1;

  return (cMult + (nMult - cMult) * delta) * forgedStatMultiplier;
};

export const getLifeformHpBonusHp = (realm: Realm, progress: RealmProgress): number => {
  const realmIndex = realms.indexOf(realm);
  if (realmIndex === realms.indexOf('lifeFlourishing')) {
    return 1 + progressMult(progress) * 1.5;
  } else if (realmIndex >= realms.indexOf('lifeFlourishing')) {
    return 2.3;
  }

  return 1;
};

export const getExpectedEnemyPower = (realm: Realm, realmProgress: RealmProgress): number => {
  const h =
    getScaledStat(realm, realmProgress, expectedHpPerFlesh) *
    getExpectedBonusHp(realm, realmProgress) *
    1.2 *
    difficultyToDamage('medium') *
    getLifeformHpBonusHp(realm, realmProgress);
  const t = battleLengthToTTK('medium') * getTechniqueSlots(realm) - 1;

  return (h / t) * getVitalityMultiplier(realm, realmProgress);
};

export const calculateEnemyPower = (enemy: EnemyBalanceProfile): number => {
  const h =
    getScaledStat(enemy.realm, enemy.realmProgress, expectedHpPerFlesh) *
    getExpectedBonusHp(enemy.realm, enemy.realmProgress) *
    1.2 *
    difficultyToDamage(enemy.difficulty) *
    getLifeformHpBonusHp(enemy.realm, enemy.realmProgress);
  const t = battleLengthToTTK(enemy.battleLength) * getTechniqueSlots(enemy.realm) - 1;

  return (h / t) * getVitalityMultiplier(enemy.realm, enemy.realmProgress);
};
