import type { Buff } from '../types/buff';
import type { CombatEntity } from '../types/entity';
import { invalidateEntityHash } from './combatEntityHash';

/** Add local preview effects without mutating the provider's shared entity. */
export const withCombatBuffs = (base: CombatEntity, buffs: readonly Buff[]): CombatEntity => {
  if (buffs.length === 0) return base;
  const entity: CombatEntity = { ...base, buffs: [...base.buffs, ...buffs] };
  invalidateEntityHash(entity);
  return entity;
};
