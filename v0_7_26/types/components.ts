import type { Breakpoint, ButtonProps, IconButtonProps } from '@mui/material';
import type { ControllerTabButtons } from './controller';
import type { ReactNode, PropsWithChildren, ReactElement } from 'react';
import type { SoundEffectName } from './audio';
import type { ScreenEffectType } from './ScreenEffectType';
import type React from 'react';
import type { AuctionAbility, AuctionResource } from './auction';
import type { Background } from './background';
import type { BreakthroughState } from './breakthrough';
import type { Buff } from './buff';
import type { Character } from './character';
import type { CraftingCondition, RecipeConditionEffect } from './crafting';
import type { CraftingBuff } from './craftingBuff';
import type { ProgressState } from './craftingState';
import type {
  CraftingRecipeStats,
  CraftingTechnique,
  CraftingTechniqueMastery,
} from './craftingTechnique';
import type { Destiny } from './destiny';
import type { IntimateResource, IntimateTechnique, IntimateTrait } from './dualCultivation';
import type { CombatEntity, CraftingEntity, PlayerEntity } from './entity';
import type {
  ArtefactEnchantment,
  ArtefactItem,
  ArtefactTechnique,
  BlueprintItem,
  ClothingEnchantment,
  ClothingItem,
  CombatItem,
  ConcoctionItem,
  CondensationArtEnchantment,
  CondensationArtItem,
  CraftingEquipmentEnchantment,
  CauldronItem,
  FlameItem,
  CraftingReagentItem,
  CraftingTechniqueItem,
  DeviceItem,
  ElixirItem,
  EnchantmentItem,
  Item,
  LifeEssenceItem,
  LocalMapItem,
  ManualItem,
  MountEnchantment,
  MountItem,
  MysticalKeyItem,
  OreExtractorItem,
  PillItem,
  PillarPatternItem,
  PillarShardItem,
  QiDensityFormationItem,
  RecipeItem,
  SpiritFruitItem,
  TalismanEnchantment,
  TalismanItem,
  TechniqueCrystalItem,
  TechniqueItem,
  TechniqueShardItem,
} from './item';
import type { Realm } from './realm';
import type { CharactersState, CropReference, InventoryState } from './reduxState';
import type { Technique, TechniqueMastery } from './technique';
import type { Translatable } from './translatable';

export type BorderType = 'wood' | 'mystic' | 'expedition' | 'expeditionSmall' | 'jadeDragon';

interface GameDialogProps {
  visuallyHidden?: boolean;
  /** Fade and grow into view over 250 ms when mounted. */
  animateEntrance?: boolean;
  closeButtonSx?: IconButtonProps['sx'];
  fullScreen?: boolean;
  id: string;
  onClose?: () => void;
  closeSfx?: SoundEffectName;
  width?: Breakpoint;
  mx?: string;
  height?: string;
  /** Scale desktop size caps proportionally on viewports larger than 1920x1080. */
  viewportSized?: boolean;
  showBackdrop?: true;
  removePad?: true;
  minWidth?: string;
  closeElementId?: string;
  tutorialEnabled?: boolean;
  allowKeybinding?: boolean;
  backgroundPaper?: ReactNode;
  title?: string;
  removeBorder?: boolean;
  borderType?: BorderType;
  /**
   * Override the priority at which this dialog's Escape scope is registered.
   * Defaults to `depth + 1`. Use a high value to make the dialog dominate
   * screen-scope hotkeys (e.g. for the BugReportDialog, which mounts at the
   * top of the tree and otherwise shares an integer priority with screens).
   */
  keybindingPriority?: number;
  /** Inline z-index applied to the MUI Dialog root (overrides the theme default). */
  dialogZIndex?: number;
  /** Portal target for dialogs hosted inside a native top-layer element. */
  portalContainer?: HTMLElement;
}

export type GameDialogFC = React.FC<PropsWithChildren<GameDialogProps>>;

export type GameButtonFC = React.ForwardRefRenderFunction<
  HTMLButtonElement,
  ButtonProps & {
    keybinding?: string | string[];
    keyPriority?: number;
    fancyBorder?: boolean;
    selected?: boolean;
    keyContext?: string;
    responsiveText?: boolean;
  }
>;

export type GameIconButtonFC = React.ForwardRefRenderFunction<
  HTMLButtonElement,
  IconButtonProps & {
    hoverSfx?: SoundEffectName;
    clickSfx?: SoundEffectName;
    tooltip?: ReactNode;
    fancyBorder?: boolean;
    hoverSelector?: string;
    mcpAction?: () => void;
  }
>;

export type GameCloseButtonFC = React.ForwardRefRenderFunction<
  HTMLButtonElement,
  Omit<
    IconButtonProps & {
      hoverSfx?: SoundEffectName;
      clickSfx?: SoundEffectName | null;
      onClose?: () => void;
    },
    'children'
  >
>;

// Exotic (forwardRef-wrapped) versions for use in ModReduxAPI where the component is JSX-renderable
export type GameButtonExoticFC = React.ForwardRefExoticComponent<
  React.PropsWithoutRef<
    ButtonProps & {
      keybinding?: string | string[];
      keyPriority?: number;
      fancyBorder?: boolean;
      selected?: boolean;
      keyContext?: string;
    }
  > &
    React.RefAttributes<HTMLButtonElement>
>;

export type GameIconButtonExoticFC = React.ForwardRefExoticComponent<
  React.PropsWithoutRef<
    IconButtonProps & { hoverSfx?: SoundEffectName; clickSfx?: SoundEffectName }
  > &
    React.RefAttributes<HTMLButtonElement>
>;

export interface BackgroundImageProps {
  image: string;
  screenEffect: ScreenEffectType;
}
export type BackgroundImageFC = React.FC<BackgroundImageProps>;
export type MemoBackgroundImageFC = React.NamedExoticComponent<BackgroundImageProps>;

export interface GameTooltipProps {
  provider: () => ReactNode;
  children: ReactElement;
  /** Use the containing controller focus target while keeping the mouse anchor. */
  controllerTarget?: React.RefObject<HTMLElement | null>;
  /** Label available before inspection, without evaluating the provider. */
  controllerLabel?: string;
  /** Whether comparison is available, without evaluating the provider. */
  controllerComparison?: boolean;
  flipped?: boolean;
  disabled?: boolean;
  minimal?: boolean;
  /**
   * Where the tooltip column is placed relative to its anchor. Defaults to the
   * cursor-anchored, grow-downward behaviour. Use 'avoid' to keep the tooltip
   * from covering its anchor element: it is placed above, below, left, or right
   * of the anchor, picking the side with the largest free area that fits (e.g.
   * the crafting loadout preview covering the loadout selector).
   */
  placement?: 'avoid';
  /** Optional containing surface to keep clear when positioning this tooltip. */
  placementAnchor?: React.RefObject<HTMLElement | null>;
}

export interface GameTooltipBoxProps {
  isSecondary?: boolean;
  isAux?: boolean;
  removeWidthLimit?: boolean;
  /**
   * Overrides the box's border colour. Used by the equipment-comparison diff to
   * outline a wholly added (green) or removed (red) buff tooltip so it reads as
   * new / gone at a glance.
   */
  outlineColour?: string;
}

export interface TooltipLineProps {
  children?: React.ReactNode;
}

export type GameTooltipFC = React.FC<GameTooltipProps>;

export type GameTooltipBoxFC = React.FC<PropsWithChildren<GameTooltipBoxProps>>;

export type TooltipLineFC = React.ComponentType<TooltipLineProps>;

export interface PlayerComponentProps {
  opaqueBackground?: boolean;
  /**
   * Priority passed to the panel's own keybindings. Raise it above a
   * surrounding screen's priority so the player panel wins the shared keys
   * while it is the focused surface.
   */
  keybindingPriority?: number;
  onWorldMapLocationSelect?: (locationName: string) => void;
}

export type PlayerComponentFC = React.ComponentType<PlayerComponentProps>;

export interface ItemComponentProps {
  item: Item;
  /** Draws the equipped highlight around the cell. */
  equipped: boolean;
  onClick?: () => void;
  onKeyDown?: (Event: React.KeyboardEvent) => void;
  /** CSS size of the square cell, e.g. `'64px'`. */
  size?: string;
  borderThickness?: string;
  /** Hides the "already known" overlay shown on recipes and manuals. */
  hideKnown?: boolean;
  hideFavouriteOverlay?: boolean;
  /** Renders the icon and border only, with no stack count or state overlays. */
  removeOverlays?: boolean;
  /** Shows the stack count even when other overlays are removed. */
  showStackCount?: boolean;
  /** Shows the stack count even when the player holds none of the item. */
  showIfZero?: boolean;
  disabled?: boolean;
  inLoadout?: boolean;
  /** Shows a `min - max` range under the icon instead of a single stack count. */
  producesRange?: { min: number; max: number };
  /** Focuses this item first when a controller opens a picker containing it. */
  controllerDefault?: boolean;
  expedition?: boolean;
}

export type ItemComponentFC = React.ComponentType<ItemComponentProps>;

/**
 * Props for every tooltip exposed on `api.components.tooltips`. Each interface
 * is the exact prop list of the in-game component of the same name, so a mod
 * composing a popup passes what the base game's own UI passes.
 *
 * Two props recur across most of them:
 *  - `entity` / `craftingEntity` supply the stat context the tooltip resolves
 *    its numbers against (build them from the player with the combat / crafting
 *    entity helpers, or pass the entity a combat or crafting screen is using).
 *  - `alreadyCreated` collects the names of buffs and effects whose auxiliary
 *    tooltips have already been rendered, so nested tooltips do not repeat the
 *    same explanation. Pass a fresh `new Set<string>()` for a top-level popup
 *    and thread the same set through any tooltips you nest inside it.
 */
export interface ItemTooltipProps {
  item: Item;
  /** The item currently in the matching slot, diffed against when the player holds Ctrl. */
  equipped: Item | undefined;
  entity: CombatEntity | undefined;
  craftingEntity: CraftingEntity | undefined;
  player: PlayerEntity | undefined;
  isAux?: boolean;
  alreadyCreated?: Set<string>;
  /** When provided, the tooltip always diffs against this item, ignoring the Ctrl-to-compare gate. */
  compareItem?: Item;
  /** Whether the player owns this item. Used by `pillar_pattern` tooltips to gate
   *  the pattern layout and required-shards display (e.g. the auction should hide
   *  the schema for unowned patterns). Defaults to `true`. */
  isOwned?: boolean;
}

export interface ItemTooltipWithLocationProps {
  item: Item;
  /** Location key whose shop or drop table the item is being shown for. */
  location: string;
}

export interface ItemHeaderComponentProps {
  item: Item;
  hideDescription?: boolean;
}

export interface BuffTooltipProps {
  /** Render generated effects directly, without a hover container or buff header. */
  contentOnly?: boolean;
  previewDescription?: boolean;
  hideAuxiliary?: boolean;
  buff: Buff;
  entity: CombatEntity;
  /** Contextual content rendered in a separate main tooltip box, outside the buff template. */
  additionalTooltip?: Translatable;
  alreadyCreated?: Set<string>;
  isAux?: boolean;
  /** Overrides the "Buff" / "Debuff" label above the name. */
  kindLabel?: string;
  /**
   * When set, the popup's avatar carries the same 2px category outline used by
   * the compact bar / expanded panel, so the popup reads consistently with
   * every other surface that renders this buff.
   */
  category?: 'static' | 'dynamic' | 'affliction';
  /**
   * The matching buff on the comparison item (e.g. the base item during a reforge
   * preview). When provided, the tooltip highlights how `buff` differs from its
   * counterpart via an inline stack-count delta.
   */
  otherBuff?: Buff;
  /**
   * Set when this buff is wholly added / removed by an equipment comparison
   * (i.e. it exists on only one of the two items). Colours the entire tooltip
   * green (added) or red (removed).
   */
  diffState?: 'added' | 'removed';
}

export interface ArtefactTooltipProps {
  artefact: ArtefactItem;
  player?: PlayerEntity;
  /** When provided, the tooltip diffs each stat and buff against this item, showing inline deltas. */
  otherItem?: ArtefactItem;
  entity: CombatEntity;
  inLoadout?: boolean;
  alreadyCreated?: Set<string>;
  isAux?: boolean;
}

export interface ArtefactEnchantmentTooltipProps {
  enchantment: ArtefactEnchantment;
  /** Renders the enchantment in its own box rather than as a section of the artefact tooltip. */
  standalone?: boolean;
  entity: CombatEntity;
  /** Called for each buff the enchantment grants, so the parent can render its aux tooltip. */
  addBuff?: (buff: Buff) => void;
  alreadyCreated?: Set<string>;
}

export interface ArtefactTechniqueTooltipProps {
  artefact: ArtefactItem;
  technique: ArtefactTechnique;
  /** When provided, each number in the effects line is diffed against the matching number computed
   *  for this technique on the other artefact (e.g. the base item in the reforge screen). */
  otherArtefact?: ArtefactItem;
  otherTechnique?: ArtefactTechnique;
  entity: CombatEntity;
  alreadyCreated?: Set<string>;
  /** Renders the technique as a section of a larger tooltip rather than its own box. */
  nonStandalone?: boolean;
  skipBuffs?: boolean;
}

export interface AuctionAbilityTooltipProps {
  ability: AuctionAbility;
  player: PlayerEntity;
  breakthrough: BreakthroughState;
}

export interface AuctionResourceTooltipProps {
  resource: AuctionResource;
  aux?: boolean;
}

export interface BackgroundTooltipProps {
  background: Background;
  breakthrough: BreakthroughState;
  player?: PlayerEntity;
}

export interface BlueprintTooltipProps {
  blueprint: BlueprintItem;
  entity: CombatEntity;
  craftingEntity: CraftingEntity;
  alreadyCreated: Set<string>;
  isAux?: boolean;
}

export interface CharacterTooltipProps {
  character: Character;
  /** The `characters` slice, read for the relationship and met state shown on the card. */
  charactersData: CharactersState;
  /**
   * Current player location. Required so the tooltip's "Available
   * interactions" list is gated by the same condition + locations filter
   * the dialog uses; off-cooldown-but-not-selectable interactions must
   * not leak into the hover card (see #8981).
   */
  location: string;
  nameOverride?: string;
}

export interface ClothingTooltipProps {
  clothing: ClothingItem;
  player?: PlayerEntity;
  /** When provided, the tooltip diffs each stat and buff against this item, showing inline deltas. */
  otherItem?: ClothingItem;
  entity: CombatEntity;
  isAux?: boolean;
  alreadyCreated?: Set<string>;
  inLoadout?: boolean;
}

export interface ClothingEnchantmentTooltipProps {
  enchantment: ClothingEnchantment;
  standalone?: boolean;
  entity: CombatEntity;
  addBuff?: (buff: Buff) => void;
  alreadyCreated?: Set<string>;
}

export interface CombatConsumableTooltipProps {
  consumable: CombatItem;
  entity: CombatEntity;
  isAux?: boolean;
  alreadyCreated: Set<string>;
}

export interface ConcoctionTooltipProps {
  concoction: ConcoctionItem;
  entity: CombatEntity;
  isAux?: boolean;
  alreadyCreated: Set<string>;
}

export interface CondensationArtTooltipProps {
  item: CondensationArtItem;
  entity: CombatEntity;
  craftingEntity: CraftingEntity;
  isAux?: boolean;
}

export interface CondensationArtEnchantmentTooltipProps {
  enchantment: CondensationArtEnchantment;
  standalone?: boolean;
}

export interface CraftingActionItemTooltipProps {
  item: CraftingTechniqueItem;
  entity: CraftingEntity;
}

export interface CraftingBuffTooltipProps {
  /** Render generated effects directly, without a hover container or buff header. */
  contentOnly?: boolean;
  previewDescription?: boolean;
  hideAuxiliary?: boolean;
  buff: CraftingBuff;
  entity: CraftingEntity;
  recipe: CraftingRecipeStats;
  progressState: ProgressState;
  alreadyCreated?: Set<string>;
  isAux?: boolean;
  kindLabel?: string;
  /**
   * The matching buff on the comparison item (e.g. the base cauldron during a
   * harmony-upgrade preview). When provided, each shared stat line shows an
   * inline delta of how the value changed, matching the combat `BuffTooltip`.
   */
  otherBuff?: CraftingBuff;
}

export interface CraftingConditionTooltipProps {
  condition: CraftingCondition;
  conditionType: RecipeConditionEffect;
}

export interface CraftingEquipmentTooltipProps {
  crafting: CauldronItem | FlameItem;
  player?: PlayerEntity;
  combatEntity?: CombatEntity;
  /** When provided, the tooltip diffs each stat and buff against this item, showing inline deltas. */
  otherItem?: CauldronItem | FlameItem;
  isAux?: boolean;
  entity: CraftingEntity;
  inLoadout?: boolean;
  recipe: CraftingRecipeStats;
  progressState: ProgressState;
  alreadyCreated?: Set<string>;
}

export interface CraftingEquipmentEnchantmentTooltipProps {
  enchantment: CraftingEquipmentEnchantment;
  standalone?: boolean;
}

export interface CraftingReagentTooltipProps {
  item: CraftingReagentItem;
  craftingEntity: CraftingEntity;
  isAux?: boolean;
  alreadyCreated: Set<string>;
}

export interface CraftingTechniqueTooltipProps {
  technique: CraftingTechnique;
  entity: CraftingEntity;
  recipe: CraftingRecipeStats;
  progressState: ProgressState;
  alreadyCreated?: Set<string>;
  isAux?: boolean;
  /** Drops the cost and mastery rows, leaving only the effect lines. */
  minimal?: boolean;
}

export interface CraftingTechniqueMasteryTooltipProps {
  mastery: CraftingTechniqueMastery;
  technique: CraftingTechnique;
  entity: CraftingEntity;
  recipe: CraftingRecipeStats;
  progressState: ProgressState;
  alreadyCreated?: Set<string>;
  isAux?: boolean;
}

export interface CropTooltipProps {
  /** The planted crop entry from the herb field state. */
  cropRef: CropReference;
  player: PlayerEntity;
  inventory: InventoryState;
  breakthrough: BreakthroughState;
  /** Multiplier applied to the crop's growth speed by the field it is planted in. */
  growthBoost?: number;
  /** Multiplier applied to the crop's harvest count by the field it is planted in. */
  yieldBoost?: number;
  /** Shows what consuming the harvested item does. */
  showEffectPreview?: boolean;
  /** Shows the harvested item's own tooltip beneath the crop's. */
  showItemPreview?: boolean;
}

export interface DestinyTooltipProps {
  destiny: Destiny;
  isAux?: boolean;
  player: PlayerEntity;
  breakthrough: BreakthroughState;
}

export interface DeviceTooltipProps {
  device: DeviceItem;
  isAux?: boolean;
}

export interface ElixirTooltipProps {
  item: ElixirItem;
  player: PlayerEntity | undefined;
  breakthrough: BreakthroughState | undefined;
  isAux?: boolean;
}

export interface EnchantmentItemTooltipProps {
  item: EnchantmentItem;
  entity: CombatEntity;
  alreadyCreated: Set<string>;
}

export interface FruitTooltipProps {
  fruit: SpiritFruitItem;
  player: PlayerEntity | undefined;
  isAux?: boolean;
}

export interface IntimateResourceTooltipProps {
  resource: IntimateResource;
  /** Omit the stack count when explaining a resource outside a session. */
  value?: number;
  aux?: boolean;
}

export interface IntimateTechniqueTooltipProps {
  technique: IntimateTechnique;
  resources: Record<IntimateResource, number>;
  /** Scaling applied to the technique's gains by the partner's type affinity. */
  typeMultiplier: number;
  /** Charisma multiplier applied to positive satisfaction gains. */
  satisfactionMultiplier: number;
}

export interface IntimateTraitTooltipProps {
  intimateTrait: IntimateTrait;
}

export interface LifeEssenceTooltipProps {
  item: LifeEssenceItem;
  entity: CombatEntity;
  isAux?: boolean;
  alreadyCreated?: Set<string>;
}

export interface LocalMapTooltipProps {
  item: LocalMapItem;
  isAux?: boolean;
}

export interface ManualTooltipProps {
  manual: ManualItem;
  player: PlayerEntity | undefined;
  breakthrough: BreakthroughState;
  entity?: CombatEntity;
  isAux?: boolean;
}

export interface MountTooltipProps {
  player?: PlayerEntity;
  inLoadout?: boolean;
  item: MountItem;
  /** When provided, the tooltip diffs each stat and buff against this item, showing inline deltas. */
  otherItem?: MountItem;
  isAux?: boolean;
  entity?: CombatEntity;
  alreadyCreated?: Set<string>;
}

export interface MountEnchantmentTooltipProps {
  enchantment: MountEnchantment;
  standalone?: boolean;
}

export interface MysticalKeyTooltipProps {
  item: MysticalKeyItem;
  entity: CombatEntity;
  alreadyCreated?: Set<string>;
  isAux?: boolean;
}

export interface OreExtractorTooltipProps {
  extractor: OreExtractorItem;
  isAux?: boolean;
}

export interface PillTooltipProps {
  pill: PillItem;
  entity: CombatEntity;
  craftingEntity: CraftingEntity;
  isAux?: boolean;
  alreadyCreated: Set<string>;
}

export interface PillarPatternTooltipProps {
  item: PillarPatternItem;
  isAux?: boolean;
  /** Whether the player owns this pattern (in inventory or storage). When false,
   *  the pattern layout and required shards are hidden so unowned patterns can be
   *  shown in places like the auction without revealing the schema. */
  isOwned?: boolean;
}

export interface PillarShardTooltipProps {
  item: PillarShardItem;
  isAux?: boolean;
  /** If provided, shows only this variant (placed shard). */
  variantIndex?: number;
  /** Placed shards show a simplified tooltip. */
  hideDescription?: boolean;
}

export interface QiDensityFormationTooltipProps {
  item: QiDensityFormationItem;
  /** The formation currently placed, diffed against when the player holds Ctrl. */
  equipped: QiDensityFormationItem | undefined;
  entity: CombatEntity;
  isSecondary?: boolean;
  alreadyCreated: Set<string>;
}

export interface RecipeConditionEffectTooltipProps {
  conditionType: RecipeConditionEffect;
}

export interface TalismanTooltipProps {
  talisman: TalismanItem;
  player?: PlayerEntity;
  /** When provided, the tooltip diffs each stat and buff against this item, showing inline deltas. */
  otherItem?: TalismanItem;
  entity: CombatEntity;
  isAux?: boolean;
  inLoadout?: boolean;
  alreadyCreated?: Set<string>;
}

export interface TalismanEnchantmentTooltipProps {
  enchantment: TalismanEnchantment;
  standalone?: boolean;
  entity: CombatEntity;
  addBuff?: (buff: Buff) => void;
  alreadyCreated?: Set<string>;
}

export interface TechniqueTooltipProps {
  technique: Technique;
  /** When provided, show inline effect and mastery deltas against this technique. */
  compareTechnique?: Technique;
  entity: CombatEntity;
  /** The entity the technique would be used against, used to resolve conditional effects. */
  opponent: CombatEntity | undefined;
  isAux?: boolean;
}

export interface TechniqueCrystalTooltipProps {
  item: TechniqueCrystalItem;
  player: PlayerEntity;
}

export interface TechniqueItemTooltipProps {
  item: TechniqueItem;
  entity: CombatEntity;
}

export interface TechniqueMasteryTooltipProps {
  mastery: TechniqueMastery;
  technique: Technique;
  entity: CombatEntity;
}

export interface TechniqueShardTooltipProps {
  item: TechniqueShardItem;
}

/**
 * The recipe list grouped by realm, as the recipe screens build it. `items` is
 * the flat list in display order and `groups` gives the header rows, each with
 * the number of consecutive `items` that belong to it.
 */
export interface GroupedRecipes {
  items: RecipeItem[];
  groups: { realm: Realm; count: number }[];
}

/**
 * The imperative handle of the virtualised recipe list. `RecipeDetails` and
 * `RecipeIngredients` call it to scroll a newly selected recipe into view. A
 * `react-virtuoso` `GroupedVirtuosoHandle` ref satisfies this as-is; only the
 * one method those components use is declared, so mods do not need
 * `react-virtuoso` to build the ref.
 */
export interface RecipeListScrollHandle {
  scrollToIndex: (
    location:
      | number
      | {
          index: number;
          align?: 'start' | 'center' | 'end';
          behavior?: 'auto' | 'smooth';
          offset?: number;
        },
  ) => void;
}

export interface RecipesComponentProps {
  controllerButtons?: ControllerTabButtons;
  /** False while another action blocks crafting (e.g. the player is mid-expedition). */
  canStartCraft: boolean;
  /** Replaces the normal base crafting duration for this facility. */
  baseDaysOverride?: number;
  /** Buffs the crafting building or room grants to the craft. */
  craftingBuffs?: CraftingBuff[];
  /** Name of the room supplying `craftingBuffs`, shown above them. */
  roomName?: string;
  /** Spirit stone cost the building charges per craft. */
  craftingCost?: number;
}

export interface RecipeRowProps {
  recipe: RecipeItem;
  isPinned?: boolean;
  /** Shows the warning icon marking the recipe as needed by an active quest. */
  hasQuest?: boolean;
}

export interface RecipeDetailsProps {
  selected: RecipeItem | undefined;
  pinnedRecipes: string[];
  setPinnedRecipes: (pinnedRecipes: string[]) => void;
  setSelected: (recipe: RecipeItem | undefined, extendBreadcrumb?: boolean) => void;
  virtuosoRef: React.RefObject<RecipeListScrollHandle | null>;
  groupedRecipes: GroupedRecipes;
  recipesForLookup: RecipeItem[];
  onJumpToOutsideFilter?: (recipe: RecipeItem) => void;
  craftingBuffs?: CraftingBuff[];
  roomName?: string;
  craftingCost?: number;
  openBulkCraft: (craftType: 'basic' | 'perfect' | 'sublime') => void;
  getInstantCraftDisabled: (craftType: 'basic' | 'perfect' | 'sublime') => boolean;
  allowInstantCraft: boolean;
  getInstantCraftButtonContent: (craftType: 'basic' | 'perfect' | 'sublime') => React.ReactNode;
  /** In-game days a single craft consumes. */
  days: number;
  /** The chain of recipes drilled into, oldest first. */
  breadcrumb: RecipeItem[];
  onNavigateBreadcrumb: (index: number) => void;
}

export interface RecipeIngredientsProps {
  selected: RecipeItem;
  setSelected: (recipe: RecipeItem | undefined, extendBreadcrumb?: boolean) => void;
  virtuosoRef: React.RefObject<RecipeListScrollHandle | null>;
  groupedRecipes: GroupedRecipes;
  recipesForLookup: RecipeItem[];
  onJumpToOutsideFilter?: (recipe: RecipeItem) => void;
  /** Chain of recipes drilled into before the current one (oldest first).
   *  Excluded from the ingredient link lookup so we don't loop back to an
   *  ancestor, and passed alongside `selected` so the helper can build the
   *  full exclusion set. */
  breadcrumb: RecipeItem[];
}

export interface RecipeCraftingBuffsProps {
  craftingBuffs: CraftingBuff[];
}

export interface RecipeResultColumnsProps {
  selected: RecipeItem;
  openBulkCraft: (craftType: 'basic' | 'perfect' | 'sublime') => void;
  getInstantCraftDisabled: (craftType: 'basic' | 'perfect' | 'sublime') => boolean;
  getInstantCraftButtonContent: (craftType: 'basic' | 'perfect' | 'sublime') => React.ReactNode;
  days: number;
  allowInstant?: boolean;
}

export interface RecipeCraftButtonsProps {
  selected: RecipeItem | undefined;
  canStartCraft: boolean;
  days: number;
  isButtonDisabled: boolean;
  /** Tooltip explaining why the buttons are disabled. */
  disabledReason?: string;
  /** Short parenthetical appended to the button label while disabled. */
  disabledLabel?: string;
  handleBeginCraft: (isSublime: boolean) => void;
  canSublime: boolean;
}

export interface RecipePinButtonProps {
  isPinned: boolean;
  selected: RecipeItem;
  pinnedRecipes: string[];
  setPinnedRecipes: (pinnedRecipes: string[]) => void;
}

export interface RecipeFiltersProps {
  hideCompleted: boolean;
  setHideCompleted: (value: boolean) => void;
  hideLowerRealm: boolean;
  setHideLowerRealm: (value: boolean) => void;
  showOnlyCraftable: boolean;
  setShowOnlyCraftable: (value: boolean) => void;
  hideNoCraftSkill: boolean;
  setHideNoCraftSkill: (value: boolean) => void;
  recipeFilter: string;
  setRecipeFilter: (value: string) => void;
  realmFilter: Realm | 'all';
  setRealmFilter: (value: Realm | 'all') => void;
  availableRealmOptions: Realm[];
}
