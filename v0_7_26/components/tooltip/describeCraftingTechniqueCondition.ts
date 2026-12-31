import { CraftingTechniqueCondition } from '../../types/craftingBuff';
import { CraftingBuff } from '../../types/craftingBuff';
import { asBuff } from './tooltipUtils';

/**
 * Describes a crafting technique condition for tooltips.
 * Returns a RAW template string (not translated) for consistent template generation.
 * Translation happens once at the final tooltip level, not on sub-parts.
 */
export const describeCraftingTechniqueCondition = (
  condition: CraftingTechniqueCondition,
  addBuff: (buff: CraftingBuff) => void,
): string => {
  switch (condition.kind) {
    case 'buff':
      if (condition.buff === 'self') {
        if (condition.mode === 'more') {
          return `if stacks is at least <num>${condition.count}</num> then`;
        } else if (condition.mode === 'less') {
          return `if stacks is less than <num>${condition.count}</num> then`;
        } else {
          return `if stacks is <num>${condition.count}</num> then`;
        }
      } else {
        addBuff(condition.buff);
        if (condition.mode === 'more') {
          return `if ${asBuff(condition.buff)} is at least <num>${condition.count}</num> then`;
        } else if (condition.mode === 'less') {
          return `if ${asBuff(condition.buff)} is less than <num>${condition.count}</num> then`;
        } else {
          return `if ${asBuff(condition.buff)} is <num>${condition.count}</num> then`;
        }
      }
    case 'pool':
      if (condition.mode === 'more') {
        return `If pool is above <num>${condition.percentage}%</num> then`;
      } else {
        return `If pool is below <num>${condition.percentage}%</num> then`;
      }
    case 'perfection':
      if (condition.mode === 'more') {
        return `If perfection is above <num>${condition.percentage}%</num> then`;
      } else {
        return `If perfection is below <num>${condition.percentage}%</num> then`;
      }
    case 'stability':
      if (condition.mode === 'more') {
        return `If stability is above <num>${condition.percentage}%</num> then`;
      } else {
        return `If stability is below <num>${condition.percentage}%</num> then`;
      }
    case 'completion':
      if (condition.mode === 'more') {
        return `If completion is above <num>${condition.percentage}%</num> then`;
      } else {
        return `If completion is below <num>${condition.percentage}%</num> then`;
      }
    case 'toxicity':
      if (condition.mode === 'more') {
        return `If toxicity is above <num>${condition.percentage}%</num> then`;
      } else {
        return `If toxicity is below <num>${condition.percentage}%</num> then`;
      }
    case 'condition':
      return `If ${condition.condition} then`;
    case 'chance':
      return describeChance(condition.percentage);
  }
};

export function describeChance(percentage: number): string {
  return `<num>${percentage}%</num> chance to`;
}
