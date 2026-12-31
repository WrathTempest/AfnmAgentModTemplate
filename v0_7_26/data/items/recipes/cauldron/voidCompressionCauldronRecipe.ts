import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  voidCompressionCauldron,
  voidCompressionCauldronPlus,
  voidCompressionCauldronS,
} from '../../cauldron/voidCompressionCauldron';
import { voidEssenceCrystal } from '../../material/pressureEssenceCrystal';
import { coreZongshiIngot } from '../../material/zongshiIngot';
import { vividBoneEssence } from '../../material/refinedMonsterParts';

export const voidCompressionCauldronRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: voidCompressionCauldron,
  perfectItem: voidCompressionCauldronPlus,
  sublimeItem: voidCompressionCauldronS,
  ingredients: [
    { item: voidEssenceCrystal, quantity: 3 },
    { item: coreZongshiIngot, quantity: 5 },
    { item: vividBoneEssence, quantity: 5 },
  ],
  name: `${voidCompressionCauldron.name} Recipe`,
  description: `A recipe for a ${voidCompressionCauldron.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'hard',
};
