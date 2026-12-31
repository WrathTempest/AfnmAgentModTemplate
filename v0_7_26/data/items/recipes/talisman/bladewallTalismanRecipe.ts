import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { RecipeItem } from '../../../../types/item';
import {
  bladewallTalisman,
  bladewallTalismanPlus,
  bladewallTalismanS,
} from '../../talisman/bladewallTalisman';
import { talismanBlankMap } from '../../material/talismanBlank';
import { vividBoneShard, vividClawShard } from '../../material/refinedMonsterParts';
import { nightmantleFiber } from '../../material/nightmantleFiber';

export const bladewallTalismanRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: bladewallTalisman,
  perfectItem: bladewallTalismanPlus,
  sublimeItem: bladewallTalismanS,
  ingredients: [
    { item: vividBoneShard, quantity: 9 },
    { item: vividClawShard, quantity: 9 },
    { item: nightmantleFiber, quantity: 1 },
    { item: talismanBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${bladewallTalisman.name} Recipe`,
  description: `A recipe for a ${bladewallTalisman.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
