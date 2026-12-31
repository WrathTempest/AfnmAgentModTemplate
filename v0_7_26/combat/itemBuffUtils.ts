import { TechniqueEffect } from '../types/technique';
import { Buff } from '../types/buff';
import { CombatEntity } from '../types/entity';

/**
 * Extract buffs from effects that would be applied by a pill or consumable
 */
export const getBuffsFromEffects = (effects: TechniqueEffect[] | undefined): Buff[] => {
  if (!effects) return [];

  const buffs: Buff[] = [];
  effects.forEach((effect) => {
    if (effect.kind === 'buffSelf' && effect.buff) {
      buffs.push(effect.buff);
    }
  });
  return buffs;
};

/**
 * Check if a buff is already active and cannot stack.
 * Buffs with allowMultipleInstances always create fresh instances on application,
 * so the existing-entity check below never blocks them. The instance cap (if any)
 * is enforced by createBuff via buff.maxInstances.
 */
export const isBuffAlreadyActive = (buffs: Buff[] | undefined, entity: CombatEntity): boolean => {
  if (!buffs || buffs.length === 0) return false;
  // entity.buffs is typed as Buff[] but can be undefined at runtime (mod-corrupted
  // state, partial slice, race during rapid state updates). Guarding here
  // prevents a "Cannot read properties of undefined" crash inside the caller.
  if (!entity.buffs) return false;

  for (const buff of buffs) {
    if (!buff.canStack && !buff.allowMultipleInstances) {
      const existingBuff = entity.buffs.find((b) => b.name === buff.name);
      if (existingBuff && existingBuff.stacks > 0) {
        return true;
      }
    }
  }

  return false;
};
