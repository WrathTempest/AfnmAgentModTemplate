import { CraftingBuff } from '../types/craftingBuff';
import { CraftingTechnique } from '../types/craftingTechnique';
import { describeCraftingTechniqueEffects } from '../components/tooltip/describeCraftingTechniqueEffects';
import type { Translatable } from '../types/translatable';
import { insertNumericPlaceholders, t, isTranslatable } from './translation';
import {
  extractNumericPlaceholders,
  finalizeTooltip,
} from '../components/tooltip/tooltipUtils';

/**
 * Options for generating a crafting technique tooltip string.
 */
export interface GetCraftingTechniqueTooltipOptions {
  /** Pre-computed variables from getCraftingVariables. */
  variables?: Record<string, number>;
  /** Callback for registering buffs that should have auxiliary tooltips. */
  addBuff?: (buff: CraftingBuff) => void;
  /** If true, returns the template string before value substitution (with placeholders like {0}, {1}). */
  rawTemplate?: boolean;
}

/**
 * Default variables used when none are provided.
 *
 * Keys must mirror those produced at runtime by getVariablesFromCraftingEntity (lowercase
 * `maxstability` / `maxpool` / `maxtoxicity`). Any mismatch silently changes which branch
 * eqns like `stability / maxstability` take during extraction (e.g. undefined `maxstability`
 * defaults to 0 → ratio Infinity → tooltip renders "∞" instead of the placeholder), and the
 * runtime tooltip string then no longer matches the extracted translation key.
 */
const DEFAULT_VARIABLES: Record<string, number> = {
  control: 100,
  intensity: 100,
  stability: 100,
  maxstability: 100,
  pool: 100,
  maxpool: 100,
  completion: 0,
  perfection: 0,
  toxicity: 0,
  maxtoxicity: 100,
};

/**
 * Generates a tooltip string for a crafting technique.
 *
 * This utility function extracts the tooltip generation logic and makes it reusable.
 *
 * @param technique - The crafting technique to generate a tooltip for
 * @param options - Optional configuration for variables and callbacks
 * @returns The tooltip string with formatting tags
 */
export function getCraftingTechniqueTooltipString(
  technique: CraftingTechnique,
  options?: GetCraftingTechniqueTooltipOptions,
): string {
  const variables = options?.variables ? { ...options.variables } : { ...DEFAULT_VARIABLES };
  const addBuff = options?.addBuff ?? (() => {});
  const rawTemplate = options?.rawTemplate ?? false;

  // Preserve variables from TranslatableString for later substitution
  let tooltipVariables: Record<string, Translatable | number> | undefined;
  if (technique.tooltip && isTranslatable(technique.tooltip)) {
    tooltipVariables = technique.tooltip.variables;
  }

  // Get the substituted tooltip (not yet translated). Pass
  // `triggeredEffects` so author-written tooltips can reference values
  // from a technique's reaction blocks via the `{trigger0.<kind>.<field>}`
  // form, mirroring how combat-side tooltips reach into triggered effects.
  const effectsTooltip = describeCraftingTechniqueEffects(
    technique.tooltip,
    technique.effects,
    addBuff,
    variables,
    technique.triggeredEffects,
  );

  // 1. Extract numeric values and replace with {0}, {1}, etc.
  const { template: numberTemplate, values: numberValues } =
    extractNumericPlaceholders(effectsTooltip);

  // If rawTemplate, return the pre-translation template (for i18n extraction)
  if (rawTemplate) {
    return numberTemplate;
  }

  // 2. Translate the template (with numeric placeholders and original tr() variables)
  const translated = t(numberTemplate, tooltipVariables);

  // 3. Re-insert the actual numbers
  const reinserted = insertNumericPlaceholders(translated, numberValues);

  // 4. Finalize (convert tags, add period, capitalize)
  return finalizeTooltip(reinserted);
}
