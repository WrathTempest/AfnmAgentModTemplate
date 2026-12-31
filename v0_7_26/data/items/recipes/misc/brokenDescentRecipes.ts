import type { RecipeItem } from '../../../../types/item';
import { alchemicalDust } from '../../treasure/alchemicalDust';
import { bloodIron } from '../../material/iron';
import { pureDragonJade } from '../../material/jade';
import {
  liftBrakeShoe,
  liftSuspensionCollar,
  liftWardDistributor,
} from '../../treasure/brokenDescentParts';
import liftBrakeShoeIcon from '../../../../assets/item/recipe/liftBrakeShoeRecipe.png';
import liftSuspensionCollarIcon from '../../../../assets/item/recipe/liftSuspensionCollarRecipe.png';
import liftWardDistributorIcon from '../../../../assets/item/recipe/liftWardDistributorRecipe.png';

export const liftBrakeShoeRecipe: RecipeItem = {
  kind: 'recipe',
  name: 'Lift Brake Shoe Recipe',
  icon: liftBrakeShoeIcon,
  description:
    'A curved brake shoe is drawn beside a wheel rim. The marked mounting holes match the empty sockets beneath the lever.',
  stacks: 1,
  rarity: 'incandescent',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  baseItem: alchemicalDust,
  perfectItem: liftBrakeShoe,
  ingredients: [{ item: bloodIron, quantity: 1 }],
  hideFromCompendium: true,
  disableInstantCraft: true,
  perfectionEffectOverride: 'none',
};

export const liftSuspensionCollarRecipe: RecipeItem = {
  kind: 'recipe',
  name: 'Lift Suspension Collar Recipe',
  icon: liftSuspensionCollarIcon,
  description:
    'A section drawing shows two collar halves fitted around a chain link. Fine marks identify the pin taper and the clearance around the link.',
  stacks: 1,
  rarity: 'incandescent',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  baseItem: alchemicalDust,
  perfectItem: liftSuspensionCollar,
  ingredients: [{ item: bloodIron, quantity: 1 }],
  hideFromCompendium: true,
  disableInstantCraft: true,
  perfectionEffectOverride: 'none',
};

export const liftWardDistributorRecipe: RecipeItem = {
  kind: 'recipe',
  name: 'Lift Ward Distributor Recipe',
  icon: liftWardDistributorIcon,
  description:
    'Four channels branch from a jade centre on this metal sheet. Matching marks identify the four corner posts of the lift cage.',
  stacks: 1,
  rarity: 'incandescent',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  baseItem: alchemicalDust,
  perfectItem: liftWardDistributor,
  ingredients: [
    { item: bloodIron, quantity: 1 },
    { item: pureDragonJade, quantity: 1 },
  ],
  hideFromCompendium: true,
  disableInstantCraft: true,
  perfectionEffectOverride: 'none',
};

export const brokenDescentRecipes = [
  liftBrakeShoeRecipe,
  liftSuspensionCollarRecipe,
  liftWardDistributorRecipe,
];
