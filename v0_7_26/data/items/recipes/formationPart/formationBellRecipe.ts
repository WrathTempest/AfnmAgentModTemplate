import { RecipeItem } from '../../../../types';
import { formationBell } from '../../combatConsumables/formationParts/formationBell';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { artefactBlankMap } from '../../material/artefactBlank';
import { coldIron } from '../../material/iron';
import { spiritCoreMap } from '../../material/spiritCore';
import { burningBlood } from '../../material/burningBlood';
import { netherJade } from '../../material/jade';

export const formationBellRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...formationBell, stacks: 3 },
  perfectItem: { ...formationBell, stacks: 5 },
  ingredients: [
    {
      item: netherJade,
      quantity: 3,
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
  name: 'Formation Bell Recipe',
  description: 'A recipe for a Formation Bell.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
  realmProgress: 'Middle',
  difficulty: 'hard',
};
