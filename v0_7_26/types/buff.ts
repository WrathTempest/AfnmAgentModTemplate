import type { TechniqueVfx, VfxModifier, VfxBuffState } from './vfx';
import type { Translatable } from './translatable';
import type { RealTechniqueElement, TechniqueElement } from './element';
import type { CombatStatistic, Scaling } from './stat';
import type { DamageType } from './DamageType';
import type { CombatEntity } from './entity';
import { AvatarEffectId } from './avatarEffects';
import type { EffectTargeting } from './technique';

export interface TooltipFragment {
  condition: string;
  tooltip: string;
}

export interface TooltipFragments {
  fragments: TooltipFragment[];
  /** Markup/text placed between fragments. Defaults to a line break. */
  separator?: string;
}

export interface ChildTooltip {
  condition: string;
  title: string;
  body: string;
  image?: string;
}

export interface ChildBuff {
  condition: string;
  buff: Buff;
}

/** A buff reference resolved from the trigger currently being handled. */
export interface TriggerSourceBuffReference {
  kind: 'triggerSource';
}

export type TechniqueCondition =
  | ChanceTechniqueCondition
  | BuffTechniqueCondition
  | HpTechniqueCondition
  | ConditionTechniqueCondition
  | InventoryItemTechniqueCondition;

interface BaseTechniqueCondition {
  /**
   * When true, triggered effects (triggeredBuffEffects) on this buff will still
   * run even when this condition fails. The condition still blocks normal
   * beforeTechniqueEffects, afterTechniqueEffects, and onRoundEffects.
   */
  allowTriggers?: boolean;
  /**
   * Mastery upgrade key. When the technique mastery with this key is active, the
   * condition's `count` is increased by the upgrade amount (see
   * recursivelyUpgradeObject). Used to let a single mastery scale a threshold.
   */
  upgradeKey?: string;
}

export type DamageModifier =
  MultiplyDamageModifier | ReduceDamageModifier | IncreaseDamageModifier | ExpressionDamageModifier;

interface MultiplyDamageModifier {
  kind: 'multiply';
  value: number;
  cantUpgrade?: boolean;
}

interface ReduceDamageModifier {
  kind: 'reduce';
  percent: number;
  // Evaluated then MULTIPLIED with percent to produce the final reduction percent
  percentScaling?: Scaling;
  cantUpgrade?: boolean;
}

interface IncreaseDamageModifier {
  kind: 'increase';
  percent: Scaling;
}

interface ExpressionDamageModifier {
  kind: 'expression';
  expression: string;
  cantUpgrade?: boolean;
}

/**
 * Which phase of the damage pipeline a damage interceptor runs in.
 *  - 'beforeGuardian': very first, before guardian/puppet interception and every
 *    other mitigation (used by full-negation effects like the Grace Period).
 *  - 'preBarrier': after guardians, before barrier. The default for untagged interceptors.
 *  - 'postBarrier': after barrier, before damage reduction.
 *  - 'postReduction': after damage reduction and damage hooks, before temporary health.
 *  - 'preHealth': after all absorption and mitigation, immediately before health loss.
 */
export type InterceptorPhase =
  'beforeGuardian' | 'preBarrier' | 'postBarrier' | 'postReduction' | 'preHealth';

interface ChanceTechniqueCondition extends BaseTechniqueCondition {
  kind: 'chance';
  percentage: number;
}

interface BuffTechniqueCondition extends BaseTechniqueCondition {
  kind: 'buff';
  buff: Buff | 'self';
  count: number;
  mode: 'more' | 'less' | 'equal';
  hideBuff?: boolean;
}

interface HpTechniqueCondition extends BaseTechniqueCondition {
  kind: 'hp';
  percentage: number;
  mode: 'more' | 'less' | 'equal';
}

interface ConditionTechniqueCondition extends BaseTechniqueCondition {
  kind: 'condition';
  condition: string;
  tooltip?: string;
  /**
   * A threshold the expression reads back as `count`, e.g.
   * `{ condition: 'Formation_Part > count', count: 1 }`. Held as a field rather
   * than written into the string so an `upgradeKey` can scale it, exactly as it
   * scales a buff condition's count.
   */
  count?: number;
}

interface AllyHpTechniqueCondition extends HpTechniqueCondition {
  /** Evaluate against each ally and pass when at least one ally matches. */
  target: 'ally';
}

interface AllyExpressionTechniqueCondition extends ConditionTechniqueCondition {
  /** Evaluate against each ally and pass when at least one ally matches. */
  target: 'ally';
}

export type TechniqueEffectCondition =
  TechniqueCondition | AllyHpTechniqueCondition | AllyExpressionTechniqueCondition;

interface InventoryItemTechniqueCondition extends BaseTechniqueCondition {
  kind: 'inventoryItem';
  itemName: string;
  count: number;
  mode: 'more' | 'less' | 'equal';
}

/**
 * Configures how a buff lives outside combat. Buffs without a `persistence`
 * field are combat or event scoped only.
 */
export interface BuffPersistence {
  /**
   * When combat ends, the surviving stack count of this buff on the player is
   * written back into `player.monthBuffs`. Existing entries are replaced, not
   * additively merged. Stacks of zero or below remove the buff.
   */
  persistAfterCombat?: boolean;
  /** Stacks of this buff lost at the end of every month. */
  decayPerMonth?: number;
}

export interface Buff {
  /** Character definition or figment species supplying this combat aid. */
  companionId?: string;
  /** Applied to the existing action only when this buff is actually consumed. */
  vfxModifier?: VfxModifier;
  /** Additional damage growth for each overcrit after the first, in percent. */
  overcritChainGrowth?: number;
  finisherCritBonus?: { critchance: number; overcrit: number };
  /** Optional presentation override. Omit to inherit the VFX mapping hierarchy. */
  vfx?: TechniqueVfx[];
  vfxState?: VfxBuffState;
  /** Played only when this buff actually prevents defeat. */
  vfxRescue?: TechniqueVfx[];
  name: string;
  displayName?: Translatable;
  icon: string;
  colour?: string;
  /** UI grouping/outline override for effects whose source does not identify their polarity. */
  displayCategory?: 'static' | 'dynamic' | 'affliction';
  canStack: boolean;
  effectHint?: Translatable;
  /** Summary of the first major forging threshold, shown in the forging preview. */
  forgingTooltip?: Translatable;
  tooltip?: Translatable;
  additionalTooltip?: Translatable;
  flag?: string;

  condition?: TechniqueCondition;
  removeOnConditionFailed?: boolean;

  statsTooltip?: Translatable;
  stats: Partial<{ [key in CombatStatistic]: Scaling }> | undefined;

  charisma?: number;
  charismaScalesWithRoomEffectiveness?: boolean;
  masteryPoints?: number;
  speed?: number;
  speedScalesWithRoomEffectiveness?: boolean;

  // Reference to the entity that applied this buff (for debuffs applied by opponent)
  // When present, buff calculations use stats/variables from this entity instead of the buff holder
  // IMPORTANT: When cloning combat state, this reference must be updated to point to the cloned entity
  applicationEntity?: CombatEntity;

  // Allow multiple independent instances of this buff (don't combine by name)
  allowMultipleInstances?: boolean;
  // Opt out of the opponent-listener loop guard: react to every fired trigger,
  // even one that fires while this buff's previous reaction is still on the
  // stack (e.g. a heal that cascades into a fresh prophecy fulfilling). Only set
  // this on buffs whose reaction does NOT re-fire the trigger they listen to,
  // otherwise it can recurse without bound.
  reactToEveryTrigger?: boolean;
  // Cap on the number of concurrent independent instances (requires allowMultipleInstances).
  // When a new instance would exceed the cap, the existing instance with the least health
  // (guardianHp, falling back to stacks) is removed to make room.
  maxInstances?: number;
  // Template expressions to evaluate once when buff is created (stored in storedValues)
  // Keys become variables available in conditions/effects, values are expressions to evaluate
  // Example: { hpWhenApplied: '(hp / maxhp) * 100' } - captures HP% at application time
  storedVariables?: Record<string, string>;
  // Evaluated results from storedVariables (computed once at buff creation)
  storedValues?: Record<string, number>;

  // Unique instance ID for React keys (generated in combat, persists through buff lifetime)
  uniqueId?: string;
  /** Runtime recursion ancestry captured when a separate effect instance is created. */
  _effectParents?: string[];

  // Internal state that can be updated during buff lifetime
  // Keys are state names, values are current numeric values
  // Example: { damageAccumulated: 0, triggersRemaining: 3 }
  internalState?: Record<string, number>;
  // Initial state values - expressions evaluated when buff is created
  // Example: { damageThreshold: 'maxhp * 0.3', triggersAllowed: '3' }
  initialState?: Record<string, string>;
  // Tooltip rendering for internal state
  // Template string that can reference state keys using {key} syntax
  // Example: '{damageAccumulated} / {damageThreshold} damage accumulated'
  stateTooltip?: string;

  /** Conditional text appended after the normal/state tooltip. */
  tooltipFragments?: TooltipFragments;
  /** Conditional auxiliary tooltips rendered beside this tooltip. */
  childTooltips?: ChildTooltip[];
  /** Buff tooltips rendered as auxiliaries when their condition is true. */
  childBuffs?: ChildBuff[];

  type?: 'origin' | TechniqueElement | RealTechniqueElement[];
  noneType?: string;

  /**
   * Marks this buff as a passive mastery marker that should never appear on
   * the combat buff row. Mastery-sourced buffs are constantly refreshed and
   * rarely carry state the player needs to read mid-combat, so they crowd
   * out more interesting buffs. They remain visible in the full expanded
   * effects panel. Set on the buff definition itself rather than inferred
   * from another field, so the deweighted set is explicit and reviewable.
   */
  deweight?: boolean;

  /** Marks this buff as droplet-flavoured. Its outgoing damage / heal / barrier
   * / temp HP effects gain the entity's <n>dropletBoost</n>, exactly as if the
   * effects came from a technique with a droplet cost. */
  isDroplet?: boolean;
  /** Marks this buff as an opener for boost purposes. Effects gain <n>openerBoost</n>. */
  isOpener?: boolean;
  /** Marks this buff as a finisher for boost purposes. Effects gain <n>finisherBoost</n>. */
  isFinisher?: boolean;

  /**
   * Strips every point of the holder's barrier once combat has finished setting
   * up, after the Meridian barrier fill and every `onCombatStartEffects` have
   * run. For buffs that turn the holder's own barrier against them (Martyred
   * Zeal), which must never open a fight holding any.
   */
  removeBarrierOnCombatStart?: boolean;

  /**
   * When true, this buff is carried over to the next enemy when its current
   * holder dies mid-fight (horde battles). The cloned buff keeps the same
   * `stacks`, `internalState`, `storedValues`, `guardianHp`, and other
   * accumulated state it had at the moment of death so partially applied or
   * accumulating effects the player has stacked do not silently reset between
   * targets. Defaults to false: unmarked buffs are destroyed with their
   * holder. Only honours for buffs held by the dying enemy; player / party
   * buffs on the surviving side keep the existing default behaviour of
   * persisting on their holder.
   */
  transferOnTargetDeath?: boolean;

  enhancement?: number;

  beforeTechniqueEffects?: BuffEffect[];
  afterTechniqueEffects?: BuffEffect[];
  onStackGainEffects?: BuffEffect[];
  onRoundEffects?: BuffEffect[];
  onRoundStartEffects?: BuffEffect[];
  onCombatStartEffects?: BuffEffect[];
  interceptBuffEffects?: {
    /**
     * Buffs this interceptor reacts to. Either a specific buff (matched by
     * name) or leave it unset to match by `buffType` or `statFilter`.
     */
    buff?: Buff | string;
    /** Matches the incoming buff's `buffType`. OR-ed with name and stat filters. */
    buffType?: string;
    /**
     * When set, this interceptor reacts to ANY incoming buff whose `stats`
     * map evaluates to a non-zero contribution against any of these stats.
     * Lets modders build category-wide rules (e.g. "intercept every buff that
     * grants Power") without listing every applicable buff by name, so the
     * interceptor can also catch buff names introduced by later mods.
     *
     * Can be combined with `buff` to broaden the criterion: an entry with
     * multiple criteria matches when ANY criterion is satisfied. At least one
     * of `buff`, `buffType` or `statFilter` must be set.
     *
     * Each listed stat is matched independently, so `['power', 'defense']`
     * matches any buff contributing non-zero to Power OR Defense.
     */
    statFilter?: CombatStatistic[];
    effects: BuffEffect[];
    /**
     * How many of the incoming stacks this interceptor blocks before the buff is
     * applied. Evaluated once per application (NOT per stack) with `incoming` (the
     * remaining incoming stack count) available. The blocked stacks are removed
     * from the application, so `{ value: 1, stat: undefined, eqn: 'incoming' }`
     * blocks all of them. Omit to block nothing (a pure listener that reacts
     * without consuming any stacks).
     *
     * Either way the `effects` run exactly ONCE, with `intercepted` set to the
     * number of stacks this interceptor handled (the blocked count, or the full
     * incoming count for a pure listener), so an effect can scale itself per stack
     * via `eqn: 'intercepted'` instead of the engine looping the effect per stack.
     */
    blockAmount?: Scaling;
    /** Absorb generated stacks after amplifiers, before storage caps are applied. */
    afterAmplifiers?: boolean;
  }[];
  /**
   * Trigger listeners may use the following combat triggers:
   *
   * - `damageDealt` exposes `damage`, `didCrit` and `isArtefact`, including barrier and temporary-health damage.
   * - `damageHpOrBarrier-<school>` fires once per school per hit with combined health and barrier damage.
   * - `afterTechnique`
   * - `takeBarrierDamage` fires when damage removes barrier, exposing `damage` and `barrierLost`.
   * - `takeSelfDamage` fires after self-damage reactions, exposing `damage`,
   *   `damageTaken`, `damagePercent` and the originating buff. Buff-sourced triggers
   *   expose `triggeringBuffType_<type>` as 1 for that buff's type.
   * - `barrierBroken`, `immediateBarrierBreak`, `barrierGained`, `blockDamage`, `critBarrier`, `critDamage`, `critHeal`, `damageBlocked`, `damageHp`, `fullBarrier`, `fullHeal`, `fullTempHealth`, `guardianDestroyed`, `healthHealed`, `overHeal`, `overTempHealth`, `puppetDestroyed`, `takeDamage`, `takeEnemyDamage`, `tempHealthAbsorbed`, `tempHealthBlocked`, `tempHealthDepleted`, `temporaryHealthGained`, and `critTempHealth`
   * - `takeDamage-<damage type>` where `<damage type>` is `true`, `corrupt`,
   *   `disruption`, or `normal`
   * - `damageHp-<damage source>` where `<damage source>` is `normal` or a technique
   *   school (`weapon`, `blood`, `fist`, `celestial`, `cloud`, `blossom`, or `none`)
   * - `technique.schools`, fired once per technique with its participating schools
   * - `technique.start` and `technique.complete` bracket a successful technique.
   * - `damageDealt`, `takeBarrierDamage`, and `takeSelfDamage`
   * - `broken.<buff type>` when a buff of that type breaks
   * - `use.<effect kind>` for a `BuffEffect` or `TechniqueEffect` kind. The
   *   effect kinds are `damage`, `damageSelf`, `heal`, `barrier`, `temporaryHealth`,
   *   `buffSelf`, `consumeSelf`, `buffTarget`, `consumeTarget`, `negate`, `add`,
   *   `multiply`, `merge`, `trigger`, `cleanseToxicity`, `modifyBuffGroup`,
   *   `setState`, `convertSelf`, `repair`, `consumeInventoryItem`, `defer`,
   *   `mergeSelf`, and `permanentStatChange`, plus
   *   `use.<technique school>`, `use.origin`, and `use.artefact`
   * - `technique.use.<TechniqueEffect kind>` and `buff.use.<BuffEffect kind>`
   * - `meteorMassBoost`
   * - `consume.<buff name>`, `spend.<buff name>`, `beforeApplyBuff.<buff name>`, `createBuff.<buff name>`,
   *   `guardianBroken.<buff name>`, and `convert.<source buff name>.<target buff name>`
   * - Any custom trigger key declared by a `trigger` effect's `triggerKey`
   *
   * `blockTriggerEffects` accepts the same trigger names.
   */
  triggeredBuffEffects?: {
    trigger: string;
    effects: BuffEffect[];
    /** Set to false when this listener should react only to the opponent's trigger. */
    listenToSelf?: boolean;
    /** If true, this trigger will also fire when the opponent triggers the same event */
    listenToOpponent?: boolean;
    /**
     * If true, the listener bypasses the source-side parent cycle guard, so it
     * still fires when the listener's own buff is in the parent chain (e.g. a
     * buff reacting to true damage it dealt to itself). Only enable this on
     * listeners that do NOT re-fire the same trigger from their effects,
     * otherwise infinite recursion is possible.
     */
    triggerOnSelfTick?: boolean;
  }[];
  /** Block specific triggers from executing. Used to prevent effects like celestial rotation. */
  blockTriggerEffects?: {
    trigger: string;
    condition?: TechniqueCondition;
    effects: BuffEffect[];
  }[];
  damageInterceptorEffects?: {
    trigger?: TechniqueCondition;
    damageModifier: DamageModifier;
    effects?: BuffEffect[];
    /** Which phase of the damage pipeline this interceptor runs in. Defaults to 'preBarrier'. */
    phase?: InterceptorPhase;
    // Only run this interceptor for these damage types. 'normal' matches untyped
    // (physical) damage. Omit to run on all non-true damage.
    damageTypes?: (DamageType | 'normal')[];
    /** Only intercept damage belonging to at least one of these schools. */
    techniqueElements?: TechniqueElement[];
  }[];
  /** Amplifies outgoing damage/barrier/heal effects. Runs before the effect is applied. */
  techniqueAmplifierEffects?: {
    trigger?: TechniqueCondition;
    /** Only amplify effects whose source belongs to one of these schools. */
    techniqueElements?: TechniqueElement[];
    /** Also amplify fixed, stored and health-based outgoing damage. */
    includeUnscaledDamage?: boolean;
    /** Apply one combined bonus for all live instances of this buff. */
    additiveAcrossInstances?: boolean;
    /** Multiplier evaluated against the holder, including stacks, internal state and amount. */
    amplifier: Scaling;
    effects?: BuffEffect[]; // e.g., consume stacks
    appliesTo: ('damage' | 'barrier' | 'heal' | 'tempHealth')[];
  }[];
  /** Amplifies buff creation. Modifies stack count when matching buffs are created on self. */
  buffAmplifierEffects?: {
    trigger?: TechniqueCondition;
    /** Matches buffs by name, buffType, or flag */
    target: string;
    modifier: {
      kind: 'add' | 'multiply';
      value: number | Scaling; // e.g., 1 for +1 stack, or 2.0 for double stacks
      cantUpgrade?: boolean;
    };
    effects?: BuffEffect[]; // e.g., consume stacks of the amplifier buff
  }[];
  /**
   * Execution order for this buff's effects relative to other buffs. A HIGHER
   * priority runs FIRST; a lower (or negative) priority runs last. Defaults to
   * 0 when unset.
   */
  priority?: number;

  combatImage?: BuffCombatImage;
  /** Use alternate artwork while the owner has the named active buff. */
  combatImageByBuff?: { buff: string; image: BuffCombatImage };
  /** Select a combat image from ascending state thresholds. A tier without an image hides it. */
  combatImageByState?: {
    key: string;
    tiers: { minimum: number; image?: BuffCombatImage }[];
  };

  maxStacks?: number;
  upgradeKey?: string;

  /**
   * Optional override for the value rendered inside the buff icon's stack badge.
   * Defaults to `stacks`. Lets buffs that don't really stack (canStack: false)
   * surface a more meaningful live value such as `internalState.chain`, while
   * the underlying `stacks` count stays at 1 so the rest of the buff pipeline
   * (deduplication, max-instances, etc.) keeps working unchanged.
   *
   * Evaluated against a minimal scope that exposes the buff's `internalState`
   * and `stacks` (issue #8257).
   */
  iconBadgeValue?: Scaling;

  stacks: number;
  stacksAreDays?: boolean;
  stacksAreMonths?: boolean;

  /**
   * Marks the buff as carrying state on the player between events. When set,
   * the buff opts out of the default daily monthBuffs decay (which treats
   * stacks as days remaining) and follows the rules in this object instead.
   */
  persistence?: BuffPersistence;

  buffType?: string;
  /** Per-instance variables available to this buff and its tooltips. */
  additionalVariables?: Record<string, number>;
  buffTypeTooltip?: string;
  endurePercent?: number;
  setupPercent?: number;

  cantUpgrade?: boolean;

  /** When set, this buff acts as a guardian that intercepts a percentage of incoming damage.
   *  Guardian HP is initialized from guardianIntercept.maxHp and stored on guardianHp / guardianMaxHp.
   *  When guardianHp reaches 0, the buff is permanently removed. */
  guardianIntercept?: {
    percent: Scaling; // percentage of incoming damage redirected to guardian HP, evaluated at runtime
    maxHp: Scaling; // scaling evaluated at buff creation, e.g. { value: 0.15, stat: 'maxhp' }
    /** How re-application of the guardian buff combines with existing guardian HP.
     *  'refresh' (default): maxHp = max(old, new); hp = maxHp (fully heal).
     *  'extend': hp = oldHp + newMaxHp; maxHp = max(oldMaxHp, hp). Adds onto current and extends the cap. */
    refreshMode?: 'refresh' | 'extend';
    /** Which portion of incoming damage this guardian intercepts, and when.
     *  'all' (default): intercepts the configured percent of total incoming damage at the pre-barrier location (same as the legacy behavior).
     *  'healthOnly': skips the pre-barrier interception entirely. The guardian instead absorbs a percent of the damage that would actually reach HP, after all other reductions (barrier, interceptors, damage reduction, temporary health) have been applied. */
    target?: 'all' | 'healthOnly';
    canUpgrade?: boolean;
    /** Effects fired on the guardian's owner when this guardian is destroyed.
     *  Equivalent to a `triggeredBuffEffects` entry with `trigger: 'guardianBroken.${name}'`
     *  but declared on the guardian itself for convenience. The owner is the
     *  'source' and the attacker is the 'target' of the executed effects. */
    onDestroyed?: BuffEffect[];
  };

  /** Runtime guardian HP — set automatically from guardianIntercept.maxHp at buff creation */
  guardianHp?: number;
  /** Runtime guardian max HP — set automatically from guardianIntercept.maxHp at buff creation */
  guardianMaxHp?: number;

  /** Cached hash of the static portion of this buff (name, flag, buffType,
   *  stats keys and values, condition). Populated lazily by cloneCombatEntity
   *  and createBuff so subsequent clones carry it forward via object spread,
   *  saving the per-call string-hashing work in calculateCombatEntityHash. */
  _staticHash?: number;
}

type BuffCombatImage =
  | ScatterCombatImage
  | ArcCombatImage
  | HaloCombatImage
  | FloatingCombatImage
  | OverlayCombatImage
  | CompanionCombatImage
  | GuardianCombatImage
  | ShieldCombatImage
  | GroundCombatImage
  | FormationCombatImage
  | ForegroundCombatImage
  | BackgroundCombatImage
  | TransformationCombatImage
  | AvatarEffectCombatImage
  | BaseStandCombatImage
  | HealthOrbCombatImage;

interface BaseCombatImage {
  image: string;
  imageOverrides?: { stacks: number; image: string }[];
  position:
    | 'scatter'
    | 'arc'
    | 'halo'
    | 'floating'
    | 'overlay'
    | 'companion'
    | 'guardian'
    | 'shield'
    | 'ground'
    | 'formation'
    | 'foreground'
    | 'background';
  animations?: ('buff' | 'bump' | 'attack' | 'debuff')[];
  animateOnEntity?: boolean;
}

/**
 * Avatar effect combat image — applies a visual shader effect to the character
 * avatar sprite while this buff is active. Only the last active avatarEffect
 * buff applies (same priority rule as transformation).
 */
export interface AvatarEffectCombatImage {
  position: 'avatarEffect';
  /** The shader effect to apply. Use AvatarEffectId for built-ins, or a
   *  custom string key registered in AVATAR_EFFECT_REGISTRY for mod effects. */
  effect: AvatarEffectId | string;
  animations?: ('buff' | 'bump' | 'attack' | 'debuff')[];
  animateOnEntity?: boolean;
}

/**
 * Base stand combat image. Replaces the dark blurred shadow disc the avatar
 * stands on with a custom image (e.g. a field of flowers). Only the last active
 * baseStand buff applies (same priority rule as transformation/avatarEffect).
 */
export interface BaseStandCombatImage {
  position: 'baseStand';
  /** The image rendered as the stand the avatar stands on. */
  image: string;
  /** Opacity of the stand image. Defaults to 1. */
  opacity?: number;
  animations?: ('buff' | 'bump' | 'attack' | 'debuff')[];
  animateOnEntity?: boolean;
}

/**
 * A single fill segment of a health orb. Segments stack from the bottom of the
 * orb upward in array order, each clamped so the cumulative fill never exceeds
 * the orb max. Lets one orb show a breakdown of where its fill comes from.
 */
export interface HealthOrbSegment {
  /** Expression evaluated against entity variables for this segment's value, in the same units as max. */
  amount: string;
  /** CSS colour for this segment of the fill. */
  colour: string;
  /** Optional label shown beside this segment's swatch in the breakdown tooltip. Supports name/num tags. */
  label?: string;
  /**
   * Optional suffix appended after the formatted value in the legend line
   * (e.g. '%' when the segment is expressed in %-damage). Empty by default.
   */
  valueSuffix?: string;
}

/**
 * Health orb combat image. Renders a glossy liquid-filled orb beside the main
 * HP bar. Used to visualise resource pools tied to a buff (e.g. Blood
 * Corruption). The fill is split into one or more stacked segments so a single
 * orb can show a breakdown of its sources. All expressions are evaluated each
 * render against the holder's variables.
 */
export interface HealthOrbCombatImage {
  position: 'healthOrb';
  /** Expression evaluated against entity variables for the max (total orb capacity). */
  max: string;
  /** Ordered fill segments, stacked from the bottom of the orb upward. */
  segments: HealthOrbSegment[];
  /** CSS colour for the empty glass, representing the remaining threat. Defaults to dark red. */
  colour?: string;
  /**
   * Named expressions evaluated against the holder's entity variables, exposed
   * as {name} placeholders in the tooltip alongside the built-in {current} and
   * {max}. e.g. { healthPct: 'floor(hp / maxhp * 100)' } makes {healthPct} usable.
   */
  variables?: Record<string, string>;
  /** Tooltip string shown on hover. Supports {current} (total filled), {max}, and any {name} from `variables`. */
  tooltip?: string;
  animations?: ('buff' | 'bump' | 'attack' | 'debuff')[];
  animateOnEntity?: boolean;
}

export interface ScatterCombatImage extends BaseCombatImage {
  position: 'scatter';
}

export interface ArcCombatImage extends BaseCombatImage {
  effect?: 'lightningOrb';
  position: 'arc';
  /** Hover directly above the owner with the blade tip aimed at their opponent. */
  overheadAim?: boolean;
  /** Authored direction of the blade tip in radians, measured from screen-right. */
  bladeAngle?: number;
  /** Split artwork: the formation stays at home while the central weapon attacks. */
  formationImage?: string;
  weaponImage?: string;
  showSingleInstance?: boolean;
  baseScale?: number;
  stacksScale?: number;
  /** Override base and stack scaling with an expression evaluated against the buff's internal state. */
  scaleExpression?: string;
  /** Upper bound for the image scale. */
  maxScale?: number;
}

/** Halo combat image - arranges scaled-down icons in a small arc over the
 *  entity's head, each with a soft glow behind it. Like arc, but smaller and
 *  positioned as a crown above the head rather than a full ring around the body. */
export interface HaloCombatImage extends BaseCombatImage {
  position: 'halo';
  showSingleInstance?: boolean;
  baseScale?: number;
  stacksScale?: number;
  /** CSS colour for the glow behind each icon. Defaults to a warm gold. */
  glowColour?: string;
}

export interface FloatingCombatImage extends BaseCombatImage {
  position: 'floating';
  /** Patrols fire from their hull. Hovering projectiles slowly follow their owner overhead. */
  flight?: 'patrol' | 'hover';
  entrance?: 'rotate' | 'grow';
  stacksScale?: number;
  offset?: { x: number; y: number };
  /** Stacking order of this floating image relative to other floating images.
   *  Higher values render in front. Defaults to 0. */
  zIndex?: number;

  mergedImage?: {
    image: string;
    otherBuff: string;
  };
}

export interface OverlayCombatImage extends BaseCombatImage {
  position: 'overlay';
  onOpponent?: boolean;
  effect?: 'creepingFrost';
  scroll?: {
    direction: 'up' | 'down';
    duration: number;
    stacksSpeedUp?: number;
  };
  baseOpacity?: number;
  stacksOpacity?: number;
  baseScale?: number;
  stacksScale?: number;
}

export interface CompanionCombatImage extends BaseCombatImage {
  position: 'companion';
  attackImage?: { image: string; scale?: number; imageOffset?: { x: number; y: number } };
  scale?: number;
  stacksScale?: number;
  executeImage?: {
    image: string;
    scale: number;
    imageOffset?: { x: number; y: number };
  };
}

/** Guardian combat image - positions the buff in front of the entity as a defensive line.
 *  Used for puppet guardians that intercept damage. Displayed in a zig-zag pattern. */
export interface GuardianCombatImage extends BaseCombatImage {
  position: 'guardian';
  attackImage?: { image: string; scale?: number; imageOffset?: { x: number; y: number } };
  scale?: number;
  stacksScale?: number;
  executeImage?: {
    image: string;
    scale: number;
    imageOffset?: { x: number; y: number };
  };
}

/** A protective image attached between its owner and an opponent, without a separate body. */
export interface ShieldCombatImage extends BaseCombatImage {
  position: 'shield';
  scale?: number;
}

export interface GroundCombatImage extends BaseCombatImage {
  position: 'ground';
  halo?: 'heavenbloom';
  scale?: number;
  stacksScale?: number;
  /** Stable battlefield position shared by successive forms of the same object. */
  anchorId?: string;
  /** Scale evaluated from the buff's internal state. */
  scaleExpression?: string;
  /** Render standing artwork rooted at its ground position. */
  upright?: boolean;
}

export interface FormationCombatImage extends BaseCombatImage {
  /** Keep pending celestial objects above the fighting area. */
  sky?: boolean;
  position: 'formation';
  scale?: number;
  stacksScale?: number;
  stateScale?: { key: string; value: number; max: number };
  orbit?: { radius: number; speed: number; verticalScale: number; orientation?: number };
  showSingleInstance?: boolean;
}

/** Foreground combat image - displays the entire image in front of the character.
 *  Unlike overlays which are masked to the character sprite, this displays the full image. */
export interface ForegroundCombatImage extends BaseCombatImage {
  position: 'foreground';
  scale?: number;
  stacksScale?: number;
  baseOpacity?: number;
  stacksOpacity?: number;
}

/** Background combat image - displays the entire image behind the character.
 *  Unlike overlays which are masked to the character sprite, this displays the full image. */
export interface BackgroundCombatImage extends BaseCombatImage {
  position: 'background';
  scale?: number;
  stacksScale?: number;
  baseOpacity?: number;
  stacksOpacity?: number;
}

/** Image configuration for a single avatar state in transformation */
export interface TransformationImageConfig {
  image: string;
  scale?: number;
  imageOffset?: { x: number; y: number };
}

/** Stack-based override for transformation images */
export interface TransformationImageOverride {
  stacks: number;
  idle?: TransformationImageConfig;
  support?: TransformationImageConfig;
  defensive?: TransformationImageConfig;
  utility?: TransformationImageConfig;
  aggressive?: TransformationImageConfig;
  offensive?: TransformationImageConfig;
  hit?: TransformationImageConfig;
}

/**
 * Transformation combat image that replaces the avatar's images while the buff exists.
 * Used for "transformation" techniques like turning into a spirit beast.
 * Only the last active transformation buff applies.
 * Unset image fields inherit from the idle image using the "closest" stack logic.
 */
export interface TransformationCombatImage {
  position: 'transformation';
  /** The base idle image for the transformation */
  idle: TransformationImageConfig;
  /** Optional stance-specific images. If not set, falls back to idle. */
  support?: TransformationImageConfig;
  defensive?: TransformationImageConfig;
  utility?: TransformationImageConfig;
  aggressive?: TransformationImageConfig;
  offensive?: TransformationImageConfig;
  hit?: TransformationImageConfig;
  /** Stack-based overrides. Uses "closest" logic (findLast where stacks <= current). */
  imageOverrides?: TransformationImageOverride[];
  /** Animations to trigger on the entity when this buff is applied/updated */
  animations?: ('buff' | 'bump' | 'attack' | 'debuff')[];
  /** Whether animations should trigger on the entity. Defaults to true for transformation. */
  animateOnEntity?: boolean;
}

export type RepairRule = 'all' | 'lowestHealth' | 'highestHealth';

export type BuffEffect =
  | DamageEffect
  | DamageSelfEffect
  | SyncPartyHpEffect
  | HealEffect
  | BarrierEffect
  | GiveTemporaryHealthEffect
  | CreateBuffSelfEffect
  | ConsumeBuffSelfEffect
  | CreateBuffTargetEffect
  | ConsumeBuffTargetEffect
  | NegateEffect
  | AddEffect
  | MultiplyEffect
  | MergeEffect
  | TriggerEffect
  | ModifyBuffGroupEffect
  | CleanseToxicityEffect
  | RestoreDropletsEffect
  | SetStateEffect
  | ConvertSelfEffect
  | RepairEffect
  | ConsumeInventoryItemEffect
  | DeferEffect;

interface BaseBuff {
  /** Presentation override for this individual effect. */
  vfx?: TechniqueVfx[];
  condition?: TechniqueEffectCondition;
  triggerKey?: string;
  statChanges?: Partial<{ [key in CombatStatistic]: Scaling }>;
  hidden?: boolean;
  cantUpgrade?: boolean;
  /**
   * Optional expression evaluated in the same scope as `childBuffs.condition`.
   * When truthy, the auxiliary tooltips that this effect would normally
   * surface are suppressed:
   *  - barrier effects: the "Barrier" mechanic aux tooltip
   *  - temporaryHealth effects: the "Temporary Health" mechanic aux tooltip
   *  - effects that reference another buff (buffSelf/buffTarget/consumeSelf/
   *    consumeTarget/convertSelf/merge/repair/modifyBuffGroup): the
   *    referenced buff's auxiliary tooltip
   * Use to hide the generic explanation when the player is already familiar
   * with the mechanic in this specific context, or when the buff is sourced
   * from a tooltip fragment that already explains it.
   */
  hideAuxTooltip?: string;
}

interface DamageEffect extends BaseBuff {
  kind: 'damage';
  amount: Scaling;
  hits?: Scaling;
  damageType?: DamageType;
  /**
   * When true, the damage rolls crit (and the buff's `statChanges.overcrit`
   * re-roll chain) even when `amount.stat` is not `power`/`artefactpower`.
   * Used by effects whose damage is not power-scaled but still wants the
   * player's offensive stats to apply (e.g. Sinew-Bound Wraps' stored-damage
   * release, whose `amount.eqn = 'storedDamage'` produces the full value
   * without a power multiplier but whose tooltip grants +10% Overcrit).
   */
  scalesCrit?: boolean;
}

interface DamageSelfEffect extends BaseBuff {
  kind: 'damageSelf';
  amount: Scaling;
  damageType?: DamageType;
}

/** Sets each living party member to the shared HP percentage snapshot. */
interface SyncPartyHpEffect extends BaseBuff {
  kind: 'syncPartyHp';
}

interface HealEffect extends BaseBuff {
  kind: 'heal';
  amount: Scaling;
  /** Stored healing has already received its original healing bonuses. */
  affectedByHealingBoost?: boolean;
  hits?: Scaling;
  targeting?: EffectTargeting;
}

interface BarrierEffect extends BaseBuff {
  kind: 'barrier';
  amount: Scaling;
  hits?: Scaling;
  targeting?: EffectTargeting | 'enemy';
}

interface GiveTemporaryHealthEffect extends BaseBuff {
  kind: 'temporaryHealth';
  amount: Scaling;
  hits?: Scaling;
  targeting?: EffectTargeting;
}

interface CreateBuffSelfEffect extends BaseBuff {
  kind: 'buffSelf';
  amount: Scaling;
  buff: Buff | TriggerSourceBuffReference;
  silent?: boolean;
  hideBuff?: boolean;
  targeting?: EffectTargeting;
  // How the applied stacks combine with an existing instance of the buff.
  // 'add' (default) adds to the current stacks; 'replace' sets the stacks to
  // the applied amount instead.
  mode?: 'add' | 'replace';
  // Seeds the created buff's internal state, each value evaluated in this
  // effect's context at application time (e.g. { stored: { eqn: 'absorbed' } }).
  initialState?: Record<string, Scaling>;
  /** Keep the source buff's fixed ground position when creating its next form. */
  inheritGroundPosition?: boolean;
}

interface ConsumeBuffSelfEffect extends BaseBuff {
  kind: 'consumeSelf';
  amount: Scaling;
  buff: Buff | string;
  silent?: boolean;
  hideBuff?: boolean;
  targeting?: EffectTargeting;
}

interface CreateBuffTargetEffect extends BaseBuff {
  kind: 'buffTarget';
  amount: Scaling;
  buff: Buff;
  hideBuff?: boolean;
  // Seeds the created buff's internal state, each value evaluated in this
  // effect's context at application time (e.g. { stored: { eqn: 'absorbed' } }).
  initialState?: Record<string, Scaling>;
}

interface ConsumeBuffTargetEffect extends BaseBuff {
  kind: 'consumeTarget';
  amount: Scaling;
  buff: Buff;
  hideBuff?: boolean;
}

interface NegateEffect extends BaseBuff {
  kind: 'negate';
}

interface AddEffect extends BaseBuff {
  kind: 'add';
  amount: Scaling;
}

interface MultiplyEffect extends BaseBuff {
  kind: 'multiply';
  amount: Scaling;
}

interface MergeEffect extends BaseBuff {
  kind: 'merge';
  sourceBuff?: Buff;
  sourceStacks: Scaling;
  targetBuff: Buff;
  targetStacks: Scaling;
}

interface TriggerEffect extends BaseBuff {
  kind: 'trigger';
  triggerKey: string;
  amount: Scaling;
  triggerTooltip?: string;
  // Named values evaluated in the firing buff's context and passed to the
  // triggered effects, where they can be referenced by name in eqns. Lets a
  // trigger hand a buff-internal value (e.g. this ritual's intensity) to the
  // buffs that receive it, which otherwise only see entity-level variables.
  context?: Record<string, Scaling>;
}

interface CleanseToxicityEffect extends BaseBuff {
  kind: 'cleanseToxicity';
  amount: Scaling;
}

interface RestoreDropletsEffect extends BaseBuff {
  kind: 'restoreDroplets';
  amount: Scaling;
  /** Total droplets this entity may recover through restoration effects per combat. */
  perCombatLimit?: number;
}

interface ModifyBuffGroupEffect extends BaseBuff {
  kind: 'modifyBuffGroup';
  onTarget?: boolean;
  group: string;
  amount: Scaling;
  /** Defaults to 'all'. 'random' picks a single matching buff uniformly. */
  mode?: 'all' | 'highest' | 'lowest' | 'lowestHealth' | 'random';
}

interface SetStateEffect extends BaseBuff {
  kind: 'setState';
  key: string;
  value: Scaling;
  mode?: 'set' | 'add';
}

interface ConvertSelfEffect extends BaseBuff {
  kind: 'convertSelf';
  source: Buff;
  target: Buff;
  amount: Scaling;
}

interface RepairEffect extends BaseBuff {
  kind: 'repair';
  amount: Scaling;
  /** Matches buffs by name, buffType, or flag (same matching as modifyBuffGroup) */
  group: string;
  /** Which matching buff(s) to repair: 'all', 'lowestHealth', or 'highestHealth' */
  rule: RepairRule;
  targeting?: EffectTargeting;
}

interface ConsumeInventoryItemEffect extends BaseBuff {
  kind: 'consumeInventoryItem';
  itemName: string;
  amount: Scaling;
}

interface DeferEffect extends BaseBuff {
  kind: 'defer';
  /** Defaults to the current effect chain. */
  scope?: 'roundStart';
  /** Effects to run after the current effect-resolution scope completes. */
  effects: BuffEffect[];
}
