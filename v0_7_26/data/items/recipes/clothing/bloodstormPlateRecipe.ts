import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { RecipeItem } from '../../../../types/item';
import {
  bloodstormPlate,
  bloodstormPlatePlus,
  bloodstormPlateS,
} from '../../clothing/bloodstormPlate';
import { armourBlankMap } from '../../material/armourBlank';
import { vividBoneEssence, vividHideEssence } from '../../material/refinedMonsterParts';
import { nightmantleFiber } from '../../material/nightmantleFiber';

export const bloodstormPlateRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: bloodstormPlate,
  perfectItem: bloodstormPlatePlus,
  sublimeItem: bloodstormPlateS,
  ingredients: [
    { item: vividBoneEssence, quantity: 9 },
    { item: vividHideEssence, quantity: 9 },
    { item: nightmantleFiber, quantity: 1 },
    { item: armourBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${bloodstormPlate.name} Recipe`,
  description: `A recipe for a ${bloodstormPlate.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
