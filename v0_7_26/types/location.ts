import type { GameScreen } from './GameScreen';
import type { Translatable } from './translatable';
import type { ScreenEffectType } from './ScreenEffectType';
import type { EventStep } from './event';
import type { Rarity } from './rarity';
import type { Realm, RealmProgress } from './realm';
import type { CombatStatistic, CraftingStatistic, ReputationTier, Scaling } from './stat';

import type { EnemyEntity } from './entity';
import type { Item, ItemDesc, TokenItem } from './item';
import type { House, HouseData } from './house';
import type { Buff } from './buff';
import type { CraftingBuff } from './craftingBuff';
import type { AmbienceName, MusicName } from './audio';
import type { SectRank } from './sect';
import type { BattleArenaTerrain } from './battle';

export interface LocationGatheringEvent {
  steps: EventStep[];
  triggerChance?: number;
  resetMonths?: { min: number; max: number };
  minCharacters?: number;
}

export type WorldMapGenerationPresence = 'base' | 'variant' | 'ignore';

export interface WorldMapAppearance {
  generation: WorldMapGenerationPresence;
  bounds?: {
    commands: {
      mode: 'paint' | 'erase';
      points: { x: number; y: number }[];
      width: number;
    }[];
  };
  art?: {
    image: string;
    region: { x: number; y: number; width: number; height: number };
  };
}

export interface GameLocation {
  name: string;
  displayName?: Translatable;
  description: Translatable;
  image: string;
  /** Arena artwork shared by combat and battles at this location. */
  battleArena?: BattleArenaTerrain;
  icon: string;
  screenEffect: ScreenEffectType;
  music: MusicName;
  ambience: AmbienceName;
  position: { x: number; y: number };
  /** The deterministic position before applying a local map offset. */
  autoPosition?: { x: number; y: number };
  size: 'tiny' | 'small' | 'normal' | 'large';
  explorationCountOverride?: number;
  /** Authored discoveries, in order. Used instead of link counts for area progress. */
  explorationStages?: string[];
  unlocks: (ConditionalLink | ExplorationLink)[];
  /** Additional flag expression required for this location to be a gilded seal destination. */
  omniSealCondition?: string;
  buildings?: LocationBuilding[];
  enemies?: LocationEnemy[];
  events?: LocationEvent[];
  explorationEvent?: LocationEvent[];
  mapEvents?: LocationMapEvent[];
  /** A shared spawn timer and active-event limit, instead of one event per location. */
  mapEventSettings?: {
    maxActive: number;
    spawnMonths: { min: number; max: number };
  };
  missions?: SectMission[];
  crafting?: CraftingMission[];
  realm?: Realm;
  realmProgress?: RealmProgress;
  reputationName?: string;
  reputationCondition?: string;
  gatheringEvent?: LocationGatheringEvent;
  worldMap?: WorldMapAppearance;
  locationArt?: string;
  locationArtOverride?: { condition: string; image: string }[];
  /** Tutorial surface to use while this location screen is open. */
  tutorialContext?: string;
  leaveAction?: {
    name: Translatable;
    alternateName?: { condition: string; name: Translatable };
    icon: string;
    coordinates?: { x: number; y: number };
    steps: EventStep[];
  };
}

/**
 * A root location that serves as an entry point for location discovery.
 * The map system discovers all locations reachable from root locations whose
 * conditions are met.
 *
 * Root locations that are not connected to other roots by paths can only be
 * traveled to via transport seals or event steps (useful for secret/hidden areas).
 *
 * The main game root (Nine Mountain Sect) uses condition '1' to always be visible.
 * Mod roots can use conditions to only appear after certain events/flags.
 */
export interface RootLocation {
  /** The name of the location to use as a discovery root (must exist in locationMap) */
  locationName: string;
  /**
   * Condition expression that determines when this root becomes active.
   * Uses the same expression syntax as other conditions (e.g., "questFlag == 1").
   * Use '1' for roots that should always be discovered.
   */
  condition: string;
}

interface LinkBase {
  location: GameLocation;
  distance: number;
  /** Optional world-map points used to shape the rendered connection. */
  waypoints?: { x: number; y: number }[];
  /**
   * If true, this connection is skipped when framing the map around the
   * player (auto-fit on screen open and the fit-view control). Use for very
   * long hops, such as extended expedition paths that span multiple regions,
   * which would otherwise force the camera to zoom out so far that the
   * player and their immediate neighbours become tiny. Travel, travel time
   * displays, and reachable-locations logic are all unaffected.
   */
  ignoreForZoom?: boolean;
}

export interface ConditionalLink extends LinkBase {
  condition: string;
  exploration?: undefined;
}

export interface ExplorationLink extends LinkBase {
  exploration: number;
  event: EventStep[];
  condition?: string;
}

export interface LocationEnemy {
  enemy: EnemyEntity;
  intro: EventStep[];
  rarity: Rarity;
  condition: string;
}

export interface LocationEvent {
  event: EventStep[];
  rarity: Rarity;
  /** Identifies dynamically-added events that need a side effect when chosen. */
  source?: 'manifestationCreativityGift';
  triggerChance?: number; // overrides rarity for non-exploration locations
  noCooldown?: boolean;
  condition: string;
  cooldown?: {
    key: string;
    min: number;
    max: number;
  };
  /**
   * Marks this event as part of the global pity pool.
   *
   * **Pity counter**: All pity events share a single global attempt counter
   * (`globalSpecialEventPity` flag). Each exploration where at least one pity
   * event was eligible but none fired increments the counter; any pity event
   * firing resets it to zero. The event's rarity weight is multiplied by
   * min(1 + counter × 0.1, 5) — reaching 5× base weight after roughly 40
   * consecutive failed attempts.
   *
   * **Exclusivity multiplier**: Before the pity counter is applied, each pity
   * event receives a player-specific multiplier drawn from a fixed odds list
   * (e.g. [10×, 8×, 4×, 2×, 1×]). The list is shuffled per-player using a
   * hash of their name, so every player has the same distribution of chances
   * but with different events in each tier. This guarantees every player
   * stumbles into at least one exclusive event easily while having to actively
   * seek out others. A floor of 1 weight slot is always kept so the pity
   * counter can still accumulate and eventually guarantee the event for every
   * player.
   */
  pity?: true;
}

export interface LocationMapEvent {
  event: EventStep[];
  image: string;
  /** Scales the world-map sprite and its base. Defaults to 1. */
  mapIconScale?: number;
  name: string;
  condition: string;
  cooldown: { min: number; max: number };
  persist: number;
  realm: Realm;
}

export interface SectMission {
  realm: Realm;
  rarity: Rarity;
  quest: string;
  condition: string;
  /** Rare mission family shown on the Mission Hall's important-work tab. */
  missionType?: 'slipCombat' | 'slipCrafting' | 'slipGuidance' | 'slipBattle';
  discipleId?: string;
}

export interface CraftingMission {
  realm: Realm;
  rarity: Rarity;
  quest: string;
  condition: string;
}

export const exploresPerUnlock = 3;

export type BuildingType =
  | 'cultivation'
  | 'manual'
  | 'crafting'
  | 'mission'
  | 'healer'
  | 'market'
  | 'favourExchange'
  | 'vault'
  | 'custom'
  | 'herbField'
  | 'mine'
  | 'recipe'
  | 'requestBoard'
  | 'compendium'
  | 'mysticalRegion'
  | 'expedition'
  | 'trainingGround'
  | 'sectRegistry'
  | 'library'
  | 'house'
  | 'altar'
  | 'research'
  | 'reforge'
  | 'guild'
  | 'tenThousandFlames'
  | 'soulShardDelve'
  | 'enchantmentShop'
  | 'challengeBoard'
  | 'jadeCutter'
  | 'attunementExtractor'
  | 'relicAppraiser'
  | 'bloomAltar'
  | 'bloomCleansingAltar'
  | 'rumours'
  | 'modBuilding';

export type LocationBuilding =
  | CultivationBuilding
  | ManualBuilding
  | CraftingBuilding
  | MissionBuilding
  | HealerBuilding
  | MarketBuilding
  | VaultBuilding
  | FavourExchangeBuilding
  | CustomBuilding
  | HerbFieldBuilding
  | MineBuilding
  | RecipeLibraryBuilding
  | RequestBoardBuilding
  | CompendiumBuilding
  | MysticalRegionBuilding
  | TrainingGroundBuilding
  | SectRegistryBuilding
  | LibraryBuilding
  | HouseBuilding
  | CompressionAltarBuilding
  | ResearchBuilding
  | ReforgeBuilding
  | ExpeditionBuilding
  | GuildBuilding
  | TenThousandFlamesBuilding
  | SoulShardDelveBuilding
  | EnchantmentShopBuilding
  | ChallengeBoardBuilding
  | JadeCutterBuilding
  | AttunementExtractorBuilding
  | RelicAppraiserBuilding
  | BloomAltarBuilding
  | RumoursBuilding
  | ModBuilding;

export type LocationBuildingState =
  | MissionBuildingState
  | ShopBuildingState
  | VaultBuildingState
  | RequestBoardBuildingState
  | HouseBuildingState
  | CompressionAltarBuildingState
  | RumoursBuildingState;

export interface Rumour {
  /** Stable identifier used to track purchase state. */
  key: string;
  /** Revealed title once purchased. */
  title: Translatable;
  /** Cost in spirit stones to buy (before realm scaling). */
  cost: number;
  /** Realm used to scale the cost via getNumericReward. */
  costRealm: Realm;
  /** Revealed body text, the actual hint. */
  hint: Translatable;
  /** Optional gate so a rumour only appears once relevant. */
  condition?: string;
  /**
   * Optional expression that evaluates true once the player has discovered the
   * secret the rumour points to. Drives the 'Found' status badge on the trader
   * card so the player can tell at a glance which whispers they have already
   * acted on. Typical values are the same flag the discovery event sets (e.g.
   * `'ancestralAltarFound'`) or an item-presence check (e.g. the item name).
   */
  foundCondition?: string;
}

export interface RumoursBuilding extends BuildingBase {
  kind: 'rumours';
  /** Display name for the trader screen header. */
  traderName: Translatable;
  rumours: Rumour[];
}

export interface RumoursBuildingState {
  kind: 'rumours';
  /** Keys of rumours the player has purchased. */
  purchased: string[];
}

interface BuildingBase {
  /** Normalized position in this location's scene artwork. */
  position?: { x: number; y: number };
  kind: BuildingType;
  condition?: string;
  disabled?: string;
  offset?: { x: number; y: number };
  /** Percentage coordinates within the location, overriding automatic placement. */
  coordinates?: { x: number; y: number };
}

export interface CultivationBuilding extends BuildingBase {
  kind: 'cultivation';
}

export interface CompressionAltarBuilding extends BuildingBase {
  kind: 'altar';
  buff: Buff;
  /** Permanent combat / crafting stat increments granted on the Core
   *  Formation breakthrough once the player has compressed at this altar.
   *  Granted once regardless of how many times the altar is used. Values use
   *  the same `Scaling` shape as background `rawStats`, so altars can mix flat
   *  bonuses (`{ value: 5, stat: undefined, scaling: 'stacks' }`) with
   *  realm-scaling multipliers (`{ value: 0.1, stat: 'power', scaling: 'stacks' }`
   *  for +10% of current power). */
  breakthroughReward?: {
    combatStats?: Partial<{ [key in CombatStatistic]: Scaling }>;
    craftingStats?: Partial<{ [key in CraftingStatistic]: Scaling }>;
  };
}

export interface CompressionAltarBuildingState {
  kind: 'altar';
}

export interface ResearchBuilding extends BuildingBase {
  kind: 'research';
}

export interface ReforgeBuilding extends BuildingBase {
  kind: 'reforge';
}

export interface ManualBuilding extends BuildingBase {
  kind: 'manual';
}

export interface CraftingBuilding extends BuildingBase {
  kind: 'crafting';
  introduction?: { condition: string; steps: EventStep[] };
  /** Replaces the normal base crafting duration when using this building. */
  baseDaysOverride?: number;
  /** Optional fixed crafting room attached to this furnace. When set, the
   *  recipe screen applies these buffs and charges this spirit-stone cost per
   *  craft in place of the house crafting-room lookup, so a location can
   *  offer a special facility without becoming a full house. The optional
   *  `condition` is evaluated by the recipe screen and must be truthy for
   *  the buffs/cost to apply, letting the facility unlock after narrative
   *  gates while keeping the furnace button itself available earlier. */
  fixedCraftingRoom?: {
    name: Translatable;
    buffs: CraftingBuff[];
    moneyCost: number;
    condition?: string;
  };
}

export interface MissionBuilding extends BuildingBase {
  kind: 'mission';
  displayName?: Translatable;
  /** Number of calendar months granted to missions accepted from this building. */
  deadlineMonths?: number;
  offersCraftingMissions?: boolean;
}

export interface MissionBuildingState {
  kind: 'mission';
  missions: SectMission[];
  accepted: SectMission[];
  craftingMissions?: CraftingMission[];
  craftingAccepted?: CraftingMission[];
  /** The rare mission offers currently shown for this three-month board cycle. */
  slipMissions?: SectMission[];
  /** Absolute three-month cycle key used to preserve generated rare offers. */
  slipMissionRefreshKey?: number;
}

export interface HealerBuilding extends BuildingBase {
  kind: 'healer';
  /** Set after recuperation, allowing required treatment even at full health until completed. */
  completionFlag?: string;
  /** Replaces the normal healing duration, including pill-assisted healing. */
  daysOverride?: number;
}

export interface JadeCutterBuilding extends BuildingBase {
  kind: 'jadeCutter';
  reputationName: string;
}

export interface BloomAltarBuilding extends BuildingBase {
  kind: 'bloomAltar' | 'bloomCleansingAltar';
}

export interface AttunementExtractorBuilding extends BuildingBase {
  kind: 'attunementExtractor';
}

export interface RelicAppraiserBuilding extends BuildingBase {
  kind: 'relicAppraiser';
}

export interface ShopItem extends ItemDesc {
  stacks: number;
  condition?: string;
  reputation?: ReputationTier;
  valueModifier?: number;
  /**
   * If set, this item is sold for a fixed number of the guild's token currency
   * (defined on the Guild via `Guild.token`) instead of spirit stones. The
   * guild shop reads this to build `tokenCostOverrides` for the ShopComponent
   * and dispatches a token removal on purchase.
   */
  tokenCost?: number;
}

export interface ShopBuilding extends BuildingBase {
  /** Optional authored label for this shop's location button. */
  displayName?: Translatable;
  itemPool: { [key in Realm]: ShopItem[] };
  reputationPool?: { [key in Realm]: ShopItem[] };
  costMultiplier: number;
  refreshMonths: number;
}

export interface ShopBuildingState {
  kind: 'shop';
  items: ShopItem[];
  refreshCountdown: number;
  /** Calendar month used to generate a rotating market's current offers. */
  rotationMonth?: number;
  /** Includes sold-out offers so that they still use a slot until the next refresh. */
  rotationOffers?: string[];
  /** Value of the market's refresh flag when this stock was generated. */
  stockFlagValue?: number;
  /**
   * Stable item keys (see `getItemKey`) that the player has favourited in this
   * shop. Persisted across stock refreshes so a favourite survives until the
   * player explicitly removes it, even when the item is temporarily out of
   * stock. Missing from older saves, so readers must treat `undefined` as
   * `[]`.
   */
  favorites?: string[];
}

export interface MarketTokenStock {
  /** The item the player receives. The `stacks` field is the per-refresh stock cap. */
  item: ShopItem;
  /** Number of currency-item tokens consumed per stack purchased. */
  tokenCost: number;
  /**
   * If set, the listing is sold as a bundle: the player must buy the entire stack
   * for `tokenCost` (no partial purchases). Defaults to per-unit pricing when omitted.
   */
  buyAsStack?: boolean;
}

export interface MarketTokenCurrency {
  /** The token item used as currency (e.g. Serpent Token). The market reads stack count from the player's inventory. */
  currencyItem: Item;
  /** Stock entries, grouped by realm. Items from all realms up to the player's current realm are shown. */
  tokenStock: { [key in Realm]: MarketTokenStock[] };
}

export interface MarketBuilding extends ShopBuilding {
  kind: 'market';
  /** Refresh stock when a story event changes this flag. */
  refreshOnFlagChange?: string;
  /** Separate stock and navigation key when a location has multiple markets. */
  id?: string;
  /**
   * If set, this market sells exclusively for the given token currency.
   * The `itemPool` is ignored and the `tokenStock` replaces the standard
   * stock. Selling is restricted to the items listed in tokenSell.
   */
  tokenCurrency?: MarketTokenCurrency;
  tokenSell?: Array<{ itemMap: Record<string, Item>; tokensPerItem: number }>;
  /** Draw this many distinct token offers each month. */
  rotation?: { stockCount: number };
}

export interface VaultBuilding extends BuildingBase {
  kind: 'vault';
  slips: Record<Realm, TokenItem>;
  itemPool: Record<Realm, VaultOffering[]>;
}

export interface VaultOffering {
  id: string;
  displayName: Translatable;
  /** A sealed-vault clue shown before purchase, separate from the item's inventory description. */
  loreDescription: Translatable;
  cost: number;
  rewards: ItemDesc[];
  repeatableFavour?: number;
}

export interface VaultBuildingState {
  kind: 'vault';
  purchased: string[];
}

export interface FavourExchangeBuilding extends ShopBuilding {
  kind: 'favourExchange';
  /** Permanent shelves unlocked cumulatively by sect rank. */
  rankPools?: Partial<Record<SectRank, ShopItem[]>>;
}

export interface HerbFieldBuilding extends BuildingBase {
  kind: 'herbField';
}

export interface MineBuilding extends BuildingBase {
  kind: 'mine';
  /** Identifier of the MineConfig that backs this building. */
  mineId: string;
}

export interface RecipeLibraryBuilding extends BuildingBase {
  kind: 'recipe';
  recipePool: { [key in Realm]: string[] };
}

export interface CompendiumBuilding extends BuildingBase {
  kind: 'compendium';
}

export interface Request {
  quest: string;
  rarity: Rarity;
  condition: string;
}

export interface AcceptedRequest extends Request {
  acceptedFromLocation: string;
}

export interface RequestBoardBuilding extends BuildingBase {
  kind: 'requestBoard';
  /** Used for the building button and board heading. */
  displayName?: Translatable;
  footerMessage?: Translatable;
  offerAll?: boolean;
  requests: { [key in Realm]: Request[] };
}

export interface RequestBoardBuildingState {
  kind: 'requestBoard';
  requests: Request[];
  accepted: AcceptedRequest[];
}

export interface MysticalRegionBuilding extends BuildingBase {
  kind: 'mysticalRegion';
}

export interface ExpeditionBuilding extends BuildingBase {
  kind: 'expedition';
  name: string;
  displayName?: Translatable;
  teamCount: number;
  realm: Realm;
}

export interface TrainingGroundBuilding extends BuildingBase {
  kind: 'trainingGround';
}

export interface SectRegistryBuilding extends BuildingBase {
  kind: 'sectRegistry';
}

export interface ChallengeBoardBuilding extends BuildingBase {
  kind: 'challengeBoard';
}

export interface TenThousandFlamesBuilding extends BuildingBase {
  kind: 'tenThousandFlames';
}

export interface EnchantmentShopBuilding extends BuildingBase {
  kind: 'enchantmentShop';
  costMultiplier: number;
  refreshMonths: number;
  stockCount: number;
}

export interface CustomBuilding extends BuildingBase {
  kind: 'custom';
  name: string;
  displayName?: Translatable;
  icon: string;
  /** Use the border colour of this service category. */
  borderKind?: BuildingType;
  /** Show an availability notification while this calendar event is active. */
  calendarEventName?: string;
  /** Additional expression for the building's calendar notification. */
  notificationCondition?: string;
  condition: string;
  eventSteps: EventStep[];
  /** Open a dedicated screen directly instead of starting eventSteps. */
  screen?: GameScreen;
}

export interface LibraryBook {
  title: Translatable;
  condition?: string;
  author: string;
  contents: string;
}

export interface LibraryBookCategory {
  name: string;
  condition: string;
  books: LibraryBook[];
}

export interface LibraryBuilding extends BuildingBase {
  kind: 'library';
  title: string;
  categories: LibraryBookCategory[];
}

export interface HouseBuilding extends BuildingBase {
  kind: 'house';
  houseDef: House;
  unlockCondition: string;
}

export interface HouseBuildingState {
  kind: 'house';
  houseData: HouseData;
}

export interface GuildBuilding extends BuildingBase {
  kind: 'guild';
  condition?: string;
  guild: string;
}

export interface SoulShardDelveBuilding extends BuildingBase {
  kind: 'soulShardDelve';
  delveKey: string;
}

export interface ModBuilding extends BuildingBase {
  kind: 'modBuilding';
  condition?: string;
  name: string;
  displayName?: Translatable;
  icon: string;
  screen: string;
}

export const buildingTypeToName: { [key in BuildingType]: string } = {
  cultivation: 'Cultivation Chamber',
  manual: 'Manual Pavilion',
  crafting: 'Furnace Pagoda',
  mission: 'Mission Hall',
  healer: 'Healer',
  market: 'Market',
  favourExchange: 'Favour Exchange',
  vault: 'Treasure Vault',
  custom: '',
  herbField: 'Herb Field',
  mine: 'Yinying Mine',
  recipe: 'Recipe Library',
  requestBoard: 'Request Board',
  compendium: 'Material Compendium',
  mysticalRegion: 'Mystical Region',
  expedition: 'Expedition Hall',
  trainingGround: 'Training Ground',
  sectRegistry: 'Sect Registry',
  library: 'Library',
  house: '',
  altar: 'Compression Altar',
  research: 'Vault of Infinite Reflections',
  reforge: `Reforge Workshop`,
  guild: '',
  tenThousandFlames: 'Furnace of Ten Thousand Flames',
  soulShardDelve: 'Soul Shard',
  enchantmentShop: 'Enchantment Shop',
  challengeBoard: 'Challenge Board',
  jadeCutter: 'Jade Cutter',
  attunementExtractor: 'Attunement Extractor',
  relicAppraiser: 'Relic Appraiser',
  bloomAltar: 'Bloom Altar',
  bloomCleansingAltar: 'Bloom Cleansing Altar',
  rumours: 'Rumour Trader',
  modBuilding: '',
};
