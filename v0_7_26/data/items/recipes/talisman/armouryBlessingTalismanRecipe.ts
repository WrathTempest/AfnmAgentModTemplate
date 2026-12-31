import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { resonanceQuartz } from '../../material/resonanceQuartz';
import { talismanBlankMap } from '../../material/talismanBlank';
import { zongshiIngot } from '../../material/zongshiIngot';
import {
  armouryBlessingTalisman,
  armouryBlessingTalismanPlus,
  armouryBlessingTalismanS,
} from '../../talisman/armouryBlessingTalisman';
import { constructCore } from '../../material/constructCore';

export const armouryBlessingTalismanRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: armouryBlessingTalisman,
  perfectItem: armouryBlessingTalismanPlus,
  sublimeItem: armouryBlessingTalismanS,
  ingredients: [
    { item: constructCore, quantity: 1 },
    { item: zongshiIngot, quantity: 10 },
    { item: resonanceQuartz, quantity: 8 },
    { item: talismanBlankMap.coreFormation, quantity: 1 },
  ],
  name: `${armouryBlessingTalisman.name} Recipe`,
  description: `A recipe for a ${armouryBlessingTalisman.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
