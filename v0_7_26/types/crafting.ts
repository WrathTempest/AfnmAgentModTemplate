import type { Translatable } from './translatable';
import type { ReactNode } from 'react';
import {
  KeyboardArrowRight,
  KeyboardArrowUp,
  KeyboardArrowDown,
  KeyboardDoubleArrowUp,
  KeyboardDoubleArrowDown,
  SvgIconComponent,
} from '@mui/icons-material';
import type { SvgIconTypeMap } from '@mui/material';
import type { OverridableComponent } from '@mui/material/OverridableComponent';
import type {
  CraftingTechniqueType,
  CraftingConditionEffect,
  CraftingTechnique,
} from './craftingTechnique';
import type { CraftingEntity } from './entity';
import type {
  ProgressState,
  HarmonyData,
  CraftingState,
  CraftingActionResolution,
} from './craftingState';
import type { Realm } from './realm';
import type { CombatStatsMap, CraftingStatsMap } from './stat';

/**
 * A named mark a craft is scored against, on top of Completion and Perfection.
 *
 * Neither bar the player works says anything about quality: quality is the threshold
 * crossings left over once the perfect and sublime results have taken theirs, so a
 * craft that is comfortably clearing a mark reads identically to one that is missing
 * it. A custom threshold puts that count on screen as its own bar above the other two,
 * and in an event it decides how the craft ends: clearing the mark runs the threshold's
 * own steps in place of the sublime ones.
 */
export interface CraftCustomThreshold {
  /** Title shown on the bar. */
  name: Translatable;
  /** Quality tiers the craft has to reach to clear the mark. */
  threshold: number;
  /** Tooltip for the bar. A generic line is used when this is unset. Both this and
   *  the generic line are given `{needed}` (the threshold) and `{name}`. */
  tooltip?: Translatable;
}

/** Droplet stats stored directly on equipment rather than in its combat/crafting stat map. */
export type DropletRootStat = 'maxDroplets' | 'dropletRegen';

/** Mount root stats a harmony can grant directly on the item, alongside combat stats. */
export type MountRootStat =
  'charisma' | 'speed' | 'masteryPoints' | 'qiAbsorption' | DropletRootStat;

/** Equipment root stats a harmony can grant directly on clothing/talisman/artefact,
 *  i.e. stats attachStat routes to root-level fields instead of `stats`/`combatStats`. */
export type EquipmentRootStat = 'charisma' | DropletRootStat;

/** Stats a harmony augment may grant on clothing/talisman/artefact: combat stats plus
 *  the equipment root stats that attachStat writes to root-level fields. */
export type EquipmentHarmonyStats = Partial<CombatStatsMap> &
  Partial<Record<EquipmentRootStat, number>>;

/** Stats a mount harmony augment may grant: combat stats plus mount root stats. */
export type MountHarmonyStats = Partial<CombatStatsMap> & Partial<Record<MountRootStat, number>>;

export type CraftingEquipmentHarmonyStats = Partial<CraftingStatsMap> &
  Partial<Record<DropletRootStat, number>>;

/** A harmony stat generator may declare that its output advances only after a
 *  number of quality tiers have been reached. The callable still receives raw
 *  quality so existing smooth-scaling generators keep their current contract. */
export interface HarmonyStatGenerator<T> {
  (quality: number, realm: Realm | 'any'): T;
  readonly threshold?: number;
}

/**
 * The generic stat a harmony grants per item kind. Each cell is typed to only the
 * stats valid for that kind (matching attachStat's routing in harmonyAugment):
 * clothing/talisman/artefact grant combat stats plus equipment root stats, cauldron
 * grants crafting stats, and mount grants combat stats plus its root stats. A cell
 * takes the craft quality and item realm and returns the per-tier stat block.
 */
export interface HarmonyStatTable {
  clothing?: HarmonyStatGenerator<EquipmentHarmonyStats>;
  talisman?: HarmonyStatGenerator<EquipmentHarmonyStats>;
  artefact?: HarmonyStatGenerator<EquipmentHarmonyStats>;
  cauldron?: HarmonyStatGenerator<CraftingEquipmentHarmonyStats>;
  mount?: HarmonyStatGenerator<MountHarmonyStats>;
}

/** The stat block a harmony grants (superset across kinds), keyed by stat name. */
export type HarmonyStatBlock = Partial<CombatStatsMap> &
  Partial<CraftingStatsMap> &
  Partial<Record<MountRootStat, number>> &
  Partial<Record<EquipmentRootStat, number>> &
  Partial<Record<DropletRootStat, number>>;

export const craftingTechniqueTypeToName: {
  [key in CraftingTechniqueType]: string;
} = {
  fusion: 'Fusion',
  refine: 'Refine',
  support: 'Support',
  stabilize: 'Stabilize',
};

export const craftingTechniqueTypeToBg: {
  [key in CraftingTechniqueType]: string;
} = {
  fusion: 'radial-gradient(#018f01 50%, black)',
  refine: 'radial-gradient(#029ab5 50%, black)',
  stabilize: 'radial-gradient(#cc8800 50%, black)',
  support: 'radial-gradient(#74009c 50%, black)',
};

export type CraftingCondition =
  'neutral' | 'positive' | 'negative' | 'veryPositive' | 'veryNegative';

export const craftingConditionToName: Record<CraftingCondition, string> = {
  neutral: 'Balanced',
  positive: 'Harmonious',
  negative: 'Resistant',
  veryPositive: 'Brilliant',
  veryNegative: 'Corrupted',
};

export const craftingConditionToColour: Record<CraftingCondition, string> = {
  neutral: '#ffffff',
  positive: '#00fbff',
  negative: '#edca2d',
  veryPositive: '#7affd5',
  veryNegative: '#db3a00',
};

export const craftingConditionToIcon: Record<
  CraftingCondition,
  OverridableComponent<SvgIconTypeMap<{}, 'svg'>>
> = {
  neutral: KeyboardArrowRight,
  positive: KeyboardArrowUp,
  negative: KeyboardArrowDown,
  veryPositive: KeyboardDoubleArrowUp,
  veryNegative: KeyboardDoubleArrowDown,
};

export interface RecipeConditionEffect {
  name: string;
  displayName?: Translatable;
  colour: string;
  conditionEffects: Record<
    CraftingCondition,
    { tooltip: Translatable; effects: CraftingConditionEffect[] }
  >;
}

export type RecipeHarmonyType =
  | 'forge'
  | 'alchemical'
  | 'inscription'
  | 'resonance'
  | 'formless'
  | 'enhancingEcho'
  | 'eccentricDecree'
  | 'captivatingCadence'
  | 'returningCycle';

/**
 * Player-facing name for each harmony type. Mirrors the `name` field on each
 * harmony config (see src/harmony/*.tsx) but lives here as pure data so leaf
 * utilities (rule expressions, summaries) can label a harmony without importing
 * the React-heavy harmony configs.
 */
export const recipeHarmonyTypeToName: Record<RecipeHarmonyType, string> = {
  forge: 'Forge Works',
  alchemical: 'Alchemical Arts',
  inscription: 'Inscribed Patterns',
  resonance: 'Spiritual Resonance',
  formless: 'Formless Way',
  enhancingEcho: 'Enhancing Echo',
  eccentricDecree: 'Eccentric Decree',
  captivatingCadence: 'Captivating Cadence',
  returningCycle: 'Returning Cycle',
};

export interface HarmonyTypeConfig {
  name: string;
  description: Translatable;
  /** A short one-line summary of the harmony's mechanic, used where the full
   *  description is too long (e.g. the furnace practice selection). */
  shortDescription: Translatable;
  processEffect: (
    harmonyData: HarmonyData,
    technique: CraftingTechnique,
    progressState: ProgressState,
    entity: CraftingEntity,
    state: CraftingState,
    actionResolution?: CraftingActionResolution,
  ) => void;
  /** Optional callback fired from `changeCompletion` / `changePerfection`
   *  after every individual completion or perfection change. Lets a harmony
   *  react to bar changes in real time (e.g. scoring per-instance) without the
   *  crafting slice needing to know about it. Omit for harmonies that only
   *  care about end-of-turn state. */
  onBarChange?: (
    bar: 'completion' | 'perfection',
    harmonyData: HarmonyData,
    progressState: ProgressState,
    entity: CraftingEntity,
    state: CraftingState,
  ) => void;
  initEffect: (harmonyData: HarmonyData, entity: CraftingEntity) => void;
  /** Optional multiplier this harmony applies to an action's live Qi Pool cost,
   *  given the current harmony state. Scales the cost shown on the action button
   *  and tooltip and spent by the engine, so all three stay in sync. Omit for
   *  harmonies that do not change the Qi Pool cost. */
  qiCostMultiplier?: (technique: CraftingTechnique, harmonyData: HarmonyData) => number;
  /** Optional multiplier this harmony applies to an action's live Stability cost,
   *  given the current harmony state. Scales the cost shown on the action button
   *  and tooltip and spent by the engine, so all three stay in sync. Omit for
   *  harmonies that do not change the Stability cost. */
  stabilityCostMultiplier?: (technique: CraftingTechnique, harmonyData: HarmonyData) => number;
  renderComponent: (harmonyData: HarmonyData) => ReactNode;
  icon: SvgIconComponent;
  iconColour: string;
  iconBorderColour: string;
  complexityMultiplier: number;
  /** Optional starting Harmony this harmony forces at craft start, overriding the
   *  default sublime start of 0 (e.g. Formless Way begins its tide at its peak).
   *  Omit for harmonies that use the default. */
  startingHarmony?: number;
  /** Game flag (set to 1 by the harmony's teaching quest) that unlocks it for selection. */
  unlockFlag: string;
  /** The generic stat this harmony grants per item kind, as a function of quality. */
  statTable: HarmonyStatTable;
}
