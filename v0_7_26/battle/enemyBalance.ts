import type { BattleEnemyBalance, BattleUnitDefinition } from '../types/battle';
import type { Realm } from '../types/realm';
import { difficultyToDamage } from '../util/battleLengthToTTK';
import { realmAttributes } from './rules';

export const BATTLE_ENEMY_STRENGTH = 1.2;

/** Difficulty strength is split between durability and output. */
export function battleEnemyAttributes(
  realm: Realm,
  balance: BattleEnemyBalance,
) {
  const base = realmAttributes(realm);
  const strength = Math.sqrt(
    (BATTLE_ENEMY_STRENGTH * difficultyToDamage(balance.difficulty)) /
      difficultyToDamage('medium'),
  );
  // Profiles redistribute the same strength between durability and output.
  const durability =
    balance.profile === 'durable'
      ? 1.25
      : balance.profile === 'striker'
        ? 0.8
        : 1;
  const power = Math.round((base.power * strength) / durability);
  return {
    maxhp: Math.round(base.maxhp * strength * durability),
    power,
    maxbarrier: power * 6,
    speed: base.speed,
  };
}

export function balanceBattleEnemy(
  unit: BattleUnitDefinition,
  balance: BattleEnemyBalance,
): BattleUnitDefinition {
  return {
    ...unit,
    balance,
    stats: battleEnemyAttributes(unit.realm, balance),
  };
}
