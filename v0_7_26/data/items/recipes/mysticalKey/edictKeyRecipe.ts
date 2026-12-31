import { RecipeItem } from '../../../../types';
import { edictKey, edictKeyPlus } from '../../../mysticalRegion/keys/edictKey';
import recipeIcon from '../../../../assets/item/recipe/breakthroughRecipe.png';
import { mysticalFragment } from '../../material/mysticalEcho';
import { livingSpiritGrass } from '../../material/spiritGrass';
import { vividScaleShard } from '../../material/refinedMonsterParts';

export const edictKeyRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: edictKey,
  perfectItem: edictKeyPlus,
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
  name: `${edictKey.name} Recipe`,
  description: `The recipe for a ${edictKey.name}.`,
  icon: recipeIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'hard',
};
