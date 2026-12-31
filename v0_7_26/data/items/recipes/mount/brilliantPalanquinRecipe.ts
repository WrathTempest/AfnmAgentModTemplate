import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { artefactBlankMap } from '../../material/artefactBlank';
import { spiritCoreMap } from '../../material/spiritCore';
import { dragoneyeGold } from '../../material/gold';
import { brilliantPalanquin, brilliantPalanquinPlus } from '../../mount/brilliantPalanquin';

export const brilliantPalanquinRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...brilliantPalanquin },
  perfectItem: { ...brilliantPalanquinPlus },
  ingredients: [
    {
      item: dragoneyeGold,
      quantity: 6,
    },
    {
      item: spiritCoreMap.qiCondensation,
      quantity: 1,
    },
    {
      item: artefactBlankMap.qiCondensation,
      quantity: 1,
    },
  ],
  name: 'Brilliant Palanquin Recipe',
  description: 'A recipe for a Brilliant Palanquin.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
