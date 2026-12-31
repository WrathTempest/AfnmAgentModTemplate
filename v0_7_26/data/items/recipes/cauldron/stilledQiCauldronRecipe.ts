import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  stilledQiCauldron,
  stilledQiCauldronPlus,
  stilledQiCauldronS,
} from '../../cauldron/stilledQiCauldron';
import { ossifiedMeridian } from '../../material/ossifiedMeridian';
import { deadQiCrystal } from '../../material/deadQiCrystal';
import { vividScaleEssence } from '../../material/refinedMonsterParts';

export const stilledQiCauldronRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...stilledQiCauldron, stacks: 1 },
  perfectItem: { ...stilledQiCauldronPlus, stacks: 1 },
  sublimeItem: { ...stilledQiCauldronS, stacks: 1 },
  ingredients: [
    { item: ossifiedMeridian, quantity: 1 },
    { item: deadQiCrystal, quantity: 3 },
    { item: vividScaleEssence, quantity: 5 },
  ],
  name: `${stilledQiCauldron.name} Recipe`,
  description: `A recipe for a ${stilledQiCauldron.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
