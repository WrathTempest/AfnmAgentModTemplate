import { roundDamageUp } from '../../util/roundDamageUp';
import { Buff, CombatEntity } from '../../types';
import { evaluateScaling } from '../../util/evaluateScaling';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { CombatVariables } from '../../util/combatVariables';
import { findBuffInstance } from '../../util/findBuffInstance';
import { getTechniqueSlots } from '../../util/getTechniqueSlots';
import { tr, trTag } from '../../util/translation';
import { CurrentCombatState } from '../../types/combat';
import { createLog, getNextMessageId, messageDuration } from '../utils';
import { consumeBuff } from './consumeBuff';
import { executeBuff } from './executeBuffRef';
import { triggerEffects } from './triggerEffects';
import { getBuffIndexes } from '../../util/buffIndexes';
import { mutateCombatEntity } from '../../util/mutateCombatEntity';

/**
 * Applies guardian interception to incoming damage.
 * Guardian buffs with guardianIntercept and positive guardianHp
 * will absorb a percentage of the incoming damage, taking it on their own HP.
 * When a guardian's HP reaches 0, it is permanently destroyed (buff removed).
 *
 * The `target` field on guardianIntercept controls when the guardian intercepts:
 *  - 'all' (default): intercepts at the pre-barrier location (legacy behavior).
 *  - 'healthOnly': intercepts at the post-temp-health location, absorbing a percent
 *    of the damage that would actually reach HP after all other reductions
 *    (barrier, interceptors, damage reduction, temporary health) are applied.
 *
 * This function is invoked twice from dealDamage.ts: once at the pre-barrier
 * location and once after temporary health absorption, with the `modeFilter`
 * parameter selecting which subset of guardians to process. The `subPath`
 * parameter lets the caller tag the log path so the two locations are
 * distinguishable in combat logs.
 */
export const applyGuardianInterception = (
  incomingDamage: number,
  target: CombatEntity,
  source: CombatEntity,
  combatState: CurrentCombatState,
  parentBuffs: string[],
  parentPath: string,
  targetVariables?: CombatVariables,
  modeFilter: 'all' | 'healthOnly' = 'all',
  subPath: string = 'guardian',
): { modifiedDamage: number } => {
  // Snapshot the guardian list since consumeBuff downstream mutates target.buffs.
  const guardianBuffs = [...getBuffIndexes(target).guardian];
  if (guardianBuffs.length === 0) {
    return { modifiedDamage: incomingDamage };
  }

  const path = `${parentPath}.${subPath}`;
  let remainingDamage = incomingDamage;
  const guardiansToDestroy: Buff[] = [];

  const variables = targetVariables ?? getVariablesFromEntity(target, source);

  for (const buff of guardianBuffs) {
    // Filter to the requested mode. 'all' processes guardians whose target is
    // undefined or 'all'; 'healthOnly' processes only those whose target is
    // 'healthOnly'. The 'healthOnly' subset is handled in a separate call
    // after temporary health absorption (see dealDamage.ts).
    const buffTarget = buff.guardianIntercept?.target ?? 'all';
    if (buffTarget !== modeFilter) {
      continue;
    }

    if (!buff.guardianHp || buff.guardianHp <= 0 || parentBuffs.includes(buff.name)) {
      continue;
    }

    // Non-null asserted: the guardian index only contains buffs with guardianIntercept set.
    const totalPercent = evaluateScaling(
      buff.guardianIntercept!.percent,
      variables,
      getTechniqueSlots(target.realm),
    );
    const interceptPercent = totalPercent / 100;

    let interceptedAmount = roundDamageUp(remainingDamage * interceptPercent);

    // Clamp to guardian's remaining HP
    if (interceptedAmount > buff.guardianHp) {
      interceptedAmount = Math.floor(buff.guardianHp);
    }

    if (interceptedAmount <= 0) {
      continue;
    }

    // Apply damage to guardian. The buff is frozen in dev mode, so we go
    // through mutateCombatEntity which re-spreads the buffs array; find the
    // matching buff by uniqueId in the new array to apply the deduction.
    // The local `buff` reference still points at the pre-mutate frozen buff,
    // so we track the post-deduction value separately for downstream reads.
    const newGuardianHp = buff.guardianHp - interceptedAmount;
    mutateCombatEntity(target, (e) => {
      const fresh = findBuffInstance(e.buffs, buff);
      if (fresh) fresh.guardianHp = newGuardianHp;
    });
    remainingDamage -= interceptedAmount;

    // Show damage message on the guardian
    target.messages.push({
      id: getNextMessageId(),
      text: tr('-{damage}', { damage: interceptedAmount }),
      bindPoint: 'buff',
      color: '#d4830b',
      lifetime: messageDuration,
    });

    // Log interception: original → intercepted → remaining
    const damageBeforeIntercept = remainingDamage + interceptedAmount;
    createLog({
      combatState,
      entity: target,
      path,
      message: tr(
        `{buffName}: <num>{original}</num> → intercepted <num>{amount}</num> ({percent}%) → <num>{remaining}</num> remaining. Guardian HP: <num>{hp}</num> / <num>{maxHp}</num>`,
        {
          buffName: trTag('itm', buff.name),
          original: Math.floor(damageBeforeIntercept),
          amount: interceptedAmount,
          percent: `${Math.floor(totalPercent)}`,
          remaining: Math.max(0, Math.floor(remainingDamage)),
          hp: Math.max(0, Math.floor(newGuardianHp)),
          maxHp: Math.floor(buff.guardianMaxHp ?? 0),
        },
      ),
    });

    // Check if guardian is destroyed (use the post-deduction value)
    if (newGuardianHp <= 0) {
      guardiansToDestroy.push(buff);
    }

    if (remainingDamage <= 0) {
      break;
    }
  }

  // Destroy guardians that ran out of HP
  for (const buff of guardiansToDestroy) {
    createLog({
      combatState,
      entity: target,
      path,
      message: tr(`<itm>{buffName}</itm> has been destroyed!`, {
        buffName: buff.name,
      }),
      ...(buff.type === 'weapon' ? { meta: { puppetDeath: buff.name } } : {}),
    });

    target.messages.push({
      id: getNextMessageId(),
      text: tr('{buffName} Destroyed!', { buffName: buff.name }),
      bindPoint: 'buff',
      color: '#ff4444',
      lifetime: messageDuration * 1.5,
    });

    // Fire guardianBroken trigger before consuming so the guardian's own triggered effects can react
    triggerEffects(
      `guardianBroken.${buff.name}`,
      target,
      source,
      combatState,
      [...parentBuffs, buff.name + '-guardianBroken'],
      undefined,
      undefined,
      path,
    );

    if (buff.type === 'weapon') {
      //fire a weapon specific 'guardianDestroyed' trigger so any weapon guardian's destruction can be used as a trigger
      triggerEffects(
        `puppetDestroyed`,
        target,
        source,
        combatState,
        [...parentBuffs, buff.name + '-puppetDestroyed'],
        undefined,
        undefined,
        path,
      );
    }
    //fire a generic 'guardianDestroyed' trigger so any guardian's destruction can be used as a trigger
    triggerEffects(
      `guardianDestroyed`,
      target,
      source,
      combatState,
      [...parentBuffs, buff.name + '-guardianDestroyed'],
      undefined,
      undefined,
      path,
    );

    // Execute any onDestroyed effects declared on the guardian itself. The
    // guardian's owner is the source of the effects and the attacker is the
    // target, matching the direction used by the guardianBroken trigger above.
    if (buff.guardianIntercept?.onDestroyed && buff.guardianIntercept.onDestroyed.length > 0) {
      try {
        executeBuff(
          buff.guardianIntercept.onDestroyed,
          buff,
          target,
          source,
          combatState,
          [...parentBuffs, buff.name + '-onDestroyed'],
          undefined,
          path,
        );
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        console.error(`[applyGuardianInterception] onDestroyed for "${buff.name}" threw:`, e);
        createLog({
          combatState,
          entity: target,
          path,
          message: `[ERROR] ${buff.name} onDestroyed: ${msg}`,
        });
      }
    }

    // Permanently remove the guardian buff
    consumeBuff(
      buff.name,
      9999999999999,
      target,
      source,
      false,
      combatState,
      true,
      [...parentBuffs, buff.name],
      path,
      buff.uniqueId,
      { broken: true },
    );
  }

  return { modifiedDamage: Math.max(0, remainingDamage) };
};
