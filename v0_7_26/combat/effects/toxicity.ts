import { CombatEntity } from '../../types';
import { formatNumber } from '../../util/formatNumber';
import { VariableScope, readVar } from '../../util/variableScope';
import { CurrentCombatState } from '../../types/combat';
import { createLog, getNextMessageId, messageDuration } from '../utils';
import type { Translatable } from '../../types/translatable';
import { tr, trConcat } from '../../util/translation';
import { mutateCombatResources } from '../../util/mutateCombatEntity';

export const toxicity = (
  amount: number,
  entity: CombatEntity,
  variables: VariableScope,
  combatState: CurrentCombatState,
  parentPath: string,
) => {
  if (amount === 0) {
    return;
  }

  const maxtoxicity = readVar(variables, 'maxtoxicity') ?? 0;

  if (amount < 0) {
    amount = Math.ceil(amount);

    if (amount > 0) {
      amount = 0;
    }

    mutateCombatResources(entity, (stats) => {
      stats.toxicity -= amount;
      if (stats.toxicity > maxtoxicity) {
        amount += stats.toxicity - maxtoxicity;
        stats.toxicity = maxtoxicity;
      }
    });

    entity.messages.push({
      id: getNextMessageId(),
      text: formatNumber(amount),
      bindPoint: 'hp',
      resource: 'toxicity',
      color: '#0c9c2e',
      lifetime: messageDuration,
    });
    entity.animations.push('cleanse');

    // Log barrier details
    const gainedParts: Translatable[] = [
      tr(`Gained Toxicity: {amount}`, { amount: `<num>${formatNumber(amount)}</num>` }),
      tr(` Total Toxicity: {current} / {max}`, {
        current: `<num>${formatNumber(entity.stats.toxicity)}</num>`,
        max: `<num>${formatNumber(maxtoxicity)}</num>`,
      }),
    ];

    createLog({
      combatState,
      entity,
      path: `${parentPath}.toxicity`,
      message: trConcat(gainedParts),
      effects: { source: 'toxicity', toxicity: -amount },
    });
  } else {
    // Toxicity cleanups never crit. The flat amount is the intended output, and
    // a crit multiplier lets a single effect erase huge chunks of toxicity in
    // one round. See issue #7741.
    if (amount < 0) {
      amount = 0;
    }

    mutateCombatResources(entity, (stats) => {
      stats.toxicity -= amount;
      if (stats.toxicity < 0) {
        amount += stats.toxicity;
        stats.toxicity = 0;
      }
    });

    entity.messages.push({
      id: getNextMessageId(),
      text: tr('+{amount}', { amount: formatNumber(amount) }),
      bindPoint: 'hp',
      resource: 'toxicity',
      color: '#0c9c2e',
      lifetime: messageDuration,
    });
    entity.animations.push('cleanse');

    // Log barrier details
    const cleansedParts: Translatable[] = [
      tr(`Cleansed Toxicity: {amount}`, { amount: `<num>${formatNumber(amount)}</num>` }),
      tr(` Total Toxicity: {current} / {max}`, {
        current: `<num>${formatNumber(entity.stats.toxicity)}</num>`,
        max: `<num>${formatNumber(maxtoxicity)}</num>`,
      }),
    ];

    createLog({
      combatState,
      entity,
      path: `${parentPath}.toxicity`,
      message: trConcat(cleansedParts),
      effects: { source: 'toxicity', toxicity: -amount },
    });
  }
};
