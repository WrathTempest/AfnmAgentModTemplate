import type { CombatEntity } from '../../types/entity';
import type { CurrentCombatState } from '../../types/combat';
import { mutateCombatEntity } from '../../util/mutateCombatEntity';
import { readVar, type VariableScope } from '../../util/variableScope';
import { tr } from '../../util/translation';
import { createLog, getNextMessageId, messageDuration } from '../utils';

export function restoreDroplets(
  amount: number,
  perCombatLimit: number | undefined,
  entity: CombatEntity,
  variables: VariableScope,
  combatState: CurrentCombatState,
  parentPath: string,
): void {
  if (readVar(variables, 'dropletsDisabled')) return;

  const restored = Math.max(
    0,
    Math.floor(
      Math.min(
        amount,
        perCombatLimit === undefined
          ? amount
          : perCombatLimit - (entity.restoredQiDroplets ?? 0),
        (entity.maxqiDroplets ?? 0) - entity.stats.qiDroplets,
      ),
    ),
  );
  if (!Number.isFinite(restored) || restored <= 0) return;

  mutateCombatEntity(entity, (draft) => {
    draft.stats.qiDroplets += restored;
    draft.restoredQiDroplets = (draft.restoredQiDroplets ?? 0) + restored;
  });
  entity.messages.push({
    id: getNextMessageId(),
    text: tr('+{amount} Qi Droplets', { amount: restored }),
    bindPoint: 'buff',
    color: '#69cde8',
    lifetime: messageDuration,
  });
  createLog({
    combatState,
    entity,
    path: `${parentPath}.restoreDroplets`,
    message: tr(
      'Restored <num>{amount}</num> Qi Droplets (<num>{current}</num> / <num>{max}</num>).',
      {
        amount: restored,
        current: entity.stats.qiDroplets,
        max: entity.maxqiDroplets ?? 0,
      },
    ),
  });
}
