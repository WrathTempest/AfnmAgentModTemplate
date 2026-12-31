import { Buff } from '../types/buff';
import { PlayerEntity } from '../types/entity';
import { rehydratePersistentBuff } from './persistentBuffRegistry';

/**
 * Sync survivor buffs from a combat run back into the player's `monthBuffs`
 * for any buff that declares `persistence.persistAfterCombat`. Combat is the
 * authoritative state once it begins (since `createPlayerCombatEntity` loads
 * `monthBuffs` into the combat entity), so we replace stacks rather than
 * additively merge. Stacks that have dropped to zero or below remove the
 * buff entirely. Returns a new player object; does not mutate the input.
 */
export const applyPersistentCombatBuffs = (
  player: PlayerEntity,
  combatBuffs: Buff[],
): PlayerEntity => {
  const persistent = combatBuffs.filter((b) => b.persistence?.persistAfterCombat);
  if (persistent.length === 0) {
    return player;
  }

  const monthBuffs = player.monthBuffs ? [...player.monthBuffs] : [];
  for (const buff of persistent) {
    const idx = monthBuffs.findIndex((b) => b.name === buff.name);
    if (buff.stacks <= 0) {
      if (idx !== -1) {
        monthBuffs.splice(idx, 1);
      }
      continue;
    }
    const next = rehydratePersistentBuff({ ...buff }, player.realm);
    if (idx !== -1) {
      monthBuffs[idx] = next;
    } else {
      monthBuffs.push(next);
    }
  }

  return { ...player, monthBuffs };
};
