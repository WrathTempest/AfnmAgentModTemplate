import { Item, RecipeItem } from '../../../../types';
import { barrierEffectivenessPillRecipeVI } from '../pill/barrierEffectivenessPillRecipe';
import { craftedControlPillRecipeVI } from '../pill/controlPillRecipe';
import { insightPillRecipeVI } from '../pill/insightPillRecipe';
import { pulseHealPillRecipeVI } from '../pill/pulseHealPillRecipe';
import { toxinCleansingPillRecipeVI } from '../pill/toxinCleansingPillRecipe';
import {
  ashglassWardResults,
  clockworkMeasureResults,
  islandFieldStockResults,
  rootAshAssayResults,
  routeStabilisationResults,
} from '../../treasure/celadonFlameCommissionResults';

const createCommissionRecipe = (
  sourceRecipe: RecipeItem,
  name: string,
  description: string,
  results: [Item, Item, Item],
): RecipeItem => ({
  ...sourceRecipe,
  name,
  description,
  baseItem: results[0],
  perfectItem: results[1],
  sublimeItem: results[2],
  perfectionEffectOverride: 'none',
  hideFromCompendium: true,
});

export const rootAshAssayRecipe = createCommissionRecipe(
  toxinCleansingPillRecipeVI,
  'Root-Ash Assay Recipe',
  'Instructions for separating black residue from a sealed celadon root-ash sample.',
  rootAshAssayResults,
);

export const ashglassWardRecipe = createCommissionRecipe(
  barrierEffectivenessPillRecipeVI,
  'Ashglass Ward Recipe',
  'Instructions for brewing a pill that reinforces the copper ward around heated ashglass samples.',
  ashglassWardResults,
);

export const clockworkMeasureRecipe = createCommissionRecipe(
  insightPillRecipeVI,
  'Clockwork Measure Recipe',
  'Instructions for condensing a pill beneath the regulated qi flow of the restored puppet factory.',
  clockworkMeasureResults,
);

export const islandFieldStockRecipe = createCommissionRecipe(
  pulseHealPillRecipeVI,
  'Island Field Stock Recipe',
  'Instructions for brewing sealed field medicine for the survey shelter on Lower Yanshi Yun Island.',
  islandFieldStockResults,
);

export const routeStabilisationRecipe = createCommissionRecipe(
  craftedControlPillRecipeVI,
  'Route Stabilisation Recipe',
  'Instructions for brewing a pill that separates the conflicting soul currents crossing the excavation.',
  routeStabilisationResults,
);

export const celadonFlameCommissionRecipes = [
  rootAshAssayRecipe,
  ashglassWardRecipe,
  clockworkMeasureRecipe,
  islandFieldStockRecipe,
  routeStabilisationRecipe,
];
