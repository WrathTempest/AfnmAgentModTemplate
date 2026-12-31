import { evaluateScaling } from './evaluateScaling';
import { CraftingBuff, CraftingBuffEffect, craftingTriggerToName } from '../types/craftingBuff';
import { describeCraftingTechniqueCondition } from '../components/tooltip/describeCraftingTechniqueCondition';
import { describeScaling } from '../components/tooltip/describeScaling';
import {
  asAmount,
  asBuff,
  asStacks,
  calculateActualNumber,
  scalingBonusSuffix,
  substituteTemplatePlaceholders,
  translateBuffTemplate,
  finalizeTooltip,
} from '../components/tooltip/tooltipUtils';
import type { Translatable } from '../types/translatable';
import { isTranslatable, getRawTemplate } from './translation';
import { formatNumber } from './formatNumber';
import { evalExpNoFloor } from './evalExpNoFloor';
import { Scaling } from '../types/stat';

/**
 * Resolves the player-facing phrase for a trigger the tooltip generator is
 * about to render. The static triggers have a fixed phrase in
 * `craftingTriggerToName`; the per-buff `stackGained.{name}` and
 * `stackLost.{name}` families are built here from the trigger string itself,
 * so the tooltip can read them back without a static table.
 */
const tooltipTriggerName = (trigger: string): string => {
  const staticName = craftingTriggerToName[trigger as keyof typeof craftingTriggerToName];
  if (staticName) {
    return staticName;
  }
  if (trigger.startsWith('stackGained.')) {
    const buffName = trigger.slice('stackGained.'.length);
    return `When ${buffName} gains stacks`;
  }
  if (trigger.startsWith('stackLost.')) {
    const buffName = trigger.slice('stackLost.'.length);
    return `When ${buffName} loses stacks`;
  }
  return trigger;
};

/** Placeholder namespace for the nth `triggeredEffects` block of a buff. */
const triggeredBlockName = (index: number): string => `trigger${index}`;

/**
 * Options for generating a crafting buff tooltip string.
 */
export interface GetCraftingBuffTooltipOptions {
  /** Pre-computed variables from getCraftingVariables. */
  variables?: Record<string, number>;
  /** Callback for registering child buffs that should have auxiliary tooltips. */
  addBuff?: (buff: CraftingBuff) => void;
  /** If true, returns the template string before value substitution (with placeholders like {[0].amount}). */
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
 * Builds the rendered amount token for a crafting buff effect, including the
 * optional upgrade bonus suffix (X (+Y) format). When a harmony upgrade has
 * mutated `value` and the original is preserved in `baseValue`, the resulting
 * number is appended with the diff so the tooltip reveals the attribution.
 */
function formatAmountWithBonus(
  amount: Scaling,
  changeNum: number,
  variables: Record<string, number>,
): string {
  const rendered = asAmount(changeNum) + scalingBonusSuffix(amount, variables);
  const baseValue = amount.baseValue;
  if (baseValue === undefined) return rendered;
  // The bonus is the harmony's share of the evaluated value, not the evaluated
  // value minus the raw pre-harmony base. For amounts with stat scaling (e.g.
  // { value: 3, stat: 'intensity' }), `changeNum - baseValue` would land on the
  // full stat-scaled value minus the tiny raw 3, dwarfing the harmony's actual
  // contribution. The Sealed Vessel Cauldron S (IV) showed this as
  // "2,346 (+2,343)" for a 20% inscription harmony - the tooltip implied the
  // harmony added the entire evaluated amount (issue #8528). The harmony
  // multiplier is the raw post-upgrade value divided by the raw pre-upgrade
  // base, and dividing `changeNum` by it strips the stat scaling back out to
  // recover what the value would be without the harmony, leaving only the
  // harmony's true share in the diff.
  if (baseValue === 0 || amount.value === 0) return rendered;
  const harmonyMultiplier = amount.value / baseValue;
  if (harmonyMultiplier === 1) return rendered;
  // Subtraction (rather than `changeNum * (1 - 1/harmonyMultiplier)`) keeps
  // the floating-point error from drifting the result below the true value
  // and tripping Math.floor into reporting 390 for what is really 391.
  const diff = changeNum - changeNum / harmonyMultiplier;
  if (diff === 0) return rendered;
  const sign = diff > 0 ? '+' : '-';
  // Costs and drains are authored as negative values but rendered positive
  // ("spend 10 Qi Pool"), so the harmony multiplier sign and the displayed
  // sign don't line up. The cost-flip determines whether the player's view
  // treats a negative diff as a reduction (good) or an increase (bad).
  const flipped = changeNum !== 0 && amount.value !== 0 && changeNum > 0 !== amount.value > 0;
  // Costs render as positive numbers ("spend 4"), so a negative diff after
  // the cost-flip means the cost went down, a beneficial change for the
  // player. Wrapping the delta in <good>/<bad> so a quick scan of the
  // tooltip colours cost reductions green and cost increases red. The
  // Pressure Forge Cauldron S rendering "spend 4 (-6) Qi Pool" used to
  // render its discount in plain cream text, which masked that the harmony
  // upgrade was a positive change at a glance (issue #8038).
  const negativeIsGood = flipped;
  const isGood = negativeIsGood ? diff < 0 : diff > 0;
  const tag = isGood ? 'good' : 'bad';
  return `${rendered} <${tag}>(${sign}${formatNumber(Math.abs(diff))})</${tag}>`;
}

/**
 * Generates template values for crafting buff effects.
 */
function getBlockValues(
  blockName: string,
  effects: CraftingBuffEffect[],
  templateValues: Map<string, string>,
  variables: Record<string, number>,
  addBuff: (buff: CraftingBuff) => void,
): void {
  for (let i = 0; i < effects.length; i++) {
    const effect = effects[i];

    const addTemplateValue = (key: string, value: string) => {
      templateValues.set(`${blockName}.[${i}].${key}`, value);
      templateValues.set(`${blockName}.${effect.kind}.${key}`, value);
      templateValues.set(`[${i}].${key}`, value);
      templateValues.set(`${effect.kind}.${key}`, value);
      templateValues.set(key, value);
      templateValues.set(effect.kind, value);
    };

    if (effect.condition) {
      addTemplateValue(
        `condition`,
        describeCraftingTechniqueCondition(effect.condition, addBuff) + ' ',
      );
      if ('count' in effect.condition && effect.condition.count !== undefined) {
        const displayedCount =
          effect.condition.count +
          (effect.condition.kind === 'buff' ? (effect.condition.tooltipCountOffset ?? 0) : 0);
        addTemplateValue('condition.count', formatNumber(displayedCount));
      }
    } else {
      templateValues.set(`${blockName}.[${i}].condition`, '');
    }

    switch (effect.kind) {
      case 'completion':
      case 'perfection':
        let changeNum = calculateActualNumber(effect.amount, variables);
        if (changeNum < 0 && effect.amount.value > 0) {
          changeNum = 0;
        }
        let amountScaling = effect.amount;
        if (
          changeNum === 0 &&
          effect.amount.value > 0 &&
          effect.amount.max &&
          calculateActualNumber(effect.amount.max, variables) < 0
        ) {
          amountScaling = { ...effect.amount, max: { value: 0, stat: undefined } };
        }
        addTemplateValue(`amount`, formatAmountWithBonus(effect.amount, changeNum, variables));
        addTemplateValue(`amount.scaling`, describeScaling(amountScaling, variables));
        break;
      case 'stability':
      case 'maxStability':
      case 'pool':
        if (effect.amount.value > 0) {
          addTemplateValue(
            `amount`,
            formatAmountWithBonus(
              effect.amount,
              calculateActualNumber(effect.amount, variables),
              variables,
            ),
          );
          addTemplateValue(`amount.scaling`, describeScaling(effect.amount, variables));
        } else {
          addTemplateValue(
            `amount`,
            formatAmountWithBonus(
              effect.amount,
              calculateActualNumber(effect.amount, variables) * -1,
              variables,
            ),
          );
          addTemplateValue(`amount.scaling`, describeScaling(effect.amount, variables));
        }
        break;
      case 'createBuff':
        addBuff(effect.buff);
        // `amount` mirrors `stacks` so custom tooltips inside a triggered
        // block can refer to the createBuff's stack count with either name.
        // Without this alias, a triggeredEffects block whose createBuff is
        // referenced from a buff's authored tooltip (e.g.
        // "gain {createBuff.amount} more") leaves {createBuff.amount}
        // unsubstituted: the `stacks` key has the same number but is not
        // what the author wrote (issue: triggeredEffects replacers).
        addTemplateValue(`amount`, asStacks(calculateActualNumber(effect.stacks, variables)));
        addTemplateValue(`stacks`, asStacks(calculateActualNumber(effect.stacks, variables)));
        addTemplateValue(`stacks.scaling`, describeScaling(effect.stacks, variables));
        addTemplateValue(`buff`, asBuff(effect.buff));
        break;
      case 'addStack':
        addTemplateValue(`stacks`, asStacks(calculateActualNumber(effect.stacks, variables)));
        addTemplateValue(`stacks.scaling`, describeScaling(effect.stacks, variables));
        break;
      case 'modifyBuffGroup':
        addTemplateValue(`amount`, asStacks(calculateActualNumber(effect.amount, variables)));
        addTemplateValue(`amount.scaling`, describeScaling(effect.amount, variables));
        break;
      case 'changeToxicity':
        if (effect.amount.value > 0) {
          addTemplateValue(
            `amount`,
            formatAmountWithBonus(
              effect.amount,
              calculateActualNumber(effect.amount, variables),
              variables,
            ),
          );
          addTemplateValue(`amount.scaling`, describeScaling(effect.amount, variables));
        } else {
          addTemplateValue(
            `amount`,
            formatAmountWithBonus(
              effect.amount,
              calculateActualNumber(effect.amount, variables) * -1,
              variables,
            ),
          );
          addTemplateValue(`amount.scaling`, describeScaling(effect.amount, variables));
        }
        break;
      case 'setState':
        // Deliberately contributes nothing. State keys are bookkeeping, and a
        // generated "set charge to 4" line reads as noise next to the effect it
        // is actually feeding. Buffs using setState author their own `tooltip`
        // and surface the number through `stateTooltip`.
        break;
    }
  }
}

/**
 * Generates template string for a block of crafting buff effects (without translation).
 */
function getBlockTemplate(blockName: string, effects: CraftingBuffEffect[]): string {
  const templateParts: string[] = [];

  for (let i = 0; i < effects.length; i++) {
    const effect = effects[i];
    const id = `${blockName}.[${i}]`;

    switch (effect.kind) {
      case 'completion':
      case 'perfection':
        templateParts.push(
          `{${id}.condition}increase ${effect.kind} by {${id}.amount}{${id}.amount.scaling}`,
        );
        break;
      case 'stability':
        if (effect.amount.value < 0) {
          templateParts.push(
            `{${id}.condition}lose <num>${effect.amount.value * -1}</num> stability{${id}.amount.scaling}`,
          );
        } else {
          templateParts.push(
            `{${id}.condition}restore stability by {${id}.amount}{${id}.amount.scaling}`,
          );
        }
        break;
      case 'maxStability':
        if (effect.amount.value < 0) {
          templateParts.push(
            `{${id}.condition}reduce maximum stability by <num>${effect.amount.value * -1}</num>{${id}.amount.scaling}`,
          );
        } else {
          templateParts.push(
            `{${id}.condition}restore maximum stability by {${id}.amount}{${id}.amount.scaling}`,
          );
        }
        break;
      case 'pool':
        if (effect.amount.stat === 'maxpool') {
          if (effect.amount.value > 0) {
            templateParts.push(
              `{${id}.condition}restore Qi Pool by <num>${Math.floor(effect.amount.value * 100)}%</num>{${id}.amount.scaling}`,
            );
          } else {
            templateParts.push(
              `{${id}.condition}consume <num>${Math.floor(effect.amount.value * -100)}%</num> Qi Pool{${id}.amount.scaling}`,
            );
          }
        } else {
          if (effect.amount.value > 0) {
            templateParts.push(
              `{${id}.condition}restore Qi Pool by {${id}.amount}{${id}.amount.scaling}`,
            );
          } else {
            templateParts.push(
              `{${id}.condition}consume {${id}.amount} Qi Pool{${id}.amount.scaling}`,
            );
          }
        }
        break;
      case 'createBuff':
        templateParts.push(
          `{${id}.condition}gain {${id}.stacks} of {${id}.buff}{${id}.stacks.scaling}`,
        );
        break;
      case 'negate':
        templateParts.push(`{${id}.condition}remove all stacks`);
        break;
      case 'addStack':
        if (effect.stacks.value === 1) {
          templateParts.push(`{${id}.condition}gain a stack{${id}.stacks.scaling}`);
        } else if (effect.stacks.value === -1) {
          templateParts.push(`{${id}.condition}lose a stack{${id}.stacks.scaling}`);
        } else if (effect.stacks.value > 0) {
          templateParts.push(
            `{${id}.condition}gain {${id}.stacks} ${effect.stacks.value > 1 ? 'stacks' : 'stack'}{${id}.stacks.scaling}`,
          );
        } else {
          templateParts.push(
            `{${id}.condition}lose {${id}.stacks} ${effect.stacks.value < -1 ? 'stacks' : 'stack'}{${id}.stacks.scaling}`,
          );
        }
        break;
      case 'changeToxicity':
        if (effect.amount.value > 0) {
          templateParts.push(
            `{${id}.condition}cleanse toxicity by {${id}.amount}{${id}.amount.scaling}`,
          );
        } else {
          templateParts.push(`{${id}.condition}gain {${id}.amount}{${id}.amount.scaling} toxicity`);
        }
        break;
      case 'modifyBuffGroup':
        templateParts.push(
          `{${id}.condition}add {${id}.amount} to ${
            effect.mode === 'random'
              ? `a random <name>${effect.group}</name> buff currently active`
              : `every <name>${effect.group}</name> buff currently active`
          }{${id}.amount.scaling}`,
        );
        break;
    }
  }

  return templateParts.join(' and ').trim();
}

/**
 * Generates the main tooltip template from crafting buff effects.
 */
function generateCraftingBuffTemplate(
  buff: CraftingBuff,
  templateValues: Map<string, string>,
  rawTemplate?: boolean,
): string {
  let template = buff.tooltip;

  // Preserve variables from TranslatableString for later substitution
  let tooltipVariables: Record<string, Translatable | number> | undefined;
  if (template && isTranslatable(template)) {
    tooltipVariables = template.variables;
    // An authored variable such as {amount} already has its own formatting.
    // Keep it in the translation key even when an effect has the same alias.
    for (const key of Object.keys(tooltipVariables ?? {})) templateValues.delete(key);
  }

  if (!template) {
    const blocks: string[] = [];
    // Each lead-in is only emitted once its block actually described something.
    // Effects that render nothing (setState) would otherwise leave a bare
    // "On any action ." behind.
    const addBlock = (lead: string, rendered: string) => {
      if (rendered) {
        blocks.push(lead + ' ' + rendered + '.');
      }
    };
    addBlock('On any action', getBlockTemplate('any', buff.effects));
    if (buff.onCraftingStartEffects) {
      addBlock('On crafting start', getBlockTemplate('craftingStart', buff.onCraftingStartEffects));
    }
    if (buff.onFusion) {
      addBlock('On fusion actions', getBlockTemplate('fusion', buff.onFusion));
    }
    if (buff.onRefine) {
      addBlock('On refine actions', getBlockTemplate('refine', buff.onRefine));
    }
    if (buff.onSupport) {
      addBlock('On support actions', getBlockTemplate('support', buff.onSupport));
    }
    if (buff.onStabilize) {
      addBlock('On stabilize actions', getBlockTemplate('stabilize', buff.onStabilize));
    }
    (buff.triggeredEffects ?? []).forEach((triggered, i) => {
      addBlock(
        tooltipTriggerName(triggered.trigger) + ',',
        getBlockTemplate(triggeredBlockName(i), triggered.effects),
      );
    });
    template = blocks.join('<br/>');
  }

  // Convert template to raw string (handles Translatable types properly)
  let templateStr = getRawTemplate(template);

  // The state line sits below the effects, and is appended before the
  // empty check so a buff whose only tooltip content is its state still
  // renders one.
  if (buff.stateTooltip) {
    templateStr += (templateStr ? '<br/>' : '') + buff.stateTooltip;
  }

  if (!templateStr) {
    return '';
  }

  // 1. Substitute all placeholders to get the fully expanded text
  const substituted = substituteTemplatePlaceholders(templateStr, templateValues);

  const translated = translateBuffTemplate(template, substituted, tooltipVariables, rawTemplate);
  return rawTemplate ? translated : finalizeTooltip(translated);
}

/**
 * Generates a tooltip string for a crafting buff.
 *
 * This utility function extracts the tooltip generation logic and makes it reusable.
 *
 * @param buff - The crafting buff to generate a tooltip for
 * @param options - Optional configuration for variables and callbacks
 * @returns The tooltip string with formatting tags
 */
export function getCraftingBuffTooltipString(
  buff: CraftingBuff,
  options?: GetCraftingBuffTooltipOptions,
): string {
  const variables = options?.variables ? { ...options.variables } : { ...DEFAULT_VARIABLES };
  const addBuff = options?.addBuff ?? (() => {});
  const templateValues = new Map<string, string>();

  // Buff effects execute with the instance's internal state in their equation
  // scope. Mirror that here so a live tooltip displays the same value the next
  // fusion/refine action will actually receive. Before the buff exists, derive
  // the state from initialState using the current crafting variables.
  let stateValues: Record<string, number> | undefined = buff.internalState;
  if (!stateValues && buff.initialState) {
    stateValues = {};
    for (const [key, expression] of Object.entries(buff.initialState)) {
      stateValues[key] = evalExpNoFloor(expression, variables);
    }
  }
  Object.assign(variables, buff.additionalVariables, stateValues);

  // Compute template values for all effect blocks
  getBlockValues('any', buff.effects, templateValues, variables, addBuff);
  if (buff.onCraftingStartEffects) {
    getBlockValues(
      'craftingStart',
      buff.onCraftingStartEffects,
      templateValues,
      variables,
      addBuff,
    );
  }
  if (buff.onFusion) {
    getBlockValues('fusion', buff.onFusion, templateValues, variables, addBuff);
  }
  if (buff.onRefine) {
    getBlockValues('refine', buff.onRefine, templateValues, variables, addBuff);
  }
  if (buff.onSupport) {
    getBlockValues('support', buff.onSupport, templateValues, variables, addBuff);
  }
  if (buff.onStabilize) {
    getBlockValues('stabilize', buff.onStabilize, templateValues, variables, addBuff);
  }
  // Keyed by index rather than by trigger name so a buff listening to the same
  // trigger twice keeps two distinct sets of placeholders.
  buff.triggeredEffects?.forEach((triggered, i) => {
    getBlockValues(triggeredBlockName(i), triggered.effects, templateValues, variables, addBuff);
  });

  buff.craftingEffectInterceptors?.forEach((interceptor, index) => {
    templateValues.set(
      `interceptor.[${index}].percent`,
      asAmount(
        `${Math.round(((typeof interceptor.modifier.value === 'number' ? interceptor.modifier.value : evaluateScaling(interceptor.modifier.value, variables, 1, undefined, undefined, true)) - 1) * 100)}%`,
      ),
    );

    interceptor.effects?.forEach((effect, effectIndex) => {
      const blockName = `interceptor.[${index}].effects.[${effectIndex}]`;
      getBlockValues(blockName, [effect], templateValues, variables, addBuff);
    });
  });

  // State tooltips can display both the buff's configured variables and its
  // live state. Effect placeholders take priority when a key happens to share
  // a name, and live state takes priority over configured values.
  const stateTooltipValues = { ...buff.additionalVariables, ...stateValues };
  for (const [key, value] of Object.entries(stateTooltipValues)) {
    if (typeof value === 'number') {
      if (!templateValues.has(key)) {
        // Not floored, unlike the combat equivalent: crafting state routinely
        // holds a fraction of a resource carried into the next action, and
        // flooring it would show a partial charge as a flat 0.
        templateValues.set(key, formatNumber(value));
      }
    }
  }

  return generateCraftingBuffTemplate(buff, templateValues, options?.rawTemplate);
}
