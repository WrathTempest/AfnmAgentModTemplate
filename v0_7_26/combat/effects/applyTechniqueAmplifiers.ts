import { roundDamageUp } from '../../util/roundDamageUp';
import { CombatEntity, Technique, Buff, TechniqueElement } from '../../types';
import { getTechniqueTypes } from '../../util/techniqueTypes';
import { evaluateCondition } from '../../util/evaluateCondition';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { formatNumber } from '../../util/formatNumber';
import { CurrentCombatState } from '../../types/combat';
import { createLog } from '../utils';
import { executeBuff } from './executeBuffRef';
import { tr, trTag } from '../../util/translation';
import { mutateCombatEntity } from '../../util/mutateCombatEntity';
import { getBuffIndexes } from '../../util/buffIndexes';
import { evaluateScaling } from '../../util/evaluateScaling';
import { flag } from '../../util/flag';
import type { CombatVariables } from '../../util/combatVariables';

export type AmplifierEffectType = 'damage' | 'barrier' | 'heal' | 'tempHealth';

/**
 * Applies technique amplifier effects from the source entity's buffs.
 * This amplifies outgoing damage/barrier/heal before they are applied.
 *
 * @param amount - The base amount to potentially amplify
 * @param source - The entity performing the action (whose buffs are checked)
 * @param target - The target entity
 * @param effectType - The type of effect ('damage', 'barrier', or 'heal')
 * @param combatState - Current combat state for logging
 * @param parentBuffs - Buffs that triggered this (to prevent loops)
 * @param activeTechnique - The technique being executed
 * @returns The modified amount after amplification
 */
export const applyTechniqueAmplifiers = (
  amount: number,
  source: CombatEntity,
  target: CombatEntity,
  effectType: AmplifierEffectType,
  combatState: CurrentCombatState,
  parentBuffs: string[],
  activeTechnique: Technique | undefined,
  parentPath: string,
  scalesOffPower: boolean = true,
  techniqueElementTypes: TechniqueElement[] = activeTechnique
    ? getTechniqueTypes(activeTechnique)
    : [],
): { modifiedAmount: number; wasAmplified: boolean } => {
  const amplifierBuffs = [...getBuffIndexes(source).techniqueAmplifier];
  if (amplifierBuffs.length === 0) {
    return { modifiedAmount: amount, wasAmplified: false };
  }

  const path = `${parentPath}.amplify`;
  let modifiedAmount = amount;
  let wasAmplified = false;
  const buffsToRemove: Buff[] = [];
  let sourceVariables: CombatVariables | undefined;
  let combinedNames: Set<string> | undefined;

  // Process each buff's technique amplifiers. Snapshot the index list so the
  // amplifier's own effects mutating source.buffs does not skip later buffs.

  for (const buff of amplifierBuffs) {
    if (parentBuffs.includes(buff.name) || combinedNames?.has(buff.name)) {
      continue;
    }

    for (const amplifier of buff.techniqueAmplifierEffects!) {
      // Check if this amplifier applies to this effect type
      if (!amplifier.appliesTo.includes(effectType)) {
        continue;
      }
      if (
        amplifier.techniqueElements &&
        !amplifier.techniqueElements.some((element) => techniqueElementTypes.includes(element))
      ) {
        continue;
      }
      if (!scalesOffPower && !amplifier.includeUnscaledDamage) {
        continue;
      }

      // Check if amplifier's trigger condition is met
      sourceVariables ??= getVariablesFromEntity(source, target);
      const variablesWithAmount = sourceVariables.child({
        ...buff.storedValues,
        ...buff.internalState,
        amount: modifiedAmount,
        stacks: buff.stacks,
      });
      let shouldAmplify = true;
      if (amplifier.trigger) {
        shouldAmplify = evaluateCondition(amplifier.trigger, variablesWithAmount, buff.stacks);
      }

      if (!shouldAmplify) {
        continue;
      }

      // Apply amplifier
      const originalAmount = modifiedAmount;
      let multiplier = evaluateScaling(
        amplifier.amplifier,
        variablesWithAmount,
        source.stance.techniques.length,
        undefined,
        false,
        true,
      );
      if (amplifier.additiveAcrossInstances) {
        const count = sourceVariables.get(`instances_${flag(buff.name)}`) ?? 0;
        multiplier = 1 + (multiplier - 1) * count;
        combinedNames ??= new Set();
        combinedNames.add(buff.name);
      }
      modifiedAmount = (effectType === 'damage' ? roundDamageUp : Math.floor)(modifiedAmount * multiplier);

      if (originalAmount !== modifiedAmount) {
        wasAmplified = true;
        const amplifyPercent = Math.round((multiplier - 1) * 100);
        createLog({
          combatState,
          entity: source,
          path,
          message: tr(
            `{buffName}: Amplified {effectType} by {amplifyPercent}% ({originalAmount} -> {modifiedAmount})`,
            {
              buffName: trTag('itm', buff.name),
              effectType,
              amplifyPercent: `<num>${amplifyPercent}</num>`,
              originalAmount: `<num>${formatNumber(originalAmount)}</num>`,
              modifiedAmount: `<num>${formatNumber(modifiedAmount)}</num>`,
            },
          ),
        });
      }

      const amplifierApplied = wasAmplified || (multiplier !== 1 && originalAmount > 0);
      if (amplifierApplied && amplifier.effects) {
        executeBuff(
          amplifier.effects,
          buff,
          source,
          target,
          combatState,
          [...parentBuffs, buff.name],
          {
            original: sourceVariables.asRecord(),
            context: {
              originalAmount,
              modifiedAmount,
            },
          },
          path,
        );
      }

      // Check if buff was negated (consumed) by its own effects
      const buffStillExists = source.buffs.find((b) => b === buff);
      if (!buffStillExists || buff.stacks <= 0) {
        buffsToRemove.push(buff);
      }

      // Only process the first matching amplifier per buff
      break;
    }
  }

  // Remove consumed buffs
  if (buffsToRemove.length > 0) {
    mutateCombatEntity(source, (e) => {
      for (const buff of buffsToRemove) {
        const index = e.buffs.indexOf(buff);
        if (index !== -1) e.buffs.splice(index, 1);
      }
    });
  }

  return { modifiedAmount: Math.max(0, modifiedAmount), wasAmplified };
};
