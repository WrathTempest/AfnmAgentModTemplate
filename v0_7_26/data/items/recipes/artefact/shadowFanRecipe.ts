import { RecipeItem } from '../../../../types/item';
import { ancientArtefactShardIII } from '../../material/ancientShard';

import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { artefactBlankMap } from '../../material/artefactBlank';
import { shadowFan, shadowFanPlus } from '../../artefacts/shadowFan';
import { shadowCoreMap } from '../../material/shadowCore';
import { dragoneyeGold } from '../../material/gold';

export const shadowFanRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: shadowFan,
  perfectItem: shadowFanPlus,
  ingredients: [
    {
      item: ancientArtefactShardIII,
      quantity: 5,
    },
    {
      item: dragoneyeGold,
      quantity: 5,
    },
    {
      item: shadowCoreMap.qiCondensation,
      quantity: 2,
    },
    {
      item: artefactBlankMap.qiCondensation,
      quantity: 1,
    },
  ],
  name: 'Shadow Fan Recipe',
  description: 'A recipe for a powerful artefact.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
