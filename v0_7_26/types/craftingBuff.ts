import type { CraftingTechniqueType } from './craftingTechnique';
import type { Realm } from './realm';
import type { CraftingStatistic, Scaling } from './stat';
import type { Translatable } from './translatable';

export type CraftingTechniqueCondition =
  | BuffTechniqueCondition
  | StateTechniqueCondition
  | ConditionTechniqueCondition
  | ChanceTechniqueCondition;

interface BuffTechniqueCondition {
  kind: 'buff';
  buff: CraftingBuff | 'self';
  count: number;
  mode: 'more' | 'less' | 'equal';
  /** Harmony/mastery key that can upgrade this stack threshold. */
  upgradeKey?: string;
  /** Adjusts the displayed count when the stack threshold includes a starting stack. */
  tooltipCountOffset?: number;
}
interface StateTechniqueCondition {
  kind: 'perfection' | 'stability' | 'completion' | 'pool' | 'toxicity';
  percentage: number;
  mode: 'more' | 'less';
}

interface ConditionTechniqueCondition {
  kind: 'condition';
  condition: string;
  /** Numeric threshold exposed to the expression as `count`. */
  count?: number;
  /** Harmony/mastery key that can upgrade `count` alongside related effects. */
  upgradeKey?: string;
}

interface ChanceTechniqueCondition {
  kind: 'chance';
  percentage: number;
}

/**
 * Crafting events a buff can react to through `triggeredEffects`, the crafting
 * counterpart of combat's `triggeredBuffEffects`. Unlike the once-per-action
 * `effects` / `onFusion` blocks, these fire the moment the change happens, so a
 * buff can react to an action's Qi cost while the action is still resolving.
 *
 * Every trigger exposes an `amount` variable holding the size of the change (a
 * positive number in every case), readable from any eqn inside the block.
 * `completionGained` and `perfectionGained` add `percentGained`: what that one
 * change was worth as a share of the recipe, with the 1.3x-per-threshold cost
 * inflation priced in. Read that, never `amount / maxcompletion`.
 *
 * Buff-stack changes are NOT listed here. They are keyed by buff name with
 * separate `stackGained.{buffName}` and `stackLost.{buffName}` triggers (built
 * via `stackGainedTrigger` / `stackLostTrigger`), so techniques and buffs can
 * listen for one specific buff in one specific direction without filtering a
 * generic catch-all. Both pass `amount` as a positive magnitude.
 */
export const craftingTriggers = [
  // Exposes isRefinement and succeeded for the completed action.
  'actionResolved',
  'poolSpent',
  'poolRestored',
  'stabilitySpent',
  'stabilityRestored',
  'completionGained',
  'perfectionGained',
] as const;

export type CraftingTrigger = (typeof craftingTriggers)[number];

/**
 * Builds the trigger string for a buff gaining stacks. Mirrors combat's
 * `createBuff.{buffName}` pattern: keyed on the buff name so a listener can
 * target one specific buff in one specific direction. `amount` is the number
 * of stacks actually added (a positive magnitude).
 */
export const stackGainedTrigger = (buffName: string): string => `stackGained.${buffName}`;

/**
 * Builds the trigger string for a buff losing stacks. Mirrors combat's
 * `consume.{buffName}` pattern: keyed on the buff name so a listener can
 * target one specific buff in one specific direction. `amount` is the number
 * of stacks actually removed (a positive magnitude, clamped to what was held).
 */
export const stackLostTrigger = (buffName: string): string => `stackLost.${buffName}`;

/**
 * Player-facing phrase for each trigger. Used both as the crafting-log header
 * for a triggered block and as the lead-in of an auto-generated tooltip line
 * ("When you spend Qi, gain a stack."), so it reads as a sentence opener.
 * Per-buff triggers are not listed here; they use the `stackGained.{name}`
 * and `stackLost.{name}` runtime-generated strings, so no static table can
 * cover them.
 */
export const craftingTriggerToName: Record<CraftingTrigger, string> = {
  actionResolved: 'After an action resolves',
  poolSpent: 'When you spend Qi',
  poolRestored: 'When you restore Qi',
  stabilitySpent: 'When you lose stability',
  stabilityRestored: 'When you restore stability',
  completionGained: 'When you gain completion',
  perfectionGained: 'When you gain perfection',
};

export type CraftingBuffDisplayLocation =
  | 'none'
  | 'avatar'
  | 'companion'
  | 'stabilityLeft'
  | 'stabilityRight'
  | 'perfectionLeft'
  | 'perfectionRight'
  | 'completionLeft'
  | 'completionRight';

export type CraftingInterceptableEffectKind =
  'completion' | 'perfection' | 'stability' | 'maxStability' | 'pool' | 'cleanseToxicity';

export interface CraftingEffectInterceptor {
  /**
   * Default: direct technique effects. Resource scope also includes costs, buffs and turn/harmony changes.
   * Technique modifiers run before resource modifiers. Within each scope, buffs run in array order,
   * using the first matching interceptor per buff and flooring the amount after each multiplication.
   * Resource restoration is intercepted before crits, boosts and capacity clamps. Costs are already
   * priced, including cost reductions. Zero amounts do not fire interceptors or spend their charges.
   * Reactions receive originalAmount (this stage's input) and amount (this stage's rounded output),
   * both attempted amounts rather than the eventual capped resource change. The action variables
   * stay fixed across stages, while each buff's own state is live. Use resource-change triggers
   * such as poolRestored when an effect should depend on the amount that actually moved.
   */
  scope?: 'technique' | 'resource';
  /** Restrict interception to these crafting action types. */
  techniqueTypes?: CraftingTechniqueType[];
  trigger?: CraftingTechniqueCondition;
  modifier: {
    kind: 'multiply';
    value: number | Scaling;
  };
  appliesTo: CraftingInterceptableEffectKind[];
  effects?: CraftingBuffEffect[];
}

export interface CraftingBuff {
  /** Growth of successive additional Overcrit contributions, in percent. */
  overcritChainGrowth?: number;
  critCycle?: { interval: number; critchance: number; overcrit: number };
  /** Per-instance variables available to this buff and its tooltips. */
  additionalVariables?: Record<string, number>;
  name: string;
  displayName?: Translatable;
  /** Category used by effects that modify a family of buffs at once. */
  buffType?: string;
  icon: string;
  /**
   * Equal sectors of the icon, clockwise from twelve o'clock. Each sector blends
   * its CSS colour into the artwork while internalState[stateKey] equals litAt.
   * An unset counter reads as zero. A single entry tints the whole icon.
   * @example [{ stateKey: 'charge', litAt: 3, color: '#ff9030' }]
   */
  iconSegments?: { stateKey: string; litAt: number; color: string }[];
  canStack: boolean;
  effectHint?: Translatable;
  /** Summary of the first major forging threshold, shown in the forging preview. */
  forgingTooltip?: Translatable;
  stats: Partial<{ [key in CraftingStatistic]: Scaling }> | undefined;
  maxStacks?: number;

  statsTooltip?: Translatable;
  tooltip?: Translatable;

  effects: CraftingBuffEffect[];

  onCraftingStartEffects?: CraftingBuffEffect[];

  onFusion?: CraftingBuffEffect[];
  onRefine?: CraftingBuffEffect[];
  onStabilize?: CraftingBuffEffect[];
  onSupport?: CraftingBuffEffect[];

  /**
   * Effect blocks run the moment a matching crafting event fires, rather than
   * once per action alongside `effects`. The firing event puts an `amount`
   * variable in scope for the block's eqns, and the two bar triggers add
   * `percentGained`, that one effect's share of the recipe with threshold
   * inflation already priced in. A block cannot react to an event its own
   * effects caused, so a `poolSpent` listener that spends Qi does not recurse.
   *
   * `trigger` is a string, not a closed enum, because the
   * `stackGained.{buffName}` and `stackLost.{buffName}` families are
   * generated at runtime from the buff name. The static `CraftingTrigger`
   * entries are still valid keys.
   */
  triggeredEffects?: { trigger: CraftingTrigger | string; effects: CraftingBuffEffect[] }[];

  /**
   * Modifies matching numeric effects produced by the crafting technique being
   * executed. Action costs, buff effects, and independently triggered technique
   * effects are not intercepted unless scope is resource.
   */
  craftingEffectInterceptors?: CraftingEffectInterceptor[];

  /**
   * Live numeric state carried by this buff instance for the length of a craft.
   * Written by `setState` effects, readable by name from any eqn on this buff,
   * and rendered through `stateTooltip`. Seeded from `initialState` when the
   * buff is created.
   *
   * Keys share the eqn namespace with the crafting stats and every active buff
   * name, so avoid naming a key after one of those (`pool`, `stacks`, a buff
   * name) or the eqn will read the wrong number.
   */
  internalState?: Record<string, number>;
  /**
   * Expressions evaluated against the crafting variables when this buff is
   * first created, seeding `internalState`. e.g. `{ charge: '0' }`.
   */
  initialState?: Record<string, string>;
  /**
   * Extra tooltip line describing this buff's internal state. `{key}`
   * placeholders resolve to the live state values (or, outside a craft, to the
   * evaluated `initialState` expressions). A plain string rather than a
   * Translatable, matching the combat `Buff` field: the assembled tooltip is
   * translated as a whole once its placeholders are filled.
   */
  stateTooltip?: string;

  /**
   * Rewrites how the upcoming-condition queue is rolled while this buff is
   * held. Each slot the queue rolls comes up non-Balanced with this chance
   * (0-1) instead of following the usual slow drift, and harmony only leans
   * which side lands rather than deciding whether a side lands at all. The
   * highest value across the held buffs wins.
   */
  discordantConditions?: number;

  /**
   * Seals the craft's maximum stability while this buff is held. The ceiling
   * falls by one every action regardless of the technique's
   * `noMaxStabilityLoss`, and nothing can raise it back up: `maxStability`
   * effects that would restore it are dropped. A sealed craft therefore runs on
   * a fixed action budget that no amount of reinforcement can extend.
   */
  sealedMaxStability?: boolean;

  stacks: number;
  stacksAreMonths?: boolean;

  displayLocation: CraftingBuffDisplayLocation;
  /** Full-body character image used when displayLocation === 'companion' */
  companionImage?: string;

  baseScaling?: number;
  stacksScaling?: number;
  animations?: (
    'bump' | 'buff' | 'completion' | 'perfection' | 'stabilityup' | 'stabilitydown' | 'pool'
  )[];

  cantUpgrade?: boolean;
  bonusHiddenPotential?: Scaling;
  /**
   * Lifts the perfection/completion cap by this many threshold steps. Each
   * step added past the recipe's natural cap stretches the bar to one more
   * 1.3x-scaled threshold on top of whatever `canOvercraft`/`sublimeItem`
   * already allow, so a +1 buff turns a 5-step cap into a 6-step cap. The cap
   * is computed once per craft and threaded through `getMaxCompletion` /
   * `getMaxPerfection`; mirror `bonusHiddenPotential` and read the value via
   * `getMaxStepsBoost(entity.buffs)`.
   */
  bonusMaximumQuality?: Scaling;
  /**
   * Awards this many hidden potential stars on the finished item if the craft
   * reaches the maximum possible perfection tier (i.e. the highest quality
   * the recipe and any `bonusMaximumQuality` buffs together define). Grants
   * nothing on partial-perfect finishes; pair with `bonusMaximumQuality` if
   * you want the buff to do anything on lower tiers. Mirrors the read path
   * for `bonusHiddenPotential` in `CraftingScreen.completeCraft`.
   */
  bonusQuality?: Scaling;
  realm?: Realm;

  /**
   * Hides this buff from the main crafting buff row, surfacing it only in the
   * expanded effects popout. Mark passive, self-refreshing mastery markers that
   * the player doesn't need to track live during a craft. See isDeweightedBuff.
   */
  deweight?: boolean;
}

export type CraftingBuffEffect =
  | CompletionEffect
  | PerfectionEffect
  | StabilityEffect
  | PoolEffect
  | NegateEffect
  | CreateBuffEffect
  | AddStackEffect
  | ChangeToxicityEffect
  | MaxStabilityEffect
  | ModifyBuffGroupEffect
  | SetStateEffect;

interface BaseEffect {
  condition?: CraftingTechniqueCondition;
}

interface CompletionEffect extends BaseEffect {
  kind: 'completion';
  amount: Scaling;
  /** Defaults to true. Disable crits for completion derived from another critted gain. */
  canCrit?: boolean;
}

interface PerfectionEffect extends BaseEffect {
  kind: 'perfection';
  amount: Scaling;
}

interface StabilityEffect extends BaseEffect {
  kind: 'stability';
  amount: Scaling;
}

interface MaxStabilityEffect extends BaseEffect {
  kind: 'maxStability';
  amount: Scaling;
}

interface PoolEffect extends BaseEffect {
  kind: 'pool';
  amount: Scaling;
}

interface NegateEffect extends BaseEffect {
  kind: 'negate';
}

interface CreateBuffEffect extends BaseEffect {
  kind: 'createBuff';
  buff: CraftingBuff;
  stacks: Scaling;
}

interface AddStackEffect extends BaseEffect {
  kind: 'addStack';
  stacks: Scaling;
}

interface ChangeToxicityEffect extends BaseEffect {
  kind: 'changeToxicity';
  amount: Scaling;
}

interface ModifyBuffGroupEffect extends BaseEffect {
  kind: 'modifyBuffGroup';
  group: string;
  amount: Scaling;
  /** Defaults to 'all'. 'random' picks a single matching buff uniformly. */
  mode?: 'all' | 'highest' | 'lowest' | 'random';
}

/**
 * Writes one key of the holding buff's `internalState`. The new value is put
 * straight into the eqn scope, so a later effect in the same block reads the
 * updated number. Deliberately absent from the auto-generated tooltip: state
 * keys are bookkeeping, not something to narrate. Describe what the state does
 * with `tooltip` and show the number with `stateTooltip`.
 */
interface SetStateEffect extends BaseEffect {
  kind: 'setState';
  key: string;
  /** Optionally additional keys, for setting multiple state keys in one action. These are IN ADDITION TO the primary key. */
  keys?: string[];
  value: Scaling;
  /** 'set' (the default) overwrites the key; 'add' accumulates onto it. */
  mode?: 'set' | 'add';
}
