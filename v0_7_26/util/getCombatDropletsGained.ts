import { PlayerEntity } from '../types/entity';
import { BreakthroughState } from '../types/breakthrough';
import { getBonusRestoredDroplets } from './getBonusRestoredDroplets';

/**
 * How many Qi Droplets the player spent during this combat.
 *
 * Source-of-truth differs by combat path:
 * - Player combat / spar / etc.: the combat entity is the player's snapshot,
 *   so `playerPreCombatDroplets - entityPostCombatDroplets` is the delta.
 * - Lifeform (incursion) combat: the combat entity is the manifested figment,
 *   not the player. The player wasn't in combat and spent no droplets, so
 *   the answer is 0 regardless of the figment's droplet value. Comparing the
 *   player's pre-combat pool against the figment's end-of-combat pool would
 *   otherwise award the player `Math.ceil(playerDroplets / 2)` droplets for
 *   a fight they did not take part in (issue #6474).
 */
export const getCombatDropletsSpent = (args: {
  playerPreCombatDroplets: number;
  entityPostCombatDroplets: number;
  isLifeformCombat: boolean;
  excessHpDropletsSpent?: number;
}): number => {
  if (args.isLifeformCombat) {
    return 0;
  }
  return Math.max(0, args.playerPreCombatDroplets - args.entityPostCombatDroplets) +
    (args.excessHpDropletsSpent ?? 0);
};

/** Half spent (rounded up) plus bonuses, capped at the total droplets spent. */
export const getCombatDropletsGained = (args: {
  player: PlayerEntity;
  breakthrough: BreakthroughState;
  playerPreCombatDroplets: number;
  entityPostCombatDroplets: number;
  maxDroplets: number;
  isLifeformCombat: boolean;
  isTrainingMode: boolean;
  excessHpDropletsSpent?: number;
}): number => {
  const dropletsSpent = getCombatDropletsSpent({
    playerPreCombatDroplets: args.playerPreCombatDroplets,
    entityPostCombatDroplets: args.entityPostCombatDroplets,
    isLifeformCombat: args.isLifeformCombat,
    excessHpDropletsSpent: args.excessHpDropletsSpent,
  });
  if (dropletsSpent <= 0) {
    return 0;
  }
  const prePoolHeadroom = Math.max(
    0,
    args.playerPreCombatDroplets - args.entityPostCombatDroplets,
  );
  const maxPoolHeadroom = Math.max(0, args.maxDroplets - args.entityPostCombatDroplets);
  const bonus = getBonusRestoredDroplets(args.player, args.breakthrough);

  if (args.isTrainingMode) {
    return Math.min(dropletsSpent, prePoolHeadroom);
  }

  const spentBasedRegen = Math.min(
    Math.ceil(dropletsSpent / 2),
    dropletsSpent,
    prePoolHeadroom,
  );
  const bonusRegen = Math.min(bonus, Math.max(0, maxPoolHeadroom - spentBasedRegen));
  return Math.min(dropletsSpent, spentBasedRegen + bonusRegen);
};
