import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { talismanBlankMap } from '../../material/talismanBlank';
import { spiritCoreMap } from '../../material/spiritCore';
import {
  celestialAscensionTalisman,
  celestialAscensionTalismanPlus,
  celestialAscensionTalismanS,
} from '../../talisman/celestialAscensionTalisman';
import { divinePlumeEssence } from '../../material/divinePlumeEssence';
import { crushingEssenceCrystal } from '../../material/pressureEssenceCrystal';

export const celestialAscensionTalismanRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: celestialAscensionTalisman,
  perfectItem: celestialAscensionTalismanPlus,
  sublimeItem: celestialAscensionTalismanS,
  ingredients: [
    { item: spiritCoreMap.pillarCreation, quantity: 1 },
    { item: divinePlumeEssence, quantity: 1 },
    { item: crushingEssenceCrystal, quantity: 1 },
    { item: talismanBlankMap.pillarCreation, quantity: 1 },
  ],
  name: `${celestialAscensionTalisman.name} Recipe`,
  description: `A recipe for a ${celestialAscensionTalisman.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
