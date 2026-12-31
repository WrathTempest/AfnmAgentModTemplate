import { IntimateTechnique, IntimateResource } from '../types/dualCultivation';
import type { Translatable } from '../types/translatable';
import { insertNumericPlaceholders, t, isTranslatable } from './translation';
import {
  extractNumericPlaceholders,
  finalizeTooltip,
} from '../components/tooltip/tooltipUtils';
import { describeIntimateTechniqueEffects } from '../components/tooltip/describeIntimateTechniqueEffects';

/**
 * Options for generating an intimate technique tooltip string.
 */
export interface GetIntimateTechniqueTooltipOptions {
  /** Current resource values. */
  resources?: Record<IntimateResource, number>;
  /** Type multiplier from traits. */
  typeMultiplier?: number;
  /** Charisma multiplier applied to positive satisfaction gains. */
  satisfactionMultiplier?: number;
  /** If true, returns the template string before translation (with placeholders like {0}, {1}). */
  rawTemplate?: boolean;
}

/**
 * Default resources used when none are provided.
 */
const DEFAULT_RESOURCES: Record<IntimateResource, number> = {
  pain: 0,
  harmony: 0,
  excitement: 0,
  rhythm: 0,
};

/**
 * Generates a tooltip string for an intimate technique.
 *
 * @param technique - The intimate technique to generate a tooltip for
 * @param options - Optional configuration
 * @returns The tooltip string with formatting tags
 */
export function getIntimateTechniqueTooltipString(
  technique: IntimateTechnique,
  options?: GetIntimateTechniqueTooltipOptions,
): string {
  const resources = options?.resources ?? DEFAULT_RESOURCES;
  const typeMultiplier = options?.typeMultiplier ?? 0;
  const satisfactionMultiplier = options?.satisfactionMultiplier ?? 1;
  const rawTemplate = options?.rawTemplate ?? false;

  // Preserve variables from TranslatableString for later substitution
  let tooltipVariables: Record<string, Translatable | number> | undefined;
  if (technique.tooltip && isTranslatable(technique.tooltip)) {
    tooltipVariables = technique.tooltip.variables;
  }

  // 1. Get the substituted template from describeIntimateTechniqueEffects
  const substituted = describeIntimateTechniqueEffects(
    technique.tooltip,
    technique.effects,
    resources,
    typeMultiplier,
    satisfactionMultiplier,
  );

  // 2. Extract numeric values and replace with {0}, {1}, etc.
  const { template: numberTemplate, values: numberValues } =
    extractNumericPlaceholders(substituted);

  // If rawTemplate, return the pre-translation template (for i18n extraction)
  if (rawTemplate) {
    return numberTemplate;
  }

  // 3. Translate the template (with numeric placeholders and original tr() variables)
  const translated = t(numberTemplate, tooltipVariables);

  // 4. Re-insert the actual numbers
  const reinserted = insertNumericPlaceholders(translated, numberValues);

  // 5. Finalize (convert tags, add period, capitalize)
  return finalizeTooltip(reinserted);
}
