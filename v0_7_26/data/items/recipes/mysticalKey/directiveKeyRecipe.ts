import recipeIcon from '../../../../assets/item/recipe/breakthroughRecipe.png';
import { RecipeItem } from '../../../../types';
import { directiveKey, directiveKeyPlus } from '../../../mysticalRegion/keys/directiveKey';
import { mysticalFragment } from '../../material/mysticalEcho';
import { vividScaleShard } from '../../material/refinedMonsterParts';
import { livingSpiritGrass } from '../../material/spiritGrass';

export const directiveKeyRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: directiveKey,
  perfectItem: directiveKeyPlus,
  ingredients: [
    {
      item: mysticalFragment,
      quantity: 1,
    },
    {
      item: livingSpiritGrass,
      quantity: 3,
    },
    {
      item: vividScaleShard,
      quantity: 1,
    },
  ],
  name: `${directiveKey.name} Recipe`,
  description: `The recipe for a ${directiveKey.name}.`,
  icon: recipeIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'hard',
};
