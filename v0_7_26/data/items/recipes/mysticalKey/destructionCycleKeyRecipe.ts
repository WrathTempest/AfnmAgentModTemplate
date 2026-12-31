import { RecipeItem } from '../../../../types/item';
import recipeIcon from '../../../../assets/item/recipe/breakthroughRecipe.png';
import { mysticalWisp } from '../../material/mysticalEcho';
import {
  destructionKeyV,
  destructionKeyVPlus,
} from '../../../mysticalRegion/keys/destructionCycleKey';
import { infusedSpiritGrass } from '../../material/spiritGrass';

export const destructionCycleKeyRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: destructionKeyV,
  perfectItem: destructionKeyVPlus,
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
  name: `${destructionKeyV.name} Recipe`,
  description: `The recipe for a ${destructionKeyV.name}.`,
  icon: recipeIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'hard',
};
