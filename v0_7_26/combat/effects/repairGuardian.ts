import { Buff, CombatEntity, RepairRule } from '../../types';
import { formatNumber } from '../../util/formatNumber';
import { findBuffInstance } from '../../util/findBuffInstance';
import { tr, trTag } from '../../util/translation';
import { CurrentCombatState } from '../../types/combat';
import { getNextMessageId, messageDuration, createLog } from '../utils';
import { mutateCombatEntity } from '../../util/mutateCombatEntity';

/**
 * Finds buffs matching the group (by name, buffType, or flag) that have
 * guardianHp/guardianMaxHp and are alive (guardianHp > 0).
 * Then selects based on the given rule.
 */
function findRepairTargets(entity: CombatEntity, group: string, rule: RepairRule): Buff[] {
  const matching = entity.buffs.filter(
    (b) =>
      (b.name === group || b.buffType === group || b.flag === group) &&
      b.guardianHp !== undefined &&
      b.guardianMaxHp !== undefined &&
      b.guardianHp > 0 &&
      b.guardianMaxHp > 0,
  );

  if (matching.length === 0) {
    return [];
  }

  switch (rule) {
    case 'all':
      return matching;

    case 'lowestHealth': {
      let lowest = matching[0];
      let lowestRatio = lowest.guardianHp! / lowest.guardianMaxHp!;
      for (let i = 1; i < matching.length; i++) {
        const ratio = matching[i].guardianHp! / matching[i].guardianMaxHp!;
        if (ratio < lowestRatio) {
          lowest = matching[i];
          lowestRatio = ratio;
        }
      }
      return [lowest];
    }

    case 'highestHealth': {
      let highest = matching[0];
      let highestRatio = highest.guardianHp! / highest.guardianMaxHp!;
      for (let i = 1; i < matching.length; i++) {
        const ratio = matching[i].guardianHp! / matching[i].guardianMaxHp!;
        if (ratio > highestRatio) {
          highest = matching[i];
          highestRatio = ratio;
        }
      }
      return [highest];
    }
  }
}

/**
 * Repairs matching guardian buff(s), restoring their guardianHp.
 * Amount is capped at guardianMaxHp. Buffs are matched by group (name, buffType, or flag)
 * and selected by rule ('all', 'lowestHealth', 'highestHealth').
 */
export const repair = (
  amount: number,
  source: CombatEntity,
  group: string,
  rule: RepairRule,
  combatState: CurrentCombatState,
  parentPath: string,
): void => {
  if (amount === 0) {
    return;
  }

  const targets = findRepairTargets(source, group, rule);

  if (targets.length === 0) {
    createLog({
      combatState,
      entity: source,
      path: `${parentPath}.repair`,
      message: tr(`No matching guardians to repair.`),
    });
    return;
  }

  for (const buff of targets) {
    const maxHp = buff.guardianMaxHp!;
    const currentHp = buff.guardianHp!;
    const healAmount = Math.min(Math.floor(amount), Math.floor(maxHp - currentHp));

    if (healAmount <= 0) {
      continue;
    }

    const newHp = currentHp + healAmount;
    mutateCombatEntity(source, (e) => {
      const tb = findBuffInstance(e.buffs, buff);
      if (tb) tb.guardianHp = newHp;
    });

    // Show healing message
    source.messages.push({
      id: getNextMessageId(),
      text: tr('+{amount}', { amount: formatNumber(healAmount) }),
      bindPoint: 'buff',
      color: '#d4a30b',
      lifetime: messageDuration,
    });

    source.animations.push('buff');

    createLog({
      combatState,
      entity: source,
      path: `${parentPath}.repair`,
      effects: { source: buff.name, healing: healAmount },
      message: tr(`Repaired {buffName} for {amount}. HP: {hp} / {maxHp}`, {
        buffName: trTag('itm', buff.name),
        amount: `<num>${formatNumber(healAmount)}</num>`,
        hp: `<num>${formatNumber(Math.floor(newHp))}</num>`,
        maxHp: `<num>${formatNumber(Math.floor(maxHp))}</num>`,
      }),
    });
  }
};
