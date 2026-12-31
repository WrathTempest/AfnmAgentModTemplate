import { CraftingBuff } from '../types/craftingBuff';
import { CraftingTechniqueMastery } from '../types/craftingTechnique';
import type { Translatable } from '../types/translatable';
import { getRawTemplate, insertNumericPlaceholders, t, isTranslatable } from './translation';
import {
  extractNumericPlaceholders,
  finalizeTooltip,
} from '../components/tooltip/tooltipUtils';
import { describeCraftingTechniqueEffects } from '../components/tooltip/describeCraftingTechniqueEffects';
import { describeCraftingTechniqueCondition } from '../components/tooltip/describeCraftingTechniqueCondition';

/**
 * Options for generating a crafting mastery tooltip string.
 */
export interface GetCraftingMasteryTooltipOptions {
  /** Callback for registering buffs that should have auxiliary tooltips. */
  addBuff?: (buff: CraftingBuff) => void;
  /** Pre-computed variables. If not provided, will use defaults. */
  variables?: Record<string, number>;
  /** If true, returns the template string before value substitution (with placeholders like {0}). */
  rawTemplate?: boolean;
}

/**
 * Generates the raw crafting mastery tooltip (before translation).
 */
function describeCraftingMastery(
  mastery: CraftingTechniqueMastery,
  addBuff: (buff: CraftingBuff) => void,
  variables: Record<string, number>,
): string {
  if (mastery.tooltip) {
    const tooltipStr = getRawTemplate(mastery.tooltip);
    if (mastery.kind === 'effect') {
      const result = describeCraftingTechniqueEffects(
        tooltipStr,
        mastery.effects,
        addBuff,
        variables,
      );
      return result.substring(0, 1).toUpperCase() + result.substring(1);
    }
    return tooltipStr.substring(0, 1).toUpperCase() + tooltipStr.substring(1);
  }

  const condition = mastery.condition
    ? describeCraftingTechniqueCondition(mastery.condition, addBuff) + ' '
    : '';

  switch (mastery.kind) {
    case 'control':
      return `${condition}Increase action control by <num>${mastery.percentage}%</num>.`;
    case 'intensity':
      return `${condition}Increase action intensity by <num>${mastery.percentage}%</num>.`;
    case 'effect': {
      const tooltipStr = mastery.tooltip ? getRawTemplate(mastery.tooltip) : '';
      const result =
        condition +
        describeCraftingTechniqueEffects(tooltipStr, mastery.effects, addBuff, variables);
      return result.substring(0, 1).toUpperCase() + result.substring(1);
    }
    case 'critchance':
      return `${condition}Increase action critical chance by <num>${mastery.percentage}%</num>.`;
    case 'critmultiplier':
      return `${condition}Increase action critical multiplier by <num>${mastery.percentage}%</num>.`;
    case 'upgrade':
      return `${condition}Increase <name>${mastery.upgradeKey}</name> by <num>${mastery.change}</num>.`;
    case 'poolcost':
      return `${condition}Reduce qi pool cost by <num>${Math.floor(mastery.change * 100)}%</num>.`;
    case 'stabilitycost':
      return `${condition}Reduce stability cost by <num>${Math.floor(mastery.change * 100)}%</num>.`;
    case 'successchance':
      return `${condition}Increase success chance by <num>${Math.floor(mastery.change * 100)}%</num>.`;
  }
}

/**
 * Generates a tooltip string for a crafting technique mastery.
 *
 * @param mastery - The mastery to generate a tooltip for
 * @param options - Optional configuration
 * @returns The tooltip string with formatting tags
 */
export function getCraftingMasteryTooltipString(
  mastery: CraftingTechniqueMastery,
  options?: GetCraftingMasteryTooltipOptions,
): string {
  const addBuff = options?.addBuff ?? (() => {});
  const variables = options?.variables ?? { control: 100, intensity: 100 };
  const rawTemplate = options?.rawTemplate ?? false;

  // Preserve variables from TranslatableString for later substitution
  let tooltipVariables: Record<string, Translatable | number> | undefined;
  if (mastery.tooltip && isTranslatable(mastery.tooltip)) {
    tooltipVariables = mastery.tooltip.variables;
  }

  // Generate the raw mastery tooltip
  const tooltip = describeCraftingMastery(mastery, addBuff, variables);

  return formatMasteryTooltip(tooltip, rawTemplate, tooltipVariables);
}

export function formatMasteryTooltip(
  tooltip: string,
  rawTemplate = false,
  tooltipVariables?: Record<string, Translatable | number>,
): string {
  // Extract numeric values and replace with {0}, {1}, etc.
  const { template: numberTemplate, values: numberValues } = extractNumericPlaceholders(tooltip);

  // If rawTemplate, return the pre-translation template (for i18n extraction)
  if (rawTemplate) {
    return numberTemplate;
  }

  // Translate the template (with numeric placeholders and original tr() variables)
  const translated = t(numberTemplate, tooltipVariables);

  // Re-insert the actual numbers
  const reinserted = insertNumericPlaceholders(translated, numberValues);

  // Finalize (convert tags, add period, capitalize)
  return finalizeTooltip(reinserted);
}
