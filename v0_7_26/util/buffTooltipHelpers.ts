import { Buff } from '../types/buff';
import { CombatEntity } from '../types/entity';
import { evaluateScaling, evaluateDefensiveScaling } from './evaluateScaling';
import { getTechniqueSlots } from './getTechniqueSlots';
import { getVariablesFromEntity } from './getVariablesFromEntity';
import { describeScaling } from '../components/tooltip/describeScaling';
import {
  substituteTemplatePlaceholders,
  translateBuffTemplate,
  finalizeTooltip,
} from '../components/tooltip/tooltipUtils';
import type { Translatable } from '../types/translatable';
import { getRawTemplate, isTranslatable } from './translation';
import { evalExp } from './evalExpNoFloor';
import { formatNumber } from './formatNumber';
import { CombatStatsMap } from '../types/stat';
import { getBlockTemplate } from './buffEffectRenderers';
import { describeTechniqueCondition } from '../components/tooltip/describeTechniqueCondition';

/**
 * Default stats used when no entity is provided.
 */
export const DEFAULT_STATS: CombatStatsMap = {
  maxhp: 1000,
  hp: 1000,
  maxbarrier: 100,
  barrier: 0,
  maxtoxicity: 100,
  toxicity: 0,
  resistance: 0,
  pillsPerRound: 1,
  itemEffectiveness: 0,
  power: 100,
  artefactCritChance: 0,
  artefactpower: 100,
  critchance: 0,
  defense: 0,
  protection: 0,
  dr: 0,
  barrierDR: 0,
  barrierDegenReduction: 0,
  barrierMitigation: 0,
  lifesteal: 0,
  critmultiplier: 150,
  vulnerability: 0,
  weakness: 0,
  fistBoost: 0,
  blossomBoost: 0,
  weaponBoost: 0,
  cloudBoost: 0,
  bloodBoost: 0,
  celestialBoost: 0,
  noneBoost: 0,
  fistAffinity: 0,
  blossomAffinity: 0,
  weaponAffinity: 0,
  cloudAffinity: 0,
  bloodAffinity: 0,
  celestialAffinity: 0,
  noneAffinity: 0,
  qiDroplets: 0,
  fistDisabled: 0,
  bloodDisabled: 0,
  blossomDisabled: 0,
  cloudDisabled: 0,
  celestialDisabled: 0,
  weaponDisabled: 0,
  noneDisabled: 0,
  fistResistance: 0,
  blossomResistance: 0,
  weaponResistance: 0,
  cloudResistance: 0,
  bloodResistance: 0,
  celestialResistance: 0,
  damageBoost: 0,
  healingBoost: 0,
  barrierBoost: 0,
  overheal: 0,
  vitalOverheal: 0,
  barrierBleed: 0,
  lifeToBarrier: 0,
  barrierBleedImmunity: 0,
  formationPartRecovery: 0,
  pillReplication: 0,
  overcrit: 0,
  overcritCapBonus: 0,
  pillsDisabled: 0,
  dropletsDisabled: 0,
  temphp: 0,
  temphpBoost: 0,
  temphpDecayReduction: 0,
  excessDropletsCost: 0,
  excessDropletsBarrierCost: 0,
  dropletBoost: 0,
  dropletCostReduction: 0,
  openerBoost: 0,
  finisherBoost: 0,
};

/**
 * Creates a minimal mock entity for tooltip generation when no entity is provided.
 */
export function createDefaultEntity(): CombatEntity {
  return {
    entityType: 'Player',
    image: '',
    realm: 'qiCondensation',
    realmProgress: 'Early',
    stats: { ...DEFAULT_STATS },
    stance: { name: '', techniques: [] },
    stanceRotationIndex: 0,
    stanceRotation: [],
    usedOverrides: [],
    usedPills: [],

    buffs: [],
    artefacts: [],
    messages: [],
    animations: [],
    renderScale: 1,
    effectTracking: {},
  };
}

/**
 * Generates template values for buff effects.
 */

/**
 * Builds the auto-generated template blocks for a buff's effects.
 *
 * Each element in the returned array corresponds to one trigger context
 * (e.g. "Before each technique ...", "At the end of each round ...").
 * The strings contain placeholder tokens (e.g. `{round.[0].amount}`) that
 * are substituted later by `generateBuffTemplate` using templateValues from
 * `getBlockValues`.
 */
export function buildAutoBuffBlocks(
  buff: Buff,
  entity: CombatEntity,
  variables?: Record<string, number>,
): string[] {
  const blocks: string[] = [];

  const pushIfChildren = (prefix: string, inner: string, suffix = '.') => {
    if (inner.trim().length === 0) {
      return;
    }
    blocks.push(prefix + inner + suffix);
  };

  const beforeEffects = buff.beforeTechniqueEffects ?? [];
  if (beforeEffects.length > 0) {
    const inner = getBlockTemplate('technique', beforeEffects, entity);
    if (beforeEffects.find((e) => e.kind === 'negate' && e.condition === undefined)) {
      pushIfChildren('Before the next technique ', inner);
    } else {
      pushIfChildren('Before each technique ', inner);
    }
  }

  const afterEffects = buff.afterTechniqueEffects ?? [];
  if (afterEffects.length > 0) {
    const inner = getBlockTemplate('afterTechnique', afterEffects, entity);
    if (afterEffects.find((e) => e.kind === 'negate' && e.condition === undefined)) {
      pushIfChildren('After the next technique ', inner);
    } else {
      pushIfChildren('After each technique ', inner);
    }
  }

  if (buff.onRoundStartEffects && buff.onRoundStartEffects.length > 0) {
    const inner = getBlockTemplate('roundStart', buff.onRoundStartEffects, entity);
    if (buff.onRoundStartEffects.find((e) => e.kind === 'negate' && e.condition === undefined)) {
      pushIfChildren('At the start the round ', inner);
    } else {
      pushIfChildren('At the start of each round ', inner);
    }
  }

  if (buff.onCombatStartEffects && buff.onCombatStartEffects.length > 0) {
    const inner = getBlockTemplate('combatStart', buff.onCombatStartEffects, entity);
    pushIfChildren('At the start of combat ', inner);
  }

  const roundEffects = buff.onRoundEffects ?? [];
  if (roundEffects.length > 0) {
    if (roundEffects.length === 1 && roundEffects[0].kind === 'negate') {
      blocks.push('Removed at the end of the round.');
    } else {
      if (roundEffects.find((e) => e.kind === 'negate' && e.condition === undefined)) {
        if (buff.canStack === false) {
          const effectsWithoutNegate = roundEffects.filter(
            (e) => !(e.kind === 'negate' && e.condition === undefined),
          );
          if (effectsWithoutNegate.length > 0) {
            const inner = getBlockTemplate('round', effectsWithoutNegate, entity);
            if (inner.trim().length === 0) {
              blocks.push('Removed at the end of the round.');
            } else {
              blocks.push('At the end of the round, removed to ' + inner + '.');
            }
          } else {
            blocks.push('Removed at the end of the round.');
          }
        } else {
          const inner = getBlockTemplate('round', roundEffects, entity);
          pushIfChildren('At the end of the round ', inner);
        }
      } else {
        if (roundEffects.find((e) => e.kind === 'add' && e.amount.value == 0)) {
          const inner = getBlockTemplate('round', roundEffects, entity);
          if (inner.trim().length > 0) {
            blocks.push(inner);
          }
        } else {
          const inner = getBlockTemplate('round', roundEffects, entity);
          pushIfChildren('At the end of each round ', inner);
        }
      }
    }
  }

  if (buff.interceptBuffEffects) {
    for (const intercept of buff.interceptBuffEffects) {
      // statFilter-only interceptors name a category rather than a specific
      // buff; describe what triggers them in plain language.
      let targetDesc: string;
      if (intercept.buff !== undefined) {
        targetDesc = `<name>${typeof intercept.buff === 'string' ? intercept.buff : intercept.buff.name}</name>`;
      } else if (intercept.buffType !== undefined) {
        targetDesc = `<name>${intercept.buffType}</name>`;
      } else if ((intercept.statFilter ?? []).length > 0) {
        const stats = (intercept.statFilter ?? []).join(', ');
        targetDesc = `<name>any buff that sets ${stats}</name>`;
      } else {
        targetDesc = '<name>any matching buff</name>';
      }
      blocks.push(
        `Each time you gain ${targetDesc} ` +
          getBlockTemplate('intercept', intercept.effects, entity) +
          (intercept.blockAmount ? ' and negate it.' : '.'),
      );
    }
  }

  if (buff.techniqueAmplifierEffects) {
    for (const [index, amplifier] of buff.techniqueAmplifierEffects.entries()) {
      const effectDescriptions: string[] = [];
      if (amplifier.appliesTo.includes('damage')) {
        effectDescriptions.push('deal damage');
      }
      if (amplifier.appliesTo.includes('barrier')) {
        effectDescriptions.push('gain barrier');
      }
      if (amplifier.appliesTo.includes('heal')) {
        effectDescriptions.push('heal');
      }
      if (amplifier.appliesTo.includes('tempHealth')) {
        effectDescriptions.push('gain temporary health');
      }

      let effectTypesText: string;
      if (effectDescriptions.length === 1) {
        effectTypesText = effectDescriptions[0];
      } else if (effectDescriptions.length === 2) {
        effectTypesText = effectDescriptions.join(' or ');
      } else {
        effectTypesText =
          effectDescriptions.slice(0, -1).join(', ') + ', or ' + effectDescriptions.slice(-1);
      }

      let amplifierText: string;
      if (variables) {
        // Evaluate the amplifier once so a multiplier below 1 reads as a
        // reduction ("reduce it by 9%") instead of an inverted amplification
        // ("amplify it by -9%"). With no variables in scope (raw template
        // extraction for i18n), fall back to the placeholder form so the
        // translation pipeline still has a token to anchor on.
        const amplifierVariables = {
          ...variables,
          stacks: variables.stacks ?? 1,
          converted: variables.converted ?? 1,
        };
        const multiplier = evaluateScaling(
          amplifier.amplifier,
          amplifierVariables,
          getTechniqueSlots(entity.realm),
        );
        const scalingText = describeScaling(amplifier.amplifier, amplifierVariables);
        if (multiplier < 1) {
          const reductionPercent = Math.round((1 - multiplier) * 100);
          amplifierText = `When you ${effectTypesText}, reduce it by <num>${reductionPercent}%</num>${scalingText}`;
        } else {
          const amplifyPercent = Math.round((multiplier - 1) * 100);
          const sign = amplifyPercent > 0 ? '+' : '';
          amplifierText = `When you ${effectTypesText}, amplify it by <num>${sign}${amplifyPercent}%</num>${scalingText}`;
        }
      } else {
        amplifierText = `When you ${effectTypesText}, amplify it by {amplifier.[${index}].percent}{amplifier.[${index}].scaling}`;
      }
      if (amplifier.effects && amplifier.effects.length > 0) {
        amplifierText += ' and ' + getBlockTemplate('amplifier', amplifier.effects, entity);
      }
      amplifierText += '.';
      if (amplifier.trigger) {
        const conditionText = describeTechniqueCondition(amplifier.trigger, () => {});
        if (conditionText) {
          amplifierText =
            conditionText.charAt(0).toUpperCase() +
            conditionText.slice(1) +
            ' ' +
            amplifierText.charAt(0).toLowerCase() +
            amplifierText.slice(1);
        }
      }
      blocks.push(amplifierText);
    }
  }

  if (buff.buffAmplifierEffects) {
    for (const amplifier of buff.buffAmplifierEffects) {
      const targetName = amplifier.target;
      const modifierValue =
        typeof amplifier.modifier.value === 'number'
          ? amplifier.modifier.value
          : evaluateScaling(
              amplifier.modifier.value,
              variables ??
                getVariablesFromEntity(entity).child({
                  ...buff.storedValues,
                  ...buff.internalState,
                  stacks: buff.stacks ?? 1,
                }),
              getTechniqueSlots(entity.realm),
              undefined,
              false,
              true,
            );
      let amplifierText: string;

      if (amplifier.modifier.kind === 'multiply') {
        const amplifyPercent = Math.round((modifierValue - 1) * 100);
        const sign = amplifyPercent >= 0 ? '+' : '';
        amplifierText = `When you gain <name>${targetName}</name>, gain <num>${sign}${amplifyPercent}%</num> extra stacks`;
      } else {
        // 'add' kind - value is the number of extra stacks
        const extraStacks = modifierValue;
        amplifierText = `When you gain <name>${targetName}</name>, gain <num>+${extraStacks}</num> extra [[${extraStacks} | 1 : stack | stacks]]`;
      }

      if (amplifier.effects && amplifier.effects.length > 0) {
        amplifierText += ' and ' + getBlockTemplate('buffAmplifier', amplifier.effects, entity);
      }
      amplifierText += '.';
      blocks.push(amplifierText);
    }
  }

  if (buff.guardianIntercept?.onDestroyed && buff.guardianIntercept.onDestroyed.length > 0) {
    const inner = getBlockTemplate('onDestroyed', buff.guardianIntercept.onDestroyed, entity);
    if (inner.trim().length > 0) {
      blocks.push(`When destroyed, ${inner}.`);
    }
  }

  return blocks;
}

/**
 * Generates the main tooltip template from buff effects (without inline translation).
 */
export function generateBuffTemplate(
  buff: Buff,
  entity: CombatEntity,
  templateValues: Map<string, string>,
  rawTemplate?: boolean,
  variables?: Record<string, number>,
  finalizeResult = true,
): string {
  let template = buff.tooltip;

  // Preserve variables from TranslatableString for later substitution
  let tooltipVariables: Record<string, Translatable | number> | undefined;
  if (template && isTranslatable(template)) {
    tooltipVariables = template.variables;
  }

  if (!template) {
    template = buildAutoBuffBlocks(buff, entity, variables).join('<br />');
  }

  // Convert template to raw string (handles Translatable types properly)
  let templateStr = getRawTemplate(template);

  // Merge additionalVariables with live internalState values, or evaluate initialState
  // when there is no live state. Expose them as placeholders so tooltip fields can
  // insert them with {key}. Effect placeholders take priority.
  const stateValues: Record<string, number> = {
    ...(buff.additionalVariables ?? {}),
    ...(buff.internalState ?? {}),
  };
  if (!buff.internalState && buff.initialState) {
    const stateVars = variables ?? getVariablesFromEntity(entity);
    for (const [key, expression] of Object.entries(buff.initialState)) {
      stateValues[key] = evalExp(expression, stateVars);
    }
  }
  for (const [key, value] of Object.entries(stateValues)) {
    if (!templateValues.has(key)) {
      templateValues.set(key, formatNumber(Math.floor(value)));
    }
  }

  // Append guardian intercept info + HP before additionalTooltip
  if (buff.guardianIntercept) {
    const vars = variables ?? getVariablesFromEntity(entity);
    const percentValue = evaluateScaling(
      buff.guardianIntercept.percent,
      vars,
      getTechniqueSlots(entity.realm),
    );
    templateStr +=
      (templateStr ? '<br /><br />' : '') +
      'Intercepts <num>' +
      Math.floor(percentValue) +
      '%</num> of incoming damage';

    // Auto-generate guardian HP line from first-class fields
    let hp: number | undefined;
    let maxHp: number | undefined;
    if (buff.guardianHp !== undefined && buff.guardianMaxHp !== undefined) {
      hp = buff.guardianHp;
      maxHp = buff.guardianMaxHp;
    } else if (buff.guardianIntercept.maxHp) {
      // Pre-combat: evaluate the scaling to show the initial value
      maxHp = evaluateDefensiveScaling(
        buff.guardianIntercept.maxHp,
        vars,
        getTechniqueSlots(entity.realm),
      );
      hp = maxHp;
    }
    if (hp !== undefined && maxHp !== undefined) {
      templateStr +=
        '<br />Health: <num>' +
        formatNumber(Math.floor(hp)) +
        '</num> / <num>' +
        formatNumber(Math.floor(maxHp)) +
        '</num>';
    }
  }

  // Append state tooltip for non-guardian uses (e.g. life forms). Its {key}
  // placeholders are substituted alongside the main tooltip below.
  if (buff.stateTooltip) {
    templateStr += (templateStr ? '<br />' : '') + buff.stateTooltip;
  }

  if (buff.additionalTooltip) {
    templateStr += (templateStr ? '<br /><br />' : '') + getRawTemplate(buff.additionalTooltip);
    // Also merge variables from additionalTooltip
    if (isTranslatable(buff.additionalTooltip)) {
      tooltipVariables = { ...tooltipVariables, ...buff.additionalTooltip.variables };
    }
  }

  if (!templateStr) {
    return '';
  }

  // 1. Substitute all placeholders to get the fully expanded text
  const substituted = substituteTemplatePlaceholders(templateStr, templateValues);

  const translated = translateBuffTemplate(template, substituted, tooltipVariables, rawTemplate);
  return rawTemplate ? translated : finalizeTooltip(translated, finalizeResult);
}
