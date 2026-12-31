import { RecipeItem } from '../../../../types/item';
import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { rotCycleSeal, rotCycleSealPlus, rotCycleSealS } from '../../talisman/rotCycleSeal';
import { talismanBlankMap } from '../../material/talismanBlank';
import { shroudWeaveCore } from '../../material/shroudWeaveCore';
import { vividScaleEssence } from '../../material/refinedMonsterParts';

export const rotCycleSealRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: rotCycleSeal,
  perfectItem: rotCycleSealPlus,
  sublimeItem: rotCycleSealS,
  ingredients: [
    { item: shroudWeaveCore, quantity: 1 },
    { item: vividScaleEssence, quantity: 5 },
    { item: talismanBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${rotCycleSeal.name} Recipe`,
  description: `A recipe for a ${rotCycleSeal.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
