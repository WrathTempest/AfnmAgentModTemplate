import { RecipeItem } from '../../../../types/item';
import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  marrowboundVestment,
  marrowboundVestmentPlus,
  marrowboundVestmentS,
} from '../../clothing/marrowboundVestment';
import { armourBlankMap } from '../../material/armourBlank';
import { soulMarrow } from '../../material/soulMarrow';
import { vividHideEssence } from '../../material/refinedMonsterParts';

export const marrowboundVestmentRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: marrowboundVestment,
  perfectItem: marrowboundVestmentPlus,
  sublimeItem: marrowboundVestmentS,
  ingredients: [
    { item: soulMarrow, quantity: 4 },
    { item: vividHideEssence, quantity: 5 },
    { item: armourBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${marrowboundVestment.name} Recipe`,
  description: `A recipe for a ${marrowboundVestment.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
