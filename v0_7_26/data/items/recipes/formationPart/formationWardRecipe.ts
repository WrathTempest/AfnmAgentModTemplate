import { RecipeItem } from '../../../../types';
import { formationWard } from '../../combatConsumables/formationParts/formationWard';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { spiritCoreMap } from '../../material/spiritCore';
import { artefactBlankMap } from '../../material/artefactBlank';
import { marbledScale } from '../../material/scale';
import { marbledBone } from '../../material/bone';

export const formationWardRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...formationWard, stacks: 3 },
  perfectItem: { ...formationWard, stacks: 5 },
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
      quantity: 6,
    },
    {
      item: marbledBone,
      quantity: 4,
    },
  ],
  name: 'Formation Ward Recipe',
  description: 'A recipe for a Formation Ward.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};
