import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { artefactBlankMap } from '../../material/artefactBlank';
import { spiritCoreMap } from '../../material/spiritCore';
import { azuritePuppet, azuritePuppetPlus } from '../../artefacts/azuritePuppet';
import { shimmeringCopperite } from '../../material/copper';
import { discardedRemnant } from '../../material/discardedRemnant';

export const azuritePuppetRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: azuritePuppet,
  perfectItem: azuritePuppetPlus,
  ingredients: [
    {
      item: shimmeringCopperite,
      quantity: 10,
    },
    {
      item: discardedRemnant,
      quantity: 5,
    },
    {
      item: spiritCoreMap.qiCondensation,
      quantity: 2,
    },
    {
      item: artefactBlankMap.qiCondensation,
      quantity: 1,
    },
  ],
  name: 'Azurite Puppet Recipe',
  description: 'A recipe for a powerful artefact.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
