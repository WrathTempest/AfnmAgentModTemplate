import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  exaltedMountainArmor,
  exaltedMountainArmorPlus,
} from '../../clothing/exaltedMountainArmor';
import { armourBlankMap } from '../../material/armourBlank';
import { resonatingSilver } from '../../material/resonatingSilver';
import { netherJade } from '../../material/jade';
import { spiritCoreMap } from '../../material/spiritCore';

export const exaltedMountainArmorRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: exaltedMountainArmor,
  perfectItem: exaltedMountainArmorPlus,
  realmProgress: 'Middle',
  difficulty: 'hard',
  ingredients: [
    {
      item: armourBlankMap['meridianOpening'],
      quantity: 1,
    },
    {
      item: spiritCoreMap['meridianOpening'],
      quantity: 3,
    },
    {
      item: resonatingSilver,
      quantity: 2,
    },
    {
      item: netherJade,
      quantity: 5,
    },
  ],
  name: `${exaltedMountainArmor.name} Recipe`,
  displayName: 'Exalted Mountain Armour Recipe',
  description: `A recipe for a ${exaltedMountainArmor.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};
