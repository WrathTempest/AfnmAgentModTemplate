import {
  ConditionalRotationStoredRule,
  ConditionalStoredRule,
  ConditionalCycle,
  RuleExpressions,
  RuleBlock,
  RuleBlocks,
  RuleCheck,
  RuleCondition,
  StoredRule,
  StoredStance,
} from '../types/entity';
import { flag, SECOND_SPRING_ELIGIBLE_GROUP_PREFIX } from './flag';
import { t } from './translation';
import type { Translatable } from '../types/translatable';
import { combatStatistics, combatStatToName } from '../types/stat';
import { prepareStanceExpression, RULE_VAR_PREFIX } from './stanceRuleExpression';
import { stanceConditionToName } from './stanceConditionToName';
import { craftingEnumConditionValueLabel, isCraftingPercentageCondition } from './craftingRuleUtils';
import { realms, realmToName } from '../types/realm';
import { TOTAL_WEAPON_TEMPER_CONDITION, TOTAL_WEAPON_TEMPER_VARIABLE } from './weaponTemper';

const WEAKEST_PREFIX = 'Weakest ';
const AVERAGE_PREFIX = 'Average ';
export const TARGET_PREFIX = 'Target: ';
// These buff types represent collections of distinct marks. Their stance
// conditions count live marks instead of summing each mark's stack value.
const INSTANCE_COUNT_BUFF_TYPES: ReadonlySet<string> = new Set(['Prophecy', 'Thread']);
/**
 * Prefix for "does any single instance of a multi-instance buff satisfy the check?" conditions.
 * Only offered for buffs that both stack and allow multiple instances (canStack && allowMultipleInstances).
 */
export const ANY_INSTANCE_PREFIX = '(Any) ';
export const SECOND_SPRING_INSTANCE_PREFIX = ANY_INSTANCE_PREFIX + SECOND_SPRING_ELIGIBLE_GROUP_PREFIX;
/** Prefix for conditions that compare the number of separate live buff instances. */
export const INSTANCE_COUNT_PREFIX = 'Instances of ';
/**
 * Condition key that resolves to the buff the current auto-use item applies to itself.
 * The concrete buff name is supplied at expression-build time via
 * {@link RuleExpressionContext.selfEffectBuffName}, so the rule automatically tracks
 * item upgrades (e.g. Replenishment (V) → (VI)) without rewriting the condition.
 * Only offered by the auto-use item rule editor.
 */
export const SELF_EFFECT_KEY = '(This Effect)';

export const ENEMY_REALM_CONDITION_KEY = 'Enemy Realm';
export const CURRENT_REALM_CONDITION_VALUE = -1;

/** The six element-specific boost stats, in display order. Stored as percent values (e.g. 500 = 500%). */
const BOOST_STAT_KEYS: ReadonlyArray<keyof typeof combatStatToName> = [
  'weaponBoost',
  'fistBoost',
  'blossomBoost',
  'cloudBoost',
  'bloodBoost',
  'celestialBoost',
  'noneBoost',
];

/**
 * Display names for the element boost conditions in the conditional rule editor
 * (e.g. "Weapon Boost"). Mirrors {@link BOOST_STAT_KEYS} for translation extraction.
 */
export const BOOST_CONDITIONS: ReadonlySet<string> = new Set(
  BOOST_STAT_KEYS.map((k) => combatStatToName[k]),
);

/** Map a boost display name (e.g. "Weapon Boost") back to the variable key (e.g. "weaponBoost"). */
const BOOST_NAME_TO_KEY: ReadonlyMap<string, string> = new Map(
  BOOST_STAT_KEYS.map((k) => [combatStatToName[k], k]),
);

/** Condition keys that represent percentage-based combat stats (show "%" suffix) */
const PERCENTAGE_CONDITIONS: ReadonlySet<string> = new Set([
  combatStatToName.hp,
  stanceConditionToName['Temporary Health'],
  stanceConditionToName['Total Health'],
  combatStatToName.toxicity,
  combatStatToName.barrier,
  stanceConditionToName['Enemy Health'],
  stanceConditionToName['Enemy Barrier'],
  ...BOOST_STAT_KEYS.map((k) => combatStatToName[k]),
]);

/**
 * Checks if a condition represents a percentage-based stat (Health, Toxicity, Barrier, an element
 * boost like "Weapon Boost", or a guardian group health like "Weakest Puppet" / "Average Puppet").
 * Used to determine if a "%" suffix should be displayed in the UI.
 *
 * @param condition - The condition key to check
 * @returns true if the condition is percentage-based, false otherwise
 */
export const isPercentageCondition = (condition: string): boolean => {
  return (
    PERCENTAGE_CONDITIONS.has(condition) ||
    isCraftingPercentageCondition(condition) ||
    condition.startsWith(WEAKEST_PREFIX) ||
    condition.startsWith(AVERAGE_PREFIX)
  );
};

// Realm options use stable array indices plus a sentinel for the acting combatant's realm.
export const enemyRealmConditionOptions = (): { value: number; label: string; ordered: true }[] =>
  [
    ...realms.map((realm, index): { value: number; label: string; ordered: true } => ({
      value: index,
      label: realmToName[realm],
      ordered: true,
    })),
    { value: CURRENT_REALM_CONDITION_VALUE, label: 'My Current Realm', ordered: true },
  ];

// Display label for an Enemy Realm stored value; undefined for out-of-range.
export const enemyRealmConditionValueLabel = (value: number): string | undefined => {
  if (value === CURRENT_REALM_CONDITION_VALUE) return 'My Current Realm';
  const realm = realms[value];
  return realm ? realmToName[realm] : undefined;
};

/**
 * Plant conditions count living mature plants. Named plant buffs use their lifespan stacks.
 */
const buffConditionVariable = (name: string): string =>
  name === 'Plant' ? 'instances_Plant' : flag(name);

const buffTypeConditionVariable = (name: string, target = false): string => {
  const scope = target ? 'target.' : '';
  return INSTANCE_COUNT_BUFF_TYPES.has(name)
    ? `${scope}instances_${flag(name)}`
    : `${scope}${buffConditionVariable(name)}`;
};

/**
 * Map a valueBuff display key to its evalExp-compatible variable expression.
 * Mirrors the LHS dispatch in `buildSingleConditionExpression` so any key the
 * picker exposes (buff names, target.X, weakest_X, average_X, combat stats)
 * works on both sides.
 */
const resolveBuffRhsVariable = (valueBuff: string): string => {
  if (valueBuff.startsWith(RULE_VAR_PREFIX)) return flag(valueBuff.slice(RULE_VAR_PREFIX.length));
  // Combat stats: each one has a literal variable key in the entity scope.
  switch (valueBuff) {
    case 'Health':
      // The LHS `Health` ratio is hp/maxhp; the matching RHS variable is
      // maxhp, so `Health > 5 * Blood Reservoir` reads as
      // `hp/maxhp > 5 * Blood_Reservoir`.
      return 'maxhp';
    case 'Temporary Health':
    case 'Total Health':
      return 'maxhp';
    case 'Enemy Health':
      return 'target.maxhp';
    case 'Enemy Barrier':
      return 'target.maxbarrier';
    case 'Toxicity':
      return 'maxtoxicity';
    case 'Barrier':
      return 'maxbarrier';
    case 'Qi Droplets':
      return 'maxqiDroplets';
    case 'Missing Qi Droplets':
      // Missing count is computed, not stored; mirror the LHS variable name
      // so it reads consistently even if its semantics are a derived value.
      return 'missingQiDroplets';
    case 'Qi Droplets Used':
      return 'qiDropletsUsed';
    case 'Formation Part Recovery':
      return 'formationPartRecovery';
    case 'Pill Replication':
      return 'pillReplication';
    case 'Active Pill Effects':
      return 'unique_Pill';
    case 'Round':
      return 'round';
    case 'Enemy Count':
      return 'enemyCount';
    case 'Power':
      return 'power';
  }

  // Element boost display names ("Weapon Boost", "Fist Boost", ...) map to
  // camelCase variable keys without a rescale.
  const boostKey = BOOST_NAME_TO_KEY.get(valueBuff);
  if (boostKey !== undefined) {
    return boostKey;
  }

  // Guardian prefixes: same flag() normalisation the LHS uses.
  if (valueBuff.startsWith(WEAKEST_PREFIX)) {
    return `weakest_${flag(valueBuff.substring(WEAKEST_PREFIX.length))}`;
  }
  if (valueBuff.startsWith(AVERAGE_PREFIX)) {
    return `average_${flag(valueBuff.substring(AVERAGE_PREFIX.length))}`;
  }

  // "Target: X" - same dot-notation the LHS uses, so the buff name resolves
  // against the opponent's variables.
  if (valueBuff.startsWith(TARGET_PREFIX)) {
    return buffTypeConditionVariable(valueBuff.substring(TARGET_PREFIX.length), true);
  }

  // "Flag: X" / "Trigger: X" prefixes - same flag() normalisation the LHS
  // uses for these (the prefix is stripped, then the name is flagged).
  if (valueBuff.startsWith('Flag: ')) {
    return flag(valueBuff.substring(6));
  }
  if (valueBuff.startsWith('Trigger: ')) {
    return flag(valueBuff.substring(9));
  }

  // Default: a self-buff, named and flagged identically to the LHS path.
  return buffTypeConditionVariable(valueBuff);
};

/**
 * Build the RHS half of a condition expression. When the rule carries a
 * `valueBuff`, the RHS becomes `<multiplier> * <valueBuff variable>` (with the
 * multiplier omitted when it equals 1). Otherwise the literal `fallbackValue`
 * is returned as-is (the caller is responsible for any LHS-specific scaling,
 * e.g. the ratio `value / 100` for Health/Toxicity/Barrier).
 *
 * Mirrors the same flag() / prefix dispatch the LHS uses, so the same display
 * keys (buff names, target.X, weakest_X, average_X, element boosts) all
 * resolve. Strings with spaces become underscores via flag() so they line up
 * with the variable keys emitted by `getVariablesFromEntity`.
 */
const buildRhsExpression = (
  valueBuff: string | undefined,
  valueMultiplier: number | undefined,
  fallbackValue: number,
): string => {
  if (!valueBuff) {
    return '' + fallbackValue;
  }
  const multiplier = valueMultiplier ?? 1;
  const variableExpr = resolveBuffRhsVariable(valueBuff);
  if (multiplier === 1) return variableExpr;
  return `${multiplier} * ${variableExpr}`;
};

const buildSingleConditionExpression = (
  condition: string,
  check: RuleCheck,
  value: number,
  context: RuleExpressionContext = {},
  valueBuff?: string,
  valueMultiplier?: number,
): string => {
  // Resolve the RHS once. When `valueBuff` is set the RHS becomes
  // `valueMultiplier * <valueBuff variable>` (multiplier omitted at 1), letting
  // authors write `Blood Corruption > 5 * Blood Reservoir` directly. The RHS
  // goes through the same flag() / prefix dispatch as the LHS, so any buff key
  // the picker accepts as a LHS condition is also a legal RHS reference.
  //
  // The literal fallback (when no valueBuff is set) uses the LHS-specific
  // scaling: Health/Toxicity/Barrier/Weakest/Average LHSes store percentages
  // (0-100) and compare against a 0-1 ratio, so the literal RHS must be
  // rescaled by /100. Buff-RHS comparisons are read at face value (the buff
  // variable already lives in the entity scope without rescale), so when
  // valueBuff is set we keep the raw multiplier (1 stays implicit).
  const rhsLiteral = (literalValue: number): string =>
    buildRhsExpression(valueBuff, valueMultiplier, literalValue);
  const rhs = rhsLiteral(value);
  const rhsPercent = rhsLiteral(value / 100);

  if (condition.startsWith(RULE_VAR_PREFIX)) {
    return `${flag(condition.slice(RULE_VAR_PREFIX.length))} ${check} ${rhs}`;
  }

  switch (condition) {
    case 'Health':
      return `hp/maxhp ${check} ${rhsPercent}`;
    case 'Temporary Health':
      return `temphp/maxhp ${check} ${rhsPercent}`;
    case 'Total Health':
      return `(hp+temphp)/maxhp ${check} ${rhsPercent}`;
    case 'Enemy Health':
      return `target.hp/target.maxhp ${check} ${rhsPercent}`;
    case 'Enemy Barrier':
      return `target.barrier/target.maxbarrier ${check} ${rhsPercent}`;
    case 'Toxicity':
      return `toxicity/maxtoxicity ${check} ${rhsPercent}`;
    case 'Barrier':
      return `barrier/maxbarrier ${check} ${rhsPercent}`;
    case 'Qi Droplets':
      return `qiDroplets ${check} ${rhs}`;
    case 'Missing Qi Droplets':
      return `missingQiDroplets ${check} ${rhs}`;
    case 'Qi Droplets Used':
      return `qiDropletsUsed ${check} ${rhs}`;
    case 'Formation Part Recovery':
      return `formationPartRecovery ${check} ${rhs}`;
    case 'Pill Replication':
      return `pillReplication ${check} ${rhs}`;
    case 'Active Pill Effects':
      // unique_Pill counts distinct live buffs with buffType 'Pill', which
      // matches the pill-effect scaling used elsewhere in combat.
      return `unique_Pill ${check} ${rhs}`;
    case 'Round':
      // Current combat round number, surfaced by `getVariablesFromEntity`
      // as the `round` variable. 0 before round 1, otherwise 1-based.
      return `round ${check} ${rhs}`;
    case 'Enemy Count':
      return `enemyCount ${check} ${rhs}`;
    case ENEMY_REALM_CONDITION_KEY:
      // Opponent's realm compared to a literal realm index, or the acting combatant's realm.
      if (value === CURRENT_REALM_CONDITION_VALUE) {
        return `target.realm ${check} realm`;
      }
      return `target.realm ${check} ${rhs}`;
    case 'Power':
      // Current Power stat, already post-weakness (see CombatVariables.computeStat).
      // Negative values are valid: weakness can pull Power below 0, and authors
      // often want to gate on whether Power has scaled back up to positive.
      return `power ${check} ${rhs}`;
    case TOTAL_WEAPON_TEMPER_CONDITION:
      return `${TOTAL_WEAPON_TEMPER_VARIABLE} ${check} ${rhs}`;
    case SELF_EFFECT_KEY: {
      // Auto-use self-reference: the buff that the active item applies to its
      // holder. Concrete name comes from `context.selfEffectBuffName` so the rule
      // automatically tracks item upgrades. When the slot's item cannot be
      // resolved (or has no self-buff) the condition cannot match - emit 0 so
      // `evalExp` treats it as false rather than throwing on an unknown symbol.
      const buffName = context.selfEffectBuffName;
      if (!buffName) return '0';
      return `${flag(buffName)} ${check} ${rhs}`;
    }
    default:
      // Handle element boost conditions ("Weapon Boost", "Fist Boost", ...).
      // Boost stats are stored as percent values (e.g. 500 ⇒ 500%), so the comparison
      // is a direct numeric read with no rescale.
      const boostKey = BOOST_NAME_TO_KEY.get(condition);
      if (boostKey !== undefined) {
        return `${boostKey} ${check} ${rhs}`;
      }
      // Handle guardian health conditions ("Weakest X" / "Average X").
      // groupName is normalised via flag() to match the variable keys emitted by getVariablesFromEntity
      // (e.g. "Weakest Puppet" → weakest_Puppet, "Weakest My Group" → weakest_My_Group).
      if (condition.startsWith(WEAKEST_PREFIX)) {
        const groupName = condition.substring(WEAKEST_PREFIX.length);
        return `weakest_${flag(groupName)} ${check} ${rhsPercent}`;
      }
      if (condition.startsWith(AVERAGE_PREFIX)) {
        const groupName = condition.substring(AVERAGE_PREFIX.length);
        return `average_${flag(groupName)} ${check} ${rhsPercent}`;
      }
      // Handle Target: prefix for debuffs on opponent
      if (condition.startsWith(TARGET_PREFIX)) {
        const buffName = condition.substring(TARGET_PREFIX.length);
        return `${buffTypeConditionVariable(buffName, true)} ${check} ${rhs}`;
      }
      // Compare the number of live instances regardless of each instance's stacks.
      if (condition.startsWith(INSTANCE_COUNT_PREFIX)) {
        const buffName = flag(condition.substring(INSTANCE_COUNT_PREFIX.length));
        return `instances_${buffName} ${check} ${rhs}`;
      }
      // Handle (Any) prefix: "does any single instance satisfy the check?".
      // Multi-instance buffs expose per-instance aggregates at runtime (getVariablesFromEntity):
      //   instances_X       - number of live instances
      //   instances_X_N     - instances currently holding exactly N stacks
      //   max_X / min_X     - highest / lowest stack count across all instances
      // "(Any) X <check> value" asks whether at least one instance satisfies the check, which maps
      // onto those aggregates per operator. Buff-RHS does not compose with this rewrite
      // (the LHS itself becomes a derived aggregate), so it falls back to the
      // literal value rather than silently producing a wrong comparison.
      if (condition.startsWith(ANY_INSTANCE_PREFIX)) {
        const buffName = flag(condition.substring(ANY_INSTANCE_PREFIX.length));
        const rhsLiteral = '' + value;
        switch (check) {
          case '==':
            // At least one instance sits at exactly `value` stacks.
            return `instances_${buffName}_${value} >= 1`;
          case '!=':
            // Some instance differs from `value` (total instances exceed those at exactly `value`).
            return `instances_${buffName} > instances_${buffName}_${value}`;
          case '>=':
          case '>':
            if (condition.startsWith(SECOND_SPRING_INSTANCE_PREFIX)) {
              return `instances_${buffName} >= 1 && max_${buffName} ${check} ${rhsLiteral}`;
            }
            return `max_${buffName} ${check} ${rhsLiteral}`;
          case '<=':
            // min_X defaults to 0 when no instance exists, so guard on instance presence to avoid a
            // spurious match for "any instance <= value" when there are no instances at all.
            return `instances_${buffName} >= 1 && min_${buffName} <= ${rhsLiteral}`;
          case '<':
            return `instances_${buffName} >= 1 && min_${buffName} < ${rhsLiteral}`;
        }
      }
      // Handle Flag: prefix for flags and buffTypes
      if (condition.startsWith('Flag: ')) {
        const flagName = condition.substring(6); // Remove "Flag: " prefix
        return `${flag(flagName)} ${check} ${rhs}`;
      }
      // Handle Trigger: prefix for triggered buffs
      if (condition.startsWith('Trigger: ')) {
        const triggerName = condition.substring(9); // Remove "Trigger: " prefix
        return `${flag(triggerName)} ${check} ${rhs}`;
      }
      // Regular buff on self
      return `${buffTypeConditionVariable(condition)} ${check} ${rhs}`;
  }
};

const createDefaultRuleCondition = (): RuleCondition => ({
  condition: 'Health',
  check: '<',
  value: 50,
});

/**
 * Optional per-evaluation context threaded through {@link ruleBlocksToExpression}.
 * Currently used to resolve the auto-use `(This Effect)` self-reference key to
 * the concrete buff name applied by the slot's item.
 */
export interface RuleExpressionContext {
  /** Buff name applied to the holder by the active auto-use item (the first buffSelf effect). */
  selfEffectBuffName?: string;
}

/**
 * Any rule-holding object: the current two-level `blocks`/`rootOperator`, the legacy
 * single-level `conditions`/`operator`, or the oldest single `condition`/`check`/`value`.
 */
interface RuleBlocksSource extends RuleExpressions {
  blocks?: RuleBlock[];
  rootOperator?: 'AND' | 'OR';
  conditions?: RuleCondition[];
  operator?: 'AND' | 'OR';
  condition?: string;
  check?: RuleCheck;
  value?: number;
}

/**
 * Normalises any rule-holding object into the current two-level {@link RuleBlocks} form.
 * - Current blocks are returned as-is.
 * - A legacy OR list collapses into a single group (root AND, conditions OR'd within).
 * - A legacy AND list expands into one group per condition (root AND).
 * - A legacy single condition becomes one group with one condition.
 * Returns empty `blocks` when the source holds no conditions (callers treat that as "always true").
 */
export const getRuleBlocks = (source: RuleBlocksSource | undefined): RuleBlocks => {
  if (source && (source.expression !== undefined || source.vars?.length)) {
    const { expression, vars, ...groups } = source;
    return { ...getRuleBlocks(groups), expression, vars };
  }
  if (source?.blocks && source.blocks.length > 0) {
    return { blocks: source.blocks, rootOperator: source.rootOperator ?? 'AND' };
  }

  if (source?.conditions && source.conditions.length > 0) {
    if (source.operator === 'OR') {
      return {
        blocks: [{ conditions: source.conditions.map((c) => ({ ...c })) }],
        rootOperator: 'AND',
      };
    }
    return {
      blocks: source.conditions.map((c) => ({ conditions: [{ ...c }] })),
      rootOperator: 'AND',
    };
  }

  if (source?.condition && source.check !== undefined && source.value !== undefined) {
    return {
      blocks: [
        { conditions: [{ condition: source.condition, check: source.check, value: source.value }] },
      ],
      rootOperator: 'AND',
    };
  }

  return { blocks: [], rootOperator: 'AND' };
};

/**
 * Like {@link getRuleBlocks} but guarantees at least one group, each with at least one
 * condition, so the result is directly editable in the rule editor UI.
 */
export const editableRuleBlocks = (source: RuleBlocksSource | undefined): RuleBlocks => {
  const ruleBlocks = getRuleBlocks(source);
  const blocks = ruleBlocks.blocks.map((block) =>
    block.conditions.length > 0
      ? { conditions: block.conditions.map((c) => ({ ...c })) }
      : { conditions: [createDefaultRuleCondition()] },
  );
  if (blocks.length === 0) {
    blocks.push({ conditions: [createDefaultRuleCondition()] });
  }
  return { ...ruleBlocks, blocks };
};

/**
 * Builds an evalExp-compatible boolean expression from two-level rule blocks. Groups are joined
 * with the root operator; conditions within a group use the opposite operator. Empty blocks
 * evaluate to `true`.
 *
 * The optional {@link RuleExpressionContext} resolves context-dependent condition keys
 * (e.g. the auto-use `(This Effect)` self-reference) to concrete variable reads.
 */
export const ruleGroupsToExpression = (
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
      buildSingleConditionExpression(
        c.condition,
        c.check,
        c.value,
        context,
        c.valueBuff,
        c.valueMultiplier,
      ),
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

/** Expose the same stat and buff spellings that the group editor actually emits. */
export const stanceExpressionInputs = (keys: string[]): Set<string> => {
  const names = new Set<string>([
    ...combatStatistics, 'realm', 'round', 'enemyCount', 'ally_count', 'base_maxhp',
    'base_power', 'combatStartMaxhp', 'defenseMitigation', 'missingQiDroplets', 'qiDropletsUsed',
    'vitalityMultiplier', 'defensivePowerMultiplier', 'charismaMultiplier',
  ]);
  for (const key of keys) {
    const condition = buildSingleConditionExpression(key, '<', 1);
    for (const name of condition.match(/[A-Za-z_]\w*(?:\.\w+)?/g) ?? []) {
      names.add(name.replace(/^target\./, ''));
    }
    if (key.startsWith(ANY_INSTANCE_PREFIX)) {
      names.add('max_' + flag(key.substring(ANY_INSTANCE_PREFIX.length)));
    }
  }
  return new Set([...names, ...Array.from(names, (name) => 'target.' + name)]);
};

export const ruleBlocksToExpression = (
  rule: RuleBlocks,
  context: RuleExpressionContext = {},
): string => {
  const source = rule.expression ?? ruleGroupsToExpression(rule, context);
  if (rule.expression === undefined && !rule.vars?.length) return source;
  const result = prepareStanceExpression(source, rule.vars ?? []);
  return 'error' in result ? '0' : result.expression;
};

// Stance edits replace the stored rule. Resolve its declarations once, outside repeated turns.
const preparedConditions = new WeakMap<ConditionalStoredRule | ConditionalCycle, string>();

export const conditionFromStoredRule = (rule: ConditionalStoredRule | ConditionalCycle): string => {
  if (rule.expression === undefined && !rule.vars?.length) {
    return ruleGroupsToExpression(getRuleBlocks(rule));
  }
  const cached = preparedConditions.get(rule);
  if (cached !== undefined) return cached;
  const result = ruleBlocksToExpression(getRuleBlocks(rule));
  preparedConditions.set(rule, result);
  return result;
};

/**
 * Returns the localised display name for a condition key.
 * For guardian health conditions ("Weakest X" / "Average X"), it uses parameterized
 * translation so only the template and the group name need to be translated separately.
 * For target debuff conditions ("Target: X"), it translates the prefix and name separately.
 *
 * @param condition - The condition key (e.g. "Health", "Weakest Puppet", "Average Dragon", "Target: SomeBuff" via TARGET_PREFIX)
 */
export const getConditionDisplayName = (
  condition: string,
  displayNameOverrides?: Record<string, Translatable>,
): string => {
  const displayName = (key: string) => displayNameOverrides?.[key] ?? key;
  if (condition.startsWith(RULE_VAR_PREFIX)) return condition.slice(RULE_VAR_PREFIX.length);
  if (condition.startsWith(WEAKEST_PREFIX)) {
    return t('Weakest {group}', {
      group: t(displayName(condition.substring(WEAKEST_PREFIX.length))),
    });
  }
  if (condition.startsWith(AVERAGE_PREFIX)) {
    return t('Average {group}', {
      group: t(displayName(condition.substring(AVERAGE_PREFIX.length))),
    });
  }
  if (condition.startsWith(TARGET_PREFIX)) {
    return t('Target: {name}', {
      name: t(displayName(condition.substring(TARGET_PREFIX.length))),
    });
  }
  if (condition.startsWith(INSTANCE_COUNT_PREFIX)) {
    return t('Instances of {name}', {
      name: t(displayName(condition.substring(INSTANCE_COUNT_PREFIX.length))),
    });
  }
  if (condition.startsWith(SECOND_SPRING_INSTANCE_PREFIX)) {
    return t('(Any) {name} that can receive Second Spring', {
      name: t(displayName(condition.substring(SECOND_SPRING_INSTANCE_PREFIX.length))),
    });
  }
  if (condition.startsWith(ANY_INSTANCE_PREFIX)) {
    return t('(Any) {name}', {
      name: t(displayName(condition.substring(ANY_INSTANCE_PREFIX.length))),
    });
  }
  if (condition === SELF_EFFECT_KEY) {
    // Self-reference: resolved to the active auto-use item's own buff. The
    // summary simply states "(This Effect)" - the concrete buff name is only
    // known at expression-evaluation time, not when the rule is displayed.
    return t(SELF_EFFECT_KEY);
  }
  return t(displayName(condition), {}, 'stanceCondition');
};

export const conditionalComparisonToName = (comparison: RuleCheck) => {
  switch (comparison) {
    case '<':
      return t('is less than');
    case '<=':
      return t('is less than or equal to');
    case '==':
      return t('is equal to');
    case '>=':
      return t('is greater than or equal to');
    case '>':
      return t('is greater than');
    case '!=':
      return t('is not equal to');
    default:
      return '';
  }
};

const formatRuleCondition = (
  c: RuleCondition,
  displayNameOverrides?: Record<string, Translatable>,
): string => {
  // Enum crafting conditions store an index; render the labelled value instead.
  const enumLabel =
    craftingEnumConditionValueLabel(c.condition, c.value) ??
    (c.condition === ENEMY_REALM_CONDITION_KEY
      ? enemyRealmConditionValueLabel(c.value)
      : undefined);
  if (enumLabel !== undefined) {
    return t('{condition} {comparison} {value}', {
      condition: getConditionDisplayName(c.condition, displayNameOverrides),
      comparison: conditionalComparisonToName(c.check),
      value: t(enumLabel),
    });
  }
  // Buff-RHS comparison: render as "<lhs> <comparison> <multiplier> * <rhs>".
  // Reads more naturally than "<lhs> <comparison> <multiplier> * <rhs>" and
  // matches the wording on the issue ("if there is more/less of buff A than N * buff B").
  if (c.valueBuff) {
    const multiplier = c.valueMultiplier ?? 1;
    const rhsLabel = getConditionDisplayName(c.valueBuff, displayNameOverrides);
    const percentSymbol =
      isPercentageCondition(c.condition) && !c.valueBuff.startsWith(RULE_VAR_PREFIX) ? '%' : '';
    if (multiplier === 1) {
      return t('{condition} {comparison} {rhs}{percent}', {
        condition: getConditionDisplayName(c.condition, displayNameOverrides),
        comparison: conditionalComparisonToName(c.check),
        rhs: rhsLabel,
        percent: percentSymbol,
      });
    }
    return t('{condition} {comparison} {multiplier} * {rhs}{percent}', {
      condition: getConditionDisplayName(c.condition, displayNameOverrides),
      comparison: conditionalComparisonToName(c.check),
      multiplier,
      rhs: rhsLabel,
      percent: percentSymbol,
    });
  }
  const percentSymbol = isPercentageCondition(c.condition) ? '%' : '';
  return t('{condition} {comparison} {value}{percent}', {
    condition: getConditionDisplayName(c.condition, displayNameOverrides),
    comparison: conditionalComparisonToName(c.check),
    value: c.value,
    percent: percentSymbol,
  });
};

const joinConditionTexts = (texts: string[], useOr: boolean): string =>
  texts.reduce((left, right) =>
    useOr ? t('{left} OR {right}', { left, right }) : t('{left} AND {right}', { left, right }),
  );

/**
 * Produces a human-readable summary of two-level rule blocks, e.g.
 * "(Health is less than 50 OR Toxicity is greater than 25) AND Barrier is equal to 0".
 * Returns an empty string when there are no conditions.
 */
export const formatRuleBlocksText = (
  ruleBlocks: RuleBlocks,
  displayNameOverrides?: Record<string, Translatable>,
): string => {
  if (ruleBlocks.expression !== undefined || ruleBlocks.vars?.length) {
    const { vars, expression, ...groups } = ruleBlocks;
    const summary = expression ?? formatRuleBlocksText(groups, displayNameOverrides);
    if (!vars?.length) return summary;
    return `${summary} (${vars.map((v) => `${v.name} = ${v.expression}`).join(', ')})`;
  }
  const blocks = ruleBlocks.blocks.filter((b) => b.conditions.length > 0);
  if (blocks.length === 0) {
    return '';
  }

  const withinIsOr = ruleBlocks.rootOperator === 'AND';
  const blockTexts = blocks.map((block) => {
    const joined = joinConditionTexts(
      block.conditions.map((condition) => formatRuleCondition(condition, displayNameOverrides)),
      withinIsOr,
    );
    return block.conditions.length > 1 && blocks.length > 1 ? `(${joined})` : joined;
  });

  return joinConditionTexts(blockTexts, ruleBlocks.rootOperator === 'OR');
};

// Ordinals for position display (1-50) - exported for translation extraction
export const ordinalsToName: Record<number, string> = {
  0: 'First',
  1: 'Second',
  2: 'Third',
  3: 'Fourth',
  4: 'Fifth',
  5: 'Sixth',
  6: 'Seventh',
  7: 'Eighth',
  8: 'Ninth',
  9: 'Tenth',
  10: 'Eleventh',
  11: 'Twelfth',
  12: 'Thirteenth',
  13: 'Fourteenth',
  14: 'Fifteenth',
  15: 'Sixteenth',
  16: 'Seventeenth',
  17: 'Eighteenth',
  18: 'Nineteenth',
  19: 'Twentieth',
  20: 'Twenty-First',
  21: 'Twenty-Second',
  22: 'Twenty-Third',
  23: 'Twenty-Fourth',
  24: 'Twenty-Fifth',
  25: 'Twenty-Sixth',
  26: 'Twenty-Seventh',
  27: 'Twenty-Eighth',
  28: 'Twenty-Ninth',
  29: 'Thirtieth',
  30: 'Thirty-First',
  31: 'Thirty-Second',
  32: 'Thirty-Third',
  33: 'Thirty-Fourth',
  34: 'Thirty-Fifth',
  35: 'Thirty-Sixth',
  36: 'Thirty-Seventh',
  37: 'Thirty-Eighth',
  38: 'Thirty-Ninth',
  39: 'Fortieth',
  40: 'Forty-First',
  41: 'Forty-Second',
  42: 'Forty-Third',
  43: 'Forty-Fourth',
  44: 'Forty-Fifth',
  45: 'Forty-Sixth',
  46: 'Forty-Seventh',
  47: 'Forty-Eighth',
  48: 'Forty-Ninth',
  49: 'Fiftieth',
};

// Function to display rule preview text
export const getRulePreviewText = (
  stanceRule: StoredRule | undefined,
  displayNameOverrides?: Record<string, Translatable>,
) => {
  if (!stanceRule) {
    return t('Set Rule');
  }

  const positionToOrdinal = (position: number) => {
    const displayPosition = position;
    const ordinalName = ordinalsToName[displayPosition];

    return t('{prefix} {ordinal}', {
      prefix: t('Do'),
      ordinal: t(ordinalName),
    });
  };

  switch (stanceRule.kind) {
    case 'opener':
      return t('Opener: {position}', { position: positionToOrdinal(stanceRule.position) });
    case 'rotation':
      return t('Cycle: Position {position}', { position: stanceRule.position + 1 });
    case 'conditionalRotation':
      return t('Conditional Cycle: Position {position}', { position: stanceRule.position + 1 });
    case 'conditional': {
      const conditionText = formatRuleBlocksText(getRuleBlocks(stanceRule), displayNameOverrides);
      const baseText = conditionText
        ? t('Conditional: When {condition}', { condition: conditionText })
        : t('Conditional: When ...');
      if (stanceRule.maxCount !== undefined && stanceRule.maxCount > 0) {
        return `${baseText} (${t('Max per combat: {maxCount}', { maxCount: stanceRule.maxCount })})`;
      }
      return baseText;
    }
    default:
      return t('Set Rule');
  }
};

/**
 * Bucket key for a positional stance rule. `opener` and `rotation` are their
 * own kinds; `conditionalRotation` is partitioned by `cycleId` so that
 * different conditional cycles never collide. `conditional` rules carry no
 * position and therefore have no bucket.
 */
type PositionalBucketKey = 'opener' | 'rotation' | `conditionalRotation:${string}`;

const getBucketKey = (rule: StoredRule): PositionalBucketKey | null => {
  if (rule.kind === 'opener') return 'opener';
  if (rule.kind === 'rotation') return 'rotation';
  if (rule.kind === 'conditionalRotation') return `conditionalRotation:${rule.cycleId}`;
  return null;
};

const getPositionalPosition = (rule: StoredRule): number => {
  if (
    rule.kind === 'opener' ||
    rule.kind === 'rotation' ||
    rule.kind === 'conditionalRotation'
  ) {
    return rule.position;
  }
  // Unreachable for the bucket members we collect, but keeps the type narrow.
  return -1;
};

/**
 * Structural equality for {@link StoredRule}. Two rules are equivalent when
 * they describe the same stored state regardless of object identity - the
 * rule editor may rebuild a rule from scratch on every dropdown selection, so
 * the reconciler cannot rely on reference equality to detect "no change".
 */
const rulesEquivalent = (a: StoredRule | undefined, b: StoredRule | undefined): boolean => {
  if (a === b) return true;
  if (!a || !b) return false;
  if (a.kind !== b.kind) return false;
  if (a.kind === 'opener' || a.kind === 'rotation') {
    return (b as { position: number }).position === (a as { position: number }).position;
  }
  if (a.kind === 'conditionalRotation') {
    const aCr = a;
    const bCr = b as ConditionalRotationStoredRule;
    return bCr.cycleId === aCr.cycleId && bCr.position === aCr.position;
  }
  // Conditional rules carry structured blocks/conditions; the editor always
  // rebuilds them in a stable shape, so a JSON compare is safe and avoids
  // missing equivalent-but-rebuilt rules.
  return JSON.stringify(a) === JSON.stringify(b);
};

/**
 * Compute the list of stance updates needed when the stance at `currentIndex`
 * is being assigned a new rule (or removed via `undefined`), so that every
 * positional-rule bucket (`opener`, `rotation`, `conditionalRotation` per
 * cycle) ends up with positions contiguous from 0 - no gaps, no duplicates.
 *
 * This single helper covers every transition the editor can produce:
 *
 * - Inserting a brand-new positional rule: others in the same bucket shift
 *   up to make room.
 * - Removing a positional rule (or replacing it with `undefined` / a
 *   `conditional` rule): others in the same bucket shift down to fill the
 *   gap.
 * - Moving the same stance to a different position within the same bucket:
 *   other stances shift to keep the list contiguous while the edited stance
 *   takes the requested slot.
 * - Switching kind (e.g. opener -> rotation) or cycle (conditionalRotation
 *   cycle-1 -> cycle-2): the old bucket is vacated (others shift down), the
 *   new bucket is filled (others shift up), and the edited stance takes the
 *   requested slot in the new bucket.
 *
 * `currentIndex` is always within `stances`. The returned array contains only
 * stances whose `stanceRule` actually changed; the caller is free to dispatch
 * the updates in any order since each one targets a stance by index.
 */
export const reconcileStanceRuleAssignment = (
  stances: StoredStance[],
  currentIndex: number,
  newRule: StoredRule | undefined,
): { index: number; stance: StoredStance }[] => {
  const currentStance = stances[currentIndex];
  if (!currentStance) return [];

  const oldRule = currentStance.stanceRule;
  if (rulesEquivalent(oldRule, newRule)) return [];

  const oldBucketKey = oldRule ? getBucketKey(oldRule) : null;
  const newBucketKey = newRule ? getBucketKey(newRule) : null;

  const affectedBuckets = new Set<PositionalBucketKey>();
  if (oldBucketKey) affectedBuckets.add(oldBucketKey);
  if (newBucketKey) affectedBuckets.add(newBucketKey);

  // For each affected bucket, compute the desired rule (with the correct
  // renumbered position) for every stance that belongs to it after the
  // change. Stances outside any affected bucket are not touched here.
  const desiredRuleByIndex = new Map<number, StoredRule>();

  for (const bucketKey of affectedBuckets) {
    const bucketMembers: { index: number; rule: StoredRule }[] = [];
    stances.forEach((s, i) => {
      if (s.stanceRule && getBucketKey(s.stanceRule) === bucketKey) {
        bucketMembers.push({ index: i, rule: s.stanceRule });
      }
    });

    // Vacate the edited stance's spot, then renumber the remaining members
    // so the bucket is contiguous from 0.
    const withoutCurrent = bucketMembers.filter((m) => m.index !== currentIndex);
    const vacated = [...withoutCurrent].sort(
      (a, b) => getPositionalPosition(a.rule) - getPositionalPosition(b.rule),
    );
    const renumberedOthers = vacated.map((m, newPos) => ({
      index: m.index,
      rule: { ...m.rule, position: newPos } as StoredRule,
    }));

    const newRuleInBucket = newBucketKey === bucketKey ? newRule : null;
    if (!newRuleInBucket) {
      renumberedOthers.forEach(({ index, rule }) => desiredRuleByIndex.set(index, rule));
      continue;
    }

    // Re-insert the edited stance at the requested slot and renumber again so
    // the result is contiguous from 0. The slot is clamped to the valid range
    // so an out-of-bounds position doesn't leave a trailing gap.
    const requestedPos = getPositionalPosition(newRuleInBucket);
    const clampedPos = Math.max(0, Math.min(requestedPos, renumberedOthers.length));

    let insertIdx = renumberedOthers.findIndex((m) => getPositionalPosition(m.rule) >= clampedPos);
    if (insertIdx === -1) insertIdx = renumberedOthers.length;

    const withInserted = [
      ...renumberedOthers.slice(0, insertIdx),
      { index: currentIndex, rule: newRuleInBucket },
      ...renumberedOthers.slice(insertIdx),
    ];

    withInserted.forEach((m, newPos) => {
      desiredRuleByIndex.set(m.index, { ...m.rule, position: newPos } as StoredRule);
    });
  }

  const updates: { index: number; stance: StoredStance }[] = [];
  desiredRuleByIndex.forEach((newRuleForIndex, index) => {
    const oldRuleForIndex = stances[index].stanceRule;
    if (!rulesEquivalent(oldRuleForIndex, newRuleForIndex)) {
      updates.push({ index, stance: { ...stances[index], stanceRule: newRuleForIndex } });
    }
  });

  // If the edited stance's new rule is non-positional (or undefined), no
  // bucket computed a desired rule for it. Push an explicit update so the
  // stance's rule actually changes.
  if (!newBucketKey) {
    if (!rulesEquivalent(currentStance.stanceRule, newRule)) {
      updates.push({ index: currentIndex, stance: { ...currentStance, stanceRule: newRule } });
    }
  }

  return updates;
};

