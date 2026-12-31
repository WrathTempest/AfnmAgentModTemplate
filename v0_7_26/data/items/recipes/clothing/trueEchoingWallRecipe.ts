import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { armourBlankMap } from '../../material/armourBlank';
import { vestigeOfTheRuler } from '../../material/fragmentOfTheRuler';
import { vestigeOfTheCourt } from '../../material/fragmentOfTheCourt';
import {
  trueEchoingWall,
  trueEchoingWallPlus,
  trueEchoingWallS,
} from '../../clothing/trueEchoingWall';
import { shadowedViridium } from '../../material/shadowedViridium';

export const trueEchoingWallRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...trueEchoingWall,
    stacks: 1,
  },
  perfectItem: {
    ...trueEchoingWallPlus,
    stacks: 1,
  },
  sublimeItem: {
    ...trueEchoingWallS,
    stacks: 1,
  },
  ingredients: [
    { item: armourBlankMap.pillarCreation, quantity: 1 },
    { item: shadowedViridium, quantity: 3 },
    { item: vestigeOfTheCourt, quantity: 3 },
    { item: vestigeOfTheRuler, quantity: 1 },
  ],
  name: `${trueEchoingWall.name} Recipe`,
  description: `A recipe for a ${trueEchoingWall.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
