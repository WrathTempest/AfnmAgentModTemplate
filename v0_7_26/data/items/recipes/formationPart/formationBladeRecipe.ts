import { RecipeItem } from '../../../../types';
import { formationBlade } from '../../combatConsumables/formationParts/formationBlade';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { artefactBlankMap } from '../../material/artefactBlank';
import { coldIron } from '../../material/iron';
import { spiritCoreMap } from '../../material/spiritCore';
import { burningBlood } from '../../material/burningBlood';
import { crystallizedQi } from '../../material/crystallizedQi';

export const formationBladeRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...formationBlade, stacks: 3 },
  perfectItem: { ...formationBlade, stacks: 5 },
  ingredients: [
    {
      item: crystallizedQi,
      quantity: 1,
    },
    {
      item: artefactBlankMap.meridianOpening,
      quantity: 1,
    },
    {
      item: coldIron,
      quantity: 2,
    },
    {
      item: spiritCoreMap.meridianOpening,
      quantity: 1,
    },
    {
      item: burningBlood,
      quantity: 1,
    },
  ],
  name: 'Formation Blade Recipe',
  description: 'A recipe for a Formation Blade.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
  realmProgress: 'Early',
  difficulty: 'hard',
};
