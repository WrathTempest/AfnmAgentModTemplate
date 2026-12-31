import { RecipeItem } from '../../../../types';
import { formationPrism } from '../../combatConsumables/formationParts/formationPrism';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { spiritCoreMap } from '../../material/spiritCore';
import { artefactBlankMap } from '../../material/artefactBlank';
import { vividScaleShard, vividBoneShard } from '../../material/refinedMonsterParts';

export const formationPrismRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...formationPrism, stacks: 3 },
  perfectItem: { ...formationPrism, stacks: 5 },
  realmProgress: 'Late',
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
      quantity: 6,
    },
    {
      item: vividBoneShard,
      quantity: 4,
    },
  ],
  name: 'Formation Prism Recipe',
  description: 'A recipe for a Formation Prism.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};
