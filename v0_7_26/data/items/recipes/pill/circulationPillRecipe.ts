import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { RecipeItem } from '../../../../types';
import { fleshweavingDistillation } from '../../material/distillations';
import { vividBoneEssence } from '../../material/refinedMonsterParts';
import {
  circulationPillMap,
  circulationPillPlusMap,
  circulationPillSMap,
} from '../../pills/combatPills/circulationPill';

export const circulationPillRecipeV: RecipeItem = {
  kind: 'recipe',
  name: 'Circulation Pill (V) Recipe',
  description: 'The recipe for a Circulation Pill suitable for a Pillar Creation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  baseItem: { ...circulationPillMap.pillarCreation, stacks: 5 },
  perfectItem: { ...circulationPillPlusMap.pillarCreation, stacks: 5 },
  sublimeItem: { ...circulationPillSMap.pillarCreation, stacks: 5 },
  ingredients: [
    {
      item: fleshweavingDistillation,
      quantity: 2,
    },
  ],
  realmProgress: 'Late',
  difficulty: 'medium',
};

export const circulationPillRecipeVI: RecipeItem = {
  kind: 'recipe',
  name: 'Circulation Pill (VI) Recipe',
  description: 'The recipe for a Circulation Pill suitable for a Life Flourishing cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  baseItem: { ...circulationPillMap.lifeFlourishing, stacks: 5 },
  perfectItem: { ...circulationPillPlusMap.lifeFlourishing, stacks: 5 },
  sublimeItem: { ...circulationPillSMap.lifeFlourishing, stacks: 5 },
  ingredients: [
    {
      item: vividBoneEssence,
      quantity: 2,
    },
  ],
  realmProgress: 'Late',
  difficulty: 'medium',
};

export const circulationPillRecipes: RecipeItem[] = [
  circulationPillRecipeV,
  circulationPillRecipeVI,
];
