import { RecipeItem } from '../../../../types/item';
import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  bloodmoonVestment,
  bloodmoonVestmentPlus,
  bloodmoonVestmentS,
} from '../../clothing/bloodmoonVestment';
import { armourBlankMap } from '../../material/armourBlank';
import { ancientTyphoonCore } from '../../material/ancientTyphoonCore';
import { vividHideEssence } from '../../material/refinedMonsterParts';

export const bloodmoonVestmentRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: bloodmoonVestment,
  perfectItem: bloodmoonVestmentPlus,
  sublimeItem: bloodmoonVestmentS,
  ingredients: [
    { item: ancientTyphoonCore, quantity: 1 },
    { item: vividHideEssence, quantity: 5 },
    { item: armourBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${bloodmoonVestment.name} Recipe`,
  description: `A recipe for a ${bloodmoonVestment.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
