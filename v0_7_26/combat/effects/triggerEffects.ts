import { Buff, CombatEntity, Technique } from '../../types';
import { CurrentCombatState } from '../../types/combat';

/** Shared by an original hit's critDamage, use.damage and their bonus hits. */
export interface DamageChain {
  fired?: Set<NonNullable<Buff['triggeredBuffEffects']>[number]>;
}

export type triggerEffectsFunc = (
  trigger: string,
  source: CombatEntity,
  target: CombatEntity,
  combatState: CurrentCombatState,
  parentBuffs: string[],
  activeTechnique?: Technique,
  context?: Record<string, number>,
  parentPath?: string,
  triggeringBuff?: Buff,
  damageChain?: DamageChain,
) => boolean;

let triggerEffectsImplRef: triggerEffectsFunc | undefined;
export const registerTriggerEffectFunc = (func: triggerEffectsFunc) => {
  triggerEffectsImplRef = func;
};

export const triggerEffects: triggerEffectsFunc = (
  trigger,
  source,
  target,
  combatState,
  parentBuffs,
  activeTechnique,
  context,
  parentPath,
  triggeringBuff,
  damageChain,
) => {
  return triggerEffectsImplRef!(
    trigger,
    source,
    target,
    combatState,
    parentBuffs,
    activeTechnique,
    context,
    parentPath,
    triggeringBuff,
    damageChain,
  );
};
