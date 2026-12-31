import { RecipeItem } from '../../../../types/item';
import recipeIcon from '../../../../assets/item/recipe/breakthroughRecipe.png';
import { mysticalWisp } from '../../material/mysticalEcho';
import {
  protectionKeyV,
  protectionKeyVPlus,
} from '../../../mysticalRegion/keys/protectionCycleKey';
import { infusedSpiritGrass } from '../../material/spiritGrass';

export const protectionCycleKeyRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: protectionKeyV,
  perfectItem: protectionKeyVPlus,
  ingredients: [
    {
      item: mysticalWisp,
      quantity: 1,
    },
    {
      item: infusedSpiritGrass,
      quantity: 3,
    },
  ],
  name: `${protectionKeyV.name} Recipe`,
  description: `The recipe for a ${protectionKeyV.name}.`,
  icon: recipeIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'hard',
};
