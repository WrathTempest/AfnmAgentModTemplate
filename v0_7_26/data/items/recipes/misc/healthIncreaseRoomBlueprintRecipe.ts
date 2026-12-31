import { RecipeItem } from '../../../../types/item';
import {
  healthIncreasePlusRoomMap,
  healthIncreaseRoomMap,
} from '../../../house/healthIncreaseRoom';
import { blueprintMap } from '../../blueprints/blueprints';

import icon from '../../../../assets/item/recipe/breakthroughRecipe.png';
import { dragoneyeGold } from '../../material/gold';
import { trueflameOrchid } from '../../material/trueflameOrchid';
import { bloodIron } from '../../material/iron';

export const healthIncreaseRoomBlueprintIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: blueprintMap[healthIncreaseRoomMap.qiCondensation.name],
  perfectItem: blueprintMap[healthIncreasePlusRoomMap.qiCondensation.name],
  ingredients: [
    {
      item: dragoneyeGold,
      quantity: 5,
    },
    {
      item: trueflameOrchid,
      quantity: 3,
    },
    {
      item: bloodIron,
      quantity: 10,
    },
  ],
  name: `${healthIncreaseRoomMap.qiCondensation.name} Recipe`,
  description: 'A recipe for a room that can be placed in a home.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

export const healthIncreaseRoomRecipes = [healthIncreaseRoomBlueprintIIIRecipe];
