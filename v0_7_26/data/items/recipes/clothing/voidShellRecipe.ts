import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { voidShell, voidShellPlus, voidShellS } from '../../clothing/voidShell';
import { armourBlankMap } from '../../material/armourBlank';
import { voidEssenceCrystal } from '../../material/pressureEssenceCrystal';
import { coreZongshiIngot } from '../../material/zongshiIngot';
import { vividScaleEssence } from '../../material/refinedMonsterParts';

export const voidShellRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: voidShell,
  perfectItem: voidShellPlus,
  sublimeItem: voidShellS,
  ingredients: [
    { item: voidEssenceCrystal, quantity: 3 },
    { item: coreZongshiIngot, quantity: 8 },
    { item: vividScaleEssence, quantity: 5 },
    { item: armourBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${voidShell.name} Recipe`,
  description: `A recipe for a ${voidShell.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'hard',
};
