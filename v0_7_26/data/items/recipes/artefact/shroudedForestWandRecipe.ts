import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { artefactBlankMap } from '../../material/artefactBlank';
import { spiritCoreMap } from '../../material/spiritCore';
import { crystallizedQi } from '../../material/crystallizedQi';
import { shroudedForestWand, shroudedForestWandPlus } from '../../artefacts/shroudedForestWand';

export const shroudedForestWandRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: shroudedForestWand,
  perfectItem: shroudedForestWandPlus,
  ingredients: [
    {
      item: crystallizedQi,
      quantity: 2,
    },
    {
      item: spiritCoreMap.bodyForging,
      quantity: 1,
    },
    {
      item: artefactBlankMap.bodyForging,
      quantity: 1,
    },
  ],
  name: 'Shrouded Forest Wand Recipe',
  description: 'A recipe for a powerful artefact.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'medium',
};
