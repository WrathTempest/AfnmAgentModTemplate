import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { spiritCoreMap } from '../../material/spiritCore';
import {
  crimsonResonanceTalisman,
  crimsonResonanceTalismanPlus,
  crimsonResonanceTalismanS,
} from '../../talisman/crimsonResonanceTalisman';
import { talismanBlankMap } from '../../material/talismanBlank';
import { fleshweavingDistillation } from '../../material/distillations';
import { resonantCrystalFragment } from '../../material/resonantCrystalFragment';

export const crimsonResonanceTalismanRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...crimsonResonanceTalisman },
  perfectItem: { ...crimsonResonanceTalismanPlus },
  sublimeItem: { ...crimsonResonanceTalismanS },
  ingredients: [
    {
      item: resonantCrystalFragment,
      quantity: 1,
    },
    {
      item: fleshweavingDistillation,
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
  name: `${crimsonResonanceTalisman.name} Recipe`,
  description: `A recipe for an ${crimsonResonanceTalisman.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
