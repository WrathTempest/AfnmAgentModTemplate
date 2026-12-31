import { cloneDeep } from 'lodash';
import type { Buff } from '../types/buff';
import type { CombatEntity } from '../types/entity';
import { mutateCombatEntity } from '../util/mutateCombatEntity';

/**
 * Buffs that opted into horde transfer when they were first applied to a dying
 * target. The returned array is the set of source buffs (not yet cloned), so
 * callers can re-use the filter logic without pulling lodash directly.
 */
export const selectTransferableHordeBuffs = (
  dyingEnemy: CombatEntity | undefined,
): Buff[] => dyingEnemy?.buffs.filter((b) => b.transferOnTargetDeath) ?? [];

/**
 * Carries buffs that opted into horde transfer from the dying enemy onto the
 * next enemy's buff list, preserving their `stacks`, `internalState`,
 * `storedValues`, `guardianHp`, and any other accumulated runtime state. The
 * push goes through `mutateCombatEntity` so the target's cached structural
 * hash and stat stamp rebuild, leaving downstream stat snapshots consistent.
 *
 * Returns the list of transferred (cloned) buffs for logging / assertions.
 * When `dyingEnemy` is undefined (no prior enemy) or no marked buffs exist,
 * the call is a no-op and an empty array is returned.
 */
export const transferHordeBuffs = (
  dyingEnemy: CombatEntity | undefined,
  nextEnemy: CombatEntity,
): Buff[] => {
  const marked = selectTransferableHordeBuffs(dyingEnemy);
  if (marked.length === 0) {
    return [];
  }

  const clones = marked.map((b) => cloneDeep(b));

  mutateCombatEntity(
    nextEnemy,
    (e) => {
      e.buffs.push(...clones);
    },
    true,
  );

  return clones;
};
