import { CraftingBuff, craftingTriggerToName } from '../../../types/craftingBuff';
import { CraftingTechnique } from '../../../types/craftingTechnique';
import { getCraftingVariables } from '../../../util/craftingUtils';
import { t } from '../../../util/translation';
import {
  doExecuteTechniqueEffect,
  executeCraftingBuffEffects,
  getBuffEffectTracking,
} from './craftingActions';
import { craftingTriggerFunc } from './craftingTriggers';
import { craftingTechniqueTypeToBg } from '../../../types/crafting';
import { CraftingEffectTracking } from '../../../types';

/**
 * Merges the numeric entries of a trigger `context` into an eqn scope, leaving
 * any string entries (e.g. `buffName`) behind. The eqn scope is typed
 * `Record<string, number>`, so a raw `Object.assign` would either lose the
 * strings silently or fail the type checker; this keeps the merge strict at
 * runtime too.
 */
const mergeNumericContext = (
  variables: Record<string, number>,
  context: Record<string, number | string>,
): void => {
  for (const [key, value] of Object.entries(context)) {
    if (typeof value === 'number') {
      variables[key] = value;
    }
  }
};

/**
 * Resolves the player-facing phrase for a trigger. The static triggers
 * (poolSpent, etc.) live in `craftingTriggerToName`; the per-buff
 * `stackGained.{name}` and `stackLost.{name}` families are built here from
 * the buff name in the trigger context, so each listener sees a name that
 * reads as its own event rather than a generic catch-all.
 */
const resolveTriggerName = (
  trigger: string,
  context: Record<string, number | string>,
): string => {
  const staticName = craftingTriggerToName[trigger as keyof typeof craftingTriggerToName];
  if (staticName) {
    return staticName;
  }
  if (trigger.startsWith('stackGained.') && typeof context.buffName === 'string') {
    return `When ${context.buffName} gains stacks`;
  }
  if (trigger.startsWith('stackLost.') && typeof context.buffName === 'string') {
    return `When ${context.buffName} loses stacks`;
  }
  return trigger;
};

/**
 * Buff/trigger pairs currently mid-reaction, the crafting counterpart of
 * combat's `parentBuffs` chain. A `poolSpent` block that itself spends Qi
 * re-enters this dispatcher; without the guard it would recurse without bound.
 * Keyed per buff so an unrelated listener still reacts inside the cascade.
 */
const activeTriggers = new Set<string>();

export const craftingTriggersImpl: craftingTriggerFunc = (trigger, entity, state, context) => {
  const recipe = state.recipeStats;
  const progress = state.progressState;
  if (!recipe || !progress) {
    return;
  }

  // Snapshot the listeners before running anything: the effects below rebuild
  // entity.buffs with fresh copies, so walking the live array would skip
  // entries or run one twice.
  const listeners: CraftingBuff[] = entity.buffs.filter((buff) =>
    buff.triggeredEffects?.some((e) => e.trigger === trigger),
  );
  if (listeners.length === 0) {
    return;
  }

  for (const listener of listeners) {
    const guardKey = `${trigger}|${listener.name}`;
    if (activeTriggers.has(guardKey)) {
      continue;
    }

    let buff = entity.buffs.find((e) => e.name === listener.name);
    if (!buff || buff.stacks <= 0) {
      continue;
    }

    const blocks = buff.triggeredEffects?.filter((e) => e.trigger === trigger) ?? [];
    if (blocks.length === 0) {
      continue;
    }

    activeTriggers.add(guardKey);
    try {
      const variables = getCraftingVariables(entity, recipe, progress);
      // Trigger context (e.g. the Qi just spent) exists nowhere on the entity,
      // so it is merged into the scope for this block only. Non-numeric entries
      // (e.g. the `buffName` passed by `stackGained.{name}` and
      // `stackLost.{name}`) are dropped here because eqn scopes are numbers
      // only.
      mergeNumericContext(variables, context);

      buff.animations = [...(buff.animations ?? [])];
      const animations = buff.animations;
      // Reuse the stored record rather than re-copying it. A trigger can fire
      // from inside this same buff's per-action block (an effect that spends Qi),
      // and replacing the record there would orphan the copy doExecuteBuff is
      // still writing into, losing the rest of that action's tracking.
      const buffTracking =
        progress.effectTracking[buff.name] ?? getBuffEffectTracking(buff, progress);

      state.craftingLog.push(
        t('<br/><strong>Triggered: {buffName} (<stacks>{stacks}</stacks> [[{stacks} | 1 : stack | stacks]])</strong>', {
          buffName: buff.name,
          stacks: buff.stacks,
        }),
      );

      for (const blockDef of blocks) {
        buff = executeCraftingBuffEffects(
          blockDef.effects,
          buff,
          entity,
          recipe,
          progress,
          state,
          variables,
          animations,
          buffTracking,
          t(resolveTriggerName(trigger, context), {}, 'craftingTrigger'),
        );
      }
    } finally {
      activeTriggers.delete(guardKey);
    }
  }

  // Same trigger, but reactions registered on a technique rather than a buff.
  // Mirrors combat's technique `triggeredEffects`: every technique the player
  // holds with a matching block runs its `effects` here, using the same per-
  // effect dispatcher the action button does so every effect kind (createBuff,
  // consumeBuff, pool, completion, etc.) lands on the same code path.
  const techniqueListeners: CraftingTechnique[] = entity.techniques.filter((tech) =>
    tech.triggeredEffects?.some((e) => e.trigger === trigger),
  );
  if (techniqueListeners.length === 0) {
    return;
  }

  for (const technique of techniqueListeners) {
    const blocks = technique.triggeredEffects?.filter((e) => e.trigger === trigger) ?? [];
    if (blocks.length === 0) {
      continue;
    }

    const variables = getCraftingVariables(entity, recipe, progress);
    mergeNumericContext(variables, context);

    const effectTracking: CraftingEffectTracking = {
      ...(progress.effectTracking[technique.name] ?? {
        icon: technique.icon,
        background: craftingTechniqueTypeToBg[technique.type],
        completion: 0,
        perfection: 0,
        poolSpend: 0,
        poolRestore: 0,
        stabilitySpend: 0,
        stabilityRestore: 0,
      }),
    };
    progress.effectTracking[technique.name] = effectTracking;

    state.craftingLog.push(
      t('<br/><strong>Triggered: {techniqueName}</strong>', { techniqueName: technique.name }),
    );

    const animations = (entity.animations ?? (entity.animations = []));
    for (const blockDef of blocks) {
      for (const effect of blockDef.effects) {
        doExecuteTechniqueEffect(
          effect,
          entity,
          recipe,
          progress,
          state,
          variables,
          animations,
          effectTracking,
        );
      }
    }
  }
};
