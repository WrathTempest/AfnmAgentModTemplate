import { RecipeItem } from '../../../../types';
import { formationBead } from '../../combatConsumables/formationParts/formationBead';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { artefactBlankMap } from '../../material/artefactBlank';
import { spiritCoreMap } from '../../material/spiritCore';
import { zongshiIngot } from '../../material/zongshiIngot';
import { resonanceQuartz } from '../../material/resonanceQuartz';
import { pressureEssenceCrystal } from '../../material/pressureEssenceCrystal';

export const formationBeadRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...formationBead, stacks: 3 },
  perfectItem: { ...formationBead, stacks: 5 },
  ingredients: [
    {
      item: resonanceQuartz,
      quantity: 8,
    },
    {
      item: artefactBlankMap.coreFormation,
      quantity: 1,
    },
    {
      item: zongshiIngot,
      quantity: 5,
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
  name: 'Formation Bead Recipe',
  description: 'A recipe for a Formation Bead.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Early',
  difficulty: 'hard',
};
