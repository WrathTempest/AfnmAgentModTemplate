import { craftingStatistics } from '../types/stat';
import type { CraftingBuff } from '../types/craftingBuff';
import { evaluateScaling } from './evaluateScaling';
import { formatNumber } from './formatNumber';
import { scalingBonusSuffix } from '../components/tooltip/tooltipUtils';

export const getCraftingBuffStatTooltipValues = (
  buff: CraftingBuff,
  variables: Record<string, number>,
): Map<string, string> => {
  const templateValues = new Map<string, string>();
  if (!buff.stats) return templateValues;

  for (const stat of craftingStatistics) {
    const exp = buff.stats[stat];
    if (!exp) continue;
    // Custom stat tooltips commonly describe a rate per stored resource
    // (for example, per True Blaze). Show that rate independently of the
    // buff's current stored amount, just as stacks are fixed at one unit.
    const statVariables = {
      ...variables,
      stacks: 1,
      ...(exp.scaling ? { [exp.scaling]: 1 } : {}),
    };
    const rawValue = evaluateScaling({ ...exp, eqn: undefined }, statVariables, 1);
    const isPercent = exp.stat === stat;
    let displayed: string;
    if (isPercent) {
      // Preserve fractional precision for sub-1% per-stack values so tiers
      // like 0.5% / 0.75% / 1% stay distinguishable in the tooltip instead
      // of all flooring to +0% or rounding up to +1%.
      const percentageValue =
        evaluateScaling({ ...exp, stat: undefined, eqn: undefined }, statVariables, 1) * 100;
      const displayValue =
        percentageValue > 0 && percentageValue < 1
          ? percentageValue
          : Math.floor(percentageValue);
      displayed = `<num>${(exp.value > 0 ? '+' : '') + formatNumber(displayValue)}%</num>`;
    } else {
      displayed = `<num>${(rawValue > 0 ? '+' : '') + formatNumber(rawValue)}</num>`;
    }
    templateValues.set(stat, displayed + scalingBonusSuffix(exp, variables));
  }

  return templateValues;
};
