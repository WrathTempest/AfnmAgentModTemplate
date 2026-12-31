import { RecipeItem } from '../../../../types/item';
import recipeIcon from '../../../../assets/item/recipe/breakthroughRecipe.png';
import { huoKeyIII, huoKeyIIIPlus } from '../../../mysticalRegion/keys/huoKey';
import { mysticalEcho } from '../../material/mysticalEcho';

export const huoKeyIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: huoKeyIII,
  perfectItem: huoKeyIIIPlus,
  ingredients: [
    {
      item: mysticalEcho,
      quantity: 3,
    },
  ],
  name: `${huoKeyIII.name} Recipe`,
  description: `The recipe for a ${huoKeyIII.name}.`,
  icon: recipeIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'hard',
};

export const huoKeyRecipes = [huoKeyIIIRecipe];
