import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  discernmentCauldron,
  discernmentCauldronPlus,
  discernmentCauldronS,
} from '../../cauldron/discernmentCauldron';
import { resonanceQuartz } from '../../material/resonanceQuartz';
import { starryOrchid } from '../../material/starryOrchid';
import { zongshiIngot } from '../../material/zongshiIngot';

export const discernmentCauldronRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: discernmentCauldron,
  perfectItem: discernmentCauldronPlus,
  sublimeItem: discernmentCauldronS,
  ingredients: [
    { item: starryOrchid, quantity: 9 },
    { item: resonanceQuartz, quantity: 4 },
    { item: zongshiIngot, quantity: 5 },
  ],
  name: `${discernmentCauldron.name} Recipe`,
  description: `A recipe for a ${discernmentCauldron.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
