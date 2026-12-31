import { RecipeItem } from '../../../../types/item';
import recipeIcon from '../../../../assets/item/recipe/breakthroughRecipe.png';
import { riZhuKeyIV, riZhuKeyIVPlus } from '../../../mysticalRegion/keys/riZhuKey';
import { mysticalEcho } from '../../material/mysticalEcho';
import { starryOrchid } from '../../material/starryOrchid';

export const riZhuKeyIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: riZhuKeyIV,
  perfectItem: riZhuKeyIVPlus,
  ingredients: [
    {
      item: mysticalEcho,
      quantity: 9,
    },
    {
      item: starryOrchid,
      quantity: 1,
    },
  ],
  name: `${riZhuKeyIV.name} Recipe`,
  description: `The recipe for a ${riZhuKeyIV.name}.`,
  icon: recipeIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'hard',
};

export const riZhuKeyRecipes = [riZhuKeyIVRecipe];
