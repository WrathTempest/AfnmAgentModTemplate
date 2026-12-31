import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  hundredfoldLensCauldron,
  hundredfoldLensCauldronPlus,
  hundredfoldLensCauldronS,
} from '../../cauldron/hundredfoldLensCauldron';
import { prismaticCrystalCore } from '../../material/prismaticCrystalCore';
import { vividScaleEssence } from '../../material/refinedMonsterParts';
import { soulMarrow } from '../../material/soulMarrow';

export const hundredfoldLensCauldronRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: hundredfoldLensCauldron,
  perfectItem: hundredfoldLensCauldronPlus,
  sublimeItem: hundredfoldLensCauldronS,
  ingredients: [
    { item: prismaticCrystalCore, quantity: 1 },
    { item: soulMarrow, quantity: 3 },
    { item: vividScaleEssence, quantity: 5 },
  ],
  name: `${hundredfoldLensCauldron.name} Recipe`,
  description: `A recipe for a ${hundredfoldLensCauldron.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
