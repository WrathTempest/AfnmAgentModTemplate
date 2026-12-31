import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { RecipeItem } from '../../../../types/item';
import {
  bandedInjectionVestIII,
  bandedInjectionVestIV,
  bandedInjectionVestPlusIII,
  bandedInjectionVestPlusIV,
  bandedInjectionVestSIV,
} from '../../clothing/bandedInjectionVest';
import { clothingBlankMap } from '../../material/clothingBlank';
import { shimmeringCopperite } from '../../material/copper';
import { crimsonDewFlower } from '../../material/crimsonDewFlower';
import { thickHide } from '../../material/hide';
import { qiteraFiber } from '../../material/qiteraFiber';
import { thirstingFibers } from '../../material/thirstingFibers';

export const bandedInjectionVestIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: bandedInjectionVestIII,
  perfectItem: bandedInjectionVestPlusIII,
  ingredients: [
    { item: qiteraFiber, quantity: 5 },
    { item: shimmeringCopperite, quantity: 3 },
    { item: thickHide, quantity: 5 },
    { item: clothingBlankMap.qiCondensation, quantity: 1 },
  ],
  name: `${bandedInjectionVestIII.name} Recipe`,
  description: `A recipe for a ${bandedInjectionVestIII.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

export const bandedInjectionVestIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: bandedInjectionVestIV,
  perfectItem: bandedInjectionVestPlusIV,
  sublimeItem: bandedInjectionVestSIV,
  ingredients: [
    { item: thirstingFibers, quantity: 5 },
    { item: crimsonDewFlower, quantity: 3 },
    { item: thickHide, quantity: 10 },
    { item: clothingBlankMap.coreFormation, quantity: 1 },
  ],
  name: `${bandedInjectionVestIV.name} Recipe`,
  description: `A recipe for a ${bandedInjectionVestIV.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

export const bandedInjectionVestRecipes = [
  bandedInjectionVestIIIRecipe,
  bandedInjectionVestIVRecipe,
];
