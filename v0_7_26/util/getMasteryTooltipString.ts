import { Buff } from '../types/buff';
import { Technique, TechniqueMastery } from '../types/technique';
import { CombatEntity } from '../types/entity';
import type { Translatable } from '../types/translatable';
import { getRawTemplate, insertNumericPlaceholders, t, isTranslatable } from './translation';
import {
  extractNumericPlaceholders,
  finalizeTooltip,
} from '../components/tooltip/tooltipUtils';
import { describeTechniqueCondition } from '../components/tooltip/describeTechniqueCondition';
import { describeTechniqueEffects } from '../components/tooltip/describeTechniqueEffects';
import { createDefaultEntity } from './buffTooltipHelpers';

/**
 * Options for generating a mastery tooltip string.
 */
export interface GetMasteryTooltipOptions {
  /** The entity for context. If not provided, uses default values. */
  entity?: CombatEntity;
  /** Callback for registering buffs that should have auxiliary tooltips. */
  addBuff?: (buff: Buff, onTarget: boolean) => void;
  /** Pre-computed variables. If not provided, will use defaults. */
  variables?: Record<string, number>;
  /** If true, returns the template string before value substitution (with placeholders like {0}). */
  rawTemplate?: boolean;
  /** The parent technique, used to apply dropletBoost / openerBoost / finisherBoost to mastery-effect previews. */
  parentTechnique?: Pick<Technique, 'dropletCost' | 'stanceRestriction'>;
}

/**
 * Generates the raw mastery tooltip (before translation).
 */
function describeMastery(
  mastery: TechniqueMastery,
  entity: CombatEntity,
  addBuff: (buff: Buff, onTarget: boolean) => void,
  variables: Record<string, number>,
  parentTechnique?: Pick<Technique, 'dropletCost' | 'stanceRestriction'>,
): string {
  if (mastery.tooltip) {
    const tooltipStr = getRawTemplate(mastery.tooltip);
    if (mastery.kind === 'effect') {
      const result = describeTechniqueEffects(
        tooltipStr,
        mastery.effects,
        [],
        entity,
        addBuff,
        variables,
        [],
        new Set(),
        parentTechnique,
      );
      return result.substring(0, 1).toUpperCase() + result.substring(1);
    }
    return tooltipStr.substring(0, 1).toUpperCase() + tooltipStr.substring(1);
  }

  const condition = mastery.condition
    ? describeTechniqueCondition(mastery.condition, addBuff) + ' '
    : '';

  switch (mastery.kind) {
    case 'power': {
      const verb = condition ? 'increase' : 'Increase';
      return `${condition}${verb} technique power by <num>${mastery.percentage}%</num>.`;
    }
    case 'effect': {
      const tooltipStr = mastery.tooltip ? getRawTemplate(mastery.tooltip) : undefined;
      const result =
        condition +
        describeTechniqueEffects(
          tooltipStr,
          mastery.effects,
          [],
          entity,
          addBuff,
          variables,
          [],
          new Set(),
          parentTechnique,
        );
      return result.substring(0, 1).toUpperCase() + result.substring(1);
    }
    case 'critchance':
      return `${condition}Increase technique critical chance by <num>${mastery.percentage}%</num>.`;
    case 'critmultiplier':
      return `${condition}Increase technique critical multiplier by <num>${mastery.percentage}%</num>.`;
    case 'upgrade':
      return `Increase <name>${mastery.upgradeKey}</name> by <num>${mastery.change}</num>.`;
    case 'overwriteEffects':
      return mastery.tooltip;
  }
}

/**
 * Generates a tooltip string for a technique mastery.
 *
 * @param mastery - The mastery to generate a tooltip for
 * @param options - Optional configuration
 * @returns The tooltip string with formatting tags
 */
export function getMasteryTooltipString(
  mastery: TechniqueMastery,
  options?: GetMasteryTooltipOptions,
): string {
  const entity = options?.entity ?? createDefaultEntity();
  const addBuff = options?.addBuff ?? (() => {});
  const variables = options?.variables ?? { power: 100, converted: 1 };
  const rawTemplate = options?.rawTemplate ?? false;

  // Preserve variables from TranslatableString for later substitution
  let tooltipVariables: Record<string, Translatable | number> | undefined;
  if (mastery.tooltip && isTranslatable(mastery.tooltip)) {
    tooltipVariables = mastery.tooltip.variables;
  }

  // Generate the raw mastery tooltip
  const tooltip = describeMastery(mastery, entity, addBuff, variables, options?.parentTechnique);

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
