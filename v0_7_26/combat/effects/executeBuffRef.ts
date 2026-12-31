import { BuffEffect, Buff, CombatEntity } from '../../types';
import type { VariableScope } from '../../util/variableScope';
import { CurrentCombatState } from '../../types/combat';
import type { DamageChain } from './triggerEffects';

export type executeBuffFunc = (
  effects: BuffEffect[],
  buff: Buff,
  source: CombatEntity,
  target: CombatEntity,
  combatState: CurrentCombatState,
  parentBuffs: string[],
  triggerData?: BuffTriggerData,
  parentPath?: string,
) => void;

export interface BuffTriggerData {
  original: VariableScope;
  context?: Record<string, number>;
  triggeringBuff?: Buff;
  damageChain?: DamageChain;
}

let executeBuffImplRef: executeBuffFunc | undefined;

export const registerExecuteBuffFunc = (func: executeBuffFunc) => {
  executeBuffImplRef = func;
};

export const executeBuff: executeBuffFunc = (
  effects,
  buff,
  source,
  target,
  combatState,
  parentBuffs,
  triggerData,
  parentPath,
) => {
  return executeBuffImplRef!(
    effects,
    buff,
    source,
    target,
    combatState,
    parentBuffs,
    triggerData,
    parentPath,
  );
};
