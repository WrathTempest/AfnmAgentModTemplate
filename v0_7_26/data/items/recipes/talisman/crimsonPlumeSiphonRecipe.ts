import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { talismanBlankMap } from '../../material/talismanBlank';
import { spiritCoreMap } from '../../material/spiritCore';
import {
  crimsonPlumeSiphon,
  crimsonPlumeSiphonPlus,
  crimsonPlumeSiphonS,
} from '../../talisman/crimsonPlumeSiphon';
import { divinePlumeEssence } from '../../material/divinePlumeEssence';
import { orichalcumIngot } from '../../material/orichalcumIngot';

export const crimsonPlumeSiphonRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: crimsonPlumeSiphon,
  perfectItem: crimsonPlumeSiphonPlus,
  sublimeItem: crimsonPlumeSiphonS,
  ingredients: [
    { item: spiritCoreMap.pillarCreation, quantity: 1 },
    { item: divinePlumeEssence, quantity: 1 },
    { item: orichalcumIngot, quantity: 1 },
    { item: talismanBlankMap.pillarCreation, quantity: 1 },
  ],
  name: `${crimsonPlumeSiphon.name} Recipe`,
  description: `A recipe for a ${crimsonPlumeSiphon.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
