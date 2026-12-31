import { RecipeItem } from '../../../../types';
import { redirectionTalisman, redirectionTalismanPlus } from '../../talisman/redirectionTalisman';
import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { talismanBlankMap } from '../../material/talismanBlank';
import { spiritCoreMap } from '../../material/spiritCore';
import { goldsand } from '../../material/gold';
import { pureDragonJade } from '../../material/jade';

export const redirectionTalismanRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: redirectionTalisman,
  perfectItem: redirectionTalismanPlus,
  realmProgress: 'Middle',
  difficulty: 'hard',
  ingredients: [
    {
      item: talismanBlankMap.qiCondensation,
      quantity: 1,
    },
    {
      item: spiritCoreMap.qiCondensation,
      quantity: 1,
    },
    {
      item: goldsand,
      quantity: 3,
    },
    {
      item: pureDragonJade,
      quantity: 1,
    },
  ],
  name: 'Redirection Talisman Recipe',
  description: `A recipe for a ${redirectionTalisman.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};
