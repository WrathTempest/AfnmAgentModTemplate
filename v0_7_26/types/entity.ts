import type { CombatVfxCue } from './combatVfx';
import type { Translatable } from './translatable';
import type { SoundEffectName } from './audio';
import type { Buff } from './buff';
import type { BuffIndexes } from './buffIndexes';
import type { CraftingBuff } from './craftingBuff';
import type { CraftingTechnique, KnownCraftingTechnique } from './craftingTechnique';
import type { RecipeHarmonyType } from './crafting';
import type { TechniqueElement } from './element';
import type {
  ArtefactItem,
  CombatItem,
  CombatPillItem,
  ConcoctionItem,
  CraftingEquipmentItem,
  Item,
  ItemDesc,
  EquipmentAttunement,
} from './item';
import type { Realm, RealmProgress } from './realm';
import type { CombatStatsMap, CraftingStatsMap, PhysicalStatistic, SocialStatistic } from './stat';
import type {
  KnownTechnique,
  KnownTechniqueMastery,
  Technique,
  TechniquePriority,
} from './technique';
import type { CustomPortraitFrame, EntityImage } from './entityImage';

export interface CombatEffectTracking {
  icon: string;
  background: string;
  damage: number;
  /** Damage that actually reached HP after barrier / temporary health absorption.
   *  Always <= damage. Use this to filter the combat results graph to real HP hits. */
  damageToHealth: number;
  healing: number;
  barrier: number;
  temphp: number;
  damageTaken: number;
  /** Damage prevented from reaching the target by damage interceptors (pre/post
   *  barrier) and guardian interception. Excludes barrier and temp health
   *  absorption, which are already captured by damageTaken's contribution. */
  intercepted: number;
  selfDamageToHealth: number;
}

export const entityTypes = [
  'Player',
  'Lifeform',
  'Enemy',
  'PlayerParty',
  'EnemyParty',
  'System',
] as const;
export type EntityType = (typeof entityTypes)[number];

export const sexes = ['male', 'female'] as const;
export type Sex = (typeof sexes)[number];
export const sexToName: { [key in Sex]: string } = {
  male: 'Male',
  female: 'Female',
};

export interface PlayerEntity {
  /** Stable appearance identifier used by all newly-created characters. */
  imageId?: string;
  /** @deprecated Legacy saves only. New appearances are never addressed by position. */
  imageIndex?: number;
  originalImageIndex?: number; // Stores the original portrait index before custom images were applied
  customImagePath?: string; // Legacy: kept for backwards compatibility, maps to customImages.idle
  customImages?: EntityImage;
  realm: Realm;
  realmOverride?: Realm;
  /** Grants access to shops, auction, herb garden, and missions at this realm tier without affecting masteries or NPC perception. */
  contentRealmOverride?: Realm;
  realmProgress: RealmProgress;
  qi: number;
  qiDroplets?: number;
  hp: number;
  /** Saved HP has been converted to the shared combat health scale. */
  vitalityHealthScaled?: boolean;
  sex: Sex;
  forename: string;
  surname: string;
  physicalStats: Record<PhysicalStatistic, number>;
  socialStats: Record<SocialStatistic, number>;
  affinities: Record<TechniqueElement, number>;
  reputation: Record<string, number>;
  stances: StoredStance[];
  currentStyle?: StoredStyle;
  storedStyles?: StoredStyle[];
  knownTechniques: KnownTechnique[];
  clothing: ItemDesc | undefined;
  talismans: (ItemDesc | undefined)[];
  artefacts: (ItemDesc | undefined)[];
  /** @deprecated legacy only, do not use in new code */
  autoUseItems?: (AutoUseItem | string | undefined)[];
  currentAutoUseLoadout?: AutoUseLoadout;
  storedAutoUseLoadouts?: AutoUseLoadout[];
  /** When false, the auto-use loadout is configured but ignored at combat time.
   *  Defaults to true; saved games that pre-date the flag are treated as
   *  enabled (the same behaviour the player had before the toggle existed). */
  autoUseEnabled?: boolean;
  quickAccess?: (string | undefined)[];
  cauldron: ItemDesc | undefined;
  flame: ItemDesc | undefined;
  /** Legacy saves stored the second flame separately. */
  supportFlame?: ItemDesc;
  extraFlames?: ItemDesc[];
  mount: ItemDesc | undefined;
  craftingLoadout: string[];
  currentCraftingLoadout?: StoredCraftingLoadout;
  storedCraftingLoadouts?: StoredCraftingLoadout[];
  craftingQuickAccess?: (string | undefined)[];
  /** Auto-use item loadout applied during crafting (mirrors the combat auto-use loadout). */
  currentCraftingAutoUseLoadout?: AutoUseLoadout;
  storedCraftingAutoUseLoadouts?: AutoUseLoadout[];
  /** When false, the crafting auto-use loadout is configured but ignored while
   *  crafting. Defaults to true, matching `autoUseEnabled` for combat. */
  craftingAutoUseEnabled?: boolean;
  craftingTechniques: KnownCraftingTechnique[];
  /** Per-technique flags for masteries the player has locked to preserve on reroll. Survives leaving the edit screen. */
  activityMasteries?: Record<string, KnownTechniqueMastery[]>;
  lockedMasteries?: { [techniqueName: string]: boolean[] };
  /** Names of techniques the player has marked as favourites from the Techniques menu. */
  favouriteTechniques?: string[];
  /** Harmony types the player has marked as favourites in the crafting chooser. */
  favouriteHarmonies?: RecipeHarmonyType[];
  /** Whether the player has marked Basic Craft as a favourite in the crafting chooser. */
  favouriteBasicCraft?: boolean;
  currentEquipmentLoadout?: StoredEquipmentLoadout;
  storedEquipmentLoadouts?: StoredEquipmentLoadout[];
  currentGardenLayout?: StoredGardenLayout;
  storedGardenLayouts?: StoredGardenLayout[];
  currentPillarLayout?: StoredPillarLayout;
  storedPillarLayouts?: StoredPillarLayout[];
  destiny: string[];
  background: string[];
  consumedStatPills?: string[];
  monthBuffs?: Buff[];
  injured?: boolean;
  party?: PartyMemberConfig[];
}

export type EnemyDifficulty =
  | 'veryeasy'
  | 'easy'
  | 'mediumEasy'
  | 'medium'
  | 'medium+'
  | 'mediumhard'
  | 'hard'
  | 'hard+'
  | 'veryhard'
  | 'veryhard+'
  | 'veryhard++'
  | 'veryhard+++'
  | 'veryhard++++';
export type BattleLength =
  | 'halfround'
  | '1round'
  | 'veryshort'
  | 'short'
  | 'medium'
  | 'long'
  | 'verylong'
  | 'verylong+'
  | 'verylong++'
  | 'verylong+++'
  | 'verylong++++';

export type GhostlyEffect = 'blue' | 'gray';

export interface EnemyEntity {
  name: string;
  isBeastPuppet?: boolean;
  ghostly?: GhostlyEffect;
  displayName?: Translatable;
  image: string;
  /** Pose scales multiply imageScale for monsters, but are absolute for isCharacter enemies. */
  supportImage?: { image: string; scale?: number; imageOffset?: { x: number; y: number } };
  defensiveImage?: { image: string; scale?: number; imageOffset?: { x: number; y: number } };
  utilityImage?: { image: string; scale?: number; imageOffset?: { x: number; y: number } };
  aggressiveImage?: { image: string; scale?: number; imageOffset?: { x: number; y: number } };
  offensiveImage?: { image: string; scale?: number; imageOffset?: { x: number; y: number } };
  hitImage?: { image: string; scale?: number; imageOffset?: { x: number; y: number } };
  imageScale: number;
  imageOffset?: { x: number; y: number };
  disableBreathing?: boolean;
  /** Fixed scenery in isometric combat, with no travel or body motion. */
  stationary?: boolean;
  realm: Realm;
  spawnRoar?: SoundEffectName;
  realmProgress: RealmProgress;
  /** Crafting training in stars of quality, before the realm cap. */
  craftingTraining?: number;
  shardMult?: number;
  qiMult?: number;
  hideFromCompendium?: boolean;
  difficulty: EnemyDifficulty;
  battleLength: BattleLength;
  isCharacter?: boolean;
  stances: Stance[];
  /** Complete stance sets used when this enemy is a beast puppet in a higher realm. */
  puppetStances?: Partial<Record<Realm, Stance[]>>;
  stanceRotation: StanceRule[];
  rotationOverrides: SingleStance[];
  clothing?: ItemDesc;
  talismans?: ItemDesc[];
  artefacts?: ItemDesc[];
  mount?: ItemDesc;
  affinities?: Partial<Record<TechniqueElement, number>>;
  pillsPerRound?: number;
  pills?: { condition: string; pill: CombatPillItem | ConcoctionItem | CombatItem }[];
  qiDroplets?: number;
  drops: {
    item: Item;
    amount: number;
    chance: number;
    condition?: string;
  }[];
  spawnCondition?: {
    hpMult: number;
    buffs: Buff[];
  };
  statMultipliers?: {
    hp?: number;
    power?: number;
  };
  preconfiguredCombatEntity?: CombatEntity;
  phases?: EnemyEntity[]; // Additional phases for multi-phase bosses (only processed on root enemy)
  party?: PartyMemberConfig[];
  preservePartyMembers?: boolean; // Keep alive party members through phase transitions
  /** When set, stance selection uses the full player-style algorithm instead of stanceRotation/rotationOverrides. */
  playerStyleStances?: StoredStance[];
  playerStyleCycles?: ConditionalCycle[];
}

// Party members use the same configuration as enemies
export type PartyMemberConfig = EnemyEntity;

export interface CombatMessage {
  id: number;

  text: Translatable;
  bindPoint: 'hp' | 'buff' | 'technique';
  resource?: 'hp' | 'barrier' | 'temphp' | 'toxicity';
  /** Signed, unformatted resource change for combining floating numbers. */
  amount?: number;
  critCount?: number;
  color: string;

  position?: { x: number; y: number };

  lifetime: number;
  elapsed?: number;

  // Screenshake configuration for damage-based effects
  screenshake?: {
    intensity: 'light' | 'medium' | 'heavy' | 'critical';
    damagePercent?: number;
  };
}

export interface CraftingEntity {
  /** Crafting technique upgrades supplied by this entity's equipped items. */
  attunements?: EquipmentAttunement[];
  /** Equipped item supplying each crafting technique's active attunement. */
  attunementSources?: Partial<Record<string, ItemDesc>>;
  realm: Realm;
  charismaMultiplier?: number;

  image: string;
  stats: CraftingStatsMap;
  skillBonus: number;
  craftSkill: number;

  equipment: CraftingEquipmentItem[];

  techniques: CraftingTechnique[];
  buffs: CraftingBuff[];
  inactiveBuffs?: CraftingBuff[];

  messages: CraftingMessage[];
  animations: (
    | 'bump'
    | 'buff'
    | 'completion'
    | 'perfection'
    | 'stabilityup'
    | 'stabilitydown'
    | 'pool'
    | 'failedAction'
  )[];

  customPortraitFrame?: CustomPortraitFrame;
  supportImage?: string;
  defensiveImage?: string;
  utilityImage?: string;
  aggressiveImage?: string;
}

export interface CraftingMessage {
  id: number;

  text: Translatable;
  bindPoint: 'pool' | 'stability' | 'perfection' | 'completion' | 'buff' | 'technique';
  color: string;

  position?: { x: number; y: number };

  lifetime: number;
  elapsed?: number;
}

export interface CombatArtefact extends ArtefactItem {
  animations: ('bump' | 'buff' | 'debuff' | 'attack')[];
}

export interface CombatEntity {
  /** Runtime count used while a party getter is deferred during stat previews. */
  partyCount?: number;
  /** Attunements supplied by this entity's equipped items. */
  attunements?: EquipmentAttunement[];
  /** Equipped item supplying each technique's active attunement. */
  attunementSources?: Partial<Record<string, ItemDesc>>;
  /** Techniques actually executed since the last presentation step. */
  vfxCues?: CombatVfxCue[];
  /** Static conversion of player-derived power to defensive health units. Enemy power is already converted. */
  vitalityMultiplier?: number;
  /** Additional power adjustment used only by defensive scaling. Defaults to 1. */
  defensivePowerMultiplier?: number;
  /** Realm multiplier applied to flat combat stats supplied by equipped items. */
  flatEquipmentMultiplier?: number;
  /** Equipment buffs and health reservations have already been applied to this entity. */
  equipmentInitialized?: boolean;
  /** Effective maximum health captured when combat begins. */
  combatStartMaxhp?: number;
  /** Base HP before a combat effect reserved all but one point for barrier. */
  barrierLife?: { baseMaxHp: number; barrierPerHealth: number };
  entityType: EntityType;
  name?: string; // Display name for combat log (e.g., lifeform name, enemy name)
  isBeastPuppet?: boolean;
  ghostly?: GhostlyEffect;
  displayName?: Translatable; // Translatable display name
  /** Named character NPCs derive physical stats and starting barrier like cultivators. */
  isCharacter?: boolean;
  image: string;
  imageFlipX?: boolean;
  supportImage?: { image: string; scale: number; imageOffset?: { x: number; y: number }; flipX?: boolean };
  defensiveImage?: { image: string; scale: number; imageOffset?: { x: number; y: number }; flipX?: boolean };
  utilityImage?: { image: string; scale: number; imageOffset?: { x: number; y: number }; flipX?: boolean };
  aggressiveImage?: { image: string; scale: number; imageOffset?: { x: number; y: number }; flipX?: boolean };
  offensiveImage?: { image: string; scale: number; imageOffset?: { x: number; y: number }; flipX?: boolean };
  hitImage?: { image: string; scale: number; imageOffset?: { x: number; y: number }; flipX?: boolean };
  /**
   * Uploaded custom-image package for figment party members, kept so the render
   * layer can re-resolve the active pose variant against live combat variables
   * (mirrors how the player re-resolves from `PlayerEntity.customImages`).
   */
  customImages?: EntityImage;
  realm: Realm;
  charismaMultiplier?: number;
  realmProgress: RealmProgress;
  /** Affinity bonuses in percentage points, keyed by neutral technique noneType. */
  noneTypeAffinities?: Record<string, number>;
  stats: CombatStatsMap;
  stance: Stance;
  stances?: Stance[]; // All available stances (for stance switching)
  stanceRotationIndex: number;
  stanceRotation: StanceRule[]; // Stance rotation rules (copied from entity definition)
  rotationOverrides?: StanceRule[]; // Optional override rules (enemies only)
  usedOverrides: boolean[];
  usedPills: boolean[];

  /**
   * Player-style stored stances for this combat entity. When set together with
   * `enemyStanceData`, the stance selector routes through the shared
   * `selectNextStoredStance` algorithm instead of the legacy
   * `stanceRotation`/`rotationOverrides` walk. Used by manifested and evoked
   * figments so both evaluate the same configuration the same way.
   */
  playerStyleStances?: StoredStance[];
  playerStyleCycles?: ConditionalCycle[];
  /** Tracks per-combat state for enemies using playerStyleStances. Mirrors PlayerStanceData. */
  enemyStanceData?: {
    playerStanceIndex: number;
    usedPlayerStanceOpeners: boolean[];
    lastPlayerStance: string;
    lastCycleKey?: string;
    /** Tracks per-stance usage to enforce `ConditionalStoredRule.maxCount`. */
    usedConditionalStanceCounts?: Record<string, number>;
    /** Tracks per-cycle activation count to enforce `ConditionalCycle.maxCount`. */
    usedConditionalCycleCounts?: Record<string, number>;
  };
  battlesenseBonus?: number;
  /** Opening barrier as a percentage of Max Barrier. Unset for regular mobs. */
  startingBarrierPercent?: number;

  spawnRoar?: SoundEffectName;

  buffs: Buff[];

  artefacts: CombatArtefact[];

  messages: CombatMessage[];
  animations: (
    | 'bump'
    | 'attack'
    | 'hurt'
    | 'barrier'
    | 'cleanse'
    | 'heal'
    | 'block'
    | 'buff'
    | 'debuff'
    | 'exhausted'
    | 'spawn'
    | 'failedTechnique'
    | 'droplet'
    | TechniquePriority
  )[];

  renderScale: number;
  imageOffset?: { x: number; y: number };
  disableBreathing?: boolean;
  stationary?: boolean;

  effectTracking: Record<string, CombatEffectTracking>;

  party?: CombatEntity[];
  /**
   * Party members that have died this combat, kept as frozen snapshots taken at
   * the moment they were pruned from `party`. They no longer act, take turns, or
   * contribute buffs/hp, but the combat results dialog reads this alongside the
   * live party so a fallen member still gets a tab with its final damage stats.
   */
  fallenParty?: CombatEntity[];
  isPartyMember?: boolean;
  partyMemberIndex?: number;
  /** Canonical species of a figment fighting in a party slot. */
  companionSpecies?: string;
  /** UUID assigned at creation — only present on PlayerParty and EnemyParty entities */
  partyId?: string;
  /** When true, critchance is forced to 0 for this entity (used in training ground) */
  noCrit?: boolean;
  /** Maximum qi droplets for this entity (set during combat entity creation) */
  maxqiDroplets?: number;
  /** Total Qi Droplet cost of techniques used successfully during this combat. */
  qiDropletsUsed?: number;
  /** Droplets recovered by combat effects; retained when restoration buffs are reapplied. */
  restoredQiDroplets?: number;
  /** Round number in which this entity last replaced a Qi Droplet cost with another resource.
   *  Used to enforce the once-per-round limit on replacement costs. */
  excessDropletsSpentRound?: number;
  excessHpDropletsSpent?: number;
  /**
   * Current combat round (0 before round 1, incremented each `endRound`).
   * Surfaced as the `round` variable by `getVariablesFromEntity` so stance /
   * auto-use rules can compare against it. Updated via `mutateCombatEntity` so
   * the entity hash invalidates when the round ticks over.
   */
  currentRound?: number;
  /** Remaining enemies from this entity's perspective (mirrors combatState.enemies.length for the player). */
  enemyCount?: number;
  /** Cached hash for getVariablesFromEntity. Cleared whenever stats or buffs mutate. */
  _cachedHash?: string;
  /** Cached structural hash (full hash minus the current-resource scalars). Keys the
   *  out-of-scope stat snapshot that survives per-hit hp/barrier/etc churn.
   *  Cleared whenever stats or buffs mutate. See src/util/combatEntityHash.ts. */
  _structuralHash?: string;
  /** Reused expensive stat block (getActualStat results) for getVariablesFromEntity,
   *  one entry per opponent the entity was queried against under the current key.
   *  Keyed by the opponent's structural hash ('' = no opponent) because target-scaling
   *  stats bake in the opponent: calls that pass an opponent and calls that pass none
   *  (e.g. createBuffVariables) must NOT share a slot, or the snapshot thrashes and
   *  recomputes on every alternation. The structural hash is resource-independent, so a
   *  given opponent keeps its slot across per-hit resource churn. A plain Record (not a
   *  Map) so the entity stays serialisable. Deliberately NOT cleared by mutateCombatEntity:
   *  inside a snapshot scope it must survive buff-stack/resource churn and refresh only
   *  at defined boundaries. See src/util/getVariablesFromEntity.ts. */
  _statSnapshotByOpponent?: Record<string, Record<string, number>>;
  /** Key the _statSnapshotByOpponent map was captured under (generation while in a
   *  snapshot scope, else the structural hash). A mismatch clears the map and recaptures. */
  _statSnapshotKey?: string;
  /** Cached buff indexes (by effect category and by stat). Cleared whenever buffs mutate.
   *  See src/util/buffIndexes.ts. */
  _buffIndexes?: BuffIndexes;
  /** Cached buff-stack aggregation dict (computeBuffStackAggregations output), a pure
   *  function of the structural hash. Master copy; callers receive a fresh clone. Keyed
   *  by _aggCacheHash so it survives resource churn (structural hash unchanged) and is
   *  auto-invalidated on any structural change. See src/util/getVariablesFromEntity.ts. */
  _aggCache?: Record<string, number>;
  /** Structural hash the _aggCache was built under. Mismatch => recompute. */
  _aggCacheHash?: string;
  /** Buff-stack aggregations keyed by interned symbol id: the form the combat hot
   *  path reads. Integer-keyed plain object (not a Map) so it stays immer- and
   *  serializable-check-safe here. */
  _aggByIdCache?: Record<number, number>;
  /** Structural hash the _aggByIdCache was built under. */
  _aggByIdCacheHash?: string;
  /** Cached computed values for STATIC stats (those not in BuffIndexes.dynamicStats),
   *  which are a pure function of the structural hash. Reused across stat-block
   *  captures with the same structure so getActualStat runs only for dynamic stats.
   *  Keyed by _staticStatsCacheHash. See getVariablesFromEntity. */
  _staticStatsCache?: Record<string, number>;
  /** Structural hash the _staticStatsCache was built under. Mismatch => reset. */
  _staticStatsCacheHash?: string;
  /** Cached pre-trigger buff-count snapshot. Cleared whenever buffs mutate.
   *  See src/combat/effects/preTriggerSnapshot.ts. */
  /** Pre-trigger buff counts keyed by interned symbol id, exposed to triggered
   *  effects as the `original.*` namespace. Plain data only: a CombatEntity is
   *  walked by React and by Redux's serializable check, so the reading wrapper is
   *  built per call rather than stored here. */
  _preTriggerSnapshot?: Record<number, number>;
  /** Lazy computed-stat memo for CombatVariables. `key` is the generation/structural
   *  key the memo was captured under (mismatch => rebuild). `byOpp` slots the memo by
   *  opponent identity ('' = no opponent) because target-scaling stats bake in the
   *  opponent. Each slot memoises only the stats an expression actually read, computed
   *  on first access. Runtime-only (rebuilt on clones, never serialised). See
   *  src/util/combatVariables.ts. */
  _lazyStatMemo?: {
    key: string;
    /** entity._statStamp when this memo's entity-derived slots were built. On a
     *  generation boundary the slots are reused if the stamp still matches (the
     *  entity has not mutated since), else the whole memo is rebuilt. */
    entStamp: number;
    /** The entity's structural hash when these slots were built. Lets a
     *  statsStatic entity keep its slots across resource-only mutations, which bump
     *  entStamp but cannot change a computed stat. */
    entStructural?: string;
    byOpp: Record<string, LazyStatSlotEntry>;
  };
  /** Monotonic per-entity mutation counter, bumped by every mutateCombatEntity.
   *  Lets the lazy stat memo detect "nothing changed since build" in O(1) so a
   *  stat slot can be reused across generation boundaries without a rebuild.
   *  Runtime-only; the spread in cloneCombatEntity carries the value forward. */
  _statStamp?: number;
  /** _statStamp the last time clampEntityStats ran on this entity and left it in a
   *  clamped state. postAdvance clamps every entity after every step, but a step
   *  mutates one or two of them, so most of those calls recompute maxhp/maxtoxicity
   *  for an entity that cannot have moved. Runtime-only, carried by the spread in
   *  cloneCombatEntity alongside _statStamp so the pair stays consistent across a
   *  clone. See clampEntityStats in src/combat/combatActions.ts. */
  _lastClampStamp?: number;
}

/** A stored stat slot plus the freshness stamps that gate its cross-generation
 *  reuse. oppStamp is the opponent's _statStamp at build; vKey is the generation
 *  key the slot was last validated under (so the opponent is re-checked at most
 *  once per generation, preserving the intra-generation freeze). */
export interface LazyStatSlotEntry {
  slot: LazyStatSlot;
  oppStamp: number;
  vKey: string;
}

/** One opponent slot of an entity's lazy stat memo. Holds the shared inputs a
 *  getActualStat call needs (base stats, buff aggregations, computed maxes, the
 *  pre-built scope) plus the memoised computed-stat values. */
export interface LazyStatSlot {
  /** Scoped contributions computed alongside the global noneBoost stat. */
  noneTypeBoosts?: Record<string, number>;
  /** Snapshot of the entity's stats, frozen for the slot's lifetime so the slot can
   *  be reused within a generation while the entity keeps mutating. */
  base: Record<string, number>;
  /** Buff-stack aggregations keyed by interned symbol id, frozen at slot build. */
  aggs: Record<number, number>;
  maxes: { maxhp: number; maxtoxicity: number; maxbarrier: number };
  /** Opponent for this slot, passed to each getActualStat call so a buff scaling
   *  that reads `target.*` can resolve it. Undefined for the shared no-opponent
   *  slot. The scaling scope itself is built per call rather than stored: this memo
   *  lives in Redux state, and a class with private fields breaks immer's drafts. */
  opponent?: CombatEntity;
  /** Computed stat values, indexed by `combatStatIndex`. A packed number array
   *  rather than a string-keyed object so a slot does not re-shape its hidden
   *  class as each stat is memoised. NaN means "not computed yet"; a stat that
   *  genuinely evaluates to NaN simply recomputes (same value, no cache). */
  values: number[];
}

export type StanceRule = SingleStance | RandomStance;

export interface SingleStance {
  kind: 'single';
  condition?: string;
  stance: string;
  repeatable?: boolean;
  alternatives?: StanceRule[];
}

interface RandomStance {
  kind: 'random';
  condition?: string;
  stances: string[];
  repeatable?: boolean;
  alternatives?: StanceRule[];
}

/** Comparison operators available for rule conditions. */
export type RuleCheck = '<' | '<=' | '==' | '!=' | '>=' | '>';

/** A single comparison: <condition> <check> <rhs>. */
export interface RuleCondition {
  condition: string;
  check: RuleCheck;
  value: number;
  /**
   * When set, the RHS compares against `valueMultiplier * <valueBuff variable>`
   * instead of the literal `value`. Enables expressions like
   * `Blood_Corruption > 5 * Blood_Reservoir`. When omitted, the literal `value`
   * is used (the original behaviour).
   *
   * Accepts the same display-name keys the LHS `condition` accepts, so any
   * self-buff / target-buff / combat stat the stance condition picker exposes
   * is a legal RHS reference. The string runs through the same flag() resolver
   * the LHS uses, so multi-word buff names round-trip with underscores.
   */
  valueBuff?: string;
  /**
   * Multiplier applied to the `valueBuff` variable. Defaults to 1 when
   * `valueBuff` is set. A multiplier of 1 is emitted without the literal
   * `1 *`, so generated expressions stay clean (e.g.
   * `Blood_Corruption > Blood_Reservoir` rather than
   * `Blood_Corruption > 1 * Blood_Reservoir`).
   */
  valueMultiplier?: number;
}

/** A group of conditions combined with the within-group operator (the opposite of the root operator). */
export interface RuleBlock {
  conditions: RuleCondition[];
}

export interface RuleVariable {
  name: string;
  expression: string;
}

export interface RuleExpressions {
  vars?: RuleVariable[];
  /** When present this replaces the groups. Keep the groups for switching back. */
  expression?: string;
}

/**
 * Two-level boolean rule. Groups ("blocks") are combined at the root with `rootOperator`;
 * the conditions inside each group use the opposite operator. The default is rootOperator
 * 'AND' (all groups must match, any single condition within a group satisfies it).
 */
export interface RuleBlocks extends RuleExpressions {
  blocks: RuleBlock[];
  rootOperator: 'AND' | 'OR';
}

export interface ConditionalCycle extends RuleExpressions {
  id: string;
  name: string;
  position: number;
  /** @deprecated legacy single-level conditions; use blocks. Kept for backward-compatible reads. */
  conditions?: RuleCondition[];
  /** @deprecated legacy single-level operator; use rootOperator. */
  operator?: 'AND' | 'OR';
  /** Two-level rule structure (current). */
  blocks?: RuleBlock[];
  rootOperator?: 'AND' | 'OR';
  /**
   * Maximum number of times this cycle may be activated in a single combat.
   * `undefined` means unlimited. Once reached, the cycle is skipped during
   * stance selection.
   */
  maxCount?: number;
}

/** @deprecated use RuleCondition. Alias kept for backward compatibility. */
export type AutoUseCondition = RuleCondition;

export interface AutoUseItem {
  item?: string;
  /** @deprecated legacy single-level, always-AND conditions; use blocks. */
  conditions?: AutoUseCondition[];
  /** Two-level rule structure (current). */
  blocks?: RuleBlock[];
  rootOperator?: 'AND' | 'OR';
  maxCount?: number;
}

export interface AutoUseLoadout {
  id: string;
  name: string;
  autoName?: boolean;
  slots: AutoUseItem[];
}

export interface StoredStyle {
  name: string;
  id: string;
  autoName?: boolean;
  stances: StoredStance[];
  conditionalCycles?: ConditionalCycle[];
  /** @deprecated legacy only, do not use in new code */
  autoUseItems?: (AutoUseItem | string | undefined)[];
  autoUseLoadoutId?: string;
}

export type StoredRule =
  OpenerStoredRule | RotationStoredRule | ConditionalStoredRule | ConditionalRotationStoredRule;

export interface OpenerStoredRule {
  kind: 'opener';
  position: number;
}

export interface RotationStoredRule {
  kind: 'rotation';
  position: number;
}

export interface ConditionalStoredRule extends RuleExpressions {
  kind: 'conditional';
  /** @deprecated legacy single condition. Kept for backward-compatible reads. */
  condition?: string;
  /** @deprecated legacy single condition. */
  check?: RuleCheck;
  /** @deprecated legacy single condition. */
  value?: number;
  /** @deprecated legacy single-level multi-condition; use blocks. */
  conditions?: RuleCondition[];
  /** @deprecated legacy single-level operator; use rootOperator. */
  operator?: 'AND' | 'OR';
  /** Two-level rule structure (current). */
  blocks?: RuleBlock[];
  rootOperator?: 'AND' | 'OR';
  /**
   * Maximum number of times this stance may be used in a single combat.
   * `undefined` means unlimited. Once reached, the stance is treated as if it
   * doesn't exist by the stance selector.
   */
  maxCount?: number;
}

export interface ConditionalRotationStoredRule {
  kind: 'conditionalRotation';
  position: number;
  cycleId: string;
}

export interface StoredStance {
  name: string;
  autoName?: boolean;
  techniques: string[];
  stanceRule?: StoredRule;
}

export interface Stance {
  storedStanceIndex?: number;
  name: string;
  displayName?: Translatable;
  techniques: Technique[];
}

export interface StoredCraftingLoadout {
  name: string;
  id: string;
  autoName?: boolean;
  loadout: string[];
  /**
   * The id of the crafting auto-use loadout paired with this technique loadout.
   * When the player switches crafting loadouts, the bound auto-use loadout is
   * swapped in tandem so swapping a recipe's techniques also swaps the matching
   * pills/reagents without a separate manual step. Mirrors
   * {@link StoredStyle.autoUseLoadoutId} for the combat side.
   */
  craftingAutoUseLoadoutId?: string;
}

export interface StoredEquipmentLoadout {
  name: string;
  id: string;
  autoName?: boolean;
  equipment: {
    clothing?: ItemDesc;
    talismans: (ItemDesc | undefined)[];
    artefacts: (ItemDesc | undefined)[];
    mount?: ItemDesc;
    cauldron?: ItemDesc;
    flame?: ItemDesc;
    /** Legacy saves stored the second flame separately. */
    supportFlame?: ItemDesc;
    extraFlames?: ItemDesc[];
  };
}

export interface StoredGardenLayout {
  name: string;
  id: string;
  autoName?: boolean;
  layout: {
    x: number;
    y: number;
    cropItemName?: string; // The crop's item name (e.g., "Lesser Spirit Grass")
    cropRealm?: string; // The realm this crop belongs to (stored as string)
    device?: ItemDesc; // The device item descriptor
  }[];
}

export interface StoredPillarLayout {
  name: string;
  id: string;
  autoName?: boolean;
  layout: {
    grid: string[]; // The tile layout (e.g., ["0-0", "1-0", "0-1"])
    shards: {
      shard: string;
      pos: { x: number; y: number; rotation: number };
      variantIndex?: number;
    }[];
  };
}
