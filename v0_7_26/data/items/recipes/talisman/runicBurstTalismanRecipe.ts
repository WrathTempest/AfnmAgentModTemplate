import { RecipeItem } from '../../../../types';
import { runicBurstTalisman, runicBurstTalismanPlus } from '../../talisman/runicBurstTalisman';
import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { talismanBlankMap } from '../../material/talismanBlank';
import { spiritCoreMap } from '../../material/spiritCore';
import { burningBlood } from '../../material/burningBlood';
import { netherJade } from '../../material/jade';

export const runicBurstTalismanRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: runicBurstTalisman,
  perfectItem: runicBurstTalismanPlus,
  realmProgress: 'Middle',
  difficulty: 'hard',
  ingredients: [
    {
      item: talismanBlankMap.meridianOpening,
      quantity: 1,
    },
    {
      item: spiritCoreMap.meridianOpening,
      quantity: 1,
    },
    {
      item: burningBlood,
      quantity: 1,
    },
    {
      item: netherJade,
      quantity: 2,
    },
  ],
  name: 'Runic Burst Talisman Recipe',
  description: `A recipe for a ${runicBurstTalisman.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
};
