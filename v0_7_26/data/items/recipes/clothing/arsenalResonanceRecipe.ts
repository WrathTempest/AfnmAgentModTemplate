import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  arsenalResonance,
  arsenalResonancePlus,
  arsenalResonanceS,
} from '../../clothing/arsenalResonance';
import { clothingBlankMap } from '../../material/clothingBlank';
import { pressureEssenceCrystal } from '../../material/pressureEssenceCrystal';
import { zongshiIngot } from '../../material/zongshiIngot';
import { constructCore } from '../../material/constructCore';

export const arsenalResonanceRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...arsenalResonance, stacks: 1 },
  perfectItem: { ...arsenalResonancePlus, stacks: 1 },
  sublimeItem: { ...arsenalResonanceS, stacks: 1 },
  ingredients: [
    { item: constructCore, quantity: 1 },
    { item: zongshiIngot, quantity: 10 },
    { item: pressureEssenceCrystal, quantity: 4 },
    { item: clothingBlankMap.coreFormation, quantity: 1 },
  ],
  name: `${arsenalResonance.name} Recipe`,
  description: `A recipe for a ${arsenalResonance.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
