import { RecipeItem } from '../../../../types/item';
import { talismanBlankMap } from '../../material/talismanBlank';

import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import {
  compressedArmourTalisman,
  compressedArmourTalismanPlus,
  compressedArmourTalismanS,
} from '../../talisman/compressedArmourTalisman';
import { shadowedViridium } from '../../material/shadowedViridium';
import { crushingEssenceCrystal } from '../../material/pressureEssenceCrystal';
import { orichalcumIngot } from '../../material/orichalcumIngot';

export const compressedArmourTalismanRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: compressedArmourTalisman,
  perfectItem: compressedArmourTalismanPlus,
  sublimeItem: compressedArmourTalismanS,
  ingredients: [
    { item: orichalcumIngot, quantity: 3 },
    { item: crushingEssenceCrystal, quantity: 2 },
    { item: shadowedViridium, quantity: 1 },
    { item: talismanBlankMap.pillarCreation, quantity: 1 },
  ],
  name: `${compressedArmourTalisman.name} Recipe`,
  description: `A recipe for a ${compressedArmourTalisman.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'hard',
};
