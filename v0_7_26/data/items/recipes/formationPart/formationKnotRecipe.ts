import { RecipeItem } from '../../../../types';
import { formationKnot } from '../../combatConsumables/formationParts/formationKnot';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { spiritCoreMap } from '../../material/spiritCore';
import { artefactBlankMap } from '../../material/artefactBlank';
import { vividScaleShard, vividBoneShard } from '../../material/refinedMonsterParts';

export const formationKnotRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...formationKnot, stacks: 3 },
  perfectItem: { ...formationKnot, stacks: 5 },
  realmProgress: 'Early',
  difficulty: 'hard',
  ingredients: [
    {
      item: spiritCoreMap.lifeFlourishing,
      quantity: 1,
    },
    {
      item: artefactBlankMap.lifeFlourishing,
      quantity: 1,
    },
    {
      item: vividScaleShard,
      quantity: 4,
    },
    {
      item: vividBoneShard,
      quantity: 3,
    },
  ],
  name: 'Formation Knot Recipe',
  description: 'A recipe for a Formation Knot.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};
