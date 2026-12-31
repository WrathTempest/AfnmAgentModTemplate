import { roundDamageUp } from '../../util/roundDamageUp';
import { CombatEntity } from '../../types';
import { DamageType } from '../../types/DamageType';
import { calculateDamage, calculateMitigation } from '../../util/calculateDamage';
import { calculateBarrierMitigation, calculateProtectionDR } from '../utils';
import { DamageStage } from './buildDamageLog';
import { VariableScope, readVar } from '../../util/variableScope';

export interface BarrierResult {
  damageAfterBarrier: number;
  barrierAbsorption: number;
  barrierCost: number;
  bleedDamage: number;
}

/**
 * Applies barrier bleed and mitigation to incoming damage.
 * Returns the damage after barrier processing and how much the barrier absorbed.
 */
export const applyBarrierDamage = (
  damage: number,
  barrier: number,
  barrierBleed: number,
  barrierMitigation: number,
  barrierReduction: number,
): BarrierResult => {
  if (barrier <= 0) {
    return {
      damageAfterBarrier: damage,
      barrierAbsorption: 0,
      barrierCost: 0,
      bleedDamage: 0,
    };
  }

  // Calculate barrier bleed - percentage of damage that bypasses barrier (clamped 0-100%)
  const barrierBleedPercent = Math.max(0, Math.min(barrierBleed || 0, 100)) / 100;
  const bleedDamage = roundDamageUp(damage * barrierBleedPercent);
  const damageToBarrier = damage - bleedDamage;

  const { barrierAbsorption, barrierCost } = calculateBarrierMitigation(
    damageToBarrier,
    barrier,
    barrierMitigation,
    barrierReduction,
  );

  // Damage after barrier = bleed damage + (damage to barrier - what barrier absorbed)
  const damageAfterBarrier = bleedDamage + (damageToBarrier - barrierAbsorption);

  return {
    damageAfterBarrier,
    barrierAbsorption,
    barrierCost,
    bleedDamage,
  };
};

/**
 * Applies damage reduction based on damage type (defense, DR, etc).
 * Handles normal, corrupt, and disruption damage types.
 */
export const applyDamageReduction = (
  damage: number,
  damageType: DamageType | undefined,
  target: CombatEntity,
  targetVariables: VariableScope,
): number => {
  if (damage <= 0) {
    return 0;
  }

  // Disruption damage doesn't reduce HP
  if (damageType === 'disruption') {
    return 0;
  }

  // True damage bypasses all reductions
  if (damageType === 'true') {
    return roundDamageUp(damage);
  }

  // Corrupt damage applies DR but ignores protection and defense
  if (damageType === 'corrupt') {
    return roundDamageUp(
      calculateDamage(
        damage,
        0, // Ignore defense
        Math.min((readVar(targetVariables, 'dr') ?? 0) / 100, 1),

        readVar(targetVariables, 'vulnerability') ?? 0,
        target.realm,
        target.realmProgress,
        0, // Ignore protection
      ),
    );
  }

  // Normal damage - apply all reductions
  return roundDamageUp(
    calculateDamage(
      damage,
      readVar(targetVariables, 'defense') ?? 0,
      Math.min((readVar(targetVariables, 'dr') ?? 0) / 100, 1),

      readVar(targetVariables, 'vulnerability') ?? 0,
      target.realm,
      target.realmProgress,
      readVar(targetVariables, 'protection') ?? 0,
    ),
  );
};

export interface DamageReductionDetailedResult {
  finalDamage: number;
  stages: DamageStage[];
}

// Applies damage reduction step by step, returning each stage with its before/after values
// and the definition that caused it. All values captured at point of calculation.
export const applyDamageReductionDetailed = (
  damage: number,
  damageType: DamageType | undefined,
  target: CombatEntity,
  targetVariables: VariableScope,
  applyVulnerability: boolean = true,
): DamageReductionDetailedResult => {
  const stages: DamageStage[] = [];

  if (damage <= 0) {
    return { finalDamage: 0, stages };
  }

  if (damageType === 'disruption') {
    return { finalDamage: 0, stages };
  }

  if (damageType === 'true') {
    return { finalDamage: roundDamageUp(damage), stages };
  }

  const useDefense = damageType !== 'corrupt';
  const useProtection = damageType !== 'corrupt';

  const defense = useDefense ? (readVar(targetVariables, 'defense') ?? 0) : 0;
  const dr = Math.min((readVar(targetVariables, 'dr') ?? 0) / 100, 1);
  const protection = useProtection ? (readVar(targetVariables, 'protection') ?? 0) : 0;
  const vulnerability = applyVulnerability ? (readVar(targetVariables, 'vulnerability') ?? 0) : 0;

  const defenseMitigationFactor = calculateMitigation(defense, target.realm, target.realmProgress);
  const protectionMitigationFactor = 1 - calculateProtectionDR(protection) / 100;
  const vulnFactor = 1 + vulnerability / 100;

  let d = damage;

  {
    const before = d;
    d = d * defenseMitigationFactor;
    const pct = Math.round((1 - defenseMitigationFactor) * 100);
    stages.push({ type: 'defense', damageAtBefore: before, damageAt: d, pct });
  }

  if (dr > 0) {
    const before = d;
    d = d * (1 - dr);
    stages.push({ type: 'dr', damageAtBefore: before, damageAt: d, pct: Math.round(dr * 100) });
  }

  if (protection > 0) {
    const before = d;
    d = d * protectionMitigationFactor;
    stages.push({
      type: 'protection',
      damageAtBefore: before,
      damageAt: d,
      pct: Math.round(calculateProtectionDR(protection)),
    });
  }

  if (vulnerability > 0) {
    const before = d;
    d = d * vulnFactor;
    stages.push({
      type: 'vulnerability',
      damageAtBefore: before,
      damageAt: d,
      pct: Math.round(vulnerability),
    });
  }

  return { finalDamage: Math.max(0, roundDamageUp(d)), stages };
};
