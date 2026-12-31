import type { RuleBlocks, RuleCheck, RuleCondition } from '../types/entity';
import type { CraftingEntity } from '../types/entity';
import type { CraftingCondition, RecipeHarmonyType } from '../types/crafting';
import { craftingConditionToName, recipeHarmonyTypeToName } from '../types/crafting';
import { craftingConditions } from '../data/crafting/conditions';
import { flag } from './flag';

// Crafting auto-use self-reference key. Mirrors `SELF_EFFECT_KEY` in
// storedRuleUtils but is declared locally to avoid a circular import:
// storedRuleUtils already imports from this file (for craftingEnumConditionValueLabel
// and isCraftingPercentageCondition), so re-importing SELF_EFFECT_KEY (and the
// RuleExpressionContext type) from there would form a load cycle that surfaces
// as `harmonyConfigs === undefined` in unrelated harmony modules when multiple
// test files load in the same vitest worker. Keeping the constant local means
// the combat-side `(This Effect)` and the crafting-side `(This Effect)` resolve
// to the same display string and stay in lock-step by convention.
// Exported so the crafting auto-use dialog and tests can reference the same
// string without re-declaring it (and accidentally drifting from the combat side).
export const SELF_EFFECT_KEY = '(This Effect)';

/** Per-evaluation context for crafting auto-use expression building. Mirrors
 *  {@link import('./storedRuleUtils').RuleExpressionContext} but kept local for
 *  the same circular-import reason as SELF_EFFECT_KEY above. */
export interface RuleExpressionContext {
  /** Buff name applied by the active auto-use item (the first createBuff effect). */
  selfEffectBuffName?: string;
}

/**
 * Condition keys for the crafting auto-use rule editor. These mirror the combat
 * auto-use condition system (see storedRuleUtils.ts) but read from the crafting
 * variable scope produced by `getVariablesFromCraftingEntity` rather than a
 * combat entity.
 *
 * The keys are display names; `buildCraftingConditionExpression` maps each one to
 * a concrete `evalExp`-compatible expression against the crafting variables.
 */
export const CRAFTING_CONDITION_QI_POOL = 'Qi Pool';
export const CRAFTING_CONDITION_TOXICITY = 'Toxicity';
export const CRAFTING_CONDITION_COMPLETION = 'Completion';
export const CRAFTING_CONDITION_PERFECTION = 'Perfection';
export const CRAFTING_CONDITION_STABILITY = 'Stability';
export const CRAFTING_CONDITION_STEP = 'Step';
export const CRAFTING_CONDITION_QI_DROPLETS = 'Qi Droplets';
/** Stack count of the item assigned to this auto-use slot. */
export const CRAFTING_CONDITION_INVENTORY_STACKS = 'Inventory Stacks';
/** Numeric harmony gauge (progress.harmony), roughly -100..100. */
export const CRAFTING_CONDITION_HARMONY_VALUE = 'Harmony Value';
/** Enum: which harmony style the craft uses. Value picks a specific harmony. */
export const CRAFTING_CONDITION_HARMONY_TYPE = 'Harmony Type';
/** Enum: the recipe's condition archetype. Value picks a specific archetype. */
export const CRAFTING_CONDITION_RECIPE_CONDITION = 'Recipe Condition';
/** Enum: the polarity the craft is currently under. Value picks a polarity. */
export const CRAFTING_CONDITION_CURRENT_CONDITION = 'Current Condition';

/**
 * The three enum conditions read a per-state 0/1 flag variable rather than a
 * numeric enum comparison. Each specific harmony / recipe-condition archetype /
 * polarity has its own variable, keyed by these prefixes;
 * `getVariablesFromCraftingEntity` sets the active state's flag to 1 and leaves
 * the rest unset (evalExp reads unset symbols as 0). So "Harmony Type == Forge
 * Works" compiles to `<forge-works flag> == 1`, never an index compare. The rule
 * stores the chosen value as an index into the stable orderings below purely to
 * identify which state was picked - that index is only ever resolved back to a
 * name (in the UI) or to its flag variable (in the expression), never compared.
 */
const HARMONY_CONDITION_PREFIX = 'Harmony: ';
const RECIPE_CONDITION_PREFIX = 'Recipe Condition: ';
const CURRENT_CONDITION_PREFIX = 'Condition: ';

/**
 * Stable, append-only orderings. The index into these is the persisted rule
 * `value`, so they must never be reordered.
 */
export const HARMONY_TYPE_ORDER: readonly RecipeHarmonyType[] = [
  'forge',
  'alchemical',
  'inscription',
  'resonance',
  'formless',
  'enhancingEcho',
  'eccentricDecree',
];
/** Polarity order, from most negative to most positive. */
export const CRAFTING_POLARITY_ORDER: readonly CraftingCondition[] = [
  'veryNegative',
  'negative',
  'neutral',
  'positive',
  'veryPositive',
];
/** Recipe condition archetype names, from the canonical data ordering. */
export const RECIPE_CONDITION_ORDER: readonly string[] = craftingConditions.map((c) => c.name);

/** Flag-variable key for "the craft is using harmony X". */
export const harmonyConditionKey = (harmony: RecipeHarmonyType): string =>
  `${HARMONY_CONDITION_PREFIX}${recipeHarmonyTypeToName[harmony]}`;
/** Flag-variable key for "the recipe's condition archetype is X". */
export const recipeConditionKey = (name: string): string => `${RECIPE_CONDITION_PREFIX}${name}`;
/** Flag-variable key for "the craft's current polarity is X". */
export const currentConditionKey = (polarity: CraftingCondition): string =>
  `${CURRENT_CONDITION_PREFIX}${craftingConditionToName[polarity]}`;

/**
 * The fixed crafting condition keys, always offered by the rule editor. Buff-name
 * conditions are appended dynamically from the active/known crafting buffs.
 */
export const CRAFTING_BASE_CONDITION_KEYS: readonly string[] = [
  CRAFTING_CONDITION_QI_POOL,
  CRAFTING_CONDITION_TOXICITY,
  CRAFTING_CONDITION_COMPLETION,
  CRAFTING_CONDITION_PERFECTION,
  CRAFTING_CONDITION_STABILITY,
  CRAFTING_CONDITION_STEP,
];

/**
 * Condition keys whose value is a percentage (0-100) and should render with a
 * "%" suffix in the editor/summary. Used by `isCraftingPercentageCondition`.
 */
const CRAFTING_PERCENTAGE_CONDITIONS: ReadonlySet<string> = new Set([
  CRAFTING_CONDITION_QI_POOL,
  CRAFTING_CONDITION_TOXICITY,
  CRAFTING_CONDITION_COMPLETION,
  CRAFTING_CONDITION_PERFECTION,
  CRAFTING_CONDITION_STABILITY,
]);

/** Whether a crafting condition key represents a percentage-based value. */
export const isCraftingPercentageCondition = (condition: string): boolean =>
  CRAFTING_PERCENTAGE_CONDITIONS.has(condition);

/**
 * Build the ordered list of condition keys the crafting auto-use rule editor
 * should offer. `buffNames` are the buff names reachable from the current craft
 * (active buffs + the buffs the slotted items would apply) so a rule can gate on
 * "stacks == 0" for a reagent/pill's own buff. `unlockedHarmonies` decides
 * whether the Harmony Type condition is offered (and which harmonies its value
 * dropdown lists).
 *
 * `reagentOnly` returns start-of-craft conditions (harmony, recipe archetype,
 * and the selected item's inventory stack count), since a reagent is only ever
 * applied on the first step where the dynamic craft state is trivial.
 */
export const buildCraftingConditionKeys = (
  hasQiDroplets: boolean,
  buffNames: string[],
  unlockedHarmonies: readonly RecipeHarmonyType[] = [],
  options?: { reagentOnly?: boolean },
): string[] => {
  const harmonyKeys = unlockedHarmonies.length > 0 ? [CRAFTING_CONDITION_HARMONY_TYPE] : [];

  if (options?.reagentOnly) {
    return [
      ...harmonyKeys,
      CRAFTING_CONDITION_RECIPE_CONDITION,
      CRAFTING_CONDITION_INVENTORY_STACKS,
    ];
  }

  const keys: string[] = [...CRAFTING_BASE_CONDITION_KEYS];
  if (hasQiDroplets) {
    keys.push(CRAFTING_CONDITION_QI_DROPLETS);
  }
  keys.push(
    CRAFTING_CONDITION_HARMONY_VALUE,
    ...harmonyKeys,
    CRAFTING_CONDITION_RECIPE_CONDITION,
    CRAFTING_CONDITION_CURRENT_CONDITION,
    CRAFTING_CONDITION_INVENTORY_STACKS,
  );
  for (const name of [...buffNames].sort((a, b) => a.localeCompare(b))) {
    if (!keys.includes(name)) keys.push(name);
  }
  return keys;
};

/**
 * Whether a crafting condition key is one of the enum crafting-state conditions
 * (Harmony Type / Recipe Condition / Current Condition). These carry a value that
 * selects a specific state, shown as a named dropdown rather than a number.
 */
export const isCraftingEnumCondition = (condition: string): boolean =>
  condition === CRAFTING_CONDITION_HARMONY_TYPE ||
  condition === CRAFTING_CONDITION_RECIPE_CONDITION ||
  condition === CRAFTING_CONDITION_CURRENT_CONDITION;

/**
 * The `{ value, label }` options for an enum crafting-state condition: the named
 * states, each with its stable index as the stored value. Harmony options are
 * filtered to `unlockedHarmonies` (indices stay fixed to HARMONY_TYPE_ORDER).
 * Returns `undefined` for non-enum conditions.
 */
export const craftingEnumConditionOptions = (
  condition: string,
  unlockedHarmonies?: readonly RecipeHarmonyType[],
): { value: number; label: string }[] | undefined => {
  switch (condition) {
    case CRAFTING_CONDITION_HARMONY_TYPE: {
      const allowed = unlockedHarmonies ? new Set(unlockedHarmonies) : undefined;
      const options: { value: number; label: string }[] = [];
      HARMONY_TYPE_ORDER.forEach((harmony, index) => {
        if (allowed && !allowed.has(harmony)) return;
        options.push({ value: index, label: recipeHarmonyTypeToName[harmony] });
      });
      return options;
    }
    case CRAFTING_CONDITION_RECIPE_CONDITION:
      return RECIPE_CONDITION_ORDER.map((name, index) => ({ value: index, label: name }));
    case CRAFTING_CONDITION_CURRENT_CONDITION:
      return CRAFTING_POLARITY_ORDER.map((polarity, index) => ({
        value: index,
        label: craftingConditionToName[polarity],
      }));
    default:
      return undefined;
  }
};

/**
 * The display label for an enum condition's stored value, resolved against the
 * full (unfiltered) ordering so summaries read correctly regardless of unlocks.
 * Returns `undefined` for non-enum conditions.
 */
export const craftingEnumConditionValueLabel = (
  condition: string,
  value: number,
): string | undefined => {
  switch (condition) {
    case CRAFTING_CONDITION_HARMONY_TYPE: {
      const harmony = HARMONY_TYPE_ORDER[value];
      return harmony ? recipeHarmonyTypeToName[harmony] : String(value);
    }
    case CRAFTING_CONDITION_RECIPE_CONDITION:
      return RECIPE_CONDITION_ORDER[value] ?? String(value);
    case CRAFTING_CONDITION_CURRENT_CONDITION: {
      const polarity = CRAFTING_POLARITY_ORDER[value];
      return polarity ? craftingConditionToName[polarity] : String(value);
    }
    default:
      return undefined;
  }
};

/**
 * Coerce loaded rule blocks so every condition is valid for `allowedKeys`: any
 * condition not offered for this slot falls back to the first allowed key, and
 * every enum condition is snapped to a real option value with an `==`/`!=` check.
 * Keeps the shared editor's dropdowns from opening on a blank/invalid selection.
 */
export const sanitizeCraftingRuleBlocks = (
  ruleBlocks: RuleBlocks,
  allowedKeys: string[],
  unlockedHarmonies?: readonly RecipeHarmonyType[],
): RuleBlocks => {
  const allowed = new Set(allowedKeys);
  const fallbackKey = allowedKeys[0] ?? CRAFTING_CONDITION_QI_POOL;
  return {
    ...ruleBlocks,
    blocks: ruleBlocks.blocks.map((block) => ({
      conditions: block.conditions.map((condition) => {
        const key = allowed.has(condition.condition) ? condition.condition : fallbackKey;
        const options = craftingEnumConditionOptions(key, unlockedHarmonies);
        if (options && options.length > 0) {
          const value = options.some((o) => o.value === condition.value)
            ? condition.value
            : options[0].value;
          const check =
            condition.check === '==' || condition.check === '!=' ? condition.check : '==';
          return { condition: key, check, value };
        }
        return key === condition.condition ? condition : { ...condition, condition: key };
      }),
    })),
  };
};

/**
 * A valid default {@link RuleCondition} for a crafting slot, given the first
 * offered key. Enum keys default to `== <first option>`; numeric keys keep `< 50`.
 */
export const defaultCraftingRuleCondition = (
  conditionKey: string,
  unlockedHarmonies?: readonly RecipeHarmonyType[],
): RuleCondition => {
  const options = craftingEnumConditionOptions(conditionKey, unlockedHarmonies);
  if (options && options.length > 0) {
    return { condition: conditionKey, check: '==', value: options[0].value };
  }
  return { condition: conditionKey, check: '<', value: 50 };
};

/**
 * Collect the buff names reachable from the current crafting entity: every buff
 * currently active on the entity. Deduplicated.
 */
export const collectCraftingBuffNames = (entity: CraftingEntity | undefined): string[] => {
  if (!entity) return [];
  const names = new Set<string>();
  for (const buff of entity.buffs) {
    if (buff.name) names.add(buff.name);
  }
  return Array.from(names);
};

/**
 * Map a single crafting condition to an `evalExp`-compatible boolean expression
 * over the crafting variable scope (`getVariablesFromCraftingEntity`).
 *
 * Percentage conditions divide the stored 0-100 value by 100 and compare against
 * the ratio (e.g. `pool/maxpool >= 0.5`). Buff-name conditions read the stack
 * count via the flagged variable key (crafting variables store both the raw name
 * and `flag(name)`; the flagged form is identifier-safe for the expression
 * evaluator).
 */
export const buildCraftingConditionExpression = (
  condition: string,
  check: RuleCheck,
  value: number,
  context: RuleExpressionContext = {},
): string => {
  switch (condition) {
    case CRAFTING_CONDITION_QI_POOL:
      return `pool/maxpool ${check} ${value / 100}`;
    case CRAFTING_CONDITION_TOXICITY:
      return `toxicity/maxtoxicity ${check} ${value / 100}`;
    case CRAFTING_CONDITION_COMPLETION:
      return `completion/maxcompletion ${check} ${value / 100}`;
    case CRAFTING_CONDITION_PERFECTION:
      return `perfection/maxperfection ${check} ${value / 100}`;
    case CRAFTING_CONDITION_STABILITY:
      return `stability/maxstability ${check} ${value / 100}`;
    case CRAFTING_CONDITION_STEP:
      return `step ${check} ${value}`;
    case CRAFTING_CONDITION_QI_DROPLETS:
      return `qiDroplets ${check} ${value}`;
    case CRAFTING_CONDITION_INVENTORY_STACKS:
      return `inventoryStacks ${check} ${value}`;
    case CRAFTING_CONDITION_HARMONY_VALUE:
      return `harmony ${check} ${value}`;
    case CRAFTING_CONDITION_HARMONY_TYPE: {
      // "Harmony Type == Forge Works" -> is the Forge Works flag set? The value
      // indexes the chosen harmony; we compare its 0/1 flag against 1, never the
      // index itself. Missing/unknown index cannot match.
      const harmony = HARMONY_TYPE_ORDER[value];
      return harmony ? `${flag(harmonyConditionKey(harmony))} ${check} 1` : '0';
    }
    case CRAFTING_CONDITION_RECIPE_CONDITION: {
      const name = RECIPE_CONDITION_ORDER[value];
      return name ? `${flag(recipeConditionKey(name))} ${check} 1` : '0';
    }
    case CRAFTING_CONDITION_CURRENT_CONDITION: {
      const polarity = CRAFTING_POLARITY_ORDER[value];
      return polarity ? `${flag(currentConditionKey(polarity))} ${check} 1` : '0';
    }
    case SELF_EFFECT_KEY: {
      // Crafting auto-use self-reference: the buff the active item applies to the
      // craft. Concrete name comes from `context.selfEffectBuffName` so the rule
      // automatically tracks item upgrades (e.g. Replenishment Mortar Pill (V) ->
      // (VI) when the slot's item is swapped). When the slot's item cannot be
      // resolved (or has no self-buff) the condition cannot match - emit 0 so
      // `evalExp` treats it as false rather than throwing on an unknown symbol.
      const buffName = context.selfEffectBuffName;
      if (!buffName) return '0';
      return `${flag(buffName)} ${check} ${value}`;
    }
    default:
      // Buff stack count. Unknown buffs resolve to 0 in the variable scope, so a
      // "stacks == 0" rule matches before the buff has ever been applied.
      return `${flag(condition)} ${check} ${value}`;
  }
};

/**
 * Convert two-level {@link RuleBlocks} into an `evalExp`-compatible boolean
 * expression for the crafting variable scope. Mirrors `ruleBlocksToExpression`
 * from storedRuleUtils but uses {@link buildCraftingConditionExpression}. Empty
 * blocks evaluate to `true` (an unconditional "always use" slot).
 */
export const ruleBlocksToCraftingExpression = (
  ruleBlocks: RuleBlocks,
  context: RuleExpressionContext = {},
): string => {
  const blocks = ruleBlocks.blocks.filter((b) => b.conditions.length > 0);
  if (blocks.length === 0) {
    return 'true';
  }

  const withinOperator = ruleBlocks.rootOperator === 'AND' ? '||' : '&&';
  const rootOperator = ruleBlocks.rootOperator === 'AND' ? '&&' : '||';

  const blockExpressions = blocks.map((block) => {
    const conditionExpressions = block.conditions.map((c) =>
      buildCraftingConditionExpression(c.condition, c.check, c.value, context),
    );
    if (conditionExpressions.length === 1) {
      return conditionExpressions[0];
    }
    return '(' + conditionExpressions.join(`) ${withinOperator} (`) + ')';
  });

  if (blockExpressions.length === 1) {
    return blockExpressions[0];
  }
  return '(' + blockExpressions.join(`) ${rootOperator} (`) + ')';
};
