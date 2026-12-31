import { ReactNode } from 'react';
import { Buff } from '../types/buff';
import { CombatEntity } from '../types/entity';
import { InventoryItemState } from '../types/reduxState';
import { getVariablesFromEntity } from './getVariablesFromEntity';
import { asAmount, asBuff, asName } from '../components/tooltip/tooltipUtils';
import { t, getRawTemplate } from './translation';
import { calculatePower, PowerBuckets, applyEnhancementToArtefactPower } from './calculatePower';
import { getTypeValueFromVariables } from './getTypeValueFromVariables';
import { getTechniqueTypes } from './techniqueTypes';
import { createDefaultEntity, generateBuffTemplate } from './buffTooltipHelpers';
import { getBlockValues } from './buffEffectRenderers';
import { evalExp, evalExpNoFloor } from './evalExpNoFloor';
import { getBuffTooltipConditionVariables } from './tooltipConditionVariables';
import { evaluateScaling } from './evaluateScaling';
import { getTechniqueSlots } from './getTechniqueSlots';
import { describeScaling } from '../components/tooltip/describeScaling';

/**
 * Options for generating a buff tooltip string.
 */
export interface GetBuffTooltipOptions {
  /** The entity with the buff. If not provided, uses default values. */
  entity?: CombatEntity;
  /** Pre-computed variables. If not provided, will be computed from entity. */
  variables?: Record<string, number>;
  /** Callback for registering child buffs that should have auxiliary tooltips. */
  addBuff?: (buff: Buff) => void;
  /** Array to collect auxiliary React nodes. */
  aux?: ReactNode[];
  /** Set of already created auxiliary tooltips to avoid duplicates. */
  alreadyCreated?: Set<string>;
  /** Inventory snapshot for appending a held-count line on buffs that consume an inventory item (issue #10295). */
  inventoryItems?: InventoryItemState[];
  /** If true, returns the template string before value substitution (with placeholders like {[0].amount}). */
  rawTemplate?: boolean;
  /** Whether to apply sentence capitalization/punctuation. Defaults to true. */
  finalize?: boolean;
  /** Whether to append a harmony field-upgrade delta beside effect amounts.
   * Item comparisons disable this and render the comparison delta instead. */
  showUpgradeBonus?: boolean;
}

/**
 * Result of generating a buff tooltip.
 */
export interface BuffTooltipResult {
  /** The formatted tooltip HTML string */
  tooltip: string;
  /** Whether to display enhancement modifier on the buff name */
  displayEnhancement: boolean;
}

/**
 * Generates a tooltip string for a buff.
 *
 * This utility function extracts the tooltip generation logic and makes it reusable.
 * It can be used in two modes:
 *
 * 1. Simple mode (no callbacks): Just returns the tooltip string
 *    `getBuffTooltipString(buff)`
 *
 * 2. Full mode (with callbacks): Also populates auxiliary tooltips
 *    `getBuffTooltipString(buff, { entity, opponent, addBuff, aux, alreadyCreated, variables })`
 *
 * @param buff - The buff to generate a tooltip for
 * @param options - Optional configuration for entity, opponent, and callbacks
 * @returns Object containing tooltip string and displayEnhancement flag
 */
export function getBuffTooltipString(
  buff: Buff,
  options?: GetBuffTooltipOptions,
): BuffTooltipResult {
  const entity = options?.entity ?? createDefaultEntity();

  const baseEntity = buff.applicationEntity ?? entity;
  // Resolve the buff's state values once, then merge them into the base
  // variables so an effect's `eqn` (e.g. `canvasDamage`) can read a key held
  // in `internalState` / computed from `initialState` instead of resolving to
  // 0 (issue #8985). Conditions already saw these values via
  // `getBuffTooltipConditionVariables`; the amount-evaluation scope needs the
  // same merge to stay in sync with what the condition tested.
  let stateValues = buff.internalState;
  if (!stateValues && buff.initialState) {
    const initialBase = options?.variables
      ? { ...options.variables }
      : {
          ...getVariablesFromEntity(baseEntity, undefined).asRecord(),
          ...(buff.storedValues ?? {}),
        };
    stateValues = Object.fromEntries(
      Object.entries(buff.initialState).map(([key, expression]) => [
        key,
        evalExp(expression, initialBase),
      ]),
    );
  }
  const variables = options?.variables
    ? { ...options.variables, ...(stateValues ?? {}) }
    : {
        ...getVariablesFromEntity(baseEntity, undefined).asRecord(),
        ...(buff.storedValues ?? {}),
        ...(stateValues ?? {}),
      };

  Object.assign(variables, buff.additionalVariables);
  variables.stacks = 1;
  variables.converted = 1;

  const basePower = baseEntity.stats.power;
  const buffTypes = getTechniqueTypes(buff);
  let powerBuckets: PowerBuckets = {
    basePower,
    enhancement: buff.enhancement ?? 0,
    buffPower: variables.power - basePower,
    affinityMult: getTypeValueFromVariables(variables, 'Affinity', buffTypes, buff.noneType),
    boostMult: getTypeValueFromVariables(variables, 'Boost', buffTypes, buff.noneType),
    masteryMult: 0,
  };
  variables.power = calculatePower(powerBuckets);
  applyEnhancementToArtefactPower(variables, buff.enhancement ?? 0);

  variables.hp = variables.maxhp;

  const addBuff = options?.addBuff ?? (() => {});
  const templateValues = new Map<string, string>();
  const displayEnhancement = { value: false };
  const showUpgradeBonus = options?.showUpgradeBonus ?? true;

  // Check if buff has power stat with elemental type (should display enhancement)
  if (buff.stats?.power && buff.type) {
    displayEnhancement.value = true;
  }

  // Compute template values for all effect blocks
  getBlockValues(
    'technique',
    buff.beforeTechniqueEffects ?? [],
    templateValues,
    variables,
    baseEntity,
    addBuff,
    displayEnhancement,
    buff,
    showUpgradeBonus,
  );
  getBlockValues(
    'beforeTechnique',
    buff.beforeTechniqueEffects ?? [],
    templateValues,
    variables,
    baseEntity,
    addBuff,
    displayEnhancement,
    buff,
    showUpgradeBonus,
  );
  getBlockValues(
    'afterTechnique',
    buff.afterTechniqueEffects ?? [],
    templateValues,
    variables,
    baseEntity,
    addBuff,
    displayEnhancement,
    buff,
    showUpgradeBonus,
  );
  getBlockValues(
    'stackGain',
    buff.onStackGainEffects ?? [],
    templateValues,
    variables,
    baseEntity,
    addBuff,
    displayEnhancement,
    buff,
    showUpgradeBonus,
  );
  getBlockValues(
    'round',
    buff.onRoundEffects ?? [],
    templateValues,
    variables,
    baseEntity,
    addBuff,
    displayEnhancement,
    buff,
    showUpgradeBonus,
  );

  if (buff.onRoundStartEffects) {
    getBlockValues(
      'roundStart',
      buff.onRoundStartEffects,
      templateValues,
      variables,
      baseEntity,
      addBuff,
      displayEnhancement,
      buff,
      showUpgradeBonus,
    );
  }
  if (buff.onCombatStartEffects) {
    getBlockValues(
      'combatStart',
      buff.onCombatStartEffects,
      templateValues,
      variables,
      baseEntity,
      addBuff,
      displayEnhancement,
      buff,
      showUpgradeBonus,
    );
  }

  if (buff.interceptBuffEffects) {
    for (const intercept of buff.interceptBuffEffects) {
      if (intercept.buff !== undefined) {
        if (typeof intercept.buff === 'string') {
          templateValues.set(`buff`, asName(intercept.buff));
        } else {
          addBuff(intercept.buff);
          templateValues.set(`buff`, asBuff(intercept.buff));
        }
      } else if (intercept.buffType !== undefined) {
        templateValues.set(`buff`, asName(intercept.buffType));
      } else {
        // statFilter-only interceptor: render a descriptive placeholder so
        // downstream tooling that always emits a `buff` key still works.
        const filterDesc = (intercept.statFilter ?? []).length
          ? `any buff that sets ${(intercept.statFilter ?? [])
              .map((s) => `<name>${s}</name>`)
              .join(' or ')}`
          : 'any matching buff';
        templateValues.set(`buff`, filterDesc);
      }
      getBlockValues(
        'intercept',
        intercept.effects,
        templateValues,
        variables,
        baseEntity,
        addBuff,
        displayEnhancement,
        buff,
        showUpgradeBonus,
      );
    }
  }

  if (buff.triggeredBuffEffects) {
    for (const effect of buff.triggeredBuffEffects) {
      getBlockValues(
        'triggered',
        effect.effects,
        templateValues,
        variables,
        baseEntity,
        addBuff,
        displayEnhancement,
        buff,
        showUpgradeBonus,
      );
    }
    for (let ti = 0; ti < buff.triggeredBuffEffects.length; ti++) {
      getBlockValues(
        `triggered.[${ti}]`,
        buff.triggeredBuffEffects[ti].effects,
        templateValues,
        variables,
        baseEntity,
        addBuff,
        displayEnhancement,
        buff,
        showUpgradeBonus,
      );
    }
  }

  if (buff.damageInterceptorEffects) {
    for (const [index, effect] of buff.damageInterceptorEffects.entries()) {
      if (effect.damageModifier.kind === 'reduce') {
        const { percent, percentScaling } = effect.damageModifier;
        const reduction = percentScaling
          ? percent *
            evaluateScaling(percentScaling, variables, getTechniqueSlots(baseEntity.realm))
          : percent;
        const displayedReduction = asAmount(`${Math.round(reduction)}%`);
        templateValues.set('damageInterceptor.percent', displayedReduction);
        templateValues.set(`damageInterceptor.[${index}].percent`, displayedReduction);
      } else if (effect.damageModifier.kind === 'increase') {
        const increase = evaluateScaling(
          effect.damageModifier.percent,
          variables,
          getTechniqueSlots(baseEntity.realm),
        );
        const displayedIncrease = asAmount(`${Math.round(increase)}%`);
        templateValues.set('damageInterceptor.increasePercent', displayedIncrease);
        templateValues.set(`damageInterceptor.[${index}].increasePercent`, displayedIncrease);
      }
      if (effect.effects) {
        getBlockValues(
          'damageInterceptor',
          effect.effects,
          templateValues,
          variables,
          baseEntity,
          addBuff,
          displayEnhancement,
          buff,
          showUpgradeBonus,
        );
      }
    }
  }

  if (buff.techniqueAmplifierEffects) {
    for (const [index, effect] of buff.techniqueAmplifierEffects.entries()) {
      // The multiplier itself, as both a factor ("by 2") and a bonus ("by 100%").
      // Without these an authored tooltip has to spell the number out, and a
      // literal freezes the one field harmony upgrades move: the Bloom-Touched
      // Spore said "double" while all six of its harmonies scaled it.
      const multiplier = evaluateScaling(
        effect.amplifier,
        variables,
        getTechniqueSlots(baseEntity.realm),
      );
      for (const prefix of ['amplifier', `amplifier.[${index}]`]) {
        templateValues.set(`${prefix}.multiplier`, asAmount(multiplier));
        templateValues.set(`${prefix}.percent`, asAmount(`${Math.round((multiplier - 1) * 100)}%`));
        templateValues.set(`${prefix}.scaling`, describeScaling(effect.amplifier, variables));
      }
      if (effect.effects) {
        getBlockValues(
          'amplifier',
          effect.effects,
          templateValues,
          variables,
          baseEntity,
          addBuff,
          displayEnhancement,
          buff,
          showUpgradeBonus,
        );
      }
    }
  }

  if (buff.guardianIntercept?.onDestroyed && buff.guardianIntercept.onDestroyed.length > 0) {
    getBlockValues(
      'onDestroyed',
      buff.guardianIntercept.onDestroyed,
      templateValues,
      variables,
      baseEntity,
      addBuff,
      displayEnhancement,
      buff,
      showUpgradeBonus,
    );
  }

  let tooltip = buff.effectHint
    ? options?.rawTemplate
      ? getRawTemplate(buff.effectHint)
      : t(buff.effectHint)
    : generateBuffTemplate(
        buff,
        baseEntity,
        templateValues,
        options?.rawTemplate,
        variables,
        options?.finalize,
      );

  const conditionVariables = getBuffTooltipConditionVariables(buff, variables);
  const activeFragments = options?.rawTemplate
    ? undefined
    : buff.tooltipFragments?.fragments.filter((fragment) =>
        Boolean(evalExpNoFloor(fragment.condition, conditionVariables)),
      );
  if (activeFragments?.length) {
    const separator = buff.tooltipFragments?.separator ?? '<br />';
    const fragments = activeFragments.map(
      (fragment) =>
        getBuffTemplateString(buff, fragment.tooltip, {
          ...options,
          entity,
          variables,
        }).tooltip,
    );
    tooltip += fragments.join(separator);
  }

  if (options?.inventoryItems && !options.rawTemplate) {
    const inventoryLine = appendConsumedItemInventoryLine(buff, options.inventoryItems);
    if (inventoryLine) {
      tooltip += inventoryLine;
    }
  }

  return {
    tooltip,
    displayEnhancement: displayEnhancement.value,
  };
}

/** Expands an arbitrary authored template with the buff's effect and state variables. */
export function getBuffTemplateString(
  buff: Buff,
  template: string,
  options?: GetBuffTooltipOptions,
): BuffTooltipResult {
  return getBuffTooltipString(
    {
      ...buff,
      effectHint: undefined,
      tooltip: template,
      additionalTooltip: undefined,
      stateTooltip: undefined,
      tooltipFragments: undefined,
      childTooltips: undefined,
      childBuffs: undefined,
    },
    options,
  );
}

function findConsumedInventoryItemName(buff: Buff): string | undefined {
  const effectArrays = [
    buff.beforeTechniqueEffects ?? [],
    buff.afterTechniqueEffects ?? [],
    buff.onRoundEffects ?? [],
    buff.onRoundStartEffects ?? [],
    buff.onCombatStartEffects ?? [],
    buff.onStackGainEffects ?? [],
  ];
  for (const effect of effectArrays.flat()) {
    if (effect.kind === 'consumeInventoryItem') {
      return effect.itemName;
    }
  }
  return undefined;
}

function totalInventoryStacks(inventoryItems: InventoryItemState[], itemName: string): number {
  let total = 0;
  for (const entry of inventoryItems) {
    if (entry.name === itemName) {
      total += entry.stacks ?? 0;
    }
  }
  return total;
}

function appendConsumedItemInventoryLine(
  buff: Buff,
  inventoryItems: InventoryItemState[],
): string | undefined {
  const itemName = findConsumedInventoryItemName(buff);
  if (!itemName) return undefined;
  const total = totalInventoryStacks(inventoryItems, itemName);
  const line = t('<num>{count}</num> <itm>{item}</itm> in inventory', {
    count: total,
    item: t(itemName),
  });
  return `<br />${line}`;
}
