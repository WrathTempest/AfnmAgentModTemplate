import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  mountainLordPlate,
  mountainLordPlatePlus,
  mountainLordPlateS,
} from '../../clothing/mountainLordPlate';
import { armourBlankMap } from '../../material/armourBlank';
import { shadowedViridium } from '../../material/shadowedViridium';
import { mountainCoreStone } from '../../material/mountainCoreStone';

export const mountainLordPlateRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...mountainLordPlate,
    stacks: 1,
  },
  perfectItem: {
    ...mountainLordPlatePlus,
    stacks: 1,
  },
  sublimeItem: {
    ...mountainLordPlateS,
    stacks: 1,
  },
  ingredients: [
    { item: armourBlankMap.pillarCreation, quantity: 1 },
    { item: shadowedViridium, quantity: 3 },
    { item: mountainCoreStone, quantity: 1 },
  ],
  name: `${mountainLordPlate.name} Recipe`,
  description: `A recipe for an ${mountainLordPlate.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
