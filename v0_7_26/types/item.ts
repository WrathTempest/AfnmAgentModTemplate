import type { TechniqueVfx } from './vfx';
import type { BattleTreasureEffects } from './battleTreasure';
import type { Translatable, TranslatableString } from './translatable';
import type { EventStep } from './event';
import type { Buff } from './buff';
import type { CraftingBuff } from './craftingBuff';
import type { CraftingTechniqueEffect, CraftingTechniqueType } from './craftingTechnique';
import type { CraftCustomThreshold, RecipeConditionEffect, RecipeHarmonyType } from './crafting';
import type { TechniqueElement } from './element';
import type { EnemyEntity, StoredRule } from './entity';
import type { Room } from './house';
import type { RegionContentType } from './mysticalRegion';
import type { Rarity } from './rarity';
import type { Realm, RealmProgress } from './realm';
import type { RecipeDifficulty } from './RecipeDifficulty';
import type {
  CombatStatistic,
  CombatStatsMap,
  CraftingStatistic,
  CraftingStatsMap,
  PhysicalStatistic,
  Scaling,
  SocialStatistic,
} from './stat';
import type { Technique, TechniqueEffect } from './technique';
import type { TournamentPillId } from './tournament';
import { DelveRoomConfig } from './soulShardDelve';

export const itemKinds = [
  'clothing',
  'talisman',
  'artefact',
  'mount',
  'cauldron',
  'flame',

  'upgrade',
  'fruit',
  'elixir',
  'recipe',
  'technique',
  'action',
  'transport_seal',
  'enchantment',
  'attunement_gem',

  'pill',
  'reagent',
  'concoction',
  'consumable',
  'recuperation',
  'formation',
  'breakthrough',
  'pillar_shard',
  'pillar_pattern',
  'material',
  'flare',
  'mystical_key',
  'condensation_art',
  'blueprint',
  'trophy',
  'treasure',
  'battle_treasure',
  'token',
  'misc',
  'life_essence',
  'device',
  'ore_extractor',
  'manual',
  'local_map',
] as const;
export type ItemKind = (typeof itemKinds)[number];

export const relicEquipmentSlots = ['clothing', 'talisman', 'artefact'] as const;
export type RelicEquipmentSlot = (typeof relicEquipmentSlots)[number];

export interface UnidentifiedRelic {
  school: TechniqueElement;
  slot: RelicEquipmentSlot;
}

export const itemKindToName: { [key in ItemKind]: string } = {
  clothing: 'Clothing',
  talisman: 'Talisman',
  artefact: 'Artefact',
  mount: 'Mount',
  cauldron: 'Cauldron',
  flame: 'Flame',
  upgrade: 'Upgrade',
  fruit: 'Fruit',
  elixir: 'Elixir',
  recipe: 'Recipe',
  technique: 'Technique',
  action: 'Action',
  transport_seal: 'Transport Seal',
  enchantment: 'Enchantment',
  attunement_gem: 'Attunement Gem',
  pill: 'Pill',
  reagent: 'Reagent',
  concoction: 'Concoction',
  consumable: 'Consumable',
  recuperation: 'Recuperation',
  formation: 'Formation',
  breakthrough: 'Breakthrough',
  pillar_shard: 'Pillar Shard',
  material: 'Material',
  flare: 'Flare',
  mystical_key: 'Mystical Key',
  condensation_art: 'Condensation Art',
  blueprint: 'Blueprint',
  trophy: 'Trophy',
  treasure: 'Treasure',
  battle_treasure: 'Battle Treasure',
  token: 'Token',
  misc: 'Misc',
  life_essence: 'Life Essence',
  device: 'Device',
  ore_extractor: 'Ore Extractor',
  manual: 'Manual',
  pillar_pattern: 'Pillar Pattern',
  local_map: 'Local Map',
};

export const itemKindPluralToName: { [key in ItemKind]: string } = {
  clothing: 'Clothing',
  talisman: 'Talismans',
  artefact: 'Artefacts',
  mount: 'Mounts',
  cauldron: 'Cauldrons',
  flame: 'Flames',
  upgrade: 'Upgrades',
  fruit: 'Fruits',
  elixir: 'Elixirs',
  recipe: 'Recipes',
  technique: 'Techniques',
  action: 'Actions',
  transport_seal: 'Transport Seals',
  enchantment: 'Enchantments',
  attunement_gem: 'Attunement Gems',
  pill: 'Pills',
  reagent: 'Reagents',
  concoction: 'Concoctions',
  consumable: 'Consumables',
  recuperation: 'Recuperation',
  formation: 'Formations',
  breakthrough: 'Breakthroughs',
  pillar_shard: 'Pillar Shards',
  material: 'Materials',
  flare: 'Flares',
  mystical_key: 'Mystical Keys',
  condensation_art: 'Condensation Arts',
  blueprint: 'Blueprints',
  trophy: 'Trophies',
  treasure: 'Treasures',
  battle_treasure: 'Battle Treasures',
  token: 'Tokens',
  misc: 'Misc',
  life_essence: 'Life Essences',
  device: 'Devices',
  ore_extractor: 'Ore Extractors',
  manual: 'Manuals',
  pillar_pattern: 'Pillar Patterns',
  local_map: 'Local Maps',
};

export type ItemCostMap = { [key in ItemKind]: number };

export const buyItemCostMap: ItemCostMap = {
  technique: 3000,
  artefact: 3500,
  clothing: 1200,
  talisman: 2000,
  pill: 400,
  concoction: 400,
  consumable: 650,
  material: 80,
  treasure: 250,
  battle_treasure: 2500,
  cauldron: 2500,
  flame: 3000,
  breakthrough: 4000,
  fruit: 350,
  recuperation: 100,
  recipe: 400,
  mount: 3000,
  elixir: 1000,
  flare: 65,
  action: 2000,
  transport_seal: 450,
  enchantment: 2000,
  mystical_key: 700,
  condensation_art: 3000,
  formation: 1000,
  pillar_shard: 2000,
  trophy: 2000,
  blueprint: 4500,
  token: 500,
  misc: 500,
  attunement_gem: 9000,
  upgrade: 4000,
  reagent: 500,
  life_essence: 5000,
  device: 2500,
  ore_extractor: 3500,
  manual: 15000,
  pillar_pattern: 3000,
  local_map: 1000,
};

export const sellItemCostMap: ItemCostMap = {
  technique: 400,
  artefact: 850,
  clothing: 350,
  talisman: 600,
  pill: 200,
  concoction: 200,
  consumable: 300,
  material: 30,
  treasure: 150,
  battle_treasure: 500,
  cauldron: 450,
  flame: 750,
  breakthrough: 500,
  fruit: 250,
  recuperation: 10,
  recipe: 10,
  mount: 1000,
  elixir: 120,
  flare: 0,
  action: 200,
  transport_seal: 50,
  enchantment: 500,
  mystical_key: 200,
  condensation_art: 1000,
  formation: 250,
  pillar_shard: 350,
  trophy: 0,
  blueprint: 1000,
  token: 150,
  misc: 0,
  attunement_gem: 500,
  upgrade: 1000,
  reagent: 150,
  life_essence: 1000,
  device: 600,
  ore_extractor: 600,
  manual: 0,
  pillar_pattern: 500,
  local_map: 100,
};

export type Item =
  | TechniqueItem
  | TechniqueCrystalItem
  | TechniqueShardItem
  | TechniqueEnhancementDust
  | TransportSealItem
  | SpiritFruitItem
  | RecipeItem
  | ElixirItem
  | TreasureItem
  | BattleTreasureItem
  | CraftingItem
  | ClothingItem
  | TalismanItem
  | ArtefactItem
  | PillItem
  | ConcoctionItem
  | CombatItem
  | CauldronItem
  | FlameItem
  | BreakthroughItem
  | RecuperationItem
  | MountItem
  | FlareItem
  | CraftingTechniqueItem
  | EnchantmentItem
  | MysticalKeyItem
  | CondensationArtItem
  | FormationItem
  | PillarShardItem
  | TrophyItem
  | BlueprintItem
  | TokenItem
  | AttunementGemItem
  | MiscItem
  | UpgradeItem
  | CraftingReagentItem
  | LifeEssenceItem
  | DeviceItem
  | OreExtractorItem
  | ManualItem
  | PillarPatternItem
  | LocalMapItem;

/** The chosen harmony and craft quality stamped on an item instance when it is
 *  sublime-crafted. All harmony bonuses are derived from this pair in
 *  getFullItem. `quality` is the craft's quality result (perfectionSuccess - 2). */
export interface HarmonyAugment {
  type: RecipeHarmonyType;
  quality: number;
}

/** An equipment upgrade using the lowest available grade of a technique's
 * Core Formation upgrade mastery. */
export interface EquipmentAttunement {
  crafting?: true;
  technique: string;
  mastery: string;
}

/** A single sublime-craft field upgrade granted by a harmony, applied when the
 *  craft's quality reaches `threshold`. Works like a technique's `upgrade`
 *  mastery: every field on the item tagged with `upgradeKey` has its numeric
 *  value adjusted by `change` (added, or `value += value * change` when
 *  `shouldMultiply`). */
export interface ItemHarmonyUpgrade {
  /** Keep paired buff names separate until the preview knows the player's language. */
  buffNames?: [Translatable, Translatable];
  threshold: number;
  upgradeKey: string;
  change: number;
  shouldMultiply?: boolean;
  /** Lower bound applied after a field upgrade, when the target is a threshold. */
  minimumValue?: number;
  tooltip: Translatable;
}

export interface ItemEventAction {
  name: Translatable;
  event: EventStep[];
  /** Optional game-flag expression controlling whether this action is available. */
  condition?: string;
}

interface ItemBase {
  attunements?: EquipmentAttunement[];
  relic?: UnidentifiedRelic;
  attunementGem?: boolean;
  kind: ItemKind;
  name: string;
  displayName?: Translatable;
  description: Translatable;
  /** Extra inventory actions, displayed alongside the item's normal controls. */
  actions?: ItemEventAction[];
  icon: string;
  stacks: number;
  rarity: Rarity;
  realm: Realm | 'any';
  /** Suppresses the realm numeral normally drawn in the item's top-left corner. */
  hideRealmTier?: boolean;
  /** Adds the item to inventory favorites when it is acquired. */
  autoFavoriteOnAcquire?: boolean;
  /** Multiplies the favour cost when a sect provides this item through a service. */
  sectServiceCostMultiplier?: number;
  /** Multiplies the time a sect service takes when it provides this item. */
  sectServiceDurationMultiplier?: number;
  acquiredAt?: number;
  valueTier?: number;
  enchantment?: Enchantment;
  upgradedFrom?: Item;
  hiddenPotential?: number;
  minimumPotential?: number;
  corruption?: ItemCorruption | null;
  /** Chosen harmony + craft quality for a sublime item. Quality lives here; the
   *  drop-input quality is a separate `dropQuality` field on ItemDesc. */
  harmonyAugment?: HarmonyAugment;
  /** Per-harmony field upgrade, keyed by quality threshold. Absent means the
   *  harmony grants only its generic stat for this item. */
  upgradeHarmonies?: Partial<Record<RecipeHarmonyType, ItemHarmonyUpgrade>>;
  /** For items dropped/granted with quality (not crafted): the harmony types a
   *  random roll may pick from. An empty array means the full set. */
  dropHarmonies?: RecipeHarmonyType[];
  /** Extra droplet capacity granted while this equipment is worn. */
  maxDroplets?: number;
  /** Extra droplets restored after using this equipment in its activity. */
  dropletRegen?: number;
}

export interface ItemCorruption {
  name: string;
  debuff: Buff;
  threshold: number;
  countPerCombat: number;
  /** Additional corruption applied whenever a cauldron or flame completes a craft. */
  countPerCraft?: number;
}

export interface ItemDesc {
  /** Definition name in corruptionMap. Null explicitly strips inherited corruption. */
  corruption?: string | ItemCorruption | null;
  /** Source-defined roll, consumed before displaying or granting the reward. */
  dropAttunements?: {
    school?: TechniqueElement;
    craftingType?: CraftingTechniqueType;
    realm: Realm;
    count: number;
    bonusSlotChance?: number;
  };
  attunements?: EquipmentAttunement[];
  name: string;
  stacks?: number;
  enchantment?: EnchantmentDesc;
  /** Transient drop input: spawn the item at this quality and roll a harmony from
   *  its `dropHarmonies` on pickup. Consumed into `harmonyAugment`; never persisted. */
  dropQuality?: number;
  hiddenPotential?: number;
  harmonyAugment?: HarmonyAugment;
  oncePerFight?: boolean;
}

export type TechniqueItemKind = 'technique' | 'crystal' | 'shard' | 'enhance';

export interface BaseTechniqueItem extends ItemBase {
  kind: 'technique';
  subKind: TechniqueItemKind;
}

export interface TechniqueItem extends BaseTechniqueItem {
  subKind: 'technique';
  technique: string;
  element: TechniqueElement;
}

export interface TechniqueCrystalItem extends BaseTechniqueItem {
  subKind: 'crystal';
  crystalCategory: TranslatableString;
  techniques: string[];
  fallbackTechniques: string[];
}

export interface TechniqueShardItem extends BaseTechniqueItem {
  subKind: 'shard';
  crystal: string;
}

export interface TechniqueEnhancementDust extends BaseTechniqueItem {
  subKind: 'enhance';
  element: 'none';
  realm: 'any';
}

export interface TreasureItem extends ItemBase {
  kind: 'treasure';
  isCollectible?: boolean;
}

export interface BattleTreasureItem extends ItemBase, BattleTreasureEffects {
  kind: 'battle_treasure';
}

export interface DeviceItem extends ItemBase {
  kind: 'device';
  // Device effects defined directly on the item
  deviceEffects: Array<{
    type: 'harvester' | 'growthBoost' | 'yieldBoost' | 'universalSoil';
    // For harvester: how many days between harvests
    harvestInterval?: number;
    // For growth/yield boost: percentage boost (e.g., 0.25 for 25%)
    boostAmount?: number;
    // For universal soil: which soil conditions to provide
    soilConditions?: string[];
  }>;
}

export interface OreExtractorItem extends ItemBase {
  kind: 'ore_extractor';
  /** Ores mined per month once installed in a vein chamber. May be fractional. */
  extractionSpeed: number;
}

export interface ManualItem extends ItemBase {
  kind: 'manual';
  /** Technique from this manual's stances featured on its cover. */
  highlightTechnique?: string;
  style: ManualStyle;
  /** Unique identifier for NPC manuals; deduplication key separate from the display name. */
  id?: string;
}

export interface ManualStyle {
  name: string;
  displayName?: Translatable;
  stances: ManualStance[];
}

export interface ManualStance {
  name: string;
  displayName?: Translatable;
  stance: string[];
  stanceRule?: StoredRule;
}

export interface CraftingItem extends ItemBase {
  kind: 'material';
}

export interface EquipmentSetBonus {
  name: string;
  /** Distinct equipped items count toward the cumulative reward thresholds. */
  requiredItems: string[];
  bonuses: { pieces: number; buff: Buff }[];
}

interface CombatEquipmentItemBase extends ItemBase {
  setBonus?: EquipmentSetBonus;
}

export interface ClothingItem extends CombatEquipmentItemBase {
  kind: 'clothing';
  charisma: number;
  /** Percentage increase to the charisma-derived bonus to companion aid. */
  companionCharismaScaling?: number;
  qiAbsorption?: number;
  masteryPoints?: number;
  stats: Partial<CombatStatsMap>;
  buffs?: { buff: Buff; buffStacks: Scaling }[];
}

export interface ClothingEnchantment extends Enchantment {
  itemKind: 'clothing';
  combatStats?: Partial<CombatStatsMap>;
  charisma?: number;
  masteryPoints?: number;
  qiAbsorption?: number;
  restoredDroplets?: number;
  buffs?: { buff: Buff; buffStacks: Scaling }[];
}

export interface TalismanItem extends CombatEquipmentItemBase {
  kind: 'talisman';
  combatStats?: Partial<CombatStatsMap>;
  charisma?: number;
  buffs: { buff: Buff; buffStacks: Scaling }[];
}

export interface TalismanEnchantment extends Enchantment {
  itemKind: 'talisman';
  combatStats: Partial<CombatStatsMap>;
  charisma?: number;
  buffs?: { buff: Buff; buffStacks: Scaling }[];
  restoredDroplets?: number;
}

export interface ArtefactItem extends CombatEquipmentItemBase {
  /** Optional presentation override. Omit to infer defaults from the executed effects. */
  vfx?: TechniqueVfx[];
  kind: 'artefact';
  /** Additional equipment slots while this artefact is equipped. */
  extraArtefactSlots?: number;
  combatStats?: Partial<CombatStatsMap>;
  charisma?: number;
  techniques: ArtefactTechnique[];
  buffs?: { buff: Buff; buffStacks: Scaling }[];
}

export interface ArtefactEnchantment extends Enchantment {
  itemKind: 'artefact';
  combatStats?: Partial<CombatStatsMap>;
  charisma?: number;
  buffs?: { buff: Buff; buffStacks: Scaling }[];
  restoredDroplets?: number;
}

export interface ArtefactTechnique {
  /** Optional presentation override. Individual effect overrides take precedence. */
  vfx?: TechniqueVfx[];
  icon: string;
  tooltip?: string;
  effects: TechniqueEffect[];
  i?: number;
}

export type PillKind =
  | 'combat'
  | 'crafting'
  | 'advancement'
  | 'consumable'
  | 'appearance_change'
  | 'stat_redistribution';

export const pillKindToName: { [key in PillKind]: string } = {
  combat: 'Combat Pill',
  crafting: 'Crafting Pill',
  advancement: 'Advancement Pill',
  consumable: 'Consumable Pill',
  appearance_change: 'Appearance Change Pill',
  stat_redistribution: 'Stat Redistribution Pill',
};

interface BasePillItem extends ItemBase {
  kind: 'pill';
  pillKind: PillKind;
}

export type PillItem =
  | CombatPillItem
  | CraftingPillItem
  | MiscPillItem
  | ConsumablePillItem
  | AppearanceChangePillItem
  | StatRedistributionPillItem;

export interface StatRedistributionPillItem extends BasePillItem {
  pillKind: 'stat_redistribution';
  lifespanCost: number;
  toxicity?: undefined;
}

export interface MiscPillItem extends BasePillItem {
  pillKind: 'advancement';
  toxicity?: undefined;
}

export interface AppearanceChangePillItem extends BasePillItem {
  pillKind: 'appearance_change';
  toxicity?: undefined;
}

export interface CombatPillItem extends BasePillItem {
  pillKind: 'combat';
  toxicity: number;
  effects: TechniqueEffect[];
  tooltip?: string; // Add optional tooltip field
  oncePerFight?: boolean;
}

export interface CraftingPillItem extends BasePillItem {
  pillKind: 'crafting';
  toxicity: number;
  effects: CraftingTechniqueEffect[];
  tooltip?: string;
}

export interface CraftingReagentItem extends ItemBase {
  kind: 'reagent';
  toxicity: number;
  effects: CraftingTechniqueEffect[];
  tooltip?: string;
  /** Highest recipe realm this reagent can improve, when it has a tier limit. */
  maximumRecipeRealm?: Realm;
}

export interface ConcoctionItem extends ItemBase {
  kind: 'concoction';
  effects: TechniqueEffect[];
  tooltip?: string; // Add optional tooltip field
}

export interface CombatItem extends ItemBase {
  kind: 'consumable';
  effects: TechniqueEffect[];
  tooltip?: string; // Add optional tooltip field
  affinity?: TechniqueElement;
}

export interface ConsumablePillItem extends BasePillItem {
  pillKind: 'consumable';
  max: number;
  /** Instead of fixed physical stats, choose one physical stat to increase on consumption. */
  physicalStatChoiceAmount?: number;
  /**
   * Optional shared consumption group. When set, the player can consume at most `groupCap`
   * pills total across every pill that names the same `consumptionGroup`, in addition to
   * each pill's individual `max` limit.
   */
  consumptionGroup?: string;
  /** Lifetime cap for the entire consumption group. Required when `consumptionGroup` is set. */
  groupCap?: number;
  physicalStats: Partial<Record<PhysicalStatistic, number>>; // number is amount increased
  socialStats: Partial<Record<SocialStatistic, number>>; // number is amount increased
  rawStats?: Partial<Record<CombatStatistic | CraftingStatistic, Scaling>>; // permanent combat/crafting stat bonuses
  /**
   * Optional flag effect: when consumed, iterates the flag value by `amount`.
   * The flag is used to track cumulative effects across multiple pill consumptions.
   */
  flagEffect?: {
    /** Key to search in the flags Record */
    flag: string;
    /** Value to iterate the flag by (can be negative for subtraction) */
    amount: number;
  };
  /** Optional tooltip to explain the pill's effects in the consumption dialogue */
  tooltip?: string;
  toxicity?: undefined;
}

export interface CraftingEquipmentItem extends ItemBase {
  stats: Partial<CraftingStatsMap>;
  buffs?: { buff: CraftingBuff; buffStacks: Scaling }[];
}

export interface CraftingEquipmentEnchantment extends Enchantment {
  itemKind: 'cauldron' | 'flame';
  stats: Partial<CraftingStatsMap>;
}

export interface CauldronItem extends CraftingEquipmentItem {
  kind: 'cauldron';
}

export interface FlameItem extends CraftingEquipmentItem {
  kind: 'flame';
}

export interface BreakthroughItem extends ItemBase {
  kind: 'breakthrough';
}

export interface BaseSpiritFruitItem extends ItemBase {
  kind: 'fruit';
  subKind: 'affinity' | 'lifespan';
}

export interface AffinityFruitItem extends BaseSpiritFruitItem {
  kind: 'fruit';
  subKind: 'affinity';
  amounts: Partial<Omit<Record<TechniqueElement, number>, 'none'>>;
  max: number;
}

export interface LifespanFruitItem extends BaseSpiritFruitItem {
  kind: 'fruit';
  subKind: 'lifespan';
  years: number;
}

export type SpiritFruitItem = AffinityFruitItem | LifespanFruitItem;

export interface RecuperationItem extends ItemBase {
  kind: 'recuperation';
}

export interface MountItem extends ItemBase {
  kind: 'mount';
  speed: number;
  charisma?: number;
  masteryPoints?: number;
  qiAbsorption?: number;
  combatStats?: Partial<CombatStatsMap>;
  customTransform?: string;
  explorationBonus?: number;
  buffs?: { buff: Buff; buffStacks: Scaling }[];
}

export interface ElixirItem extends ItemBase {
  kind: 'elixir';
  qi: number;
}

export interface FlareItem extends ItemBase {
  kind: 'flare';
}

export interface RecipeItem extends ItemBase {
  kind: 'recipe';

  baseItem: Item;
  perfectItem: Item;
  sublimeItem?: Item;

  /** Override the default perfection effect resolved from the perfectItem's
   *  ItemKind in recipePerfectionEffect. Use 'quality' on recipes that should
   *  reward perfect/sublime crafts with stronger items (quality tier bonus)
   *  instead of producing more copies. */
  perfectionEffectOverride?: 'none' | 'quality' | 'stacks';

  displayPerfect?: boolean;
  /** Displays the sublime result for the recipe. Takes precedence over displayPerfect. */
  displaySublime?: boolean;
  hideFromCompendium?: boolean;
  /** Require the manual crafting process even when instant crafting is unlocked. */
  disableInstantCraft?: boolean;
  /** Enables instant crafting after this progression flag has been set. */
  instantCraftUnlockFlag?: string;
  /** Replaces the normal base crafting duration after the specified flag is set. */
  baseDaysOverrideAfterFlag?: { flag: string; value: number };

  realmProgress: RealmProgress;
  difficulty: RecipeDifficulty;
  conditionEffectOverride?: RecipeConditionEffect;
  harmonyTypeOverride?: RecipeHarmonyType;

  ingredients: {
    item: Item;
    quantity: number;
  }[];

  craftComplete?: boolean;
  perfectCraftComplete?: boolean;
  sublimeCraftComplete?: boolean;
  craftNum?: number;
  perfectNum?: number;
  sublimeNum?: number;

  skipUpdateCraftedState?: boolean;
  basicCraftSkillOverride?: number;
  perfectCraftSkillOverride?: number;
  sublimeCraftSkillOverride?: number;

  basicBestResult?: number;
  perfectBestResult?: number;
  sublimeBestResult?: number;
  basicBestCompletion?: number;
  perfectBestCompletion?: number;
  sublimeBestCompletion?: number;

  /** Highest production stat recorded from a completed manual craft. */
  savedProduction?: number;

  isSublimeCraft?: boolean;
  /** Forces manual crafts to use a harmony and removes the basic craft option. */
  forceSublimeCrafting?: boolean;
  canOvercraft?: boolean;

  /** Scales the Completion and Perfection this recipe demands, on top of what
   *  its realm and difficulty already set. Use for recipes meant to be harder
   *  than their tier implies. Stacks with the harmony's complexity multiplier
   *  on a sublime craft. */
  complexityMultiplier?: number;

  /** Fixed starting stability for recipes with a restricted crafting window. */
  startingStability?: number;

  /** Set on the synthetic recipes built for the research vault's node glyphs.
   *  A sublime result inscribes the glyph for this harmony instead of producing
   *  an item, and the craft returns to the research screen. */
  researchGlyphHarmony?: RecipeHarmonyType;

  /** Set on the synthetic recipes built for a tournament's crafting rounds. The
   *  piece is judged against the opponent's score instead of entering the
   *  inventory, and the craft returns to the bracket. */
  tournamentPill?: TournamentPillId;

  /** A named quality mark this craft is scored against, shown as its own bar above
   *  Completion. Set from the crafting step when the craft comes out of an event, or
   *  baked into a synthetic recipe (the tournament's Judges bar). */
  customThreshold?: CraftCustomThreshold;
}

export interface CraftingTechniqueItem extends ItemBase {
  kind: 'action';
  technique: string;
}

export interface TransportSealItem extends ItemBase {
  kind: 'transport_seal';
  destination: string;
  omni?: boolean;
}

export interface EnchantmentItem extends ItemBase {
  kind: 'enchantment';
  targetKind: ItemKind;
  enchantmentKind: string;
}

export interface EnchantmentDesc {
  kind: string;
  rarity: Rarity;
}

export interface Enchantment {
  kind: string;
  realm: Realm;
  rarity: Rarity;
  itemKind: ItemKind;
  name: string;
  displayName?: Translatable;
}

export type EnchantmentMap<T extends Enchantment> = Record<Realm, Record<Rarity, T>>;

export interface MountEnchantment extends Enchantment {
  itemKind: 'mount';
  charisma?: number;
  speed?: number;
  masteryPoints?: number;
  qiAbsorption?: number;
  explorationBonus?: number;
  buffs?: { buff: Buff; buffStacks: Scaling }[];
}

export interface RegionMonsters {
  mob: EnemyEntity[];
  elite: EnemyEntity[];
  boss: EnemyEntity[];
}

export interface MysticalKeyItem extends ItemBase {
  kind: 'mystical_key';

  contentType: RegionContentType;
  rewardRarities: Rarity[];
  hasCorePedestal: boolean;

  difficulty: RealmProgress;
  factionCurses: string[];

  rewardPools: string[];

  overrideEncounterPool?: RegionMonsters;
  /**
   * Optional id of a `MysticalRegionDefinition` registered via
   * `modAPI.actions.addMysticalRegionDefinition`. When set, the definition's
   * `encounterPool`, `factionCurses`, and `eventSteps` override the key's
   * own defaults. Used by mods to add NEW mystical regions that the player
   * can visit via this key.
   */
  overrideRegion?: string;
}

export interface Encounter {
  rarity: Rarity;
  enemies: EnemyEntity[];
}

export interface RewardPool {
  attunementPools?: RewardPool[];
  rarity: Rarity;
  name: string;
  displayName?: Translatable;
  rewards: {
    rarity: Rarity;
    item: ItemDesc;
  }[];
}

export interface CondensationArtItem extends ItemBase {
  kind: 'condensation_art';
  realm: 'qiCondensation';
  hideRealmTier: true;

  /** Short display name for the art without the trailing "Art" suffix (e.g. "The Distilling Furnace"). Used as the breakthrough name. */
  artName: string;

  patternBg: string;
  patternOpacity: number;

  maxDroplets: number;
  restoredDroplets?: number;

  statChange: Partial<Record<PhysicalStatistic, number>>;
  socialStatsChange?: Partial<Record<SocialStatistic, number>>;

  combatBuffs?: { buff: Buff; buffStacks: Scaling }[];
  craftingBuffs?: { buff: CraftingBuff; buffStacks: Scaling }[];

  lifespanMult?: number;
  charismaMult?: number;

  showCondition?: string;
}

export interface CondensationArtEnchantment extends Enchantment {
  itemKind: 'condensation_art';
  condenseEfficiency?: number;
  maxDroplets?: number;
  charisma?: number;
  qiAbsorption?: number;
  masteryPoints?: number;
  speed?: number;
  restoredDroplets?: number;
  combatStats?: Partial<CombatStatsMap>;
}

export type FormationKind = 'qiDensity';

export type FormationItem = QiDensityFormationItem;

interface FormationItemBase extends ItemBase {
  kind: 'formation';
  subkind: FormationKind;
}

export interface QiDensityFormationItem extends FormationItemBase {
  subkind: 'qiDensity';
  qi: number;
  buffs: Buff[];
  moneyCost: number;
}

// Base interface with common properties for all pillar shard types
export interface PillarShardVariant {
  title: string;
  displayName?: Translatable;
  icon: string;

  physicalStats?: Partial<Record<PhysicalStatistic, number>>;
  socialStats?: Partial<Record<SocialStatistic, number>>;
  combatBuffs?: { buff: Buff; buffStacks: Scaling }[];
  craftingBuffs?: { buff: CraftingBuff; buffStacks: Scaling }[];
  dropletRegen?: number;
  maxDroplets?: number;
}

export interface PillarShardItem extends ItemBase {
  kind: 'pillar_shard';
  tooltip?: Translatable;
  maxInstances?: number;

  delveRoomConfig?: DelveRoomConfig;

  // Variant system - array with at least one variant
  // Fixed shards have single variant, selectable shards have multiple
  variants?: PillarShardVariant[];

  stability?: number;

  // Portal mechanic: entrance collects beams from bottom, exit emits from top
  // The variant index determines the portal channel (entrance index N connects to exit index N)
  portal?: {
    type: 'entrance' | 'exit';
  };

  inputs?: {
    left?: number;
    right?: number;
    bottom?: number;
    top?: number;
  };
  /** When true, the shard activates when any single input is satisfied (OR logic). */
  anyInputSuffices?: boolean;
  output?: {
    mode: 'flat' | 'multiply' | 'add';
    left: number;
    top: number;
    right: number;
    bottom: number;
  };
}

export interface TrophyItem extends ItemBase {
  kind: 'trophy';
  hint: string;
  achievementID: string;
}

export interface BlueprintItem extends ItemBase {
  kind: 'blueprint';
  room: Room;
}

export interface AttunementGemItem extends ItemBase {
  kind: 'attunement_gem';
  attunementGem: true;
}

export interface MiscItem extends ItemBase {
  kind: 'misc';
  combine?: { amount: number; result: ItemDesc };
}

export interface TokenItem extends ItemBase {
  kind: 'token';
}

export interface UpgradeItem extends ItemBase {
  kind: 'upgrade';
}

export interface UncutStonePool {
  fallback: Item[];
  items: Item[];
}

export interface LifeEssenceItem extends ItemBase {
  kind: 'life_essence';
  /** Signature colour for UI (rings, slot borders, picker tints). Hex string. */
  color: string;
  thresholds: {
    level: number;
    buffs: Buff[];
    techniques: Technique[];
  }[];
}

export interface PillarPatternItem extends ItemBase {
  kind: 'pillar_pattern';
  shards: {
    name: string;
    pos: { x: number; y: number; rotation: number };
    overrideInput?: { top?: number; bottom?: number; left?: number; right?: number };
  }[];
}

/** Describes the enemy modifier and reward scaling applied during a local map run. */
export interface LocalMapModifier {
  /** Display name shown in the UI (e.g. "Bulwark", "Frenzied"). */
  name: string;
  displayName?: Translatable;
  /** Yield multiplier applied to drops and shards. */
  yieldMult: number;
  /** HP stat multiplier bonus added to the enemy's base. */
  hpBonus: number;
  /** Power stat multiplier bonus added to the enemy's base. */
  powerBonus: number;
  /** Pool of buffs to draw from. A random subset is applied to each enemy. */
  buffPool: Buff[];
  /** Minimum number of buffs selected from the pool. */
  minBuffs: number;
  /** Maximum number of buffs selected from the pool. */
  maxBuffs: number;
}

export interface LocalMapItem extends ItemBase {
  kind: 'local_map';
  /** The cultivation realm this map applies to (must match the location's realm). */
  realm: Realm;
  /** Number of sequential fights triggered when this map is used. */
  encounterCount: { min: number; max: number };
  /**
   * If present, enemies are modified and drop rates are scaled.
   * Absent on standard/scout maps — plain fights, no modifiers.
   */
  modifier?: LocalMapModifier;
}
