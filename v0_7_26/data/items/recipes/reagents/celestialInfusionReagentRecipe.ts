import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { celestialInfusionReagentMap } from '../../pills/craftingReagents/celestialInfusionReagent';
import { livingMeteor } from '../../material/livingMeteor';
import { lesserSpiritGrass } from '../../material/spiritGrass';
import { awakenedHeartFiber } from '../../treasure/awakenedHeartFiber';
import { resonantCrystalFragment } from '../../material/resonantCrystalFragment';

export const celestialInfusionReagentIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...celestialInfusionReagentMap.meridianOpening, stacks: 2 },
  perfectItem: { ...celestialInfusionReagentMap.meridianOpening, stacks: 4 },
  ingredients: [
    { item: livingMeteor, quantity: 1 },
    { item: lesserSpiritGrass, quantity: 5 },
  ],
  name: 'Celestial Infusion Reagent Recipe (II)',
  description:
    'A recipe for crafting Celestial Infusion Reagent, developed through collaboration between the Needle Fairy and the Star Observers. Requires stellar materials touched by celestial qi.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const celestialInfusionReagentVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...celestialInfusionReagentMap.lifeFlourishing, stacks: 2 },
  perfectItem: { ...celestialInfusionReagentMap.lifeFlourishing, stacks: 4 },
  ingredients: [
    { item: awakenedHeartFiber, quantity: 1 },
    { item: resonantCrystalFragment, quantity: 2 },
  ],
  name: 'Celestial Infusion Reagent Recipe (VI)',
  description:
    'An advanced formulary for Celestial Infusion Reagent at the Life Flourishing tier. An Awakened Heart Fiber, drawn from a construct that has begun to wake, anchors the celestial qi within the mixture and lifts the reagent to a higher resonance, producing a result of considerably greater potency than standard methods allow.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'hard',
};

export const celestialInfusionReagentRecipes = [
  celestialInfusionReagentIIRecipe,
  celestialInfusionReagentVIRecipe,
];
