import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  cyclicSynthesisCauldron,
  cyclicSynthesisCauldronPlus,
  cyclicSynthesisCauldronS,
} from '../../cauldron/cyclicSynthesisCauldron';
import { pressureEssenceCrystal } from '../../material/pressureEssenceCrystal';
import { shardOfTheRuler } from '../../material/fragmentOfTheRuler';
import { shardOfTheCourt } from '../../material/fragmentOfTheCourt';
import { hardScale } from '../../material/scale';

export const cyclicSynthesisCauldronRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...cyclicSynthesisCauldron,
    stacks: 1,
  },
  perfectItem: {
    ...cyclicSynthesisCauldronPlus,
    stacks: 1,
  },
  sublimeItem: {
    ...cyclicSynthesisCauldronS,
    stacks: 1,
  },
  ingredients: [
    { item: pressureEssenceCrystal, quantity: 1 },
    { item: shardOfTheRuler, quantity: 2 },
    { item: shardOfTheCourt, quantity: 6 },
    { item: hardScale, quantity: 10 },
  ],
  name: `${cyclicSynthesisCauldron.name} Recipe`,
  description: `A recipe for an ${cyclicSynthesisCauldron.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
