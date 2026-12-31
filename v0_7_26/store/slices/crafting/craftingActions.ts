import { changeMaxStability } from './changeMaxStability';
import { interceptCraftingAmount } from './craftingInterceptors';
import {
  CraftingBuff,
  CraftingEntity,
  CraftingRecipeStats,
  CraftingTechniqueType,
  CraftingBuffEffect,
  CraftingInterceptableEffectKind,
  CraftingTechniqueEffect,
  CraftingTechnique,
  CraftingPillItem,
  rarityToColour,
  CraftingReagentItem,
  ActionTracking,
  CraftingEffectTracking,
  CraftingState,
  ProgressState,
  CraftingActionResolution,
} from '../../../types';
import { craftingTechniqueTypeToBg } from '../../../types/crafting';
import { stackLostTrigger } from '../../../types/craftingBuff';
import { evaluateScaling } from '../../../util/evaluateScaling';
import { t } from '../../../util/translation';
import {
  changeCompletion,
  changePerfection,
  changeStability,
  changePool,
  createBuff,
  consumeBuff,
  changeToxicity,
} from './craftingEffects';
import { fireCraftingTrigger } from './craftingTriggers';
import { getNextMessageIndex, messageDuration } from './statics';
import { getCraftingVariables, evaluateCondition } from '../../../util/craftingUtils';
import { getActionCost } from '../../../util/getActionCost';
import { getEffectivePillToxicity } from '../../../util/getEffectivePillToxicity';
import { formatNumber } from '../../../util/formatNumber';
import { getToxicityMultiplier } from '../../../util/getResistance';

// PRD (Pseudo-Random Distribution): technique name -> consecutive failure count.
// Resets on session reload. Keeps the long-run success rate equal to the stated
// chance while eliminating streaks in both directions.
const prdFailures = new Map<string, number>();

function prdComputeMeanAttempts(cb: number): number {
  const maxN = Math.ceil(1 / cb);
  let mean = 0;
  let probNotYet = 1;
  for (let n = 1; n <= maxN; n++) {
    const p = Math.min(1, cb * n);
    mean += n * p * probNotYet;
    probNotYet *= 1 - p;
    if (probNotYet < 1e-9) break;
  }
  return mean;
}

function prdBaseChance(c: number): number {
  if (c >= 1) return 1;
  if (c <= 0) return 0;
  const target = 1 / c;
  let lo = 0;
  let hi = c;
  for (let i = 0; i < 64; i++) {
    const mid = (lo + hi) / 2;
    if (prdComputeMeanAttempts(mid) > target) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/**
 * Returns the cumulative effect-tracking record for a buff, creating it on the
 * first touch. Shared so a triggered block books its completion / pool / stability
 * movement against the same bucket the buff's per-action block does.
 */
export const getBuffEffectTracking = (
  buff: CraftingBuff,
  progress: ProgressState,
): CraftingEffectTracking => {
  const buffTracking: CraftingEffectTracking = {
    ...(progress.effectTracking[buff.name] ?? {
      icon: buff.icon,
      background: 'darkgrey',
      completion: 0,
      perfection: 0,
      poolSpend: 0,
      poolRestore: 0,
      stabilitySpend: 0,
      stabilityRestore: 0,
    }),
  };
  progress.effectTracking[buff.name] = buffTracking;
  return buffTracking;
};

/**
 * Runs one block of a crafting buff's effects. Shared by the per-action
 * execution below and by the trigger dispatcher, so a triggered block resolves
 * exactly like an `effects` / `onFusion` block.
 *
 * Several effects rebuild `entity.buffs` with fresh copies, so the live instance
 * is re-resolved after each one and returned at the end; a caller running
 * several blocks in a row must keep operating on what this hands back.
 */
export const executeCraftingBuffEffects = (
  block: CraftingBuffEffect[],
  buff: CraftingBuff,
  entity: CraftingEntity,
  recipe: CraftingRecipeStats,
  progress: ProgressState,
  state: CraftingState,
  variables: Record<string, number>,
  animations: string[],
  buffTracking: CraftingEffectTracking,
  blockName?: string,
): CraftingBuff => {
  if (blockName) {
    state.craftingLog.push(t('<strong>{blockName}</strong>', { blockName }));
  }

  for (const effect of block) {
    // Expose this buff's own internal state to the block's eqns, re-synced each
    // effect so a `setState` earlier in the block is visible to a later one even
    // after the buff instance was replaced by a copy. `stacks` is written last
    // and always wins, matching getActualStat.
    Object.assign(
      variables,
      { roomEffectiveness: 0 },
      buff.additionalVariables,
      buff.internalState,
    );
    variables.stacks = buff.stacks;

    if (effect.condition) {
      if (!evaluateCondition(effect.condition, entity, variables, buff.stacks, progress, state)) {
        state.craftingLog.push(t('Effect condition not met, skipping effect'));
        continue;
      }
    }

    switch (effect.kind) {
      case 'completion':
        let completionAmount = evaluateScaling(effect.amount, variables, 1);
        if (completionAmount < 0 && effect.amount.value > 0) {
          completionAmount = 0;
        }
        changeCompletion(
          completionAmount,
          variables,
          entity,
          progress,
          animations,
          buffTracking,
          recipe,
          state,
          effect.canCrit,
        );
        animations.push('bump');
        break;
      case 'perfection':
        let perfectionAmount = evaluateScaling(effect.amount, variables, 1);
        if (perfectionAmount < 0 && effect.amount.value > 0) {
          perfectionAmount = 0;
        }
        changePerfection(
          perfectionAmount,
          variables,
          entity,
          progress,
          animations,
          buffTracking,
          recipe,
          state,
        );
        animations.push('bump');
        break;
      case 'stability':
        const stabilityAmount = evaluateScaling(effect.amount, variables, 1);
        changeStability(
          stabilityAmount,
          variables,
          entity,
          progress,
          animations,
          buffTracking,
          recipe,
          state,
        );
        animations.push('bump');
        break;
      case 'maxStability':
        const maxStabilityAmount = evaluateScaling(effect.amount, variables, 1);
        changeMaxStability(
          maxStabilityAmount,
          entity,
          progress,
          animations,
          recipe,
          state,
          variables,
        );
        animations.push('bump');
        break;
      case 'pool':
        const poolAmount = evaluateScaling(effect.amount, variables, 1);
        changePool(poolAmount, entity, animations, variables, buffTracking, recipe, state);
        animations.push('bump');
        break;
      case 'negate':
        entity.messages.push({
          id: getNextMessageIndex(),
          text: t('{buff_name} removed', { buff_name: buff.name }),
          bindPoint: 'buff',
          color: 'gold',
          lifetime: messageDuration,
        });
        state.craftingLog.push(t('{buffName}: Buff negated and removed', { buffName: buff.name }));
        const liveNegated = entity.buffs.find((e) => e.name === buff.name);
        const negatedStacks = liveNegated?.stacks ?? 0;
        buff = { ...liveNegated! };
        buff.stacks = 0;
        entity.buffs = entity.buffs.filter((e) => e.name !== buff.name);
        entity.inactiveBuffs = [...(entity.inactiveBuffs ?? []), buff];
        // Negate drops the buff straight to inactiveBuffs without going through
        // consumeBuff, so fire the `stackLost.{name}` trigger here for parity.
        // `amount` is the positive magnitude of the stacks that came off,
        // matching consumeBuff's convention. A listener that adds another
        // buff recurses through createBuff, which fires its own
        // `stackGained` in turn.
        fireCraftingTrigger(stackLostTrigger(buff.name), entity, state, {
          amount: negatedStacks,
          buffName: buff.name,
        });
        break;
      case 'createBuff':
        const newBuffStacks = effect.stacks ? evaluateScaling(effect.stacks, variables, 1) : 1;
        if (newBuffStacks < 0) {
          consumeBuff(effect.buff.name, newBuffStacks * -1, entity, state);
        } else {
          createBuff(effect.buff, newBuffStacks, entity, animations, state);
        }
        buff = entity.buffs.find((e) => e.name === buff.name)! || buff;
        break;
      case 'addStack':
        const toCreate = evaluateScaling(effect.stacks, variables, 1);
        if (toCreate < 0) {
          consumeBuff(buff.name, toCreate * -1, entity, state);
        } else if (toCreate > 0) {
          // A zero gain is skipped rather than logged: a scaled addStack that has
          // not reached its next whole stack yet fires on every action, and
          // "+0 stacks" on each one buries the rest of the log.
          createBuff(buff, toCreate, entity, animations, state);
          const buffInfo = entity.buffs.find((b) => b.name === buff.name);
          const totalStacks = buffInfo ? buffInfo.stacks : toCreate;
          state.craftingLog.push(
            t('{buffName}: <stacks>+{amount}</stacks> (Total: <stacks>{total}</stacks>)', {
              buffName: buff.name,
              amount: toCreate,
              total: totalStacks,
            }),
          );
        }
        buff = entity.buffs.find((e) => e.name === buff.name) ?? buff;
        break;
      case 'changeToxicity':
        const toxicityAmount = evaluateScaling(effect.amount, variables, 1);
        changeToxicity(toxicityAmount, entity, variables.maxtoxicity, state, variables);
        break;
      case 'modifyBuffGroup': {
        const amount = evaluateScaling(effect.amount, variables, 1);
        const allMatchingBuffs = entity.buffs.filter(
          (b) => b.buffType === effect.group || b.name === effect.group,
        );
        let matchingBuffs = allMatchingBuffs;
        if (effect.mode === 'highest' && allMatchingBuffs.length > 0) {
          matchingBuffs = [allMatchingBuffs.reduce((a, b) => (a.stacks >= b.stacks ? a : b))];
        } else if (effect.mode === 'lowest' && allMatchingBuffs.length > 0) {
          matchingBuffs = [allMatchingBuffs.reduce((a, b) => (a.stacks <= b.stacks ? a : b))];
        } else if (effect.mode === 'random' && allMatchingBuffs.length > 0) {
          const randomIndex = Math.floor(Math.random() * allMatchingBuffs.length);
          matchingBuffs = [allMatchingBuffs[randomIndex]];
        }
        for (const match of matchingBuffs) {
          if (amount < 0) {
            consumeBuff(match.name, Math.abs(amount), entity, state);
          } else {
            createBuff(match, amount, entity, animations, state);
          }
        }
        buff = entity.buffs.find((e) => e.name === buff.name) ?? buff;
        break;
      }
      case 'setState': {
        const stateValue = evaluateScaling(effect.value, variables, 1, undefined, undefined, true);
        // Write to the entity's live instance, not to `buff`: an earlier effect
        // in this block may have replaced it, and the buff DEFINITION object is
        // spread straight into the entity by createBuff, so build a fresh state
        // object every time rather than mutating a shared one.
        const live = entity.buffs.find((e) => e.name === buff.name);
        if (live) {
          const nextState = { ...(live.internalState ?? {}) };
          nextState[effect.key] =
            effect.mode === 'add' ? (nextState[effect.key] ?? 0) + stateValue : stateValue;
          if (effect.keys) {
            for (let key of effect.keys) {
              nextState[key] =
                effect.mode === 'add' ? (nextState[effect.key] ?? 0) + stateValue : stateValue;
            }
          }
          live.internalState = nextState;
          variables[effect.key] = nextState[effect.key];
          if (effect.keys) {
            for (let key in effect.keys) {
              variables[key] = nextState[key];
            }
          }
          buff = live;
          state.craftingLog.push(
            t('{buffName}: {key} is now <info>{value}</info>', {
              buffName: buff.name,
              key: effect.key,
              value: formatNumber(nextState[effect.key]),
            }),
          );
          if (effect.keys) {
            for (let key in effect.keys) {
              state.craftingLog.push(
                t('{buffName}: {key} is now <info>{value}</info>', {
                  buffName: buff.name,
                  key,
                  value: formatNumber(nextState[key]),
                }),
              );
            }
          }
        }
        break;
      }
    }
  }

  return buff;
};

export const doExecuteBuff = (
  buff: CraftingBuff,
  entity: CraftingEntity,
  recipe: CraftingRecipeStats,
  progress: ProgressState,
  state: CraftingState,
  techniqueType: CraftingTechniqueType,
) => {
  const variables = getCraftingVariables(entity, recipe, progress);

  buff.animations = [...(buff.animations ?? [])];
  const animations = buff.animations;

  // Add crafting log entry for buff execution
  state.craftingLog.push(
    t(
      '<br/><strong>Executing Buff: {buffName} (<stacks>{stacks}</stacks> [[{stacks} | 1 : stack | stacks]])</strong>',
      {
        buffName: buff.name,
        stacks: buff.stacks,
      },
    ),
  );

  const buffTracking = getBuffEffectTracking(buff, progress);

  const executeEffectBlock = (block: CraftingBuffEffect[], blockName?: string) => {
    buff = executeCraftingBuffEffects(
      block,
      buff,
      entity,
      recipe,
      progress,
      state,
      variables,
      animations,
      buffTracking,
      blockName,
    );
  };

  if (techniqueType === 'fusion' && buff.onFusion?.length) {
    executeEffectBlock(buff.onFusion, t('Fusion Effects'));
  }
  if (techniqueType === 'refine' && buff.onRefine?.length) {
    executeEffectBlock(buff.onRefine, t('Refine Effects'));
  }
  if (techniqueType === 'support' && buff.onSupport?.length) {
    executeEffectBlock(buff.onSupport, t('Support Effects'));
  }
  if (techniqueType === 'stabilize' && buff.onStabilize?.length) {
    executeEffectBlock(buff.onStabilize, t('Stabilize Effects'));
  }

  if (buff.effects?.length) {
    executeEffectBlock(buff.effects, t('Any Action effects'));
  }
};

export const executeCraftingStartBuffEffects = (
  entity: CraftingEntity,
  recipe: CraftingRecipeStats,
  progress: ProgressState,
  state: CraftingState,
) => {
  for (const buff of entity.buffs) {
    if (!buff.onCraftingStartEffects?.length) continue;

    const variables = getCraftingVariables(entity, recipe, progress);
    const animations = (buff.animations = [...(buff.animations ?? [])]);
    const buffTracking = getBuffEffectTracking(buff, progress);

    state.craftingLog.push(
      t(
        '<br/><strong>Executing Buff: {buffName} (<stacks>{stacks}</stacks> [[{stacks} | 1 : stack | stacks]])</strong>',
        {
          buffName: buff.name,
          stacks: buff.stacks,
        },
      ),
    );

    executeCraftingBuffEffects(
      buff.onCraftingStartEffects,
      buff,
      entity,
      recipe,
      progress,
      state,
      variables,
      animations,
      buffTracking,
      t('Crafting Start Effects'),
    );
  }
};

export const doExecuteTechniqueEffect = (
  effect: CraftingTechniqueEffect,
  entity: CraftingEntity,
  recipe: CraftingRecipeStats,
  progress: ProgressState,
  state: CraftingState,
  variables: Record<string, number>,
  animations: string[],
  effectTracking: CraftingEffectTracking,
  allowInterceptors = false,
  techniqueType?: CraftingTechniqueType,
) => {
  if (effect.condition) {
    if (!evaluateCondition(effect.condition, entity, variables, 0, progress, state)) {
      return;
    }
  } // No need to announce applying effect, just show the result

  const interceptAmount = (amount: number, kind: CraftingInterceptableEffectKind): number =>
    allowInterceptors
      ? interceptCraftingAmount(amount, kind, entity, state, {
          scope: 'technique',
          variables,
          animations,
          techniqueType,
        })
      : amount;

  switch (effect.kind) {
    case 'completion':
      let completionAmount = evaluateScaling(effect.amount, variables, 1);
      if (completionAmount < 0 && effect.amount.value > 0) {
        completionAmount = 0;
      }
      completionAmount = interceptAmount(completionAmount, effect.kind);
      changeCompletion(
        completionAmount,
        variables,
        entity,
        progress,
        animations,
        effectTracking,
        recipe,
        state,
        effect.canCrit,
      );
      break;
    case 'perfection':
      let perfectionAmount = evaluateScaling(effect.amount, variables, 1);
      if (perfectionAmount < 0 && effect.amount.value > 0) {
        perfectionAmount = 0;
      }
      perfectionAmount = interceptAmount(perfectionAmount, effect.kind);
      changePerfection(
        perfectionAmount,
        variables,
        entity,
        progress,
        animations,
        effectTracking,
        recipe,
        state,
      );
      break;
    case 'stability':
      const stabilityAmount = interceptAmount(
        evaluateScaling(effect.amount, variables, 1),
        effect.kind,
      );
      changeStability(
        stabilityAmount,
        variables,
        entity,
        progress,
        animations,
        effectTracking,
        recipe,
        state,
      );
      break;
    case 'maxStability':
      const maxStabilityAmount = interceptAmount(
        evaluateScaling(effect.amount, variables, 1),
        effect.kind,
      );
      changeMaxStability(
        maxStabilityAmount,
        entity,
        progress,
        animations,
        recipe,
        state,
        variables,
      );
      animations.push('bump');
      break;
    case 'pool':
      const poolAmount = interceptAmount(evaluateScaling(effect.amount, variables, 1), effect.kind);
      changePool(poolAmount, entity, animations, variables, effectTracking, recipe, state);
      break;
    case 'createBuff':
      const buffStacks = effect.stacks ? evaluateScaling(effect.stacks, variables, 1) : 1;
      createBuff(effect.buff, buffStacks, entity, animations, state);
      break;
    case 'consumeBuff':
      const consumeStacks = evaluateScaling(effect.stacks, variables, 1);
      consumeBuff(effect.buff.name, consumeStacks, entity, state);
      break;
    case 'cleanseToxicity':
      const toxAmount = interceptAmount(evaluateScaling(effect.amount, variables, 1), effect.kind);
      changeToxicity(toxAmount, entity, state.player!.stats.maxtoxicity, state, variables);
      break;
    case 'modifyBuffGroup': {
      const amount = evaluateScaling(effect.amount, variables, 1);
      const allMatchingBuffs = entity.buffs.filter(
        (buff) => buff.buffType === effect.group || buff.name === effect.group,
      );
      let matchingBuffs = allMatchingBuffs;
      if (effect.mode === 'highest' && allMatchingBuffs.length > 0) {
        matchingBuffs = [allMatchingBuffs.reduce((a, b) => (a.stacks >= b.stacks ? a : b))];
      } else if (effect.mode === 'lowest' && allMatchingBuffs.length > 0) {
        matchingBuffs = [allMatchingBuffs.reduce((a, b) => (a.stacks <= b.stacks ? a : b))];
      } else if (effect.mode === 'random' && allMatchingBuffs.length > 0) {
        const randomIndex = Math.floor(Math.random() * allMatchingBuffs.length);
        matchingBuffs = [allMatchingBuffs[randomIndex]];
      }
      for (const buff of matchingBuffs) {
        if (amount < 0) {
          consumeBuff(buff.name, Math.abs(amount), entity, state);
        } else {
          createBuff(buff, amount, entity, animations, state);
        }
      }
      break;
    }
  }
};

export const doExecuteTechnique = (
  technique: CraftingTechnique,
  entity: CraftingEntity,
  recipe: CraftingRecipeStats,
  progress: ProgressState,
  state: CraftingState,
): CraftingActionResolution => {
  const critActionId = (progress.critActionSerial ?? 0) + 1;
  progress.critActionSerial = critActionId;
  let variables = getCraftingVariables(entity, recipe, progress);
  variables.critActionId = critActionId;

  entity.animations = [...(entity.animations ?? [])];
  const animations = entity.animations;

  // Add crafting log entry with current step for technique use
  state.craftingLog.push(
    t('<br/><hr/><br/><strong>Step {step}: Used {techniqueName}</strong>', {
      step: progress.step + 1,
      techniqueName: technique.name,
    }),
  );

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

  const actionTracking: ActionTracking = {
    ...(progress.actionTracking[technique.name] ?? {
      name: technique.name,
      count: 0,
      chanceTrials: 0,
      chanceSuccesses: 0,
      attempts: [],
    }),
  };
  actionTracking.count++;
  progress.actionTracking[technique.name] = actionTracking;

  const conditionEffects = recipe.conditionType.conditionEffects[progress.condition].effects;

  if (technique.toxicityCost) {
    entity.stats = { ...entity.stats };
    entity.stats.toxicity += technique.toxicityCost;
    // Log toxicity cost with the new value
    state.craftingLog.push(
      t('Toxicity: <toxicity>+{amount}</toxicity> (Total: <toxicity>{total}</toxicity>)', {
        amount: technique.toxicityCost,
        total: entity.stats.toxicity,
      }),
    );
  }

  if (technique.dropletCost) {
    // Charge Qi Droplets up front, mirroring combat (and the pool/toxicity
    // costs above): usability is gated by canUseAction, so by the time we
    // execute the player already had enough droplets.
    entity.stats = { ...entity.stats };
    entity.stats.qiDroplets = Math.max(0, (entity.stats.qiDroplets ?? 0) - technique.dropletCost);
    state.craftingLog.push(
      t('Qi Droplets: <info>-{amount}</info> (Remaining: <info>{total}</info>)', {
        amount: technique.dropletCost,
        total: entity.stats.qiDroplets,
      }),
    );
  }

  if (technique.buffCost) {
    // Log buff cost with new value
    consumeBuff(technique.buffCost.buff.name, technique.buffCost.amount, entity, state);
    const remainingBuff = entity.buffs.find((b) => b.name === technique.buffCost?.buff.name);
    const remainingStacks = remainingBuff ? remainingBuff.stacks : 0;
    state.craftingLog.push(
      t('{buffName}: <stacks>-{amount}</stacks> (Remaining: <stacks>{remaining}</stacks>)', {
        buffName: technique.buffCost.buff.name,
        amount: technique.buffCost.amount,
        remaining: remainingStacks,
      }),
    );
  }

  let successChance = technique.successChance + (variables.successChanceBonus || 0);
  conditionEffects.forEach((e) => {
    if (e.kind === 'chance') {
      successChance += e.bonus;
    }
  });

  variables = getCraftingVariables(entity, recipe, progress);
  variables.critActionId = critActionId;

  if (technique.mastery) {
    state.craftingLog.push(t('<br/><strong>Executing Mastery Effects</strong>'));
    for (const mastery of technique.mastery) {
      if (
        mastery.condition &&
        !evaluateCondition(mastery.condition, entity, variables, 0, progress, state)
      ) {
        continue;
      }

      switch (mastery.kind) {
        case 'control':
          variables.control *= 1 + mastery.percentage / 100;
          state.craftingLog.push(
            t('Control + {percentage}% (Increased to <info>{value})</info>', {
              percentage: mastery.percentage,
              value: variables.control.toFixed(2),
            }),
          );
          break;
        case 'intensity':
          variables.intensity *= 1 + mastery.percentage / 100;
          state.craftingLog.push(
            t('Intensity + {percentage}% (Increased to <info>{value})</info>', {
              percentage: mastery.percentage,
              value: variables.intensity.toFixed(2),
            }),
          );
          break;
        case 'critchance':
          variables.critchance += mastery.percentage;
          state.craftingLog.push(
            t('Crit Chance + {percentage}% (Increased to <info>{value})</info>', {
              percentage: mastery.percentage,
              value: variables.critchance.toFixed(2),
            }),
          );
          break;
        case 'critmultiplier':
          variables.critmultiplier += mastery.percentage;
          state.craftingLog.push(
            t('Crit Multiplier + {percentage}% (Increased to <info>{value})</info>', {
              percentage: mastery.percentage,
              value: variables.critmultiplier.toFixed(2),
            }),
          );
          break;
        case 'effect':
          for (const effect of mastery.effects) {
            doExecuteTechniqueEffect(
              effect,
              entity,
              recipe,
              progress,
              state,
              variables,
              animations,
              effectTracking,
              true,
              technique.type,
            );
          }
          break;
      }
    }
  }

  variables = getCraftingVariables(entity, recipe, progress);
  variables.critActionId = critActionId;

  // Mastery effects resolve before the action's pool and stability costs.
  // In particular, an effect mastery can grant an Energising buff that is
  // explicitly active for this action as well as the next one.
  const actionCost = getActionCost(technique, entity, recipe, progress, variables);

  if (actionCost.poolCost > 0) {
    changePool(-actionCost.poolCost, entity, animations, variables, effectTracking, recipe, state);
  }

  if (actionCost.stabilityCost > 0) {
    // Log stability cost with new value
    changeStability(
      -technique.stabilityCost,
      variables,
      entity,
      progress,
      animations,
      effectTracking,
      recipe,
      state,
      actionCost.stabilityCost,
    );
  }

  // Only log success chance if it's not 100%
  if (successChance < 1) {
    const clampedChance = Math.min(1, Math.max(0, successChance));
    const failures = prdFailures.get(technique.name) ?? 0;
    const cb = prdBaseChance(clampedChance);
    const effectiveChance = Math.min(1, cb * (failures + 1));
    const roll = Math.random();
    const statedPct = Math.round(clampedChance * 100);
    const effectivePct = Math.min(100, Math.round(effectiveChance * 100));
    const rollPct = Math.floor(roll * 100);
    state.craftingLog.push(
      t(
        'Success Check: Roll under <roll>{stated}%</roll> (PRD: <roll>{chance}%</roll>, Rolled: <roll>{roll}%</roll>)',
        {
          stated: statedPct,
          chance: effectivePct,
          roll: rollPct,
        },
      ),
    );

    actionTracking.chanceTrials++;

    if (roll >= effectiveChance) {
      prdFailures.set(technique.name, failures + 1);
      actionTracking.attempts = [...actionTracking.attempts, { p: clampedChance, success: false }];
      entity.messages.push({
        id: getNextMessageIndex(),
        text: technique.name + ' failed',
        bindPoint: 'technique',
        color: '#ff5842',
        lifetime: messageDuration,
      });
      technique.currentCooldown = technique.cooldown;
      entity.animations = [...entity.animations, 'failedAction'];
      // Log technique failure
      state.craftingLog.push(t('<b><bad>Failed!</bad></b>'));

      fireCraftingTrigger('actionFailed', entity, state, {});
      fireCraftingTrigger('actionResolved', entity, state, {
        isRefinement: technique.type === 'refine' ? 1 : 0,
        succeeded: 0,
      });

      return { ...actionCost, succeeded: false };
    }

    prdFailures.delete(technique.name);
    actionTracking.attempts = [...actionTracking.attempts, { p: clampedChance, success: true }];
    actionTracking.chanceSuccesses++;

    // Log technique success if there was a chance to fail
    state.craftingLog.push(t('<b><success>Success!</success></b>'));
  }

  variables = getCraftingVariables(entity, recipe, progress);
  variables.critActionId = critActionId;

  if (technique.mastery) {
    for (const mastery of technique.mastery) {
      if (
        mastery.condition &&
        !evaluateCondition(mastery.condition, entity, variables, 0, progress, state)
      ) {
        continue;
      }

      switch (mastery.kind) {
        case 'control':
          variables.control *= 1 + mastery.percentage / 100;
          break;
        case 'intensity':
          variables.intensity *= 1 + mastery.percentage / 100;
          break;
        case 'critchance':
          variables.critchance += mastery.percentage;
          break;
        case 'critmultiplier':
          variables.critmultiplier += mastery.percentage;
          break;
      }
    }
  }

  if (technique.type === 'refine') variables.critchance += variables.refinementCritChance ?? 0;
  state.craftingLog.push(t('<br/><strong>Executing Technique Effects</strong>'));
  for (const effect of technique.effects) {
    doExecuteTechniqueEffect(
      effect,
      entity,
      recipe,
      progress,
      state,
      variables,
      animations,
      effectTracking,
      true,
      technique.type,
    );
  }

  entity.messages.push({
    id: getNextMessageIndex(),
    text: technique.name,
    bindPoint: 'technique',
    color: 'white',
    lifetime: messageDuration,
  });
  entity.animations = [...entity.animations, 'bump'];
  technique.currentCooldown = technique.cooldown;
  fireCraftingTrigger('actionResolved', entity, state, {
    isRefinement: technique.type === 'refine' ? 1 : 0,
    succeeded: 1,
  });
  return { ...actionCost, succeeded: true };
};

export const doConsumePill = (
  pill: CraftingPillItem | CraftingReagentItem,
  entity: CraftingEntity,
  recipe: CraftingRecipeStats,
  progress: ProgressState,
  state: CraftingState,
) => {
  const variables = getCraftingVariables(entity, recipe, progress);

  entity.animations = [...(entity.animations ?? [])];
  const animations = entity.animations;

  // Add crafting log entry for pill consumption - more concise header with step and condition
  state.craftingLog.push(
    t('<br/><strong>Step {step}: Consumed Pill: {pillName}</strong>', {
      step: progress.step + 1,
      pillName: pill.name,
    }),
  );

  const effectTracking: CraftingEffectTracking = {
    ...(progress.effectTracking[pill.name] ?? {
      icon: pill.icon,
      background: rarityToColour[pill.rarity],
      completion: 0,
      perfection: 0,
      poolSpend: 0,
      poolRestore: 0,
      stabilitySpend: 0,
      stabilityRestore: 0,
    }),
  };
  progress.effectTracking[pill.name] = effectTracking;

  const pillTracking = progress.pillTracking[pill.name] ?? 0;
  progress.pillTracking[pill.name] = pillTracking + 1;

  // Log toxicity increase with new value
  const toxMultiplier = getToxicityMultiplier(variables.resistance);
  const toxicity =
    pill.toxicity > 0
      ? Math.max(1, Math.floor(getEffectivePillToxicity(pill, entity.realm, toxMultiplier)))
      : 0;
  entity.stats = { ...entity.stats };
  entity.stats.toxicity += toxicity;
  state.craftingLog.push(
    t('Toxicity: <toxicity>+{amount}</toxicity> (Total: <toxicity>{total}</toxicity>)', {
      amount: toxicity,
      total: entity.stats.toxicity,
    }),
  );

  for (const effect of pill.effects) {
    if (effect.condition) {
      if (!evaluateCondition(effect.condition, entity, variables, 0, progress, state)) {
        state.craftingLog.push(t('<red>Effect condition not met, skipping effect</red>'));
        continue;
      }
    }
    switch (effect.kind) {
      case 'completion':
        const completionAmount = evaluateScaling(effect.amount, variables, 1);
        changeCompletion(
          completionAmount,
          variables,
          entity,
          progress,
          animations,
          effectTracking,
          recipe,
          state,
        );
        break;
      case 'perfection':
        const perfectionAmount = evaluateScaling(effect.amount, variables, 1);
        changePerfection(
          perfectionAmount,
          variables,
          entity,
          progress,
          animations,
          effectTracking,
          recipe,
          state,
        );
        break;
      case 'stability':
        const stabilityAmount = evaluateScaling(effect.amount, variables, 1);
        changeStability(
          stabilityAmount,
          variables,
          entity,
          progress,
          animations,
          effectTracking,
          recipe,
          state,
        );
        break;
      case 'pool':
        const poolAmount = evaluateScaling(effect.amount, variables, 1);
        changePool(poolAmount, entity, animations, variables, effectTracking, recipe, state);
        break;
      case 'createBuff':
        const buffStacks = effect.stacks ? evaluateScaling(effect.stacks, variables, 1) : 1;
        createBuff(
          pill.kind === 'pill' ? { ...effect.buff, buffType: 'Pill' } : effect.buff,
          buffStacks,
          entity,
          animations,
          state,
        );
        break;
      case 'consumeBuff':
        const consumeStacks = evaluateScaling(effect.stacks, variables, 1);
        consumeBuff(effect.buff.name, consumeStacks, entity, state);
        break;
    }
  }

  entity.messages.push({
    id: getNextMessageIndex(),
    text: pill.name,
    bindPoint: 'technique',
    color: 'white',
    lifetime: messageDuration,
  });
};
