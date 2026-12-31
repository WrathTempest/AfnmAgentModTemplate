import { roundDamageUp } from '../../util/roundDamageUp';
import { evaluateDamageScaling, evaluateScaling, isMaxHealthBasedScaling } from '../../util/evaluateScaling';
import { Buff } from '../../types/buff';
import { Technique, TechniqueEffect } from '../../types/technique';
import { applyTechniqueBoosts } from '../../util/applyTechniqueBoosts';
import {
  asStacks,
  calculateActualNumber,
  asBuff,
  asAmount,
  substituteTemplatePlaceholders,
  parseTooltipLine,
  asName,
  scalingBonusSuffix,
} from './tooltipUtils';
import { CombatEntity } from '../../types/entity';
import { describeTechniqueCondition } from './describeTechniqueCondition';
import { describeScaling } from './describeScaling';
import { getTechniqueSlots } from '../../util/getTechniqueSlots';
import { ReactNode } from 'react';
import { Box, Typography } from '@mui/material';
import { GameTooltipBox } from './GameTooltipBox';
import { TooltipLine } from './TooltipLine';
import { t } from '../../util/translation';
import {
  addEffectMechanicAuxTooltips,
  addDamageTypeAuxTooltips,
  renderUncommonStatTooltips,
  shouldHideEffectAuxTooltip,
} from './renderCombatStats';
import { cloneDeep } from 'lodash';
import {
  CombatStatistic,
  Scaling,
  combatStatToName,
  percentageCombatStats,
  statToName,
} from '../../types/stat';
import { formatNumber } from '../../util/formatNumber';

// Constants for template building (not translated inline - translation happens at the end)
const AND = ' and ';

/**
 * Computes the cumulative thresholds for an incrementally-scaling hit pattern.
 * The first threshold is `base`, and each subsequent interval increases by `increment`.
 * e.g. base=3, increment=3 → [3, 9, 18, 30]
 */
function computeIncrementalThresholds(base: number, increment: number, count: number): number[] {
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

export const describeTechniqueEffects = (
  template: string | undefined,
  effects: TechniqueEffect[],
  triggeredEffects: { trigger: string; effects: TechniqueEffect[] }[],
  entity: CombatEntity,
  addBuff: (buff: Buff, onTarget: boolean) => void,
  variables: Record<string, number>,
  aux: ReactNode[],
  alreadyCreated: Set<string>,
  parentTechnique?: Pick<Technique, 'dropletCost' | 'stanceRestriction'>,
  // When true, returns the template with its {[i].amount} placeholders left
  // unsubstituted (like getBuffTooltipString's rawTemplate mode). The equipment
  // diff needs this for auto-generated technique tooltips so applyTechniqueDiff
  // can tell dynamic effect numbers from hardcoded literals; a custom tooltip
  // already exposes its raw form via getRawTemplate(technique.tooltip).
  rawTemplate = false,
): string => {
  const applyParentBoosts = (amount: number, vars: Record<string, number>, round = Math.floor): number =>
    round(applyTechniqueBoosts(amount, parentTechnique, vars, round).amount);

  const templateValues = new Map<string, string>();

  for (const effect of effects) {
    if (effect.kind === 'trigger') {
      if (effect.triggerTooltip && !alreadyCreated.has('trigger' + effect.triggerKey)) {
        alreadyCreated.add('trigger' + effect.triggerKey);
        aux.push(
          <GameTooltipBox isAux>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <Typography
                sx={{
                  fontSize: '200%',
                  fontWeight: 600,
                }}
              >
                {t(effect.triggerKey)}
              </Typography>
              <TooltipLine>{parseTooltipLine(t(effect.triggerTooltip))}</TooltipLine>
            </Box>
          </GameTooltipBox>,
        );
      }
    }
  }

  addEffectMechanicAuxTooltips(effects, aux, alreadyCreated, variables);
  addDamageTypeAuxTooltips(effects, aux, alreadyCreated);

  const addEffects = (prefix: string, effects: TechniqueEffect[]) => {
    for (let i = 0; i < effects.length; i++) {
      const effect = cloneDeep(effects[i]);
      if ('amount' in effect && effect.amount) {
        effect.amount.eqn = undefined;
        effect.amount.multiplier = undefined;
      }

      // Per-effect wrapper around the caller's addBuff: skips surfacing a buff
      // aux tooltip when the effect's `hideAuxTooltip` expression is met.
      // issue #8943
      const safeAddBuff = (buff: Buff | undefined, onTarget: boolean) => {
        if (!buff) return;
        if (shouldHideEffectAuxTooltip(effect, variables)) return;
        addBuff(buff, onTarget);
      };

      const originalEffect = effects[i];
      if ('amount' in originalEffect && originalEffect.amount?.multiplier?.buff) {
        safeAddBuff(originalEffect.amount.multiplier.buff, false);
      }

      let effectVariables = variables;
      let statChangeStr = '';
      if (effect.statChanges) {
        effectVariables = { ...variables };
        const statChangeDescs: string[] = [];
        for (const stat in effect.statChanges) {
          const statChange = effect.statChanges[stat as keyof typeof effect.statChanges];
          if (statChange) {
            const delta = evaluateScaling(statChange, variables, getTechniqueSlots(entity.realm));
            effectVariables[stat] = (effectVariables[stat] ?? 0) + delta;
            const name = combatStatToName[stat as CombatStatistic];
            const sign = delta >= 0 ? '+' : '';
            const valueStr = `${sign}${formatNumber(delta)}${percentageCombatStats.has(stat as CombatStatistic) ? '%' : ''}`;
            statChangeDescs.push(`<num>${valueStr}</num> <n>${name}</n>`);
          }
        }
        const effectNoun =
          effect.kind === 'damage' || effect.kind === 'damageSelf'
            ? 'damage'
            : effect.kind === 'heal'
              ? 'healing'
              : effect.kind === 'barrier'
                ? 'barrier'
                : effect.kind === 'temporaryHealth'
                  ? 'temporary health'
                  : 'effect';
        statChangeStr = statChangeDescs.length
          ? `. This ${effectNoun} has ${statChangeDescs.join(' and ')}.`
          : '';
        renderUncommonStatTooltips(effect.statChanges, aux, alreadyCreated);
      }

      const addTemplateValue = (key: string, value: string) => {
        templateValues.set(`[${i}].${key}`, value);
        templateValues.set(`${effect.kind}.${key}`, value);
        templateValues.set(key, value);
        templateValues.set(effect.kind, value);

        templateValues.set(`${prefix}.[${i}].${key}`, value);
        templateValues.set(`${prefix}.${effect.kind}.${key}`, value);
        templateValues.set(`${prefix}.${key}`, value);
        templateValues.set(`${prefix}.${effect.kind}`, value);
      };

      if (effect.condition) {
        addTemplateValue(`condition`, describeTechniqueCondition(effect.condition, addBuff) + ' ');
        if (effect.condition.kind === 'buff' || effect.condition.kind === 'inventoryItem') {
          const conditionCount = formatNumber(effect.condition.count);
          templateValues.set(`[${i}].condition.count`, conditionCount);
          templateValues.set(`${prefix}.[${i}].condition.count`, conditionCount);
        }
      } else {
        templateValues.set(`[${i}].condition`, '');
      }

      addTemplateValue('statChanges', statChangeStr);

      const formatAmountWithBonus = (amount: Scaling, currentValue: number): string => {
        const safeValue = Math.max(0, currentValue);
        // Snapshot recorded by applyHarmonyAugment so the tooltip can still see
        // the pre-upgrade authored value after the harmony has mutated the
        // same object. issue #7927: without this, the recipe screen preview
        // tooltip collapses "X (+Y)" into just "X", hiding the harmony bonus.
        const baseValue = (amount as Scaling & { baseValue?: number }).baseValue;
        if (baseValue !== undefined && currentValue > baseValue) {
          const bonus = currentValue - baseValue;
          // Inline the bonus between the <num> tag and the plural expression so
          // the rendered line reads as "2 (+1) stacks" rather than "2 stacks (+1)".
          // The <num>{value}</num> form mirrors asStacks's left half; the suffix
          // is the same plural expression asStacks wraps around it.
          return `<num>${formatNumber(safeValue)}</num> <good>(+${formatNumber(bonus)})</good> [[${safeValue} | 1 : stack | stacks]]`;
        }
        return asStacks(safeValue);
      };

      switch (effect.kind) {
        case 'buffSelf':
          if (effect.amount.buff) {
            safeAddBuff(effect.amount.buff, false);
          }
          if (!effect.hideBuff) {
            safeAddBuff({ ...effect.buff }, false);
          }
          if (effect.amount.max) {
            addTemplateValue(
              `max`,
              asStacks(calculateActualNumber(effect.amount.max, effectVariables, entity)),
            );
          } else {
            addTemplateValue(`max`, '');
          }
          if (effect.amount.scalingMax) {
            addTemplateValue(
              `amount.scalingMax`,
              asStacks(calculateActualNumber(effect.amount.scalingMax, effectVariables, entity)),
            );
          } else {
            addTemplateValue(`amount.scalingMax`, '');
          }
          addTemplateValue(
            `amount`,
            formatAmountWithBonus(
              effect.amount,
              calculateActualNumber(effect.amount, effectVariables, entity),
            ),
          );
          addTemplateValue(`amount.value`, formatNumber(effect.amount.value));
          addTemplateValue(`amount.scaling`, describeScaling(effect.amount, effectVariables));
          addTemplateValue(`buff`, asBuff(effect.buff));
          break;
        case 'consumeSelf':
          if (effect.amount.buff) {
            safeAddBuff(effect.amount.buff, false);
          }
          if (!effect.hideBuff) {
            safeAddBuff({ ...effect.buff }, false);
          }
          if (effect.amount.max) {
            addTemplateValue(
              `max`,
              asStacks(calculateActualNumber(effect.amount.max, effectVariables, entity)),
            );
          } else {
            addTemplateValue(`max`, '');
          }
          if (effect.amount.scalingMax) {
            addTemplateValue(
              `amount.scalingMax`,
              asStacks(calculateActualNumber(effect.amount.scalingMax, effectVariables, entity)),
            );
          } else {
            addTemplateValue(`amount.scalingMax`, '');
          }
          addTemplateValue(
            `amount`,
            formatAmountWithBonus(
              effect.amount,
              calculateActualNumber(effect.amount, effectVariables, entity),
            ),
          );
          addTemplateValue(`amount.value`, formatNumber(effect.amount.value));
          addTemplateValue(`amount.scaling`, describeScaling(effect.amount, effectVariables));
          addTemplateValue(`buff`, asBuff(effect.buff));
          break;
        case 'buffTarget':
          if (effect.amount.buff) {
            safeAddBuff(effect.amount.buff, false);
          }
          if (!effect.hideBuff) {
            safeAddBuff({ ...effect.buff }, true);
          }

          if (effect.amount.max) {
            addTemplateValue(
              `max`,
              asStacks(calculateActualNumber(effect.amount.max, effectVariables, entity)),
            );
          } else {
            addTemplateValue(`max`, '');
          }
          if (effect.amount.scalingMax) {
            addTemplateValue(
              `amount.scalingMax`,
              asStacks(calculateActualNumber(effect.amount.scalingMax, effectVariables, entity)),
            );
          } else {
            addTemplateValue(`amount.scalingMax`, '');
          }

          addTemplateValue(
            `amount`,
            formatAmountWithBonus(
              effect.amount,
              calculateActualNumber(effect.amount, effectVariables, entity),
            ),
          );
          addTemplateValue(`amount.scaling`, describeScaling(effect.amount, effectVariables));
          addTemplateValue(`buff`, asBuff(effect.buff));
          break;
        case 'consumeTarget':
          safeAddBuff({ ...effect.buff }, true);
          if (effect.amount.max) {
            addTemplateValue(
              `max`,
              asStacks(calculateActualNumber(effect.amount.max, effectVariables, entity)),
            );
          } else {
            addTemplateValue(`max`, '');
          }
          if (effect.amount.scalingMax) {
            addTemplateValue(
              `amount.scalingMax`,
              asStacks(calculateActualNumber(effect.amount.scalingMax, effectVariables, entity)),
            );
          } else {
            addTemplateValue(`amount.scalingMax`, '');
          }
          addTemplateValue(
            `amount`,
            formatAmountWithBonus(
              effect.amount,
              calculateActualNumber(effect.amount, effectVariables, entity),
            ),
          );
          addTemplateValue(`amount.scaling`, describeScaling(effect.amount, effectVariables));
          addTemplateValue(`buff`, asBuff(effect.buff));
          break;
        case 'damage':
          if (effect.amount.buff) {
            safeAddBuff(effect.amount.buff, false);
          }
          if (effect.hits?.buff) {
            safeAddBuff(effect.hits.buff, false);
          }
          if (effect.amount.scaling) {
            variables[effect.amount.scaling] = 1;
          }
          if (effect.hits?.scaling) {
            variables[effect.hits.scaling] = 1;
          }

          // Calculate base damage value
          let baseDamageValue = evaluateDamageScaling(
            effect.excludeAdditiveScalingFromTooltip
              ? { ...effect.amount, additiveEqn: undefined }
              : effect.amount,
            effectVariables,
            getTechniqueSlots(entity.realm),
          );

          // Apply damage boost for non-true damage
          if (effect.damageType !== 'true' && effectVariables.damageBoost) {
            baseDamageValue *= 1 + effectVariables.damageBoost / 100;
          }
          baseDamageValue = applyParentBoosts(baseDamageValue, effectVariables, roundDamageUp);

          const damage = Math.max(0, baseDamageValue);

          if (effect.damageType === 'disruption') {
            addTemplateValue(
              'disruption',
              asAmount(damage) + scalingBonusSuffix(effect.amount, effectVariables),
            );
            addTemplateValue(`disruption.scaling`, describeScaling(effect.amount, effectVariables));
          }

          addTemplateValue(
            `amount`,
            asAmount(damage) + scalingBonusSuffix(effect.amount, effectVariables),
          );
          addTemplateValue(`amount.scaling`, describeScaling(effect.amount, effectVariables));
          if (effect.hits) {
            addTemplateValue(
              `hits`,
              asAmount(calculateActualNumber(effect.hits, effectVariables, entity)),
            );
            addTemplateValue(`hits.scaling`, describeScaling(effect.hits, effectVariables));
          }
          break;
        case 'barrier':
        case 'heal':
        case 'temporaryHealth':
          if (effect.amount.buff) {
            safeAddBuff(effect.amount.buff, false);
          }
          if (effect.hits?.buff) {
            safeAddBuff(effect.hits.buff, false);
          }
          // Calculate base amount
          let healBarrierAmount = calculateActualNumber(
            effect.amount,
            effectVariables,
            entity,
            true,
          );
          // Apply healing/barrier/tempHealth boost
          if (
            effect.kind === 'heal' &&
            effectVariables.healingBoost &&
            !isMaxHealthBasedScaling(effect.amount)
          ) {
            healBarrierAmount = Math.floor(
              healBarrierAmount * (1 + effectVariables.healingBoost / 100),
            );
            // A negative healing boost can otherwise drag the displayed heal below zero;
            // clamp to 0 to match the actual heal() behaviour.
            if (healBarrierAmount < 0) {
              healBarrierAmount = 0;
            }
          } else if (effect.kind === 'barrier' && effectVariables.barrierBoost) {
            healBarrierAmount = Math.floor(
              healBarrierAmount * (1 + effectVariables.barrierBoost / 100),
            );
          } else if (effect.kind === 'temporaryHealth' && effectVariables.temphpBoost) {
            healBarrierAmount = Math.floor(
              healBarrierAmount * (1 + effectVariables.temphpBoost / 100),
            );
          }
          healBarrierAmount = Math.max(
            0,
            applyParentBoosts(healBarrierAmount, effectVariables),
          );
          addTemplateValue(
            `amount`,
            asAmount(healBarrierAmount) + scalingBonusSuffix(effect.amount, effectVariables),
          );
          addTemplateValue(`amount.scaling`, describeScaling(effect.amount, effectVariables));
          break;
        case 'damageSelf':
          if (effect.amount.buff) {
            safeAddBuff(effect.amount.buff, false);
          }
          if (effect.amount.scaling) {
            variables[effect.amount.scaling] = 1;
          }

          // Calculate base self-damage value
          let baseSelfDamValue = evaluateDamageScaling(
            effect.amount,
            effectVariables,
            getTechniqueSlots(entity.realm),
          );

          // Apply damage boost for non-true damage
          if (effect.damageType !== 'true' && effectVariables.damageBoost) {
            baseSelfDamValue *= 1 + effectVariables.damageBoost / 100;
          }
          baseSelfDamValue = applyParentBoosts(baseSelfDamValue, effectVariables, roundDamageUp);

          const selfDam = Math.max(0, baseSelfDamValue);

          addTemplateValue(
            `amount`,
            asAmount(selfDam) + scalingBonusSuffix(effect.amount, effectVariables),
          );
          addTemplateValue(`amount.scaling`, describeScaling(effect.amount, effectVariables));
          break;
        case 'convertDefense':
          addTemplateValue('source', asName(combatStatToName[effect.source]));
          addTemplateValue(
            'target',
            asName(combatStatToName[effect.source === 'barrier' ? 'temphp' : 'barrier']),
          );
          addTemplateValue('percent', asAmount(effect.fraction.value * 100));
          addTemplateValue(
            'max',
            asAmount(calculateActualNumber(effect.max, effectVariables, entity, true)),
          );
          addTemplateValue('max.scaling', describeScaling(effect.max, effectVariables));
          break;
        case 'convertSelf':
          if (effect.amount.buff) {
            safeAddBuff(effect.amount.buff, false);
          }
          safeAddBuff({ ...effect.source }, true);
          safeAddBuff({ ...effect.target }, true);
          addTemplateValue(`source`, asBuff(effect.source));
          addTemplateValue(`target`, asBuff(effect.target));
          addTemplateValue(
            `amount`,
            asStacks(Math.max(0, calculateActualNumber(effect.amount, effectVariables, entity))),
          );
          break;
        case 'mergeSelf':
          safeAddBuff({ ...effect.source }, true);
          safeAddBuff({ ...effect.target }, true);
          addTemplateValue(`source`, asBuff(effect.source));
          addTemplateValue(`target`, asBuff(effect.target));
          addTemplateValue(
            `sourceStacks`,
            asStacks(calculateActualNumber(effect.sourceStacks, effectVariables, entity)),
          );
          addTemplateValue(
            `targetStacks`,
            asStacks(calculateActualNumber(effect.targetStacks, effectVariables, entity)),
          );
          if (effect.sourceStacks.max) {
            addTemplateValue(
              `sourceMax`,
              asStacks(calculateActualNumber(effect.sourceStacks.max, effectVariables, entity)),
            );
          }
          if (effect.targetStacks.max) {
            addTemplateValue(
              `targetMax`,
              asStacks(calculateActualNumber(effect.targetStacks.max, effectVariables, entity)),
            );
          }
          break;
        case 'restoreDroplets':
          addTemplateValue(
            'amount',
            asAmount(calculateActualNumber(effect.amount, effectVariables, entity)),
          );
          if (effect.perCombatLimit !== undefined) {
            addTemplateValue('perCombatLimit', asAmount(effect.perCombatLimit));
          }
          break;
        case 'cleanseToxicity':
          addTemplateValue(
            `amount`,
            asAmount(calculateActualNumber(effect.amount, effectVariables, entity)) +
              scalingBonusSuffix(effect.amount, effectVariables),
          );
          addTemplateValue(`amount.scaling`, describeScaling(effect.amount, effectVariables));
          break;
        case 'modifyBuffGroup':
          variables.stacks = 1;
          if (effect.amount.max) {
            addTemplateValue(
              'max',
              asStacks(calculateActualNumber(effect.amount.max, effectVariables, entity)),
            );
          }
          addTemplateValue(
            `amount`,
            asStacks(calculateActualNumber(effect.amount, effectVariables, entity)),
          );
          break;
        case 'trigger': {
          const triggerAmount = calculateActualNumber(effect.amount, effectVariables, entity);
          addTemplateValue(`amount`, asAmount(triggerAmount));
          addTemplateValue(`amount.scaling`, describeScaling(effect.amount, effectVariables));
          addTemplateValue(`amount.times`, `[[${triggerAmount} | 1 : time | times]]`);
          for (const [key, scaling] of Object.entries(effect.context ?? {})) {
            addTemplateValue(
              `context.${key}`,
              asAmount(calculateActualNumber(scaling, effectVariables, entity)),
            );
          }
          break;
        }
        case 'repair':
          addTemplateValue(
            `amount`,
            asAmount(calculateActualNumber(effect.amount, effectVariables, entity, true)),
          );
          addTemplateValue(`amount.scaling`, describeScaling(effect.amount, effectVariables));
          break;
        case 'permanentStatChange':
          addTemplateValue(
            `amount`,
            asAmount(Math.abs(calculateActualNumber(effect.amount, effectVariables, entity))),
          );
          addTemplateValue(`amount.scaling`, describeScaling(effect.amount, effectVariables));
          break;
      }
    }
  };

  addEffects('effect', effects);
  triggeredEffects.forEach((e) => {
    addEffects(`triggered`, e.effects);
    addEffects(`triggered.${e.trigger}`, e.effects);
  });

  if (!template) {
    const templateParts: string[] = [];
    const extraParts: string[] = [];

    for (let i = 0; i < effects.length; i++) {
      const effect = effects[i];
      const repetitions =
        'amount' in effect && effect.amount
          ? (effect.amount.multiplier ?? ('hits' in effect ? effect.hits : undefined))
          : undefined;
      const tpLenBefore = templateParts.length;
      const epLenBefore = extraParts.length;
      switch (effect.kind) {
        case 'buffSelf': {
          if (effect.hideBuff) break;
          const buffSelfVerb =
            effect.targeting === 'party'
              ? 'grant allies'
              : effect.targeting === 'all'
                ? 'grant self and allies'
                : 'gain';
          // Pills apply their stack count via an `isItem` amount; surface the
          // IE bonus on the root "gain N of X" line so the player sees the
          // same scaled count the actual application produces (issue #8618).
          // itemEffectivenessSuffix returns '' for non-isItem / zero-IE
          // amounts, so non-pill paths stay untouched.
          const ieSuffix = scalingBonusSuffix(effect.amount, variables);
          if (repetitions) {
            if (
              repetitions.increment !== undefined &&
              repetitions.scaling &&
              repetitions.value < 1
            ) {
              // Increasing threshold hits (uncapped by default)
              const base = Math.floor(1 / repetitions.value);
              const thresholds = computeIncrementalThresholds(base, repetitions.increment, 4);
              const thresholdStr = thresholds.map((t) => `<num>${t}</num>`).join(', ');
              templateParts.push(
                `{[${i}].condition}${buffSelfVerb} {[${i}].amount} of {[${i}].buff}{[${i}].amount.scaling}, ${'hits' in effect && effect.hits ? '<num>1</num> additional hit' : '<num>+100%</num> more'} at <num>${base}</num> ${asName(repetitions.scaling)}, each further increment requiring <num>${repetitions.increment}</num> more (${thresholdStr}...)${ieSuffix}`,
              );
            } else if (repetitions.max && repetitions.scaling && repetitions.value < 1) {
              const mult = Math.floor(1 / repetitions.value);
              const actualMax = Math.floor(repetitions.max.value * mult) - mult;

              if (repetitions.max.value === 2) {
                templateParts.push(
                  `{[${i}].condition}${buffSelfVerb} {[${i}].amount} of {[${i}].buff}{[${i}].amount.scaling}, repeated if at least ${asAmount(mult)} ${asName(repetitions.scaling)} are present${ieSuffix}`,
                );
              } else {
                templateParts.push(
                  `{[${i}].condition}${buffSelfVerb} {[${i}].amount} of {[${i}].buff}{[${i}].amount.scaling}, repeating again for every ${asAmount(mult)} ${asName(repetitions.scaling)}, up to ${asAmount(actualMax)} ${asName(repetitions.scaling)} (Max ${asAmount(repetitions.max.value)} stacks)${ieSuffix}`,
                );
              }
            } else {
              templateParts.push(
                `{[${i}].condition}${buffSelfVerb} {[${i}].amount} of {[${i}].buff}{[${i}].amount.scaling} {[${i}].hits} times{[${i}].hits.scaling}${ieSuffix}`,
              );
            }
          } else {
            if (!effect.buff.canStack) {
              templateParts.push(`{[${i}].condition}${buffSelfVerb} {[${i}].buff}${ieSuffix}`);
            } else {
              templateParts.push(
                `{[${i}].condition}${buffSelfVerb} {[${i}].amount} of {[${i}].buff}{[${i}].amount.scaling}${ieSuffix}`,
              );
            }
          }

          break;
        }
        case 'consumeSelf': {
          const consumeSelfSuffix =
            effect.targeting === 'party'
              ? ' from allies'
              : effect.targeting === 'all'
                ? ' from self and allies'
                : '';
          if (effect.buff.name === effect.amount.scaling) {
            templateParts.push(
              `{[${i}].condition}remove all stacks of {[${i}].buff}${consumeSelfSuffix}`,
            );
          } else {
            templateParts.push(
              `{[${i}].condition}remove {[${i}].amount} of {[${i}].buff}${consumeSelfSuffix}{[${i}].amount.scaling}`,
            );
          }

          break;
        }
        case 'buffTarget':
          if (effect.hideBuff) break;
          // Mirror buffSelf: pills apply their stack count via an `isItem`
          // amount; surface the IE bonus on the root "inflict N of X" line so
          // the player sees the same scaled count the actual application
          // produces (issue #8618). itemEffectivenessSuffix returns '' for
          // non-isItem / zero-IE amounts, so non-pill paths stay untouched.
          const ieSuffix = scalingBonusSuffix(effect.amount, variables);
          if (repetitions) {
            if (
              repetitions.increment !== undefined &&
              repetitions.scaling &&
              repetitions.value < 1
            ) {
              // Increasing threshold hits (uncapped by default)
              const base = Math.floor(1 / repetitions.value);
              const thresholds = computeIncrementalThresholds(base, repetitions.increment, 4);
              const thresholdStr = thresholds.map((t) => `<num>${t}</num>`).join(', ');
              templateParts.push(
                `{[${i}].condition}inflict {[${i}].amount} of {[${i}].buff}{[${i}].amount.scaling}, ${'hits' in effect && effect.hits ? '<num>1</num> additional hit' : '<num>+100%</num> more'} at <num>${base}</num> ${asName(repetitions.scaling)}, each further increment requiring <num>${repetitions.increment}</num> more (${thresholdStr}...)${ieSuffix}`,
              );
            } else if (repetitions.max && repetitions.scaling && repetitions.value < 1) {
              const mult = Math.floor(1 / repetitions.value);
              const actualMax = Math.floor(repetitions.max.value * mult) - mult;

              if (repetitions.max.value === 2) {
                templateParts.push(
                  `{[${i}].condition}inflict {[${i}].amount} of {[${i}].buff}{[${i}].amount.scaling}, repeated if at least ${asAmount(mult)} ${asName(repetitions.scaling)} are present${ieSuffix}`,
                );
              } else {
                templateParts.push(
                  `{[${i}].condition}inflict {[${i}].amount} of {[${i}].buff}{[${i}].amount.scaling}, repeating again for every ${asAmount(mult)} ${asName(repetitions.scaling)}, up to ${asAmount(actualMax)} ${asName(repetitions.scaling)} (Max ${asAmount(repetitions.max.value)} stacks)${ieSuffix}`,
                );
              }
            } else {
              templateParts.push(
                `{[${i}].condition}inflict {[${i}].amount} of {[${i}].buff}{[${i}].amount.scaling} {[${i}].hits} times{[${i}].hits.scaling}${ieSuffix}`,
              );
            }
          } else {
            if (!effect.buff.canStack) {
              templateParts.push(`{[${i}].condition}inflict {[${i}].buff}${ieSuffix}`);
            } else {
              templateParts.push(
                `{[${i}].condition}inflict {[${i}].amount} of {[${i}].buff}{[${i}].amount.scaling}${ieSuffix}`,
              );
            }
          }
          break;
        case 'consumeTarget':
          if (effect.amount.scaling === `target.${effect.buff.name}`) {
            templateParts.push(`{[${i}].condition}remove all stacks of {[${i}].buff} from enemy`);
          } else {
            templateParts.push(
              `{[${i}].condition}remove {[${i}].amount} of {[${i}].buff} from enemy{[${i}].amount.scaling}`,
            );
          }
          break;
        case 'damage':
          if (repetitions) {
            const damageTypeText = effect.damageType
              ? `<n>${effect.damageType.charAt(0).toUpperCase() + effect.damageType.slice(1)} Damage</n>`
              : 'damage';

            if (
              repetitions.increment !== undefined &&
              repetitions.scaling &&
              repetitions.value < 1
            ) {
              // Increasing threshold hits (uncapped by default)
              const base = Math.floor(1 / repetitions.value);
              const thresholds = computeIncrementalThresholds(base, repetitions.increment, 4);
              const thresholdStr = thresholds.map((t) => `<num>${t}</num>`).join(', ');
              templateParts.push(
                `{[${i}].condition}deal {[${i}].amount} ${damageTypeText}, ${'hits' in effect && effect.hits ? '<num>1</num> additional hit' : '<num>+100%</num> more'} at <num>${base}</num> ${asName(repetitions.scaling)}, each further increment requiring <num>${repetitions.increment}</num> more (${thresholdStr}...)`,
              );
            } else if (repetitions.max && repetitions.scaling && repetitions.value < 1) {
              const mult = Math.floor(1 / repetitions.value);
              const actualMax = Math.floor(repetitions.max.value * mult) - mult;

              if (repetitions.max.value === 2) {
                templateParts.push(
                  `{[${i}].condition}deal {[${i}].amount} ${damageTypeText}, repeated if you have at least ${asAmount(mult)} ${asName(repetitions.scaling)}`,
                );
              } else {
                templateParts.push(
                  `{[${i}].condition}deal {[${i}].amount} ${damageTypeText}, repeating again for every ${asAmount(mult)} ${asName(repetitions.scaling)} you have, up to ${asAmount(actualMax)} ${asName(repetitions.scaling)} (Max ${asAmount(repetitions.max.value)} hits)`,
                );
              }
            } else {
              templateParts.push(
                `{[${i}].condition}deal {[${i}].amount} ${damageTypeText} {[${i}].hits} times{[${i}].hits.scaling}`,
              );
            }
          } else {
            const damageTypeText = effect.damageType
              ? `<n>${effect.damageType.charAt(0).toUpperCase() + effect.damageType.slice(1)} Damage</n>`
              : 'damage';
            templateParts.push(
              `{[${i}].condition}deal {[${i}].amount} ${damageTypeText}{[${i}].amount.scaling}`,
            );
          }
          break;
        case 'barrier': {
          const barrierVerb =
            effect.targeting === 'party'
              ? 'grant allies'
              : effect.targeting === 'all'
                ? 'grant self and allies'
                : 'gain';
          if (repetitions) {
            if (
              repetitions.increment !== undefined &&
              repetitions.scaling &&
              repetitions.value < 1
            ) {
              // Increasing threshold hits (uncapped by default)
              const base = Math.floor(1 / repetitions.value);
              const thresholds = computeIncrementalThresholds(base, repetitions.increment, 4);
              const thresholdStr = thresholds.map((t) => `<num>${t}</num>`).join(', ');
              templateParts.push(
                `{[${i}].condition}${barrierVerb} {[${i}].amount} barrier{[${i}].amount.scaling}, ${'hits' in effect && effect.hits ? '<num>1</num> additional hit' : '<num>+100%</num> more'} at <num>${base}</num> ${asName(repetitions.scaling)}, each further increment requiring <num>${repetitions.increment}</num> more (${thresholdStr}...)`,
              );
            } else if (repetitions.max && repetitions.scaling && repetitions.value < 1) {
              const mult = Math.floor(1 / repetitions.value);
              const actualMax = Math.floor(repetitions.max.value * mult) - mult;

              if (repetitions.max.value === 2) {
                templateParts.push(
                  `{[${i}].condition}${barrierVerb} {[${i}].amount} barrier{[${i}].amount.scaling}, repeated if at least ${asAmount(mult)} ${asName(repetitions.scaling)} are present`,
                );
              } else {
                templateParts.push(
                  `{[${i}].condition}${barrierVerb} {[${i}].amount} barrier{[${i}].amount.scaling}, repeating again for every ${asAmount(mult)} ${asName(repetitions.scaling)}, up to ${asAmount(actualMax)} ${asName(repetitions.scaling)} (Max ${asAmount(repetitions.max.value)} times)`,
                );
              }
            } else {
              templateParts.push(
                `{[${i}].condition}${barrierVerb} {[${i}].amount} barrier{[${i}].amount.scaling} {[${i}].hits} times{[${i}].hits.scaling}`,
              );
            }
          } else if (effect.amount.stat === 'maxbarrier') {
            templateParts.push(
              `{[${i}].condition}${barrierVerb} ${asAmount(`${formatNumber(effect.amount.value * 100)}%`)} barrier{[${i}].amount.scaling}`,
            );
          } else if (effect.amount.stat === 'maxhp') {
            templateParts.push(
              `{[${i}].condition}${barrierVerb} ${asAmount(`${formatNumber(effect.amount.value * 100)}%`)} health as barrier{[${i}].amount.scaling}`,
            );
          } else {
            templateParts.push(
              `{[${i}].condition}${barrierVerb} {[${i}].amount} barrier{[${i}].amount.scaling}`,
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
            if (
              repetitions.increment !== undefined &&
              repetitions.scaling &&
              repetitions.value < 1
            ) {
              // Increasing threshold hits (uncapped by default)
              const base = Math.floor(1 / repetitions.value);
              const thresholds = computeIncrementalThresholds(base, repetitions.increment, 4);
              const thresholdStr = thresholds.map((t) => `<num>${t}</num>`).join(', ');
              templateParts.push(
                `{[${i}].condition}heal ${healTarget}for {[${i}].amount}{[${i}].amount.scaling}, ${'hits' in effect && effect.hits ? '<num>1</num> additional hit' : '<num>+100%</num> more'} at <num>${base}</num> ${asName(repetitions.scaling)}, each further increment requiring <num>${repetitions.increment}</num> more (${thresholdStr}...)`,
              );
            } else if (repetitions.max && repetitions.scaling && repetitions.value < 1) {
              const mult = Math.floor(1 / repetitions.value);
              const actualMax = Math.floor(repetitions.max.value * mult) - mult;

              if (repetitions.max.value === 2) {
                templateParts.push(
                  `{[${i}].condition}heal ${healTarget}for {[${i}].amount}{[${i}].amount.scaling}, repeated if at least ${asAmount(mult)} ${asName(repetitions.scaling)} are present`,
                );
              } else {
                templateParts.push(
                  `{[${i}].condition}heal ${healTarget}for {[${i}].amount}{[${i}].amount.scaling}, repeating again for every ${asAmount(mult)} ${asName(repetitions.scaling)}, up to ${asAmount(actualMax)} ${asName(repetitions.scaling)} (Max ${asAmount(repetitions.max.value)} times)`,
                );
              }
            } else {
              templateParts.push(
                `{[${i}].condition}heal ${healTarget}for {[${i}].amount}{[${i}].amount.scaling} {[${i}].hits} times{[${i}].hits.scaling}`,
              );
            }
          } else if (effect.amount.stat === 'maxhp') {
            templateParts.push(
              `{[${i}].condition}heal ${healTarget}for ${asAmount(`${formatNumber(effect.amount.value * 100)}%`)} health{[${i}].amount.scaling}`,
            );
          } else {
            templateParts.push(
              `{[${i}].condition}heal ${healTarget}for {[${i}].amount}{[${i}].amount.scaling}`,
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
              `{[${i}].condition}${tempHealthVerb} {[${i}].amount} temporary health{[${i}].amount.scaling} {[${i}].hits} times{[${i}].hits.scaling}`,
            );
          } else if (effect.amount.stat === 'maxhp') {
            templateParts.push(
              `{[${i}].condition}${tempHealthVerb} ${asAmount(`${formatNumber(effect.amount.value * 100)}%`)} health as temporary health{[${i}].amount.scaling}`,
            );
          } else {
            templateParts.push(
              `{[${i}].condition}${tempHealthVerb} {[${i}].amount} temporary health{[${i}].amount.scaling}`,
            );
          }
          break;
        }
        case 'damageSelf': {
          const damageType = effect.damageType
            ? `<n>${effect.damageType.charAt(0).toUpperCase() + effect.damageType.slice(1)} Damage</n>`
            : 'damage';
          if (effect.amount.stat === 'maxhp') {
            if (effect.amount.divideByStanceLength) {
              const percent = Math.floor(
                (effect.amount.value * 100) / getTechniqueSlots(entity.realm),
              );
              templateParts.push(
                effect.damageType === 'true'
                  ? `{[${i}].condition}lose <num>${percent}%</num> health{[${i}].amount.scaling} as <n>True Damage</n>`
                  : `{[${i}].condition}take ${damageType} equal to <num>${percent}%</num> of max health{[${i}].amount.scaling}`,
              );
            } else {
              const percent = Math.floor(effect.amount.value * 100);
              templateParts.push(
                effect.damageType === 'true'
                  ? `{[${i}].condition}lose <num>${percent}%</num> health{[${i}].amount.scaling} as <n>True Damage</n>`
                  : `{[${i}].condition}take ${damageType} equal to <num>${percent}%</num> of max health{[${i}].amount.scaling}`,
              );
            }
          } else {
            templateParts.push(
              effect.damageType === 'true'
                ? `{[${i}].condition}lose {[${i}].amount} health{[${i}].amount.scaling} as <n>True Damage</n>`
                : `{[${i}].condition}take {[${i}].amount} ${damageType}{[${i}].amount.scaling}`,
            );
          }
          break;
        }
        case 'convertSelf':
          extraParts.push(`{[${i}].condition}Convert all {[${i}].source} to {[${i}].target}`);
          break;
        case 'convertDefense':
          templateParts.push(
            `{[${i}].condition}convert {[${i}].percent}% of your current {[${i}].source} into an equal amount of {[${i}].target}, up to {[${i}].max}{[${i}].max.scaling}`,
          );
          break;
        case 'mergeSelf':
          templateParts.push(
            effect.sourceStacks.max
              ? `{[${i}].condition}merge up to a maximum of {[${i}].sourceMax} of your {[${i}].source} into {[${i}].target}, gaining {[${i}].targetStacks} for every {[${i}].sourceStacks} merged.`
              : `{[${i}].condition}merge all your {[${i}].source} into {[${i}].target}, gaining {[${i}].targetStacks} for every {[${i}].sourceStacks} merged.`,
          );
          break;
        case 'restoreDroplets':
          templateParts.push(`{[${i}].condition}restore {[${i}].amount} <name>Qi Droplets</name>`);
          break;
        case 'cleanseToxicity':
          if (effect.amount.stat === 'maxtoxicity') {
            templateParts.push(
              `{[${i}].condition}cleanse <num>${Math.floor(effect.amount.value * 100)}%</num> toxicity{[${i}].amount.scaling}`,
            );
          } else {
            templateParts.push(
              `{[${i}].condition}cleanse {[${i}].amount} toxicity{[${i}].amount.scaling}`,
            );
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
          templateParts.push(`{[${i}].condition}add {[${i}].amount} to ${target}`);
          break;
        }
        case 'trigger':
          if (effect.amount.value === 1) {
            templateParts.push(
              `{[${i}].condition}trigger <name>${effect.triggerKey}</name> {[${i}].amount}{[${i}].amount.scaling} time.`,
            );
          } else {
            templateParts.push(
              `{[${i}].condition}trigger <name>${effect.triggerKey}</name> {[${i}].amount}{[${i}].amount.scaling} times.`,
            );
          }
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
            `{[${i}].condition}repair ${ruleDesc}${repairTarget} by {[${i}].amount}{[${i}].amount.scaling} health`,
          );
          break;
        }
        case 'permanentStatChange': {
          const statName = statToName[effect.stat];
          const isNegative = effect.amount.value < 0;
          if (isNegative) {
            templateParts.push(
              `{[${i}].condition}permanently lose {[${i}].amount} <name>${statName}</name>{[${i}].amount.scaling}`,
            );
          } else {
            templateParts.push(
              `{[${i}].condition}permanently gain {[${i}].amount} <name>${statName}</name>{[${i}].amount.scaling}`,
            );
          }
          break;
        }
      }

      if (effect.statChanges) {
        if (templateParts.length > tpLenBefore) {
          templateParts[templateParts.length - 1] += `{[${i}].statChanges}`;
        } else if (extraParts.length > epLenBefore) {
          extraParts[extraParts.length - 1] += `{[${i}].statChanges}`;
        }
      }
    }

    template = templateParts.join(AND).trim();

    if (extraParts.length > 0) {
      if (template.length) {
        template += '. ';
      }
      template += `${extraParts.join('. ')}`;
    }
  }

  // Return the placeholder template unsubstituted when the caller only needs its
  // shape (the equipment diff, to identify which <num> tokens are dynamic).
  if (rawTemplate) {
    return template;
  }

  // Substitute all placeholders to get the fully expanded text
  return substituteTemplatePlaceholders(template, templateValues);
};

/**
 * Computes the raw (unformatted) numeric value for every numeric placeholder
 * produced by describeTechniqueEffects for a given set of effects and
 * variables. Returned keys match the placeholder keys used inside the
 * template ([i].amount, [i].hits, disruption, etc.) so callers can pair up
 * values from two different invocations and compute a numeric diff without
 * having to parse the locale-formatted output of describeTechniqueEffects
 * (e.g. computing the inline damage diff shown in the Reforge Workshop).
 *
 * Mirrors the value-calculation logic in describeTechniqueEffects for
 * every effect kind that produces a numeric placeholder. Values that are
 * not produced by an effect (e.g. stat-change deltas in a statChanges
 * block) are intentionally omitted; only the primary amounts per effect
 * are returned, which is what the inline diff in the Reforge Workshop
 * needs.
 */
export const evaluateTechniqueEffectValues = (
  effects: TechniqueEffect[],
  variables: Record<string, number>,
  entity: CombatEntity,
  parentTechnique?: Pick<Technique, 'dropletCost' | 'stanceRestriction'>,
): Record<string, number> => {
  const applyParentBoosts = (amount: number, vars: Record<string, number>, round = Math.floor): number =>
    round(applyTechniqueBoosts(amount, parentTechnique, vars, round).amount);
  const stanceLength = getTechniqueSlots(entity.realm);
  const values: Record<string, number> = {};

  for (let i = 0; i < effects.length; i++) {
    const effect = cloneDeep(effects[i]);
    if ('amount' in effect && effect.amount) effect.amount.multiplier = undefined;

    // Mirror describeTechniqueEffects: condition.count / condition.percentage
    // are emitted as <num> placeholders on the template (e.g. {[0].condition.count})
    // for buff/inventoryItem/hp conditions. Without surfacing them here the
    // inline diff pass cannot pair the rendered <num> back to a key and
    // silently drops the "(-1)" tag for harmony reductions on threshold counts
    // (e.g. Breaker Mallet's loadCharge reducing Qi Vial required from 3 to 2).
    if (effect.condition) {
      if (effect.condition.kind === 'buff' || effect.condition.kind === 'inventoryItem') {
        values[`[${i}].condition.count`] = effect.condition.count;
        // The raw tooltip template references the whole condition placeholder,
        // so expose its displayed number under that key for equipment diffs too.
        values[`[${i}].condition`] = effect.condition.count;
      } else if (effect.condition.kind === 'hp') {
        values[`[${i}].condition.percentage`] = effect.condition.percentage;
        values[`[${i}].condition`] = effect.condition.percentage;
      } else if (effect.condition.kind === 'chance') {
        values[`[${i}].condition.percentage`] = effect.condition.percentage;
        values[`[${i}].condition`] = effect.condition.percentage;
      }
    }

    if (effect.kind === 'convertDefense') {
      values[`[${i}].percent`] = effect.fraction.value * 100;
      values[`[${i}].max`] = calculateActualNumber(effect.max, variables, entity, true);
      continue;
    }
    if (!('amount' in effect) || !effect.amount) continue;

    switch (effect.kind) {
      case 'damage': {
        if (effect.amount.scaling) variables[effect.amount.scaling] = 1;
        if (effect.hits?.scaling) variables[effect.hits.scaling] = 1;

        let baseDamageValue = evaluateDamageScaling(
          effect.excludeAdditiveScalingFromTooltip
            ? { ...effect.amount, additiveEqn: undefined }
            : effect.amount,
          variables,
          stanceLength,
        );
        if (effect.damageType !== 'true' && variables.damageBoost) {
          baseDamageValue *= 1 + variables.damageBoost / 100;
        }
        baseDamageValue = Math.max(0, applyParentBoosts(baseDamageValue, variables, roundDamageUp));

        if (effect.damageType === 'disruption') {
          values[`[${i}].disruption`] = baseDamageValue;
        }
        values[`[${i}].amount`] = baseDamageValue;
        if (effect.hits) {
          values[`[${i}].hits`] = calculateActualNumber(effect.hits, variables, entity);
        }
        break;
      }
      case 'damageSelf': {
        if (effect.amount.scaling) variables[effect.amount.scaling] = 1;

        let baseSelfDamValue = evaluateDamageScaling(effect.amount, variables, stanceLength);
        if (effect.damageType !== 'true' && variables.damageBoost) {
          baseSelfDamValue *= 1 + variables.damageBoost / 100;
        }
        baseSelfDamValue = Math.max(0, applyParentBoosts(baseSelfDamValue, variables, roundDamageUp));

        values[`[${i}].amount`] = baseSelfDamValue;
        break;
      }
      case 'barrier':
      case 'heal':
      case 'temporaryHealth': {
        let amount = calculateActualNumber(effect.amount, variables, entity, true);
        if (
          effect.kind === 'heal' &&
          variables.healingBoost &&
          !isMaxHealthBasedScaling(effect.amount)
        ) {
          amount = Math.floor(amount * (1 + variables.healingBoost / 100));
          if (amount < 0) amount = 0;
        } else if (effect.kind === 'barrier' && variables.barrierBoost) {
          amount = Math.floor(amount * (1 + variables.barrierBoost / 100));
        } else if (effect.kind === 'temporaryHealth' && variables.temphpBoost) {
          amount = Math.floor(amount * (1 + variables.temphpBoost / 100));
        }
        amount = Math.max(0, applyParentBoosts(amount, variables));
        values[`[${i}].amount`] = amount;
        break;
      }
      case 'buffSelf':
      case 'consumeSelf':
      case 'buffTarget':
      case 'consumeTarget': {
        const stacks = Math.max(0, calculateActualNumber(effect.amount, variables, entity));
        values[`[${i}].amount`] = stacks;
        if (effect.amount.max) {
          values[`[${i}].max`] = calculateActualNumber(effect.amount.max, variables, entity);
        }
        if (effect.amount.scalingMax) {
          values[`[${i}].amount.scalingMax`] = calculateActualNumber(
            effect.amount.scalingMax,
            variables,
            entity,
          );
        }
        break;
      }
      case 'restoreDroplets':
        values[`[${i}].amount`] = calculateActualNumber(effect.amount, variables, entity);
        if (effect.perCombatLimit !== undefined) {
          values[`[${i}].perCombatLimit`] = effect.perCombatLimit;
        }
        break;
      case 'trigger':
        for (const [key, scaling] of Object.entries(effect.context ?? {})) {
          values[`[${i}].context.${key}`] = calculateActualNumber(scaling, variables, entity);
        }
        values[`[${i}].amount`] = calculateActualNumber(effect.amount, variables, entity);
        break;
      case 'cleanseToxicity':
      case 'modifyBuffGroup':
      case 'repair':
      case 'permanentStatChange': {
        values[`[${i}].amount`] = calculateActualNumber(effect.amount, variables, entity);
        break;
      }
    }
  }

  // Mirror the alias keys that describeTechniqueEffects' addTemplateValue registers
  // (kind-based and bare forms) so custom tooltips that reference {damage.amount} /
  // {barrier.amount} rather than the indexed {[0].amount} form still resolve to a
  // value the diff pass can pair against. Effects are walked in order so, as with the
  // display templateValues, a later effect of the same kind wins the shared alias.
  for (let i = 0; i < effects.length; i++) {
    const kind = effects[i].kind;
    for (const key of Object.keys(values)) {
      const match = key.match(/^\[(\d+)\]\.(.+)$/);
      if (!match || Number(match[1]) !== i) continue;
      const suffix = match[2];
      values[`${kind}.${suffix}`] = values[key];
      values[suffix] = values[key];
    }
    if (values[`[${i}].amount`] !== undefined) {
      values[kind] = values[`[${i}].amount`];
    }
  }

  return values;
};

/**
 * Effect kinds whose displayed value the player prefers to be smaller. The
 * inline diff in the Reforge / Sublime Bonuses preview must colour a NEGATIVE
 * delta green for these (it's an improvement), the inverse of the default
 * "more is better" rule that drives damage and healing diffs.
 *
 *   - consumeSelf:  cost the player pays (stacks of a buff, Qi Pool, etc.)
 *   - damageSelf:   self-inflicted damage
 *   - condition.count on a buff / inventoryItem condition: a "need at least N"
 *     threshold the player wants to clear more easily, so fewer required
 *     stacks is a benefit
 */
const NEGATIVE_IS_GOOD_KINDS = new Set<TechniqueEffect['kind']>(['consumeSelf', 'damageSelf']);

/**
 * Returns the set of placeholder keys (in every alias form describeTechniqueEffects
 * emits: indexed {[i].amount}, kind-based {consumeSelf.amount}, bare {amount})
 * whose effect the player wants to be smaller. Used by applyTechniqueDiff to
 * flip the green/red polarity of the inline diff tag so a cost reduction
 * (e.g. Tyrant Bloom Fan S's attune cost 10 → 6 after a forge harmony, issue
 * #8592) renders as "<good>(-4)</good>" instead of "<bad>(-4)</bad>".
 *
 * Mirrors the alias emission in evaluateTechniqueEffectValues so the result
 * can be passed straight into applyTechniqueDiff as its `negativeIsGoodKeys`
 * argument without further key munging.
 */
export const evaluateTechniqueEffectPolarities = (effects: TechniqueEffect[]): Set<string> => {
  const keys = new Set<string>();
  for (let i = 0; i < effects.length; i++) {
    const effect = effects[i];
    const kindMatches = NEGATIVE_IS_GOOD_KINDS.has(effect.kind);

    // Surface condition.count for "need at least N" conditions on any effect
    // kind: lower threshold = easier to satisfy = good. The amount itself
    // follows the effect kind's polarity rule.
    const conditionNegativeIsGood =
      !!effect.condition &&
      (effect.condition.kind === 'buff' || effect.condition.kind === 'inventoryItem');

    if (kindMatches) {
      keys.add(`[${i}].amount`);
      keys.add(`${effect.kind}.amount`);
      keys.add('amount');
      keys.add(effect.kind);
    }
    if (conditionNegativeIsGood) {
      keys.add(`[${i}].condition.count`);
      keys.add('condition.count');
    }
  }
  return keys;
};
