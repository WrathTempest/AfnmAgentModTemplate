import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { artefactBlankMap } from '../../material/artefactBlank';
import { spiritCoreMap } from '../../material/spiritCore';
import { skyfallBow, skyfallBowPlus } from '../../artefacts/skyfallBow';
import { deepCopper } from '../../material/copper';

export const skyfallBowRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...skyfallBow },
  perfectItem: { ...skyfallBowPlus },
  ingredients: [
    {
      item: deepCopper,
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
  name: 'Skyfall Bow Recipe',
  description: 'A recipe for a Skyfall Bow.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'hard',
};
