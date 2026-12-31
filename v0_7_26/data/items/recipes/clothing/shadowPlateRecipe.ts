import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { armourBlankMap } from '../../material/armourBlank';
import { bloodIron } from '../../material/iron';
import { ancientArmourShardIII } from '../../material/ancientShard';
import { shadowCoreMap } from '../../material/shadowCore';
import { shadowPlate, shadowPlatePlus } from '../../clothing/shadowPlate';

export const shadowPlateRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...shadowPlate,
    stacks: 1,
  },
  perfectItem: {
    ...shadowPlatePlus,
    stacks: 1,
  },
  ingredients: [
    { item: armourBlankMap.qiCondensation, quantity: 1 },
    { item: bloodIron, quantity: 15 },
    { item: ancientArmourShardIII, quantity: 3 },
    { item: shadowCoreMap.qiCondensation, quantity: 1 },
  ],
  name: `${shadowPlate.name} Recipe`,
  description: `A recipe for a ${shadowPlate.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
