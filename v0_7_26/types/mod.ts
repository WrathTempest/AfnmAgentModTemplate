import type { PhysicalStatDefinition } from './physicalStatDefinition';
import type React from 'react';
import type { ForgedStatDefinition, ForgedStatPath } from './forgeThreshold';
import type { SvgIconProps } from '@mui/material';
import type { TechniqueVfx } from './vfx';
import type { CharacterRequestEncounter } from './CharacterRequestEncounter';
import type { CharacterCraftingEncounter } from './CharacterCraftingEncounter';
import type { QuestionAnswer } from './QuestionAnswer';
import type { AuctionItemDef, AuctionItem } from './auction';
import type { Background, StartingTreasure } from './background';
import type { Breakthrough } from './breakthrough';
import type { Buff } from './buff';
import type { BreakthroughState } from './breakthrough';
import type { CalendarEvent } from './calendar';
import type {
  Character,
  CharacterDefinition,
  CharacterRelationship,
  CharacterRelationshipDefinition,
  CharacterState,
  CompanionCharacterDefinition,
  GiftCharacterInteraction,
} from './character';
import type { CraftingTechnique, CraftingRecipeStats } from './craftingTechnique';
import type { RecipeConditionEffect } from './crafting';
import type { Destiny } from './destiny';
import type { EntityImage } from './entityImage';
import type {
  BattleLength,
  AutoUseItem,
  CombatEntity,
  CraftingEntity,
  EnemyDifficulty,
  EnemyEntity,
  PlayerEntity,
} from './entity';
import type {
  AddItemStep,
  AddMultipleItemStep,
  AuctionStep,
  CombatStep,
  CraftingStep,
  DropItemStep,
  DualCultivationStep,
  EventStep,
  FightCharacterStep,
  GameEvent,
  StoneCuttingStep,
  TournamentConfig,
  TournamentRewardTier,
  TournamentStep,
  TriggeredEvent,
} from './event';
import type { Guild } from './guild';
import type { Crop } from './herbField';
import type {
  Enchantment,
  EnchantmentDesc,
  HarmonyAugment,
  Item,
  ItemDesc,
  ManualItem,
  RecipeItem,
  UncutStonePool,
} from './item';
import type {
  CompressionAltarBuilding,
  ConditionalLink,
  ExplorationLink,
  GameLocation,
  LocationBuilding,
  LocationEnemy,
  LocationEvent,
  LocationMapEvent,
  SectMission,
  CraftingMission,
} from './location';
import type { ExpeditionTiles } from './expedition';
import type { Rarity } from './rarity';
import type { MineChamber } from './mine';
import type { MineConfig } from './mineConfig';
import type { Quest } from './quest';
import type { Realm, RealmProgress } from './realm';
import type {
  CraftingStatistic,
  PhysicalStatistic,
  PhysicalStatEffect,
  ForgedPhysicalStats,
  ReputationTier,
  Scaling,
} from './stat';
import type {
  KnownTechnique,
  Technique,
  TechniqueMastery,
  TechniqueMasteryKindMap,
  TechniqueMasteryRarityMap,
} from './technique';
import type { IntimateTechnique } from './dualCultivation';
import type {
  CraftingTechniqueMasteryRarityMap,
  KnownCraftingTechnique,
} from './craftingTechnique';
import type { FallenStar } from './fallenStar';
import type { Room } from './house';
import type { Blessing, MysticalRegionDefinition } from './mysticalRegion';
import type { SoulShardDelveConfig } from './soulShardDelve';
import type { WorldAspect } from './worldAspect';
import type { LifeForm, LifeFormImages } from './life';
import type { CraftingResult, CraftingState, ProgressState } from './craftingState';
import type { CraftingTechniqueCondition } from './craftingBuff';
import type { CraftingCondition, HarmonyTypeConfig, RecipeHarmonyType } from './crafting';
import type { ItemKind } from './item';
import type { InventoryActionGroup, InventoryItemActions } from './inventoryActions';
import type {
  GameFlowBindingProps,
  InventoryFilters,
  ItemSelectionFlow,
  VirtualInventoryGridProps,
} from './inventoryHelpers';
import type { SoundEffectName } from './audio';
import type { ScreenEffectType } from './ScreenEffectType';
import type {
  RootState,
  CharactersState,
  InventoryState,
  FallenStarState,
  CombatState,
  InventoryItemState,
} from './reduxState';
import type {
  GameDialogFC,
  GameButtonExoticFC,
  GameIconButtonExoticFC,
  MemoBackgroundImageFC,
  GameTooltipFC,
  GameTooltipBoxFC,
  TooltipLineFC,
  ItemComponentFC,
  PlayerComponentFC,
  ItemTooltipProps,
  ItemTooltipWithLocationProps,
  ItemHeaderComponentProps,
  BuffTooltipProps,
  ArtefactTooltipProps,
  ArtefactEnchantmentTooltipProps,
  ArtefactTechniqueTooltipProps,
  AuctionAbilityTooltipProps,
  AuctionResourceTooltipProps,
  BackgroundTooltipProps,
  BlueprintTooltipProps,
  CharacterTooltipProps,
  ClothingTooltipProps,
  ClothingEnchantmentTooltipProps,
  CombatConsumableTooltipProps,
  ConcoctionTooltipProps,
  CondensationArtTooltipProps,
  CondensationArtEnchantmentTooltipProps,
  CraftingActionItemTooltipProps,
  CraftingBuffTooltipProps,
  CraftingConditionTooltipProps,
  CraftingEquipmentTooltipProps,
  CraftingEquipmentEnchantmentTooltipProps,
  CraftingReagentTooltipProps,
  CraftingTechniqueTooltipProps,
  CraftingTechniqueMasteryTooltipProps,
  CropTooltipProps,
  DestinyTooltipProps,
  DeviceTooltipProps,
  ElixirTooltipProps,
  EnchantmentItemTooltipProps,
  FruitTooltipProps,
  IntimateResourceTooltipProps,
  IntimateTechniqueTooltipProps,
  IntimateTraitTooltipProps,
  LifeEssenceTooltipProps,
  LocalMapTooltipProps,
  ManualTooltipProps,
  MountTooltipProps,
  MountEnchantmentTooltipProps,
  MysticalKeyTooltipProps,
  OreExtractorTooltipProps,
  PillTooltipProps,
  PillarPatternTooltipProps,
  PillarShardTooltipProps,
  QiDensityFormationTooltipProps,
  RecipeConditionEffectTooltipProps,
  TalismanTooltipProps,
  TalismanEnchantmentTooltipProps,
  TechniqueTooltipProps,
  TechniqueCrystalTooltipProps,
  TechniqueItemTooltipProps,
  TechniqueMasteryTooltipProps,
  TechniqueShardTooltipProps,
  RecipesComponentProps,
  RecipeRowProps,
  RecipeDetailsProps,
  RecipeIngredientsProps,
  RecipeCraftingBuffsProps,
  RecipeResultColumnsProps,
  RecipeCraftButtonsProps,
  RecipePinButtonProps,
  RecipeFiltersProps,
} from './components';
import type { PuppetType } from './trainingGround';
import type { TechniqueElement } from './element';
import type { AlternativeStart } from './alternativeStart';
import type { Tutorial } from './tutorial';
import type { Sex } from './entity';
import type { DamageType } from './DamageType';
import type { CoreFormationAltarStats } from './coreFormationAltarStats';
import { AvatarEffectShader } from './avatarEffects';
import type { Translatable, TranslatableString } from './translatable';
import type { BackupFileInfo } from './electron';
import type { KeybindingDefinition, RegisteredKeybind } from './keybindings';
import { ScreenType } from './GameScreen';
import type { CurrentCombatState, CombatLogEntry, RoundStep } from './combat';

interface CombatAssessmentMeasurement {
  raw: number;
  health: number;
  barrier: number;
  temporaryHealth: number;
  layerIncoming: {
    weakness: number;
    defense: number;
    protection: number;
    damageReduction: number;
    interceptors: number;
    guardians: number;
    barrierAbsorbed: number;
    temporaryHealthAbsorbed: number;
    healing: number;
  };
  mitigation: {
    weakness: number;
    defense: number;
    protection: number;
    damageReduction: number;
    interceptors: number;
    guardians: number;
  };
  type: DamageType | undefined;
}

export type SkipDialogueMode = 'flash' | 'silent';
export type Sexuality = 'straight' | 'gay' | 'bisexual';

export interface GameSettingsProps {
  appendLegacyPlayerImages: boolean;
  setAppendLegacyPlayerImages: (value: boolean) => void;
  enableStancePreview: boolean;
  setEnableStancePreview: (value: boolean) => void;
  disableIsometricCombat?: boolean;
  disableCombatRecording?: boolean;
  setDisableIsometricCombat?: (value: boolean) => void;
  setDisableCombatRecording?: (value: boolean) => void;
  removeCombatNumbers: boolean;
  setRemoveCombatNumbers: (value: boolean) => void;
  fastRewardAnimations: boolean;
  setFastRewardAnimations: (value: boolean) => void;
  showCraftingRawNumbers: boolean;
  setShowCraftingRawNumbers: (value: boolean) => void;
  skipSeenDialogue: boolean;
  setSkipSeenDialogue: (value: boolean) => void;
  skipDialogueMode: SkipDialogueMode;
  setSkipDialogueMode: (value: SkipDialogueMode) => void;
  skipAllDialogue: boolean;
  setSkipAllDialogue: (value: boolean) => void;
  hideEmptySlotWarnings: boolean;
  setHideEmptySlotWarnings: (value: boolean) => void;
  pauseAutoBattleOnLowHealth: boolean;
  setPauseAutoBattleOnLowHealth: (value: boolean) => void;
  sexuality: Sexuality;
  setSexuality: (value: Sexuality) => void;
  eventHistoryLimit: number;
  setEventHistoryLimit: (value: number) => void;
  tooltipLockTimeMs: number;
  setTooltipLockTimeMs: (value: number) => void;
  combatZoom: number;
  setCombatZoom: (value: number) => void;
  locationBuildingIconScale?: number;
  setLocationBuildingIconScale?: (value: number) => void;
  vfxScale: number;
  setVfxScale: (value: number) => void;
  rightClickTravelEnabled: boolean;
  setRightClickTravelEnabled: (value: boolean) => void;
  hideBugReportButton: boolean;
  setHideBugReportButton: (value: boolean) => void;
  hideCombatAvatars: boolean;
  setHideCombatAvatars: (value: boolean) => void;
  confirmUnlockDelayMs: number;
  setConfirmUnlockDelayMs: (value: number) => void;
  useScientificNotation: boolean;
  setUseScientificNotation: (value: boolean) => void;
}

/**
 * Where injected content is placed relative to the matched element.
 *
 * Sibling insertions:
 *   'before'          inserted as a sibling immediately before the target
 *   'after'           inserted as a sibling immediately after the target (default)
 *
 * Child insertions:
 *   'prependChild'    inserted as the first child inside the target
 *   'appendChild'     inserted as the last child inside the target
 *   { insertAt: N }   inserted as the Nth child inside the target (0-based)
 *
 * Overlay:
 *   'overlay'         absolutely positioned layer covering the target (target gets position:relative if needed)
 *
 * Structural replacements (use with care on React-rendered elements):
 *   'replaceContents' clears the target's children and renders content inside the target
 *   'replaceElement'  removes the target entirely and renders content in its place
 *   'wrapElement'     target becomes a DOM child of the content's outermost element (e.g. a border div wraps around target)
 *   'wrapContents'    target's existing children are moved inside the content's outermost element, which is then appended to target
 */
export type InjectPlacement =
  | 'before'
  | 'after'
  | 'prependChild'
  | 'appendChild'
  | 'overlay'
  | 'replaceContents'
  | 'replaceElement'
  | 'wrapElement'
  | 'wrapContents'
  | { insertAt: number };

export interface NewGameIntent {
  items: ItemDesc[];
  techniques: string[];
  recipes: string[];
  destinies: string[];
  quests: string[];
  money: number;
  favour: number;
  flags: Record<string, number>;
  player: PlayerEntity;
  craftingActions: string[];
}

/**
 * Sprite images for a custom player character.
 * All images should be strings (either mod:// URLs for mod assets, or data: URLs).
 *
 * @deprecated Use `EntityImage` (the `image` field on `PlayerSprite`) instead.
 * This `base`-keyed pose pack is kept only for backwards compatibility.
 */
export interface PlayerSpriteImages {
  /** Base/idle image shown in most UI contexts */
  base: string;
  /** Image shown when using aggressive stance techniques */
  aggressive: string;
  /** Image shown when using defensive stance techniques */
  defensive: string;
  /** Image shown when the player is hit */
  hit: string;
  /** Image shown when using offensive stance techniques */
  offensive: string;
  /** Image shown when using support stance techniques */
  support: string;
  /** Image shown when using utility stance techniques */
  utility: string;
  /** Image shown during crafting support technique */
  craftingSupport?: string;
  /** Image shown during crafting stabilize technique */
  craftingStabilize?: string;
  /** Image shown during crafting refine technique */
  craftingRefine?: string;
  /** Image shown during crafting fusion technique */
  craftingFusion?: string;
}

/**
 * A conditional pose pack for a player sprite. The first variant whose
 * `condition` evaluates to a non-zero value (or which has no condition) is
 * used; otherwise the sprite's base `sprites` pack is used.
 *
 * @deprecated Use `EntityImage` variants (the `image.variants` field on
 * `PlayerSprite`) instead.
 */
export interface PlayerSpriteVariant {
  /** Optional human-readable label, e.g. 'Wounded' or 'Eclipse'. */
  name?: string;
  /**
   * Expression evaluated against the merged context of current game flags and
   * the local state for the surface that's rendering the sprite. When the
   * result is non-zero, this variant is used. Omit, or leave empty, for an
   * always-active variant, useful as a catch-all after other conditional
   * variants.
   *
   * Local variables available depend on where the sprite is rendered:
   *   - In combat: every key from `getVariablesFromEntity(playerState)`
   *     (e.g. `hp`, `maxhp`, `barrier`, `maxbarrier`, `toxicity`,
   *     `power`, every buff name and flag, etc.).
   *   - In crafting: every key from `getVariablesFromCraftingEntity(...)`
   *     (e.g. `pool`, `maxpool`, `control`, `intensity`, `completion`,
   *     `perfection`, `stability`, etc.).
   *   - On other surfaces: the surface's own local state (e.g. auction
   *     `funds`/`inBidding`, dual cultivation `energy`/`satisfaction`,
   *     jade cutting `abilityPower`).
   *
   * Local variables override flags on collision so a flag named `hp` cannot
   * mask the combat-entity `hp`.
   */
  condition?: string;
  /** The pose pack to use when this variant is active. */
  sprites: PlayerSpriteImages;
}

/**
 * A custom player sprite that can be selected during character creation.
 */
export interface PlayerSprite {
  /** Unique identifier for this sprite */
  id: string;
  /** Display name shown in character creation */
  name: string;
  /** Which gender this sprite is available for: 'male', 'female', or 'both' */
  gender: Sex | 'both';
  /**
   * The sprite's imagery as a unified `EntityImage`: the base pose slots inline
   * (`idle`, `hit`, `support`, ...) plus optional conditional `variants`. This
   * is the preferred format; provide this instead of `sprites`/`variants`.
   */
  image?: EntityImage;
  /**
   * The default sprite images for different poses/situations.
   *
   * @deprecated Provide `image` (an `EntityImage`) instead.
   */
  sprites?: PlayerSpriteImages;
  /**
   * Optional conditional pose packs. The first variant whose `condition`
   * evaluates to a non-zero value replaces `sprites` for the player.
   *
   * @deprecated Use `image.variants` instead.
   */
  variants?: PlayerSpriteVariant[];
}

export interface ModMetadata {
  name: string;
  version: string;
  description: string;
  author: { name: string };
  /** The game version this mod was compiled against. Set this to GAME_VERSION imported from afnm-types. */
  gameVersion?: string;
}

export interface ModReduxAPI {
  /**
   * Whether a save file is currently loaded. Use this to gate save-specific settings.
   * When false, useSelector will log errors and return undefined — use api.hasSave
   * to show global settings only (e.g. difficulty presets) vs save-specific settings
   * (e.g. per-save toggles that read/write to the Redux store).
   */
  hasSave: boolean;

  /**
   * Hook to access the Redux store state. Works like React Redux's useSelector.
   * Only works when hasSave is true — logs a console error and returns undefined otherwise.
   * @param selector - Function that extracts data from the RootState
   * @returns The selected data from the store
   * @example
   * const playerRealm = useSelector((state) => state.player.realm);
   * const inventory = useSelector((state) => state.inventory.items);
   */
  useSelector: <TSelected>(selector: (state: RootState) => TSelected) => TSelected;

  /**
   * Resolve an owned item variant to the actions shown by the Spatial Ring.
   * Call during render and use the current buttons. The game opens their follow-up dialogs.
   * An item that has left the ring returns an empty group list.
   */
  useItemActions: (item: ItemDesc) => InventoryItemActions;

  /**
   * Hook to access game flags used for tracking quest progress and game state.
   * @returns Object containing flags map and serialized JSON representation
   * @example
   * const { flags, flagsJSON } = useGameFlags();
   * const questProgress = flags['main_quest_stage'] || 0;
   */
  useGameFlags: () => { flags: Record<string, number>; flagsJSON: string };

  /**
   * Hook to get a function for playing sound effects.
   * @returns Function that plays a sound effect by name
   * @example
   * const playSfx = usePlaySfx();
   * playSfx('Select');
   */
  usePlaySfx: () => (name: SoundEffectName) => void;

  /**
   * Hook to register keyboard shortcuts
   * @param priority - Higher numbers fully override lower numbers. Use 0 unless you have a specific reason to override other mods or base game keybindings.
   * @param binding - Map of key names to callback functions
   * @param disableSpaceOverride - If true, spacebar won't be overridden to map to Enter
   * @param keyContext - Optional context string to group related keybindings (e.g. 'inventory', 'combat')
   * @example
   * useKeybinding(10, {
   *   'Escape': () => closeDialog(),
   *   'Enter': () => confirmAction(),
   *   'i': () => openInventory()
   * });
   */
  useKeybinding: (
    priority: number,
    binding: Record<string, () => void> | undefined,
    disableSpaceOverride?: boolean,
    keyContext?: string,
  ) => void;

  /**
   * Hook to access game settings/preferences.
   * These are player-configured preferences like sexuality, combat display options, etc.
   * @returns Object containing game settings and their setters
   * @example
   * const settings = useGameSettings();
   * if (settings.sexuality === 'gay') { // Handle same-sex scenes }
   */
  useGameSettings: () => GameSettingsProps;

  actions: {
    /**
     * Navigate to a different game screen.
     * @param screen - Screen identifier (e.g., 'location', 'market', 'auction')
     * @example
     * setScreen('my_mod_custom_screen');
     */
    setScreen: (screen: string) => void;

    /**
     * Set or update a game flag value.
     * @param flag - Flag identifier (e.g., 'quest_started', 'boss_defeated')
     * @param value - Numeric value to set (typically 0/1 for booleans, or progress counters)
     * @example
     * setFlag('tutorial_complete', 1);
     * setFlag('quest_stage', 3);
     */
    setFlag: (flag: string, value: number) => void;

    /**
     * Store custom mod-specific data in save file.
     * @param modName - Name of your mod (for namespacing)
     * @param key - Data key identifier
     * @param data - Any JSON-serializable data
     * @example
     * setModData('myMod', 'customNPC_affinity', { npcId: 'elder_li', value: 75 });
     */
    setModData: (modName: string, key: string, data: unknown) => void;

    /**
     * Remove a key from mod-specific data stored in save file.
     * @param modName - Name of your mod (for namespacing)
     * @param key - Data key identifier to remove
     * @example
     * removeModData('myMod', 'customNPC_affinity');
     */
    removeModData: (modName: string, key: string) => void;

    /**
     * Move player to a different location on the world map.
     * @param location - Location key from the locations data
     * @example
     * setLocation('Liang Tiao Village');
     * setLocation('Shen Henda City');
     */
    setLocation: (location: string) => void;

    /**
     * Set the world map's viewport (pan/zoom). Only works if the world map is currently loaded
     *
     * @param viewport - Viewport with x/y translation and zoom.
     * @param duration - The duration to animate the transition over. Omit to have it instantly jump. Recommended to be about 500ms.
     * @example
     *
     * // Set a specific viewport, animated over 500 milliseconds
     * setMapViewport({ x: 0, y: 0, zoom: 1 }, 500);
     */
    setMapViewport: (viewport: { x: number; y: number; zoom: number }, duration?: number) => void;

    /**
     * Update player entity stats and attributes.
     * @param player - Player entity with properties to update
     * @example
     * updatePlayer(newPlayer);
     */
    updatePlayer: (player: PlayerEntity) => void;

    /**
     * Advance the game calendar by specified days.
     * @param days - Number of days to advance
     * @example
     * advanceDays(7); // Skip one week
     * advanceDays(30); // Skip one month
     */
    advanceDays: (days: number) => void;

    /**
     * Add a quest to the player's quest log.
     * @param quest - Quest identifier key
     * @example
     * addQuest('Burning Bridges');
     * addQuest('Shadow Cloak');
     */
    addQuest: (quest: string) => void;

    /**
     * Add an item to player inventory.
     * @param item - Item descriptor with name and optional properties
     * @example
     * addItem({ name: 'Spirit Core (III)', count: 10 });
     * addItem({ name: 'Nine Mountain Hammer', count: 1, quality: 5 });
     */
    addItem: (item: ItemDesc) => void;

    /** Toggle the inventory favourite for the variant identified by getItemKey. */
    toggleFavoriteItem: (itemKey: string) => void;
    getItemKey: (item: ItemDesc) => string;
    /** Open the native action panel. Returns false if the item is unavailable. */
    inspectItem: (item: ItemDesc) => boolean;
    advanceTutorial: (event?: string) => void;

    /**
     * Remove items from player inventory.
     * @param itemName - Name of the item to remove
     * @param count - Number of items to remove
     * @example
     * removeItem('Spirit Core (I)', 5);
     * removeItem('Healing Pill (III)', 1);
     */
    removeItem: (itemName: string, count: number) => void;

    /**
     * Teach the player a crafting recipe.
     * @param item - Item name that the recipe produces
     * @example
     * learnRecipe('Healing Pill (III) Recipe');
     */
    learnRecipe: (item: string) => void;

    /**
     * Teach the player a combat technique.
     * @param technique - Technique identifier key
     * @example
     * learnTechnique('Gale Blast');
     * learnTechnique('Advancing Fist');
     */
    learnTechnique: (technique: string) => void;

    /**
     * Teach the player a crafting action/technique.
     * @param action - Crafting action identifier
     * @example
     * learnCraftingAction('Toxic Fusion');
     * learnCraftingAction('Gentle Repair');
     */
    learnCraftingAction: (action: string) => void;

    /**
     * Modify player's spirit stones.
     * @param amount - Amount to add (positive) or subtract (negative)
     * @example
     * changeMoney(100); // Add 100 spirit stones
     * changeMoney(-50); // Remove 50 spirit stones
     */
    changeMoney: (amount: number) => void;

    /**
     * Modify player's qi.
     * @param amount - Amount to add (positive) or subtract (negative)
     * @example
     * changeQi(50); // Restore 50 qi
     * changeQi(-20); // Consume 20 qi
     */
    changeQi: (amount: number) => void;

    /**
     * Modify sect favour.
     * @param amount - Amount to add (positive) or subtract (negative)
     * @example
     * changeFavour(10); // Gain 10 favour
     * changeFavour(-5); // Lose 5 favour
     */
    changeFavour: (amount: number) => void;

    /**
     * Start a game event.
     *
     * No-ops if an event is already active (it will not overwrite the running
     * one). Returns whether the event actually started so you can react.
     * @param event - Event configuration with steps
     * @returns `true` if the event started, `false` if one was already active
     * @example
     * startEvent({ location: "Liang Tiao Village", steps: [{ type: 'text', text: 'Welcome!' }] });
     */
    startEvent: (event: GameEvent) => boolean;

    /**
     * Initiate combat encounter.
     * @param enemies - Array of enemy entities to fight
     * @param playerBuffs - Buffs to apply to player at combat start
     * @param locationBackgroundOverride - Optional custom background for combat
     * @example
     * startCombat([ratascar], []);
     * startCombat([boss], [strengthBuff], { backgroundImage: 'boss_arena.png', screenEffect: 'mist' });
     */
    startCombat: (
      enemies: EnemyEntity[],
      playerBuffs: Buff[],
      locationBackgroundOverride?: {
        backgroundImage: string;
        screenEffect: ScreenEffectType;
      },
    ) => void;

    /**
     * Execute a crafting technique during an active crafting session.
     * Has the same effect as clicking the technique button in the crafting UI.
     * Should only be called while a crafting session is active.
     * @param technique - The fully resolved CraftingTechnique to execute
     * @example
     * const technique = api.craftingTechniqueFromKnown(knownTechnique);
     * executeCraftingTechnique(technique);
     */
    executeCraftingTechnique: (technique: CraftingTechnique) => void;

    /**
     * Preview the result of executing a crafting technique without modifying game state.
     * Deep-clones the provided CraftingState, runs the technique on the copy, and returns
     * the resulting CraftingState. No Redux actions are dispatched.
     * @param technique - The fully resolved CraftingTechnique to preview
     * @param state - The current CraftingState (e.g. from useSelector(s => s.crafting))
     * @returns A new CraftingState reflecting the outcome of executing the technique
     * @example
     * const craftingState = api.useSelector(state => state.crafting);
     * const technique = api.craftingTechniqueFromKnown(knownTechnique);
     * const preview = previewCraftingTechnique(technique, craftingState);
     * console.log('Completion after:', preview.progressState?.completion);
     */
    previewCraftingTechnique: (technique: CraftingTechnique, state: CraftingState) => CraftingState;
  };
  components: {
    GameDialog: GameDialogFC;
    GameButton: GameButtonExoticFC;
    GameIconButton: GameIconButtonExoticFC;
    BackgroundImage: MemoBackgroundImageFC;
    PlayerComponent: PlayerComponentFC;
    GameTooltip: GameTooltipFC;
    GameTooltipBox: GameTooltipBoxFC;
    TooltipLine: TooltipLineFC;
    /**
     * The built-in childhood-background glyph component. A custom glyph can
     * also be passed directly to `actions.addChildBackground`.
     */
    ChildhoodIcon: React.ComponentType<SvgIconProps & { name: string }>;
    /** Existing childhood glyph artwork, keyed by its built-in background name. */
    childhoodGlyphs: Record<string, React.ReactNode>;
    /** Physical-stat glyph components keyed by physical statistic. */
    physicalStatToIcon: Record<PhysicalStatistic, React.ComponentType<SvgIconProps>>;
    /**
     * Renders an item as the inventory-grid cell with its rarity border, stack
     * count, equipped / known / maxed overlays and harmonisation preview.
     * Used everywhere items are shown in lists so a mod's custom inventory UI
     * can match the look of the built-in ones.
     */
    ItemComponent: ItemComponentFC;
    InventoryActions: React.ComponentType<{ groups: InventoryActionGroup[] }>;
    VirtualInventoryGrid: React.ComponentType<VirtualInventoryGridProps>;
    /** Mount the itemSelectionFlow inside the dialog that owns the picker. */
    GameFlowBinding: React.ComponentType<GameFlowBindingProps>;
    /**
     * Every tooltip variant the game itself uses, exposed so mods can compose
     * the same popups the built-in UI does without rebuilding them from
     * `GameTooltip` + `GameTooltipBox` + `TooltipLine`. Each entry accepts the
     * same props as its in-game counterpart.
     */
    tooltips: {
      ItemTooltip: React.ComponentType<ItemTooltipProps>;
      ItemTooltipWithLocation: React.ComponentType<ItemTooltipWithLocationProps>;
      ItemHeaderComponent: React.ComponentType<ItemHeaderComponentProps>;
      BuffTooltip: React.ComponentType<BuffTooltipProps>;
      ArtefactTooltip: React.ComponentType<ArtefactTooltipProps>;
      ArtefactEnchantmentTooltip: React.ComponentType<ArtefactEnchantmentTooltipProps>;
      ArtefactTechniqueTooltip: React.ComponentType<ArtefactTechniqueTooltipProps>;
      AuctionAbilityTooltip: React.ComponentType<AuctionAbilityTooltipProps>;
      AuctionResourceTooltip: React.ComponentType<AuctionResourceTooltipProps>;
      BackgroundTooltip: React.ComponentType<BackgroundTooltipProps>;
      BlueprintTooltip: React.ComponentType<BlueprintTooltipProps>;
      CharacterTooltip: React.ComponentType<CharacterTooltipProps>;
      ClothingTooltip: React.ComponentType<ClothingTooltipProps>;
      ClothingEnchantmentTooltip: React.ComponentType<ClothingEnchantmentTooltipProps>;
      CombatConsumableTooltip: React.ComponentType<CombatConsumableTooltipProps>;
      ConcoctionTooltip: React.ComponentType<ConcoctionTooltipProps>;
      CondensationArtTooltip: React.ComponentType<CondensationArtTooltipProps>;
      CondensationArtEnchantmentTooltip: React.ComponentType<CondensationArtEnchantmentTooltipProps>;
      CraftingActionItemTooltip: React.ComponentType<CraftingActionItemTooltipProps>;
      CraftingBuffTooltip: React.ComponentType<CraftingBuffTooltipProps>;
      CraftingConditionTooltip: React.ComponentType<CraftingConditionTooltipProps>;
      CraftingEquipmentTooltip: React.ComponentType<CraftingEquipmentTooltipProps>;
      CraftingEquipmentEnchantmentTooltip: React.ComponentType<CraftingEquipmentEnchantmentTooltipProps>;
      CraftingReagentTooltip: React.ComponentType<CraftingReagentTooltipProps>;
      CraftingTechniqueTooltip: React.ComponentType<CraftingTechniqueTooltipProps>;
      CraftingTechniqueMasteryTooltip: React.ComponentType<CraftingTechniqueMasteryTooltipProps>;
      CropTooltip: React.ComponentType<CropTooltipProps>;
      DestinyTooltip: React.ComponentType<DestinyTooltipProps>;
      DeviceTooltip: React.ComponentType<DeviceTooltipProps>;
      ElixirTooltip: React.ComponentType<ElixirTooltipProps>;
      EnchantmentItemTooltip: React.ComponentType<EnchantmentItemTooltipProps>;
      FruitTooltip: React.ComponentType<FruitTooltipProps>;
      IntimateResourceTooltip: React.ComponentType<IntimateResourceTooltipProps>;
      IntimateTechniqueTooltip: React.ComponentType<IntimateTechniqueTooltipProps>;
      IntimateTraitTooltip: React.ComponentType<IntimateTraitTooltipProps>;
      LifeEssenceTooltip: React.ComponentType<LifeEssenceTooltipProps>;
      LocalMapTooltip: React.ComponentType<LocalMapTooltipProps>;
      ManualTooltip: React.ComponentType<ManualTooltipProps>;
      MountTooltip: React.ComponentType<MountTooltipProps>;
      MountEnchantmentTooltip: React.ComponentType<MountEnchantmentTooltipProps>;
      MysticalKeyTooltip: React.ComponentType<MysticalKeyTooltipProps>;
      OreExtractorTooltip: React.ComponentType<OreExtractorTooltipProps>;
      PillTooltip: React.ComponentType<PillTooltipProps>;
      PillarPatternTooltip: React.ComponentType<PillarPatternTooltipProps>;
      PillarShardTooltip: React.ComponentType<PillarShardTooltipProps>;
      QiDensityFormationTooltip: React.ComponentType<QiDensityFormationTooltipProps>;
      RecipeConditionEffectTooltip: React.ComponentType<RecipeConditionEffectTooltipProps>;
      TalismanTooltip: React.ComponentType<TalismanTooltipProps>;
      TalismanEnchantmentTooltip: React.ComponentType<TalismanEnchantmentTooltipProps>;
      TechniqueTooltip: React.ComponentType<TechniqueTooltipProps>;
      TechniqueCrystalTooltip: React.ComponentType<TechniqueCrystalTooltipProps>;
      TechniqueItemTooltip: React.ComponentType<TechniqueItemTooltipProps>;
      TechniqueMasteryTooltip: React.ComponentType<TechniqueMasteryTooltipProps>;
      TechniqueShardTooltip: React.ComponentType<TechniqueShardTooltipProps>;
    };
    /**
     * Recipe-display building blocks so mods can show the same recipe rows,
     * ingredient lists and detail panels the built-in recipe screen uses
     * without re-implementing them.
     */
    recipes: {
      RecipesComponent: React.ComponentType<RecipesComponentProps>;
      RecipeRow: React.ComponentType<RecipeRowProps>;
      RecipeDetails: React.ComponentType<RecipeDetailsProps>;
      RecipeIngredients: React.ComponentType<RecipeIngredientsProps>;
      RecipeCraftingBuffs: React.ComponentType<RecipeCraftingBuffsProps>;
      RecipeResultColumns: React.ComponentType<RecipeResultColumnsProps>;
      RecipeCraftButtons: React.ComponentType<RecipeCraftButtonsProps>;
      RecipePinButton: React.ComponentType<RecipePinButtonProps>;
      RecipeFilters: React.ComponentType<RecipeFiltersProps>;
    };
  };
  utils: InventoryFilters & {
    itemSelectionFlow: ItemSelectionFlow;
    parseTooltipLine: (tooltip: string) => React.ReactNode;
    expandTooltipTemplate: (
      template: string,
      templateValues: Map<string, string>,
      addPeriod?: boolean,
    ) => string;
    expandTooltipTags: (template: string) => string;
  };
}

export type ModScreenFC = React.FC<{ screenAPI: ModReduxAPI }>;

/**
 * A mod identifier carried in a save file's metadata. `id` is the canonical
 * filename-based `modName` used by `LoadedModPersistor`; `name` is the
 * human-readable title from the mod's metadata. Both are stored so that the
 * save-card warning on the main menu can match a loaded mod by id first and
 * fall back to the name (which survives even if the mod's filename changes
 * between save and load).
 */
export interface SaveMod {
  id: string;
  name: string;
}

/**
 * Represents save file metadata shown on the Load page.
 */
export interface Save {
  dbName: string;
  playerName: string;
  forename?: string;
  surname?: string;
  icon: string;
  realm: string;
  realmProgress: string;
  age: number;
  createdAt: number;
  lastPlayed?: number;
  playtime: number;
  version: string;
  mods: SaveMod[];
  location?: string;
  screen?: string;
  expeditionName?: string;
}

/**
 * A React component that renders a mod's settings/options UI.
 * Receives a Redux API for accessing game state and dispatching actions.
 */
export type ModOptionsFC = React.FC<{ api: ModReduxAPI }>;

export interface ModScreenConfig {
  key: string;
  component: ModScreenFC;
  music?: string;
  ambience?: string;
  priority?: number;
}

/**
 * The set of tabbed screens that mods can extend with `addTab`.
 *
 * - `'journal'`     - the Journal dialog (quests / recipes / reputations / events / history)
 * - `'techniques'`  - the Techniques dialog (stances / manuals / techniques / loadout / etc.)
 * - `'inventory'`   - the Inventory dialog category bar
 * - `'options'`     - the Settings dialog (game / graphics / audio / controls / mods)
 */
export type ModTabSlot = 'journal' | 'techniques' | 'inventory' | 'options';

/**
 * Configuration for a mod-registered tab added to one of the game's tabbed screens.
 */
export interface ModTabConfig {
  /**
   * Stable identifier for this tab, unique within the slot. Used as the tab's
   * `value` so the screen knows when this tab is active. Pick a descriptive,
   * namespaced id (e.g. `'myMod_codex'`) to avoid collisions with other mods.
   */
  id: string;
  /**
   * Label displayed on the tab. The host screen passes this through `t()` so
   * mods can register translation keys with `addTranslation`.
   */
  title: string;
  /**
   * The component rendered when this tab is selected. Receives the same
   * `screenAPI` as a mod screen registered via `addScreen`.
   */
  component: ModScreenFC;
}

export type ModInventoryContext = 'player' | 'event';

export interface ModInventoryOverrideConfig {
  component: React.ComponentType<{ context: ModInventoryContext; screenAPI: ModReduxAPI }>;
  /** Defaults to both inventory dialogs. */
  contexts?: readonly ModInventoryContext[];
  /** Highest priority wins. Ties keep registration order. Defaults to zero. */
  priority?: number;
}

export interface ModAPI {
  ui: {
    /**
     * Replace the contents of the Spatial Ring while keeping the game's dialog controls.
     * A render error restores the native inventory. Call the returned function to unregister.
     * @example
     * modAPI.ui.overrideInventory({
     *   contexts: ['player', 'event'],
     *   component: ({ screenAPI }) => {
     *     const items = screenAPI.useSelector(state => state.inventory.items);
     *     return items.map(item => (
     *       <screenAPI.components.GameButton
     *         key={screenAPI.actions.getItemKey(item)}
     *         onClick={() => screenAPI.actions.inspectItem(item)}
     *       >
     *         {item.name}
     *       </screenAPI.components.GameButton>
     *     ));
     *   },
     * });
     */
    overrideInventory: (config: ModInventoryOverrideConfig) => () => void;
  };
  gameData: {
    /** Live per-stat scaling, forging thresholds, rewards and awakening paths. */
    physicalStats: Record<PhysicalStatistic, PhysicalStatDefinition>;
    /** Base forging and named upgrade definitions. Mods may add or replace paths directly. */
    forgedStats: Record<PhysicalStatistic, ForgedStatDefinition>;
    startingTreasures: StartingTreasure[];
    backgrounds: {
      child: Background[];
      treasures: StartingTreasure[];
    };
    auction: Record<Realm, AuctionItemDef[]>;
    items: Record<string, Item>;
    characters: Record<string, Character>;
    breakthroughs: Record<Realm, Breakthrough[]>;
    calendarEvents: CalendarEvent[];
    craftingTechniques: Record<string, CraftingTechnique>;
    recipeConditionEffects: RecipeConditionEffect[];
    destinies: Record<string, Destiny>;
    triggeredEvents: TriggeredEvent[];
    crops: Record<Realm, Crop[]>;
    locations: Record<string, GameLocation>;
    /**
     * Registry of expedition tile pools keyed by expedition name.
     * Each entry exposes every tile definition the expedition may spawn from,
     * including the universal entrance, exit, extract, and rest tiles plus any
     * combat, treasure, boss, puzzle, buff, debuff, challenge, and boonBane
     * tiles that have been added to the pool. Mods can read this to inspect an
     * expedition's contents and use `addExpeditionTiles` to extend or replace
     * the tile list.
     * @example
     * const tilePool = api.gameData.expeditionTiles['Tai Kong'];
     * const treasureTiles = tilePool.filter((t) => t.kind === 'treasure');
     */
    expeditionTiles: Record<string, ExpeditionTiles[]>;
    manuals: Record<string, ManualItem>;
    /**
     * Registry of all mine configurations keyed by mine id. Each entry exposes
     * the full mine config, including its `chambers`, `pathingMonsters`,
     * `depthStrata`, sickness buff, combat flavour text, music, and ambience.
     * Use this in place of the legacy `mineChambers` object so you can read
     * pathing monsters and per-mine metadata for any registered mine.
     * @example
     * const yinying = api.gameData.mineConfigs.yinying;
     * const pathingMonsters = yinying.pathingMonsters.coreFormation;
     */
    mineConfigs: Record<string, MineConfig>;
    quests: Record<string, Quest>;
    techniques: Record<string, Technique>;
    combatVfx: Record<string, TechniqueVfx>;
    /**
     * A flat registry of every combat `Buff` in the game, keyed by buff name,
     * regardless of where it is defined. Buffs are gathered from combat
     * techniques, items (combat pills, concoctions, consumables, talismans,
     * artefacts, clothing, and mounts), and monsters, then expanded recursively
     * so child buffs reached via buffSelf / buffTarget / convertSelf / merge are
     * included too.
     *
     * This is the general counterpart to `techniqueBuffs` (which only exposes a
     * hand-picked set of the main school buffs): it lists buffs the same way
     * `techniques` lists techniques. When two buffs share a name the first one
     * reached wins.
     * @example
     * const rot = api.gameData.buffs['Rot'];
     * const stackingBuffs = Object.values(api.gameData.buffs).filter((b) => b.canStack);
     */
    buffs: Record<string, Buff>;
    techniqueBuffs: {
      blood: {
        bloodCorruption: Buff;
        bloodReinforcement: Buff;
        lifeforceCorruption: Buff;
        bloodReservoir: Buff;
        bloodEcho: Buff;
      };
      blossom: {
        fragrantBlossom: Buff;

        fatalFlora: Buff;
        fatalFloraRazor: Buff;
        fatalFloraIron: Buff;
        fatalFloraRadiant: Buff;
        fatalFloraToxic: Buff;
        fatalFloraWithering: Buff;

        razorBlossom: Buff;
        ironBlossom: Buff;
        radiantBlossom: Buff;
        toxicBlossom: Buff;
        witheringBlossom: Buff;

        rot: Buff;
      };
      celestial: {
        sunlight: Buff;
        moonlight: Buff;
        moonchill: Buff;
        sunfury: Buff;
        lunarAttunement: Buff;
        solarAttunement: Buff;
        moonScorched: Buff;
      };
      cloud: {
        clouds: Buff;
        thunderAspect: Buff;
        galeAspect: Buff;
        mistAspect: Buff;
        monsoonAspect: Buff;
        blizzardAspect: Buff;
      };
      fist: {
        flow: Buff;
        deadlyFocus: Buff;
        rippleForce: Buff;
        transcendentFocus: Buff;
        goldenAura: Buff;
      };
      weapon: {
        metalShard: Buff;
        metalFragment: Buff;
        magnetizedMetal: Buff;
      };
    };
    guilds: Record<string, Guild>;
    dualCultivationTechniques: IntimateTechnique[];
    enchantments: Enchantment[];
    fallenStars: FallenStar[];
    rooms: Room[];
    researchableMap: Record<string, RecipeItem[]>;
    uncutStones: Record<Realm, UncutStonePool | undefined>;
    mysticalRegionBlessings: Blessing[];
    /**
     * Registry of moddable mystical region definitions keyed by `definition.id`.
     * Add a new entry with `actions.addMysticalRegionDefinition`, then point a
     * `MysticalKeyItem`'s `overrideRegion` field at the id to redirect the
     * key into the new region without redefining the key.
     */
    mysticalRegionDefinitions: Record<string, MysticalRegionDefinition>;
    /** Every tournament the game and any loaded mods declare. */
    tournamentConfigs: TournamentConfig[];
    harmonyConfigs: Record<RecipeHarmonyType, HarmonyTypeConfig>;
    puppets: PuppetType[];
    monsters: EnemyEntity[];
    /**
     * Registry of every soul shard delve configuration keyed by delve key.
     * Each entry exposes the delve's monsters (mob / elite / boss), boss room,
     * threshold events, intensity rewards, and recharge rate. Use this in place
     * of the legacy `monsters` array so you can read every delve's encounter
     * pool without scanning loose monster definitions.
     * @example
     * const delve = api.gameData.soulShardDelves.needleFairyShard;
     * const mobPool = delve.monsters.mob;
     * const elitePool = delve.monsters.elite;
     */
    soulShardDelves: Record<string, SoulShardDelveConfig>;
    /** Major and minor aspects keyed by ID. Their rendering layers can be reused independently. */
    worldAspects: Readonly<Record<string, WorldAspect>>;
    /** Live lifeforms keyed by species name. */
    lifeforms: Readonly<Record<string, Readonly<LifeForm>>>;
    /**
     * Registry of alternative game starts.
     * The first entry is always the default start.
     */
    alternativeStarts: AlternativeStart[];
    /**
     * Tutorial system data for creating alternative starts.
     */
    tutorials: {
      /**
       * The tutorials that play during a new game (base game set).
       * Use this as a reference when creating alternative starts.
       */
      newGameTutorials: Tutorial[];
      /**
       * The triggered events that form the opening sequence (base game set).
       * Use this as a reference when creating alternative starts.
       */
      tutorialTriggers: TriggeredEvent[];
    };
  };
  actions: {
    /**
     * Add or replace an awakening choice for a physical stat, keyed by path.name.
     * The name is saved with the player's selection, so keep it stable across mod versions.
     * Choices are exposed at gameData.physicalStats[stat].forging.paths and
     * gameData.forgedStats[stat].paths. Other choices are preserved.
     */
    addAwakening: (stat: PhysicalStatistic, path: ForgedStatPath) => void;

    /**
     * Override selected forging fields on the live stat configuration.
     * Omitted fields, including awakening paths, are preserved. Supplied fields
     * replace the whole field, so supplying paths replaces all awakening choices.
     * Normal per-point scaling in gameData.physicalStats[stat].scaling is unchanged.
     * @example
     * api.actions.overrideForging('eyes', { base: replacementPath });
     */
    overrideForging: (stat: PhysicalStatistic, overrides: Partial<ForgedStatDefinition>) => void;
    /**
     * Replace selected lifeform images during mod loading. Each supplied combat
     * pose replaces the whole pose, including its scale and offset. Omitted
     * fields stay unchanged. Only species with worldImages support human forms.
     * @example
     * api.actions.overrideLifeformVisuals('Dreamhuan', {
     *   image: idleUrl,
     *   hitImage: { image: hitUrl, scale: 0.9 },
     * });
     */
    overrideLifeformVisuals: (
      species: string,
      overrides: Partial<LifeFormImages> & {
        worldImages?: { male?: Partial<LifeFormImages>; female?: Partial<LifeFormImages> };
      },
    ) => void;

    /**
     * Add a background option for character creation (birth stage).
     * @param background - Background configuration with stats and description
     * @deprecated Will be removed in a future version.
     */
    addBirthBackground: (background: Background) => void;

    /**
     * Add a background option for character creation (childhood stage).
     * @param background - Background configuration for childhood events
     * @param glyph - Optional React glyph rendered on the background card
     */
    addChildBackground: (background: Background, glyph?: React.ReactNode) => void;

    /**
     * Legacy API: converts a teenage background into a treasure collection, preserving all grants.
     * @param background - Background configuration for teenage experiences
     * @deprecated Use addTreasure instead. This will be removed in a future version.
     */
    addTeenBackground: (background: Background) => void;

    /** Register a starting treasure collection. Items must also be registered with addItem. */
    addStartingTreasure: (treasure: StartingTreasure) => void;

    /**
     * Register a new item type in the game.
     * @param item - Complete item definition with stats and properties
     */
    addItem: (item: Item) => void;

    /**
     * Add an item to a shop's inventory.
     * @param item - Item to add
     * @param stacks - Number of stacks available
     * @param location - Location of the shop
     * @param realm - Required realm to purchase
     * @param valueModifier - (Optional) Price multiplier (default 1.0)
     * @param reputation - (Optional) Required reputation tier
     */
    addItemToShop: (
      item: Item,
      stacks: number,
      location: string,
      realm: Realm,
      valueModifier?: number,
      reputation?: ReputationTier,
    ) => void;

    /**
     * Add an item to a guild's rank shop.
     * @param item - Item to add
     * @param stacks - Number of stacks available
     * @param guild - Name of the guild
     * @param rank - Required guild rank to purchase
     * @param valueModifier - (Optional) Price multiplier (default 1.0)
     * @param reputation - (Optional) Required reputation tier
     */
    addItemToGuild: (
      item: Item,
      stacks: number,
      guild: string,
      rank: number,
      valueModifier?: number,
      reputation?: ReputationTier,
    ) => void;

    /**
     * Add an item to the sect favour exchange shop.
     * @param item - Item to add
     * @param stacks - Number of stacks available
     * @param realm - Required realm tier to purchase
     * @param valueModifier - (Optional) Price multiplier (default 1.0)
     * @param reputation - (Optional) Required reputation tier
     * @example
     * addToSectShop(myItem, 3, 'qiCondensation');
     */
    addToSectShop: (
      item: Item,
      stacks: number,
      realm: Realm,
      valueModifier?: number,
      reputation?: ReputationTier,
    ) => void;

    /**
     * Add a crafting recipe to the sect recipe library.
     * @param item - Recipe item configuration
     */
    addRecipeToLibrary: (item: RecipeItem) => void;

    /**
     * Add an item to auction house pool.
     * @param item - Item to add
     * @param chance - Spawn chance (0-1). Default 1 unless you want it to be extra rare
     * @param condition - Condition expression for availability. Normally should be '1'
     * @param countOverride - Override stack count
     * @param countMultiplier - Multiply default count
     * @example
     * addItemToAuction(rareRecipe, 1, '1');
     */
    addItemToAuction: (
      item: Item,
      chance: number,
      condition: string,
      countOverride?: number,
      countMultiplier?: number,
    ) => void;

    /**
     * Add an item to a fallen star's drop table.
     * @param item - Item to add
     * @param realm - Realm of star to add to
     */
    addItemToFallenStar: (item: Item, realm: Realm) => void;

    /**
     * Add a recipe that can be researched from a base item.
     * @param baseItem - Item that enables research
     * @param recipe - Recipe to unlock
     * @example
     * addRecipeToResearch(ancientScroll, advancedPillRecipe);
     */
    addRecipeToResearch: (baseItem: Item, recipe: RecipeItem) => void;

    /**
     * Register a new character.
     * @param character - Complete character definition
     */
    addCharacter: (character: Character) => void;

    /**
     * Add a breakthrough for a realm.
     * @param realm - Target realm
     * @param breakthrough - Breakthrough configuration
     */
    addBreakthrough: (realm: Realm, breakthrough: Breakthrough) => void;

    /**
     * Add a recurring calendar event.
     * @param event - Calendar event configuration
     * @example
     * addCalendarEvent({ name: 'Moon Festival', condition: '1', year: 1066, month: 8 });
     */
    addCalendarEvent: (event: CalendarEvent) => void;

    /**
     * Register a new crafting action.
     * @param action - Crafting action definition
     */
    addCraftingTechnique: (technique: CraftingTechnique) => void;

    /**
     * Add a destiny
     * @param destiny - Destiny configuration
     */
    addDestiny: (destiny: Destiny) => void;

    /**
     * Add an event that triggers on conditions.
     * @param event - Triggered event configuration
     */
    addTriggeredEvent: (event: TriggeredEvent) => void;

    /**
     * Add a crop type for herb gardens.
     * @param realm - Required realm to plant
     * @param crop - Crop configuration
     * @example
     * addCrop('qi_condensation', { item: 'Twisted Vine', yield: 5, growthDays: 30 });
     */
    addCrop: (realm: Realm, crop: Crop) => void;

    /**
     * Register a new world location.
     * @param location - Complete location definition
     */
    addLocation: (location: GameLocation) => void;

    /**
     * Create a link between two locations.
     * @param existing - Source location key
     * @param link - Link configuration
     * @example
     * linkLocations('Liang Tiao Village', { location: myLocation, distance: 5, condition: "my_unlock_flag" });
     */
    linkLocations: (existing: string, link: ConditionalLink | ExplorationLink) => void;

    /**
     * Register a location as a root for discovery.
     * Root locations are entry points for the map discovery system - all locations
     * reachable from a root will be discovered when its condition is met.
     *
     * Use this for secret areas or alternative starting points that aren't
     * connected to the main map by paths. Players can only travel to unconnected
     * roots via transport seals or event teleportation.
     *
     * @param locationName - Name of the location to mark as root (must already exist)
     * @param condition - Condition expression for when this root is active (use '1' for always)
     * @example
     * // Always-active root for an alternative start area
     * registerRootLocation('Hidden Valley', '1');
     *
     * // Conditional root that unlocks after finding a secret
     * registerRootLocation('Ancient Ruins', 'foundAncientMap == 1');
     */
    registerRootLocation: (locationName: string, condition: string) => void;

    /**
     * Add buildings to an existing location.
     * @param location - Location key
     * @param buildings - Buildings to add
     * @example
     * addBuildingsToLocation('Liang Tiao Village', [{ kind: 'healer' }]);
     */
    addBuildingsToLocation: (location: string, buildings: LocationBuilding[]) => void;

    /**
     * Register tile definitions for an expedition so they can appear when the
     * expedition is generated.
     *
     * If the expedition already exists in `gameData.expeditionTiles`, the
     * provided tiles are appended to its existing tile pool. If the expedition
     * name is new, a fresh pool is created and registered so subsequent
     * generation calls can spawn tiles from it.
     *
     * Mods typically combine this with a matching `addLocation` (or an
     * existing expedition location) that uses an `expedition` building with
     * `name: <expeditionName>` to expose the new expedition to players.
     *
     * @param expeditionName - Expedition identifier matching the `name` on an `expedition` building.
     * @param tiles - One or more tile definitions to add to the expedition's tile pool.
     * @example
     * // Register a new expedition named 'Frozen Reach' with a single treasure tile.
     * addExpeditionTiles('Frozen Reach', [{
     *   kind: 'treasure',
     *   name: 'Glacial Cache',
     *   icon: 'mod://icons/ice.png',
     *   bg: 'mod://backgrounds/iceBG.png',
     *   description: 'A cache that pulses with cold qi.',
     *   rarity: 'resplendent',
     *   intro: [{ kind: 'text', text: 'You uncover a cache of frozen treasures.' }],
     * }]);
     */
    addExpeditionTiles: (expeditionName: string, tiles: ExpeditionTiles[]) => void;

    /**
     * Whether the name is a known world location in the altar reward registry
     * (vs an unregistered name such as a house altar). The registry is rebuilt
     * after each mod finishes loading, so it reflects mod-added locations.
     * @param locationName - Location key
     */
    isRegisteredAltarLocation: (locationName: string) => boolean;

    /**
     * Get the Core Formation altar breakthrough reward registered for a
     * location, or undefined if it has no altar reward. Reflects mod-added or
     * modified altars once the mod has finished loading.
     * @param locationName - Location key
     * @example
     * const reward = api.getLocationAltarReward('Burning Core');
     * if (reward?.combatStats?.power) { ... }
     */
    getLocationAltarReward: (
      locationName: string,
    ) => CompressionAltarBuilding['breakthroughReward'];

    /**
     * Aggregate every altar the player has beaten in `breakthrough.coreFormation`
     * into a single `CoreFormationAltarStats` (combat/crafting Scalings plus
     * the per-altar breakdown). Modded golden-core breakthroughs must call
     * this from their `dynamicStats` to pick up altar buffs in the same way
     * the basegame `gemCore`/`flaringPearlCore`/etc. breakthroughs do.
     * @param breakthrough - Current breakthrough state
     * @example
     * dynamicStats: (args) => ({
     *   physicalStats: {},
     *   socialStats: {},
     *   combatStats: api.getCoreFormationAltarStats(args.breakthrough).combatStats,
     *   craftingStats: api.getCoreFormationAltarStats(args.breakthrough).craftingStats,
     * })
     */
    getCoreFormationAltarStats: (breakthrough: BreakthroughState) => CoreFormationAltarStats;

    /**
     * Add enemies to an existing location.
     * @param location - Location key
     * @param enemies - Enemy configurations
     */
    addEnemiesToLocation: (location: string, enemies: LocationEnemy[]) => void;

    /**
     * Add events to an existing location.
     * @param location - Location key
     * @param events - Event configurations
     */
    addEventsToLocation: (location: string, events: LocationEvent[]) => void;

    /**
     * Add exploration events to an existing location.
     * @param location - Location key
     * @param events - Exploration event configurations
     */
    addExplorationEventsToLocation: (location: string, events: LocationEvent[]) => void;

    /**
     * Add map events to an existing location.
     * @param location - Location key
     * @param mapEvents - Map event configurations
     */
    addMapEventsToLocation: (location: string, mapEvents: LocationMapEvent[]) => void;

    /**
     * Add sect missions to an existing location.
     * @param location - Location key
     * @param missions - Mission configurations
     * @example
     * addMissionsToLocation('Sect Hall', [window.modAPI.utils.createCullingMission(...)]);
     */
    addMissionsToLocation: (location: string, missions: SectMission[]) => void;

    /**
     * Add crafting missions to an existing location.
     * @param location - Location key
     * @param missions - Crafting mission configurations
     * @example
     * addCraftingMissionsToLocation('Nine Mountain Sect', [window.modAPI.utils.createCraftingMission(...)]);
     */
    addCraftingMissionsToLocation: (location: string, missions: CraftingMission[]) => void;

    /**
     * Add a quest to a location's request board.
     * @param quest - Quest to add
     * @param realm - Realm tier this quest appears for
     * @param rarity - Rarity of the quest
     * @param condition - Condition expression for availability (e.g. '1' for always available)
     * @param location - Location key (must have a request board building)
     * @example
     * addQuestToRequestBoard(myQuest, 'qiCondensation', 'qitouched', '1', 'Liang Tiao Village');
     */
    addQuestToRequestBoard: (
      quest: Quest,
      realm: Realm,
      rarity: Rarity,
      condition: string,
      location: string,
    ) => void;

    /**
     * Add a manual to the Manual Pagoda.
     * @param manual - Manual configuration
     */
    addManual: (manual: ManualItem) => void;

    /**
     * Register a new spirit stone mine.
     * @param mineId - Unique mine id. Must not already exist in `gameData.mineConfigs`.
     * @param config - Complete mine configuration (chambers, pathingMonsters, depthStrata, sickness, music, ambience, etc.)
     * @example
     * addMineConfig('emeraldHollow', {
     *   id: 'emeraldHollow',
     *   chartTitle: 'Emerald Hollow Chart',
     *   locationName: 'Emerald Hollow',
     *   chambers: {},
     *   pathingMonsters: {},
     *   depthStrata: [],
     *   depthFlag: 'emeraldHollowDepth',
     *   flareItem: flare,
     *   combatIntroText: '...',
     *   combatVictoryText: '...',
     *   combatDefeatText: '...',
     *   music: 'Mine',
     *   ambience: 'Crypt',
     * });
     */
    addMineConfig: (mineId: string, config: MineConfig) => void;

    /**
     * Add a chamber to a spirit stone mine.
     * @param mineId - Mine id to add the chamber to (e.g. 'yinying', 'yuMai'). Must match a key in `gameData.mineConfigs`.
     * @param realm - Required realm
     * @param progress - Realm progress level
     * @param chamber - Chamber configuration
     * @example
     * addMineChamber('yinying', 'qiCondensation', 'Middle', {
     *   kind: 'ore',
     *   name: 'Jade Fragment Vein',
     *   icon: 'diamond',
     *   description: '...',
     *   rarity: 'qitouched',
     *   condition: '1',
     *   ores: [{ item: 'Jade Fragment', rarity: 'qitouched' }],
     *   quantity: 3,
     * });
     */
    addMineChamber: (
      mineId: string,
      realm: Realm,
      progress: RealmProgress,
      chamber: MineChamber,
    ) => void;

    /**
     * Register a new quest.
     * @param quest - Complete quest definition
     */
    addQuest: (quest: Quest) => void;

    /**
     * Add a combat technique.
     * @param technique - Technique configuration
     */
    addTechnique: (technique: Technique) => void;
    /** Register VFX and their default mapping rules. Content can also reference an override directly. */
    addCombatVfx: (definition: TechniqueVfx) => void;

    /**
     * Register background music tracks.
     * @param name - Music identifier
     * @param path - Array of file paths (for variants)
     * @example
     * addMusic('boss_theme', ['audio/boss1.ogg', 'audio/boss2.ogg']);
     */
    addMusic: (name: string, path: string[]) => void;

    /**
     * Register a sound effect.
     * @param name - Sound effect identifier
     * @param path - File path
     * @example
     * addSfx('sword_clash', 'audio/sfx/sword_clash.ogg');
     */
    addSfx: (name: string, path: string) => void;

    /**
     * Add a joinable organisation.
     * @param guild - Guild configuration
     */
    addGuild: (guild: Guild) => void;

    /**
     * Add a dual cultivation technique.
     * @param technique - Intimate technique configuration
     */
    addDualCultivationTechnique: (technique: IntimateTechnique) => void;

    /**
     * Register an equipment enchantment.
     * @param enchantment - Enchantment configuration
     */
    addEnchantment: (enchantment: Enchantment) => void;

    /**
     * Add a fallen star.
     * @param fallenStar - Fallen star configuration
     */
    addFallenStar: (fallenStar: FallenStar) => void;

    /**
     * Register a major or minor aspect before the player enters their inner world.
     * Use a unique ID and mod:// URLs for your own artwork.
     * @example
     * const base = api.gameData.worldAspects.illusion;
     * api.actions.addWorldAspect({
     *   ...base,
     *   id: 'myMod.jadeForest',
     *   displayName: 'Jade Forest',
     *   rendering: {
     *     ...base.rendering,
     *     water: {
     *       ...base.rendering.water,
     *       tags: [...base.rendering.water.tags, 'myMod.jade'],
     *       transitions: [{
     *         withTag: 'molten',
     *         spacing: 38,
     *         create: ({ x, y }) => (ctx, art, seconds) => {
     *           const glow = 4 + Math.sin(seconds * 2);
     *           ctx.save();
     *           ctx.fillStyle = '#64aca0';
     *           ctx.beginPath();
     *           ctx.arc(x, y, glow, 0, Math.PI * 2);
     *           ctx.fill();
     *           ctx.restore();
     *         },
     *       }],
     *     },
     *   },
     * });
     */
    addWorldAspect: (aspect: WorldAspect) => void;

    /**
     * Register a new soul shard delve.
     * Soul shard delves are randomised combat dungeons themed around a single
     * memory shard. Each config supplies the mob / elite / boss monster pools
     * the delve draws from, the boss room the player fights at the end, and
     * the threshold events and intensity rewards earned as the delve progresses.
     * @param delve - Soul shard delve configuration
     * @example
     * addSoulShardDelve({
     *   key: 'myMod_serpentShard',
     *   location: 'Domain of the Serpent',
     *   thresholdEvents: [serpentMemory1, serpentMemory2, serpentMemory3, serpentMemory4],
     *   rechargeMonths: 6,
     *   monsters: {
     *     mob: [viperling],
     *     elite: [coiledAsp],
     *     boss: [theOldSerpent],
     *   },
     *   boss: {
     *     name: 'Old Serpent',
     *     description: 'Defeat the original consciousness bound within this shard.',
     *     stages: [bossStage()],
     *   },
     *   intensityRewards: [
     *     { intensity: 40, minorAspectId: 'venom_tide' },
     *     { intensity: 80, unlockTechnique: 'serpentCoil' },
     *   ],
     * });
     */
    addSoulShardDelve: (delve: SoulShardDelveConfig) => void;

    /**
     * Add a researchable recipe linked to an item.
     * @param baseItem - Item key that enables research
     * @param recipe - Recipe to unlock
     * @example
     * addResearchableRecipe('ancient_cauldron', advancedPillRecipe);
     */
    addResearchableRecipe: (baseItem: string, recipe: RecipeItem) => void;

    /**
     * Add an uncut stone to stone cutting pool.
     * @param realm - Required realm
     * @param uncutStone - Stone item
     */
    addUncutStone: (realm: Realm, uncutStone: Item) => void;

    /**
     * Add a blessing for mystical regions.
     * @param blessing - Blessing configuration
     */
    addMysticalRegionBlessing: (blessing: Blessing) => void;

    /**
     * Register a new moddable mystical region definition. Point a
     * `MysticalKeyItem`'s `overrideRegion` field at this `id` to redirect
     * that key into the new region. Any field left undefined on the
     * definition falls back to the key's own overrides (or the realm
     * defaults), so a minimal override only needs to set what changes.
     *
     * The definition's `eventSteps` map lets you inject event sequences at
     * any combination of progress stages (`mob`, `elite`, `boss`, `curse`,
     * `blessing`, `reward`, `pedestal`, `glitch`). When set for a stage, an
     * event portal is shown before the default step; clicking it dispatches
     * the supplied steps as a normal event and returns the player to the
     * default view once they finish.
     * @param definition - Region definition including the unique id
     * @example
     * addMysticalRegionDefinition({
     *   id: 'myMod_serpentTomb',
     *   encounterPool: {
     *     mob: [viperMob],
     *     elite: [coiledElite],
     *     boss: [ancientSerpentBoss],
     *   },
     *   factionCurses: ['serpent_poison_curse'],
     *   eventSteps: {
     *     boss: [{
     *       kind: 'speech',
     *       character: 'narrator',
     *       text: 'The ancient serpent hisses as you step into its lair.',
     *     }],
     *   },
     * });
     */
    addMysticalRegionDefinition: (definition: MysticalRegionDefinition) => void;

    /** Register a new tournament config the game can send the player to. A duplicate id throws. */
    addTournamentConfig: (config: TournamentConfig) => void;

    /** Append a placement-reward tier to an existing tournament. */
    addTournamentReward: (tournamentId: string, tier: TournamentRewardTier) => void;

    /**
     * Register a new harmony type for crafting.
     * @param harmonyType - Harmony type identifier
     * @param config - Harmony configuration
     */
    addHarmonyType: (harmonyType: RecipeHarmonyType, config: HarmonyTypeConfig) => void;

    /**
     * Register a custom game screen.
     * @param config - Screen configuration
     */
    addScreen: (config: ModScreenConfig) => void;

    /**
     * Add a tab to one of the game's tabbed screens.
     *
     * The tab's `title` appears alongside the built-in tab labels and the
     * `component` is rendered when the tab is selected. The component is
     * passed a `screenAPI` (same shape as a mod screen registered with
     * `addScreen`) so it can read game state and dispatch actions.
     *
     * Built-in slot names:
     *  - `'journal'`     - the Journal dialog (quests / recipes / reputations / events / history)
     *  - `'techniques'`  - the Techniques dialog (stances / manuals / techniques / loadout / etc.)
     *  - `'inventory'`   - the Inventory dialog category bar
     *  - `'options'`     - the Settings dialog (game / graphics / audio / controls / mods)
     *
     * @param slot - Identifier of the tabbed screen to extend.
     * @param config - Tab id, label, and component.
     * @example
     * addTab('journal', {
     *   id: 'myMod_codex',
     *   title: 'Lore Codex',
     *   component: ({ screenAPI }) => {
     *     const player = screenAPI.useSelector(s => s.player.player);
     *     return <div>{player.forename}'s collected lore.</div>;
     *   },
     * });
     */
    addTab: (slot: ModTabSlot, config: ModTabConfig) => void;

    /**
     * Register a new puppet type for training ground.
     * @param puppet - Puppet configuration
     */
    addPuppetType: (puppet: PuppetType) => void;

    /**
     * Register an alternative game start.
     * Alternative starts provide different opening experiences, starting locations,
     * and initial player setups. Players can select from available starts when
     * creating a new game.
     * @param start - Alternative start configuration
     * @example
     * addAlternativeStart({
     *   name: 'rogueStart',
     *   displayName: 'Rogue Cultivator',
     *   description: 'Begin as a wandering cultivator with no sect affiliation.',
     *   rootEvent: rogueOpeningEvent,
     *   startLocation: 'Liang Tiao Village',
     *   startItems: [{ name: 'Tattered Robes', count: 1 }],
     *   startMoney: 50,
     * });
     */
    addAlternativeStart: (start: AlternativeStart) => void;

    /**
     * Register a custom player sprite for character creation.
     * Custom sprites will appear in the character creation screen alongside
     * the default sprites for the specified gender.
     *
     * A sprite can declare `variants` to swap the active pose pack at runtime.
     * The first variant whose `condition` evaluates to a non-zero value is
     * used. Conditions are evaluated against the merged context of game flags
     * and the local state of the surface rendering the sprite: combat stats
     * (`hp`, `maxhp`, `barrier`, buff names, etc.) during combat, crafting
     * stats (`pool`, `control`, `intensity`, `completion`, etc.) while
     * crafting, or surface-specific locals (auction `funds`/`inBidding`,
     * dual cultivation `energy`/`satisfaction`, jade cutting `abilityPower`)
     * elsewhere. Locals override flags on collision. Variants apply in
     * combat, crafting, and every UI that shows the player sprite.
     * @param sprite - Player sprite configuration with id, name, gender, and all required images
     * @example
     * addPlayerSprite({
     *   id: 'myCustomCharacter',
     *   name: 'Custom Cultivator',
     *   gender: 'male',
     *   sprites: {
     *     base: baseImage,
     *     aggressive: aggressiveImage,
     *     defensive: defensiveImage,
     *     hit: hitImage,
     *     offensive: offensiveImage,
     *     support: supportImage,
     *     utility: utilityImage,
     *   },
     *   variants: [
     *     {
     *       // Swap to the wounded pack once the player drops below 30% HP
     *       // during combat. `hp` and `maxhp` come from the live combat
     *       // entity, so the variant re-evaluates as HP changes.
     *       name: 'Wounded',
     *       condition: 'hp * 100 < maxhp * 30',
     *       sprites: {
     *         base: woundedBase,
     *         aggressive: woundedAggressive,
     *         // ...rest of pose pack
     *       },
     *     },
     *     {
     *       // World-state variant: matches whenever the `eclipse` flag is set.
     *       name: 'Eclipse',
     *       condition: 'eclipse == 1',
     *       sprites: {
     *         base: eclipseBase,
     *         // ...
     *       },
     *     },
     *   ],
     * });
     */
    addPlayerSprite: (sprite: PlayerSprite) => void;

    /**
     * Register a custom avatar shader effect.
     *
     * Avatar shader effects are WebGL fragment shaders applied to the character
     * sprite during combat while a buff with `position: 'avatarEffect'` and a
     * matching `effect` key is active. Only the last active avatarEffect buff
     * takes effect at any one time.
     *
     * The fragment shader receives the following uniforms:
     *   - `uniform sampler2D u_texA`  — the outgoing pose texture
     *   - `uniform sampler2D u_texB`  — the incoming pose texture
     *   - `uniform float u_mix`       — crossfade weight (0 = full texA, 1 = full texB)
     *   - `uniform float u_aspectA`   — pixel aspect ratio of u_texA (width / height)
     *   - `uniform float u_aspectB`   — pixel aspect ratio of u_texB
     *   - `uniform float u_canvasAspect` — pixel aspect ratio of the canvas
     *   - `uniform float u_time`      — seconds elapsed since this effect became active
     *
     * The varying `v_uv` (vec2) carries the normalised canvas UV (0–1 in both axes,
     * origin at bottom-left).
     *
     * Use the built-in `sampleContain` helper pattern (see the glitch shader source
     * in `src/data/avatarEffects.ts`) to sample a texture in object-fit:contain
     * mode so the sprite never stretches.
     *
     * @param id - Unique string key for the effect. Reference this key in buff
     *   `combatImages` entries with `position: 'avatarEffect'` and `effect: '<id>'`.
     * @param shader - Shader definition containing the GLSL fragment source.
     *
     * @example
     * // Buff definition (in your mod's buff data):
     * // {
     * //   name: 'Ember Aura',
     * //   combatImages: [{ position: 'avatarEffect', effect: 'myMod_ember' }],
     * //   ...
     * // }
     *
     * addAvatarShader('myMod_ember', {
     *   fragSrc: `
     *     precision mediump float;
     *     varying vec2 v_uv;
     *     uniform sampler2D u_texA;
     *     uniform sampler2D u_texB;
     *     uniform float u_mix;
     *     uniform float u_aspectA;
     *     uniform float u_aspectB;
     *     uniform float u_canvasAspect;
     *     uniform float u_time;
     *
     *     vec4 sampleContain(sampler2D tex, vec2 uv, float texAspect) {
     *       float rel = texAspect / u_canvasAspect;
     *       vec2 scale = rel > 1.0 ? vec2(1.0, 1.0 / rel) : vec2(rel, 1.0);
     *       vec2 offset = (1.0 - scale) * 0.5;
     *       vec2 mapped = (uv - offset) / scale;
     *       if (mapped.x < 0.0 || mapped.x > 1.0 || mapped.y < 0.0 || mapped.y > 1.0)
     *         return vec4(0.0);
     *       return texture2D(tex, mapped);
     *     }
     *
     *     void main() {
     *       vec4 colA = sampleContain(u_texA, v_uv, u_aspectA);
     *       vec4 colB = sampleContain(u_texB, v_uv, u_aspectB);
     *       vec4 col  = mix(colA, colB, u_mix);
     *       // Tint toward orange-red to simulate ember glow.
     *       col.rgb = mix(col.rgb, vec3(1.0, 0.4, 0.1), 0.35 * col.a);
     *       gl_FragColor = col;
     *     }
     *   `,
     * });
     */
    addAvatarShader: (id: string, shader: AvatarEffectShader) => void;

    /**
     * Register translations for a language.
     * If the language already exists (e.g., 'ru'), mod translations will be merged
     * with the base game translations, with mod translations taking precedence.
     * If the language is new, it will be added to the available languages list.
     *
     * @param language - Language code (e.g., 'ru', 'zh', 'es', 'de')
     * @param translations - Translation data in the same format as template.json
     * @example
     * // Add translations for a new language
     * addTranslation('es', {
     *   "ui": {
     *     "buttons": {
     *       "[name] Continue": "Continuar",
     *       "[name] Cancel": "Cancelar"
     *     }
     *   }
     * });
     *
     * // Override/add translations for an existing language
     * addTranslation('ru', {
     *   "items": {
     *     "myModItem": {
     *       "[name] Magic Sword": "Волшебный меч",
     *       "[description] A sword imbued with magic.": "Меч, наполненный магией."
     *     }
     *   }
     * });
     */
    addTranslation: (language: string, translations: Record<string, unknown>) => void;

    /**
     * Set the font size multiplier for a specific language.
     * Use this to adjust text size for languages that render larger or smaller
     * than English (e.g., Russian text tends to be longer).
     *
     * @param language - Language code (e.g., 'ru', 'zh', 'de')
     * @param multiplier - Font size multiplier (e.g., 0.9 for 90%, 1.1 for 110%)
     * @example
     * // Make Russian text 10% smaller
     * setLanguageFontSize('ru', 0.9);
     *
     * // Make Chinese text 5% larger
     * setLanguageFontSize('zh', 1.05);
     */
    setLanguageFontSize: (language: string, multiplier: number) => void;

    /**
     * Add a custom font that can be used in the game.
     *
     * @param fontFamily - Font family name to use in CSS
     * @param fontUrl - URL or data URL of the font file (use mod:// for mod assets)
     * @param format - Font format ('opentype', 'truetype', 'woff', 'woff2')
     * @param options - Optional font weight and style
     * @example
     * // Add a custom font from a mod asset
     * addCustomFont('MyCustomFont', 'mod://fonts/custom.ttf', 'truetype');
     *
     * // Add with specific weight and style
     * addCustomFont('MyCustomFont', 'mod://fonts/custom-bold.ttf', 'truetype', {
     *   fontWeight: 700,
     *   fontStyle: 'normal'
     * });
     */
    addCustomFont: (
      fontFamily: string,
      fontUrl: string,
      format: 'opentype' | 'truetype' | 'woff' | 'woff2',
      options?: { fontWeight?: number; fontStyle?: 'normal' | 'italic' },
    ) => void;

    /**
     * Set a custom font as the primary font for the entire game.
     * This replaces the default fonts with the specified custom font family.
     * The font must first be added using addCustomFont.
     *
     * @param fontFamily - Font family name (must match a font added via addCustomFont)
     * @example
     * // First add the font
     * addCustomFont('MyCustomFont', 'mod://fonts/custom.ttf', 'truetype');
     *
     * // Then set it as the primary font
     * setCustomFontFamily('MyCustomFont');
     */
    setCustomFontFamily: (fontFamily: string) => void;

    /**
     * Override the game's MUI theme with custom options.
     * This allows complete control over colors, component styles, typography, etc.
     * Multiple overrides are merged in order, with later overrides taking precedence.
     *
     * @param overrides - Partial MUI ThemeOptions to merge with the base theme
     * @example
     * // Change the primary color scheme
     * addThemeOverride({
     *   palette: {
     *     primary: {
     *       main: '#1976d2',
     *       light: '#42a5f5',
     *       dark: '#1565c0',
     *     },
     *   },
     * });
     *
     * // Customize button styles
     * addThemeOverride({
     *   components: {
     *     MuiButton: {
     *       styleOverrides: {
     *         root: {
     *           borderRadius: '20px',
     *           textTransform: 'none',
     *         },
     *       },
     *     },
     *   },
     * });
     *
     * // Change background colors
     * addThemeOverride({
     *   palette: {
     *     background: {
     *       default: '#121212',
     *       paper: '#1e1e1e',
     *     },
     *   },
     * });
     */
    addThemeOverride: (overrides: Record<string, unknown>) => void;

    /**
     * Register a settings/options UI for this mod.
     * When registered, a settings cog will appear next to the mod in the Mods
     * tab of the settings screen. Clicking it opens a dialog with the provided
     * component, giving players control over mod-specific configuration.
     *
     * @param component - React component that renders the options UI
     * @example
     * registerOptionsUI(({ api }) => {
     *   const difficulty = api.useSelector((state) => state.mod.data?.myMod?.difficulty ?? 1);
     *   return (
     *     <Box>
     *       <Typography>Difficulty: {difficulty}</Typography>
     *       <api.components.GameButton onClick={() => api.actions.setModData('myMod', 'difficulty', difficulty + 1)}>
     *         Increase
     *       </api.components.GameButton>
     *     </Box>
     *   );
     * });
     */
    registerOptionsUI: (component: ModOptionsFC) => void;

    /**
     * Set a value in the global mod flags file.
     * Global flags persist across all saves and are injected into game flags automatically.
     * Use this to store mod data that is not tied to a specific save file.
     * @param flag - Flag name (will be stored as-is)
     * @param value - Numeric value to store
     * @example
     * setGlobalFlag('myMod_unlocked', 1);
     * setGlobalFlag('myMod_highScore', 42);
     */
    setGlobalFlag: (flag: string, value: number) => void;

    /**
     * Get all current global mod flags.
     * Returns the full string->number map that is persisted in the global mod flags file.
     * @returns Record of all global mod flags
     * @example
     * const flags = getGlobalFlags();
     * const highScore = flags['myMod_highScore'] ?? 0;
     */
    getGlobalFlags: () => Record<string, number>;

    /**
     * Register a custom keybinding for your mod.
     * Once registered, the keybinding is permanent for the session (mods cannot be unloaded without restarting the game).
     * Users can rebind registered keybindings in the game settings Controls tab.
     * @param definition - The keybinding definition including action name, category, display name, and default key
     * @example
     * registerKeybinding({
     *   action: 'myMod.specialAction',
     *   category: 'general',
     *   displayName: 'Special Action',
     *   description: 'Performs a special action',
     *   defaultKey: 'F',
     *   allowRebind: true,
     * });
     */
    registerKeybinding: (definition: KeybindingDefinition) => void;

    /**
     * Trigger a UI refresh/reset across the entire game.
     * This causes all components wrapped in UIRefreshWrapper (including the combat screen,
     * dual cultivation screen, and other screen components) to unmount and remount,
     * forcing them to re-read their state and re-render fresh.
     *
     * Use this when your mod has modified game state that requires UI components
     * to fully re-render, such as after batch updates to Redux state or when
     * replacing content that mods might have extended.
     *
     * @example
     * // After making changes that require a full UI refresh
     * api.actions.triggerUIReset();
     */
    triggerUIReset: () => void;
  };
  utils: {
    itemSelectionFlow: ItemSelectionFlow;
    /** Start combat setup from a combat payload and return the initialized state. */
    initCombat: (
      payload: CombatState,
      flags: Record<string, number>,
      inventoryItems: InventoryItemState[],
    ) => CurrentCombatState;
    /** Apply round-start effects and prepare the next combat steps. */
    beginRound: (state: CurrentCombatState) => CurrentCombatState;
    /** Advance one combat step. */
    advanceRound: (state: CurrentCombatState) => CurrentCombatState;
    /** Advance the current round to completion, optionally observing each step. */
    advanceRoundBurst: (
      state: CurrentCombatState,
      onStep?: (state: CurrentCombatState) => void,
      maxSteps?: number,
    ) => CurrentCombatState;
    /** Clone an initialized combat state without sharing mutable entity data. */
    cloneCombatState: (state: CurrentCombatState) => CurrentCombatState;
    /** Clear combat logs, messages and animation output from a simulation state. */
    dropRenderOutput: (state: CurrentCombatState) => void;
    /** Find auto-use items eligible for the supplied combat state. */
    getAvailableAutoUseItems: (
      slots: AutoUseItem[],
      entity: CombatEntity,
      opponent: CombatEntity | undefined,
      inventoryItems: ItemDesc[],
      pillTracking: Record<string, InventoryItemState>,
      autoUseRowTracking: Record<number, number>,
      enabled?: boolean,
    ) => Array<{ slot: AutoUseItem; rowIndex: number }>;
    /** Apply the eligible auto-use items to a combat state. */
    consumeAutoUseItems: (
      state: CurrentCombatState,
      available: Array<{ slot: AutoUseItem; rowIndex: number }>,
      inventoryItems: ItemDesc[],
      playerRealm: Realm,
      toxMultiplier: number,
      maxToxicity: number,
      pillsLimit: number,
      onSfx?: (name: 'Eat' | 'CraftFail' | 'CrystalCrack') => void,
    ) => { state: CurrentCombatState; consumedSlots: number[] };
    /** Observe raw hit damage and mitigation layers during a synchronous simulation. */
    withAssessmentObserver: <T>(
      next: (
        state: CurrentCombatState,
        receiver: CombatEntity,
        measurement: CombatAssessmentMeasurement,
        dealer: CombatEntity | undefined,
      ) => void,
      run: () => T,
    ) => T;
    /** Add the player's equipped gear, enchantment and harmony buffs to combat state. */
    initialisePlayerCombatEquipment: (
      player: PlayerEntity,
      combatEntity: CombatEntity,
      combatState: CurrentCombatState,
    ) => void;
    /** Select and apply the player's next stance according to its stored rules. */
    updatePlayerStanceFromRule: (
      player: PlayerEntity,
      playerState: CombatEntity,
      combatState: CurrentCombatState,
    ) => void;
    /**
     * Create an alpha variant of an enemy (stronger version).
     * @param enemy - Base enemy entity
     * @returns Enhanced enemy with increased stats
     * @example
     * const alphaBandit = alpha(bandit);
     * // Returns bandit with ~1.5x health and damage
     */
    alpha: (enemy: EnemyEntity) => EnemyEntity;

    /**
     * Create an alpha+ variant of an enemy (much stronger).
     * @param enemy - Base enemy entity
     * @returns Significantly enhanced enemy
     * @example
     * const eliteBoss = alphaPlus(demonLord);
     * // Returns enemy with ~2x stats and special abilities
     */
    alphaPlus: (enemy: EnemyEntity) => EnemyEntity;

    /**
     * Create realmbreaker variants (group of stronger enemies).
     * @param enemy - Base enemy template
     * @returns Array of enhanced enemies
     * @example
     * const demonHorde = realmbreaker(demon);
     * // Returns array of 3-5 demons with varied stats
     */
    realmbreaker: (enemy: EnemyEntity) => EnemyEntity[];

    /**
     * Create a corrupted variant of an enemy.
     * @param enemy - Base enemy entity
     * @returns Corrupted enemy with dark powers
     * @example
     * const corruptedBeast = corrupted(beast);
     * // Returns enemy with corruption buffs and abilities
     */
    corrupted: (enemy: EnemyEntity) => EnemyEntity;

    /**
     * Create a combat event from an enemy configuration.
     * @param enemy - Location enemy definition
     * @returns Location event that triggers combat
     */
    createCombatEvent: (enemy: LocationEnemy) => LocationEvent;
    /**
     * Create a monster culling quest.
     * @param monster - Enemy to defeat
     * @param location - Quest location
     * @param description - Quest description text
     * @param favour - Favour reward
     * @returns Complete quest object
     */
    createCullingMission: (
      monster: EnemyEntity,
      location: string,
      description: string,
      favour: number,
    ) => Quest;

    /**
     * Create an item collection quest.
     * @param item - Item to collect
     * @param location - Collection location
     * @param description - Quest description
     * @param favour - Favour reward
     * @returns Complete quest object
     */
    createCollectionMission: (
      item: Item,
      location: string,
      description: string,
      favour: number,
    ) => Quest;

    /**
     * Create a delivery quest with events.
     * @param items - Items to deliver
     * @param count - Number of items
     * @param location - Delivery location
     * @param description - Quest description
     * @param preDeliverySteps - Events before delivery
     * @param postDeliverySteps - Events after delivery
     * @param favour - Favour reward
     * @returns Complete quest object
     */
    createDeliveryMission: (
      items: Item[],
      count: number,
      location: string,
      description: string,
      preDeliverySteps: EventStep[],
      postDeliverySteps: EventStep[],
      favour: number,
    ) => Quest;
    /**
     * Create a hunt quest with rewards.
     * @param monster - Target monster
     * @param location - Hunt location
     * @param description - Quest description
     * @param encounter - Encounter text
     * @param spiritStones - Money reward
     * @param reputation - Reputation gain
     * @param reputationName - Faction name
     * @param maxReputation - Max reputation tier
     * @param characterEncounter - Optional NPC encounter
     * @returns Complete quest object
     */
    createHuntQuest: (
      monster: EnemyEntity,
      location: string,
      description: string,
      encounter: string,
      spiritStones: number,
      reputation: number,
      reputationName: string,
      maxReputation: ReputationTier,
      characterEncounter?: CharacterRequestEncounter,
    ) => Quest;

    /**
     * Create a pack hunting quest.
     * @param monster - Monster type in pack
     * @param location - Hunt location
     * @param description - Quest description
     * @param encounter - Encounter text
     * @param spiritStones - Money reward
     * @param reputation - Reputation gain
     * @param reputationName - Faction name
     * @param maxReputation - Max tier
     * @returns Complete quest object
     */
    createPackQuest: (
      monster: EnemyEntity,
      location: string,
      description: string,
      encounter: string,
      spiritStones: number,
      reputation: number,
      reputationName: string,
      maxReputation: ReputationTier,
    ) => Quest;

    /**
     * Create a delivery quest with full rewards.
     * @param location - Delivery destination
     * @param description - Quest description
     * @param predelivery - Pre-delivery events
     * @param item - Item to deliver
     * @param amount - Item count
     * @param postdelivery - Post-delivery events
     * @param spiritStones - Money reward
     * @param reputation - Reputation gain
     * @param reputationName - Faction name
     * @param maxReputation - Max tier
     * @returns Complete quest object
     */
    createDeliveryQuest: (
      location: string,
      description: string,
      predelivery: EventStep[],
      item: Item,
      amount: number,
      postdelivery: EventStep[],
      spiritStones: number,
      reputation: number,
      reputationName: string,
      maxReputation: ReputationTier,
    ) => Quest;

    /**
     * Create a fetch quest between locations.
     * @param title - Quest title
     * @param description - Quest description
     * @param srcLocation - Source location
     * @param srcHint - Hint for source
     * @param srcSteps - Source events
     * @param dstLocation - Destination location
     * @param dstHint - Hint for destination
     * @param dstSteps - Destination events
     * @param spiritStones - Money reward
     * @param reputation - Reputation gain
     * @param reputationName - Faction name
     * @param maxReputation - Max tier
     * @returns Complete quest object
     */
    createFetchQuest: (
      title: string,
      description: string,
      srcLocation: string,
      srcHint: string,
      srcSteps: EventStep[],
      dstLocation: string,
      dstHint: string,
      dstSteps: EventStep[],
      spiritStones: number,
      reputation: number,
      reputationName: string,
      maxReputation: ReputationTier,
    ) => Quest;
    /**
     * Create a crafting hall mission
     * @param recipe - Quest recipe
     * @param cost - Spirit Stone acceptance cost
     * @param location - Quest start location
     * @param appraiser - Quest start confirmation NPC
     * @param description - Quest description
     * @param introSteps - Pre Crafting quest steps
     * @param sublimeSteps - Sublime result quest steps
     * @param perfectSteps - Perfect result quest steps
     * @param basicSteps - Basic result quest steps
     * @param failureSteps - Failure result quest steps
     * @param favour - Sect favour granted on success
     */
    createCraftingMission: (
      recipe: Item,
      cost: number,
      location: string,
      appraiser: string,
      description: string,
      introSteps: EventStep[],
      sublimeSteps: EventStep[],
      perfectSteps: EventStep[],
      basicSteps: EventStep[],
      failureSteps: EventStep[],
      favour: number,
      craftingCompanion?: CharacterCraftingEncounter,
    ) => Quest;
    /**
     * Create a Q&A dialogue tree.
     * @param key - Unique key for the dialogue
     * @param questions - Array of questions/answers
     * @param exit - Exit option
     * @param showExitOnAllComplete - Show exit only after all questions
     * @returns Event steps for the dialogue
     */
    createQuestionAnswerList: (
      key: string,
      questions: QuestionAnswer[],
      exit: QuestionAnswer,
      showExitOnAllComplete?: boolean,
    ) => EventStep[];

    /**
     * Get expected health for a realm/progress.
     * @param realm - Cultivation realm
     * @param progress - Progress within realm
     * @returns Expected health value
     * @example
     * const health = getExpectedHealth('coreFormation', 'Middle');
     */
    getExpectedHealth: (realm: Realm, progress: RealmProgress) => number;

    /**
     * Get expected power for a realm/progress.
     * @param realm - Cultivation realm
     * @param progress - Progress within realm
     * @returns Expected power value
     * @example
     * const power = getExpectedPower('coreFormation', 'Late');
     */
    getExpectedPower: (realm: Realm, progress: RealmProgress) => number;

    /**
     * Get expected defense for a realm/progress.
     * @param realm - Cultivation realm
     * @param progress - Progress within realm
     * @returns Expected defense value
     * @example
     * const defense = getExpectedDefense('coreFormation', 'Early');
     */
    getExpectedDefense: (realm: Realm, progress: RealmProgress) => number;

    /**
     * Get expected barrier for a realm/progress.
     * @param realm - Cultivation realm
     * @param progress - Progress within realm
     * @returns Expected barrier value
     * @example
     * const barrier = getExpectedBarrier('coreFormation', 'Early');
     */
    getExpectedBarrier: (realm: Realm, progress: RealmProgress) => number;

    /**
     * Get expected toxicity resistance for a realm/progress.
     * @param realm - Cultivation realm
     * @param progress - Progress within realm
     * @returns Expected toxicity value
     * @example
     * const toxicity = getExpectedToxicity('coreFormation', 'Middle');
     */
    getExpectedToxicity: (realm: Realm, progress: RealmProgress) => number;

    /**
     * Get expected qi pool for crafting.
     * @param realm - Cultivation realm
     * @param progress - Progress within realm
     * @returns Expected pool value
     * @example
     * const pool = getExpectedPool('coreFormation', 'Late');
     */
    getExpectedPool: (realm: Realm, progress: RealmProgress) => number;

    /**
     * Get expected crafting intensity.
     * @param realm - Cultivation realm
     * @param progress - Progress within realm
     * @returns Expected intensity value
     * @example
     * const intensity = getExpectedIntensity('coreFormation', 'Late');
     */
    getExpectedIntensity: (realm: Realm, progress: RealmProgress) => number;

    /**
     * Get expected crafting control.
     * @param realm - Cultivation realm
     * @param progress - Progress within realm
     * @returns Expected control value
     * @example
     * const control = getExpectedControl('coreFormation', 'Early');
     */
    getExpectedControl: (realm: Realm, progress: RealmProgress) => number;

    /**
     * Get expected player combat power. This takes into account masteries, equipement, buffs, and other factors. Normally ~100x higher than getExpectedPower.
     * @param realm - Cultivation realm
     * @param progress - Progress within realm
     * @returns Expected power level
     * @example
     * const playerPower = getExpectedPlayerPower('coreFormation', 'Early');
     */
    getExpectedPlayerPower: (realm: Realm, progress: RealmProgress) => number;

    /**
     * Get expected artifact power.
     * @param realm - Cultivation realm
     * @param progress - Progress within realm
     * @returns Expected artifact power
     * @example
     * const artifactPower = getExpectedArtefactPower('coreFormation', 'Middle');
     */
    getExpectedArtefactPower: (realm: Realm, progress: RealmProgress) => number;

    /**
     * Calculate charisma for breakthrough rewards.
     * @param realm - Target realm
     * @param mult - Multiplier (typically 1.0-3.0)
     * @returns Charisma value
     * @example
     * const charisma = getBreakthroughCharisma('coreFormation', 1.5);
     */
    getBreakthroughCharisma: (realm: Realm, mult: number) => number;

    /**
     * Calculate clothing defense value.
     * @param realm - Required realm
     * @param scale - Scale factor (0.5-2.0 typical)
     * @returns Defense value
     * @example
     * const defense = getClothingDefense('coreFormation', 1.2);
     */
    getClothingDefense: (realm: Realm, scale: number) => number;

    /**
     * Calculate clothing charisma value.
     * @param realm - Required realm
     * @param mult - Multiplier (1.0-3.0 typical)
     * @returns Charisma value
     * @example
     * const charisma = getClothingCharisma('coreFormation', 2.0);
     */
    getClothingCharisma: (realm: Realm, mult: number) => number;

    /**
     * Get qi amount to be used for qi rewards
     * @param realm - Target realm
     * @param realmProgress - Progress level
     * @returns Qi amount
     * @example
     * const qi = getRealmQi('coreFormation', 'Late');
     */
    getRealmQi: (realm: Realm, realmProgress: RealmProgress) => number;

    /**
     * Get qi cost for breakthrough.
     * @param realm - Current realm
     * @param realmProgress - Current progress
     * @returns Qi cost
     * @example
     * const qiCost = getBreakthroughQi('coreFormation', 'Late');
     */
    getBreakthroughQi: (realm: Realm, realmProgress: RealmProgress) => number;

    /**
     * Get maximum qi the player can hold
     * @param realm - Player realm
     * @param realmProgress - Progress level
     * @returns Max qi pool
     * @example
     * const maxQi = getMaxQi('coreFormation', 'Late');
     */
    getMaxQi: (realm: Realm, realmProgress: RealmProgress) => number;

    /**
     * Calculate the maximum Qi Droplets the player can hold based on their condensation art and breakthrough state.
     * @param player - The player entity with realm and stats
     * @param breakthrough - The current breakthrough state including condensation art and vessel
     * @returns Maximum number of Qi Droplets the player can hold (0 if no vessel)
     * @example
     * const maxDroplets = utils.getMaxQiDroplets(player, breakthrough);
     */
    getMaxQiDroplets: (player: PlayerEntity, breakthrough: BreakthroughState) => number;

    /**
     * Scale a numeric reward amount to a value appropriate for the player's realm and progress.
     * @param base - Base reward amount
     * @param realm - Player realm
     * @param progress - Realm progress
     * @returns Scaled reward
     * @example
     * const reward = getNumericReward(100, 'coreFormation', 'Middle');
     */
    getNumericReward: (base: number, realm: Realm, progress: RealmProgress) => number;

    /**
     * Create a flag reference string.
     * @param flag - Flag name
     * @returns Flag reference for conditions
     * @example
     * const flagRef = flag('quest complete'); // Returns 'quest_complete'
     */
    flag: (flag: string) => string;

    /**
     * Calculate crafting equipment stats.
     * @param realm - Equipment realm
     * @param realmProgress - Progress level
     * @param factors - Stat multipliers for pool/control/intensity
     * @param type - Equipment type ('cauldron' or 'flame')
     * @returns Crafting statistics
     * @example
     * getCraftingEquipmentStats('coreFormation', 'Middle', { pool: 1.2, control: 1.0, intensity: 0.8 }, 'cauldron');
     */
    getCraftingEquipmentStats: (
      realm: Realm,
      realmProgress: RealmProgress,
      factors: { pool: number; control: number; intensity: number },
      type: 'cauldron' | 'flame',
    ) => Partial<{ [key in CraftingStatistic]: number }>;

    /**
     * Evaluate an expression with game flags.
     * @param exp - Expression string
     * @param flags - Current flag values
     * @returns Evaluated result (floored to integer)
     * @example
     * evalExp('10 * quest_stage + 50', { quest_stage: 3 }); // Returns 80
     */
    evalExp: (exp: string, flags: Record<string, number>) => number;

    /**
     * Evaluate expression without flooring.
     * @param exp - Expression string
     * @param flags - Current flag values
     * @returns Evaluated result (decimal allowed)
     * @example
     * evalExpNoFloor('charisma * 1.5', { charisma: 10 }); // Returns 15.0
     */
    evalExpNoFloor: (exp: string, flags: Record<string, number>) => number;

    /**
     * Get pill effectiveness multiplier for realm.
     * @param realm - Player realm
     * @returns Multiplier value
     * @example
     * const mult = getPillRealmMultiplier('coreFormation');
     */
    getPillRealmMultiplier: (realm: Realm) => number;

    /**
     * Wrap text in a colored span for event text.
     * @param text - Text to color
     * @param col - CSS color value
     * @returns HTML string with colored text
     * @example
     * col('Important!', '#ff0000');
     */
    col: (text: string | number, col: string) => string;

    /**
     * Format text as a location name (purple color).
     * @param text - Location name
     * @returns HTML string with location styling
     * @example
     * loc('Liang Tiao Village');
     */
    loc: (text: string | number) => string;

    /**
     * Format a realm with optional progress as styled text.
     * @param realm - Cultivation realm
     * @param progress - Optional realm progress
     * @returns HTML string with realm styling
     * @example
     * rlm('coreFormation', 'Middle');
     */
    rlm: (realm: Realm, progress?: RealmProgress) => string;

    /**
     * Format a number with styling for event text.
     * @param number - Number to format
     * @returns HTML string with number styling
     * @example
     * num(1000); // Returns formatted "1,000" with styling
     */
    num: (number: string | number) => string;

    /**
     * Format text as a buff name (pink color).
     * @param buff - Buff name
     * @returns HTML string with buff styling
     * @example
     * buf('Empowered Blood');
     */
    buf: (buff: string) => string;

    /**
     * Format text as an item name (pink color).
     * @param item - Item name
     * @returns HTML string with item styling
     * @example
     * itm('Spirit Core (III)');
     */
    itm: (item: string) => string;

    /**
     * Format text as a character name (green color).
     * @param text - Character name
     * @returns HTML string with character styling
     * @example
     * char('Elder Zhang');
     */
    char: (text: string | number) => string;

    /**
     * Format a technique element with styling.
     * @param element - Technique element type
     * @returns HTML string with element styling
     * @example
     * elem('fire');
     */
    elem: (element: TechniqueElement) => string;

    /** Expand tooltip markup tags (e.g. `<num>`, `<name>`, `<good>`, `<bad>`) into HTML spans. */
    expandTooltipTags: (tooltip: string) => string;

    /** Substitute `{key}` placeholders and expand tooltip markup tags, appending a period. */
    expandTooltipTemplate: (
      template: string,
      templateValues: Map<string, string>,
      addPeriod?: boolean,
    ) => string;

    /** Parse an expanded tooltip string into a React node, preserving `<glitch>` tags as `<GlitchText>`. */
    parseTooltipLine: (tooltip: string) => React.ReactNode;

    /**
     * Evaluate a Scaling object against current variables.
     * Applies base value, stat/scaling multipliers, equations, custom scaling, max constraints, and stance length division.
     * @param scaling - The scaling definition
     * @param variables - Current variable values (stats, buffs, etc.)
     * @param stanceLength - Number of techniques in the current stance
     * @param preMaxTransform - Optional transform applied before max constraint
     * @returns The computed numeric value
     */
    evaluateScaling: (
      scaling: Scaling,
      variables: Record<string, number>,
      stanceLength: number,
      preMaxTransform?: (value: number) => number,
    ) => number;

    /**
     * Calculate crit multiplier with overflow conversion for crafting.
     * Crit chance over 100% is converted to bonus crit multiplier at a 1:1.5 ratio.
     * @param critChance - The total crit chance (can be > 100%)
     * @param critMultiplier - The crit multiplier (as percentage, e.g., 200 for 2x)
     * @returns Object with multiplier, critCount, and didCrit
     */
    calculateCraftingOvercrit: (
      critChance: number,
      critMultiplier: number,
    ) => { multiplier: number; critCount: number; didCrit: boolean };

    /**
     * Get the maximum achievable completion for a recipe.
     * @param recipe - The recipe item
     * @param recipeStats - The crafting recipe stats
     * @param realm - The player's realm
     * @returns Object with flat value and percentage
     */
    getMaxCompletion: (
      recipe: RecipeItem,
      recipeStats: CraftingRecipeStats,
      realm: Realm,
      maxStepsBoost?: number,
    ) => { flat: number; percentage: number };

    /**
     * Get the maximum achievable perfection for a recipe.
     * @param recipe - The recipe item
     * @param recipeStats - The crafting recipe stats
     * @param realm - The player's realm
     * @param maxStepsBoost - Optional bonus threshold steps from buffs
     *   (`bonusMaximumQuality`); defaults to 0 for the unscaled cap.
     * @returns Object with flat value and percentage
     */
    getMaxPerfection: (
      recipe: RecipeItem,
      recipeStats: CraftingRecipeStats,
      realm: Realm,
      maxStepsBoost?: number,
    ) => { flat: number; percentage: number };

    /**
     * Check whether a crafting technique can be used given current state.
     * Validates pool cost, buff costs, condition requirements, buff requirements, toxicity capacity, stability, and cooldown.
     * @param technique - The crafting technique to check
     * @param variables - Current crafting variable values
     * @param poolCost - The pool cost of the technique
     * @param condition - The current crafting condition
     * @returns Whether the technique can be used
     */
    canUseAction: (
      technique: CraftingTechnique,
      variables: Record<string, number>,
      poolCost: number,
      condition: CraftingCondition,
    ) => boolean;

    /**
     * Get a full Item from an item descriptor (name + optional enchantment, augment, etc.).
     * Resolves techniques, manuals, blueprints, crafting actions, and regular items,
     * then applies harmony augment bonuses and enchantments.
     * @param desc - Item descriptor with name and optional properties
     * @returns Fully resolved Item
     * @example
     * const item = getFullItem({ name: 'Spirit Core (III)', harmonyAugment: { type: 'forge', quality: 3 } });
     */
    getFullItem: (
      desc:
        | {
            name: string;
            stacks?: number;
            enchantment?: EnchantmentDesc;
            hiddenPotential?: number;
            harmonyAugment?: HarmonyAugment;
            attunements?: ItemDesc['attunements'];
          }
        | undefined,
    ) => Item;

    /**
     * Resolve a KnownCraftingTechnique into a full CraftingTechnique with masteries applied.
     * @param known - The known crafting technique reference
     * @returns Fully resolved CraftingTechnique
     * @example
     * const technique = craftingTechniqueFromKnown(knownTechnique);
     */
    craftingTechniqueFromKnown: (known: KnownCraftingTechnique | undefined) => CraftingTechnique;

    /**
     * Resolve a KnownTechnique into a full Technique with masteries applied.
     * @param known - The known technique reference
     * @returns Fully resolved Technique
     * @example
     * const technique = techniqueFromKnown(knownTechnique);
     */
    techniqueFromKnown: (known: KnownTechnique | undefined) => Technique;

    /**
     * Scale an enemy entity to a different realm and progress.
     * Adjusts stances to fill available technique slots.
     * @param base - Base enemy entity template
     * @param realm - Target realm
     * @param realmProgress - Target realm progress
     * @returns Scaled enemy entity
     * @example
     * const scaledBandit = scaleEnemy(bandit, 'coreFormation', 'Middle');
     */
    scaleEnemy: (base: EnemyEntity, realm: Realm, realmProgress: RealmProgress) => EnemyEntity;

    /**
     * Calculate expected HP for an enemy based on its realm, progress, and battle length.
     * @param enemy - Enemy entity definition
     * @returns Expected HP value
     * @example
     * const hp = calculateEnemyHp(myEnemy);
     */
    calculateEnemyHp: (enemy: EnemyEntity) => number;

    /**
     * Calculate expected power for an enemy based on its realm, progress, difficulty, and battle length.
     * @param enemy - Enemy entity definition
     * @returns Expected power value
     * @example
     * const power = calculateEnemyPower(myEnemy);
     */
    calculateEnemyPower: (enemy: EnemyEntity) => number;

    /**
     * Create a full CombatEntity from an EnemyEntity definition.
     * Applies equipment, stats, mod hooks, and spawn conditions.
     * @param enemy - Enemy entity definition
     * @param gameFlags - Current game flags
     * @returns Fully resolved combat entity
     * @example
     * const combatEntity = createEnemyCombatEntity(myEnemy, {});
     */
    createEnemyCombatEntity: (
      enemy: EnemyEntity,
      gameFlags: Record<string, number>,
    ) => CombatEntity;

    /**
     * Create a full CombatEntity from a player for combat tooltips and calculations.
     * Applies breakthrough stats, scaling, destines, and mod hooks.
     * @param player - Player entity definition
     * @param breakthrough - Current breakthrough state
     * @param gameFlags - (Optional) Current game flags
     * @returns Fully resolved combat entity
     * @example
     * const combatEntity = createPlayerCombatEntity(player, breakthrough, {});
     */
    createPlayerCombatEntity: (
      player: PlayerEntity,
      breakthrough: BreakthroughState,
      gameFlags?: Record<string, number>,
    ) => CombatEntity;

    /**
     * Create a full CraftingEntity from a player for crafting tooltips and calculations.
     * Applies breakthrough stats, crafting skill, characters, and mod hooks.
     * @param player - Player entity definition
     * @param breakthrough - Current breakthrough state
     * @param characters - (Optional) Characters state for companion bonuses
     * @param options - (Optional) Options such as noCompanionBuff
     * @param gameFlags - (Optional) Current game flags
     * @returns Fully resolved crafting entity
     * @example
     * const craftingEntity = createPlayerCraftingEntity(player, breakthrough);
     */
    createPlayerCraftingEntity: (
      player: PlayerEntity,
      breakthrough: BreakthroughState,
      characters?: CharactersState,
      options?: { noCompanionBuff?: boolean },
      gameFlags?: Record<string, number>,
    ) => CraftingEntity;

    /**
     * Convert a BattleLength enum value to a numeric time-to-kill multiplier.
     * @param battleLength - Battle length setting
     * @returns TTK multiplier
     * @example
     * const ttk = battleLengthToTTK('medium'); // Returns 4
     */
    battleLengthToTTK: (battleLength: BattleLength) => number;

    /**
     * Convert an EnemyDifficulty enum value to a numeric damage multiplier.
     * @param difficulty - Enemy difficulty setting
     * @returns Damage multiplier
     * @example
     * const dmgMult = difficultyToDamage('hard'); // Returns 1.2
     */
    difficultyToDamage: (difficulty: EnemyDifficulty) => number;

    /**
     * Calculate the spirit stone cost of an item based on kind, realm, rarity, quality, and enchantment.
     * @param item - Fully resolved item
     * @returns Spirit stone cost
     * @example
     * const cost = getItemCost(myItem);
     */
    getItemCost: (item: Item) => number;

    /**
     * Derive crafting recipe difficulty stats (stability, completion, perfection, condition type).
     * @param recipe - Recipe item definition
     * @param gameFlags - Current game flags
     * @returns Crafting recipe stats
     * @example
     * const stats = deriveRecipeDifficulty(myRecipe, {});
     */
    deriveRecipeDifficulty: (
      recipe: RecipeItem,
      gameFlags: Record<string, number>,
    ) => CraftingRecipeStats;

    /**
     * Get the number of technique slots in a stance for a given realm.
     * @param realm - Cultivation realm
     * @returns Number of technique slots
     * @example
     * const slots = getTechniqueSlots('coreFormation'); // Returns 6
     */
    getTechniqueSlots: (realm: Realm) => number;

    /**
     * Get maximum toxicity capacity for a realm.
     * @param realm - Cultivation realm
     * @returns Max toxicity value
     * @example
     * const maxTox = getMaxToxicity('qiCondensation');
     */
    getMaxToxicity: (realm: Realm) => number;

    /**
     * Calculate damage after defense, protection, DR, and vulnerability.
     * @param attackPower - Raw attack power
     * @param defenderDefense - Defender's defense stat
     * @param defenderDr - Defender's damage reduction (0-1)
     * @param defenderDefenseFactor - Defense scaling factor
     * @param defenderVulnerability - Vulnerability percentage
     * @param realm - Combat realm
     * @param realmProgress - Realm progress
     * @param defenderProtection - Defender's protection stat
     * @returns Final damage value
     */
    calculateDamage: (
      attackPower: number,
      defenderDefense: number,
      defenderDr: number,
      defenderVulnerability: number,
      realm: Realm,
      realmProgress: RealmProgress,
      defenderProtection: number,
    ) => number;

    /**
     * Format a number for display (e.g. 1000 -> "1,000").
     * @param number - Number to format
     * @returns Formatted string
     * @example
     * formatNumber(12500); // "12,500"
     */
    formatNumber: (number: number) => string;

    /**
     * Get the stat scaling multiplier for a realm and progress.
     * Used to scale base stats to appropriate power levels.
     * @param realm - Cultivation realm
     * @param progress - Realm progress
     * @returns Scaling multiplier
     * @example
     * const scaling = getPlayerRealmScaling('coreFormation', 'Middle');
     */
    getPlayerRealmScaling: (realm: Realm, progress: RealmProgress) => number;

    /**
     * Resolve all combat variables from a CombatEntity (stats, buffs, derived values).
     * Useful for inspecting or testing enemy/player combat state.
     * @param entity - Combat entity to extract variables from
     * @param opponent - Optional opponent for target-relative variables
     * @returns Record of all combat variables
     * @example
     * const vars = getVariablesFromEntity(combatEntity);
     * console.log(vars.power, vars.hp, vars.maxhp);
     */
    getVariablesFromEntity: (
      entity: CombatEntity,
      opponent?: CombatEntity,
    ) => Record<string, number>;

    /**
     * Calculate how many hits a Scaling object produces given variables.
     * @param scaling - The scaling definition
     * @param variables - Current variable values
     * @param slots - Number of technique slots
     * @returns Number of hits
     */
    calculateHits: (scaling: Scaling, variables: Record<string, number>, slots: number) => number;

    /**
     * Calculate a base stat from physical stats, before realm and other modifiers.
     * Pass all six physical stats, using effective stats for combat/crafting.
     * @example
     * const critChance = getPhysicalStatValue('critchance', player.physicalStats)
     */
    getPhysicalStatValue: (
      effect: PhysicalStatEffect,
      stats: Record<PhysicalStatistic, number>,
      forged?: ForgedPhysicalStats,
    ) => number;

    /**
     * Convert raw affinity points to an affinity multiplier.
     * @param points - Raw affinity points
     * @returns Affinity multiplier
     */
    getAffinityMultiplier: (points: number) => number;

    /**
     * Get the UI border color for an item kind.
     * @param kind - Item kind
     * @returns CSS color string
     * @example
     * const color = getItemBorderCol('pill'); // '#7c4c85'
     */
    getItemBorderCol: (kind: ItemKind) => string;

    /**
     * Get craft skill bonus multiplier from raw craft skill value.
     * @param craftSkill - Raw craft skill number
     * @returns Bonus multiplier (e.g. 0.33 = +33%)
     */
    getCraftSkillBonus: (craftSkill: number) => number;

    /**
     * Get the craft skill cap for a realm and progress.
     * Players stop earning craft skill from recipes at or below this cap.
     * @param realm - Cultivation realm
     * @param realmProgress - Realm progress
     * @returns Craft skill cap
     */
    getCraftSkillCap: (realm: Realm, realmProgress: RealmProgress) => number;

    /**
     * Calculate charisma-based price discount multiplier.
     * @param charisma - Player's charisma value
     * @param realm - Item's realm
     * @returns Discount multiplier (0.1 to 1.0, lower = bigger discount)
     */
    getCharismaDiscount: (charisma: number, realm: Realm | 'any') => number;

    /**
     * Calculate reputation-based price discount.
     * @param reputation - Current reputation value
     * @returns Discount as a fraction (e.g. 0.15 = 15% off)
     */
    getReputationDiscount: (reputation: number) => number;

    /**
     * Convert a numeric reputation value to a named tier.
     * @param reputation - Current reputation value
     * @returns Reputation tier name
     * @example
     * getReputationTierName(500); // 'honoured'
     */
    getReputationTierName: (reputation: number) => ReputationTier;

    /**
     * Get the technique element associated with a calendar year.
     * Elements cycle every 6 years starting from 1066.
     * @param year - In-game year
     * @returns Technique element for that year
     * @example
     * getYearElement(1066); // 'blood'
     * getYearElement(1067); // 'blossom'
     */
    getYearElement: (year: number) => TechniqueElement;

    /**
     * Resolve all crafting variables from a CraftingEntity, recipe stats, and progress.
     * Returns actual stat values after applying buffs, conditions, and scaling.
     * @param entity - The crafting entity
     * @param recipe - The crafting recipe stats
     * @param progress - The current crafting progress state
     * @returns Record of all crafting variables
     * @example
     * const vars = getVariablesFromCraftingEntity(entity, recipeStats, progress);
     * console.log(vars.control, vars.intensity, vars.pool);
     */
    getVariablesFromCraftingEntity: (
      entity: CraftingEntity,
      recipe: CraftingRecipeStats,
      progress: ProgressState,
    ) => Record<string, number>;

    /**
     * Calculate guaranteed bonus count and chance for the next bonus from a value/target pair.
     * Uses exponential scaling (1.3x per tier).
     * @param value - The current accumulated value
     * @param target - The base target threshold
     * @returns Object with guaranteed count, bonus chance fraction, and next threshold
     * @example
     * const result = getBonusAndChance(250, 100);
     * // { guaranteed: 2, bonusChance: 0.38, nextThreshold: 269 }
     */
    getBonusAndChance: (
      value: number,
      target: number,
    ) => { guaranteed: number; bonusChance: number; nextThreshold: number };

    /**
     * Get the effective value of a crafting statistic after applying buffs and condition effects.
     * @param stat - The crafting statistic to evaluate
     * @param entity - The crafting entity
     * @param condition - The current crafting condition
     * @param recipeConditionEffect - The recipe's condition effect configuration
     * @param progress - The current crafting progress
     * @param recipeStats - The recipe stats
     * @returns The effective stat value
     */
    getActualCraftingStat: (
      stat: CraftingStatistic,
      entity: CraftingEntity,
      condition: CraftingCondition,
      recipeConditionEffect: RecipeConditionEffect,
      progress: ProgressState,
      recipeStats: CraftingRecipeStats,
    ) => number;

    /**
     * Evaluate a crafting technique condition against current state.
     * Supports buff counts, pool/perfection/stability/completion/toxicity percentages,
     * expression conditions, and random chance.
     * @param condition - The condition to evaluate
     * @param entity - The crafting entity
     * @param variables - Current crafting variables
     * @param selfStacks - Stack count of the technique's own buff
     * @param progress - Current crafting progress
     * @param state - Full crafting state
     * @returns Whether the condition is met
     */
    evaluateCraftingCondition: (
      condition: CraftingTechniqueCondition,
      entity: CraftingEntity,
      variables: Record<string, number>,
      selfStacks: number,
      progress: ProgressState,
      state: CraftingState,
    ) => boolean;

    /**
     * Calculate the final Qi (pool) and Stability costs for a crafting technique after
     * all modifiers are applied: condition effects, buff cost-percentage modifiers, and
     * mastery reductions already baked into the technique.
     *
     * Pass the technique through `craftingTechniqueFromKnown` first so that mastery
     * cost reductions (mastery kinds: 'poolcost' / 'stabilitycost') are already reflected
     * as reduced `poolCost` / `stabilityCost` values on the technique object.
     *
     * Rounding matches the game engine:
     *  - Pool cost:      Math.floor at each condition step, then Math.floor on buff modifier.
     *  - Stability cost: Math.ceil on buff modifier, then Math.floor at each condition step.
     *
     * @param technique - Fully resolved crafting technique.
     * @param entity    - Current crafting entity (buffs, stats).
     * @param recipe    - Recipe stats (condition effect tables).
     * @param progress  - Current crafting progress (active condition, harmony, etc.).
     * @returns Final pool (Qi) and stability costs as non-negative integers.
     * @example
     * const technique = craftingTechniqueFromKnown(knownTechnique);
     * const { poolCost, stabilityCost } = getActionCost(technique, entity, recipeStats, progress);
     */
    getActionCost: (
      technique: CraftingTechnique,
      entity: CraftingEntity,
      recipe: CraftingRecipeStats,
      progress: ProgressState,
    ) => { poolCost: number; stabilityCost: number };

    /**
     * Predict the next crafting condition that will be added to the condition queue.
     * This is the same function the game engine calls each turn to extend the preview window.
     *
     * The result is probabilistic — calling it multiple times with identical inputs can
     * return different values. Use it to simulate condition sequences or build UI previews.
     *
     * @param progress - Current crafting progress state.
     * @param entity - Optional crafting entity, so buffs carrying
     * `discordantConditions` rewrite the roll the way they do in a live craft.
     * @returns The predicted next CraftingCondition.
     * @example
     * const next = getNextCondition(progress, entity);
     * console.log('Upcoming condition:', next);
     */
    getNextCondition: (progress: ProgressState, entity?: CraftingEntity) => CraftingCondition;

    /**
     * Stable non-localized identifier for the Completion Bonus buff.
     * Use this constant when filtering or inspecting entity buffs so that your mod
     * code is not coupled to the raw string literal.
     * @example
     * const bonusStacks = entity.buffs.find(b => b.name === completionBonusBuffName)?.stacks ?? 0;
     */
    completionBonusBuffName: string;

    defaultRecipeStats: CraftingRecipeStats;
    defaultProgressState: ProgressState;

    /**
     * Translate a string or translatable value to the current language.
     * @param value - The string or translatable object to translate
     * @param variables - Optional variables to substitute in the translation
     * @param context - Optional context key for disambiguation
     * @returns The translated string
     * @example
     * t('Hello world');
     * t('You have {count} items', { count: 5 });
     */
    t: (
      value: Translatable,
      variables?: Record<string, Translatable | number>,
      context?: string,
    ) => string;

    /**
     * Create a deferred translation object. Use this in data definitions instead of t().
     * The translation is resolved at render time, not at module load time.
     * @param key - The English text (also serves as the translation key)
     * @param variables - Optional variables to substitute when resolved
     * @param context - Optional context key for disambiguation
     * @returns A TranslatableString object to be resolved later
     * @example
     * const item = {
     *   name: 'Spirit Core',
     *   description: tr('A dense crystallisation of pure qi.'),
     * };
     */
    tr: (
      key: string,
      variables?: Record<string, Translatable | number>,
      context?: string,
    ) => TranslatableString;

    /**
     * Save the current game state to a character-scoped backup file.
     * Throws if no save is loaded or if the write fails.
     * @param filename - Name of the backup file (e.g. 'quicksave-001.json')
     */
    makeSave: (filename: string) => Promise<void>;

    /**
     * Load game state from a character-scoped backup file, replacing current state.
     * Throws if no save is loaded or if the file cannot be read.
     * @param filename - Name of the backup file to load
     */
    loadSave: (filename: string) => Promise<void>;

    /**
     * List all backup save files available for the current character.
     * Throws if no save is loaded.
     * @returns Array of backup file metadata
     */
    listSaves: () => Promise<BackupFileInfo[]>;

    /**
     * Display a toast notification on the screen.
     * @param message - The text message or ReactNode to display
     * @param timeout - Optional timeout in milliseconds (default 3000ms)
     * @param style - Optional toast style: 'info' (default), 'success', 'warning', 'error'
     * @param customStyle - Optional custom styling { bg?, border?, color? }
     * @example
     * showToast('Item added to inventory');
     * showToast('Quest completed!', 5000);
     * showToast('Warning message', 3000, 'warning');
     * showToast('Error!', 5000, 'error');
     * showToast(<div><button>Click me</button></div>, 5000, 'info', { bg: '#ff0000', color: '#ffffff' });
     */
    showToast: (
      message: React.ReactNode,
      timeout?: number,
      style?: 'info' | 'success' | 'warning' | 'error',
      customStyle?: { bg?: string; border?: string; color?: string },
    ) => void;

    /**
     * Determine the current screen/game state from the Redux root state.
     * @param rootState - The Redux root state
     * @returns The current screen type identifier
     * @example
     * const screen = determineCurrentScreen(store.getState());
     */
    determineCurrentScreen: (rootState: RootState) => ScreenType;

    /**
     * Get the current keybind value for a registered keybinding action.
     * Use this to check what key is currently bound to an action, useful for
     * displaying key hints in custom UI or handling key events outside React components.
     * @param action - The action name (e.g., 'myMod.specialAction')
     * @returns The keybind info including displayText (e.g., 'Shift+F12'), code (e.g., 'F12'),
     *          and modifier booleans (ctrlKey, altKey, shiftKey), or undefined if not bound
     * @example
     * const key = modAPI.utils.getRegisteredKeybindValue('myMod.specialAction');
     * if (key) {
     *   console.log(`Special action is bound to ${key.displayText}`);
     *   // Match against KeyboardEvent:
     *   // if (event.code === key.code && event.shiftKey === key.shiftKey) { ... }
     * }
     */
    getRegisteredKeybindValue: (action: string) => RegisteredKeybind | undefined;

    /**
     *
     * @returns true if a save is currently loaded and game state is available, false otherwise.
     */
    getHasSaveLoaded: () => boolean;

    /**
     * Shuffle an array into a new random order.
     * @param array - Array to shuffle
     * @returns A new shuffled array (original is not mutated)
     * @example
     * const shuffled = shuffleArray([1, 2, 3, 4, 5]);
     */
    shuffleArray: <T>(array: T[]) => T[];

    /**
     * Get a random integer between min and max (inclusive).
     * @param min - Minimum value (inclusive)
     * @param max - Maximum value (inclusive)
     * @returns Random integer
     * @example
     * const roll = randomInt(1, 100);
     */
    randomInt: (min: number, max: number) => number;

    /**
     * Capitalize the first letter of a string.
     * @param str - String to capitalize
     * @returns String with first letter uppercased
     * @example
     * capitalise('hello'); // 'Hello'
     */
    capitalise: (str: string) => string;

    /**
     * Generate a random Chinese-style name (surname + forename).
     * @param sex - Optional gender bias: 'male', 'female', or undefined for random
     * @returns Object with forename and surname strings
     * @example
     * const { forename, surname } = generateChineseName('female');
     */
    generateChineseName: (sex?: 'male' | 'female') => { forename: string; surname: string };

    /**
     * Get the combat stats of a character as an EnemyEntity.
     * Useful for using character stats in custom combat encounters.
     * @param character - The character definition
     * @param characterData - The characters redux state
     * @param flags - Current game flags
     * @returns EnemyEntity built from the character's current stats
     * @example
     * const characterEntity = getCharacterStats(character, charactersState, flags);
     * api.actions.startCombat([characterEntity], []);
     */
    getCharacterStats: (
      character: Character,
      characterData: CharactersState,
      flags: Record<string, number>,
    ) => EnemyEntity;

    /**
     * Get all active destinies for a player (applying upgradable destiny deduplication).
     * @param player - The player entity
     * @returns Array of active Destiny objects
     * @example
     * const destinies = getDestinies(player);
     * for (const destiny of destinies) { ... }
     */
    getDestinies: (player: PlayerEntity) => Destiny[];

    /**
     * Calculate the player's total mastery points from dantian, month buffs, mount, clothing, and condensation art.
     * @param player - The player entity
     * @param breakthrough - The current breakthrough state
     * @returns Total mastery points available
     */
    getMasteryPoints: (player: PlayerEntity, breakthrough: BreakthroughState) => number;

    /**
     * Get the player's total lifespan including destiny bonuses.
     * @param player - The player entity
     * @param breakthrough - The current breakthrough state
     * @returns Total lifespan value
     */
    getLifeSpan: (player: PlayerEntity, breakthrough: BreakthroughState) => number;

    /**
     * Convert a battlesense stat value to its bonus amount.
     * @param battlesense - The raw battlesense stat value
     * @returns Bonus value (ceil(battlesense / 5))
     * @example
     * getBattlesenseBonus(25); // 5
     */
    getBattlesenseBonus: (battlesense: number) => number;

    /**
     * Calculate combat power from its component buckets.
     * @param buckets - Power breakdown: basePower, enhancement, buffPower, affinityMult, boostMult, masteryMult
     * @returns Total calculated power
     */
    calculatePower: (buckets: {
      basePower: number;
      enhancement: number;
      buffPower: number;
      affinityMult: number;
      boostMult: number;
      masteryMult: number;
    }) => number;

    /**
     * Calculate raw qi absorption value for a player.
     * @param player - The player entity
     * @param breakthrough - The current breakthrough state
     * @returns Raw qi absorption value
     */
    getQiAbsorption: (player: PlayerEntity, breakthrough: BreakthroughState) => number;

    /**
     * Calculate the qi absorption multiplier (how fast the player gains qi per tick).
     * @param player - The player entity
     * @param breakthrough - The current breakthrough state
     * @returns Absorption multiplier (e.g. 1.2 = 20% faster)
     */
    getQiAbsorptionMultiplier: (player: PlayerEntity, breakthrough: BreakthroughState) => number;

    /**
     * Calculate a mount's speed stat for a given realm and progress.
     * @param realm - Cultivation realm
     * @param realmProgress - Realm progress
     * @param mult - Speed multiplier from the mount item
     * @returns Mount speed value
     */
    getMountSpeed: (realm: Realm, realmProgress: RealmProgress, mult: number) => number;

    /**
     * Calculate the player's raw move speed value from mount, buffs, and condensation art enchantments.
     * @param player - The player entity
     * @param breakthrough - The current breakthrough state
     * @returns Raw move speed value
     */
    getMoveSpeed: (player: PlayerEntity, breakthrough: BreakthroughState) => number;

    /**
     * Calculate the player's travel time multiplier from their move speed.
     * Lower values mean faster travel. No mount is a significant penalty.
     * @param player - The player entity
     * @param breakthrough - The current breakthrough state
     * @returns Travel time multiplier (e.g. 0.8 = 20% faster travel)
     */
    getMoveSpeedMultiplier: (player: PlayerEntity, breakthrough: BreakthroughState) => number;

    /**
     * Get a human-readable move speed string (e.g. "+20" or "-10").
     * @param player - The player entity
     * @param breakthrough - The current breakthrough state
     * @returns Formatted speed string
     */
    getReadableMoveSpeed: (player: PlayerEntity, breakthrough: BreakthroughState) => string;

    /**
     * Get the exploration bonus from the player's equipped mount.
     * This is an additive bonus — a bonus of 1 means 1 explore counts as 2.
     * @param player - The player entity
     * @returns Exploration bonus count
     */
    getExplorationBonus: (player: PlayerEntity) => number;

    /**
     * Get the total exploration amount per explore action (base 1 + any bonuses).
     * @param player - The player entity
     * @returns Total exploration amount per action
     */
    getExplorationAmount: (player: PlayerEntity) => number;

    /**
     * Calculate the effective toxicity of a pill before rounding.
     * Applies toxicity resistance and realm-based scaling penalty.
     * Use Math.ceil() in combat contexts and Math.floor() in crafting contexts.
     * @param pill - Pill descriptor with toxicity and realm
     * @param playerRealm - Player's current realm
     * @param toxMultiplier - Player's toxicity resistance multiplier (1 = no resistance)
     * @returns Effective toxicity before rounding
     */
    getEffectivePillToxicity: (
      pill: { toxicity: number; realm: Realm | 'any' },
      playerRealm: Realm,
      toxMultiplier: number,
    ) => number;

    /**
     * Get the additional toxicity multiplier when a player of consumerRealm takes a pill for pillRealm.
     * Each realm above the consumer's realm adds 30% extra toxicity. Returns 0 for same or lower realm pills.
     * @param consumerRealm - Player's current realm
     * @param pillRealm - Realm the pill is intended for
     * @returns Penalty multiplier (e.g. 0.3 = 30% extra toxicity per realm above)
     */
    getPillRealmPenalty: (consumerRealm: Realm, pillRealm: Realm) => number;

    /**
     * Get the expected physical stat value for a given realm.
     * This is the base stat number before scaling.
     * @param realm - Cultivation realm
     * @returns Base physical stat number
     */
    getExpectedPhysicalStat: (realm: Realm) => number;

    /**
     * Get a scaled stat value for a given realm, progress and stat multiplier.
     * Used to derive expected hp, power, defense etc. for enemies/items.
     * @param realm - Cultivation realm
     * @param progress - Realm progress
     * @param statMultiplier - Multiplier for the specific stat (e.g. expectedHpPerFlesh)
     * @returns Scaled stat value
     */
    getScaledStat: (realm: Realm, progress: RealmProgress, statMultiplier: number) => number;

    /**
     * Check whether two items match exactly (name, enchantment kind, enchantment rarity, quality tier, hidden potential).
     * @param a - First item descriptor
     * @param b - Second item descriptor
     * @returns True if they match
     */
    itemsMatch: (a: ItemDesc | null | undefined, b: ItemDesc | null | undefined) => boolean;

    /**
     * Generate a unique string key for an item based on all identifying properties.
     * Useful for Map keys and quick comparisons.
     * @param item - Item descriptor
     * @returns Unique key string
     */
    getItemKey: (item: ItemDesc) => string;

    /**
     * Find an item in an inventory array that exactly matches the desired item and has stacks > 0.
     * @param desiredItem - Item descriptor to search for
     * @param inventory - Array of inventory item states to search through
     * @returns Matching inventory item or undefined
     */
    findMatchingItem: (
      desiredItem: ItemDesc,
      inventory: {
        name: string;
        stacks: number;
        enchantment?: EnchantmentDesc;
        hiddenPotential?: number;
        harmonyAugment?: HarmonyAugment;
        attunements?: ItemDesc['attunements'];
      }[],
    ) =>
      | {
          name: string;
          stacks: number;
          enchantment?: EnchantmentDesc;
          hiddenPotential?: number;
          harmonyAugment?: HarmonyAugment;
          attunements?: ItemDesc['attunements'];
        }
      | undefined;

    /**
     * Compare two items for sorting purposes (techniques by subkind, enchantments by target, others alphabetically).
     * @param a - First item
     * @param b - Second item
     * @returns Negative if a < b, positive if a > b, 0 if equal
     */
    compareItem: (a: Item, b: Item) => number;

    /**
     * Group items into realm-sorted buckets for list display.
     * @param items - Items to group
     * @param playerRealm - Player's current realm (items with realm 'any' appear here)
     * @param categoryFilter - Filter by item kind or 'all'
     * @param getValue - Optional sort-by-value function (descending); defaults to kind/rarity/name order
     * @returns Object with sorted items array and group metadata
     */
    groupItems: (
      items: Item[],
      playerRealm: Realm,
      categoryFilter: 'all' | ItemKind,
      getValue?: (item: Item) => number,
    ) => { items: Item[]; groups: { realm: Realm; count: number }[] };

    /**
     * Group items into realm-sorted rows for grid display.
     * @param items - Items to group
     * @param itemsPerRow - How many items fit per row
     * @param playerRealm - Player's current realm
     * @param categoryFilter - Filter by item kind, 'all', or 'favourites'
     * @param favoritedItems - Set of item keys for favourites filter
     * @returns Object with rows and group metadata
     */
    groupItemsGrid: (
      items: Item[],
      itemsPerRow: number,
      playerRealm: Realm,
      categoryFilter: 'all' | 'favourites' | ItemKind,
      favoritedItems?: Set<string>,
    ) => { rows: Item[][]; groups: { realm: Realm; count: number }[] };

    /**
     * Group recipe items into realm-sorted buckets for list display.
     * @param items - Recipe items to group
     * @param playerRealm - Player's current realm
     * @param categoryFilter - Filter by item kind, 'all', 'pinned', or 'pinned-upgrades'
     * @param pinned - Optional array of pinned recipe names
     * @returns Object with sorted items array and group metadata
     */
    groupRecipes: (
      items: RecipeItem[],
      playerRealm: Realm,
      categoryFilter: 'all' | 'pinned' | 'pinned-upgrades' | ItemKind,
      pinned?: string[],
    ) => { items: RecipeItem[]; groups: { realm: Realm; count: number }[] };

    /**
     * Get the relationship category for a character based on their definition and state.
     * @param def - Character definition (enemy/neutral/companion)
     * @param relDef - Current relationship definition (from getRelationshipArray), if any
     * @returns CharacterRelationship: 'Hostile', 'Neutral', or 'Friendly'
     */
    getCharacterRelationship: (
      def: CharacterDefinition,
      relDef: CharacterRelationshipDefinition | undefined,
    ) => CharacterRelationship;

    /**
     * Get the active relationship definition array for a character, accounting for relationship path branching.
     * @param character - The character definition
     * @param stateOrCharactersState - Either the full CharactersState or a single CharacterState
     * @returns Array of CharacterRelationshipDefinition entries
     */
    getRelationshipArray: (
      character: Character,
      stateOrCharactersState: CharactersState | CharacterState,
    ) => CharacterRelationshipDefinition[];

    /**
     * Get the current active relationship definition for a character.
     * @param character - The character definition
     * @param stateOrCharactersState - Either the full CharactersState or a single CharacterState
     * @returns The current CharacterRelationshipDefinition, or undefined if character has no data
     */
    getCurrentRelDef: (
      character: Character,
      stateOrCharactersState: CharactersState | CharacterState,
    ) => CharacterRelationshipDefinition | undefined;

    /**
     * Get the gift interaction available for a character at the current location.
     * @param def - The companion character definition
     * @param data - The character's current state data
     * @param location - The current location name
     * @param flags - Current game flags
     * @returns The applicable GiftCharacterInteraction, or undefined if none available
     */
    getGiftInteraction: (
      def: CompanionCharacterDefinition,
      data: CharacterState,
      location: string,
      flags: Record<string, number>,
    ) => GiftCharacterInteraction | undefined;

    /**
     * Get the current location of a character based on their state and the player's position.
     * @param character - The character definition
     * @param state - The character's current state
     * @param flags - Current game flags
     * @param isFollowing - Whether the character is following the player
     * @param currentPlayerLocation - The player's current location name
     * @param starData - The fallen star state (for star-based character locations)
     * @returns Location name string
     */
    getCharacterLocation: (
      character: Character,
      state: CharacterState,
      flags: Record<string, number>,
      isFollowing: boolean,
      currentPlayerLocation: string,
      starData: FallenStarState,
    ) => string;

    /**
     * Get the qi condense efficiency multiplier for a player.
     * Higher values mean condensation costs less qi.
     * @param player - The player entity
     * @param breakthrough - The current breakthrough state
     * @returns Efficiency multiplier (e.g. 1.2 = 20% more efficient)
     */
    getQiCondenseMultiplier: (player: PlayerEntity, breakthrough: BreakthroughState) => number;

    /**
     * Calculate the qi, money, and hp cost of a single condensation action.
     * @param player - The player entity
     * @param breakthrough - The current breakthrough state
     * @returns Object with qi, money, and hp costs
     */
    getCondensationCost: (player: PlayerEntity, breakthrough: BreakthroughState) => { qi: number };

    /**
     * Check whether the player can currently perform a condensation action.
     * @param player - The player entity
     * @param breakthrough - The current breakthrough state
     * @param inventory - The current inventory state (for money check)
     * @returns True if condensation can be performed
     */
    canCondense: (
      player: PlayerEntity,
      breakthrough: BreakthroughState,
      inventory: InventoryState,
    ) => boolean;

    /**
     * Discover all unlocked locations reachable from active root locations.
     * Traverses the location graph following exploration and conditional links.
     * @param flags - The current game flags
     * @param unlocked - Array to populate with discovered locations (mutated in place)
     */
    discoverUnlockedLocations: (flags: Record<string, number>, unlocked: GameLocation[]) => void;

    /**
     * Get the flag name used to track whether an exploration link has been unlocked.
     * @param location - The parent location
     * @param child - The exploration link
     * @returns Flag name string
     */
    getExplorationUnlockFlag: (location: GameLocation, child: ExplorationLink) => string;

    /**
     * Convert a PlayerEntity into an EnemyEntity that can be used in combat.
     * Builds stance/rotation data from the player's stored stances and techniques.
     * @param player - The player entity
     * @param noEnhancement - If true, strips enhancement from all techniques (for fair mirror matches)
     * @param breakthrough - The current breakthrough state
     * @returns An EnemyEntity representing the player as an opponent
     */
    playerToEnemyEntity: (
      player: PlayerEntity,
      noEnhancement: boolean,
      breakthrough: BreakthroughState,
    ) => EnemyEntity;

    /**
     * The highest realm the player can normally reach through standard progression.
     * Currently 'pillarCreation'. Use this to cap realm-scaled calculations.
     */
    maxRealm: Realm;

    // ---------------------------------------------------------------------
    // Combat technique mastery builders
    //
    // These build the `TechniqueMasteryRarityMap` values that go into a
    // `Technique`'s `upgradeMasteries` (keyed by the effect field they change,
    // e.g. `stacks`, `basePower`) or into a custom mastery pool.
    // The crafting equivalents are the `createCrafting*` helpers below.
    // ---------------------------------------------------------------------

    /**
     * Build a technique mastery rarity map from explicit per-rarity upgrades.
     * Each entry produces an `upgrade` mastery that changes `upgradeKey` by `change`.
     * Omit a rarity (leave it `undefined`) to have no mastery at that rarity.
     * @param key - The effect field to change (matches the `upgradeMasteries` key, e.g. 'stacks')
     * @param rarity - Rarity of the mastery as a whole, used to weight how often it is
     *                 offered when rolling the pool (rarer masteries are offered less often)
     * @param upgrades - Per-rarity tooltip/change/shouldMultiply definitions
     * @example
     * upgradeMasteries: {
     *   stacks: createUpgradeMap('stacks', 'empowered', {
     *     mundane: undefined,
     *     qitouched: undefined,
     *     empowered: { tooltip: 'Increase the <name>Clouds</name> stacks gained by <num>1</num>.', change: 1 },
     *     resplendent: { tooltip: 'Increase the <name>Clouds</name> stacks gained by <num>2</num>.', change: 2 },
     *     incandescent: { tooltip: 'Increase the <name>Clouds</name> stacks gained by <num>3</num>.', change: 3 },
     *     transcendent: { tooltip: 'Increase the <name>Clouds</name> stacks gained by <num>4</num>.', change: 4 },
     *   }),
     * }
     */
    createUpgradeMap: (
      key: string,
      rarity: Rarity,
      upgrades: Record<
        Rarity,
        { tooltip: string; change: number; shouldMultiply?: boolean } | undefined
      >,
    ) => TechniqueMasteryRarityMap;

    /**
     * Build a technique mastery rarity map from one tooltip and per-rarity numbers.
     * `{change}` in the tooltip is replaced with the value for that rarity.
     * @param key - The effect field to change
     * @param rarity - Rarity of the mastery as a whole, used to weight how often it is
     *                 offered when rolling the pool (rarer masteries are offered less often)
     * @param tooltip - Tooltip template containing `{change}`
     * @param shouldMultiply - True to apply the change multiplicatively instead of additively
     * @param changes - Per-rarity change values (undefined to skip that rarity)
     * @param renderTransform - Optional transform applied to the value shown in the tooltip only
     * @example
     * createUpgradeMapSimple('stacks', 'empowered', 'Increase stacks gained by <num>{change}</num>.', false, {
     *   mundane: undefined, qitouched: undefined, empowered: 1,
     *   resplendent: 2, incandescent: 3, transcendent: 4,
     * });
     */
    createUpgradeMapSimple: (
      key: string,
      rarity: Rarity,
      tooltip: string,
      shouldMultiply: boolean,
      changes: Record<Rarity, number | undefined>,
      renderTransform?: (change: number) => string | number,
    ) => TechniqueMasteryRarityMap;

    /**
     * Build a technique mastery rarity map that steps up to `maxChange`.
     * `maxChange` is the value at incandescent, transcendent is one step above it,
     * and each lower rarity is one step below. The step is `maxChange / 5` rounded
     * away from zero, so with a small `maxChange` it is the whole value: passing 3
     * steps by 1 and passing 1 steps by 1. Rarities whose value reaches zero or
     * flips sign are dropped, so a small `maxChange` yields only the top tiers.
     * Handles negative values for reductions.
     * @param key - The effect field to change
     * @param rarity - Rarity of the mastery as a whole, used to weight how often it is
     *                 offered when rolling the pool (rarer masteries are offered less often)
     * @param tooltip - Tooltip template containing `{change}`
     * @param maxChange - The change at incandescent
     * @param shouldMultiply - True to apply the change multiplicatively (default false)
     * @param renderTransform - Optional transform for the tooltip value (defaults to absolute value)
     * @example
     * // steps 1/2/3/4/5 across mundane to incandescent, 6 at transcendent
     * createUpgradeMapStepped('stacks', 'empowered', 'Increase stacks gained by <num>{change}</num>.', 5);
     */
    createUpgradeMapStepped: (
      key: string,
      rarity: Rarity,
      tooltip: string,
      maxChange: number,
      shouldMultiply?: boolean,
      renderTransform?: (change: number) => string | number,
    ) => TechniqueMasteryRarityMap;

    /**
     * Build a multiplicative technique mastery map scaling 5% (mundane) to 30% (transcendent).
     * Use this for a custom percentage upgrade that has no dedicated helper below.
     * @param key - The effect field to change
     * @param rarity - Rarity of the mastery as a whole, used to weight how often it is
     *                 offered when rolling the pool (rarer masteries are offered less often)
     * @param tooltip - Tooltip template containing `{change}` (rendered as a whole percentage)
     * @example
     * create30PercentUpgradeMap('duration', 'empowered', 'Increase duration by <num>{change}%</num>.');
     */
    create30PercentUpgradeMap: (
      key: string,
      rarity: Rarity,
      tooltip: string,
    ) => TechniqueMasteryRarityMap;

    /**
     * Technique mastery map that increases technique base power by 5% to 30%.
     * @param key - The effect field to change (usually 'basePower')
     * @param rarity - Rarity of the mastery as a whole, used to weight how often it is
     *                 offered when rolling the pool (rarer masteries are offered less often)
     * @example
     * upgradeMasteries: { basePower: createPowerUpgradeMap('power', 'empowered') }
     */
    createPowerUpgradeMap: (key: string, rarity: Rarity) => TechniqueMasteryRarityMap;

    /**
     * Technique mastery map that increases technique scaling by 5% to 30%.
     * @param key - The effect field to change
     * @param rarity - Rarity of the mastery as a whole, used to weight how often it is
     *                 offered when rolling the pool (rarer masteries are offered less often)
     */
    createScalingUpgradeMap: (key: string, rarity: Rarity) => TechniqueMasteryRarityMap;

    /**
     * Technique mastery map that increases damage dealt by 5% to 30%.
     * @param key - The effect field to change
     * @param rarity - Rarity of the mastery as a whole, used to weight how often it is
     *                 offered when rolling the pool (rarer masteries are offered less often)
     */
    createDamageUpgradeMap: (key: string, rarity: Rarity) => TechniqueMasteryRarityMap;

    /**
     * Technique mastery map that increases health gained by 5% to 30%.
     * @param key - The effect field to change
     * @param rarity - Rarity of the mastery as a whole, used to weight how often it is
     *                 offered when rolling the pool (rarer masteries are offered less often)
     * @param buffName - Optional buff name to disambiguate which heal the mastery applies to
     */
    createHealingUpgradeMap: (
      key: string,
      rarity: Rarity,
      buffName?: string,
    ) => TechniqueMasteryRarityMap;

    /**
     * Technique mastery map that increases barrier gained by 5% to 30%.
     * @param key - The effect field to change
     * @param rarity - Rarity of the mastery as a whole, used to weight how often it is
     *                 offered when rolling the pool (rarer masteries are offered less often)
     */
    createBarrierUpgradeMap: (key: string, rarity: Rarity) => TechniqueMasteryRarityMap;

    /**
     * Technique mastery map that increases temporary health gained by 5% to 30%.
     * @param key - The effect field to change
     * @param rarity - Rarity of the mastery as a whole, used to weight how often it is
     *                 offered when rolling the pool (rarer masteries are offered less often)
     */
    createTemporaryHealthUpgradeMap: (key: string, rarity: Rarity) => TechniqueMasteryRarityMap;

    /**
     * Technique mastery map that changes the stacks of a buff gained by an effect.
     * Pass a negative `maxChange` to word the tooltip as a reduction.
     * @param key - The effect field to change (usually 'stacks')
     * @param rarity - Rarity of the mastery as a whole, used to weight how often it is
     *                 offered when rolling the pool (rarer masteries are offered less often)
     * @param buffName - Buff name shown in the tooltip
     * @param maxChange - The change at incandescent
     * @example
     * upgradeMasteries: { stacks: createStacksUpgradeMap('stacks', 'empowered', clouds.name, 3) }
     */
    createStacksUpgradeMap: (
      key: string,
      rarity: Rarity,
      buffName: string,
      maxChange: number,
    ) => TechniqueMasteryRarityMap;

    /**
     * Technique mastery map that increases the stacks of a buff removed by a cleanse.
     * @param key - The effect field to change
     * @param rarity - Rarity of the mastery as a whole, used to weight how often it is
     *                 offered when rolling the pool (rarer masteries are offered less often)
     * @param buffName - Buff name shown in the tooltip
     * @param maxChange - The change at incandescent
     * @param verb - Verb used in the tooltip, e.g. 'cleansed' or 'consumed'
     */
    createCleanseUpgradeMap: (
      key: string,
      rarity: Rarity,
      buffName: string,
      maxChange: number,
      verb: string,
    ) => TechniqueMasteryRarityMap;

    /**
     * Technique mastery map that increases the stacks of a buff inflicted on the target.
     * @param key - The effect field to change
     * @param rarity - Rarity of the mastery as a whole, used to weight how often it is
     *                 offered when rolling the pool (rarer masteries are offered less often)
     * @param buffName - Buff name shown in the tooltip
     * @param maxChange - The change at incandescent
     */
    createStacksInflictedUpgradeMap: (
      key: string,
      rarity: Rarity,
      buffName: string,
      maxChange: number,
    ) => TechniqueMasteryRarityMap;

    /**
     * Technique mastery map that changes the buff cost of an effect.
     * Pass a negative `maxChange` to word the tooltip as a reduction.
     * @param key - The effect field to change
     * @param rarity - Rarity of the mastery as a whole, used to weight how often it is
     *                 offered when rolling the pool (rarer masteries are offered less often)
     * @param buffName - Buff name shown in the tooltip
     * @param maxChange - The change at incandescent
     */
    createCostUpgradeMap: (
      key: string,
      rarity: Rarity,
      buffName: string,
      maxChange: number,
    ) => TechniqueMasteryRarityMap;

    /**
     * Technique mastery map that changes the buff requirement of an effect.
     * Pass a negative `maxChange` to word the tooltip as a reduction.
     * @param key - The effect field to change
     * @param rarity - Rarity of the mastery as a whole, used to weight how often it is
     *                 offered when rolling the pool (rarer masteries are offered less often)
     * @param buffName - Buff name shown in the tooltip
     * @param maxChange - The change at incandescent
     */
    createRequirementUpgradeMap: (
      key: string,
      rarity: Rarity,
      buffName: string,
      maxChange: number,
    ) => TechniqueMasteryRarityMap;

    /**
     * Technique mastery map that increases the maximum gain of one or more buffs.
     * @param key - The effect field to change
     * @param rarity - Rarity of the mastery as a whole, used to weight how often it is
     *                 offered when rolling the pool (rarer masteries are offered less often)
     * @param buffName - Buff name, or an array of names joined with 'and' in the tooltip
     * @param maxChange - The change at incandescent
     */
    createMaxIncreaseUpgradeMap: (
      key: string,
      rarity: Rarity,
      buffName: string | string[],
      maxChange: number,
    ) => TechniqueMasteryRarityMap;

    /**
     * Wrap a single mastery so it can only roll at transcendent rarity.
     * @param mastery - The mastery to place at transcendent
     * @example
     * createSingleTierMastery({ kind: 'effect', effects: [...] });
     */
    createSingleTierMastery: (mastery: TechniqueMastery) => TechniqueMasteryRarityMap;

    /**
     * Technique mastery map that grants a buff with an increasing chance per rarity.
     * The chance is `chanceStep` at mundane and rises to `chanceStep * 6` at transcendent.
     * Above 100% the mastery grants one guaranteed stack plus a chance at a second.
     * @param buff - The buff to apply
     * @param rarity - Rarity of the mastery as a whole, used to weight how often it is
     *                 offered when rolling the pool (rarer masteries are offered less often)
     * @param chanceStep - Percentage chance added per rarity tier
     * @param effectKind - 'buffSelf' (default) or 'buffTarget'
     */
    createRoundBuffMap: (
      buff: Buff,
      rarity: Rarity,
      chanceStep: number,
      effectKind?: 'buffSelf' | 'buffTarget',
    ) => TechniqueMasteryRarityMap;

    /**
     * Technique mastery map that grants a fixed number of buff stacks per rarity.
     * @param buff - The buff to apply
     * @param rarity - Rarity of the mastery as a whole, used to weight how often it is
     *                 offered when rolling the pool (rarer masteries are offered less often)
     * @param stacks - Stacks granted at each rarity (0 to skip that rarity)
     * @param effectKind - 'buffSelf' (default) or 'buffTarget'
     */
    createStackingRoundBuffMap: (
      buff: Buff,
      rarity: Rarity,
      stacks: Record<Rarity, number>,
      effectKind?: 'buffSelf' | 'buffTarget',
    ) => TechniqueMasteryRarityMap;

    /**
     * Expand a rarity map keyed by mastery name into a full kind map, so the same
     * masteries are offered for every technique effect kind. Use when building a
     * custom mastery pool.
     * @param rarityMap - Mastery rarity maps keyed by mastery name
     */
    createFullKindMap: (rarityMap: {
      [key: string]: TechniqueMasteryRarityMap;
    }) => TechniqueMasteryKindMap;

    // ---------------------------------------------------------------------
    // Crafting technique mastery builders
    //
    // Same shapes as the combat helpers above, but they produce
    // `CraftingTechniqueMasteryRarityMap` values for a `CraftingTechnique`'s
    // `upgradeMasteries`.
    // ---------------------------------------------------------------------

    /**
     * Crafting equivalent of `createUpgradeMap`.
     * @param key - The effect field to change (matches the `upgradeMasteries` key)
     * @param rarity - Rarity of the mastery as a whole, used to weight how often it is
     *                 offered when rolling the pool (rarer masteries are offered less often)
     * @param upgrades - Per-rarity tooltip/change/shouldMultiply definitions
     */
    createCraftingUpgradeMap: (
      key: string,
      rarity: Rarity,
      upgrades: Record<
        Rarity,
        { tooltip: string; change: number; shouldMultiply?: boolean } | undefined
      >,
    ) => CraftingTechniqueMasteryRarityMap;

    /**
     * Crafting equivalent of `createUpgradeMapSimple`.
     * @param key - The effect field to change
     * @param rarity - Rarity of the mastery as a whole, used to weight how often it is
     *                 offered when rolling the pool (rarer masteries are offered less often)
     * @param tooltip - Tooltip template containing `{change}`
     * @param shouldMultiply - True to apply the change multiplicatively instead of additively
     * @param changes - Per-rarity change values (undefined to skip that rarity)
     * @param renderTransform - Optional transform applied to the value shown in the tooltip only
     */
    createCraftingUpgradeMapSimple: (
      key: string,
      rarity: Rarity,
      tooltip: string,
      shouldMultiply: boolean,
      changes: Record<Rarity, number | undefined>,
      renderTransform?: (change: number) => string | number,
    ) => CraftingTechniqueMasteryRarityMap;

    /**
     * Crafting equivalent of `createUpgradeMapStepped`.
     * @param key - The effect field to change
     * @param rarity - Rarity of the mastery as a whole, used to weight how often it is
     *                 offered when rolling the pool (rarer masteries are offered less often)
     * @param tooltip - Tooltip template containing `{change}`
     * @param maxChange - The change at incandescent
     */
    createCraftingUpgradeMapStepped: (
      key: string,
      rarity: Rarity,
      tooltip: string,
      maxChange: number,
    ) => CraftingTechniqueMasteryRarityMap;

    /**
     * Crafting mastery map with a custom tooltip that scales 5% to 30% multiplicatively.
     * @param key - The effect field to change
     * @param rarity - Rarity of the mastery as a whole, used to weight how often it is
     *                 offered when rolling the pool (rarer masteries are offered less often)
     * @param tooltip - Tooltip template containing `{change}` (rendered as a whole percentage)
     */
    createCraftingPowerUpgradeMap: (
      key: string,
      rarity: Rarity,
      tooltip: string,
    ) => CraftingTechniqueMasteryRarityMap;

    /**
     * Crafting mastery map that increases perfection gained by 5% to 30%.
     * @param key - The effect field to change
     * @param rarity - Rarity of the mastery as a whole, used to weight how often it is
     *                 offered when rolling the pool (rarer masteries are offered less often)
     */
    createCraftingPerfectionUpgradeMap: (
      key: string,
      rarity: Rarity,
    ) => CraftingTechniqueMasteryRarityMap;

    /**
     * Crafting mastery map that increases completion gained by 5% to 30%.
     * @param key - The effect field to change
     * @param rarity - Rarity of the mastery as a whole, used to weight how often it is
     *                 offered when rolling the pool (rarer masteries are offered less often)
     */
    createCraftingCompletionUpgradeMap: (
      key: string,
      rarity: Rarity,
    ) => CraftingTechniqueMasteryRarityMap;

    /**
     * Crafting mastery map that increases qi pool restoration by 5% to 30% multiplicatively.
     * @param key - The effect field to change
     * @param rarity - Rarity of the mastery as a whole, used to weight how often it is
     *                 offered when rolling the pool (rarer masteries are offered less often)
     */
    createCraftingPoolUpgradeMap: (
      key: string,
      rarity: Rarity,
    ) => CraftingTechniqueMasteryRarityMap;

    /**
     * Crafting mastery map that increases stability gained by 5% to 30%.
     * @param key - The effect field to change
     * @param rarity - Rarity of the mastery as a whole, used to weight how often it is
     *                 offered when rolling the pool (rarer masteries are offered less often)
     */
    createCraftingStabilityUpgradeMap: (
      key: string,
      rarity: Rarity,
    ) => CraftingTechniqueMasteryRarityMap;

    /**
     * Crafting mastery map that changes the stacks of a crafting buff gained.
     * Pass a negative `maxChange` to word the tooltip as a reduction.
     * @param key - The effect field to change (usually 'stacks')
     * @param rarity - Rarity of the mastery as a whole, used to weight how often it is
     *                 offered when rolling the pool (rarer masteries are offered less often)
     * @param buffName - Crafting buff name shown in the tooltip
     * @param maxChange - The change at incandescent
     */
    createCraftingStacksUpgradeMap: (
      key: string,
      rarity: Rarity,
      buffName: string,
      maxChange: number,
    ) => CraftingTechniqueMasteryRarityMap;

    /**
     * Crafting mastery map that changes the buff cost of a crafting effect.
     * Pass a negative `maxChange` to word the tooltip as a reduction.
     * @param key - The effect field to change
     * @param rarity - Rarity of the mastery as a whole, used to weight how often it is
     *                 offered when rolling the pool (rarer masteries are offered less often)
     * @param buffName - Crafting buff name shown in the tooltip
     * @param maxChange - The change at incandescent
     */
    createCraftingCostUpgradeMap: (
      key: string,
      rarity: Rarity,
      buffName: string,
      maxChange: number,
    ) => CraftingTechniqueMasteryRarityMap;

    /**
     * Crafting mastery map that increases the maximum gain of one or more crafting buffs.
     * @param key - The effect field to change
     * @param rarity - Rarity of the mastery as a whole, used to weight how often it is
     *                 offered when rolling the pool (rarer masteries are offered less often)
     * @param buffName - Buff name, or an array of names joined with 'and' in the tooltip
     * @param maxChange - The change at incandescent
     */
    createCraftingMaxIncreaseUpgradeMap: (
      key: string,
      rarity: Rarity,
      buffName: string | string[],
      maxChange: number,
    ) => CraftingTechniqueMasteryRarityMap;
  };
  /**
   * Combat replays restore a checkpoint and rerun the original combat callbacks when seeking.
   * For accurate replays, produce the same result from the supplied combat state and arguments.
   * Synchronous Math.random() draws during a recorded round action use its replay seed.
   * Keep counters in combat state. Wall-clock time, external mutable data, and side effects
   * such as Redux writes can diverge or repeat when the player watches an action again.
   */
  hooks: {
    /** Transform the merged native groups for this item kind, in registration order. */
    onItemAction: (
      kind: ItemKind,
      interceptor: (groups: InventoryActionGroup[], item: Item) => InventoryActionGroup[],
    ) => () => void;
    /**
     * Hook into player combat entity creation to modify stats.
     * @param interceptor - Function to modify combat entity
     * @example
     * onCreatePlayerCombatEntity((player, combatEntity, breakthrough, flags) => {
     *   if (flags.enhanced_powers) {
     *     combatEntity.stats.power *= 1.2;
     *   }
     *   return combatEntity;
     * });
     */
    onCreatePlayerCombatEntity: (
      interceptor: (
        player: PlayerEntity,
        combatEntity: CombatEntity,
        breakthrough: BreakthroughState,
        gameFlags: Record<string, number>,
      ) => CombatEntity,
    ) => () => void;

    /**
     * Hook into player crafting entity creation to modify stats.
     * @param interceptor - Function to modify crafting entity
     * @example
     * onCreatePlayerCraftingEntity((player, craftingEntity, breakthrough, characters, flags) => {
     *   if (flags.master_craftsman) {
     *     craftingEntity.stats.control *= 1.2;
     *   }
     *   return craftingEntity;
     * });
     */
    onCreatePlayerCraftingEntity: (
      interceptor: (
        player: PlayerEntity,
        craftingEntity: CraftingEntity,
        breakthrough: BreakthroughState,
        characters: CharactersState | undefined,
        gameFlags: Record<string, number>,
      ) => CraftingEntity,
    ) => () => void;

    /**
     * Hook called before crafting begins to modify recipe, recipe stats, or player.
     * @param interceptor - Function returning modified recipe/stats/player or undefined
     * @example
     * onBeforeCraft((player, recipe, recipeStats, flags) => {
     *   if (flags.sharp_tools && recipeStats.difficulty > 100) {
     *     return { recipeStats: { ...recipeStats, difficulty: recipeStats.difficulty * 0.9 } };
     *   }
     *   return undefined;
     * });
     */
    onBeforeCraft: (
      interceptor: (
        player: CraftingEntity,
        recipe: RecipeItem,
        recipeStats: CraftingRecipeStats,
        gameFlags: Record<string, number>,
      ) =>
        | { recipe?: RecipeItem; recipeStats?: CraftingRecipeStats; player?: CraftingEntity }
        | undefined,
    ) => () => void;

    /**
     * Hook into enemy combat entity creation to modify stats.
     * @param interceptor - Function to modify combat entity
     * @example
     * onCreateEnemyCombatEntity((enemy, combatEntity, flags) => {
     *   if (flags.hard_mode) {
     *     combatEntity.stats.hp *= 1.5;
     *     combatEntity.stats.power *= 1.2;
     *   }
     *   return combatEntity;
     * });
     */
    onCreateEnemyCombatEntity: (
      interceptor: (
        enemy: EnemyEntity,
        combatEntity: CombatEntity,
        gameFlags: Record<string, number>,
      ) => CombatEntity,
    ) => () => void;

    /**
     * Hook to modify recipe difficulty calculations.
     * @param interceptor - Function to adjust recipe stats
     * @example
     * onDeriveRecipeDifficulty((recipe, stats, flags) => {
     *   if (recipe.basicItem.kind === 'pill' && flags.alchemy_mastery) {
     *     stats.difficulty *= 0.8;
     *   }
     *   return stats;
     * });
     */
    onDeriveRecipeDifficulty: (
      interceptor: (
        recipe: RecipeItem,
        recipeStats: CraftingRecipeStats,
        gameFlags: Record<string, number>,
      ) => CraftingRecipeStats,
    ) => () => void;

    /**
     * Hook to modify recipe ingredients before crafting calculations.
     * This runs before onDeriveRecipeDifficulty and allows mods to change
     * the items or amounts used in a recipe.
     * @param interceptor - Function to modify the recipe
     * @example
     * onModifyRecipeIngredients((recipe, flags) => {
     *   if (flags.efficient_crafting) {
     *     // Reduce all ingredient counts by 50%
     *     const modified = { ...recipe };
     *     modified.ingredients = recipe.ingredients.map(ing => ({
     *       ...ing,
     *       count: Math.max(1, Math.floor(ing.count * 0.5))
     *     }));
     *     return modified;
     *   }
     *   return recipe;
     * });
     */
    onModifyRecipeIngredients: (
      interceptor: (recipe: RecipeItem, gameFlags: Record<string, number>) => RecipeItem,
    ) => () => void;

    /**
     * Hook to add events after combat completion.
     * @param interceptor - Function returning additional event steps
     * @example
     * onCompleteCombat((step, victory, playerState, enemies, droppedItems, flags) => {
     *   if (victory && playerState.stats.hp < 10) {
     *     return [{ type: 'text', text: 'That was close!' }];
     *   }
     *   return [];
     * });
     */
    onCompleteCombat: (
      interceptor: (
        eventStep: CombatStep | FightCharacterStep,
        victory: boolean,
        playerCombatState: CombatEntity,
        foughtEnemies: EnemyEntity[],
        droppedItems: Item[],
        gameFlags: Record<string, number>,
      ) => EventStep[],
    ) => () => void;

    /**
     * Hook to add events after tournament completion.
     * @param interceptor - Function returning additional event steps
     * @example
     * onCompleteTournament((step, result, flags) => {
     *   if (result === 'victory') {
     *     return [{ type: 'addItem', item: { name: 'champion_medal' }, amount: "1" }];
     *   }
     *   return [];
     * });
     */
    onCompleteTournament: (
      interceptor: (
        eventStep: TournamentStep,
        tournamentState: 'victory' | 'second' | 'defeat',
        gameFlags: Record<string, number>,
      ) => EventStep[],
    ) => () => void;

    /**
     * Hook to add events after dual cultivation.
     * @param interceptor - Function returning additional event steps
     * @example
     * onCompleteDualCultivation((step, success, flags) => {
     *   if (success && flags.dual_mastery) {
     *     return [{ type: 'buff', buff: harmonyBonus }];
     *   }
     *   return [];
     * });
     */
    onCompleteDualCultivation: (
      interceptor: (
        eventStep: DualCultivationStep,
        success: boolean,
        gameFlags: Record<string, number>,
      ) => EventStep[],
    ) => () => void;

    /**
     * Hook to add events after crafting completion.
     * @param interceptor - Function returning additional event steps
     * @example
     * onCompleteCrafting((step, item, flags) => {
     *   if (item && item.quality > 5) {
     *     return [{ type: 'text', text: 'A masterpiece!' }];
     *   }
     *   return [];
     * });
     */
    onCompleteCrafting: (
      interceptor: (
        eventStep: CraftingStep,
        item: CraftingResult | undefined,
        gameFlags: Record<string, number>,
      ) => EventStep[],
    ) => () => void;

    /**
     * Hook to add events after auction completion.
     * @param interceptor - Function returning additional event steps
     * @example
     * onCompleteAuction((step, itemsBought, flags) => {
     *   if (itemsBought.length > 5) {
     *     return [{ type: 'flag', flag: 'big_spender', value: "1", global: true }];
     *   }
     *   return [];
     * });
     */
    onCompleteAuction: (
      interceptor: (
        eventStep: AuctionStep,
        itemsBought: AuctionItem[],
        gameFlags: Record<string, number>,
      ) => EventStep[],
    ) => () => void;

    /**
     * Hook to add events after stone cutting.
     * @param interceptor - Function returning additional event steps
     */
    onCompleteStoneCutting: (
      interceptor: (eventStep: StoneCuttingStep, gameFlags: Record<string, number>) => EventStep[],
    ) => () => void;

    /**
     * Hook to intercept and modify items granted by event steps (addItem, addMultipleItem, dropItem).
     * Return a modified ItemDesc to change the item name or stack count. Return stacks <= 0 to suppress the item entirely.
     * @param interceptor - Function to modify the item being granted
     * @example
     * onEventDropItem((item, step, flags) => {
     *   if (flags.item_bonus && item.name === 'Iron Ore') {
     *     return { ...item, stacks: item.stacks * 2 };
     *   }
     *   return item;
     * });
     */
    onEventDropItem: (
      interceptor: (
        item: ItemDesc,
        step: AddItemStep | AddMultipleItemStep | DropItemStep,
        gameFlags: Record<string, number>,
      ) => ItemDesc,
    ) => () => void;

    /**
     * Hook to modify the exploration event pool before one is selected.
     * Mods can add, remove, or reorder events. Fired after base-game eligibility
     * filtering, so every event in the array was already eligible to fire.
     * @param interceptor - Receives location id, filtered event array, and flags. Return a new array.
     * @example
     * onGenerateExploreEvents((locationId, events, flags) => {
     *   if (flags.lucky_mode) {
     *     return [...events, myBonusEvent];
     *   }
     *   return events;
     * });
     */
    onGenerateExploreEvents: (
      interceptor: (
        locationId: string,
        events: LocationEvent[],
        gameFlags: Record<string, number>,
      ) => LocationEvent[],
    ) => () => void;

    /**
     * Hook to intercept and modify combat damage after all base reductions.
     * Called for every damage application. Return the new damage value.
     * @param interceptor - Receives attacker, defender, post-reduction damage, damage type, flags.
     * @example
     * onCalculateDamage((attacker, defender, damage, damageType, flags) => {
     *   if (flags.iron_body && defender.entityType === 'Player') {
     *     return Math.floor(damage * 0.8);
     *   }
     *   return damage;
     * });
     */
    onCalculateDamage: (
      interceptor: (
        attacker: CombatEntity,
        defender: CombatEntity,
        damage: number,
        damageType: DamageType | undefined,
        gameFlags: Record<string, number>,
      ) => number,
    ) => () => void;

    /**
     * Hook fired when the player enters a new location.
     * @param interceptor - Receives the location id and current flags.
     * @example
     * onLocationEnter((locationId, flags) => {
     *   console.log('Player entered', locationId);
     * });
     */
    onLocationEnter: (
      interceptor: (locationId: string, gameFlags: Record<string, number>) => void,
    ) => () => void;

    /**
     * Hook fired when combat loot is distributed to the player after a fight.
     * @param interceptor - Receives the list of items dropped and current flags.
     * @example
     * onLootDrop((items, flags) => {
     *   items.forEach(item => console.log('Got:', item.name));
     * });
     */
    onLootDrop: (
      interceptor: (items: Item[], gameFlags: Record<string, number>) => void,
    ) => () => void;

    /**
     * Hook fired when the game advances time (player rests, travels, etc.).
     * @param interceptor - Receives the number of days advanced and current flags.
     * @example
     * onAdvanceDay((days, flags) => {
     *   console.log('Time passed:', days, 'days');
     * });
     */
    onAdvanceDay: (
      interceptor: (days: number, gameFlags: Record<string, number>) => void,
    ) => () => void;

    /**
     * Hook fired once for each month rollover that occurs during a day advance.
     * @param interceptor - Receives the new month, year, and current flags.
     * @example
     * onAdvanceMonth((month, year, flags) => {
     *   if (month === 3) modAPI.actions.startEvent(mySpringFestivalEvent);
     * });
     */
    onAdvanceMonth: (
      interceptor: (month: number, year: number, gameFlags: Record<string, number>) => void,
    ) => () => void;

    /**
     * Hook fired before combat is initialized. Allows modifying enemies and the player combat entity.
     * Return modified copies of enemies and playerState. Mutations to the originals are not used.
     * @param interceptor - Receives enemy list, player combat entity, and flags.
     * @example
     * onBeforeCombat((enemies, playerState, flags) => {
     *   if (flags.hard_mode) {
     *     const scaled = enemies.map(e => ({ ...e, stats: { ...e.stats, hp: e.stats.hp * 2 } }));
     *     return { enemies: scaled, playerState };
     *   }
     *   return { enemies, playerState };
     * });
     */
    onBeforeCombat: (
      interceptor: (
        enemies: EnemyEntity[],
        playerState: CombatEntity,
        gameFlags: Record<string, number>,
      ) => { enemies: EnemyEntity[]; playerState: CombatEntity },
    ) => () => void;

    /**
     * Hook fired when the player consumes a pill, concoction, or combat consumable during combat.
     * @param interceptor - Receives the item consumed, the target entity, and current flags.
     * @example
     * onConsumeItem((item, target, flags) => {
     *   console.log('Player consumed', item.name, 'targeting', target.name);
     * });
     */
    onConsumeItem: (
      interceptor: (item: Item, target: CombatEntity, gameFlags: Record<string, number>) => void,
    ) => () => void;

    /**
     * Hook fired after every Redux state update. Receives the action type, the
     * state before the action was applied, the state after, and a readonly copy of
     * the action payload. Return a modified copy of `stateAfter` to override what
     * is stored, or return `stateAfter` unchanged to leave the update as-is.
     *
     * This is called inside the reducer — keep the implementation fast and avoid
     * side-effects. Thrown exceptions are caught and logged.
     *
     * @example
     * modAPI.hooks.onReduxAction((actionType, before, after, payload) => {
     *   if (actionType === 'inventory/addItem') {
     *     // double every item added in hard mode
     *     if (after.gameData.flags?.hard_mode) {
     *       return { ...after, inventory: myDoubledInventory(after.inventory) };
     *     }
     *   }
     *   return after;
     * });
     */
    onReduxAction: (
      interceptor: (
        actionType: string,
        stateBefore: RootState,
        stateAfter: RootState,
        payload: Readonly<unknown>,
      ) => RootState,
    ) => () => void;

    /**
     * Hook fired before a Redux action is passed to the reducer. Allows
     * intercepting and modifying the action payload, or dropping the action
     * entirely.
     *
     * Return a modified payload to replace the original (any non-null value,
     * including `undefined`, replaces the current payload), or return `null` to
     * drop the action (the reducer will not be called and the state will remain
     * unchanged). When multiple interceptors are chained, each one receives the
     * payload returned by the previous one.
     *
     * This is called before the reducer — keep the implementation fast and avoid
     * side-effects. Thrown exceptions are caught and logged.
     *
     * @example
     * modAPI.hooks.onReduxActionPayload((actionType, payload) => {
     *   if (actionType === 'inventory/removeItem') {
     *     const p = payload as { name: string; stacks: number };
     *     // prevent blueprint removal by zeroing the stack count
     *     if (modAPI.gameData.items[p.name]?.kind === 'blueprint') {
     *       return { ...p, stacks: 0 };
     *     }
     *   }
     *   return payload;
     * });
     */
    onReduxActionPayload: (
      interceptor: (actionType: string, payload: unknown, stateBefore: RootState) => unknown | null,
    ) => () => void;
    /**
     * Called before the equipment upgrade dialog is shown. Allows mutating upgrade cost items and
     * result item quality tier and hidden potential (but not base item).
     *
     * @example
     * modAPI.hooks.onDeriveEquipmentUpgradeRequirement((baseItem, costItems, resultItem, flags) => {
     *   // Override the result quality tier and preserve hidden potential
     *   return { costItems, resultItem: { ...resultItem, resultQualityTier: resultItem.resultQualityTier + 2 } };
     * });
     */
    onDeriveEquipmentUpgradeRequirement: (
      interceptor: (
        baseItem: Item,
        costItems: Item[],
        resultItem: {
          resultItemName: string;
          resultQualityTier: number;
          resultHiddenPotential?: number;
          resultEnchantment?: EnchantmentDesc;
        },
        gameFlags: Record<string, number>,
      ) =>
        | {
            costItems?: Item[];
            resultItem?: Partial<{
              resultItemName: string;
              resultQualityTier: number;
              resultHiddenPotential: number;
              resultEnchantment: EnchantmentDesc;
            }>;
          }
        | undefined,
    ) => () => void;
    /**
     * Called when an equipment upgrade completes. Read-only: cannot modify the result item.
     * Use onDeriveEquipmentUpgradeRequirement to change the result before the upgrade.
     *
     * @example
     * modAPI.hooks.onCompleteEquipmentUpgrade((baseItem, costItems, resultItem, flags) => {
     *   // React to the upgrade (e.g., trigger a side effect)
     * });
     */
    onCompleteEquipmentUpgrade: (
      interceptor: (
        baseItem: Item,
        costItems: Item[],
        resultItem: Item,
        gameFlags: Record<string, number>,
      ) => void,
    ) => () => void;
    /**
     * Called before the equipment reforge dialog is shown. Allows mutating reforge cost items and
     * result item quality tier and hidden potential (but not base item).
     *
     * @example
     * modAPI.hooks.onDeriveEquipmentReforgeRequirement((baseItem, costItems, resultItem, flags) => {
     *   // Override the result quality tier (e.g., set to max) and preserve hidden potential
     *   return { costItems, resultItem: { ...resultItem, resultQualityTier: 10 } };
     * });
     */
    onDeriveEquipmentReforgeRequirement: (
      interceptor: (
        baseItem: Item,
        costItems: Item[],
        resultItem: {
          resultItemName: string;
          resultQualityTier: number;
          resultHiddenPotential?: number;
          resultEnchantment?: EnchantmentDesc;
        },
        gameFlags: Record<string, number>,
      ) =>
        | {
            costItems?: Item[];
            resultItem?: Partial<{
              resultItemName: string;
              resultQualityTier: number;
              resultHiddenPotential: number;
              resultEnchantment: EnchantmentDesc;
            }>;
          }
        | undefined,
    ) => () => void;
    /**
     * Called before the reharmonize requirements are shown. Allows mods to change the material
     * costs and resulting item for the selected harmony.
     *
     * @example
     * modAPI.hooks.onDeriveEquipmentReharmonizeRequirement((baseItem, costItems, resultItem, flags) => ({
     *   costItems,
     *   resultItem: { ...resultItem, hiddenPotential: (resultItem.hiddenPotential ?? 0) + 1 },
     * }));
     */
    onDeriveEquipmentReharmonizeRequirement: (
      interceptor: (
        baseItem: Item,
        costItems: Item[],
        resultItem: Item,
        gameFlags: Record<string, number>,
      ) => { costItems?: Item[]; resultItem?: Item } | undefined,
    ) => () => void;
    /**
     * Called before the completion dialog showing the reforged equipment. Allows mutating reforge cost items and result (but not base item).
     *
     * @example
     * modAPI.hooks.onCompleteEquipmentReforge((baseItem, costItems, resultItem, flags) => {
     *   // Boost the result item's stats
     *   return { costItems, resultItem: { ...resultItem, damage: (resultItem.damage ?? 0) + 5 } };
     * });
     */
    onCompleteEquipmentReforge: (
      interceptor: (
        baseItem: Item,
        costItems: Item[],
        resultItem: Item,
        gameFlags: Record<string, number>,
      ) => { costItems?: Item[]; resultItem?: Item } | undefined,
    ) => () => void;
    /**
     * Called when equipment reharmonising completes. Allows mods to react to or modify the
     * reharmonised item before it replaces the original.
     *
     * @example
     * modAPI.hooks.onCompleteEquipmentReharmonize((baseItem, costItems, resultItem, flags) => {
     *   // Adjust the resulting item or trigger a side effect.
     *   return { resultItem: { ...resultItem, damage: (resultItem.damage ?? 0) + 5 } };
     * });
     */
    onCompleteEquipmentReharmonize: (
      interceptor: (
        baseItem: Item,
        costItems: Item[],
        resultItem: Item,
        gameFlags: Record<string, number>,
      ) => { costItems?: Item[]; resultItem?: Item } | undefined,
    ) => () => void;
    /**
     * Intercept the full set of changes planned for a new game before they are applied.
     * Return a modified intent to change starting items, techniques, flags, etc.
     * @param interceptor - Receives the full intent and returns a modified copy
     * @example
     * modAPI.hooks.onNewGame((intent) => ({
     *   ...intent,
     *   flags: { ...intent.flags, my_mod_enabled: 1 },
     * }));
     */
    onNewGame: (interceptor: (intent: NewGameIntent) => NewGameIntent) => () => void;
    /**
     * Called when a saved game is loaded, allowing mods to mutate the initial state.
     * The interceptor receives the loaded RootState and returns a modified state.
     * Use this to adjust game state based on loaded save data.
     * @param interceptor - Receives the loaded state and returns a modified copy
     * @example
     * modAPI.hooks.onGameLoad((state) => ({
     *   ...state,
     *   player: { ...state.player, flags: { ...state.player.flags, my_mod_flag: 1 } }
     * }));
     */
    onGameLoad: (interceptor: (state: RootState) => RootState) => () => void;
    /**
     * Called when a character save is deleted from the Load page.
     * Use this to clean up per-character mod configuration.
     * @param interceptor - Receives the save info being deleted
     * @example
     * modAPI.hooks.onDeleteCharacter((saveInfo) => {
     *   myModConfig.deleteCharacterConfig(saveInfo.dbName);
     * });
     */
    onDeleteCharacter: (interceptor: (saveInfo: Save) => void) => () => void;

    /**
     * Hook fired before combat advances a step
     * Return a modified context to change combat state, a cancel object (with log message) to skip the step, or `null` to continue as normal.
     */
    onCombatBeforeStep: (
      interceptor: (
        step: RoundStep,
        ctx: CurrentCombatState,
      ) => CurrentCombatState | { cancel: true; logMessage: string } | null,
    ) => () => void;

    /**
     * Hook fired after combat advances a step
     * Return a modified context to change combat state, or `null` to continue as normal.
     */
    onCombatAfterStep: (
      interceptor: (step: RoundStep, ctx: CurrentCombatState) => CurrentCombatState | null,
    ) => () => void;

    /**
     * Hook fired before combat starts a new round
     * Return a modified context to change combat state, or `null` to continue as normal.
     */
    onCombatRoundStart: (
      interceptor: (ctx: CurrentCombatState) => CurrentCombatState | null,
    ) => () => void;

    /**
     * Hook fired after combat ends a round
     * Return a modified context to change combat state, or `null` to continue as normal.
     */
    onCombatRoundEnd: (
      interceptor: (ctx: CurrentCombatState) => CurrentCombatState | null,
    ) => () => void;
  };

  /**
   * Inject UI into a named slot (dialog title or screen name).
   *
   * The generator receives (api, inject):
   * - api: full ModReduxAPI with game state, actions, and components
   * - inject(selector, content, placement?): places content relative to the matched element.
   *   selector can be:
   *     ''           the slot root itself
   *     '#my-id'     find by id
   *     '.a .b > .c' find by path (searched within the slot root)
   *     someElement  a direct HTMLElement reference
   *   placement controls where content appears (see InjectPlacement).
   *   Defaults to 'appendChild' when selector is '' (add inside the slot), 'after' otherwise (sibling after the target).
   *
   * Slot names for dialogs are the id (e.g. 'combat-victory'). You can find these by inspecting the DOM in dev mode.
   * Slot names for screens match the ScreenType value (e.g. 'combat').
   *
   * @example
   * modAPI.ui.injectUI('combat-victory', (api, inject) => {
   *   inject('[aria-live="assertive"]',
   *     <api.components.GameButton onClick={() => api.actions.changeQi(100)}>
   *       Absorb Qi
   *     </api.components.GameButton>,
   *     'after'
   *   );
   * });
   */
  injectUI: (
    slotName: string,
    generator: (
      api: ModReduxAPI,
      inject: (
        selector: string | HTMLElement,
        content: React.ReactNode,
        placement?: InjectPlacement,
      ) => void,
    ) => void,
  ) => void;

  /**
   * Subscribe to any Redux state changes. The callback receives the new state.
   * Returns an unsubscribe function.
   *
   * This is a direct wrapper of the Redux store's `subscribe` method.
   * The callback is called after every dispatched action.
   *
   * @example
   * const unsub = modAPI.subscribe(() => {
   *   const combat = modAPI.gameState.getCombatState();
   *   if (combat?.playerState) updateMyOverlay(combat.playerState.stats.hp);
   * });
   * // later: unsub();
   */
  subscribe: (listener: () => void) => () => void;

  /**
   * Returns a normalized, read-only snapshot of the complete game state.
   * When no save is loaded, the default base state is returned.
   * @example
   * const snap = modAPI.gameState.getSnapshot();
   * console.log('Player realm:', snap.player.player.realm);
   */
  getGameStateSnapshot: () => RootState;

  /**
   * Optional combat sub-object that is only populated during active combat.
   * Provides direct access to the current combat state for reading and modification.
   *
   * @example
   * // Check if combat is active
   * if (modAPI.combat) {
   *   const playerHp = modAPI.combat.getPlayerState()?.hp;
   *   modAPI.combat.setPlayerHp(500);
   * }
   */
  combat?: {
    /** Returns the current combat state, or undefined if not in combat */
    getCombatState: () => CurrentCombatState | undefined;
    /**
     * Publishes a live combat edit made outside a round callback as a replay checkpoint.
     * Within a callback, apply changes to its supplied combat data and return its documented result.
     */
    setCombatState: (state: CurrentCombatState) => void;
    /** Returns the combat log entries */
    getCombatLog: () => CombatLogEntry[];
    /** Returns true if combat is in progress */
    isInCombat: () => boolean;
  };
  /**
   * Static React components mods can render in non-render paths, such as
   * helpers exported by a mod script, without routing through a per-mod
   * `api` object. Shape mirrors `ModReduxAPI.components`: every tooltip
   * variant, recipe display component and ItemComponent, plus GameDialog,
   * GameButton, GameIconButton, BackgroundImage, PlayerComponent,
   * GameTooltip, GameTooltipBox and TooltipLine.
   * It also includes ChildhoodIcon, the childhood glyph registry, and the
   * physical-stat glyph map.
   */
  components: ModReduxAPI['components'];
}

export type ModHooks = {
  [K in Exclude<keyof ModAPI['hooks'], 'onItemAction'>]: Parameters<ModAPI['hooks'][K]>[0][];
} & {
  onItemAction: {
    kind: ItemKind;
    interceptor: Parameters<ModAPI['hooks']['onItemAction']>[1];
  }[];
};
