import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { artefactBlankMap } from '../../material/artefactBlank';
import {
  mobileMeditationFormation,
  mobileMeditationFormationPlus,
  mobileMeditationFormationS,
} from '../../mount/mobileMeditationFormation';
import { crushingEssenceCrystal } from '../../material/pressureEssenceCrystal';
import { witheringFiber } from '../../material/witheringFiber';
import { marbledFur } from '../../material/fur';

export const mobileMeditationFormationRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...mobileMeditationFormation },
  perfectItem: { ...mobileMeditationFormationPlus },
  sublimeItem: { ...mobileMeditationFormationS },
  ingredients: [
    {
      item: crushingEssenceCrystal,
      quantity: 1,
    },
    {
      item: witheringFiber,
      quantity: 3,
    },
    {
      item: marbledFur,
      quantity: 3,
    },
    {
      item: artefactBlankMap.pillarCreation,
      quantity: 1,
    },
  ],
  name: `${mobileMeditationFormation.name} Recipe`,
  description: `A recipe for a ${mobileMeditationFormation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
