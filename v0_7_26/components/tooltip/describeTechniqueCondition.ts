import { Buff, TechniqueEffectCondition } from '../../types/buff';
import { asBuff } from './tooltipUtils';

/**
 * Describes a technique condition for tooltips.
 * Returns a RAW template string (not translated) for consistent template generation.
 * Translation happens once at the final tooltip level, not on sub-parts.
 */
export const describeTechniqueCondition = (
  condition: TechniqueEffectCondition,
  addBuff: (buff: Buff, onTarget: boolean) => void,
): string => {
  switch (condition.kind) {
    case 'chance':
      return `<num>${condition.percentage}%</num> chance to`;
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
        if (!condition.hideBuff) {
          addBuff(condition.buff, false);
        }
        if (condition.mode === 'more') {
          return `if ${asBuff(condition.buff)} is at least <num>${condition.count}</num> then`;
        } else if (condition.mode === 'less') {
          return `if ${asBuff(condition.buff)} is less than <num>${condition.count}</num> then`;
        } else {
          return `if ${asBuff(condition.buff)} is <num>${condition.count}</num> then`;
        }
      }
    case 'hp':
      const healthSubject =
        'target' in condition && condition.target === 'ally' ? "any ally's health" : 'health';
      if (condition.mode === 'more') {
        return `if ${healthSubject} is above <num>${condition.percentage}%</num> then`;
      } else if (condition.mode === 'less') {
        return `if ${healthSubject} is below <num>${condition.percentage}%</num> then`;
      } else {
        return `if ${healthSubject} is exactly <num>${condition.percentage}%</num> then`;
      }
    case 'condition':
      return 'target' in condition && condition.target === 'ally' && condition.tooltip
        ? `If any ally matches: ${condition.tooltip}`
        : (condition.tooltip ?? '');
    case 'inventoryItem':
      if (condition.mode === 'more') {
        return `if <itm>${condition.itemName}</itm> is at least <num>${condition.count}</num> then`;
      } else if (condition.mode === 'less') {
        return `if <itm>${condition.itemName}</itm> is less than <num>${condition.count}</num> then`;
      } else {
        return `if <itm>${condition.itemName}</itm> is <num>${condition.count}</num> then`;
      }
  }
};
