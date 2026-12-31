import { RecipeItem } from '../../../../types/item';
import { talismanBlankMap } from '../../material/talismanBlank';

import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { abyssalSeal, abyssalSealPlus, abyssalSealS } from '../../talisman/abyssalSeal';
import { voidEssenceCrystal } from '../../material/pressureEssenceCrystal';
import { coreZongshiIngot } from '../../material/zongshiIngot';
import { vividHideEssence } from '../../material/refinedMonsterParts';

export const abyssalSealRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: abyssalSeal,
  perfectItem: abyssalSealPlus,
  sublimeItem: abyssalSealS,
  ingredients: [
    { item: voidEssenceCrystal, quantity: 2 },
    { item: coreZongshiIngot, quantity: 5 },
    { item: vividHideEssence, quantity: 5 },
    { item: talismanBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${abyssalSeal.name} Recipe`,
  description: `A recipe for a ${abyssalSeal.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'hard',
};
