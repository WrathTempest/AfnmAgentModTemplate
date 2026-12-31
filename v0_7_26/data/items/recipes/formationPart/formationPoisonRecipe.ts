import { RecipeItem } from '../../../../types';
import { formationPoison } from '../../combatConsumables/formationParts/formationPoison';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { lesserSpiritGrass } from '../../material/spiritGrass';
import { artefactBlankMap } from '../../material/artefactBlank';
import { netherJade } from '../../material/jade';
import { spiritCoreMap } from '../../material/spiritCore';
import { resonatingSilver } from '../../material/resonatingSilver';

export const formationPoisonRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...formationPoison, stacks: 3 },
  perfectItem: { ...formationPoison, stacks: 5 },
  ingredients: [
    {
      item: lesserSpiritGrass,
      quantity: 3,
    },
    {
      item: artefactBlankMap.meridianOpening,
      quantity: 1,
    },
    {
      item: netherJade,
      quantity: 2,
    },
    {
      item: spiritCoreMap.meridianOpening,
      quantity: 1,
    },
    {
      item: resonatingSilver,
      quantity: 1,
    },
  ],
  name: 'Formation Poison Recipe',
  description: 'A recipe for Formation Poison.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
  realmProgress: 'Middle',
  difficulty: 'hard',
};
