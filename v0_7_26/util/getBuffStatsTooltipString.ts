import { Buff } from '../types/buff';
import {
  CombatStatistic,
  combatStatistics,
  combatStatToName,
  multiplicativePercentStats,
  percentageCombatStats,
  unsignedCombatStats,
} from '../types/stat';
import { Realm } from '../types/realm';
import { evaluateScaling } from './evaluateScaling';
import { getTechniqueSlots } from './getTechniqueSlots';
import { formatNumber } from './formatNumber';
import { getExpandedTemplate, getRawTemplate, isTranslatable, tr } from './translation';
import type { Translatable } from '../types/translatable';
import { describeScaling } from '../components/tooltip/describeScaling';
import {
  extractNumericPlaceholders,
  substituteTemplatePlaceholders,
  finalizeTooltip,
  scalingBonusSuffix,
  calculateActualNumber,
  StatDisplayValue,
} from '../components/tooltip/tooltipUtils';
import { evalExpNoFloor } from './evalExpNoFloor';
import { getBuffTooltipConditionVariables } from './tooltipConditionVariables';

export interface BuffStatsTooltipOptions {
  /** Variables for evaluating scaling (entity stats) */
  variables: Record<string, number>;
  /** Entity realm for technique slots calculation */
  realm: Realm;
  /** Whether Alt key is held (affects display of percentage vs flat values) */
  altKeyDown?: boolean;
  /** If true, returns the raw template with {0}, {1} placeholders for extraction */
  rawTemplate?: boolean;
}

export interface BuffStatsTooltipResult {
  /** The tooltip string with actual numbers (for runtime display) */
  tooltip: string;
  /** The translation key, retaining named arguments for deferred templates. */
  template: string;
  /** Arguments belonging to a custom deferred translation. */
  variables?: Record<string, Translatable | number>;
  /** Individual stat lines with actual numbers (for buffs without custom statsTooltip) */
  statLines: string[];
  /**
   * The rendered display value of each present stat, keyed by stat. Captured
   * at generation time so a comparison tooltip can diff two buffs against each
   * other (e.g. a reforge preview) without re-parsing locale-formatted strings.
   */
  statValues: Map<CombatStatistic, StatDisplayValue>;
}

/**
 * Builds the template values map for stat placeholders.
 * Computes {stat} values (formatted numbers) and {stat.scaling} values (scaling descriptions).
 */
function buildStatTemplateValues(
  buff: Buff,
  options: BuffStatsTooltipOptions,
): { templateValues: Map<string, string>; displayValues: Map<CombatStatistic, StatDisplayValue> } {
  const { variables, realm, altKeyDown } = options;
  const stats = buff.stats ?? {};
  const statsVariables: Record<string, number> = {
    ...variables,
    ...buff.additionalVariables,
    stacks: 1,
  };
  const templateValues = new Map<string, string>();
  // The numeric value each stat renders (and whether it renders as a percentage),
  // captured alongside the formatted string so a comparison tooltip can diff two
  // buffs without re-parsing locale-formatted numbers.
  const displayValues = new Map<CombatStatistic, StatDisplayValue>();
  const setDisplay = (
    stat: CombatStatistic,
    value: number,
    percent: boolean,
    // Pass Number.NaN when the stat has no exp.max cap; renderedStatMaxBody
    // and applyBuffStatDiff treat non-finite values as "no max body to match"
    // and skip them. Required (not optional) so every branch must explicitly
    // decide what to store, keeping the max-diff path honest (issue #9054).
    maxValue: number,
    maxPercent = percent,
    maximumFractionDigits?: number,
  ) => {
    displayValues.set(stat, {
      value,
      percent,
      maxValue,
      ...(maxPercent !== percent ? { maxPercent } : {}),
      ...(maximumFractionDigits !== undefined ? { maximumFractionDigits } : {}),
    });
  };

  const baseVariables = {
    maxtoxicity: variables.maxtoxicity ?? 100,
    maxhp: variables.maxhp ?? 1000,
  };

  for (const stat of combatStatistics) {
    const exp = stats[stat];
    if (!exp) continue;

    if (!isBuffStatVisible(buff, stat, variables)) {
      // Empty values also remove conditionally hidden stats from a custom
      // statsTooltip instead of leaving raw {stat} placeholders behind.
      templateValues.set(stat, '');
      templateValues.set(stat + '.scaling', '');
      continue;
    }

    const value = evaluateScaling(
      { ...exp, eqn: undefined },
      {
        ...statsVariables,
        [exp.scaling ?? 'scaling']: 1,
        toxicity: exp.scaling === 'toxicity' ? 1 : baseVariables.maxtoxicity,
        maxtoxicity: baseVariables.maxtoxicity,
        maxhp: baseVariables.maxhp,
      },
      getTechniqueSlots(realm),
    );

    const ieSuffix = scalingBonusSuffix(exp, statsVariables);
    if (percentageCombatStats.has(stat)) {
      const sign = unsignedCombatStats.has(stat) ? '' : value > 0 ? '+' : '';
      templateValues.set(stat, `<num>${sign + formatNumber(value)}%</num>` + ieSuffix);
      // The scaling description's "up to a maximum of X%" appends its own
      // `<num>X%</num>` token to the rendered tooltip, so capture the max
      // value alongside the per-rate `value` so the diff pass can pair it
      // back to that token (issue #8826). Compute it with the same
      // calculateActualNumber describeScaling uses to keep the rendered body
      // identical to what `<num>` will display.
      const maxIsStacks = multiplicativePercentStats.has(stat);
      const maxValue = exp.max
        ? maxIsStacks
          ? Math.round(exp.max.value / exp.value)
          : calculateActualNumber(exp.max, statsVariables)
        : value;
      setDisplay(stat, value, true, maxValue, !maxIsStacks);
      templateValues.set(
        stat + '.scaling',
        describeScaling(
          exp,
          statsVariables,
          multiplicativePercentStats.has(stat) ? 'stacks' : 'percentage',
        ),
      );
    } else if (stat.includes('Disabled')) {
      // Disabled stats have no value
    } else if (
      (exp.stat === stat || exp.stat === 'power' || exp.stat === 'artefactpower') &&
      !altKeyDown
    ) {
      if (stat === 'defense') {
        templateValues.set(
          stat,
          `<num>${(value > 0 ? '+' : '') + formatNumber(exp.value * 10 * (exp.scalesWithRoomEffectiveness ? 1 + (statsVariables.roomEffectiveness ?? 0) / 100 : 1))}%</num>` +
            ieSuffix,
        );
        // `describeScaling(..., 'defense')` multiplies exp.max.value by 10 to
        // match the rendered percent body, so the captured max must use the
        // same scaling to keep `renderedStatMaxBody` and the diff pass in
        // sync.
        const defenseMaxValue = exp.max ? Math.floor(exp.max.value * 10) : exp.value * 10;
        setDisplay(stat, exp.value * 10, true, defenseMaxValue);
        templateValues.set(stat + '.scaling', describeScaling(exp, statsVariables, 'defense'));
      } else {
        // Display the FULL evaluated value (includes IE multiplier when isItem is true),
        // matching how percentageCombatStats display above. Previously displayed the BASE
        // (exp.value * 100) and relied on the IE suffix to convey scaling, which made
        // isItem buffs like Taproot Growth look unscaled.
        const itemScaledValue = evaluateScaling(
          { ...exp, eqn: undefined, stat: undefined },
          {
            ...statsVariables,
            [exp.scaling ?? 'scaling']: 1,
            toxicity: exp.scaling === 'toxicity' ? 1 : baseVariables.maxtoxicity,
            maxtoxicity: baseVariables.maxtoxicity,
            maxhp: baseVariables.maxhp,
          },
          getTechniqueSlots(realm),
          undefined,
          undefined,
          true,
        );

        // Convert to percentage and keep its fractional precision, so upgraded
        // per-stack rates such as 1.2% do not get floored to 1%.
        const percentageValue = itemScaledValue * 100;
        const maximumFractionDigits = Math.abs(percentageValue) < 1 ? 4 : 2;
        const displayValue = percentageValue;

        // Use `itemScaledValue` (which excludes the `scaling.stat` multiplier) for
        // the sign check, not the earlier `value`. For self-stat buffs like Bloom
        // Saturation's `maxtoxicity: { value: -0.05, stat: 'maxtoxicity' }`, `value`
        // multiplies by `variables.maxtoxicity` itself, which can be negative once
        // enough stacks have reduced the player's max toxicity. That flips the sign
        // and produces the bogus "+-5%" line. `itemScaledValue` (and the displayed
        // `displayValue`) carries the raw stat sign, so they agree.
        templateValues.set(
          stat,
          `<num>${(itemScaledValue > 0 ? '+' : '') + formatNumber(displayValue, { maximumFractionDigits })}%</num>` +
            ieSuffix,
        );
        // Mirror the percentageStats branch: capture `maxValue` so a harmony upgrade shows the inline diff against the rendered "maximum of X%" body (issue #10480).
        let displayedMaxValue = exp.max ? exp.max.value : displayValue / 100;
        if (exp.max?.scalesWithRoomEffectiveness) {
          displayedMaxValue *= 1 + (statsVariables.roomEffectiveness ?? 0) / 100;
        }
        if (exp.max?.isItem) {
          displayedMaxValue *= 1 + (statsVariables['itemEffectiveness'] ?? 0) / 100;
        }
        const maxValue = exp.max ? Math.floor(displayedMaxValue * 100) : displayValue;
        setDisplay(stat, displayValue, true, maxValue, true, maximumFractionDigits);
        templateValues.set(
          stat + '.scaling',
          describeScaling(exp, statsVariables, 'percentageScaled'),
        );
      }
    } else if (stat === 'power' && (exp.stat === 'power' || exp.stat === 'artefactpower')) {
      templateValues.set(
        stat,
        `<num>${(value > 0 ? '+' : '') + formatNumber(value)}</num>` + ieSuffix,
      );
      setDisplay(stat, value, false, value);
      templateValues.set(stat + '.scaling', describeScaling(exp, statsVariables));
    } else if (stat === 'defense') {
      if (!exp.stat || exp.stat === 'power' || exp.stat === 'artefactpower') {
        templateValues.set(
          stat,
          `<num>${(value > 0 ? '+' : '') + formatNumber(value)}</num>` + ieSuffix,
        );
        setDisplay(stat, value, false, value);
        templateValues.set(stat + '.scaling', describeScaling(exp, statsVariables));
      } else {
        templateValues.set(
          stat,
          `<num>${(value > 0 ? '+' : '') + formatNumber(exp.value * 10 * (exp.scalesWithRoomEffectiveness ? 1 + (statsVariables.roomEffectiveness ?? 0) / 100 : 1))}%</num>` +
            ieSuffix,
        );
        setDisplay(stat, exp.value * 10, true, exp.value * 10);
        templateValues.set(stat + '.scaling', describeScaling(exp, statsVariables, 'defense'));
      }
    } else {
      templateValues.set(
        stat,
        `<num>${(value > 0 ? '+' : '') + formatNumber(value)}</num>` + ieSuffix,
      );
      setDisplay(stat, value, false, value);
      templateValues.set(stat + '.scaling', describeScaling(exp, statsVariables));
    }
  }

  return { templateValues, displayValues };
}

/**
 * Generates the stats tooltip string for a buff.
 * For buffs with custom statsTooltip, expands the template fully then extracts numeric placeholders.
 * For buffs without custom statsTooltip, generates individual stat line templates.
 *
 * @param buff - The buff to generate stats tooltip for
 * @param options - Configuration options
 * @returns The tooltip result with template and stat line templates
 */
export function getBuffStatsTooltipString(
  buff: Buff,
  options: BuffStatsTooltipOptions,
): BuffStatsTooltipResult | null {
  if (!buff.stats) {
    return null;
  }

  const { templateValues, displayValues } = buildStatTemplateValues(buff, options);
  const statLines: string[] = [];

  if (buff.statsTooltip) {
    const deferred = isTranslatable(buff.statsTooltip);
    const variables = isTranslatable(buff.statsTooltip) ? buff.statsTooltip.variables : undefined;
    // Buff has custom statsTooltip - expand all placeholders first
    // This includes both {stat} values and {stat.scaling} descriptions
    const expandedTooltip = substituteTemplatePlaceholders(
      getRawTemplate(buff.statsTooltip),
      templateValues,
    );

    // Extract numeric values and create translation template BEFORE expanding tags,
    // so the template retains <name>/<num> tags rather than expanded spans.
    const template = deferred
      ? expandedTooltip
      : extractNumericPlaceholders(expandedTooltip).template;

    // Finalize (convert tags, trim, capitalize) but don't add period for custom templates
    const finalizedTooltip = finalizeTooltip(
      getExpandedTemplate(tr(expandedTooltip, variables)),
      false,
    );

    return {
      tooltip: finalizedTooltip,
      template,
      variables,
      statLines: [],
      statValues: displayValues,
    };
  } else {
    // No custom statsTooltip - generate individual stat lines with actual values
    for (const stat of combatStatistics) {
      const exp = buff.stats[stat];
      if (!exp) continue;
      if (!isBuffStatVisible(buff, stat, options.variables)) continue;

      if (stat.includes('Disabled')) {
        // Use English stat name - the entire line will be translated as a unit in BuffTooltip
        statLines.push(combatStatToName[stat]);
      } else {
        const statValue = templateValues.get(stat) ?? '';
        const scalingText = templateValues.get(stat + '.scaling') ?? '';
        const prefix = exp.eqn === 'toxicity/maxtoxicity' ? 'Up to ' : '';
        // Use English stat name - the entire line will be translated as a unit in BuffTooltip
        const label =
          stat === 'noneBoost' && buff.noneType ? `${buff.noneType} Boost` : combatStatToName[stat];
        const fullLine = `${label}: ${prefix}${statValue}${scalingText}`;

        // Store the full line with actual numbers (not the template)
        statLines.push(fullLine);
      }
    }

    return {
      tooltip: '',
      template: '',
      statLines,
      statValues: displayValues,
    };
  }
}

/** Whether a buff stat should be included in tooltip-only presentation. */
export function isBuffStatVisible(
  buff: Buff,
  stat: CombatStatistic,
  variables: Record<string, number>,
): boolean {
  const condition = buff.stats?.[stat]?.tooltipCondition;
  if (!condition) return true;
  return Boolean(evalExpNoFloor(condition, getBuffTooltipConditionVariables(buff, variables)));
}
