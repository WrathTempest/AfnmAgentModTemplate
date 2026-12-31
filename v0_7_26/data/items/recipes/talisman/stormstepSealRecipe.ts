import { RecipeItem } from '../../../../types/item';
import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { stormstepSeal, stormstepSealPlus, stormstepSealS } from '../../talisman/stormstepSeal';
import { talismanBlankMap } from '../../material/talismanBlank';
import { monolithPrimeHeart } from '../../material/monolithPrimeHeart';
import { vividFurEssence } from '../../material/refinedMonsterParts';

export const stormstepSealRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: stormstepSeal,
  perfectItem: stormstepSealPlus,
  sublimeItem: stormstepSealS,
  ingredients: [
    { item: monolithPrimeHeart, quantity: 1 },
    { item: vividFurEssence, quantity: 5 },
    { item: talismanBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${stormstepSeal.name} Recipe`,
  description: `A recipe for a ${stormstepSeal.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
