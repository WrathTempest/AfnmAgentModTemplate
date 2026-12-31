import Prando from 'prando';
import { Rarity, rarities } from '../types/rarity';
import { Realm, realms } from '../types/realm';
import { getBreakthroughQi } from './getMaxQi';
import { evalExp } from './evalExpNoFloor';

export interface MasteryRarityMap {
  rarity: Rarity;
  condition?: string;
  mundane?: unknown;
  qitouched?: unknown;
  ascended?: unknown;
  incandescent?: unknown;
  transcendent?: unknown;
}

export interface RolledMastery<T extends MasteryRarityMap> {
  rarityMap: T;
  masteryName: string;
  rolledRarity: Rarity;
  rarity: Rarity;
  realm: Realm;
  usedMasteryPoints: number;
}

/**
 * Whether a mastery rarity map is currently available to roll/preview. A mastery
 * with no `condition` is always available; otherwise the condition expression is
 * evaluated with the player's realm index exposed as `realm` plus any supplied
 * variables (e.g. game flags).
 */
export function isMasteryConditionMet(
  rarityMap: MasteryRarityMap,
  playerRealm: Realm,
  conditionVariables: Record<string, number> = {},
): boolean {
  if (!rarityMap.condition) {
    return true;
  }
  const variables = { ...conditionVariables, realm: realms.indexOf(playerRealm) };
  return evalExp(rarityMap.condition, variables) !== 0;
}

export function rollMasteryTier<T extends MasteryRarityMap>(
  rng: Prando,
  realm: Realm,
  masteryPool: Record<string, T>,
  playerRealm: Realm,
  conditionVariables: Record<string, number> = {},
): RolledMastery<T> {
  const pool: RolledMastery<T>[] = [];

  for (const entry of Object.entries(masteryPool)) {
    const rarityMap = entry[1];

    if (!isMasteryConditionMet(rarityMap, playerRealm, conditionVariables)) {
      continue;
    }

    const mapWeight = rarities.length - rarities.indexOf(rarityMap.rarity);
    for (let i = 0; i < mapWeight; i++) {
      for (const rarity of rarities) {
        if (
          !rarityMap[rarity] ||
          (rarity === 'transcendent' &&
            realms.indexOf(playerRealm) < realms.indexOf('pillarCreation'))
        ) {
          continue;
        }

        const weight = rarities.length - rarities.indexOf(rarity);
        for (let ii = 0; ii < weight; ii++) {
          pool.push({
            rarityMap,
            rarity,
            masteryName: entry[0],
            rolledRarity: rarity,
            realm,
            usedMasteryPoints: 0,
          });
        }
      }
    }
  }

  return pool[rng.nextInt(0, pool.length - 1)];
}

export function rollMasteries<T extends MasteryRarityMap>(
  allowedMasteries: number,
  getMasteryPool: (realm: Realm) => Record<string, T>,
  playerRealm: Realm,
  conditionVariables: Record<string, number> = {},
): RolledMastery<T>[] {
  const rng = new Prando();

  const masteries: RolledMastery<T>[] = [];
  for (let i = 1; i < allowedMasteries + 1; i++) {
    const realm = realms[i];
    const masteryPool = getMasteryPool(realm);
    masteries.push(rollMasteryTier(rng, realm, masteryPool, playerRealm, conditionVariables));
  }

  return masteries;
}

export function applyLockedMasteries<T extends MasteryRarityMap>(
  rolled: RolledMastery<T>[],
  previousMastery: RolledMastery<T>[],
  lockedMastery: boolean[],
): void {
  for (let i = 0; i < rolled.length; i++) {
    if (lockedMastery[i] && previousMastery[i]) {
      rolled[i] = previousMastery[i];
    }
  }
}

export function getUpgradeCost(rarity: Rarity, realm: Realm): number {
  const rIndex = rarities.indexOf(rarity) + 1;
  const factor = rarities.map((e, i) => i).reduce((p, c) => p + c);
  const perRarity = 150 / factor;
  const rarityVal = rIndex * perRarity * (1 + rIndex * 0.17);
  const realmScaled = rarityVal * (1 + (realms.indexOf(realm) - 1) * 0.1);
  return Math.floor(realmScaled);
}

/** Mundane characters can train the first, Body Forging mastery slot. */
export function getMasteryRealm(realm: Realm): Realm {
  return realms[Math.max(realms.indexOf('bodyForging'), realms.indexOf(realm))];
}

/**
 * Qi cost to begin mastering a technique
 */
export function getMasteryQiCost(realm: Realm): number {
  return Math.floor(getBreakthroughQi(realm, 'Early') * 0.3);
}
