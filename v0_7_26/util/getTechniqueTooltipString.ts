import { ReactNode } from 'react';
import { Buff } from '../types/buff';
import { Technique } from '../types/technique';
import { CombatEntity } from '../types/entity';
import { describeTechniqueEffects } from '../components/tooltip/describeTechniqueEffects';
import { getVariablesFromEntity } from './getVariablesFromEntity';
import type { Translatable } from '../types/translatable';
import { t, isTranslatable, getRawTemplate, insertNumericPlaceholders } from './translation';
import { calculatePower, PowerBuckets, applyEnhancementToArtefactPower } from './calculatePower';
import {
  extractNumericPlaceholders,
  finalizeTooltip,
} from '../components/tooltip/tooltipUtils';
import { getTypeValueFromVariables } from './getTypeValueFromVariables';
import { createDefaultEntity } from './buffTooltipHelpers';
import { evalExpNoFloor } from './evalExpNoFloor';
import { getTechniqueTypes } from './techniqueTypes';
import { applyTechniqueAttunements } from './techniqueFromKnown';

/**
 * Options for generating a technique tooltip string.
 */
export interface GetTechniqueTooltipOptions {
  /** The entity using the technique. If not provided, uses default values. */
  entity?: CombatEntity;
  /** Callback for registering buffs that should have auxiliary tooltips. */
  addBuff?: (buff: Buff, onTarget: boolean) => void;
  /** Array to collect auxiliary React nodes (buff tooltips, etc.). */
  aux?: ReactNode[];
  /** Set of already created auxiliary tooltips to avoid duplicates. */
  alreadyCreated?: Set<string>;
  /** Pre-computed variables. If not provided, will be computed from entity. */
  variables?: Record<string, number>;
  /** If true, returns the template string before value substitution (with placeholders like {[0].amount}). */
  rawTemplate?: boolean;
  /** Whether to apply sentence capitalization/punctuation. Defaults to true. */
  finalize?: boolean;
}

/**
 * Generates a tooltip string for a technique.
 *
 * This utility function extracts the tooltip generation logic and makes it reusable.
 * It can be used in two modes:
 *
 * 1. Simple mode (no callbacks): Just returns the tooltip string
 *    `getTechniqueTooltipString(technique)`
 *
 * 2. Full mode (with callbacks): Also populates auxiliary tooltips
 *    `getTechniqueTooltipString(technique, { entity, opponent, addBuff, aux, alreadyCreated, variables })`
 *
 * The returned string may contain HTML-like formatting tags (e.g., <num>, <buff>, <name>)
 * that can be parsed for display.
 *
 * @param technique - The technique to generate a tooltip for
 * @param options - Optional configuration for entity, opponent, and callbacks
 * @returns The tooltip string with formatting tags
 */
export function getTechniqueTooltipString(
  technique: Technique,
  options?: GetTechniqueTooltipOptions,
): string {
  const entity = options?.entity ?? createDefaultEntity();
  technique = applyTechniqueAttunements(technique, entity.attunements);

  // Use provided variables or compute them. Always spread the result of
  // getVariablesFromEntity because we mutate `variables` below (converted, hp,
  // power) and the cached entry is frozen in dev mode.
  const variables = options?.variables
    ? { ...options.variables }
    : { ...getVariablesFromEntity(entity, undefined).asRecord() };

  if (!options?.variables) {
    variables.converted = 1;
    variables.hp = variables.maxhp;

    // Calculate power with technique modifiers
    const techniqueTypes = getTechniqueTypes(technique);
    const powerBuckets: PowerBuckets = {
      basePower: entity.stats.power,
      enhancement: technique.enhancement ?? 0,
      buffPower: variables.power - entity.stats.power,
      affinityMult: getTypeValueFromVariables(variables, 'Affinity', techniqueTypes, technique.noneType),
      boostMult: getTypeValueFromVariables(variables, 'Boost', techniqueTypes, technique.noneType),
      masteryMult: 0,
    };

    if (technique.mastery) {
      for (const mastery of technique.mastery) {
        if (mastery.kind === 'power' && !mastery.condition) {
          powerBuckets.masteryMult += mastery.percentage / 100;
        }
      }
    }
    variables.power = calculatePower(powerBuckets);
    applyEnhancementToArtefactPower(variables, technique.enhancement ?? 0);
  }

  // Use provided callbacks or no-ops
  const aux = options?.aux ?? [];
  const alreadyCreated = options?.alreadyCreated ?? new Set<string>();
  const addBuff = options?.addBuff ?? (() => {});

  const rawTemplate = options?.rawTemplate ?? false;

  // Preserve variables from TranslatableString for later substitution
  let tooltipVariables: Record<string, Translatable | number> | undefined;
  if (technique.tooltip && isTranslatable(technique.tooltip)) {
    tooltipVariables = technique.tooltip.variables;
  }
  // Also check additionalTooltip for variables (merge if both have variables)
  if (technique.additionalTooltip && isTranslatable(technique.additionalTooltip)) {
    tooltipVariables = { ...tooltipVariables, ...technique.additionalTooltip.variables };
  }

  // Generate the base effects tooltip (returns substituted text, not translated)
  const baseEffects = technique.effects.filter((e) => !e.isAdditionalTooltip);
  let effectsTooltip = describeTechniqueEffects(
    technique.tooltip,
    baseEffects,
    technique.triggeredEffects ?? [],
    entity,
    addBuff,
    variables,
    aux,
    alreadyCreated,
    technique,
  );

  // Handle additional effects (effects marked with isAdditionalTooltip)
  const additionalEffects = technique.effects.filter((e) => e.isAdditionalTooltip);
  if (additionalEffects.length > 0) {
    const additionalTooltip = describeTechniqueEffects(
      undefined,
      additionalEffects,
      technique.triggeredEffects ?? [],
      entity,
      addBuff,
      variables,
      aux,
      alreadyCreated,
      technique,
    );
    if (effectsTooltip) {
      const trimmedEffectsTooltip = effectsTooltip.trimEnd();
      if (!/[.!?:。！？]$/.test(trimmedEffectsTooltip)) {
        effectsTooltip = `${trimmedEffectsTooltip}.`;
      }
      effectsTooltip += '<br /><br />';
    }
    effectsTooltip += 'Then ' + additionalTooltip[0].toLowerCase() + additionalTooltip.slice(1);
  }

  // Append any additional static tooltip text
  if (technique.additionalTooltip) {
    effectsTooltip += (effectsTooltip ? '<br /><br />' : '') + technique.additionalTooltip;
  }

  // Now do the final translation pass:
  // 1. Extract numeric values and replace with {0}, {1}, etc.
  const { template: numberTemplate, values: numberValues } =
    extractNumericPlaceholders(effectsTooltip);

  // In extraction mode retain the pre-translation template. At runtime translate,
  // restore values, and apply the normal tooltip formatting.
  let result = rawTemplate
    ? numberTemplate
    : finalizeTooltip(
        insertNumericPlaceholders(t(numberTemplate, tooltipVariables), numberValues),
        options?.finalize ?? true,
      );

  const activeFragments = rawTemplate
    ? undefined
    : technique.tooltipFragments?.fragments.filter((fragment) =>
        Boolean(evalExpNoFloor(fragment.condition, variables)),
      );
  if (activeFragments?.length) {
    const separator = technique.tooltipFragments?.separator ?? '<br />';
    const fragments = activeFragments.map((fragment) =>
      getTechniqueTemplateString(technique, fragment.tooltip, {
        ...options,
        entity,
        variables,
        rawTemplate,
      }),
    );
    result += fragments.join(separator);
  }

  return result;
}

/** Expands an arbitrary authored template with the technique's normal effect variables. */
export function getTechniqueTemplateString(
  technique: Technique,
  template: string,
  options?: GetTechniqueTooltipOptions,
): string {
  return getTechniqueTooltipString(
    {
      ...technique,
      tooltip: getRawTemplate(template),
      additionalTooltip: undefined,
      tooltipFragments: undefined,
      childTooltips: undefined,
      childBuffs: undefined,
      effects: technique.effects.map((effect) => ({ ...effect, isAdditionalTooltip: false })),
    },
    options,
  );
}
