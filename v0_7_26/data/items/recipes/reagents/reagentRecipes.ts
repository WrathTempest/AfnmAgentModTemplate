import { controlReagentRecipes } from './controlReagentRecipe';
import { delicateActionReagentRecipes } from './delicateActionReagentRecipe';
import { empoweredCritReagentRecipes } from './empoweredCritReagentRecipe';
import { focusActionReagentRecipes } from './focusActionReagentRecipe';
import { focusedCritReagentRecipes } from './focusedCritReagentRecipe';
import { gamblersReagentRecipes } from './gamblersReagentRecipe';
import { intensityReagentRecipes } from './intensityReagentRecipe';
import { riskyGambitReagentRecipes } from './riskyGambitReagentRecipe';
import { sacrificialControlReagentRecipes } from './sacrificialControlReagentRecipe';
import { sacrificialIntensityReagentRecipes } from './sacrificialIntensityReagentRecipe';
import { stabalizingFunnelReagentRecipes } from './stabalizingFunnelReagentRecipe';
import { unstableInsightReagentRecipes } from './unstableInsightReagentRecipe';
import { unstableToxinResistReagentRecipes } from './unstableToxinResistReagentRecipe';
import { celestialInfusionReagentRecipes } from './celestialInfusionReagentRecipe';
import { rigidWaxReagentRecipe } from './rigidWaxReagentRecipe';
import { abundantReagentRecipes } from './abundantReagentRecipe';

export const reagentRecipes = [
  ...controlReagentRecipes,
  ...intensityReagentRecipes,
  ...sacrificialControlReagentRecipes,
  ...sacrificialIntensityReagentRecipes,
  ...unstableInsightReagentRecipes,
  ...stabalizingFunnelReagentRecipes,
  ...unstableToxinResistReagentRecipes,
  ...focusActionReagentRecipes,
  ...delicateActionReagentRecipes,
  ...gamblersReagentRecipes,
  ...riskyGambitReagentRecipes,
  ...empoweredCritReagentRecipes,
  ...focusedCritReagentRecipes,
  ...celestialInfusionReagentRecipes,
  rigidWaxReagentRecipe,
  ...abundantReagentRecipes,
];
