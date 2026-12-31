import { CombatVariables } from './combatVariables';
import { VariableScope, readVar } from './variableScope';

export interface PowerBuckets {
  basePower: number;
  enhancement: number;
  buffPower: number;
  affinityMult: number;
  boostMult: number;
  masteryMult: number;
}

const enhancementStep = 15;
const enhancementFalloff = 0.8;

/**
 * The fractional bonus an enhancement level grants (e.g. 0.15 for +15, 0.19 for
 * +20). This is the same falloff-weighted curve `calculatePower` applies to a
 * technique's `power`, exposed on its own so effects that scale off a different
 * stat (e.g. `artefactpower` for Formation techniques) can receive the identical
 * enhancement boost.
 */
export const getEnhancementMultiplier = (enhancement: number): number => {
  let totalEnhancementMult = 0;
  let remaining = enhancement;
  let enhancementMult = 1;
  while (remaining > 0) {
    totalEnhancementMult += Math.min(enhancementStep, remaining) * enhancementMult;
    remaining -= enhancementStep;
    enhancementMult *= enhancementFalloff;
  }
  return totalEnhancementMult / 100;
};

/**
 * Enhancement is baked into the `power` stat only. Effects that scale off
 * `artefactpower` (all the Formation techniques) would otherwise ignore
 * enhancement entirely, so fold the same enhancement multiplier into
 * `variables.artefactpower` wherever technique/buff power is computed. Mutates
 * the passed variables in place. A no-op when enhancement is 0 (gear-sourced
 * effects), so only enhanceable techniques are affected.
 */
export const applyEnhancementToArtefactPower = (
  variables: VariableScope,
  enhancement: number,
): void => {
  const artefactpower = readVar(variables, 'artefactpower');
  if (typeof artefactpower !== 'number') {
    return;
  }
  const multiplier = getEnhancementMultiplier(enhancement);
  if (multiplier !== 0) {
    const next = artefactpower * (1 + multiplier);
    // CombatVariables specifically: the write goes through its override layer.
    // StatScope never reaches here (it is only getActualStat's scaling scope), and a
    // plain record takes the direct-assignment branch.
    if (variables instanceof CombatVariables) {
      variables.set('artefactpower', next);
    } else {
      variables['artefactpower'] = next;
    }
  }
};

export const calculatePower = (buckets: PowerBuckets): number => {
  const enhancementFraction = getEnhancementMultiplier(buckets.enhancement);

  return Math.floor(
    (buckets.basePower + buckets.buffPower + enhancementFraction * buckets.basePower) *
      (1 + buckets.affinityMult) *
      (1 + buckets.boostMult) *
      (1 + buckets.masteryMult),
  );
};
