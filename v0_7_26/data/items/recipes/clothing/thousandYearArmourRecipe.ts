import { RecipeItem } from '../../../../types/item';
import { oceanNephrite } from '../../material/nephrite';

import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { hundredYearArmour, thousandYearArmour } from '../../clothing/thousandYearArmour';
import { ancientArmourShardII } from '../../material/ancientShard';
import { armourBlankMap } from '../../material/armourBlank';

export const thousandYearArmourRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: hundredYearArmour,
  perfectItem: thousandYearArmour,
  displayPerfect: true,
  ingredients: [
    {
      item: ancientArmourShardII,
      quantity: 2,
    },
    {
      item: oceanNephrite,
      quantity: 3,
    },
    {
      item: armourBlankMap.meridianOpening,
      quantity: 1,
    },
  ],
  name: 'Thousand Year Armour Recipe',
  description: 'A recipe for a powerful set of armour.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'hard',
};
