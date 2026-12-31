import { roundDamageUp } from './roundDamageUp';
import { Buff, BuffEffect } from '../types/buff';
import { CombatEntity } from '../types/entity';
import { evaluateScaling, isMaxHealthBasedScaling } from './evaluateScaling';
import { getTechniqueSlots } from './getTechniqueSlots';
import { describeScaling } from '../components/tooltip/describeScaling';
import { describeTechniqueCondition } from '../components/tooltip/describeTechniqueCondition';
import {
  asAmount,
  asBuff,
  asName,
  asStacks,
  calculateActualNumber,
  scalingBonusSuffix,
} from '../components/tooltip/tooltipUtils';
import { formatNumber } from './formatNumber';
import { shouldHideEffectAuxTooltip } from '../components/tooltip/renderCombatStats';
import { getBuffTooltipConditionVariables } from './tooltipConditionVariables';
import { Scaling } from '../types/stat';

/** Renders a combat buff effect amount with the harmony upgrade delta (X (+Y))
 *  shown when `baseValue` captures the pre-upgrade number. */
const formatCombatAmountWithBonus = (
  amount: Scaling,
  changeNum: number,
  variables: Record<string, number>,
  showUpgradeBonus: boolean,
): string => {
  const rendered = asAmount(changeNum) + scalingBonusSuffix(amount, variables);
  if (!showUpgradeBonus) return rendered;
  const baseValue = amount.baseValue;
  if (baseValue === undefined) return rendered;
  if (baseValue === 0 || amount.value === 0) return rendered;
  const harmonyMultiplier = amount.value / baseValue;
  if (harmonyMultiplier === 1) return rendered;
  const diff = changeNum - changeNum / harmonyMultiplier;
  if (diff === 0) return rendered;
  const sign = diff > 0 ? '+' : '-';
  const flipped = changeNum !== 0 && amount.value !== 0 && changeNum > 0 !== amount.value > 0;
  const negativeIsGood = flipped;
  const isGood = negativeIsGood ? diff < 0 : diff > 0;
  const tag = isGood ? 'good' : 'bad';
  return `${rendered} <${tag}>(${sign}${formatNumber(Math.abs(diff))})</${tag}>`;
};

/**
 * Computes the cumulative thresholds for an incrementally-scaling hit pattern.
 * The first threshold is `base`, and each subsequent interval increases by `increment`.
 * e.g. base=3, increment=3 → [3, 9, 18, 30]
 */
export function computeIncrementalThresholds(
  base: number,
  increment: number,
  count: number,
): number[] {
  const thresholds: number[] = [];
  let current = 0;
  let interval = base;
  for (let i = 0; i < count; i++) {
    current += interval;
    thresholds.push(current);
    interval += increment;
  }
  return thresholds;
}

/**
 * Generates template values for buff effects, populating the templateValues map
 * with resolved values for each effect's placeholders.
 */
export function getBlockValues(
  blockName: string,
  effects: BuffEffect[],
  templateValues: Map<string, string>,
  variables: Record<string, number>,
  entity: CombatEntity,
  addBuff: (buff: Buff, onTarget: boolean) => void,
  displayEnhancement: { value: boolean },
  parentBuff: Buff,
  showUpgradeBonus = true,
): void {
  for (let i = 0; i < effects.length; i++) {
    const effect = effects[i];

    // Per-effect wrapper around the caller's addBuff: skips surfacing a buff
    // aux tooltip when the effect's `hideAuxTooltip` expression is met.
    // Evaluated against the parent buff's condition scope (stacks,
    // internalState, storedValues) so authors can gate the aux tooltip on
    // buff state, the same way `childBuffs.condition` can. issue #8943
    const safeAddBuff = (buff: Buff | undefined, applicationEntity?: CombatEntity) => {
      if (!buff) return;
      const scope = getBuffTooltipConditionVariables(parentBuff, variables);
      if (shouldHideEffectAuxTooltip(effect, scope)) return;
      addBuff(
        applicationEntity && buff.applicationEntity === undefined
          ? { ...buff, applicationEntity }
          : buff,
        false,
      );
    };

    const addTemplateValue = (key: string, value: string) => {
      templateValues.set(`${blockName}.[${i}].${key}`, value);
      templateValues.set(`${blockName}.${effect.kind}.${key}`, value);
      templateValues.set(`[${i}].${key}`, value);
      templateValues.set(`${effect.kind}.${key}`, value);
      templateValues.set(key, value);
      templateValues.set(effect.kind, value);
    };

    if (effect.condition) {
      addTemplateValue(`condition`, describeTechniqueCondition(effect.condition, addBuff) + ' ');
      // The threshold on its own, so an authored tooltip can name the number the
      // condition tests without freezing the one field an upgrade moves. Mirrors
      // the same value the technique renderer exposes.
      const conditionCount =
        effect.condition.kind === 'buff' ||
        effect.condition.kind === 'inventoryItem' ||
        effect.condition.kind === 'condition'
          ? effect.condition.count
          : undefined;
      if (conditionCount !== undefined) {
        addTemplateValue(`condition.count`, formatNumber(conditionCount));
      }
    } else {
      templateValues.set(`${blockName}.[${i}].condition`, '');
    }

    if ('amount' in effect && effect.amount?.multiplier?.buff) {
      safeAddBuff(effect.amount.multiplier.buff);
    }

    switch (effect.kind) {
      case 'damage':
        displayEnhancement.value = true;
        if (effect.amount.buff) {
          safeAddBuff(effect.amount.buff);
        }
        if (effect.hits?.buff) {
          safeAddBuff(effect.hits.buff);
        }

        if (effect.amount.scaling) {
          variables[effect.amount.scaling] = 1;
        }
        if (effect.hits?.scaling) {
          variables[effect.hits.scaling] = 1;
        }

        // Strip the eqn for tooltips by default (matching the `keepEqnForTooltip`
        // flag's opt-in semantics); opt out to show the scaled runtime value.
        const damageScaling =
          !effect.amount.keepEqnForTooltip && effect.amount.eqn
            ? { ...effect.amount, eqn: undefined }
            : effect.amount;

        let baseDamageValue = evaluateScaling(
          { ...damageScaling, multiplier: undefined },
          variables,
          getTechniqueSlots(entity.realm),
          undefined,
          true,
          'combatAmount',
        );

        if (effect.damageType !== 'true' && variables.damageBoost) {
          baseDamageValue *= 1 + variables.damageBoost / 100;
        }

        const damage = Math.max(0, roundDamageUp(baseDamageValue));

        addTemplateValue(`amount.value`, asAmount(effect.amount.value));
        addTemplateValue(`amount`, asAmount(damage) + scalingBonusSuffix(effect.amount, variables));
        addTemplateValue(`amount.percent`, asAmount(`${Math.round(effect.amount.value * 100)}%`));
        addTemplateValue(`amount.scaling`, describeScaling(effect.amount, variables));
        if (effect.hits) {
          const damageHits = Math.max(0, calculateActualNumber(effect.hits, variables, entity));
          addTemplateValue(`hits`, asAmount(damageHits));
          addTemplateValue(`hits.scaling`, describeScaling(effect.hits, variables));
        }
        break;

      case 'damageSelf':
        if (effect.amount.stat === 'power') {
          displayEnhancement.value = true;
        }
        if (effect.amount.scaling) {
          variables[effect.amount.scaling] = 1;
        }
        if (effect.amount.buff) {
          safeAddBuff(effect.amount.buff);
        }

        // Strip the eqn for tooltips by default (matching the `keepEqnForTooltip`
        // flag's opt-in semantics); opt out to show the scaled runtime value.
        const selfDamageScaling =
          !effect.amount.keepEqnForTooltip && effect.amount.eqn
            ? { ...effect.amount, eqn: undefined }
            : effect.amount;

        let baseSelfDamageValue = evaluateScaling(
          selfDamageScaling,
          variables,
          getTechniqueSlots(entity.realm),
          undefined,
          true,
          'combatAmount',
        );

        // Mirror damageSelf.ts runtime gating: only apply damageBoost when
        // the buff has an opponent applier. Issue #10580.
        if (
          effect.damageType !== 'true' &&
          variables.damageBoost &&
          parentBuff.applicationEntity !== undefined
        ) {
          baseSelfDamageValue *= 1 + variables.damageBoost / 100;
        }

        const selfDam = Math.max(0, roundDamageUp(baseSelfDamageValue));

        addTemplateValue(`amount.value`, asAmount(effect.amount.value));
        addTemplateValue(
          `amount`,
          asAmount(selfDam) + scalingBonusSuffix(effect.amount, variables),
        );
        // A percentage reading of the authored value so a maxhp-tagged
        // self-damage can move with any harmony upgrade that touches
        // `amount.value`. Mirrors the `convertSelf` `amount.percent` placeholder.
        if (effect.amount.stat === 'maxhp') {
          addTemplateValue(
            `amount.percent`,
            `<num>${Math.round(effect.amount.value * 100)}%</num>`,
          );
        }
        addTemplateValue(`amount.scaling`, describeScaling(effect.amount, variables));
        break;

      case 'add':
        if (effect.amount.buff) {
          safeAddBuff(effect.amount.buff);
        }
        addTemplateValue(`amount.value`, asAmount(effect.amount.value));
        addTemplateValue(
          `amount`,
          asAmount(calculateActualNumber(effect.amount, variables, entity)) +
            scalingBonusSuffix(effect.amount, variables),
        );
        // A stack-count rendering ("1 stack" / "2 stacks") so an authored tooltip
        // can reference the amount without hardcoding it and still read correctly
        // once a harmony upgrade raises it.
        addTemplateValue(
          `amount.stacks`,
          asStacks(calculateActualNumber(effect.amount, variables, entity)),
        );
        addTemplateValue(`amount.scaling`, describeScaling(effect.amount, variables));
        break;

      case 'heal':
      case 'barrier':
      case 'temporaryHealth':
        if (effect.amount.stat === 'power') {
          displayEnhancement.value = true;
        }
        if (effect.hits?.scaling) {
          variables[effect.hits.scaling] = 1;
        }
        if (effect.amount.buff) {
          safeAddBuff(effect.amount.buff);
        }
        if (effect.hits?.buff) {
          safeAddBuff(effect.hits.buff);
        }

        // `calculateActualNumber` already honors `keepEqnForTooltip`, so passing
        // the raw amount here keeps the opt-in path working while stripping
        // the eqn for tooltips by default.
        let healBarrierAmount = calculateActualNumber(effect.amount, variables, entity, true);
        if (
          effect.kind === 'heal' &&
          effect.affectedByHealingBoost !== false &&
          variables.healingBoost &&
          !isMaxHealthBasedScaling(effect.amount)
        ) {
          healBarrierAmount = Math.floor(healBarrierAmount * (1 + variables.healingBoost / 100));
          // Clamp to 0 to match heal(): a negative healing boost (e.g. Bloom
          // Saturation) must not turn a heal into self-damage.
          if (healBarrierAmount < 0) {
            healBarrierAmount = 0;
          }
        } else if (effect.kind === 'barrier' && variables.barrierBoost) {
          healBarrierAmount = Math.floor(healBarrierAmount * (1 + variables.barrierBoost / 100));
        } else if (effect.kind === 'temporaryHealth' && variables.temphpBoost) {
          healBarrierAmount = Math.floor(healBarrierAmount * (1 + variables.temphpBoost / 100));
        }
        addTemplateValue(`amount.value`, asAmount(effect.amount.value));
        addTemplateValue(
          `amount`,
          formatCombatAmountWithBonus(
            effect.amount,
            Math.max(0, Math.floor(healBarrierAmount)),
            variables,
            showUpgradeBonus,
          ),
        );
        // A percentage reading of an authored fraction (`value: 0.1` → "10%") so
        // an authored tooltip can reference the conversion ratio without
        // hardcoding it. Without this, a harmony that widens the conversion
        // (issue #10606) moves a number the player never sees.
        addTemplateValue(`amount.percent`, `<num>${Math.round(effect.amount.value * 100)}%</num>`);
        addTemplateValue(`amount.scaling`, describeScaling(effect.amount, variables));

        if (effect.hits) {
          addTemplateValue(`hits`, asAmount(calculateActualNumber(effect.hits, variables, entity)));
          addTemplateValue(`hits.scaling`, describeScaling(effect.hits, variables));
        }
        break;

      case 'multiply':
        if (effect.amount.buff) {
          safeAddBuff(effect.amount.buff);
        }
        addTemplateValue(`amount`, asAmount(Math.abs(effect.amount.value) * 100 + '%'));
        break;

      case 'buffSelf':
      case 'consumeSelf':
      case 'buffTarget':
      case 'consumeTarget':
        if (effect.amount.max) {
          addTemplateValue(
            `max`,
            asStacks(calculateActualNumber(effect.amount.max, variables, entity)),
          );
        } else {
          addTemplateValue(`max`, '');
        }
        if (!effect.hideBuff && typeof effect.buff === 'object' && 'name' in effect.buff) {
          safeAddBuff(
            effect.buff,
            effect.kind === 'buffSelf' ? parentBuff.applicationEntity : undefined,
          );
        }
        if (!effect.hideBuff && effect.amount.buff) {
          safeAddBuff(effect.amount.buff);
        }
        addTemplateValue(`amount.value`, asAmount(effect.amount.value));
        addTemplateValue(
          `amount`,
          asStacks(calculateActualNumber(effect.amount, variables, entity)),
        );
        addTemplateValue(`amount.value`, asAmount(effect.amount.value));
        addTemplateValue(`amount.scaling`, describeScaling(effect.amount, variables));
        addTemplateValue(
          `buff`,
          typeof effect.buff === 'string'
            ? asName(effect.buff)
            : 'name' in effect.buff
              ? asBuff(effect.buff)
              : 'the triggering buff',
        );
        break;

      case 'negate':
        break;

      case 'defer':
        getBlockValues(
          blockName,
          effect.effects,
          templateValues,
          variables,
          entity,
          addBuff,
          displayEnhancement,
          parentBuff,
          showUpgradeBonus,
        );
        break;

      case 'merge':
        if (effect.sourceBuff) {
          safeAddBuff(effect.sourceBuff);
          addTemplateValue(`sourceBuff`, asBuff(effect.sourceBuff));
        }
        safeAddBuff(effect.targetBuff);
        addTemplateValue(
          `sourceStacks`,
          asStacks(calculateActualNumber(effect.sourceStacks, variables, entity)),
        );
        addTemplateValue(
          `targetStacks`,
          asStacks(calculateActualNumber(effect.targetStacks, variables, entity)),
        );
        addTemplateValue(`buff`, asBuff(effect.targetBuff));
        addTemplateValue(`targetBuff`, asBuff(effect.targetBuff));
        break;

      case 'convertSelf':
        safeAddBuff(effect.source);
        safeAddBuff(effect.target);
        addTemplateValue(`source`, asBuff(effect.source));
        addTemplateValue(`target`, asBuff(effect.target));
        // A conversion is authored as a fraction of the source buff, so expose
        // both the raw number and the percentage reading an authored tooltip
        // wants ("convert 50% of your Moonlight"). Without these a harmony that
        // widens the conversion has nowhere to show up.
        addTemplateValue(`amount.value`, asAmount(effect.amount.value));
        addTemplateValue(
          `amount`,
          asAmount(calculateActualNumber(effect.amount, variables, entity)),
        );
        addTemplateValue(`amount.percent`, `<num>${Math.round(effect.amount.value * 100)}%</num>`);
        break;

      case 'trigger':
        addTemplateValue(`amount.value`, asAmount(effect.amount.value));
        addTemplateValue(
          `amount`,
          asAmount(calculateActualNumber(effect.amount, variables, entity)),
        );
        addTemplateValue(`amount.scaling`, describeScaling(effect.amount, variables));
        break;

      case 'restoreDroplets':
        addTemplateValue(
          'amount',
          asAmount(calculateActualNumber(effect.amount, variables, entity)),
        );
        if (effect.perCombatLimit !== undefined) {
          addTemplateValue('perCombatLimit', asAmount(effect.perCombatLimit));
        }
        break;

      case 'cleanseToxicity':
        addTemplateValue(
          `amount`,
          formatCombatAmountWithBonus(
            effect.amount,
            Math.abs(calculateActualNumber(effect.amount, variables, entity)),
            variables,
            showUpgradeBonus,
          ),
        );
        addTemplateValue(`amount.scaling`, describeScaling(effect.amount, variables));
        break;

      case 'modifyBuffGroup':
        variables.stacks = 1;
        addTemplateValue(`amount.value`, asAmount(effect.amount.value));
        addTemplateValue(
          `amount`,
          asAmount(calculateActualNumber(effect.amount, variables, entity)),
        );
        addTemplateValue(
          `amount.stacks`,
          asStacks(calculateActualNumber(effect.amount, variables, entity)),
        );
        // Expose the "per stack" suffix (e.g. "per stack of Aspect of Blossom")
        // so the auto-generated tooltip for an Aspect-of-Blossom-style effect
        // matches the other Myriad Genesis Aspects, which already say "per stack".
        addTemplateValue(`amount.scaling`, describeScaling(effect.amount, variables));
        break;

      case 'setState':
        addTemplateValue('value.percent', asAmount(formatNumber(effect.value.value * 100) + '%'));
        if (effect.value.max) {
          addTemplateValue(
            'value.max.percent',
            asAmount(formatNumber(effect.value.max.value * 100) + '%'),
          );
        }
        break;
      case 'repair':
        addTemplateValue(`amount.value`, asAmount(effect.amount.value));
        addTemplateValue(
          `amount`,
          asAmount(calculateActualNumber(effect.amount, variables, entity, true)),
        );
        addTemplateValue(`amount.scaling`, describeScaling(effect.amount, variables));
        break;
    }
  }
}

/**
 * Generates template string for a block of buff effects (without translation).
 * Translation happens at the end in generateBuffTemplate.
 */
export function getBlockTemplate(
  blockName: string,
  effects: BuffEffect[],
  entity: CombatEntity,
): string {
  const templateParts: string[] = [];

  for (let i = 0; i < effects.length; i++) {
    const id = `${blockName}.[${i}]`;
    const effect = effects[i];
    const repetitions =
      'amount' in effect && effect.amount
        ? (effect.amount.multiplier ?? ('hits' in effect ? effect.hits : undefined))
        : undefined;

    if (effect.hidden) {
      continue;
    }

    switch (effect.kind) {
      case 'damage':
        if (repetitions) {
          const damageTypeText = effect.damageType
            ? `<n>${effect.damageType.charAt(0).toUpperCase() + effect.damageType.slice(1)} Damage</n>`
            : 'damage';

          if (repetitions.increment !== undefined && repetitions.scaling && repetitions.value < 1) {
            const base = Math.floor(1 / repetitions.value);
            const thresholds = computeIncrementalThresholds(base, repetitions.increment, 4);
            const thresholdStr = thresholds.map((t) => `<num>${t}</num>`).join(', ');
            templateParts.push(
              `{${id}.condition}deal {${id}.amount} ${damageTypeText}, ${'hits' in effect && effect.hits ? '<num>1</num> additional hit' : '<num>+100%</num> more'} at <num>${base}</num> ${asName(repetitions.scaling)}, each further increment requiring <num>${repetitions.increment}</num> more (${thresholdStr}...)`,
            );
          } else if (repetitions.max && repetitions.scaling && repetitions.value < 1) {
            const mult = Math.floor(1 / repetitions.value);
            const actualMax = Math.floor(repetitions.max.value * mult) - mult;

            if (repetitions.max.value === 2) {
              templateParts.push(
                `{${id}.condition}deal {${id}.amount} ${damageTypeText}, repeated if you have at least ${asAmount(mult)} ${asName(repetitions.scaling)}`,
              );
            } else {
              templateParts.push(
                `{${id}.condition}deal {${id}.amount} ${damageTypeText}, repeating again for every ${asAmount(mult)} ${asName(repetitions.scaling)} you have, up to ${asAmount(actualMax)} ${asName(repetitions.scaling)} (Max ${asAmount(repetitions.max.value)} hits)`,
              );
            }
          } else {
            templateParts.push(
              `{${id}.condition}deal {${id}.amount} ${damageTypeText} {${id}.hits} times{${id}.hits.scaling}`,
            );
          }
        } else {
          const singleDamageTypeText = effect.damageType
            ? `<n>${effect.damageType.charAt(0).toUpperCase() + effect.damageType.slice(1)} Damage</n>`
            : 'damage';
          templateParts.push(
            `{${id}.condition}deal {${id}.amount} ${singleDamageTypeText}{${id}.amount.scaling}`,
          );
        }
        break;

      case 'damageSelf': {
        const damageType = effect.damageType
          ? `<n>${effect.damageType.charAt(0).toUpperCase() + effect.damageType.slice(1)} Damage</n>`
          : 'damage';
        if (effect.amount.stat === 'maxhp') {
          if (effect.amount.divideByStanceLength) {
            templateParts.push(
              effect.damageType === 'true'
                ? `{${id}.condition}lose <num>${Math.floor((effect.amount.value * 100) / getTechniqueSlots(entity.realm))}%</num> health{${id}.amount.scaling} as <n>True Damage</n>`
                : `{${id}.condition}take ${damageType} equal to <num>${Math.floor((effect.amount.value * 100) / getTechniqueSlots(entity.realm))}%</num> of max health{${id}.amount.scaling}`,
            );
          } else {
            templateParts.push(
              effect.damageType === 'true'
                ? `{${id}.condition}lose <num>${formatNumber(effect.amount.value * 100)}%</num> health{${id}.amount.scaling} as <n>True Damage</n>`
                : `{${id}.condition}take ${damageType} equal to <num>${formatNumber(effect.amount.value * 100)}%</num> of max health{${id}.amount.scaling}`,
            );
          }
        } else {
          templateParts.push(
            effect.damageType === 'true'
              ? `{${id}.condition}lose {${id}.amount} health{${id}.amount.scaling} as <n>True Damage</n>`
              : `{${id}.condition}take {${id}.amount} ${damageType}{${id}.amount.scaling}`,
          );
        }
        break;
      }

      case 'heal': {
        const healTarget =
          effect.targeting === 'party'
            ? 'allies '
            : effect.targeting === 'all'
              ? 'self and allies '
              : '';
        if (repetitions) {
          if (repetitions.increment !== undefined && repetitions.scaling && repetitions.value < 1) {
            const base = Math.floor(1 / repetitions.value);
            const thresholds = computeIncrementalThresholds(base, repetitions.increment, 4);
            const thresholdStr = thresholds.map((t) => `<num>${t}</num>`).join(', ');
            templateParts.push(
              `{${id}.condition}heal ${healTarget}for {${id}.amount}{${id}.amount.scaling}, ${'hits' in effect && effect.hits ? '<num>1</num> additional hit' : '<num>+100%</num> more'} at <num>${base}</num> ${asName(repetitions.scaling)}, each further increment requiring <num>${repetitions.increment}</num> more (${thresholdStr}...)`,
            );
          } else if (repetitions.max && repetitions.scaling && repetitions.value < 1) {
            const mult = Math.floor(1 / repetitions.value);
            const actualMax = Math.floor(repetitions.max.value * mult) - mult;

            if (repetitions.max.value === 2) {
              templateParts.push(
                `{${id}.condition}heal ${healTarget}for {${id}.amount}{${id}.amount.scaling}, repeated if you have at least ${asAmount(mult)} ${asName(repetitions.scaling)}`,
              );
            } else {
              templateParts.push(
                `{${id}.condition}heal ${healTarget}for {${id}.amount}{${id}.amount.scaling}, repeating again for every ${asAmount(mult)} ${asName(repetitions.scaling)} you have, up to ${asAmount(actualMax)} ${asName(repetitions.scaling)} (Max ${asAmount(repetitions.max.value)} times)`,
              );
            }
          } else {
            templateParts.push(
              `{${id}.condition}heal ${healTarget}for {${id}.amount}{${id}.amount.scaling} {${id}.hits} times{${id}.hits.scaling}`,
            );
          }
        } else if (effect.amount.stat === 'maxhp') {
          templateParts.push(
            `{${id}.condition}heal ${healTarget}for <num>${formatNumber(effect.amount.value * 100)}%</num> health{${id}.amount.scaling}`,
          );
        } else {
          templateParts.push(
            `{${id}.condition}heal ${healTarget}for {${id}.amount}{${id}.amount.scaling}`,
          );
        }
        break;
      }

      case 'barrier': {
        const barrierVerb =
          effect.targeting === 'party'
            ? 'grant allies'
            : effect.targeting === 'all'
              ? 'grant self and allies'
              : 'gain';
        if (repetitions) {
          if (repetitions.increment !== undefined && repetitions.scaling && repetitions.value < 1) {
            const base = Math.floor(1 / repetitions.value);
            const thresholds = computeIncrementalThresholds(base, repetitions.increment, 4);
            const thresholdStr = thresholds.map((t) => `<num>${t}</num>`).join(', ');
            templateParts.push(
              `{${id}.condition}${barrierVerb} {${id}.amount} barrier{${id}.amount.scaling}, ${'hits' in effect && effect.hits ? '<num>1</num> additional hit' : '<num>+100%</num> more'} at <num>${base}</num> ${asName(repetitions.scaling)}, each further increment requiring <num>${repetitions.increment}</num> more (${thresholdStr}...)`,
            );
          } else if (repetitions.max && repetitions.scaling && repetitions.value < 1) {
            const mult = Math.floor(1 / repetitions.value);
            const actualMax = Math.floor(repetitions.max.value * mult) - mult;

            if (repetitions.max.value === 2) {
              templateParts.push(
                `{${id}.condition}${barrierVerb} {${id}.amount} barrier{${id}.amount.scaling}, repeated if you have at least ${asAmount(mult)} ${asName(repetitions.scaling)}`,
              );
            } else {
              templateParts.push(
                `{${id}.condition}${barrierVerb} {${id}.amount} barrier{${id}.amount.scaling}, repeating again for every ${asAmount(mult)} ${asName(repetitions.scaling)} you have, up to ${asAmount(actualMax)} ${asName(repetitions.scaling)} (Max ${asAmount(repetitions.max.value)} times)`,
              );
            }
          } else {
            templateParts.push(
              `{${id}.condition}${barrierVerb} {${id}.amount} barrier{${id}.amount.scaling} {${id}.hits} times{${id}.hits.scaling}`,
            );
          }
        } else if (effect.amount.stat === 'maxbarrier') {
          templateParts.push(
            `{${id}.condition}${barrierVerb} <num>${Math.floor(effect.amount.value * 100)}%</num> barrier{${id}.amount.scaling}`,
          );
        } else if (effect.amount.stat === 'maxhp') {
          templateParts.push(
            `{${id}.condition}${barrierVerb} <num>${Math.floor(effect.amount.value * 100)}%</num> health as barrier{${id}.amount.scaling}`,
          );
        } else {
          templateParts.push(
            `{${id}.condition}${barrierVerb} {${id}.amount} barrier{${id}.amount.scaling}`,
          );
        }
        break;
      }

      case 'temporaryHealth': {
        const tempHealthVerb =
          effect.targeting === 'party'
            ? 'give allies'
            : effect.targeting === 'all'
              ? 'give self and allies'
              : 'gain';
        if (repetitions) {
          templateParts.push(
            `{${id}.condition}${tempHealthVerb} {${id}.amount} temporary health{${id}.amount.scaling} {${id}.hits} times{${id}.hits.scaling}`,
          );
        } else if (effect.amount.stat === 'maxhp') {
          templateParts.push(
            `{${id}.condition}${tempHealthVerb} <num>${Math.floor(effect.amount.value * 100)}%</num> health as temporary health{${id}.amount.scaling}`,
          );
        } else {
          templateParts.push(
            `{${id}.condition}${tempHealthVerb} {${id}.amount} temporary health{${id}.amount.scaling}`,
          );
        }
        break;
      }

      case 'buffSelf': {
        const buffSelfVerb =
          effect.targeting === 'party'
            ? 'grant allies'
            : effect.targeting === 'all'
              ? 'grant self and allies'
              : 'gain';
        templateParts.push(
          `{${id}.condition}${buffSelfVerb} {${id}.amount} of {${id}.buff}{${id}.amount.scaling}`,
        );
        break;
      }

      case 'consumeSelf': {
        const consumeSelfSuffix =
          effect.targeting === 'party'
            ? ' from allies'
            : effect.targeting === 'all'
              ? ' from self and allies'
              : '';
        templateParts.push(
          `{${id}.condition}remove {${id}.amount} of {${id}.buff}${consumeSelfSuffix}{${id}.amount.scaling}`,
        );
        break;
      }

      case 'buffTarget':
        templateParts.push(
          `{${id}.condition}inflict {${id}.amount} of {${id}.buff}{${id}.amount.scaling}`,
        );
        break;

      case 'consumeTarget':
        templateParts.push(
          `{${id}.condition}remove {${id}.amount} of {${id}.buff} from enemy{${id}.amount.scaling}`,
        );
        break;

      case 'add':
        if (effect.amount.value === 1) {
          templateParts.push(`{${id}.condition}gain a stack{${id}.amount.scaling}`);
        } else if (effect.amount.value === -1) {
          templateParts.push(`{${id}.condition}lose a stack{${id}.amount.scaling}`);
        } else if (effect.amount.value === 0) {
          templateParts.push(``);
        } else if (effect.amount.value > 0) {
          templateParts.push(
            `{${id}.condition}gain {${id}.amount} ${effect.amount.value > 1 ? 'stacks' : 'stack'}{${id}.amount.scaling}`,
          );
        } else {
          templateParts.push(
            `{${id}.condition}lose {${id}.amount} ${effect.amount.value < -1 ? 'stacks' : 'stack'}{${id}.amount.scaling}`,
          );
        }
        break;

      case 'negate':
        templateParts.push(`{${id}.condition}remove all stacks`);
        break;

      case 'multiply':
        if (effect.amount.value === 0.5) {
          templateParts.push(`{${id}.condition}double the stacks`);
        } else if (effect.amount.value === -0.5) {
          templateParts.push(`{${id}.condition}halve the stacks`);
        } else if (effect.amount.value > 0) {
          templateParts.push(`{${id}.condition}increase stacks by {${id}.amount}`);
        } else {
          templateParts.push(`{${id}.condition}reduce stacks by {${id}.amount}`);
        }
        break;

      case 'merge':
        templateParts.push(
          `Every {${id}.sourceStacks} merges into {${id}.targetStacks} {${id}.buff}`,
        );
        break;

      case 'restoreDroplets':
        templateParts.push(`{${id}.condition}restore {${id}.amount} <name>Qi Droplets</name>`);
        break;

      case 'cleanseToxicity':
        if (effect.amount.value > 0) {
          if (effect.amount.stat === 'maxtoxicity') {
            templateParts.push(
              `{${id}.condition}cleanse <num>${Math.floor(effect.amount.value * 100)}%</num> toxicity{${id}.amount.scaling}`,
            );
          } else {
            templateParts.push(
              `{${id}.condition}cleanse {${id}.amount} toxicity{${id}.amount.scaling}`,
            );
          }
        } else {
          if (effect.amount.stat === 'maxtoxicity') {
            templateParts.push(
              `{${id}.condition}gain <num>${Math.floor(effect.amount.value * -100)}%</num> toxicity{${id}.amount.scaling}`,
            );
          } else {
            templateParts.push(
              `{${id}.condition}gain {${id}.amount} toxicity{${id}.amount.scaling}`,
            );
          }
        }
        break;

      case 'modifyBuffGroup': {
        const who = effect.onTarget ? 'your opponent' : 'you';
        const target =
          effect.mode === 'highest'
            ? `the <name>${effect.group}</name> with the most stacks currently on ${who}`
            : effect.mode === 'lowest'
              ? `the <name>${effect.group}</name> with the fewest stacks currently on ${who}`
              : effect.mode === 'random'
                ? `a random <name>${effect.group}</name> buff currently on ${who}`
                : `every <name>${effect.group}</name> buff currently on ${who}`;
        // `amount.scaling` resolves to e.g. " per stack" for the Aspect of
        // Blossom-style "1 per stack of Aspect of Blossom" pattern. Without
        // it the auto-generated tooltip drops the per-source-stack note that
        // every other Myriad Genesis Aspect has.
        templateParts.push(
          `{${id}.condition}add {${id}.amount}{${id}.amount.scaling} to ${target}`,
        );
        break;
      }

      case 'trigger':
        templateParts.push(
          `{${id}.condition}trigger <name>${effect.triggerKey}</name> {${id}.amount} time(s)`,
        );
        break;

      case 'repair': {
        const ruleDesc =
          effect.rule === 'all'
            ? `all <name>${effect.group}s</name>`
            : effect.rule === 'lowestHealth'
              ? `the weakest <name>${effect.group}</name>`
              : `the strongest <name>${effect.group}</name>`;
        const repairTarget =
          effect.targeting === 'party'
            ? ' on allies'
            : effect.targeting === 'all'
              ? ' on self and allies'
              : '';
        templateParts.push(
          `{${id}.condition}repair ${ruleDesc}${repairTarget} by {${id}.amount}{${id}.amount.scaling} health`,
        );
        break;
      }
    }
  }

  return templateParts.join(' and ').trim();
}
