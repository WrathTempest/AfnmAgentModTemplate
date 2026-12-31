import { Buff } from '../types/buff';
import type { CombatEntity } from '../types/entity';
import { mutateCombatEntity } from '../util/mutateCombatEntity';

/**
 * Number of completed rounds before Desperation starts stacking. Combat has no
 * round cap, so two entities that cannot out-damage each other's sustain would
 * trade forever. From the round after this threshold both combatants gain a
 * stack every round. Stacks gained after round 100 increase damage three times
 * as quickly, while healing, barrier, and temporary health gains weaken each round.
 */
export const desperationStartRound = 50;

/** Percentage of extra damage each Desperation stack grants before round 100. */
export const desperationDamageBoostPerStack = 1;

/** Percentage granted by Desperation stacks gained after round 100. */
export const desperationDamageBoostPerStackAfterRound100 = 3;

/** Number of rounds after which Desperation begins reducing sustain. */
export const desperationPenaltyStartRound = 100;

/** Amount subtracted from sustain boost percentages each round after the threshold. */
export const desperationPenaltyPerRound = 3;

/** Maximum reduction applied to healing, barrier, and temporary health gains. */
export const desperationPenaltyLimit = 100;

/** Damage boost earned so far, keeping old stacks at their original rate. */
export const getDesperationDamageBoost = (stacks: number, roundNum: number): number => {
  const stacksAfterRound100 = Math.min(
    stacks,
    Math.max(0, roundNum - desperationPenaltyStartRound + 1),
  );
  const stacksBeforeRound100 = stacks - stacksAfterRound100;
  return (
    stacksBeforeRound100 * desperationDamageBoostPerStack +
    stacksAfterRound100 * desperationDamageBoostPerStackAfterRound100
  );
};

/** Return the sustain penalty for the zero-based combat round number. */
export const getDesperationPenalty = (roundNum: number): number =>
  Math.min(
    desperationPenaltyLimit,
    Math.max(0, roundNum - desperationPenaltyStartRound + 1) * desperationPenaltyPerRound,
  );

/**
 * Desperation carries the holder's own portrait, matching Battlesense: it comes
 * from the fight itself rather than from any technique either side used, so
 * there is no technique icon to show.
 */
export const makeDesperationBuff = (icon: string, roundNum: number): Buff => {
  const penalty = getDesperationPenalty(roundNum);
  return {
    name: 'Desperation',
    icon: icon,
    canStack: true,
    stats: {
      damageBoost: {
        value: getDesperationDamageBoost(1, roundNum),
        stat: undefined,
      },
      healingBoost: {
        value: -penalty,
        stat: undefined,
      },
      barrierBoost: {
        value: -penalty,
        stat: undefined,
      },
      temphpBoost: {
        value: -penalty,
        stat: undefined,
      },
    },
    stacks: 1,
    cantUpgrade: true,
  };
};

/** Refresh damage ramp and sustain penalties as the fight advances. */
export const updateDesperationStats = (entity: CombatEntity, roundNum: number): void => {
  const penalty = getDesperationPenalty(roundNum);
  const current = entity.buffs.find((buff) => buff.name === 'Desperation');
  const damageBoost = current
    ? getDesperationDamageBoost(current.stacks, roundNum)
    : getDesperationDamageBoost(1, roundNum);
  if (
    !current ||
    (current.stats?.damageBoost?.value === damageBoost &&
      current.stats?.damageBoost?.scaling === undefined &&
      current.stats.healingBoost?.value === -penalty &&
      current.stats.barrierBoost?.value === -penalty &&
      current.stats.temphpBoost?.value === -penalty)
  ) {
    return;
  }

  mutateCombatEntity(entity, (combatEntity) => {
    const desperation = combatEntity.buffs.find((buff) => buff.name === 'Desperation');
    if (!desperation?.stats) return;
    desperation.stats.damageBoost = { value: damageBoost, stat: undefined };
    desperation.stats.healingBoost = { value: -penalty, stat: undefined };
    desperation.stats.barrierBoost = { value: -penalty, stat: undefined };
    desperation.stats.temphpBoost = { value: -penalty, stat: undefined };
  });
};
