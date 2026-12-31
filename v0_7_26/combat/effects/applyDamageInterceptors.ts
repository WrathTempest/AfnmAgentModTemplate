import { roundDamageUp } from '../../util/roundDamageUp';
import { CombatEntity, Buff, InterceptorPhase, TechniqueElement } from '../../types';
import { DamageType } from '../../types/DamageType';
import { evalExpNoFloor } from '../../util/evalExpNoFloor';
import { evaluateCondition } from '../../util/evaluateCondition';
import { evaluateScaling } from '../../util/evaluateScaling';
import { CombatVariables } from '../../util/combatVariables';
import { getTechniqueSlots } from '../../util/getTechniqueSlots';
import { formatNumber } from '../../util/formatNumber';
import { tr, trTag } from '../../util/translation';
import { CurrentCombatState } from '../../types/combat';
import { createLog } from '../utils';
import { executeBuff } from './executeBuffRef';
import { mutateCombatEntity } from '../../util/mutateCombatEntity';
import { getBuffIndexes } from '../../util/buffIndexes';
import { findBuffInstance } from '../../util/findBuffInstance';

export const applyDamageInterceptors = (
  incomingDamage: number,
  target: CombatEntity,
  source: CombatEntity,
  combatState: CurrentCombatState,
  parentBuffs: string[],
  targetVariables: CombatVariables,
  parentPath: string,
  phase: InterceptorPhase,
  damageType: DamageType | undefined,
  techniqueElementTypes: TechniqueElement[] = [],
): { modifiedDamage: number } => {
  // Interceptors run before damage is applied. A dead holder must not react to
  // a later hit and revive through its interceptor's triggered healing.
  if (target.stats.hp <= 0) {
    return { modifiedDamage: incomingDamage };
  }
  const interceptorBuffs = [...getBuffIndexes(target).damageIntercept];
  if (interceptorBuffs.length === 0) {
    return { modifiedDamage: incomingDamage };
  }

  const path = `${parentPath}.intercept`;
  incomingDamage = roundDamageUp(incomingDamage);
  let modifiedDamage = incomingDamage;
  const buffsToRemove: Buff[] = [];

  // Process each buff's damage interceptors. Snapshot the index list because
  // executing interceptor effects can mutate target.buffs (and invalidate the
  // index), and we want to iterate the set that was present at entry.

  for (const indexedBuff of interceptorBuffs) {
    // A previous interceptor can consume/remove another buff from this snapshot.
    // Resolve each entry against the live buff list so a removed interceptor
    // cannot still modify damage or fire its effects later in the same hit.
    const buff = findBuffInstance(target.buffs, indexedBuff);
    if (!buff || buff.stacks <= 0) {
      continue;
    }

    if (parentBuffs.includes(buff.name)) {
      continue;
    }

    for (const interceptor of buff.damageInterceptorEffects!.filter(
      (e) => (e.phase ?? 'preBarrier') === phase,
    )) {
      const currentDamage = modifiedDamage;

      if (
        interceptor.techniqueElements &&
        !interceptor.techniqueElements.some((element) => techniqueElementTypes.includes(element))
      ) {
        continue;
      }

      // Check if interceptor's trigger condition is met
      let shouldIntercept = true;
      if (interceptor.trigger) {
        // Interceptor conditions can read the owning buff's internal state
        // (such as a proc cooldown), alongside the current damage value.
        const variablesWithDamage = targetVariables.child({
          ...(buff.internalState ?? {}),
          damage: modifiedDamage,
        });
        shouldIntercept = evaluateCondition(interceptor.trigger, variablesWithDamage, buff.stacks);
      }

      if (!shouldIntercept) {
        continue;
      }

      // Only run on the configured damage types ('normal' = untyped damage)
      if (interceptor.damageTypes && !interceptor.damageTypes.includes(damageType ?? 'normal')) {
        continue;
      }

      // Apply damage modifier
      const { kind } = interceptor.damageModifier;

      if (kind === 'multiply') {
        modifiedDamage = roundDamageUp(modifiedDamage * interceptor.damageModifier.value);
      } else if (kind === 'reduce') {
        let percent = interceptor.damageModifier.percent;
        if (interceptor.damageModifier.percentScaling) {
          percent *= evaluateScaling(
            interceptor.damageModifier.percentScaling,
            targetVariables.child({ damage: modifiedDamage, stacks: buff.stacks }),
            getTechniqueSlots(target.realm),
          );
        }
        const reductionPercent = percent / 100;
        modifiedDamage = roundDamageUp(modifiedDamage * (1 - reductionPercent));
      } else if (kind === 'increase') {
        const percent = evaluateScaling(
          interceptor.damageModifier.percent,
          targetVariables.child({ damage: modifiedDamage, stacks: buff.stacks }),
          getTechniqueSlots(target.realm),
        );
        modifiedDamage += roundDamageUp((modifiedDamage * percent) / 100);
      } else if (kind === 'expression') {
        const variables = targetVariables.child({
          damage: modifiedDamage,
          stacks: buff.stacks,
        });
        modifiedDamage = roundDamageUp(
          evalExpNoFloor(interceptor.damageModifier.expression, variables),
        );
      }

      if (currentDamage !== modifiedDamage) {
        const values = {
          buffName: trTag('itm', buff.name),
          originalDamage: `<num>${formatNumber(currentDamage)}</num>`,
          modifiedDamage: `<num>${formatNumber(modifiedDamage)}</num>`,
        };
        createLog({
          combatState,
          entity: target,
          path,
          message:
            modifiedDamage > currentDamage
              ? tr('{buffName}: Increased damage from {originalDamage} to {modifiedDamage}', values)
              : tr(
                  '{buffName}: Intercepted damage, reduced from {originalDamage} to {modifiedDamage}',
                  values,
                ),
        });
      }

      // Execute additional effects (like consuming the buff or granting other buffs).
      // Expose how much damage this interceptor absorbed so sub-effects can scale
      // off it (e.g. an absorb-and-return shield that re-emits the soaked damage).
      if (interceptor.effects) {
        executeBuff(
          interceptor.effects,
          buff,
          target,
          source,
          combatState,
          [...parentBuffs, buff.name],
          {
            original: {},
            context: {
              absorbed: currentDamage - modifiedDamage,
              incoming: currentDamage,
              remaining: modifiedDamage,
            },
          },
          path,
        );
      }

      // Check if buff was negated (consumed) by its own effects
      const liveBuff = findBuffInstance(target.buffs, indexedBuff);
      if (liveBuff && liveBuff.stacks <= 0) {
        buffsToRemove.push(liveBuff);
      }

      // Only process the first matching interceptor per buff
      break;
    }
  }

  // Remove consumed buffs
  if (buffsToRemove.length > 0) {
    mutateCombatEntity(target, (e) => {
      for (const buff of buffsToRemove) {
        const index = e.buffs.indexOf(buff);
        if (index !== -1) e.buffs.splice(index, 1);
      }
    });
  }

  return { modifiedDamage: Math.max(0, modifiedDamage) };
};
