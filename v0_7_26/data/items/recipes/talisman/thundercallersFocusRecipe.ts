import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { RecipeItem } from '../../../../types/item';
import { arcWisp } from '../../material/arcWisp';
import { pressureEssenceCrystal } from '../../material/pressureEssenceCrystal';
import { spiritCoreMap } from '../../material/spiritCore';
import { talismanBlankMap } from '../../material/talismanBlank';
import {
  thundercallersFocus,
  thundercallersFocusPlus,
  thundercallersFocusS,
} from '../../talisman/thundercallersFocus';

export const thundercallersFocusRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: thundercallersFocus,
  perfectItem: thundercallersFocusPlus,
  sublimeItem: thundercallersFocusS,
  ingredients: [
    { item: arcWisp, quantity: 1 },
    { item: pressureEssenceCrystal, quantity: 2 },
    { item: spiritCoreMap.coreFormation, quantity: 1 },
    { item: talismanBlankMap.coreFormation, quantity: 1 },
  ],
  name: `${thundercallersFocus.name} Recipe`,
  description: `A recipe for a ${thundercallersFocus.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
