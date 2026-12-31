import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { spiritCoreMap } from '../../material/spiritCore';
import {
  impenetrableSphereTalisman,
  impenetrableSphereTalismanPlus,
  impenetrableSphereTalismanS,
} from '../../talisman/impenetrableSphereTalisman';
import { talismanBlankMap } from '../../material/talismanBlank';
import { crushingEssenceCrystal } from '../../material/pressureEssenceCrystal';
import { aegisDistillation } from '../../material/distillations';

export const impenetrableSphereTalismanRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...impenetrableSphereTalisman },
  perfectItem: { ...impenetrableSphereTalismanPlus },
  sublimeItem: { ...impenetrableSphereTalismanS },
  ingredients: [
    {
      item: crushingEssenceCrystal,
      quantity: 1,
    },
    {
      item: aegisDistillation,
      quantity: 5,
    },
    {
      item: spiritCoreMap.pillarCreation,
      quantity: 1,
    },
    {
      item: talismanBlankMap.pillarCreation,
      quantity: 1,
    },
  ],
  name: `${impenetrableSphereTalisman.name} Recipe`,
  description: `A recipe for an ${impenetrableSphereTalisman.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'hard',
};
