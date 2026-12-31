import { RecipeItem } from '../../../../types/item';
import recipeIcon from '../../../../assets/item/recipe/breakthroughRecipe.png';
import { shuiKeyIII, shuiKeyIIIPlus } from '../../../mysticalRegion/keys/shuiKey';
import { mysticalEcho } from '../../material/mysticalEcho';

export const shuiKeyIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: shuiKeyIII,
  perfectItem: shuiKeyIIIPlus,
  ingredients: [
    {
      item: mysticalEcho,
      quantity: 3,
    },
  ],
  name: `${shuiKeyIII.name} Recipe`,
  description: `The recipe for a ${shuiKeyIII.name}.`,
  icon: recipeIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'hard',
};

export const shuiKeyRecipes = [shuiKeyIIIRecipe];
