import { RecipeItem } from '../../../../types/item';
import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  sinewBoundWraps,
  sinewBoundWrapsPlus,
  sinewBoundWrapsS,
} from '../../clothing/sinewBoundWraps';
import { armourBlankMap } from '../../material/armourBlank';
import { spiritSinew } from '../../material/spiritSinew';
import { vividFurEssence } from '../../material/refinedMonsterParts';

export const sinewBoundWrapsRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: sinewBoundWraps,
  perfectItem: sinewBoundWrapsPlus,
  sublimeItem: sinewBoundWrapsS,
  ingredients: [
    { item: spiritSinew, quantity: 4 },
    { item: vividFurEssence, quantity: 5 },
    { item: armourBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${sinewBoundWraps.name} Recipe`,
  description: `A recipe for ${sinewBoundWraps.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
