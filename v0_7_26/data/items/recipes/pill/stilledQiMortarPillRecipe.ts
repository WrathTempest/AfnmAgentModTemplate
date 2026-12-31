import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { RecipeItem } from '../../../../types';
import { deadQiCrystal } from '../../material/deadQiCrystal';
import { vividClawAsh } from '../../material/refinedMonsterParts';
import { livingSpiritGrass } from '../../material/spiritGrass';
import {
  stilledQiMortarPillMap,
  stilledQiMortarPillPlusMap,
  stilledQiMortarPillSMap,
} from '../../pills/craftingPills/stilledQiMortarPill';

export const stilledQiMortarPillVIRecipe: RecipeItem = {
  kind: 'recipe',
  name: `${stilledQiMortarPillMap.lifeFlourishing.name} Recipe`,
  description: `The recipe for a ${stilledQiMortarPillMap.lifeFlourishing.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  baseItem: { ...stilledQiMortarPillMap.lifeFlourishing, stacks: 3 },
  perfectItem: { ...stilledQiMortarPillPlusMap.lifeFlourishing, stacks: 3 },
  sublimeItem: { ...stilledQiMortarPillSMap.lifeFlourishing, stacks: 3 },
  ingredients: [
    { item: deadQiCrystal, quantity: 2 },
    { item: vividClawAsh, quantity: 2 },
    { item: livingSpiritGrass, quantity: 2 },
  ],
  realmProgress: 'Middle',
  difficulty: 'medium',
};
