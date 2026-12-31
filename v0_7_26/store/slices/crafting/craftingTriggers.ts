import type { CraftingTrigger } from '../../../types/craftingBuff';
import type { CraftingState } from '../../../types/craftingState';
import type { CraftingEntity } from '../../../types/entity';

/**
 * Fires a crafting trigger at every buff listening for it.
 *
 * `context` values are merged into the eqn scope of the listening block, so a
 * trigger can hand the effects a number that exists nowhere on the entity (the
 * Qi an action just spent, say). Every built-in trigger passes `amount`;
 * `completionGained` and `perfectionGained` also pass `percentGained`, the share
 * of the recipe that one effect filled, priced against the thresholds it
 * crossed. Buff-stack changes additionally pass `buffName` (a string), which
 * the dispatcher leaves out of the eqn scope and exposes only to effect code
 * that wants to read it.
 *
 * Buff-stack changes are NOT static triggers. They are keyed by buff name
 * with separate `stackGained.{buffName}` and `stackLost.{buffName}` triggers
 * (built via `stackGainedTrigger` / `stackLostTrigger`) so techniques and
 * buffs can listen for one specific buff in one specific direction. The
 * `trigger` argument is typed as `CraftingTrigger | string` to support the
 * runtime-generated strings, and `amount` is always a positive magnitude.
 */
export type craftingTriggerFunc = (
  trigger: CraftingTrigger | string,
  entity: CraftingEntity,
  state: CraftingState,
  context: Record<string, number | string>,
) => void;

let craftingTriggerImplRef: craftingTriggerFunc | undefined;
export const registerCraftingTriggerFunc = (func: craftingTriggerFunc) => {
  craftingTriggerImplRef = func;
};

/**
 * Indirection so the resource helpers in `craftingEffects` can fire triggers
 * without importing the dispatcher that runs buff effects, which imports them
 * back. Same shape as combat's `triggerEffects`, except a missing registration
 * is a no-op rather than a crash: the helpers stay usable on their own, and a
 * craft that never loads the slice simply has no listeners.
 */
export const fireCraftingTrigger: craftingTriggerFunc = (trigger, entity, state, context) => {
  craftingTriggerImplRef?.(trigger, entity, state, context);
};
