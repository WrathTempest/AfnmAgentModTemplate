import type { Buff } from '../../types/buff';

/** Keep visual slots in their original order, including disappearing buffs. */
export function retainCombatBuffs(previous: readonly Buff[], current: readonly Buff[]): Buff[] {
  const slots = new Map<string, Buff>();
  for (const buff of previous) {
    slots.set(buff.uniqueId ?? buff.name, buff.stacks === 0 ? buff : { ...buff, stacks: 0 });
  }
  for (const buff of current) slots.set(buff.uniqueId ?? buff.name, buff);
  return [...slots.values()];
}
