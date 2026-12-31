import { RecipeItem } from '../../../../types/item';
import recipeIcon from '../../../../assets/item/recipe/breakthroughRecipe.png';
import { chaoxiKeyIV, chaoxiKeyIVPlus } from '../../../mysticalRegion/keys/chaoxiKey';
import { mysticalEcho } from '../../material/mysticalEcho';
import { starryOrchid } from '../../material/starryOrchid';

export const chaoxiKeyIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: chaoxiKeyIV,
  perfectItem: chaoxiKeyIVPlus,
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
  name: `${chaoxiKeyIV.name} Recipe`,
  description: `The recipe for a ${chaoxiKeyIV.name}.`,
  icon: recipeIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'hard',
};

export const chaoxiKeyRecipes = [chaoxiKeyIVRecipe];
