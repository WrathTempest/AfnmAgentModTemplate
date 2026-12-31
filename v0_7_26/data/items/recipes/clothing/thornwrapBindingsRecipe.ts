import { RecipeItem } from '../../../../types/item';
import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  thornwrapBindings,
  thornwrapBindingsPlus,
  thornwrapBindingsS,
} from '../../clothing/thornwrapBindings';
import { armourBlankMap } from '../../material/armourBlank';
import { ancientTyphoonCore } from '../../material/ancientTyphoonCore';
import { vividFurEssence } from '../../material/refinedMonsterParts';

export const thornwrapBindingsRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: thornwrapBindings,
  perfectItem: thornwrapBindingsPlus,
  sublimeItem: thornwrapBindingsS,
  ingredients: [
    { item: ancientTyphoonCore, quantity: 1 },
    { item: vividFurEssence, quantity: 5 },
    { item: armourBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${thornwrapBindings.name} Recipe`,
  description: `A recipe for a ${thornwrapBindings.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
