import { BreakthroughState } from '../types/breakthrough';
import { PlayerEntity } from '../types/entity';
import { CharactersState } from '../types/reduxState';
import { createPlayerCombatPreview } from './createPlayerCombatEntity';

// Combat-only buffs (pillar combat buffs, condensation-art combat buffs,
// firmament breach debuff, and follow-character buffs) are pushed onto the
// combat entity inside `createPlayerCombatEntity` and friends. They MUST NOT
// bleed into the out-of-combat max HP. Doing so inflates the player's HP to
// absurd values once a +X% maxhp pillar shard fires (see issue #6583, where
// Rin reported roughly 901k HP with 22 flesh / 10 max HP pills / VI late,
// almost double the intended ~526k). `combatState.stats.maxhp` after the
// item/pill/figment pass is the pre-combat-buff value; iterating the buffs
// via getActualStat (the prior implementation) is what produced the
// inflation. Returning the raw stat here keeps pillar, cycle, and
// follow-character buffs strictly confined to combat.
export const getOutOfCombatMaxHp = (
  player: PlayerEntity,
  _charactersState: CharactersState,
  breakthrough: BreakthroughState,
): number => {
  const combatState = createPlayerCombatPreview(player, breakthrough);
  return combatState.stats.maxhp;
};

export const resetPlayerHp = (
  player: PlayerEntity,
  charactersState: CharactersState,
  breakthrough: BreakthroughState,
) => {
  player.hp = getOutOfCombatMaxHp(player, charactersState, breakthrough);
  player.injured = false;
};

/**
 * After combat ends, scale the player's HP from combat space to out-of-combat space.
 * Items like Woven Remnant apply buffs in combat that reduce max HP — carrying the raw
 * combat HP value out of combat makes the player appear injured when they are not.
 */
export const scalePlayerHpFromCombat = (
  player: PlayerEntity,
  charactersState: CharactersState,
  breakthrough: BreakthroughState,
  combatHp: number,
  combatMaxHp: number,
): void => {
  const outOfCombatMaxHp = getOutOfCombatMaxHp(player, charactersState, breakthrough);
  if (combatMaxHp <= 0 || combatHp >= combatMaxHp) {
    player.hp = outOfCombatMaxHp;
  } else {
    player.hp = Math.max(1, Math.round((combatHp / combatMaxHp) * outOfCombatMaxHp));
  }
};
