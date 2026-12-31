import { evaluateScaling } from '../../../util/evaluateScaling';
import type { CraftingEntity, CraftingState, CraftingTechniqueType } from '../../../types';
import type { CraftingInterceptableEffectKind } from '../../../types/craftingBuff';
import { evaluateCondition, getCraftingVariables } from '../../../util/craftingUtils';
import { executeCraftingBuffEffects, getBuffEffectTracking } from './craftingActions';
import { t } from '../../../util/translation';
import { formatNumber } from '../../../util/formatNumber';

// Reactions can change resources too. An interceptor cannot intercept its own reaction.
const activeInterceptors = new WeakMap<CraftingEntity, Set<string>>();

export const interceptCraftingAmount = (
  amount: number,
  kind: CraftingInterceptableEffectKind,
  entity: CraftingEntity,
  state: CraftingState,
  options: {
    scope: 'technique' | 'resource';
    variables?: Record<string, number>;
    animations?: string[];
    techniqueType?: CraftingTechniqueType;
  },
): number => {
  const recipe = state.recipeStats;
  const progress = state.progressState;
  if (!recipe || !progress || amount === 0) return amount;
  // All stages see the same action context, even if an earlier reaction changes resources.
  // Each buff's own state is read live so its charges remain accurate.
  let baseVariables = options.variables;
  const active = activeInterceptors.get(entity) ?? new Set<string>();
  activeInterceptors.set(entity, active);
  let modifiedAmount = amount;
  for (const candidate of [...entity.buffs]) {
    if (modifiedAmount === 0) break;
    const buff = entity.buffs.find((entry) => entry.name === candidate.name);
    if (!buff || buff.stacks <= 0) continue;
    for (const [index, interceptor] of (buff.craftingEffectInterceptors ?? []).entries()) {
      const key = `${buff.name}:${index}`;
      if (
        active.has(key) ||
        (interceptor.scope ?? 'technique') !== options.scope ||
        !interceptor.appliesTo.includes(kind)
      )
        continue;
      if (
        interceptor.techniqueTypes &&
        (!options.techniqueType || !interceptor.techniqueTypes.includes(options.techniqueType))
      )
        continue;
      baseVariables ??= getCraftingVariables(entity, recipe, progress);
      const variables = {
        ...baseVariables,
        ...buff.additionalVariables,
        ...buff.internalState,
        amount: modifiedAmount,
        stacks: buff.stacks,
      };
      if (
        interceptor.trigger &&
        !evaluateCondition(interceptor.trigger, entity, variables, buff.stacks, progress, state)
      )
        continue;
      const originalAmount = modifiedAmount;
      const multiplier =
        typeof interceptor.modifier.value === 'number'
          ? interceptor.modifier.value
          : evaluateScaling(interceptor.modifier.value, variables, 1, undefined, undefined, true);
      modifiedAmount = Math.floor(modifiedAmount * multiplier);
      if (originalAmount !== modifiedAmount)
        state.craftingLog.push(
          t('{buffName}: {effectKind} changed from {originalAmount} to {modifiedAmount}', {
            buffName: buff.displayName ?? buff.name,
            effectKind: kind,
            originalAmount: formatNumber(originalAmount),
            modifiedAmount: formatNumber(modifiedAmount),
          }),
        );
      if (interceptor.effects?.length) {
        active.add(key);
        try {
          executeCraftingBuffEffects(
            interceptor.effects,
            buff,
            entity,
            recipe,
            progress,
            state,
            { ...variables, amount: modifiedAmount, originalAmount },
            options.animations ?? entity.animations,
            getBuffEffectTracking(buff, progress),
            t('Interceptor Effects from {buffName}', { buffName: buff.displayName ?? buff.name }),
          );
        } finally {
          active.delete(key);
        }
      }
      break;
    }
  }
  return modifiedAmount;
};
