import recipeIcon from '../../../../assets/item/recipe/breakthroughRecipe.png';
import { RecipeItem } from '../../../../types/item';
import { tuKeyIII, tuKeyIIIPlus } from '../../../mysticalRegion/keys/tuKey';
import { mysticalEcho } from '../../material/mysticalEcho';

export const tuKeyIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: tuKeyIII,
  perfectItem: tuKeyIIIPlus,
  ingredients: [
    {
      item: mysticalEcho,
      quantity: 3,
    },
  ],
  name: `${tuKeyIII.name} Recipe`,
  description: `The recipe for a ${tuKeyIII.name}.`,
  icon: recipeIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'hard',
};

export const tuKeyRecipes = [tuKeyIIIRecipe];
