import { Whatshot } from '@mui/icons-material';
import { HarmonyTypeConfig, RecipeConditionEffect, RecipeHarmonyType } from '../../types/crafting';
import { RecipeItem } from '../../types/item';
import { Realm, RealmProgress } from '../../types/realm';
import { materials } from '../../data/items/material/materials';
import {
  furnaceTrainingBasic,
  furnaceTrainingPerfect,
  furnaceTrainingSublime,
} from '../../data/items/treasure/furnaceTrainingItems';
import { harmonyConfigs, getUnlockedHarmonies } from '../../harmony';
import { t } from '../../util/translation';

import recipeIcon from '../../assets/item/recipe/pillRecipe.png';

/**
 * Select 3 random materials from the materials pool for recipe ingredients
 */
const getRandomIngredients = () => {
  const shuffled = [...materials].sort(() => Math.random() - 0.5);
  const selected = shuffled.slice(0, 3);
  return selected.map((item) => ({
    item,
    quantity: 1,
  }));
};

export interface FurnaceRecipeType {
  id: string;
  harmonyType?: RecipeHarmonyType;
}

/** The non-harmony "Standard Crafting" practice option. Always available, even
 *  before sublime crafting is unlocked. */
export const basicRecipeType: FurnaceRecipeType = {
  id: 'basic',
};

/**
 * The furnace practice options: standard crafting, plus one entry per harmony
 * the player has unlocked (see getUnlockedHarmonies). A harmony's name,
 * description and icon are read from its config, so the furnace never
 * duplicates them.
 */
export const getFurnaceRecipeTypes = (flags: Record<string, number>): FurnaceRecipeType[] => [
  basicRecipeType,
  ...getUnlockedHarmonies(flags)
    .filter((harmonyType) => (flags[harmonyConfigs[harmonyType].unlockFlag] ?? 0) >= 1)
    .map((harmonyType) => ({ id: harmonyType, harmonyType })),
];

/** The fields the furnace needs to render a practice option. Harmony options
 *  read these straight from their config; standard crafting supplies its own. */
export type FurnaceRecipeDisplay = Pick<
  HarmonyTypeConfig,
  'name' | 'shortDescription' | 'icon' | 'iconColour' | 'iconBorderColour'
>;

/** Display config for the non-harmony "Standard Crafting" option. */
const standardCraftingDisplay: FurnaceRecipeDisplay = {
  name: 'Standard Crafting',
  shortDescription: 'Practice basic crafting techniques without the complexity of harmony systems.',
  icon: Whatshot,
  iconColour: 'rgb(230, 170, 110)',
  iconBorderColour: '#8B4513',
};

/** Resolves the display fields for a furnace practice option, from the harmony
 *  config for harmony options or the standard-crafting config otherwise. */
export const getFurnaceRecipeDisplay = (recipeType: FurnaceRecipeType): FurnaceRecipeDisplay =>
  recipeType.harmonyType ? harmonyConfigs[recipeType.harmonyType] : standardCraftingDisplay;

/**
 * Creates a furnace training recipe scaled to player realm and tier
 */
export const createFurnaceRecipe = (
  tier: number,
  realm: Realm,
  realmProgress: RealmProgress,
  recipeType: FurnaceRecipeType,
  conditionType?: RecipeConditionEffect,
): RecipeItem => {
  const isSublime = !!recipeType.harmonyType;
  const display = getFurnaceRecipeDisplay(recipeType);

  return {
    kind: 'recipe',
    name: t('Furnace Training - {name} (Tier {tier})', {
      name: t(display.name),
      tier,
    }),
    description: display.shortDescription,
    icon: recipeIcon,
    baseItem: furnaceTrainingBasic,
    perfectItem: furnaceTrainingPerfect,
    sublimeItem: isSublime ? furnaceTrainingSublime : undefined,
    ingredients: getRandomIngredients(),
    realm,
    realmProgress,
    difficulty: 'medium',
    harmonyTypeOverride: recipeType.harmonyType,
    conditionEffectOverride: conditionType,
    isSublimeCraft: isSublime,
    canOvercraft: isSublime,
    skipUpdateCraftedState: true,
    hideFromCompendium: true,
    rarity: 'mundane',
    stacks: 1,
  };
};

/**
 * Calculate the tier difficulty multiplier
 * Tier 1 = 1.0x, Tier 2 = 1.2x, Tier 3 = 1.4x, etc.
 */
export const getTierMultiplier = (tier: number): number => {
  return 1 + (tier - 1) * 0.2;
};

/**
 * The complexity multiplier the chosen furnace practice option applies on top of
 * the tier multiplier. Sublime crafts read it from their harmony config (see
 * craftingSlice initCrafting, which scales sublime completion/perfection by it);
 * standard crafting has no harmony, so its multiplier is 1.
 */
export const getFurnaceHarmonyComplexityMultiplier = (recipeType: FurnaceRecipeType): number =>
  recipeType.harmonyType ? harmonyConfigs[recipeType.harmonyType].complexityMultiplier : 1;

/**
 * The completion/perfection requirement a furnace craft will actually demand for
 * a given base stat, tier and practice option. Mirrors the craft pipeline
 * exactly: the base stat is scaled by the tier multiplier and floored (furnace
 * handleChallenge builds recipeStatsOverride this way), then the harmony's
 * complexity multiplier is applied and rounded (craftingSlice initCrafting
 * scales sublime crafts). Shared by the preparation dialog's preview so it can
 * never diverge from the initiated craft.
 */
export const getFurnaceScaledStat = (
  baseStat: number,
  tier: number,
  recipeType: FurnaceRecipeType,
): number =>
  Math.round(
    Math.floor(baseStat * getTierMultiplier(tier)) *
      getFurnaceHarmonyComplexityMultiplier(recipeType),
  );

/**
 * Get the flag key for storing furnace tier progress
 */
export const getFurnaceTierFlagKey = (recipeTypeId: string): string => {
  return `furnace-${recipeTypeId}-tier`;
};

/**
 * Cap for the furnace tier selector. Lets the player navigate to any level
 * they choose (no longer clamped to "next tier only"). Mirrors the puppet
 * training ground so the two training screens behave the same way (issue
 * #8748). Used by the +/- buttons and the click-to-edit input in the
 * preparation dialog.
 */
export const FURNACE_TIER_INPUT_CAP = 9999;

/**
 * Upper bound of the tier the player is allowed to practice this recipe type
 * at. The selector itself is unbounded; the cap only exists so the input has a
 * finite range to validate against.
 */
export const getFurnaceMaxTier = (_recipeType?: FurnaceRecipeType): number =>
  FURNACE_TIER_INPUT_CAP;

/**
 * Get the flag key for remembering the last tier the player practiced at for a
 * given recipe type. Used so the dialog re-opens at the same tier instead of
 * snapping back to the next un-beaten one.
 */
export const getFurnaceLastTierFlagKey = (recipeTypeId: string): string => {
  return `furnace-${recipeTypeId}-lastTier`;
};

/**
 * Get the flag key for the legacy "was at max tier" sentinel. When 1, the
 * dialog falls back to the next un-beaten tier on open rather than honouring
 * the stored last-tier. Mirrors the puppet flag of the same name so behaviour
 * stays consistent across the two screens.
 */
export const getFurnaceWasAtMaxFlagKey = (recipeTypeId: string): string => {
  return `furnace-${recipeTypeId}-wasAtMax`;
};

/**
 * Get the flag key for tracking condition completion on a specific tier
 * Value stored is 1 (completed) or 0/undefined (not completed)
 */
export const getFurnaceConditionFlagKey = (
  recipeTypeId: string,
  tier: number,
  conditionName: string,
): string => {
  return `furnace-${recipeTypeId}-t${tier}-${conditionName}`;
};

/**
 * Get the flag key for tracking max quality achieved on a specific tier
 * Value stored is the quality tier achieved (0-4)
 */
export const getFurnaceQualityFlagKey = (recipeTypeId: string, tier: number): string => {
  return `furnace-${recipeTypeId}-t${tier}-quality`;
};
