import type { CraftingEntity } from '../../../types';

/** Count an action only when it actually attempts a crit roll, once for all its effects. */
export function getCraftingCritCycleBonus(entity: CraftingEntity, actionId?: number) {
  const bonus = { critchance: 0, overcrit: 0 };
  if (actionId === undefined) return bonus;
  for (const buff of entity.buffs) {
    if (buff.stacks <= 0 || !buff.critCycle) continue;
    const cycle = buff.critCycle;
    const state = (buff.internalState ??= {});
    if (state.critActionId !== actionId) {
      const remaining = (state.actionsRemaining ?? cycle.interval) - 1;
      state.critActionId = actionId;
      state.critCycleReady = remaining <= 0 ? 1 : 0;
      state.actionsRemaining = remaining <= 0 ? cycle.interval : remaining;
    }
    if (state.critCycleReady) {
      bonus.critchance += cycle.critchance;
      bonus.overcrit += cycle.overcrit;
    }
  }
  return bonus;
}
