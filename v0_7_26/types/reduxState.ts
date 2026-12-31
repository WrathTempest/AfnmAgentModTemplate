// Redux State Types
// All state types for Redux slices are defined here
// These types should NEVER import from files outside the types folder

import type { PlayerEntity, EnemyEntity, CombatEntity, Sex } from './entity';
import type { TechniqueElement } from './element';
import type { BattlesState } from './battleSimulation';
import type { WorldShapingState } from './worldShaping';
import type { EntityImage } from './entityImage';
import type {
  ItemDesc,
  EnchantmentDesc,
  ItemKind,
  ManualItem,
  HarmonyAugment,
  EquipmentAttunement,
} from './item';
import type { BreakthroughState, ManifestationAspect } from './breakthrough';
import type { ScreenEffectType } from './ScreenEffectType';
import type { Translatable } from './translatable';
import type { CalendarEvent } from './calendar';
import type { GameScreen } from './GameScreen';
import type { CharacterState, SpeechPose } from './character';
import type { QuestProgressState } from './quest';
import type { LocationBuildingState } from './location';
import type { Auction, Speech, AuctionItem } from './auction';
import type { MineTile, UncutStone, CuttingParticipant } from './mine';
import type {
  TournamentRound,
  TournamentPillStacks,
  TournamentPillId,
  TournamentCraftSide,
  TournamentCraftChallenge,
} from './tournament';
import type {
  IntimateStat,
  IntimateMasteryBuff,
  IntimateTechniqueType,
  IntimateTrait,
  IntimateResource,
  DualCultivationMessage,
  DualCultivationReceiving,
} from './dualCultivation';
import type { FallenStarData } from './fallenStar';
import type { SoulShardDelveState } from './soulShardDelve';
import type { Tutorial } from './tutorial';
import type { CraftingState } from './craftingState';
import type { MusicName, SoundEffectName } from './audio';
import type { Buff } from './buff';
import type { EventStep, GameEvent, ReportAnalyticsStep, StatusStep } from './event';
import type { Background } from './background';
import type { Realm } from './realm';
import type { CraftingBuff } from './craftingBuff';
import { ExpeditionTeam, TeamPoints } from './expedition';
import { FormationPuzzleCell, FormationWinCondition, SavedFormationLayout } from './formation';
import type { RecipeHarmonyType } from './crafting';
import type { SectState } from './sect';

// Viewport type
export interface Viewport {
  x: number;
  y: number;
  zoom: number;
}

// Player Slice State
export interface PlayerState {
  player: PlayerEntity;
  knownManuals: { name: string }[];
  numStancesSeen: number;
  /** The crafting loadout capacity the player has most recently been shown via
   *  the Crafting Loadout tab. The empty-loadout warning is dismissed once the
   *  player opens the tab, and re-appears when the capacity grows past this
   *  value (e.g. after a craftskill increase unlocks an extra slot). */
  lastSeenCraftingLoadoutLength?: number;
  learnedNpcManuals?: ManualItem[];
  /** Formation node ids the player has learned and can use in crafting mode. */
  learnedFormationGlyphs?: string[];
}

// Inventory Slice State
export interface InventoryItemState {
  /** Key of the applied corruption definition in corruptionMap. */
  corruption?: ItemDesc['corruption'];
  attunements?: EquipmentAttunement[];
  name: string;
  stacks: number;
  enchantment?: EnchantmentDesc;
  /** Transient drop input consumed into `harmonyAugment` on add; never persisted. */
  dropQuality?: number;
  hiddenPotential?: number;
  harmonyAugment?: HarmonyAugment;
  oncePerFight?: boolean;
}

export interface RecipeState {
  name: string;
  basicDone: boolean;
  perfectDone: boolean;
  sublimeDone?: boolean;
  basicCount: number;
  perfectCount: number;
  sublimeCount?: number;
  basicBestResult?: number;
  perfectBestResult?: number;
  sublimeBestResult?: number;
  basicBestCompletion?: number;
  perfectBestCompletion?: number;
  sublimeBestCompletion?: number;
  /** Highest production stat recorded from a completed manual craft. */
  savedProduction?: number;
}

export interface InventoryState {
  items: InventoryItemState[];
  storage: InventoryItemState[];
  recipes: RecipeState[];
  money: number;
  favour: number;
  favoritedItems?: string[];
  /**
   * Item keys the player has marked for selling. Powers the Favourites tab in
   * the sell list so the player can quickly find items they regularly sell.
   * Distinct from `favoritedItems` which protects items from being sold.
   */
  favoritedSellItems?: string[];
  /** Stack keys protected from crystal dust conversion, including future pickups. */
  lockedCrystalKeys?: string[];
}

export interface GuidanceTrialPerformance {
  rounds: number;
  bossHp: number;
  bossMaxHp: number;
}

export interface CombatState {
  player: PlayerEntity | undefined;
  playerState: CombatEntity | undefined;
  breakthrough: BreakthroughState | undefined;
  enemies: EnemyEntity[];
  enemyState: CombatEntity | undefined;
  noEnhancement?: boolean;
  noCrit?: boolean;
  trainingMode?: boolean;
  isSpar?: boolean;
  combatTitle?: string;
  customBgm?: string[];
  background: string;
  screenEffect: ScreenEffectType;
  combatVictoryFlag?: {
    flag: string;
    value: number;
  };
  /** Snapshot of entire event state when combat started, restored on completion */
  eventStateSnapshot?: GameEventState;
  /** Set before a challenge board spar; survives cleanupCombat so the screen can process the result on remount */
  pendingChallengeResult?: {
    enemyName: string;
    buildId: string | null;
    prevWins: number;
  };
  /** Survives combat cleanup so guidance can resume at its editor or result. */
  pendingGuidanceTrial?: {
    questName: string;
    won?: boolean;
    performance?: GuidanceTrialPerformance;
  };
  /**
   * Marker for an inner-world fight (Life Flourishing). VictoryDialog reads
   * it to dispatch the post-incursion reward picker on victory.
   */
  lifeFlourishingCombat?: {
    kind: 'incursion';
    /** Every incursion resolved by this fight. A single-incursion battle holds
     *  one id; a "fight all" group battle holds every incursion of one kind. */
    incursionIds: string[];
  };
}

// Crafting Slice State - using the existing type from craftingState.ts
export type CraftingSliceState = CraftingState;

// Calendar Slice State
export interface ResetFlag {
  flag: string;
  remaining: number;
}

export interface CalendarState {
  year: number;
  month: number;
  day: number;
  events: CalendarEvent[];
  resetFlags: ResetFlag[];
}

// Month Slice State
interface MonthChanges {
  yearEnd: boolean;
  startDate?: { year: number; month: number };
  endDate?: { year: number; month: number };
  qi: number;
  droplets?: number;
  spiritStones: number;
  sectFavour: number;
  battlesense: number;
  craftskill: number;
  reputations: Record<string, number>;
  completedEvents: string[];
}

export interface MonthEndSummary extends MonthChanges {
  startDate: { year: number; month: number };
  endDate: { year: number; month: number };
  remainingLife: number;
  readyServices: number;
  approvals: string[];
  events: { key: string; name: Translatable; location: Translatable }[];
  gardens?: {
    location: string;
    harvestableCount: number;
    storedItemCount: number;
    daysRemaining: number;
    hasActiveCrops: boolean;
  }[];
  mines: { mineId: string; stored: number; capacity: number }[];
  research: { readyCount: number; daysRemaining: number; hasQueue: boolean };
  innerWorld?: {
    pendingEssences: { essenceItemName: string; count: number }[];
    incursions: number;
    firmamentReductionMonths?: number;
    firmamentLullAuto?: boolean;
    firmamentLullAutoConsumedThisMonth?: number;
  };
  manifestation?: { name: string; gains: Record<ManifestationAspect, number> };
}

export interface MonthState extends MonthChanges {
  eventQiOverflow?: number;
  monthEnd: boolean;
  summaries?: MonthEndSummary[];
  analyticsTracking: {
    craftingActionsUsed: Record<string, number>;
    masteryUsed: Record<string, number>;
    stancesUsed: string[][];
    recipeSuccess: Record<'failed' | 'normal' | 'perfect' | 'sublime', number>;
    combat: Record<'victory' | 'defeat', number>;
    flaresSpent: number;
    schoolUsage?: Record<string, number>;
    techniqueUsage?: Record<string, number>;
    craftingChanceTracking?: Record<string, { total: number; success: number; fail: number }>;
  };
}

// Quest Slice State
export interface QuestState {
  quests: QuestProgressState[];
  focusedQuest?: string;
  questFocusCleared?: boolean;
}

// Location Slice State
export interface LocationContentsState {
  buildingState: { [key: string]: LocationBuildingState };
  currentMapEventName: string | undefined;
  currentMapEventDuration: number;
  mapEventCooldown: Record<string, number>;
  activeMapEvents?: { name: string; duration: number }[];
  mapEventSpawnCooldown?: number;
  mapEventHistory?: string[];
  mapEventsUpdatedMonth?: number;
}

export interface LocationState {
  current: string;
  locations: { [key: string]: LocationContentsState };
  visited: string[];
  currentLocationLastEvent: number | undefined;
  currentLocationLastEventCount: number;
}

// Screen Slice State
export interface ScreenState {
  screen: GameScreen;
  previousScreen?: GameScreen;
  selectedGuidanceQuest?: string;
  selectedMarket?: string;
}

// Characters Slice State
export interface AdditionalFollowingCharacter {
  character: string;
  remainingMonths: number;
}

export interface CharactersState {
  characterData: { [key: string]: CharacterState };
  characterNotifications: string[];
  globalEncounterCooldown: number;
  followingCharacter?: string;
  followingRemainingMonths?: number;
  /** Additional companions, ordered after the primary companion. */
  additionalFollowingCharacters?: AdditionalFollowingCharacter[];
}

// Auction Slice State
export interface AuctionState {
  auction?: Auction;
  itemIndex: number;
  playerIn: boolean;
  characterIn: boolean[];
  lastBidder: number;
  playerSpeech?: Speech;
  startPlayerFunds: number;
  doneBidSkill: boolean;
  resources: Record<string, number>;
  bidPower: number;
  wonItems: AuctionItem[];
  playerItemsSold: AuctionItem[];
  totalPlayerSales: number;
  needsPlayerSellSelection: boolean;
  /** Snapshot of entire event state when auction started, restored on completion */
  eventStateSnapshot?: GameEventState;
}

// Breakthrough Slice State
export interface BreakthroughSliceState extends BreakthroughState {
  // Inherits all properties from BreakthroughState type
}

// HerbField Slice State
export interface CropReference {
  itemName: string; // The crop's item name (e.g., "Lesser Spirit Grass")
  realm: Realm; // The realm this crop belongs to
}

export interface LocationHerbFieldState {
  formation?: string;
  upgradeLevel?: number; // Tracks the herb garden's upgrade level (0 = initial size, 1+ = expanded)
  currentGardenLayoutId?: string; // Tracks which stored layout is currently applied to this garden
  cropGrid?: {
    x: number;
    y: number;
    crop:
      | {
          cropRef: CropReference; // Reference to the crop (item name + realm)
          growthDays: number;
          infusionCount: number;
          isValid: boolean;
          // Pre-calculated device bonuses
          growthBoost?: number;
          yieldBoost?: number;
        }
      | undefined;
    device?: {
      item: ItemDesc; // The device item descriptor
      daysSinceLastHarvest: number;
      // Harvester storage: items that have been auto-harvested
      storage?: Array<{ name: string; stacks: number }>;
    };
  }[];
}

export interface HerbFieldState {
  locations: Record<string, LocationHerbFieldState>;
}

// Per-mine state (one entry per registered MineConfig)
export interface PerMineState {
  tiles: { [key: string]: MineTile };
  reached: string[];
  lastReached: string | undefined;
  seed?: number;
  placedUniqueChambers?: string[];
  /** Absolute grid position (tileX*9 + localX, tileY*9 + localY) of each placed unique chamber, keyed by name. Used for column anchoring. */
  uniqueChamberPositions?: { [name: string]: { x: number; y: number } };
  /**
   * Permanently installed ore extractors, keyed by the reached-chamber key
   * (`"tileX,tileY localX,localY"`). Each accrues `ratePerMonth` ore each
   * month into `accumulated`, capped at EXTRACTOR_STORAGE_MONTHS worth of
   * production so long absences can't compound. Whole units are collected
   * from the mine screen.
   */
  extractors?: {
    [chamberKey: string]: {
      ore: string;
      ratePerMonth: number;
      accumulated: number;
      /** Item name of the extractor that was installed, for display. */
      extractorName?: string;
    };
  };
}

// Mine Slice State (keyed by MineConfig.id)
export interface MineSliceState {
  mines: { [mineId: string]: PerMineState };
}

// MineViewport Slice State (one viewport per mineId)
export interface MineViewportState {
  viewports: { [mineId: string]: Viewport | undefined };
}

// WorldMapViewport Slice State
export interface WorldMapViewportState {
  mapViewport: Viewport | undefined;
}

// Tutorial Slice State
export interface TutorialState {
  currentTutorial?: Tutorial;
  currentStep: number;
  /** Resume explanations after leaving their screen, including across saves. */
  progress?: Record<string, number>;
}

// Version Slice State
export interface VersionState {
  version: string;
}

// SelectedCharacter Slice State
export interface SelectedCharacterState {
  selectedCharacter: string | undefined;
}

// SelectedLocation Slice State
export interface SelectedLocationState {
  selectedLocation: string | undefined;
}

// MysticalRegion Slice State
export interface MysticalRegionState {
  key?: string;
  exiting?: boolean;
  progressIndex: number;
  failedRegion: boolean;
  blessings: string[];
  curses: string[];
  rewards: string[];
  openedRewards: boolean[];
  coreSacrificed?: boolean;
}

// Expedition Slice State
export interface ExpeditionState {
  name?: string;
  startDate: { year: number; month: number; day: number } | undefined;
  foundItems: { item: ItemDesc; count: number }[];
  extractedItems: { item: ItemDesc; count: number }[];
  team: ExpeditionTeam;
  finishExpedition: boolean;
  failedExpedition?: boolean;
  playerShare: number;
  current: { key: string; name: string };
  explored: string[];
  instability: number;
  pointPool: number;
  teamPoints?: TeamPoints;
}

// Tournament Slice State
export interface TournamentSliceState {
  sectPromotionYear?: number;
  /** Separate from the elimination rounds, so the final remains the championship match. */
  thirdPlaceRound?: TournamentRound;
  /**
   * The tournament being fought, by config id. Its presence is what "the player is
   * in a tournament" means. Everything static about it (title, fee, prizes, rules,
   * field) is read from the config, so none of it is stored or saved.
   */
  tournamentId?: string;
  /**
   * The draw. The 63-fighter field is derived from this and the id rather than
   * stored, so a bracket costs a number instead of megabytes of fighters.
   */
  seed?: number;
  /**
   * Cast members entered into this bracket. Built from live game state when the
   * tournament starts, so unlike the rest of the field they cannot be re-derived.
   */
  characterFighters?: EnemyEntity[];
  previousRounds?: TournamentRound[];
  currentRound?: TournamentRound;
  /** Set when a round has just been resolved so the bracket UI plays its clash cascade once, then clears it. */
  awaitingPlayback?: boolean;
  /**
   * Set once the player has dismissed the prizes-at-stake dialog. It lives on the slice
   * rather than in screen state because the tournament screen unmounts for every bout and
   * remounts afterwards, which would otherwise reopen the dialog after each fight.
   */
  prizesShown?: boolean;
  /**
   * Current HP of each fighter, carried between rounds. Keyed by fighter key ('player'
   * or the entity name). A fighter absent from the map is treated as at full health.
   * Updated as each match resolves during the bracket cascade.
   */
  fighterHealth?: Record<string, { hp: number; maxHp: number }>;
  /**
   * Persistent between-round pills accumulated by each fighter, keyed by fighter key
   * ('player' or the entity name). Each pill holds a stack count: a combat round hands
   * one over, a crafting round is worth what the craft's quality earned. Combat pills
   * feed a combat boost stat for the rest of the tournament and crafting pills feed a
   * crafting stat in its later crafts. A fighter absent from the map has taken none.
   */
  tournamentBuffs?: Record<string, TournamentPillStacks>;
  /**
   * The player's just-finished fight outcome, recorded when combat ends and applied to
   * the player's match when the bracket cascade animates it (so the HP bars animate in
   * step with the clash). Cleared once the round finishes resolving.
   */
  pendingPlayerResult?: {
    playerWon: boolean;
    playerHp: number;
    playerMaxHp: number;
    opponentHp: number;
    opponentMaxHp: number;
  };
  /**
   * The player's just-finished craft, recorded when a crafting round's craft completes
   * and applied to their match when the cascade animates it. The crafting round's
   * counterpart to pendingPlayerResult.
   */
  pendingPlayerCraft?: {
    playerWon: boolean;
    player: TournamentCraftSide;
    opponent: TournamentCraftSide;
    /** Stacks of the pill the player made, from the quality they reached. */
    pill: TournamentPillId;
    pillStacks: number;
  };
  /**
   * The crafting matchup the player has committed to, live while they are at the
   * cauldron. Its presence is what tells the crafting screen it is running a
   * tournament craft rather than an ordinary one.
   */
  craftChallenge?: TournamentCraftChallenge;
  /** Snapshot of entire event state when tournament started, restored on completion */
  eventStateSnapshot?: GameEventState;
}

// House Slice State
export interface HouseState {
  inHouse: boolean;
  /** Name of the house whose compression altar the player is currently using.
   *  Set when entering a house-room altar so the altar screen and the
   *  compress/cooldown event handlers key off the house name instead of the
   *  current location. Undefined when using a world-location altar. */
  activeAltarHouse?: string;
  /** Identifies the crafting room the player entered from the house room
   *  dialog, so the recipe screen applies that room's buffs even when the
   *  house has a different default fixed crafting room.
   *  `source: 'fixed'` indexes `houseDef.fixedRooms`; `'free'` indexes
   *  `houseState.houseData.rooms`. Cleared when the recipe screen closes
   *  and a fresh enter is required on the next visit. */
  activeCraftingRoom?: {
    source: 'fixed' | 'free';
    index: number;
  };
}

// Mod Slice State
export interface ModSliceProps {
  /**
   * Snapshot of the currently loaded mods. Each entry carries both the
   * canonical filename-based `id` (the `modName`) and the human-readable
   * `name` from the mod's metadata, so the save file written to disk embeds
   * enough information to match the mod even if the player later renames or
   * moves the file.
   */
  activeMods: { id: string; name: string }[];
  data: Record<string, Record<string, unknown>>;
}

// DualCultivation Slice State
export interface DualCultivationState {
  /** Charisma multiplier applied to positive satisfaction gains. */
  satisfactionMultiplier?: number;
  partner?: {
    character: string;
    stats: Record<IntimateStat, number>;
    typeMultiplier: Partial<Record<IntimateTechniqueType, number>>;
    traits: IntimateTrait[];
  };
  progressState?: {
    satisfaction: number;
    energy: number;
    turn: number;
    resources: Record<IntimateResource, number>;
    lastUsedTechnique?: string;
    masteryBuffs?: IntimateMasteryBuff[];
    completionState?: 'success' | 'failure';
    /** Meters raised by the most recent technique after all turn effects. */
    receiving?: DualCultivationReceiving[];
  };
  animations: string[];
  messages: DualCultivationMessage[];
  /** Snapshot of entire event state when dual cultivation started, restored on completion */
  eventStateSnapshot?: GameEventState;
}

// Guild Slice State
export interface GuildState {
  selectedGuild?: string;
  guildRanks?: Record<string, number>;
  guildApproval?: Record<string, number>;
  guildBoughtItems?: Record<string, Record<string, number>>;
  acceptedQuests?: Record<string, string[]>;
  acceptedPromotionQuests?: Record<string, Record<number, boolean>>;
}

// StoneCutting Slice State
export interface StoneCuttingState {
  uncutStones: UncutStone[];
  participants: CuttingParticipant[];
  canUseAbility: boolean;
  abilityPower: number;
  turn: number;
  isCutting: boolean;
  realm: Realm;
  gainedItems: ItemDesc[];
  /** Snapshot of entire event state when stone cutting started, restored on completion */
  eventStateSnapshot?: GameEventState;
  /** Percentage discount to apply to stone cutting costs (0-100) */
  discountPercentage?: number;
  /** Number of stones the player can cut for free */
  freeCount?: number;
  /** How many free stones have been used */
  stonesBoughtForFree?: number;
  /** Number of stones the player must cut before leaving */
  minimumCuts?: number;
}

// FallenStar Slice State
export interface FallenStarState {
  activeSites: Record<string, FallenStarData>;
  starCooldowns: Record<string, number>;
}

// Expedition Slice State
export interface ExpeditionState {
  activeExpeditionKey?: string;
}

// NewGame Slice State

/** A single build entry submitted to the challenge board. */
export interface SubmittedBuild {
  /** Server-assigned ID for this submission. */
  id: string;
  /** Display name chosen by the player for this board entry. */
  name: string;
}

export interface RealmJourney {
  characterKey: string;
  realm: Realm;
  /** Absolute in-game day. Absent when a legacy save has no exact entry date. */
  enteredOn?: number;
}

export interface NewGameState {
  realmJourney?: RealmJourney;
  characterCreated: boolean;
  forename: string;
  surname: string;
  sex: Sex;
  /** Stable appearance identifier. Its position in the selector is derived at render time. */
  imageId?: string;
  /** @deprecated Present only in unfinished saves created by the legacy selector. */
  imageIndex?: number;
  customImagePath?: string; // Legacy: kept for backwards compatibility
  customImages?: EntityImage;
  birthBackground: Background | undefined;
  childBackground: Background | undefined;
  teenBackground: Background | undefined;
  createdAt: number;
  playtime: number;
  lastPlayed?: number;
  /**
   * Currently submitted challenge builds (up to 9).
   * Each has its own server-assigned ID and player-chosen display name.
   */
  submittedBuilds: SubmittedBuild[];
}

// GameData Slice State
export interface GameDataState {
  flags: Record<string, number>;
  mapExploration: Record<string, number>;
  combatUsageBias?: CombatUsageBias;
  craftingActionUses?: Record<string, number>;
}

/** Mean contribution per completed combat. Both distributions sum to one. */
export interface CombatUsageBias {
  combats: number;
  schools: Partial<Record<TechniqueElement, number>>;
  techniques: Record<string, number>;
}

// GameEvent Slice State
export interface HistoryItem {
  /**
   * Stored unresolved so the line re-renders in whatever language the player is
   * currently using. Resolve with `resolveHistoryText` at render time, never at
   * push time: a line resolved into the save is stuck in the language it was
   * spoken in, which is how a mid-event language switch left Chinese players
   * reading English dialogue (issue #8447).
   */
  text: Translatable;
  sfx: SoundEffectName;
  /** Messages with the same id are rendered together as one event screen. */
  messageGroupId?: number;
  character?: string;
  pose?: SpeechPose;
  nameOverride?: Translatable;
  hideRealm?: boolean;
  buff?: Buff;
  items?: ItemDesc[];
  compareItems?: ItemDesc[];
  isRemove?: boolean;
  money?: number;
  favour?: number;
  qi?: number;
  reputation?: { name: string; amount: number };
  approval?: { character: string; amount: number };
  destiny?: string;
  quest?: string;
  craftingTechnique?: string;
  technique?: string;
  recipe?: string;
  auctionAbility?: string;
  manual?: string;
}

interface StoredEventState {
  eventStepStack: EventStep[][];
  indexStack: number[];
  character?: string;
  poseOverrides?: Record<string, SpeechPose>;
}

export interface PersistentEventLogEntry {
  year: number;
  month: number;
  day: number;
  history: HistoryItem[];
}

export interface MultiCharacterState {
  /** Character keys in the left-hand group (face right). */
  left: string[];
  /** Character keys in the right-hand group (face left). */
  right: string[];
  /** The left member currently displayed (last of `left` to speak, else left[0]). */
  leftShown?: string;
  /** The right member currently displayed (last of `right` to speak, else right[0]). */
  rightShown?: string;
}

export interface GameEventState {
  gameEvent: GameEvent | undefined;
  /** Keeps the arrival speaker in the same reserve used by the upcoming battle. */
  battleParty?: { assignment: NonNullable<BattlesState['raid']>; character: string };
  eventStepStack: EventStep[][];
  indexStack: number[];
  character?: string;
  /**
   * Multi-character scene state: a left-hand and right-hand group facing each
   * other. Each side displays one member at a time (`leftShown`/`rightShown`),
   * the most recent of that group to speak, defaulting to the first listed.
   * `character` marks the currently highlighted speaker (undefined means all
   * darkened). Set by the 'setMultiCharacter' step; cleared by 'clearCharacter'
   * or by a speech line from a character in neither group.
   */
  multiCharacters?: MultiCharacterState;
  /** Silent reactions last through narration until the next speech or cast change. */
  poseOverrides?: Record<string, SpeechPose>;
  extractSlots?: number;
  textHistory: HistoryItem[];
  messageGroupDepth: number;
  messageGroupStart?: number;
  nextMessageGroupId: number;
  messageGroupAwaitingInteraction: boolean;
  eventBuffs: Buff[];
  locationOverride?: string;
  useLocationbg?: boolean;
  teamUpOverride?: Buff;
  craftingTeamUpOverride?: CraftingBuff;
  /**
   * Empathy companion crafting buff generated by handleCrafting when the
   * manifestation rolls in, mirrored after craftingTeamUpOverride. Picked up
   * by the crafting confirmation UI at session start.
   */
  empathyCraftingOverride?: CraftingBuff;
  musicOverride?: MusicName;
  flags: Record<string, number>;
  sourceQuest?: { name: string; index: number };
  sourceChamber?: string;
  sourceExpedtionTile?: string;
  /** Exploration credit (for this location) is granted at end if !injured. */
  whereExploring?: string;
  storedStates: { [key: string]: StoredEventState };
  analyticsToReport: ReportAnalyticsStep[];
  /**
   * Hash of the event content for "skip seen dialogue" feature.
   * Generated when event starts using hashEventContent().
   */
  eventHash?: string;
  /** Persistent status bar display for puzzles. Set by 'status' step, persists until event ends. */
  statusDisplay?: StatusStep;
  /** Persistent log of past event text histories, newest first. */
  persistentEventLog: PersistentEventLogEntry[];
}

// Research Slice State

/** One material loaded into the research vault, and the recipes still to be
 *  uncovered from it. The material is held by the vault while the entry sits in
 *  the queue and is returned to the player when the entry is unveiled or pulled
 *  out before any discovery is waiting. */
export interface ResearchQueueEntry {
  /** Item name of the material the vault is holding. */
  material: string;
  /** Recipe names still to uncover, worked through in this order. */
  remaining: string[];
  /** Recipes uncovered from this material that the player has not yet unveiled.
   *  The entry stays in the queue while any of these are waiting, so the player
   *  can collect them from the block they came from. */
  discovered: string[];
  /** Whether the vault has already returned the held material. This is optional
   *  for saves written before material return was gated behind unveiling. */
  materialReturned?: boolean;
  /** Days of research already spent on `remaining[0]`. */
  progress: number;
}

export interface ResearchState {
  /** The queue, researched front first. Only the frontmost entry that still has
   *  recipes left accrues progress. */
  queue: ResearchQueueEntry[];
  /** Harmony types whose formation glyph is inscribed into the vault. Each one
   *  multiplies research speed (see GLYPH_RESEARCH_SPEED). */
  glyphs: RecipeHarmonyType[];
}

export interface RecipeFilters {
  hideCompleted: boolean;
  hideLowerRealm: boolean;
  showOnlyCraftable: boolean;
  hideNoCraftSkill: boolean;
  recipeFilter: string;
  selectedRecipe: string;
  recipeBreadcrumb: string[];
  pinnedRecipes: string[];
  category: 'all' | 'pinned' | 'pinned-upgrades' | 'quick-access' | ItemKind;
  realmFilter: 'all' | Realm;
}

export interface PinnedReforgeItem {
  itemName: string;
  quality: number;
  harmony?: HarmonyAugment['type'];
  enchantmentKind?: string;
  enchantmentRarity?: string;
  mode: 'upgrade' | 'reforge' | 'retarget';
}

export interface TechniqueFilters {
  usedInStance: boolean;
  notUsedInCycle: boolean;
  masteries: string[];
  text: string;
  effects: string[];
  excludeEffects: boolean;
}

export interface CharacterUiPreferencesState {
  techniqueFilter: string;
  techniqueFilterMode: 'hide' | 'highlight';
  techniqueFilters: TechniqueFilters;
  recipeFilters: RecipeFilters;
  pinnedReforgeItems: PinnedReforgeItem[];
  /** Location names pinned to the top of the world map quick travel menu, in display order. */
  pinnedQuickTravelLocations: string[];
  /** Selected category in lifeform stance technique lists. */
  lifeformTechniqueFilter?: string;
  currentTechniquesTab?: string;
  /** Last floor selected in the Treasure Vault. */
  lastSelectedVaultFloor?: Realm;
}

// Root State Type - combines all slice states
export interface RootState {
  battles: BattlesState;
  gameData: GameDataState;
  gameEvent: GameEventState;
  combat: CombatState;
  player: PlayerState;
  calendar: CalendarState;
  month: MonthState;
  quests: QuestState;
  inventory: InventoryState;
  crafting: CraftingSliceState;
  newGame: NewGameState;
  breakthrough: BreakthroughSliceState;
  location: LocationState;
  screen: ScreenState;
  herbField: HerbFieldState;
  mine: MineSliceState;
  tutorial: TutorialState;
  characters: CharactersState;
  worldMapViewport: WorldMapViewportState;
  worldShaping: WorldShapingState;
  mineViewport: MineViewportState;
  version: VersionState;
  selectedCharacter: SelectedCharacterState;
  selectedLocation: SelectedLocationState;
  auction: AuctionState;
  mysticalRegion: MysticalRegionState;
  expedition: ExpeditionState;
  tournament: TournamentSliceState;
  house: HouseState;
  mod: ModSliceProps;
  dualCultivation: DualCultivationState;
  guild: GuildState;
  stoneCutting: StoneCuttingState;
  fallenStar: FallenStarState;
  characterUiPreferences: CharacterUiPreferencesState;
  soulShardDelve: SoulShardDelveState;
  formationPuzzle: FormationPuzzleState;
  research: ResearchState;
  sect: SectState;
}

export interface FormationPuzzlePlacementState {
  nodeId: string;
  x: number;
  y: number;
  rotation: number;
  locked?: boolean;
  /** Pool entry index this placement was drawn from (undefined for prePlaced). */
  poolIndex?: number;
}

export interface FormationPuzzleActiveState {
  flagPrefix: string;
  /** Identifies this attempt across save loads, including repeat visits to the same layout. */
  attemptId?: string;
  /** Human-readable puzzle title. Required so the puzzle screen can always
   *  show the player which formation they are solving (see issue #8594). */
  displayName: string;
  cells: FormationPuzzleCell[];
  pool: {
    nodes: { nodeId: string; count: number }[];
    glyphs: { nodeId: string; count: number }[];
  };
  winCondition: FormationWinCondition[];
}

export interface FormationPuzzleState {
  /** Active inline puzzle definition (from the FormationPuzzleStep), or
   *  undefined when no puzzle is in progress. */
  active?: FormationPuzzleActiveState;
  /** All node placements on the grid (locked + player). */
  placements: FormationPuzzlePlacementState[];
  /** Snapshot of event state when the puzzle started; restored on completion. */
  eventStateSnapshot?: GameEventState;
  /** Local Redux copy of the shared formation layout library, keyed by puzzle
   *  `flagPrefix`. Each list only ever contains layouts for its own puzzle. */
  savedLayouts?: Record<string, SavedFormationLayout[]>;
  /** The id of the active saved layout per puzzle `flagPrefix`. Set when a layout
   *  is saved, imported, or switched to. */
  currentLayoutId?: Record<string, string>;
}
