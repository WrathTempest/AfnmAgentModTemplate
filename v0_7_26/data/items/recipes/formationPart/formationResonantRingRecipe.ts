import { RecipeItem } from '../../../../types';
import { formationResonantRing } from '../../combatConsumables/formationParts/formationResonantRing';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { spiritCoreMap } from '../../material/spiritCore';
import { artefactBlankMap } from '../../material/artefactBlank';
import { orichalcumIngot } from '../../material/orichalcumIngot';
import { marbledBone } from '../../material/bone';

export const formationResonantRingRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...formationResonantRing, stacks: 3 },
  perfectItem: { ...formationResonantRing, stacks: 5 },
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
      item: orichalcumIngot,
      quantity: 1,
    },
    {
      item: marbledBone,
      quantity: 2,
    },
  ],
  name: 'Formation Ring Recipe',
  description: 'A recipe for a Formation Ring.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};
