import { RecipeItem } from '../../../../types/item';
import recipeIcon from '../../../../assets/item/recipe/breakthroughRecipe.png';
import { gangtieKeyIV, gangtieKeyIVPlus } from '../../../mysticalRegion/keys/gangtieKey';
import { mysticalEcho } from '../../material/mysticalEcho';
import { starryOrchid } from '../../material/starryOrchid';

export const gangtieKeyIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: gangtieKeyIV,
  perfectItem: gangtieKeyIVPlus,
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
  name: `${gangtieKeyIV.name} Recipe`,
  description: `The recipe for a ${gangtieKeyIV.name}.`,
  icon: recipeIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'hard',
};

export const gangtieKeyRecipes = [gangtieKeyIVRecipe];
