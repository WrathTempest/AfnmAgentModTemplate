import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { RecipeItem } from '../../../../types/item';
import { breakerMallet, breakerMalletPlus, breakerMalletS } from '../../artefacts/breakerMallet';
import { artefactBlankMap } from '../../material/artefactBlank';
import { realmbreakerCoreMap } from '../../material/realmbreakerCore';
import { resonanceQuartz } from '../../material/resonanceQuartz';

export const breakerMalletRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: breakerMallet,
  perfectItem: breakerMalletPlus,
  sublimeItem: breakerMalletS,
  ingredients: [
    {
      item: resonanceQuartz,
      quantity: 6,
    },
    {
      item: realmbreakerCoreMap.coreFormation,
      quantity: 1,
    },
    {
      item: artefactBlankMap.coreFormation,
      quantity: 1,
    },
  ],
  name: `${breakerMallet.name} Recipe`,
  description: 'A recipe for a powerful artefact.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
