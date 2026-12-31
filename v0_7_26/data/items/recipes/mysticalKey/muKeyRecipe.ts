import { RecipeItem } from '../../../../types/item';
import recipeIcon from '../../../../assets/item/recipe/breakthroughRecipe.png';
import { muKeyIII, muKeyIIIPlus } from '../../../mysticalRegion/keys/muKey';
import { mysticalEcho } from '../../material/mysticalEcho';

export const muKeyIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: muKeyIII,
  perfectItem: muKeyIIIPlus,
  ingredients: [
    {
      item: mysticalEcho,
      quantity: 3,
    },
  ],
  name: `${muKeyIII.name} Recipe`,
  description: `The recipe for a ${muKeyIII.name}.`,
  icon: recipeIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'hard',
};

export const muKeyRecipes = [muKeyIIIRecipe];
