import { CombatEntity, Buff } from '../../types';
import { evaluateCondition } from '../../util/evaluateCondition';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { CurrentCombatState } from '../../types/combat';
import { createLog } from '../utils';
import { executeBuff } from './executeBuffRef';
import { tr, trTag } from '../../util/translation';
import { mutateCombatEntity } from '../../util/mutateCombatEntity';
import { getBuffIndexes } from '../../util/buffIndexes';
import { evaluateScaling } from '../../util/evaluateScaling';

/**
 * Checks if a buff matches the given target string.
 * Matches by name, buffType, or flag.
 */
const buffMatchesTarget = (buff: Buff, target: string): boolean => {
  return buff.name === target || buff.buffType === target || buff.flag === target;
};

/**
 * Applies buff amplifier effects from the entity's existing buffs.
 * This modifies the stack count when matching buffs are created.
 *
 * @param incomingBuff - The buff being created
 * @param amount - The base number of stacks to create
 * @param entity - The entity receiving the buff (whose existing buffs are checked for amplifiers)
 * @param opponent - The opponent entity
 * @param combatState - Current combat state for logging
 * @param parentBuffs - Buffs that triggered this (to prevent loops)
 * @returns The modified stack count after amplification
 */
export const applyBuffAmplifiers = (
  incomingBuff: Buff,
  amount: number,
  entity: CombatEntity,
  opponent: CombatEntity,
  combatState: CurrentCombatState,
  parentBuffs: string[],
  parentPath: string,
): { modifiedAmount: number; wasAmplified: boolean } => {
  const amplifierBuffs = [...getBuffIndexes(entity).buffAmplifier];
  if (amplifierBuffs.length === 0) {
    return { modifiedAmount: amount, wasAmplified: false };
  }

  const path = `${parentPath}.buffAmplify`;
  let modifiedAmount = amount;
  let wasAmplified = false;
  const buffsToRemove: Buff[] = [];
  const entityVariables = getVariablesFromEntity(entity, opponent);

  // Process each buff's buff amplifiers. Snapshot the index list so concurrent
  // mutations from amplifier.effects do not skip later buffs in the iteration.

  for (const buff of amplifierBuffs) {
    if (parentBuffs.includes(buff.name)) {
      continue;
    }

    for (const amplifier of buff.buffAmplifierEffects!) {
      // Check if this amplifier targets the incoming buff
      if (!buffMatchesTarget(incomingBuff, amplifier.target)) {
        continue;
      }

      // Check if amplifier's trigger condition is met
      let shouldAmplify = true;
      if (amplifier.trigger) {
        const variablesWithContext = entityVariables.child({
          amount: modifiedAmount,
          stacks: buff.stacks,
        });
        shouldAmplify = evaluateCondition(amplifier.trigger, variablesWithContext, buff.stacks);
      }

      if (!shouldAmplify) {
        continue;
      }

      // Apply amplifier
      const originalAmount = modifiedAmount;
      const modifierValue =
        typeof amplifier.modifier.value === 'number'
          ? amplifier.modifier.value
          : evaluateScaling(
              amplifier.modifier.value,
              entityVariables.child({
                ...buff.storedValues,
                ...buff.internalState,
                amount: modifiedAmount,
                stacks: buff.stacks,
              }),
              entity.stance.techniques.length,
              undefined,
              false,
              true,
            );
      if (amplifier.modifier.kind === 'add') {
        modifiedAmount = modifiedAmount + modifierValue;
      } else if (amplifier.modifier.kind === 'multiply') {
        modifiedAmount = Math.floor(modifiedAmount * modifierValue);
      }

      if (originalAmount !== modifiedAmount) {
        wasAmplified = true;
        const changeDesc =
          amplifier.modifier.kind === 'add'
            ? `+<num>${modifierValue}</num> stacks`
            : `x<num>${modifierValue}</num>`;
        createLog({
          combatState,
          entity,
          path,
          message: tr(
            `{buffName}: Amplified {incomingBuffName} creation ({changeDesc}: {originalAmount} -> {modifiedAmount})`,
            {
              buffName: trTag('itm', buff.name),
              incomingBuffName: trTag('itm', incomingBuff.name),
              changeDesc,
              originalAmount: `<num>${originalAmount}</num>`,
              modifiedAmount: `<num>${modifiedAmount}</num>`,
            },
          ),
        });
      }

      // Execute additional effects (like consuming stacks of the amplifier buff)
      if (amplifier.effects) {
        executeBuff(
          amplifier.effects,
          buff,
          entity,
          opponent,
          combatState,
          [...parentBuffs, buff.name],
          undefined,
          path,
        );
      }

      // Check if buff was negated (consumed) by its own effects
      const buffStillExists = entity.buffs.find((b) => b === buff);
      if (!buffStillExists || buff.stacks <= 0) {
        buffsToRemove.push(buff);
      }

      // Only process the first matching amplifier per buff
      break;
    }
  }

  // Remove consumed buffs
  if (buffsToRemove.length > 0) {
    mutateCombatEntity(entity, (e) => {
      for (const buff of buffsToRemove) {
        const index = e.buffs.indexOf(buff);
        if (index !== -1) e.buffs.splice(index, 1);
      }
    });
  }

  return { modifiedAmount: Math.max(0, modifiedAmount), wasAmplified };
};
