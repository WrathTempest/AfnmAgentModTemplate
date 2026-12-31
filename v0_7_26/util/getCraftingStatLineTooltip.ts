import {
  CraftingStatistic,
  craftingStatistics,
  craftingStatToName,
  fractionalCraftingStats,
  lowerIsBetterCraftingStats,
  percentageCraftingStats,
  Scaling,
  unsignedCraftingStats,
} from '../types/stat';
import { evaluateScaling } from './evaluateScaling';
import { describeScaling } from '../components/tooltip/describeScaling';
import { formatNumber } from './formatNumber';
import {
  extractNumericPlaceholders,
  scalingBonusSuffix,
  statDiffSuffix,
} from '../components/tooltip/tooltipUtils';

export interface CraftingStatLineOptions {
  /** Variables for evaluating scaling (entity stats) */
  variables: Record<string, number>;
}

export interface CraftingStatLineResult {
  /** The stat line template with {0}, {1} placeholders for translation */
  template: string;
  /** The stat name (e.g., "Qi Control") */
  statName: string;
  /** The stat key (e.g., "control") */
  statKey: CraftingStatistic;
}

/**
 * Builds a crafting stat line string with actual values (not placeholders).
 * Used by runtime tooltip rendering before extract/translate/insert.
 *
 * @param stat - The crafting statistic key
 * @param exp - The scaling expression for this stat
 * @param variables - Variables for evaluating scaling
 * @returns The full stat line string with <num> tags around values, or null if stat should be skipped
 */
export function buildCraftingStatLine(
  stat: CraftingStatistic,
  exp: Scaling,
  variables: Record<string, number>,
): string | null {
  // Calculate the base value
  const value = evaluateScaling({ ...exp, eqn: undefined }, { ...variables, stacks: 1 }, 1);

  // Format value and get scaling description based on stat type
  let formattedValue: string;
  let scalingText: string;

  if (percentageCraftingStats.has(stat)) {
    // successChanceBonus stores as a fraction (0.05 = 5%); other percentage stats
    // store the integer percent directly.
    const scale = fractionalCraftingStats.has(stat) ? 100 : 1;
    const raw = (exp.scaling ? exp.value : value) * scale;
    const sign = unsignedCraftingStats.has(stat) ? '' : raw > 0 ? '+' : '';
    formattedValue = `<num>${sign}${formatNumber(Math.floor(raw))}%</num>`;
    // successChanceBonus describes scaling as a flat amount (per stack etc.),
    // while the others describe it as a percentage.
    scalingText = fractionalCraftingStats.has(stat)
      ? describeScaling(exp, variables)
      : describeScaling(exp, variables, 'percentage');
  } else if (exp.stat === stat) {
    // Recompute the evaluated value with the floor skipped so the percentage
    // recovery below divides by the true stat reference rather than a value
    // that has already been rounded down. meridianOpening's Controlling /
    // Intensifying buffs ({ value: 0.06, stat: 'control' }) showed 5% instead
    // of 6% for any effective stat where 0.06 * statValue crossed 10
    // (issue #10808).
    const unflooredValue = evaluateScaling(
      { ...exp, eqn: undefined },
      { ...variables, stacks: 1 },
      1,
      undefined,
      undefined,
      true,
    );
    const statValue = variables[exp.stat] ?? 1;
    const percentageValue = statValue !== 0 ? (unflooredValue / statValue) * 100 : exp.value * 100;
    // Preserve fractional precision for percentage values below 10, where
    // formatNumber can show up to two significant digits. The displayed
    // magnitude follows exp.value, so the sign stays tied to the authored
    // value rather than the post-eval sign (no "+-1000%" for negative
    // self-scalings that flipped positive against a negative base stat).
    const displayValue =
      percentageValue > 0 && percentageValue < 10 ? percentageValue : Math.floor(percentageValue);
    formattedValue = `<num>${(exp.value > 0 ? '+' : '') + formatNumber(displayValue)}%</num>`;
    scalingText = describeScaling(exp, variables, 'percentageScaled');
  } else {
    formattedValue = `<num>${(value > 0 ? '+' : '') + formatNumber(value)}</num>`;
    scalingText = describeScaling(exp, variables);
  }

  // Use English stat name - the entire line will be translated as a unit
  return `${craftingStatToName[stat]}: ${formattedValue}${scalingBonusSuffix(exp, variables)}${scalingText}`;
}

/**
 * The number actually shown for a buff stat line, matching the branch logic of
 * `buildCraftingStatLine`, so comparison deltas are computed in the same units
 * as the displayed value.
 */
const craftingStatDisplayValue = (
  stat: CraftingStatistic,
  exp: Scaling,
  variables: Record<string, number>,
): number => {
  const value = evaluateScaling({ ...exp, eqn: undefined }, { ...variables, stacks: 1 }, 1);

  if (percentageCraftingStats.has(stat)) {
    const scale = fractionalCraftingStats.has(stat) ? 100 : 1;
    return Math.floor((exp.scaling ? exp.value : value) * scale);
  }
  if (exp.stat === stat) {
    // Mirror buildCraftingStatLine: derive the percentage from the unfloored
    // scaling result so evaluateScaling's |x| > 10 floor doesn't drop the
    // displayed value by one (issue #10808).
    const unflooredValue = evaluateScaling(
      { ...exp, eqn: undefined },
      { ...variables, stacks: 1 },
      1,
      undefined,
      undefined,
      true,
    );
    const statValue = variables[exp.stat] ?? 1;
    const percentageValue = statValue !== 0 ? (unflooredValue / statValue) * 100 : exp.value * 100;
    return percentageValue > 0 && percentageValue < 10
      ? percentageValue
      : Math.floor(percentageValue);
  }
  return value;
};

/** Whether a buff stat line renders its value with a trailing '%'. */
const craftingStatIsPercent = (stat: CraftingStatistic, exp: Scaling): boolean =>
  percentageCraftingStats.has(stat) || exp.stat === stat;

/**
 * Builds the inline comparison suffix (e.g. ` <good>(+20%)</good>`) for a buff
 * stat line when the buff is being diffed against a counterpart on another item,
 * such as the base buff during a harmony-upgrade preview. Returns an empty string
 * when there is nothing to compare or the value is unchanged. Mirrors the inline
 * stat delta the combat `BuffTooltip` already renders.
 */
export function buildCraftingStatDiffSuffix(
  stat: CraftingStatistic,
  exp: Scaling,
  otherExp: Scaling | undefined,
  variables: Record<string, number>,
): string {
  if (!otherExp) return '';
  const current = craftingStatDisplayValue(stat, exp, variables);
  const other = craftingStatDisplayValue(stat, otherExp, variables);
  return statDiffSuffix(
    current,
    other,
    craftingStatIsPercent(stat, exp),
    lowerIsBetterCraftingStats.has(stat),
  );
}

/**
 * Generates a crafting stat line tooltip template for extraction.
 * Returns the fully expanded stat line with numeric values replaced by {0}, {1}, etc.
 *
 * @param stat - The crafting statistic key (e.g., 'control', 'intensity')
 * @param exp - The scaling expression for this stat
 * @param options - Configuration options
 * @returns The stat line template or null if the stat should be skipped
 */
export function getCraftingStatLineTemplate(
  stat: CraftingStatistic,
  exp: Scaling,
  options: CraftingStatLineOptions,
): CraftingStatLineResult | null {
  const { variables } = options;

  // Get variables with scaling set to 1 for template generation
  const statsVariables = {
    ...variables,
    stacks: 1,
    [exp.scaling ?? 'scaling']: 1,
  };

  // Build the full stat line using shared function
  const fullLine = buildCraftingStatLine(stat, exp, statsVariables);
  if (!fullLine) return null;

  // Extract numeric values and replace with {0}, {1}, etc. for translation extraction
  const { template } = extractNumericPlaceholders(fullLine);

  return {
    template,
    statName: craftingStatToName[stat],
    statKey: stat,
  };
}

/**
 * Generates all stat line templates for a crafting buff's stats object.
 *
 * @param stats - The crafting buff's stats object
 * @param options - Configuration options
 * @returns Array of stat line results
 */
export function getAllCraftingStatLineTemplates(
  stats: Partial<Record<CraftingStatistic, Scaling>>,
  options: CraftingStatLineOptions,
): CraftingStatLineResult[] {
  const results: CraftingStatLineResult[] = [];

  for (const stat of craftingStatistics) {
    const exp = stats[stat];
    if (!exp) continue;

    const result = getCraftingStatLineTemplate(stat, exp, options);
    if (result) {
      results.push(result);
    }
  }

  return results;
}
