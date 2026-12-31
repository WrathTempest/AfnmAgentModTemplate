import type { CraftingEntity, CraftingRecipeStats, CraftingState, ProgressState } from '../../../types';
import { t } from '../../../util/translation';
import { interceptCraftingAmount } from './craftingInterceptors';
import { getNextMessageIndex, messageDuration } from './statics';

/**
 * Whether any buff the entity holds seals the craft's maximum stability. A
 * sealed ceiling only ever falls: the per-action drop ignores
 * `noMaxStabilityLoss` and restoring effects are dropped on the floor.
 */
export const isMaxStabilitySealed = (entity: CraftingEntity | undefined): boolean =>
  entity?.buffs.some((buff) => buff.sealedMaxStability) ?? false;

export const changeMaxStability = (
  amount: number,
  entity: CraftingEntity,
  progress: ProgressState,
  animations: string[],
  recipe: CraftingRecipeStats,
  state: CraftingState,
  variables?: Record<string, number>,
) => {
  amount = interceptCraftingAmount(amount, 'maxStability', entity, state, {
    scope: 'resource',
    variables,
  });
  if (amount === 0) return;
  // A sealed ceiling never rises. Dropped silently rather than clamped later so
  // a reinforcement effect cannot bank restoration against the next action's
  // drop and quietly hold the ceiling level.
  if (amount > 0 && isMaxStabilitySealed(entity)) {
    state.craftingLog.push(t('Max Stability is sealed and cannot be restored'));
    return;
  }

  if (amount < 0) {
    progress.stabilityPenalty -= amount;

    entity.messages.push({
      id: getNextMessageIndex(),
      text: t('{amount}', { amount: amount }),
      bindPoint: 'stability',
      color: 'gold',
      lifetime: messageDuration,
    });

    animations.push('stabilitydown');

    state.craftingLog.push(
      t(
        'Max Stability: <stability>{amount}</stability> (Penalty: <stability>{penalty}</stability>)',
        {
          amount,
          penalty: progress.stabilityPenalty,
        },
      ),
    );
  } else {
    progress.stabilityPenalty -= amount;

    entity.messages.push({
      id: getNextMessageIndex(),
      text: t('+{amount}', { amount: amount }),
      bindPoint: 'stability',
      color: 'gold',
      lifetime: messageDuration,
    });

    animations.push('stabilityup');

    state.craftingLog.push(
      t(
        'Max Stability: <stability>+{amount}</stability> (Penalty: <stability>{penalty}</stability>)',
        {
          amount,
          penalty: progress.stabilityPenalty,
        },
      ),
    );
  }
};
