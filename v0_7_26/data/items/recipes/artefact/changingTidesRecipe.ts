import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { artefactBlankMap } from '../../material/artefactBlank';
import { spiritCoreMap } from '../../material/spiritCore';
import { changingTides, changingTidesPlus } from '../../artefacts/changingTides';
import { burningBlood } from '../../material/burningBlood';

export const changingTidesRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: changingTides,
  perfectItem: changingTidesPlus,
  ingredients: [
    {
      item: burningBlood,
      quantity: 2,
    },
    {
      item: spiritCoreMap.meridianOpening,
      quantity: 1,
    },
    {
      item: artefactBlankMap.meridianOpening,
      quantity: 1,
    },
  ],
  name: 'Changing Tides Recipe',
  description: 'A recipe for a powerful artefact.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'medium',
};
