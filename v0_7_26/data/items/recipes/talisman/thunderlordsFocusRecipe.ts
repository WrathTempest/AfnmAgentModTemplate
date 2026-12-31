import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { RecipeItem } from '../../../../types/item';
import {
  thunderlordsFocus,
  thunderlordsFocusPlus,
  thunderlordsFocusS,
} from '../../talisman/thunderlordsFocus';
import { talismanBlankMap } from '../../material/talismanBlank';
import { vividScaleShard, vividBoneShard } from '../../material/refinedMonsterParts';
import { firmamentSeed } from '../../material/firmamentSeed';

export const thunderlordsFocusRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: thunderlordsFocus,
  perfectItem: thunderlordsFocusPlus,
  sublimeItem: thunderlordsFocusS,
  ingredients: [
    { item: vividScaleShard, quantity: 9 },
    { item: vividBoneShard, quantity: 9 },
    { item: firmamentSeed, quantity: 1 },
    { item: talismanBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${thunderlordsFocus.name} Recipe`,
  description: `A recipe for a ${thunderlordsFocus.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
