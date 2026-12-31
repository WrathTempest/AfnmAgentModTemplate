import { RecipeItem } from '../../../../types';
import { formationTaproot } from '../../combatConsumables/formationParts/formationTaproot';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { spiritCoreMap } from '../../material/spiritCore';
import { artefactBlankMap } from '../../material/artefactBlank';
import { vividScaleShard, vividBoneShard } from '../../material/refinedMonsterParts';

export const formationTaprootRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...formationTaproot, stacks: 3 },
  perfectItem: { ...formationTaproot, stacks: 5 },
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
      quantity: 5,
    },
    {
      item: vividBoneShard,
      quantity: 5,
    },
  ],
  name: 'Formation Taproot Recipe',
  description: 'A recipe for a Formation Taproot.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};
