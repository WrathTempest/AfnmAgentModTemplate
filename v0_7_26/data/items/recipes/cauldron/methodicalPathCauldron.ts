import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  methodicalPathCauldron,
  methodicalPathCauldronPlus,
  methodicalPathCauldronS,
} from '../../cauldron/methodicalPathCauldron';
import { stillnessThorn } from '../../material/stillnessThorn';
import { shadowedViridium } from '../../material/shadowedViridium';
import { whisperfrost } from '../../material/whisperfrost';

export const methodicalPathCauldronRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...methodicalPathCauldron,
    stacks: 1,
  },
  perfectItem: {
    ...methodicalPathCauldronPlus,
    stacks: 1,
  },
  sublimeItem: {
    ...methodicalPathCauldronS,
    stacks: 1,
  },
  ingredients: [
    { item: whisperfrost, quantity: 1 },
    { item: stillnessThorn, quantity: 3 },
    { item: shadowedViridium, quantity: 3 },
  ],
  name: `${methodicalPathCauldron.name} Recipe`,
  description: `A recipe for an ${methodicalPathCauldron.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
