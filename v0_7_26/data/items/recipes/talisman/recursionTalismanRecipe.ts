import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { RecipeItem } from '../../../../types/item';
import {
  recursionTalisman,
  recursionTalismanPlus,
  recursionTalismanS,
} from '../../talisman/recursionTalisman';
import { talismanBlankMap } from '../../material/talismanBlank';
import { vividBoneShard, vividScaleShard } from '../../material/refinedMonsterParts';
import { veinweaveFlax } from '../../material/veinweaveFlax';

export const recursionTalismanRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: recursionTalisman,
  perfectItem: recursionTalismanPlus,
  sublimeItem: recursionTalismanS,
  ingredients: [
    { item: vividBoneShard, quantity: 9 },
    { item: vividScaleShard, quantity: 9 },
    { item: veinweaveFlax, quantity: 1 },
    { item: talismanBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${recursionTalisman.name} Recipe`,
  description: `A recipe for a ${recursionTalisman.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
