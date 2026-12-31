import { RecipeItem } from '../../../../types/item';
import recipeIcon from '../../../../assets/item/recipe/breakthroughRecipe.png';
import { jinKeyIII, jinKeyIIIPlus } from '../../../mysticalRegion/keys/jinKey';
import { mysticalEcho } from '../../material/mysticalEcho';

export const jinKeyIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: jinKeyIII,
  perfectItem: jinKeyIIIPlus,
  ingredients: [
    {
      item: mysticalEcho,
      quantity: 3,
    },
  ],
  name: `${jinKeyIII.name} Recipe`,
  description: `The recipe for a ${jinKeyIII.name}.`,
  icon: recipeIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'hard',
};

export const jinKeyRecipes = [jinKeyIIIRecipe];
