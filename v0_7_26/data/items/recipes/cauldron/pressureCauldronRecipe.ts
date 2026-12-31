import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  pressureCauldron,
  pressureCauldronPlus,
  pressureCauldronS,
} from '../../cauldron/pressureCauldron';
import { pressureEssenceCrystal } from '../../material/pressureEssenceCrystal';
import { resonanceQuartz } from '../../material/resonanceQuartz';
import { zongshiIngot } from '../../material/zongshiIngot';
import { hardBone } from '../../material/bone';

export const pressureCauldronRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...pressureCauldron,
    stacks: 1,
  },
  perfectItem: {
    ...pressureCauldronPlus,
    stacks: 1,
  },
  sublimeItem: {
    ...pressureCauldronS,
    stacks: 1,
  },
  ingredients: [
    { item: pressureEssenceCrystal, quantity: 3 },
    { item: resonanceQuartz, quantity: 5 },
    { item: zongshiIngot, quantity: 5 },
    { item: hardBone, quantity: 10 },
  ],
  name: `${pressureCauldron.name} Recipe`,
  description: `A recipe for an ${pressureCauldron.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
