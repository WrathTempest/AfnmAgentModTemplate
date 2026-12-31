import { RecipeItem } from '../../../../types/item';
import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  flourishingVeil,
  flourishingVeilPlus,
  flourishingVeilS,
} from '../../clothing/flourishingVeil';
import { armourBlankMap } from '../../material/armourBlank';
import { tempestPlumeCore } from '../../material/tempestPlumeCore';
import { gossamerThreadCore } from '../../material/gossamerThreadCore';
import { prismaticCrystalCore } from '../../material/prismaticCrystalCore';
import { colossusStoneHeart } from '../../material/colossusStoneHeart';
import { vividBoneEssence } from '../../material/refinedMonsterParts';

export const flourishingVeilRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: flourishingVeil,
  perfectItem: flourishingVeilPlus,
  sublimeItem: flourishingVeilS,
  ingredients: [
    { item: tempestPlumeCore, quantity: 1 },
    { item: gossamerThreadCore, quantity: 1 },
    { item: prismaticCrystalCore, quantity: 1 },
    { item: colossusStoneHeart, quantity: 1 },
    { item: vividBoneEssence, quantity: 5 },
    { item: armourBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${flourishingVeil.name} Recipe`,
  description: `A recipe for a ${flourishingVeil.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
