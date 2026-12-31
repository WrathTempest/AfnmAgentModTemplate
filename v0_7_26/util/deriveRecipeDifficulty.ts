import { CraftingRecipeStats } from '../types/craftingTechnique';
import { RecipeConditionEffect } from '../types/crafting';
import { CraftingEntity } from '../types/entity';
import { RecipeItem } from '../types/item';
import { Realm, RealmProgress, realms } from '../types/realm';
import {
  expectedControlPerMeridian,
  expectedIntensityPerMuscle,
  expectedPoolPerDantian,
  expectedPoolPerFlesh,
} from '../types/stat';
import { bonusPoolPerReam } from './bonusPoolPerRealm';
import { getScaledStat } from './entityUtils';
import { RecipeDifficulty } from '../types/RecipeDifficulty';
import Prando from 'prando';
import { getCraftSkillBonus } from './getCraftSkillBonus';
import { conditionRealmMap, controlCondition } from '../data/crafting/conditions';
import { modHooksRegistry } from '../mod/modHooks';

/**
 * Applies the onModifyRecipeIngredients hook to a recipe, allowing mods to modify
 * recipe ingredients before they are used in crafting, pinning, or display.
 *
 * Mod hooks are `any`-typed at the boundary, so a buggy mod can replace the
 * recipe with an object missing required fields (notably `baseItem` and
 * `perfectItem`). Without this guard, downstream code reading `recipeItem.kind`
 * throws "Cannot read properties of undefined (reading 'kind')". When that
 * happens, log a warning and fall back to the pre-hook recipe so the player
 * can keep crafting instead of crashing on the recipe screen.
 */
const hasValidRecipeShape = (recipe: unknown): recipe is RecipeItem =>
  typeof recipe === 'object' &&
  recipe !== null &&
  typeof (recipe as { baseItem?: unknown }).baseItem === 'object' &&
  (recipe as { baseItem?: unknown }).baseItem !== null &&
  typeof (recipe as { perfectItem?: unknown }).perfectItem === 'object' &&
  (recipe as { perfectItem?: unknown }).perfectItem !== null;

export const applyRecipeIngredientsHook = (
  recipe: RecipeItem,
  gameFlags: Record<string, number>,
): RecipeItem => {
  const modHooks = modHooksRegistry.getHooks();
  let modifiedRecipe: RecipeItem = recipe;
  modHooks.onModifyRecipeIngredients.forEach((interceptor) => {
    const result: unknown = interceptor(modifiedRecipe, gameFlags);
    if (!hasValidRecipeShape(result)) {
      console.warn(
        '[crafting] onModifyRecipeIngredients hook returned a recipe missing ' +
          'baseItem or perfectItem; ignoring the modified recipe and keeping the original.',
      );
      return;
    }
    modifiedRecipe = result;
  });
  return modifiedRecipe;
};

const difficultyStepMult = (difficulty: RecipeDifficulty): number => {
  switch (difficulty) {
    case 'easy':
      return 1;
    case 'medium':
      return 1.4;
    case 'hard':
      return 1.5;
    case 'veryhard':
      return 1.7;
    case 'veryhard+':
      return 2.75;
    case 'extreme':
      return 3.7;
  }
};

const expectedCraftSkillPerRealm = 70;

const realmProgressMult: Record<RealmProgress, number> = {
  Early: 0,
  Middle: 0.3,
  Late: 0.7,
};

export const getRealmCraftSkillMult = (realm: Realm, realmProgress: RealmProgress): number => {
  return (
    1 +
    getCraftSkillBonus(
      (realms.indexOf(realm) - 1 + realmProgressMult[realmProgress]) * expectedCraftSkillPerRealm,
    )
  );
};

const realmDifficultyMult: Record<Realm, number> = {
  mundane: 0.9,
  bodyForging: 1.1,
  meridianOpening: 1.35,
  qiCondensation: 1.7,
  coreFormation: 2.2,
  pillarCreation: 4,
  lifeFlourishing: 5,
  worldShaping: 6.2,
  innerGenesis: 7.6,
  soulAscension: 9,
};

export const deriveRecipeDifficulty = (
  recipe: RecipeItem,
  gameFlags: Record<string, number>,
): CraftingRecipeStats => {
  const modHooks = modHooksRegistry.getHooks();

  // First, apply onModifyRecipeIngredients hook to allow mods to modify the recipe
  let modifiedRecipe = recipe;
  modHooks.onModifyRecipeIngredients.forEach((interceptor) => {
    modifiedRecipe = interceptor(modifiedRecipe, gameFlags);
  });

  const rng = new Prando(modifiedRecipe.name);

  const realm = modifiedRecipe.realm === 'any' ? 'bodyForging' : modifiedRecipe.realm;
  const realmProgress = modifiedRecipe.realmProgress;
  const difficulty = modifiedRecipe.difficulty;

  const realmIndex = realms.indexOf(realm) + realmProgressMult[realmProgress] - 1;

  const craftSkillMult = getRealmCraftSkillMult(realm, realmProgress);
  let masteryBonus = 1 + realmIndex * 0.2;
  if (realms.indexOf(realm) >= realms.indexOf('coreFormation')) {
    masteryBonus += 0.4;
  }

  let enchantmentBonus = 1;
  if (realmIndex >= realms.indexOf('qiCondensation')) {
    enchantmentBonus = 1 + (realmIndex - realms.indexOf('qiCondensation') + 1) * 0.15;
  }

  let compressionBonus = 1;
  if (realmIndex >= realms.indexOf('coreFormation')) {
    compressionBonus += 0.3;
  }

  const expectedControl =
    getScaledStat(realm, realmProgress, expectedControlPerMeridian) * craftSkillMult * masteryBonus;
  const expectedIntensity =
    getScaledStat(realm, realmProgress, expectedIntensityPerMuscle) * craftSkillMult * masteryBonus;

  const steps = 6;

  let expectedPool =
    ((10 + (realms.indexOf(realm) - 1) * 0.5) *
      (expectedPoolPerDantian + expectedPoolPerFlesh) +
      bonusPoolPerReam[realm].cauldron * enchantmentBonus +
      bonusPoolPerReam[realm].flame * enchantmentBonus) *
    compressionBonus;

  let actualSteps =
    steps * difficultyStepMult(difficulty) * (1 + (realms.indexOf(realm) - 1) * 0.4) +
    (expectedPool / 29) * 0.75 * realmDifficultyMult[realm];

  const bonusPoolFromSteps = (actualSteps / 4) * 20;
  const bonusSteps = bonusPoolFromSteps / 29;

  actualSteps += bonusSteps;

  const totalCompletion = expectedIntensity * actualSteps * 0.1;
  const totalPerfection = expectedControl * actualSteps * 0.1;

  const conditionTypePool = conditionRealmMap[realm];
  let conditionType: RecipeConditionEffect;
  if (recipe.conditionEffectOverride) {
    conditionType = recipe.conditionEffectOverride;
  } else if (realms.indexOf(realm) <= realms.indexOf('bodyForging')) {
    conditionType = controlCondition;
  } else {
    conditionType = conditionTypePool[rng.nextInt(0, conditionTypePool.length - 1)];
  }

  // A recipe may demand more than its realm and difficulty alone imply. Applied
  // here so every consumer (craft targets, difficulty stars, the complexity
  // line) sees the same numbers. The harmony's own complexity multiplier is
  // applied on top of this at craft start, in craftingSlice.
  const complexity = modifiedRecipe.complexityMultiplier ?? 1;

  let recipeStats: CraftingRecipeStats = {
    stability: modifiedRecipe.startingStability ?? steps * 10,
    completion: Math.floor(totalCompletion * 0.5 * complexity) * 10,
    perfection: Math.floor(totalPerfection * 0.5 * complexity) * 10,
    conditionType,
    harmonyType: recipe.harmonyTypeOverride ? recipe.harmonyTypeOverride : 'formless',
  };

  // Apply onDeriveRecipeDifficulty mod hooks if available
  modHooks.onDeriveRecipeDifficulty.forEach((interceptor) => {
    recipeStats = interceptor(modifiedRecipe, recipeStats, gameFlags);
  });

  return recipeStats;
};

export const estimateProgressFromStats = (
  recipe: RecipeItem,
  maxpool: number,
  baseIntensity: number,
  baseControl: number,
  playerRealm: Realm,
  gameFlags: Record<string, number>,
): number => {
  const stats = deriveRecipeDifficulty(recipe, gameFlags);

  let masteryBonus = 1 + (realms.indexOf(playerRealm) - 1) * 0.2;
  if (realms.indexOf(playerRealm) >= realms.indexOf('coreFormation')) {
    masteryBonus += 0.4;
  }

  const intensity = baseIntensity * masteryBonus;
  const control = baseControl * masteryBonus;

  let steps = stats.stability / 10 + maxpool / 40;
  steps +=
    steps * (realms.indexOf(recipe.realm === 'any' ? 'bodyForging' : recipe.realm) - 2) * 0.1;

  const completionSteps = steps * 0.3;
  const perfectionSteps = steps * 0.7;

  const totalProgress = completionSteps * intensity + perfectionSteps * control;

  return totalProgress;
};

export const estimateRecipeStarsFromStats = (
  recipe: RecipeItem,
  maxpool: number,
  baseIntensity: number,
  baseControl: number,
  playerRealm: Realm,
  gameFlags: Record<string, number>,
  // Sublime crafts scale completion + perfection by the chosen harmony's
  // complexity multiplier (see craftingSlice). Pass it here so the previewed
  // difficulty stars match the harmony that will actually be crafted.
  complexityMultiplier = 1,
): { base: number; perfect: number } => {
  const stats = deriveRecipeDifficulty(recipe, gameFlags);

  let masteryBonus = 1 + (realms.indexOf(playerRealm) - 1) * 0.2;
  if (realms.indexOf(playerRealm) >= realms.indexOf('coreFormation')) {
    masteryBonus += 0.4;
  }

  const intensity = baseIntensity * masteryBonus;
  const control = baseControl * masteryBonus;

  let steps = stats.stability / 10 + maxpool / 40;
  steps +=
    steps * (realms.indexOf(recipe.realm === 'any' ? 'bodyForging' : recipe.realm) - 2) * 0.1;

  const stepsToComplete = Math.ceil(((stats.completion * complexityMultiplier) / intensity) * 0.5);
  const stepsToPerfect = Math.ceil((stats.perfection * complexityMultiplier * 0.55) / control);

  const starCutoff = steps * 0.7;
  const starStep = steps * 0.2;

  let completionStars = 1;
  if (stepsToComplete > starCutoff) {
    let current = starCutoff;
    while (current < stepsToComplete) {
      completionStars++;
      current += starStep;
    }
  }

  const totalPerfectionSteps = stepsToComplete + stepsToPerfect;

  let perfectionStars = 1;
  if (totalPerfectionSteps > starCutoff) {
    let current = starCutoff;
    while (current < totalPerfectionSteps) {
      perfectionStars++;
      current += starStep;
    }
  }

  return {
    base: completionStars,
    perfect: perfectionStars,
  };
};

export const estimateRecipeStars = (
  recipe: RecipeItem,
  craftingEntity: CraftingEntity,
  gameFlags: Record<string, number>,
  complexityMultiplier = 1,
): { base: number; perfect: number } => {
  return estimateRecipeStarsFromStats(
    recipe,
    craftingEntity.stats.maxpool,
    craftingEntity.stats.intensity,
    craftingEntity.stats.control,
    craftingEntity.realm,
    gameFlags,
    complexityMultiplier,
  );
};
