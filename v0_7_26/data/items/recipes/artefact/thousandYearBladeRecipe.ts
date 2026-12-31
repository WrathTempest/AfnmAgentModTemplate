import { RecipeItem } from '../../../../types/item';
import { hundredYearBlade, thousandYearBlade } from '../../artefacts/thousandYearBlade';
import { ancientArtefactShardII } from '../../material/ancientShard';

import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { artefactBlankMap } from '../../material/artefactBlank';
import { spiritCoreMap } from '../../material/spiritCore';

export const thousandYearBladeRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: hundredYearBlade,
  perfectItem: thousandYearBlade,
  displayPerfect: true,
  ingredients: [
    {
      item: ancientArtefactShardII,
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
  name: 'Thousand Year Blade Recipe',
  description: 'A recipe for a powerful artefact.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'hard',
};
