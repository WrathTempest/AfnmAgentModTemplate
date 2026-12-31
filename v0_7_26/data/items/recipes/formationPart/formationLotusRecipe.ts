import { RecipeItem } from '../../../../types';
import { formationLotus } from '../../combatConsumables/formationParts/formationLotus';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { spiritCoreMap } from '../../material/spiritCore';
import { artefactBlankMap } from '../../material/artefactBlank';
import { vividScaleShard, vividBoneShard } from '../../material/refinedMonsterParts';

export const formationLotusRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...formationLotus, stacks: 3 },
  perfectItem: { ...formationLotus, stacks: 5 },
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
  name: 'Formation Lotus Recipe',
  description: 'A recipe for a Formation Lotus.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};
