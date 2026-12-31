import { AuctionAbility } from '../types/auction';
import type { Translatable } from '../types/translatable';
import { t, getRawTemplate, insertNumericPlaceholders, isTranslatable } from './translation';
import {
  substituteTemplatePlaceholders,
  extractNumericPlaceholders,
  finalizeTooltip,
} from '../components/tooltip/tooltipUtils';

/**
 * Options for generating an auction ability tooltip string.
 */
export interface GetAuctionAbilityTooltipOptions {
  /** Charisma discount multiplier. Defaults to 1 (no discount). */
  discountMult?: number;
  /** If true, returns the template string before translation (with placeholders like {0}, {1}). */
  rawTemplate?: boolean;
}

/**
 * Generates a tooltip string for an auction ability.
 *
 * @param ability - The auction ability to generate a tooltip for
 * @param options - Optional configuration
 * @returns The tooltip string with formatting tags
 */
export function getAuctionAbilityTooltipString(
  ability: AuctionAbility,
  options?: GetAuctionAbilityTooltipOptions,
): string {
  const discountMult = options?.discountMult ?? 1;
  const rawTemplate = options?.rawTemplate ?? false;

  const templateValues = new Map<string, string>();

  for (let i = 0; i < ability.effects.length; i++) {
    const effect = ability.effects[i];

    const addTemplateValue = (key: string, value: string) => {
      templateValues.set(`[${i}].${key}`, value);
      templateValues.set(`${effect.kind}.${key}`, value);
      templateValues.set(key, value);
      templateValues.set(effect.kind, value);
    };

    switch (effect.kind) {
      case 'desire':
        addTemplateValue('desire', '' + Math.abs(Math.floor(effect.desireChange * discountMult)));
        break;
      case 'resource':
        addTemplateValue('amount', '' + effect.amount);
        addTemplateValue('resource', '' + effect.resource);
        break;
      case 'eliminate':
        break;
    }
  }

  // Preserve variables from TranslatableString for later substitution
  let tooltipVariables: Record<string, Translatable | number> | undefined;
  if (ability.tooltip && isTranslatable(ability.tooltip)) {
    tooltipVariables = ability.tooltip.variables;
  }

  // Get the raw template string from the Translatable
  const template = getRawTemplate(ability.tooltip);

  // 1. Substitute all placeholders to get the fully expanded text
  const substituted = substituteTemplatePlaceholders(template, templateValues);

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
