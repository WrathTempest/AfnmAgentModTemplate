import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { RecipeItem } from '../../../../types/item';
import { deadQiCrystal } from '../../material/deadQiCrystal';
import { vividScaleEssence } from '../../material/refinedMonsterParts';
import { talismanBlankMap } from '../../material/talismanBlank';
import {
  frostDrinkerSigil,
  frostDrinkerSigilPlus,
  frostDrinkerSigilS,
} from '../../talisman/frostDrinkerSigil';

export const frostDrinkerSigilRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: frostDrinkerSigil,
  perfectItem: frostDrinkerSigilPlus,
  sublimeItem: frostDrinkerSigilS,
  ingredients: [
    { item: deadQiCrystal, quantity: 4 },
    { item: vividScaleEssence, quantity: 5 },
    { item: talismanBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${frostDrinkerSigil.name} Recipe`,
  description: `A recipe for a ${frostDrinkerSigil.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
