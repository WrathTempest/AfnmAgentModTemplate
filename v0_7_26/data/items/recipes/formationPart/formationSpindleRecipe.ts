import { RecipeItem } from '../../../../types';
import { formationSpindle } from '../../combatConsumables/formationParts/formationSpindle';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { spiritCoreMap } from '../../material/spiritCore';
import { artefactBlankMap } from '../../material/artefactBlank';
import { marbledScale } from '../../material/scale';
import { marbledBone } from '../../material/bone';

export const formationSpindleRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...formationSpindle, stacks: 3 },
  perfectItem: { ...formationSpindle, stacks: 5 },
  realmProgress: 'Early',
  difficulty: 'hard',
  ingredients: [
    {
      item: spiritCoreMap.pillarCreation,
      quantity: 1,
    },
    {
      item: artefactBlankMap.pillarCreation,
      quantity: 1,
    },
    {
      item: marbledScale,
      quantity: 5,
    },
    {
      item: marbledBone,
      quantity: 3,
    },
  ],
  name: 'Formation Spindle Recipe',
  description: 'A recipe for a Formation Spindle.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};
