import { RecipeItem } from '../../../../types';
import { flyingShipCore, flyingShipCorePlus, flyingShipCoreS } from '../../treasure/flyingShipCore';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { spiritCoreMap } from '../../material/spiritCore';

export const flyingShipCoreRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: flyingShipCore,
  perfectItem: flyingShipCorePlus,
  realmProgress: 'Middle',
  difficulty: 'hard',
  hideFromCompendium: true,
  canOvercraft: false,
  ingredients: [
    {
      item: spiritCoreMap.meridianOpening,
      quantity: 1,
    },
  ],
  name: 'Flying Ship Core Recipe',
  description: 'A recipe for a Flying Ship Core.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};

export const flyingShipCoreRecipeQC: RecipeItem = {
  kind: 'recipe',
  baseItem: flyingShipCore,
  perfectItem: flyingShipCorePlus,
  realmProgress: 'Middle',
  difficulty: 'hard',
  hideFromCompendium: true,
  canOvercraft: false,
  ingredients: [
    {
      item: spiritCoreMap.qiCondensation,
      quantity: 1,
    },
  ],
  name: 'Flying Ship Core (III) Recipe',
  description: 'A recipe for a Flying Ship Core.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const flyingShipCoreRecipeCF: RecipeItem = {
  kind: 'recipe',
  baseItem: flyingShipCore,
  perfectItem: flyingShipCorePlus,
  sublimeItem: flyingShipCoreS,
  realmProgress: 'Middle',
  difficulty: 'hard',
  hideFromCompendium: true,
  canOvercraft: false,
  ingredients: [
    {
      item: spiritCoreMap.coreFormation,
      quantity: 1,
    },
  ],
  name: 'Flying Ship Core (IV) Recipe',
  description: 'A recipe for a Flying Ship Core.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

export const flyingShipCoreRecipePC: RecipeItem = {
  kind: 'recipe',
  baseItem: flyingShipCore,
  perfectItem: flyingShipCorePlus,
  sublimeItem: flyingShipCoreS,
  realmProgress: 'Middle',
  difficulty: 'hard',
  hideFromCompendium: true,
  canOvercraft: false,
  ingredients: [
    {
      item: spiritCoreMap.pillarCreation,
      quantity: 1,
    },
  ],
  name: 'Flying Ship Core (V) Recipe',
  description: 'A recipe for a Flying Ship Core.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const flyingShipCoreRecipes = [
  flyingShipCoreRecipe,
  flyingShipCoreRecipeQC,
  flyingShipCoreRecipeCF,
  flyingShipCoreRecipePC,
];
