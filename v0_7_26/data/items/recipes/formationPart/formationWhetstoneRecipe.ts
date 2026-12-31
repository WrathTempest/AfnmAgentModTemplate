import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { artefactBlankMap } from '../../material/artefactBlank';
import { spiritCoreMap } from '../../material/spiritCore';
import { zongshiIngot } from '../../material/zongshiIngot';
import { pressureEssenceCrystal } from '../../material/pressureEssenceCrystal';
import { formationWhetstone } from '../../combatConsumables/formationParts/formationWhetstone';
import { etherealHerb } from '../../material/etherealHerb';

export const formationWhetstoneRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...formationWhetstone, stacks: 3 },
  perfectItem: { ...formationWhetstone, stacks: 5 },
  ingredients: [
    {
      item: artefactBlankMap.coreFormation,
      quantity: 1,
    },
    {
      item: zongshiIngot,
      quantity: 2,
    },
    {
      item: etherealHerb,
      quantity: 2,
    },
    {
      item: spiritCoreMap.coreFormation,
      quantity: 1,
    },
    {
      item: pressureEssenceCrystal,
      quantity: 1,
    },
  ],
  name: 'Formation Whetstone Recipe',
  description: 'A recipe for a Formation Whetstone.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Early',
  difficulty: 'hard',
};
