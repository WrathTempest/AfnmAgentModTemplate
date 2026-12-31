import { Buff, CombatEntity } from '../../types';
import { formatNumber } from '../../util/formatNumber';
import type { Translatable } from '../../types/translatable';
import { tr, trConcat, trTag } from '../../util/translation';
import { CurrentCombatState } from '../../types/combat';
import { createLog, getNextMessageId, messageDuration } from '../utils';
import { triggerEffects } from './triggerEffects';
import { mutateCombatEntity } from '../../util/mutateCombatEntity';
import { getBuffIndexes, withBuffIndexPatch } from '../../util/buffIndexes';

export const consumeBuff = (
  buffName: Translatable,
  amount: number,
  entity: CombatEntity,
  opponent: CombatEntity,
  silent: boolean,
  combatState: CurrentCombatState,
  isNegate: boolean | undefined,
  parentBuffs: string[],
  parentPath: string,
  uniqueId?: string,
  options?: { instant?: boolean; broken?: boolean },
) => {
  amount = Math.floor(amount);

  if (amount <= 0) {
    createLog({
      combatState,
      entity,
      path: `${parentPath}.consumeBuff`,
      message: tr(`Skipping buff consumption: {buffName} (amount is 0)`, {
        buffName: trTag('itm', buffName),
      }),
    });
    return;
  }

  let buff: (typeof entity.buffs)[number] | undefined;
  let actualConsumed = 0;
  // The filter below can drop several buffs at once (independent instances share a
  // name), so the removed set is captured rather than assumed to be one.
  let removed: Buff[] | undefined;
  withBuffIndexPatch(
    entity,
    () =>
      mutateCombatEntity(entity, (e) => {
        buff = uniqueId
          ? e.buffs.find((b) => b.uniqueId === uniqueId)
          : e.buffs.find((b) => b.name === buffName); // Internal comparison without translation
        if (buff) {
          actualConsumed = Math.min(amount, buff.stacks);
          buff.stacks -= actualConsumed;
          if (buff.stacks <= 0) {
            const keep = uniqueId
              ? (b: Buff) => b.uniqueId !== uniqueId
              : (b: Buff) => b.name !== buffName;
            removed = e.buffs.filter((b) => !keep(b));
            e.buffs = e.buffs.filter(keep);
          }
        }
      }),
    (_add, remove) => {
      if (removed !== undefined) for (const b of removed) remove(b);
    },
    'consumeBuff',
  );

  if (!silent) {
    entity.messages.push({
      id: getNextMessageId(),
      text: isNegate
        ? tr('{name} removed', { name: buffName })
        : tr('-{amount} {name}', { amount: formatNumber(actualConsumed), name: buffName }),
      bindPoint: 'buff',
      color: '#d4d3c5',
      lifetime: messageDuration,
    });
  }

  // Log buff consumption
  if (actualConsumed > 0 && buff) {
    const consumedParts: Translatable[] = [
      tr(`Consumed <num>{actualConsumed}</num> <itm>{buffName}</itm>`, {
        actualConsumed,
        buffName,
      }),
    ];
    if (isNegate) {
      consumedParts.push(tr(' (Negated)'));
    } else if (buff.stacks > 0) {
      consumedParts.push(
        tr(` remaining: <num>{remainingStacks}</num>`, {
          remainingStacks: buff.stacks,
        }),
      );
    } else {
      consumedParts.push(tr(' (Removed)'));
    }

    createLog({
      combatState,
      entity,
      path: `${parentPath}.consumeBuff`,
      message: trConcat(consumedParts),
      effects: { source: buff.name, buffsConsumed: { [buff.name]: actualConsumed } },
    });
  } else if (!buff) {
    createLog({
      combatState,
      entity,
      path: `${parentPath}.consumeBuff`,
      message: tr(`Cannot consume <itm>{buffName}</itm>: buff not present on entity`, {
        buffName,
      }),
    });
  }

  // Only trigger per-stack if there are listeners for this consume event (optimization)
  const consumeTrigger = 'consume.' + buffName;
  // The trigger index is a superset of what this needs (it also covers
  // blockTriggerEffects), so the per-buff check stays, but it now runs over the
  // buffs that listen for this trigger instead of every buff on the entity.
  const candidates = options?.instant
    ? undefined
    : getBuffIndexes(entity).triggerListeners[consumeTrigger];
  const hasListeners = (candidates ?? []).some((b) =>
    b.triggeredBuffEffects?.some((e) => e.trigger === consumeTrigger),
  );

  if (hasListeners) {
    for (let i = 0; i < actualConsumed; i++) {
      triggerEffects(
        consumeTrigger,
        entity,
        opponent,
        combatState,
        parentBuffs,
        undefined,
        undefined,
        `${parentPath}.consumeBuff`,
        buff,
      );
    }
  }

  // Break listeners run after removal so they can recreate a guardian at full health.
  // Expiration and ordinary buff negation do not count as a break.
  if (options?.broken && !options.instant) {
    for (const broken of removed ?? []) {
      if (!broken.guardianIntercept || !broken.buffType) continue;
      triggerEffects(
        `broken.${broken.buffType}`,
        entity,
        opponent,
        combatState,
        parentBuffs,
        undefined,
        undefined,
        `${parentPath}.consumeBuff`,
        broken,
      );
    }
  }
};
