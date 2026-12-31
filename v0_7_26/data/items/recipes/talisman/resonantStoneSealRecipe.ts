import { RecipeItem } from '../../../../types/item';
import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import {
  resonantStoneSeal,
  resonantStoneSealPlus,
  resonantStoneSealS,
} from '../../talisman/resonantStoneSeal';
import { talismanBlankMap } from '../../material/talismanBlank';
import { resonantCrystalCore } from '../../material/resonantCrystalCore';
import { primalStoneHeart } from '../../material/primalStoneHeart';
import { vividBoneShard } from '../../material/refinedMonsterParts';

export const resonantStoneSealRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: resonantStoneSeal,
  perfectItem: resonantStoneSealPlus,
  sublimeItem: resonantStoneSealS,
  ingredients: [
    { item: resonantCrystalCore, quantity: 1 },
    { item: primalStoneHeart, quantity: 1 },
    { item: vividBoneShard, quantity: 5 },
    { item: talismanBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${resonantStoneSeal.name} Recipe`,
  description: `A recipe for a ${resonantStoneSeal.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'hard',
};
