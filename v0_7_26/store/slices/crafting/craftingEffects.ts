import { calculateOvercrit, getOvercritChainGrowth } from '../../../util/crit';
import { interceptCraftingAmount } from './craftingInterceptors';
import { getCraftingCritCycleBonus } from './critCycle';
import { messageDuration } from '../../../combat/utils';
import {
  CraftingBuff,
  CraftingEffectTracking,
  CraftingEntity,
  CraftingRecipeStats,
  CraftingState,
  ProgressState,
} from '../../../types';
import { stackGainedTrigger, stackLostTrigger } from '../../../types/craftingBuff';
import { formatNumber } from '../../../util/formatNumber';
import { t } from '../../../util/translation';
import { getNextMessageIndex } from './statics';
import { getBonusAndChance, getVariablesFromCraftingEntity } from '../../../util/craftingUtils';
import { calculateStabilityCost } from '../../../util/getActionCost';
import { getHarmonyEffectConfig } from '../../../harmony/effectConfigs';
import { fireCraftingTrigger } from './craftingTriggers';
import { evalExpNoFloor } from '../../../util/evalExpNoFloor';

/** Notify the active harmony (if any) of an individual completion or
 *  perfection change so it can react per-instance instead of waiting for the
 *  end-of-turn hook. The crafting slice stays harmony-agnostic; each harmony
 *  that needs this granularity registers an `onBarChange` callback on its
 *  `HarmonyTypeConfig`. No-op for non-sublime crafts or when the active
 *  harmony has no listener. */
const fireBarChange = (
  bar: 'completion' | 'perfection',
  progress: ProgressState,
  entity: CraftingEntity,
  state: CraftingState,
) => {
  const harmonyType = state.recipeStats?.harmonyType;
  if (!harmonyType || !progress.harmonyTypeData) return;
  getHarmonyEffectConfig(harmonyType)?.onBarChange?.(bar, progress.harmonyTypeData, progress, entity, state);
};

export const changeStability = (
  amount: number,
  variables: Record<string, number>,
  entity: CraftingEntity,
  progress: ProgressState,
  animations: string[],
  effectTracking: CraftingEffectTracking,
  recipe: CraftingRecipeStats,
  state: CraftingState,
  // An action's own Stability cost, already priced by getActionCost against the
  // pre-action state (condition effects, buff modifiers and the active harmony's
  // multiplier). Effect-driven stability drains leave this undefined and derive
  // the cost from `variables` here instead.
  resolvedCost?: number,
) => {
  if (amount >= 0) {
    amount = interceptCraftingAmount(amount, 'stability', entity, state, {
      scope: 'resource',
      variables,
      animations,
    });
    if (amount === 0) return;
  }
  const stabilityBoost = variables['stabilityBoost'] ?? 0;
  if (amount < 0) {
    const cost = -(
      resolvedCost ??
      Math.floor(
        calculateStabilityCost(
          -amount,
          variables.stabilityCostReduction,
          variables.stabilityCostPenalty,
        ),
      )
    );
    const actualCost = interceptCraftingAmount(cost, 'stability', entity, state, {
      scope: 'resource',
      variables,
      animations,
    });
    if (actualCost === 0) return;

    progress.stability += actualCost;

    effectTracking.stabilitySpend -= actualCost;

    entity.messages.push({
      id: getNextMessageIndex(),
      text: t('{actualCost}', { actualCost: actualCost }),
      bindPoint: 'stability',
      color: 'gold',
      lifetime: messageDuration,
    });

    animations.push('stabilitydown');

    // Add crafting log entry with actual cost (which includes stability reduction)
    state.craftingLog.push(
      t(
        'Stability: <stability>{actualCost}</stability> (Total: <stability>{current}/{max}</stability>)',
        {
          actualCost,
          current: progress.stability,
          max: recipe.stability,
        },
      ),
    );

    fireCraftingTrigger('stabilitySpent', entity, state, { amount: -actualCost });
  } else {
    const boostedAmount = stabilityBoost ? Math.floor(amount * (1 + stabilityBoost / 100)) : amount;
    effectTracking.stabilityRestore += boostedAmount;

    progress.stability += boostedAmount;
    entity.messages.push({
      id: getNextMessageIndex(),
      text: t('+{amount}', { amount: boostedAmount }),
      bindPoint: 'stability',
      color: 'gold',
      lifetime: messageDuration,
    });

    animations.push('stabilityup');

    // Add crafting log entry with final amount (including crit)
    state.craftingLog.push(
      t(
        'Stability: <stability>+{amount}</stability> (Total: <stability>{current}/{max}</stability>)',
        {
          amount: boostedAmount,
          current: progress.stability,
          max: recipe.stability,
        },
      ),
    );

    fireCraftingTrigger('stabilityRestored', entity, state, { amount: boostedAmount });
  }
};

/**
 * The share of the recipe a single bar change is worth, in whole percentage
 * points, priced against the thresholds it actually filled.
 *
 * Both bars are graded by `getBonusAndChance`, whose threshold cost climbs 1.3x
 * per crossing, so `target` is only ever the FIRST threshold rather than the
 * length of the bar. A flat amount therefore buys less and less percentage the
 * deeper the craft runs: a listener that divides the raw amount by
 * `maxcompletion` / `maxperfection` reads eight percent where a thirteenth
 * threshold gained it one third of one. Fires this as `percentGained` instead.
 *
 * @param amount - The post-crit change, already added to `newValue`.
 * @param newValue - The bar after the change.
 * @param target - The recipe's first threshold for that bar.
 */
const percentOfBarGained = (amount: number, newValue: number, target: number): number => {
  // Clamped at zero: a bar driven negative earlier in the turn only pays out for
  // the part of the gain that climbed back above the floor.
  const before = getBonusAndChance(Math.max(0, newValue - amount), target);
  const after = getBonusAndChance(Math.max(0, newValue), target);
  return (after.guaranteed + after.bonusChance - (before.guaranteed + before.bonusChance)) * 100;
};

export const changePerfection = (
  amount: number,
  variables: Record<string, number>,
  entity: CraftingEntity,
  progress: ProgressState,
  animations: string[],
  effectTracking: CraftingEffectTracking,
  recipe: CraftingRecipeStats,
  state: CraftingState,
) => {
  amount = interceptCraftingAmount(amount, 'perfection', entity, state, {
    scope: 'resource',
    variables,
    animations,
  });
  if (amount === 0) return;
  let critCount = 0;
  let didCrit = false;
  const perfectionBoost = variables['perfectionBoost'] ?? 0;

  if (amount <= 0) {
    progress.perfection += amount;
    entity.messages.push({
      id: getNextMessageIndex(),
      text: t('{amount}', { amount: formatNumber(amount) }),
      bindPoint: 'perfection',
      color: 'gold',
      lifetime: messageDuration,
    });
  } else {
    const cycleBonus = getCraftingCritCycleBonus(entity, variables.critActionId);
    const overcrit = calculateOvercrit(
      variables['critchance'] + cycleBonus.critchance,
      variables['critmultiplier'],
      (variables['overcrit'] ?? 0) + cycleBonus.overcrit,
      variables['overcritCapBonus'] ?? 0,
      getOvercritChainGrowth(entity),
    );
    amount = Math.floor(amount * overcrit.multiplier);
    if (perfectionBoost) {
      amount = Math.floor(amount * (1 + perfectionBoost / 100));
    }
    critCount = overcrit.critCount;
    didCrit = overcrit.didCrit;

    effectTracking.perfection += amount;

    progress.perfection += amount;
    entity.messages.push({
      id: getNextMessageIndex(),
      text: t('+{amount}{computed_value}', {
        amount: formatNumber(amount),
        computed_value: '!'.repeat(Math.min(critCount + 1, 5)),
      }),
      bindPoint: 'perfection',
      color: 'gold',
      lifetime: messageDuration,
    });
    animations.push('perfection');
  }
  // Notify the active harmony (if any) of this individual bar change. The
  // crafting slice stays harmony-agnostic; each harmony that needs per-bar
  // granularity registers an `onBarChange` callback on its config (#7745).
  fireBarChange('perfection', progress, entity, state);
  // Add crafting log entry
  const perfectChance = getBonusAndChance(progress.perfection, recipe.perfection);
  const critText = didCrit
    ? critCount > 1
      ? t(' (CRIT x{count}!)', { count: critCount })
      : t(' (CRIT!)')
    : '';
  state.craftingLog.push(
    t(
      'Perfection: <perfection>{sign}{amount}{critText}</perfection> (Total: <perfection>{current}/{max}</perfection>, Perfect Chance: <perfection>{chance}%</perfection>)',
      {
        sign: amount > 0 ? '+' : '',
        amount: formatNumber(amount),
        critText,
        current: formatNumber(progress.perfection),
        max: formatNumber(recipe.perfection),
        chance: perfectChance.guaranteed * 100 + Math.floor(perfectChance.bonusChance * 100),
      },
    ),
  );

  // Fired with the post-crit number, so a listener reacts to what the bar
  // actually moved by rather than the pre-roll amount.
  if (amount > 0) {
    fireCraftingTrigger('perfectionGained', entity, state, {
      amount,
      percentGained: percentOfBarGained(amount, progress.perfection, recipe.perfection),
    });

    if (didCrit) {
      fireCraftingTrigger('crit', entity, state, {
        amount,
        percentGained: percentOfBarGained(amount, progress.perfection, recipe.perfection),
      });
    }
  }
};

export const changeCompletion = (
  amount: number,
  variables: Record<string, number>,
  entity: CraftingEntity,
  progress: ProgressState,
  animations: string[],
  effectTracking: CraftingEffectTracking,
  recipe: CraftingRecipeStats,
  state: CraftingState,
  canCrit = true,
) => {
  amount = interceptCraftingAmount(amount, 'completion', entity, state, {
    scope: 'resource',
    variables,
    animations,
  });
  if (amount === 0) return;
  let critCount = 0;
  let didCrit = false;
  const completionBoost = variables['completionBoost'] ?? 0;

  if (amount <= 0) {
    progress.completion += amount;
    entity.messages.push({
      id: getNextMessageIndex(),
      text: t('{amount}', { amount: formatNumber(amount) }),
      bindPoint: 'completion',
      color: 'gold',
      lifetime: messageDuration,
    });
  } else {
    const cycleBonus = canCrit ? getCraftingCritCycleBonus(entity, variables.critActionId) : undefined;
    const overcrit = canCrit
      ? calculateOvercrit(
          variables['critchance'] + (cycleBonus?.critchance ?? 0),
          variables['critmultiplier'],
          (variables['overcrit'] ?? 0) + (cycleBonus?.overcrit ?? 0),
          variables['overcritCapBonus'] ?? 0,
          getOvercritChainGrowth(entity),
        )
      : { multiplier: 1, critCount: 0, didCrit: false };
    amount = Math.floor(amount * overcrit.multiplier);
    if (completionBoost) {
      amount = Math.floor(amount * (1 + completionBoost / 100));
    }
    critCount = overcrit.critCount;
    didCrit = overcrit.didCrit;

    progress.completion += amount;

    effectTracking.completion += amount;

    entity.messages.push({
      id: getNextMessageIndex(),
      text: t('+{amount}{computed_value}', {
        amount: formatNumber(amount),
        computed_value: '!'.repeat(Math.min(critCount + 1, 5)),
      }),
      bindPoint: 'completion',
      color: 'gold',
      lifetime: messageDuration,
    });
    animations.push('completion');
  }

  // Notify the active harmony (if any) of this individual bar change. The
  // crafting slice stays harmony-agnostic; each harmony that needs per-bar
  // granularity registers an `onBarChange` callback on its config (#7745).
  fireBarChange('completion', progress, entity, state);

  // Add crafting log entry
  const critText = didCrit
    ? critCount > 1
      ? t(' (CRIT x{count}!)', { count: critCount })
      : t(' (CRIT!)')
    : '';
  state.craftingLog.push(
    t(
      'Completion: <completion>{sign}{amount}{critText}</completion> (Total: <completion>{current}/{max}</completion>)',
      {
        sign: amount > 0 ? '+' : '',
        amount: formatNumber(amount),
        critText,
        current: formatNumber(progress.completion),
        max: formatNumber(recipe.completion),
      },
    ),
  );

  // Fired with the post-crit number, so a listener reacts to what the bar
  // actually moved by rather than the pre-roll amount.
  if (amount > 0) {
    fireCraftingTrigger('completionGained', entity, state, {
      amount,
      percentGained: percentOfBarGained(amount, progress.completion, recipe.completion),
    });

    if (didCrit) {
      fireCraftingTrigger('crit', entity, state, {
        amount,
        percentGained: percentOfBarGained(amount, progress.perfection, recipe.perfection),
      });
    }
  }
};

export const consumeBuff = (
  buffName: string,
  amount: number,
  entity: CraftingEntity,
  state: CraftingState,
) => {
  amount = Math.floor(amount);

  entity.buffs = entity.buffs.map((e) => ({ ...e }));
  const buff = entity.buffs.find((e) => e.name === buffName);
  let stacksRemoved = 0;
  if (buff && amount > 0) {
    const stacksBefore = buff.stacks;
    buff.stacks -= amount;
    if (buff.stacks <= 0) {
      // Clamp the reported removal to what the buff actually held - a request
      // larger than the current stack count only ever wipes out the stacks
      // that were there.
      stacksRemoved = stacksBefore;
      entity.buffs = entity.buffs.filter((e) => e.name !== buffName);
      entity.inactiveBuffs = [...(entity.inactiveBuffs ?? []), buff];
    } else {
      stacksRemoved = amount;
    }
  }

  entity.messages.push({
    id: getNextMessageIndex(),
    text: t('-{amount} {buffName}', { amount: amount, buffName: buffName }),
    bindPoint: 'buff',
    color: 'gold',
    lifetime: messageDuration,
  });

  // Add crafting log entry for buff consumption
  const remainingBuff = entity.buffs.find((b) => b.name === buffName);
  const remainingStacks = remainingBuff ? remainingBuff.stacks : 0;
  state.craftingLog.push(
    t('{buffName}: <stacks>-{amount}</stacks> (Remaining: <stacks>{remaining}</stacks>)', {
      buffName,
      amount,
      remaining: remainingStacks,
    }),
  );

  // Fires whenever stacks actually decrease, whether the buff drops to zero
  // and disappears or just loses a few stacks. The trigger is keyed on the
  // buff name and split from the gain side so techniques and buffs can
  // listen for one specific buff in one specific direction. `amount` is the
  // positive magnitude of the actual stack loss, clamped to what was held.
  // Fired after the entity copy is updated so a `stackGained` listener that
  // creates a buff recurses through createBuff and fires its own
  // `stackGained`.
  if (stacksRemoved > 0) {
    fireCraftingTrigger(stackLostTrigger(buffName), entity, state, {
      amount: stacksRemoved,
      buffName,
    });
  }
};

export const createBuff = (
  buff: CraftingBuff,
  amount: number,
  entity: CraftingEntity,
  animations: string[],
  state: CraftingState,
) => {
  amount = Math.floor(amount);

  if (amount === 0) {
    return;
  }

  entity.buffs = entity.buffs.map((e) => ({ ...e }));
  entity.inactiveBuffs = entity.inactiveBuffs?.filter((e) => e.name !== buff.name);

  const existing = entity.buffs.find((e) => e.name === buff.name);
  let didGainStacks = false;
  if (existing) {
    if (existing.canStack) {
      existing.stacks += amount;

      if (existing.maxStacks) {
        if (existing.stacks > existing.maxStacks) {
          existing.stacks = existing.maxStacks;
        }
      }
      didGainStacks = true;
    }
  } else {
    const newbuff = { ...buff };
    newbuff.stacks = amount;

    if (newbuff.maxStacks) {
      if (newbuff.stacks > newbuff.maxStacks) {
        newbuff.stacks = newbuff.maxStacks;
      }
    }

    // Give the instance its own state object. The spread above shares whatever
    // the buff DEFINITION carries, so without this a craft's accumulated state
    // would be written back onto the shared definition and leak into the next
    // craft (and into every other holder of the same buff).
    if (buff.initialState || buff.internalState) {
      const seeded: Record<string, number> = { ...(buff.internalState ?? {}) };
      if (buff.initialState) {
        const variables =
          state.recipeStats && state.progressState
            ? getVariablesFromCraftingEntity(entity, state.recipeStats, state.progressState)
            : {};
        for (const [key, expression] of Object.entries(buff.initialState)) {
          seeded[key] = evalExpNoFloor(expression, variables);
        }
      }
      newbuff.internalState = seeded;
    }

    entity.buffs.push(newbuff);
    didGainStacks = true;
  }

  if (didGainStacks && amount > 0) {
    // Fires whenever stacks are added: whether the buff is brand new or the
    // stack count climbed on an already-held, stackable buff. The trigger is
    // keyed on the buff name and split from the loss side so techniques and
    // buffs can target one specific buff in one specific direction. `amount`
    // is the positive magnitude of the gain. Fired after the entity copy is
    // in place so a listener that removes stacks recurses through this same
    // path's neighbour.
    fireCraftingTrigger(stackGainedTrigger(buff.name), entity, state, {
      amount,
      buffName: buff.name,
    });
  }

  if (amount > 0) {
    entity.messages.push({
      id: getNextMessageIndex(),
      text: t('+{amount} {buff_name}', { amount: amount, buff_name: buff.name }),
      bindPoint: 'buff',
      color: 'white',
      lifetime: messageDuration,
    });
    animations.push('buff');

    // Add crafting log entry for buff creation
    const buffInfo = entity.buffs.find((b) => b.name === buff.name);
    const totalStacks = buffInfo ? buffInfo.stacks : amount;
    state.craftingLog.push(
      t('{buffName}: <stacks>+{amount}</stacks> (Total: <stacks>{total}</stacks>)', {
        buffName: buff.name,
        amount,
        total: totalStacks,
      }),
    );
  }
};

export const changePool = (
  amount: number,
  entity: CraftingEntity,
  animations: string[],
  variables: Record<string, number>,
  effectTracking: CraftingEffectTracking,
  recipe: CraftingRecipeStats,
  state: CraftingState,
) => {
  amount = interceptCraftingAmount(amount, 'pool', entity, state, {
    scope: 'resource',
    variables,
    animations,
  });
  if (amount === 0) return;
  // Both triggers below report the Qi that actually moved, measured across the
  // clamp: an action priced at more Qi than is left only ever spends what was
  // there, and a listener paying out per point spent must not be paid for Qi
  // the pool never held.
  const poolBefore = entity.stats.pool;
  const qiBoost = variables['qiBoost'] ?? 0;

  if (amount < 0) {
    effectTracking.poolSpend -= amount;

    entity.stats.pool += amount;
    if (entity.stats.pool < 0) {
      entity.stats.pool = 0;
    }
    entity.messages.push({
      id: getNextMessageIndex(),
      text: t('{amount}', { amount: amount }),
      bindPoint: 'pool',
      color: 'red',
      lifetime: messageDuration,
    });

    state.craftingLog.push(
      t('Pool: <pool>{amount}</pool> (Total: <pool>{total}</pool>)', {
        amount,
        total: entity.stats.pool,
      }),
    );

    fireCraftingTrigger('poolSpent', entity, state, { amount: poolBefore - entity.stats.pool });
  } else {
    const boostedAmount = qiBoost ? Math.floor(amount * (1 + qiBoost / 100)) : amount;
    effectTracking.poolRestore += boostedAmount;

    entity.stats.pool += boostedAmount;
    if (entity.stats.pool > variables.maxpool) {
      entity.stats.pool = variables.maxpool;
    }
    entity.messages.push({
      id: getNextMessageIndex(),
      text: t('+{amount}', { amount: boostedAmount }),
      bindPoint: 'pool',
      color: '#c55ae8',
      lifetime: messageDuration,
    });
    animations.push('pool');

    state.craftingLog.push(
      t('Pool: <pool>+{amount}</pool> (Total: <pool>{total}</pool>)', {
        amount: boostedAmount,
        total: entity.stats.pool,
      }),
    );

    fireCraftingTrigger('poolRestored', entity, state, { amount: entity.stats.pool - poolBefore });
  }
};

export const changeToxicity = (
  amount: number,
  entity: CraftingEntity,
  maxtoxicity: number,
  state: CraftingState,
  variables?: Record<string, number>,
) => {
  amount = interceptCraftingAmount(amount, 'cleanseToxicity', entity, state, {
    scope: 'resource',
    variables,
  });
  if (amount === 0) return;
  if (amount < 0) {
    entity.stats.toxicity -= amount;
    if (entity.stats.toxicity > maxtoxicity) {
      entity.stats.toxicity = maxtoxicity;
    }

    entity.messages.push({
      id: getNextMessageIndex(),
      text: t('{amount}', { amount: amount }),
      bindPoint: 'technique',
      color: 'lime',
      lifetime: messageDuration,
    });

    state.craftingLog.push(
      t('Toxicity Gained: <toxicity>{amount}</toxicity> (Total: <toxicity>{total}</toxicity>)', {
        amount: formatNumber(amount * -1),
        total: entity.stats.toxicity,
      }),
    );
  } else {
    entity.stats.toxicity -= amount;
    if (entity.stats.toxicity < 0) {
      entity.stats.toxicity = 0;
    }

    entity.messages.push({
      id: getNextMessageIndex(),
      text: t('+{amount}', { amount: amount }),
      bindPoint: 'technique',
      color: 'lime',
      lifetime: messageDuration,
    });

    state.craftingLog.push(
      t('Toxicity Cleansed: <toxicity>{amount}</toxicity> (Total: <toxicity>{total}</toxicity>)', {
        amount: formatNumber(amount),
        total: entity.stats.toxicity,
      }),
    );
  }
};
