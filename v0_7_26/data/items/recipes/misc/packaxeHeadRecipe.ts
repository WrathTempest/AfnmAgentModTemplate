import { RecipeItem } from '../../../../types';
import { goldsand } from '../../material/gold';
import { zongshiIngot } from '../../material/zongshiIngot';
import { pickaxeHead, pickaxeHeadPlus, pickaxeHeadS } from '../../treasure/pickaxeHead';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';

export const pickaxeHeadRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: pickaxeHead,
  perfectItem: pickaxeHeadPlus,
  realmProgress: 'Middle',
  difficulty: 'hard',
  hideFromCompendium: true,
  canOvercraft: false,
  ingredients: [
    {
      item: zongshiIngot,
      quantity: 1,
    },
    {
      item: goldsand,
      quantity: 1,
    },
  ],
  name: 'Star Collector Pickaxe Head Recipe',
  description: "A recipe for a Star Collector's Pickaxe Head.",
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};

export const pickaxeHeadRecipeQC: RecipeItem = {
  kind: 'recipe',
  baseItem: pickaxeHead,
  perfectItem: pickaxeHeadPlus,
  realmProgress: 'Middle',
  difficulty: 'hard',
  hideFromCompendium: true,
  canOvercraft: false,
  ingredients: [
    {
      item: zongshiIngot,
      quantity: 1,
    },
    {
      item: goldsand,
      quantity: 1,
    },
  ],
  name: "Star Collector's Pickaxe Head Recipe",
  description: "A recipe for a Star Collector's Pickaxe Head.",
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const pickaxeHeadRecipeCF: RecipeItem = {
  kind: 'recipe',
  baseItem: pickaxeHead,
  perfectItem: pickaxeHeadPlus,
  sublimeItem: pickaxeHeadS,
  realmProgress: 'Middle',
  difficulty: 'hard',
  hideFromCompendium: true,
  canOvercraft: false,
  ingredients: [
    {
      item: zongshiIngot,
      quantity: 1,
    },
    {
      item: goldsand,
      quantity: 1,
    },
  ],
  name: 'Star Dismantler Pickaxe Head Recipe',
  description: "A recipe for a Star Collector's Pickaxe Head.",
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

export const pickaxeHeadRecipePC: RecipeItem = {
  kind: 'recipe',
  baseItem: pickaxeHead,
  perfectItem: pickaxeHeadPlus,
  sublimeItem: pickaxeHeadS,
  realmProgress: 'Middle',
  difficulty: 'hard',
  hideFromCompendium: true,
  canOvercraft: false,
  ingredients: [
    {
      item: zongshiIngot,
      quantity: 1,
    },
    {
      item: goldsand,
      quantity: 1,
    },
  ],
  name: "Star Dismantler's Pickaxe Head Recipe",
  description: "A recipe for a Star Collector's Pickaxe Head.",
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const pickaxeHeadRecipes = [
  pickaxeHeadRecipe,
  pickaxeHeadRecipeQC,
  pickaxeHeadRecipeCF,
  pickaxeHeadRecipePC,
];
