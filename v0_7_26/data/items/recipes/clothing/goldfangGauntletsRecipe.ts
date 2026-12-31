import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { RecipeItem } from '../../../../types/item';
import {
  goldfangGauntlets,
  goldfangGauntletsPlus,
  goldfangGauntletsS,
} from '../../clothing/goldfangGauntlets';
import { armourBlankMap } from '../../material/armourBlank';
import { vividClawEssence, vividFurEssence } from '../../material/refinedMonsterParts';
import { undyingHeartbloom } from '../../material/undyingHeartbloom';

export const goldfangGauntletsRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: goldfangGauntlets,
  perfectItem: goldfangGauntletsPlus,
  sublimeItem: goldfangGauntletsS,
  ingredients: [
    { item: vividClawEssence, quantity: 9 },
    { item: vividFurEssence, quantity: 9 },
    { item: undyingHeartbloom, quantity: 1 },
    { item: armourBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${goldfangGauntlets.name} Recipe`,
  description: `A recipe for a ${goldfangGauntlets.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
