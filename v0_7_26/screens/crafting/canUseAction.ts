import { CraftingCondition } from '../../types/crafting';
import { CraftingTechnique } from '../../types/craftingTechnique';

export const canUseAction = (
  technique: CraftingTechnique,
  variables: Record<string, number>,
  poolCost: number,
  condition: CraftingCondition,
): boolean => {
  const hasPool = poolCost === 0 || variables['pool'] >= poolCost;
  const hasBuff =
    !technique.buffCost || variables[technique.buffCost.buff.name] >= technique.buffCost.amount;
  const hasCondition =
    !technique.conditionRequirement || condition === technique.conditionRequirement;
  const hasRequiredBuff =
    !technique.buffRequirement ||
    variables[technique.buffRequirement.buff.name] >= technique.buffRequirement.amount;
  const hasToxicity =
    !technique.toxicityCost || variables.maxtoxicity - variables.toxicity >= technique.toxicityCost;
  const hasDroplets =
    !technique.dropletCost || (variables.qiDroplets ?? 0) >= technique.dropletCost;
  const isFirstAction = !technique.firstActionOnly || variables.step === 0;
  const hasMinStability =
    technique.minStability === undefined || variables.stability > technique.minStability;

  // When disableAtMaxStacks is set, refuse to enable an action whose createBuff
  // effects would silently overflow the buff's maxStacks cap (which would waste
  // pool and stability for no benefit).
  const belowMaxStacks =
    !technique.disableAtMaxStacks ||
    technique.effects.every((effect) => {
      if (effect.kind !== 'createBuff') return true;
      const buffName = effect.buff.name;
      const currentStacks = variables[buffName] ?? 0;
      if (currentStacks <= 0) return true;
      if (effect.buff.maxStacks === undefined) return true;
      return currentStacks < effect.buff.maxStacks;
    });

  return (
    technique.currentCooldown <= 0 &&
    hasPool &&
    hasBuff &&
    hasCondition &&
    hasRequiredBuff &&
    hasToxicity &&
    hasDroplets &&
    isFirstAction &&
    hasMinStability &&
    belowMaxStacks &&
    variables.stability > 0
  );
};

/** Whether the technique is disabled specifically because its createBuff
 *  effects would exceed an existing buff's maxStacks. Returns true only when
 *  the technique opted in via `disableAtMaxStacks` and at least one createBuff
 *  target is currently capped. */
export const isAtMaxStacks = (
  technique: CraftingTechnique,
  variables: Record<string, number>,
): boolean => {
  if (!technique.disableAtMaxStacks) return false;
  return technique.effects.some((effect) => {
    if (effect.kind !== 'createBuff') return false;
    if (effect.buff.maxStacks === undefined) return false;
    const currentStacks = variables[effect.buff.name] ?? 0;
    return currentStacks >= effect.buff.maxStacks;
  });
};
