import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { talismanBlankMap } from '../../material/talismanBlank';
import { spiritCoreMap } from '../../material/spiritCore';
import {
  voidRenewalTalisman,
  voidRenewalTalismanPlus,
  voidRenewalTalismanS,
} from '../../talisman/voidRenewalTalisman';
import { primordialVoidSeed } from '../../material/primordialVoidSeed';
import { stillnessThorn } from '../../material/stillnessThorn';

export const voidRenewalTalismanRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: voidRenewalTalisman,
  perfectItem: voidRenewalTalismanPlus,
  sublimeItem: voidRenewalTalismanS,
  ingredients: [
    { item: spiritCoreMap.pillarCreation, quantity: 1 },
    { item: primordialVoidSeed, quantity: 1 },
    { item: stillnessThorn, quantity: 5 },
    { item: talismanBlankMap.pillarCreation, quantity: 1 },
  ],
  name: `${voidRenewalTalisman.name} Recipe`,
  description: `A recipe for a ${voidRenewalTalisman.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
