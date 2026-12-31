import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { marrowCauldron, marrowCauldronPlus, marrowCauldronS } from '../../cauldron/marrowCauldron';
import { memoryGland } from '../../material/memoryGland';
import { soulMarrow } from '../../material/soulMarrow';
import { vividBoneEssence } from '../../material/refinedMonsterParts';

export const marrowCauldronRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...marrowCauldron, stacks: 1 },
  perfectItem: { ...marrowCauldronPlus, stacks: 1 },
  sublimeItem: { ...marrowCauldronS, stacks: 1 },
  ingredients: [
    { item: memoryGland, quantity: 1 },
    { item: soulMarrow, quantity: 3 },
    { item: vividBoneEssence, quantity: 5 },
  ],
  name: `${marrowCauldron.name} Recipe`,
  description: `A recipe for a ${marrowCauldron.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
