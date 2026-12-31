import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { armourBlankMap } from '../../material/armourBlank';
import { bloodIron } from '../../material/iron';
import { echoingWall, echoingWallPlus } from '../../clothing/echoingWall';
import { fragmentOfTheRuler } from '../../material/fragmentOfTheRuler';
import { fragmentOfTheCourt } from '../../material/fragmentOfTheCourt';

export const echoingWallRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...echoingWall,
    stacks: 1,
  },
  perfectItem: {
    ...echoingWallPlus,
    stacks: 1,
  },
  ingredients: [
    { item: armourBlankMap.qiCondensation, quantity: 1 },
    { item: bloodIron, quantity: 10 },
    { item: fragmentOfTheCourt, quantity: 3 },
    { item: fragmentOfTheRuler, quantity: 1 },
  ],
  name: `${echoingWall.name} Recipe`,
  description: `A recipe for a ${echoingWall.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
