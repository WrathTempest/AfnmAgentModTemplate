import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { talismanBlankMap } from '../../material/talismanBlank';
import { spiritCoreMap } from '../../material/spiritCore';
import {
  stoneGardenSigil,
  stoneGardenSigilPlus,
  stoneGardenSigilS,
} from '../../talisman/stoneGardenSigil';
import { mountainCoreStone } from '../../material/mountainCoreStone';
import { divineFuryLotus } from '../../material/divineFuryLotus';

export const stoneGardenSigilRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: stoneGardenSigil,
  perfectItem: stoneGardenSigilPlus,
  sublimeItem: stoneGardenSigilS,
  ingredients: [
    { item: spiritCoreMap.pillarCreation, quantity: 1 },
    { item: mountainCoreStone, quantity: 1 },
    { item: divineFuryLotus, quantity: 5 },
    { item: talismanBlankMap.pillarCreation, quantity: 1 },
  ],
  name: `${stoneGardenSigil.name} Recipe`,
  description: `A recipe for a ${stoneGardenSigil.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
