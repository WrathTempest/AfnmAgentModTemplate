import { RecipeItem } from '../../../../types/item';
import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import {
  bloodedCovenantSeal,
  bloodedCovenantSealPlus,
  bloodedCovenantSealS,
} from '../../talisman/bloodedCovenantSeal';
import { talismanBlankMap } from '../../material/talismanBlank';
import { shroudWeaveCore } from '../../material/shroudWeaveCore';
import { vividHideEssence } from '../../material/refinedMonsterParts';

export const bloodedCovenantSealRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: bloodedCovenantSeal,
  perfectItem: bloodedCovenantSealPlus,
  sublimeItem: bloodedCovenantSealS,
  ingredients: [
    { item: shroudWeaveCore, quantity: 1 },
    { item: vividHideEssence, quantity: 5 },
    { item: talismanBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${bloodedCovenantSeal.name} Recipe`,
  description: `A recipe for a ${bloodedCovenantSeal.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
