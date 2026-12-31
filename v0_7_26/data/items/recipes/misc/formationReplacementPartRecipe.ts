import { RecipeItem } from '../../../../types';
import {
  formationReplacementPart,
  formationReplacementPartPlus,
  formationReplacementPartS,
} from '../../treasure/formationReplacementParts';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { dragoneyeGold, goldsand } from '../../material/gold';
import { moonmeldDistillation } from '../../material/moonmeldDistillation';

export const formationReplacementPartRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: formationReplacementPart,
  perfectItem: formationReplacementPartPlus,
  realmProgress: 'Middle',
  difficulty: 'hard',
  hideFromCompendium: true,
  canOvercraft: false,
  ingredients: [
    {
      item: dragoneyeGold,
      quantity: 1,
    },
    {
      item: goldsand,
      quantity: 1,
    },
    {
      item: moonmeldDistillation,
      quantity: 1,
    },
  ],
  name: 'Formation Replacement Part Recipe',
  description: 'A recipe for a Formation Replacement Part.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const formationReplacementPartRecipeCF: RecipeItem = {
  kind: 'recipe',
  baseItem: formationReplacementPart,
  perfectItem: formationReplacementPartPlus,
  sublimeItem: formationReplacementPartS,
  realmProgress: 'Middle',
  difficulty: 'hard',
  hideFromCompendium: true,
  canOvercraft: false,
  ingredients: [
    {
      item: dragoneyeGold,
      quantity: 1,
    },
    {
      item: goldsand,
      quantity: 1,
    },
    {
      item: moonmeldDistillation,
      quantity: 1,
    },
  ],
  name: 'Formation Replacement Part (CF) Recipe',
  description: 'A recipe for a Formation Replacement Part.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

export const formationReplacementPartRecipePC: RecipeItem = {
  kind: 'recipe',
  baseItem: formationReplacementPart,
  perfectItem: formationReplacementPartPlus,
  sublimeItem: formationReplacementPartS,
  realmProgress: 'Middle',
  difficulty: 'hard',
  hideFromCompendium: true,
  canOvercraft: false,
  ingredients: [
    {
      item: dragoneyeGold,
      quantity: 1,
    },
    {
      item: goldsand,
      quantity: 1,
    },
    {
      item: moonmeldDistillation,
      quantity: 1,
    },
  ],
  name: 'Formation Replacement Part (PC) Recipe',
  description: 'A recipe for a Formation Replacement Part.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const formationReplacementPartRecipes = [
  formationReplacementPartRecipe,
  formationReplacementPartRecipeCF,
  formationReplacementPartRecipePC,
];
