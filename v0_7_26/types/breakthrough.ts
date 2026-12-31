import type { Translatable } from './translatable';
import type { ReactNode } from 'react';
import type {
  CombatEntity,
  CraftingEntity,
  PlayerEntity,
  StoredStance,
  StoredStyle,
} from './entity';
import type { ItemDesc } from './item';
import type { Realm, RealmProgress } from './realm';
import type {
  CombatStatistic,
  CraftingStatistic,
  PhysicalStatistic,
  Scaling,
  SocialStatistic,
} from './stat';
import type { Buff } from './buff';
import type { CraftingBuff } from './craftingBuff';
import type { EntityImage } from './entityImage';
import type { WorldDevelopmentBonuses } from './worldShaping';

/**
 * Discriminator for manifestation events queued and replayed during the
 * lifeFlourishing breakthrough. Runtime constants matching each member live
 * in src/store/slices/manifestation/manifestationFlags.ts and are typed
 * against this union, so adding a new event there only compiles after the
 * member is added here.
 */
export type ManifestationEventId =
  | 'manifestation_birth'
  | 'manifestation_aspect_filled_creativity'
  | 'manifestation_aspect_filled_empathy'
  | 'manifestation_aspect_filled_agency'
  | 'manifestation_focus_selector';

export interface Position {
  x: number;
  y: number;
}

export interface PositionAndRotation extends Position {
  rotation: number;
}

/** A figment stored in the player's soul realm */
export interface StoredFigment {
  id: string; // unique uuid
  primarySpecies?: string; // LifeForm.species for primary species (optional when first created)
  secondarySpecies?: string; // LifeForm.species for secondary species (optional when first created)
  customName?: string; // user-set name, takes priority over autoName
  autoName?: string; // auto-generated name from species combination, regenerated when species change
  stances: StoredStance[];
  currentStyle?: StoredStyle;
  storedStyles?: StoredStyle[];
  // Per-figment assigned tier per essence. Each entry contributes its tier
  // level to the figment's 9-point budget; an essence at tier T applies all
  // thresholds with level <= T. Capped by the global essenceTiersUnlocked.
  assignedTiers?: Record<string, number>;
  // Player-uploaded combat image package. When `idle` is set it overrides the
  // primary species art everywhere this figment is shown (combat, the Life
  // screen, and the world-map manifestation). Stored as customimg:// filenames.
  customImages?: EntityImage;
}

/** Variant of an incursion fight. Drives the enemy roster and the reward
 *  amount the player gets when they win. */
export type IncursionKind = 'normal' | 'horde' | 'boss';

/** An active firmament incursion targeting the player's inner world */
export interface ActiveIncursion {
  id: string;
  spawnedYear: number;
  spawnedMonth: number;
  /** Variant of fight when the player engages this incursion. Defaults to
   *  'normal' for backward compatibility with saves spawned before kinds
   *  existed. */
  kind?: IncursionKind;
  /** Frozen difficulty proxy used to scale the enemies on engagement.
   *  Sampled at spawn time from the live firmament progress plus a small
   *  random jitter and a -5% offset per active incursion. Falling back to
   *  the live progress is fine for legacy incursions. */
  effectiveProgress?: number;
  /** Amount of +N applied per chosen figment-upgrade pick after a win.
   *  1 for normal, larger for harder variants. */
  upgradeAmount?: number;
}

/** Generated but uncollected essence accumulating in the inner world */
export interface PendingEssence {
  essenceItemName: string;
  count: number; // whole stacks ready to collect (shown as glowing bubbles on the World tab)
  progress: number; // 0..1 fractional accumulator; increments count when it crosses 1
}

/** Three life aspects that grow as the manifestation lives in the world. */
export type ManifestationAspect = 'creativity' | 'empathy' | 'agency';

/** A single entry in the manifestation's activity diary. */
export interface ManifestationLogEntry {
  year: number;
  month: number;
  day: number;
  /** Localisable log line built from real game-data nouns. */
  text: Translatable;
  /** Which aspect this entry advanced, if any. */
  aspect?: ManifestationAspect;
  /** Aspect delta from this entry (typically 0 on failure, +1 on success). */
  delta?: number;
}

/** Tracks one recently-consumed item for the creativity gift bonus. */
export interface ManifestationConsumptionEntry {
  item: string;
  count: number;
  day: number;
}

/** Whether the manifestation's current quest is a crafting commission or a hunt. */
export type ManifestationQuestKind = 'crafting' | 'hunting';

/**
 * Linear phase machine for a manifestation working a quest. Travel phases are
 * resolved by the monthly hop logic (advance when the manifestation arrives at
 * the phase's target location); work phases (gather/craft/hunt) and the
 * terminal turnIn are resolved by counted daily action entries.
 */
export type ManifestationQuestPhase =
  'travelToGiver' | 'travelToObjective' | 'gather' | 'craft' | 'hunt' | 'travelToTurnIn' | 'turnIn';

/**
 * A quest the manifestation has decided to pursue. Purely narrative: the nouns
 * are resolved once at pickup (from real board/guild quest data where it parses
 * cleanly, otherwise synthesised from real recipes/beasts) and stored here, so
 * the Quest object never needs to be re-resolved while the quest runs.
 */
export interface ManifestationQuest {
  /** Undefined only during `travelToGiver`, before a quest has been picked. */
  kind?: ManifestationQuestKind;
  phase: ManifestationQuestPhase;
  /** Board/guild location where the quest is picked up and reported/delivered. */
  giverLocationName: string;
  /** Market / hunt site / beast habitat the manifestation works at. */
  targetLocationName?: string;
  /** Display name of the resolved real quest, if one was used. */
  questName?: string;
  /** Crafting nouns. */
  product?: string;
  ingredient?: string;
  /** Hunting noun. */
  beast?: string;
  /** Where crafting materials come from, for gather-phase narration. */
  materialSource?: 'market' | 'hunt';
  /** Remaining counted daily entries for the current work phase. */
  phaseActionsRemaining?: number;
}

/**
 * Action types that can play out as a multi-step "scene" in the diary.
 * `encounter` covers the richer, event-driven stories (aid, discovery, pursuit)
 * that are not tied to a single craft action.
 */
export type ManifestationSceneKind = 'combat' | 'crafting' | 'art' | 'dialogue' | 'encounter';

/**
 * An in-progress multi-step scene: a little story told one diary entry per step.
 * Build-up steps mostly continue but can early-out on a stumble; the final step
 * is the real success/failure climax and is the only one that awards an aspect.
 * Nouns are resolved once when the scene starts and stored here so the chain
 * stays coherent even if the manifestation moves on while it plays out.
 */
export interface ManifestationScene {
  kind: ManifestationSceneKind;
  /** Which authored story variant of this kind is playing. */
  variant?: number;
  /** Index of the current beat in the chosen story's chain. */
  step: number;
  /** Location the scene started at, used for `{location}` narration. */
  locationName?: string;
  /** Combat noun and the opponent's realm index for the climax roll. */
  enemy?: string;
  opponentRealmIndex?: number;
  /** Crafting nouns. */
  product?: string;
  ingredient?: string;
  /** Dialogue partner display name (a character's localisable display name). */
  character?: Translatable;
}

/**
 * One replay-lockout record: a scene or completed quest that played at a given
 * calendar date and is not eligible to recur until a year has passed. The key
 * is `scene:<kind>:<subject>` or `quest:<questName>`.
 */
export interface ManifestationEventRecord {
  key: string;
  year: number;
  month: number;
}

/** Capstone of the Life Flourishing realm: an autonomous lifeform walking the world. */
export interface ManifestationState {
  /** Player-visible name. Generated at first manifest, editable. */
  name: string;
  /**
   * True once the player has manually renamed the manifestation. While false,
   * the name is regenerated to match the species whenever the manifestation is
   * swapped to a different figment; once true it is left untouched.
   */
  nameOverridden?: boolean;
  /** Linked StoredFigment id that provides visuals, species, and stances. */
  figmentId: string;
  /** Calendar year of first manifestation. */
  birthYear: number;
  /** Calendar month of first manifestation. */
  birthMonth: number;

  /** Aspect values, 0..100 integer. */
  creativity: number;
  empathy: number;
  agency: number;
  /** Biases the monthly move decision and which aspect category actions prefer. */
  focus: ManifestationAspect;

  /** Current location (GameLocation.name) the manifestation is wandering at. */
  locationName: string;
  /** Months spent at the current location; forces a move if it stagnates. */
  monthsAtLocation: number;
  /**
   * Destination the manifestation is travelling toward. Movement is
   * resolved one node per month along the shortest path; once
   * `locationName === destinationLocationName` the field is cleared.
   * Undefined means "no current journey, idle at locationName."
   */
  destinationLocationName?: string;

  /**
   * Active quest the manifestation is pursuing, if any. While set, it overrides
   * normal destination-picking and daily action selection with quest-phase
   * narration. Undefined means the manifestation is wandering freely.
   */
  activeQuest?: ManifestationQuest;

  /**
   * In-progress multi-step action scene, if any. While set, daily ticks narrate
   * one step of the scene per entry instead of a single-line action. Only
   * present while wandering freely (never alongside an active quest).
   */
  activeScene?: ManifestationScene;

  /**
   * Recently played scenes and completed quests, each locked from replaying for
   * a year. Pruned of expired entries as new ones are recorded. Undefined on
   * older saves (treated as empty).
   */
  recentEvents?: ManifestationEventRecord[];

  /** Ring buffer of diary entries, newest last. Capped at MANIFESTATION_LOG_CAP. */
  log: ManifestationLogEntry[];
  /** Accumulator so day-batches still emit one entry per 3 days. */
  daysSinceLastLog: number;

  /** Manifestation events that have already played. */
  seenEvents: ManifestationEventId[];
  /** Manifestation event queued to play on next player co-located interaction. */
  pendingEvent?: ManifestationEventId;
  /** Months until a random-encounter milestone is eligible again. */
  randomEventCooldown: number;

  /** Creativity gift cooldown in months. <=0 means eligible to gift. */
  creativityGiftCooldown: number;
  /** Empathy companion cooldown in months. <=0 means eligible to join. */
  empathyCompanionCooldown: number;

  /** Items the player has recently consumed; bounded ring of size MANIFESTATION_CONSUMPTION_CAP. */
  recentConsumption: ManifestationConsumptionEntry[];
}

/** State for the Life Flourishing breakthrough system */
export interface LifeFlourishingState {
  // Globally unlocked species (LifeForm names)
  unlockedSpecies: string[];

  // Stored figments in soul realm
  storedFigments: StoredFigment[];

  // Currently evoked figment ID (fights beside the player in combat). Undefined for none.
  evokedFigmentId?: string;

  // Chosen reality aspect for the inner world. Undefined => aspect picker required.
  worldAspectId?: string;

  // Progress toward the next firmament breakthrough, 0..100
  firmamentProgress?: number;

  // Active firmament incursions; each contributes a stat penalty
  activeIncursions?: ActiveIncursion[];

  // Essences accumulated since last collection, surfaced as bubbles on the World tab
  pendingEssences?: PendingEssence[];

  // Globally unlocked essence tier per essence name (0 = none, 1-3 = highest
  // tier unlocked). Unlocking is permanent and applies to every figment that
  // assigns that essence. Buying a tier costs essences from inventory:
  // tier 1 = 9, tier 2 = 18, tier 3 = 27.
  essenceTiersUnlocked?: Record<string, number>;

  /** The single manifested lifeform, if any. */
  manifestation?: ManifestationState;

  /**
   * Lifeform realm used for inner-world combat (incursions + expand) ONLY.
   * Independent of the player's realm. Defaults to bodyForging / Early when
   * unset. When the lifeform is manifested in the outer world, the
   * manifestation companion stats still read player realm.
   */
  lifeformRealm?: Realm;
  /** Step within the lifeform realm: 0 = Early, 1 = Middle, 2 = Late. */
  lifeformRealmStep?: LifeformRealmStep;

  /** Global figment upgrade pool earned from incursion victories. */
  figmentUpgrades?: FigmentUpgrades;

  /**
   * Present while an unspent incursion-victory upgrade is owed to the player.
   * The Life screen renders a blocking picker until the player picks one.
   * `upgradeAmount` is the +N applied when an upgrade is chosen; carried over
   * from the resolved incursion so harder variants pay out more.
   * `baseExpansion` is the firmament-expansion gain already auto-applied on
   * victory (1-3%), surfaced in the picker so the player can see it.
   */
  pendingFigmentUpgrade?: { upgradeAmount: number; baseExpansion: number };

  /**
   * Additional incursion rewards still owed after the one currently shown in
   * `pendingFigmentUpgrade`. Populated when the player wins a "fight all" group
   * incursion battle: each defeated incursion queues one reward pick, resolved
   * one after another until the queue drains.
   */
  pendingFigmentUpgradeQueue?: { upgradeAmount: number; baseExpansion: number }[];

  /** Ids of minor world aspects the player has unlocked. */
  unlockedMinorAspectIds?: string[];

  /**
   * Three slots arranged in an arc below the main aspect; each entry is the
   * world aspect id placed in that slot (major or minor) or undefined.
   * Length grows as the player unlocks slots (cap 3).
   */
  slottedAspectIds?: (string | undefined)[];

  /**
   * Months remaining of firmament-suppression from a consumed Calming item.
   * While positive, the monthly incursion-chance accumulation is halved.
   * Refreshing the buff (consuming another item) re-sets it to the full
   * duration rather than stacking.
   */
  firmamentReductionMonths?: number;

  /**
   * True while the player has the Firmament Lull auto-consume toggle on.
   * When armed and the timer reaches 0 the monthly tick consumes another
   * Lull token from inventory to reset it to 9 months; if the inventory is
   * empty the toggle is flipped off so the player sees why. Storing the
   * state explicitly means reloading a save resumes the player's intent.
   */
  firmamentLullAuto?: boolean;

  /**
   * Number of Firmament Lull tokens the auto-consume path burned during the
   * current calendar month. Reset to 0 at the top of every monthly tick so
   * the Month End dialog can report "N consumed" with a per-month window.
   */
  firmamentLullAutoConsumedThisMonth?: number;

  /**
   * Accumulated incursion-spawn chance, 0..100. Each month the spawn formula
   * adds its computed value to this counter (instead of rolling against it).
   * When it crosses 100 an incursion spawns and the counter resets to 0.
   */
  incursionChance?: number;

  /**
   * Set true the first time the player enters the soul world. Incursion
   * pressure starts building from this point even before a lifeform is
   * manifested, though VERY slowly (roughly one incursion every two years)
   * until a manifestation exists to ramp it up.
   */
  hasEnteredSoulWorld?: boolean;
}

/** Step within a lifeform realm: 0 = Early, 1 = Middle, 2 = Late. */
export type LifeformRealmStep = 0 | 1 | 2;

/**
 * Global figment combat upgrades. The five percent fields are capped at 30
 * (each point = +1%). Enhancement is uncapped and applies as a flat +N
 * enhancement to every figment technique used in inner-world combat.
 */
export interface FigmentUpgrades {
  hp: number;
  power: number;
  protection: number;
  barrierMit: number;
  critMult: number;
  enhancement: number;
}

// String values remain readable for saves made during the original branch rework.
export type MeridianOpeningType = string;

export interface BreakthroughState {
  migration?: 'bodyForging' | 'meridianOpening';
  mundane?: {
    pill?: string;
  };
  bodyForging?: {
    forging?: { count: number; forgedStats: Record<PhysicalStatistic, boolean> };
  };
  meridianOpening?: (string | undefined)[];
  greaterMeridianOpening?: {
    open: boolean;
    count: number;
    opened: Partial<Record<PhysicalStatistic, MeridianOpeningType>>;
  };
  qiCondensation?: {
    art?: ItemDesc;
    vessel?: string;
  };
  coreFormation?: {
    compressions?: number;
    /** Location names of altars the player has successfully compressed at
     *  at least once. Used to gate past-9 over-compressions to new altars,
     *  and to grant per-altar stat bonuses on breakthrough. */
    beatenAltars?: string[];
  };
  pillarCreation?: {
    grid: string[];
    shards: { shard: string; pos: PositionAndRotation; variantIndex?: number }[];
    activatedShards: { shardId: string; variantIndex?: number; position: string }[];
    expansionQiSpent?: number;
    /** Legacy saves only. Converted to expansionQiSpent on load. */
    tilePool?: number;
  };
  lifeFlourishing?: LifeFlourishingState;
  /** Derived from the claimed provinces in the World Shaping slice. */
  worldShaping?: { bonuses: WorldDevelopmentBonuses };
  previous: Partial<{ [key in Realm]: BreakthroughBase }>;
  bottleneck?: Partial<{ [key in Realm]: Partial<{ [key in RealmProgress]: string }> }>;
  /**
   * The elixir currently slotted for one-shot qi restoration actions across the
   * technique mastery, crafting technique mastery, and pillar expansion
   * screens. Storing it in breakthrough state (rather than per-screen local
   * state) means the player's pick survives navigation between those screens.
   * `undefined` means no elixir is currently selected; setting it back to
   * `undefined` clears the slot.
   */
  selectedElixir?: ItemDesc;
}

export interface BreakthroughBase {
  name: string;
  description: Translatable;
  /** Calendar month (the global `month` flag) when this breakthrough was
   *  performed. Set when the breakthrough is recorded, but undefined for
   *  data defined in code (only stored entries have a real value). */
  breakthroughMonth?: number;
  physicalStats: Partial<{ [key in PhysicalStatistic]: number }>;
  socialStats: Partial<{ [key in SocialStatistic]: number }>;
  /** Permanent additive combat-stat bonuses granted by the breakthrough.
   *  Values are `Scaling` so the dialog can render multipliers as "+10%
   *  Power" instead of the evaluated flat amount. */
  combatStats?: Partial<{ [key in CombatStatistic]: Scaling }>;
  /** Permanent additive crafting-stat bonuses granted by the breakthrough. */
  craftingStats?: Partial<{ [key in CraftingStatistic]: Scaling }>;
  combatBuffs?: { buff: Buff; buffStacks: Scaling }[];
  craftingBuffs?: { buff: CraftingBuff; buffStacks: Scaling }[];
  dropletRegen?: number;
  maxDroplets?: number;
  items?: ItemDesc[];
}

export interface RequirementArgs {
  player: PlayerEntity;
  combatEntity: CombatEntity;
  craftingEntity: CraftingEntity;
  breakthrough: BreakthroughState;
}

export interface RequirementResult {
  done: boolean;
  preview: ReactNode;
}

/**
 * Defines which items are allowed in breakthrough slots.
 * Each slot type maps to an array of allowed item names.
 * When a breakthrough defines allowed items for a slot, those items
 * will be available in that slot's UI.
 */
export interface BreakthroughAllowedSlotItems {
  // Mundane slots
  awakeningPill?: string[];
  // Meridian Opening slots
  minorMeridian?: string[];
  // Qi Condensation slots
  vessel?: string[];
  // Note: condensationArt uses kind='condensation_art' filtering, so no explicit list needed
}

export interface Breakthrough extends BreakthroughBase {
  unlocked?: (flags: Record<string, number>, args: RequirementArgs) => boolean;
  showCondition?: string;
  /**
   * Hint shown when the breakthrough is locked. Pass a function rather than a
   * pre-rendered JSX element so the embedded `t()` call re-evaluates at render
   * time, after the global translations table has been populated. A plain
   * JSX element is evaluated once at module load, before translations load,
   * and would render the English fallback even when the player is in another
   * language (see issue #8372).
   */
  hint?: () => ReactNode;
  requirements: ((args: RequirementArgs) => RequirementResult)[];
  totalRequirements: number | ((args: RequirementArgs) => number);
  getNumDone: (args: RequirementArgs) => number;
  extraEffects?: Translatable[];
  /**
   * Defines which items are allowed in breakthrough slots for this breakthrough.
   * When breakthroughs specify allowed items, those items become available in the slot UI.
   * The game aggregates allowed items from ALL breakthroughs in a realm, including mod-added ones.
   */
  allowedSlotItems?: BreakthroughAllowedSlotItems;
  dynamicStats?: (args: RequirementArgs) => {
    physicalStats: Partial<{ [key in PhysicalStatistic]: number }>;
    socialStats: Partial<{ [key in SocialStatistic]: number }>;
    combatStats?: Partial<{ [key in CombatStatistic]: Scaling }>;
    craftingStats?: Partial<{ [key in CraftingStatistic]: Scaling }>;
    combatBuffs?: { buff: Buff; buffStacks: Scaling }[];
    craftingBuffs?: { buff: CraftingBuff; buffStacks: Scaling }[];
    items?: ItemDesc[];
    dropletRegen?: number;
    maxDroplets?: number;
    extraEffects?: Translatable[];
  };
}
