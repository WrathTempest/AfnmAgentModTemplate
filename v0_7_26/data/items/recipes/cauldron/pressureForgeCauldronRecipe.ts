import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  pressureForgeCauldron,
  pressureForgeCauldronPlus,
  pressureForgeCauldronS,
} from '../../cauldron/pressureForgeCauldron';
import { fractureResonanceCore } from '../../material/fractureResonanceCore';
import { soulboneSliver } from '../../material/soulboneSliver';
import { vividBoneEssence } from '../../material/refinedMonsterParts';

export const pressureForgeCauldronRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: pressureForgeCauldron,
  perfectItem: pressureForgeCauldronPlus,
  sublimeItem: pressureForgeCauldronS,
  ingredients: [
    { item: fractureResonanceCore, quantity: 1 },
    { item: soulboneSliver, quantity: 4 },
    { item: vividBoneEssence, quantity: 5 },
  ],
  name: `${pressureForgeCauldron.name} Recipe`,
  description: `A recipe for a ${pressureForgeCauldron.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'hard',
};
