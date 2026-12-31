import { RecipeItem } from '../../types/item';
import { Realm, realms } from '../../types/realm';
import { researchableMap } from '../items/researchable';

/** Days a Body Forging tier recipe takes to uncover with no glyphs inscribed. */
const BASE_RESEARCH_DAYS = 30;

/** Fraction of the base cost each realm above Body Forging adds. */
const REALM_RESEARCH_STEP = 0.35;

/** Speed multiplier each inscribed formation glyph applies, multiplicatively. */
export const GLYPH_RESEARCH_SPEED = 1.3;

export const researchRealmOf = (recipe: RecipeItem): Realm =>
  recipe.realm === 'any' ? 'bodyForging' : recipe.realm;

export const researchDaysFor = (recipe: RecipeItem): number => {
  const realmSteps = Math.max(0, realms.indexOf(researchRealmOf(recipe)) - 1);
  return Math.round(BASE_RESEARCH_DAYS * (1 + realmSteps * REALM_RESEARCH_STEP));
};

/** Every researchable recipe, keyed by name. The queue stores recipe names, so
 *  both the reducer and the timeline resolve durations through this. */
const researchableRecipeMap: Record<string, RecipeItem> = {};
for (const recipeList of Object.values(researchableMap)) {
  for (const recipe of recipeList) {
    researchableRecipeMap[recipe.name] = recipe;
  }
}

export const getResearchableRecipe = (name: string): RecipeItem | undefined =>
  researchableRecipeMap[name];

export const researchDaysForName = (name: string): number => {
  const recipe = researchableRecipeMap[name];
  return recipe ? researchDaysFor(recipe) : BASE_RESEARCH_DAYS;
};

/** Days of research bought by one calendar day, given the inscribed glyph count. */
export const researchSpeedMultiplier = (glyphCount: number): number =>
  Math.pow(GLYPH_RESEARCH_SPEED, glyphCount);
