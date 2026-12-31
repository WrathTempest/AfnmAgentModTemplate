import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { celestialTalon, celestialTalonPlus } from '../../artefacts/celestialTalon';
import { livingMeteor } from '../../material/livingMeteor';
import { artefactBlankMap } from '../../material/artefactBlank';
import { spiritCoreMap } from '../../material/spiritCore';

export const celestialTalonRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: celestialTalon,
  perfectItem: celestialTalonPlus,
  ingredients: [
    {
      item: livingMeteor,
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
  name: 'Celestial Talon Recipe',
  description: 'A recipe for a powerful artefact.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'medium',
};
